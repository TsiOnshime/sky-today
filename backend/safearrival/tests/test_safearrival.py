from datetime import timedelta
from io import StringIO
from unittest import mock

from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from safearrival import services
from safearrival.models import Trip

API = "/api/safe-arrival/"
PHONE_A, PHONE_B = "+251900000001", "+251900000002"  # SYNTHETIC


def iso(delta):
    return (timezone.now() + delta).isoformat()


@mock.patch("safearrival.views.sms_configured", return_value=True)
class ApiTests(TestCase):
    def setUp(self):
        cache.clear()

    def create(self, **override):
        body = {"name": "Jane", "expected_arrival": iso(timedelta(hours=1)), "contacts": [PHONE_A]}
        body.update(override)
        return self.client.post(API, body, content_type="application/json")

    def call(self, method, path, token, body=None):
        return getattr(self.client, method)(
            API + path, body, content_type="application/json", headers={"X-Trip-Token": token})

    def test_create_sets_alert_one_hour_after_arrival(self, _):
        response = self.create()
        self.assertEqual(response.status_code, 201)
        trip = Trip.objects.get(pk=response.json()["id"])
        self.assertEqual(trip.alert_at - trip.expected_arrival, timedelta(minutes=60))

    def test_token_is_not_stored(self, _):
        data = self.create().json()
        trip = Trip.objects.get(pk=data["id"])
        self.assertNotEqual(trip.token_hash, data["token"])
        self.assertNotIn(data["token"], str(trip.__dict__))

    def test_rejects_bad_input(self, _):
        bad = [
            {"contacts": []},
            {"contacts": ["0911223344"]},                       # not E.164
            {"contacts": [f"+25190000000{i}" for i in range(6)]},   # too many
            {"name": "see evil.com"},                            # a link cannot ride in the name
            {"name": ""},
            {"expected_arrival": iso(-timedelta(minutes=1))},    # in the past
            {"expected_arrival": iso(timedelta(hours=25))},      # too far ahead
        ]
        for override in bad:
            with self.subTest(override=override):
                self.assertEqual(self.create(**override).status_code, 400)
        self.assertEqual(Trip.objects.count(), 0)

    def test_error_does_not_echo_input(self, _):
        body = self.create(contacts=["+1secretvalue"]).content.decode()
        self.assertNotIn("secretvalue", body)

    def test_duplicate_contacts_are_collapsed(self, _):
        data = self.create(contacts=[PHONE_A, PHONE_A, PHONE_B]).json()
        self.assertEqual(Trip.objects.get(pk=data["id"]).contacts, [PHONE_A, PHONE_B])

    def test_wrong_or_missing_token_looks_like_unknown_trip(self, _):
        data = self.create().json()
        for token in ["", "wrong"]:
            self.assertEqual(self.call("get", f"{data['id']}/", token).status_code, 404)
            self.assertEqual(self.call("post", f"{data['id']}/arrived/", token).status_code, 404)
        self.assertEqual(self.call("get", "00000000-0000-0000-0000-000000000000/", "x").status_code, 404)
        self.assertEqual(Trip.objects.count(), 1)

    def test_status_with_token(self, _):
        data = self.create().json()
        response = self.call("get", f"{data['id']}/", data["token"])
        self.assertEqual(response.json()["status"], "active")

    def test_arrived_and_cancel_delete_the_trip(self, _):
        for action in ["arrived", "cancel"]:
            data = self.create().json()
            self.assertEqual(self.call("post", f"{data['id']}/{action}/", data["token"]).status_code, 200)
            self.assertFalse(Trip.objects.filter(pk=data["id"]).exists())

    def test_extend_moves_both_times(self, _):
        data = self.create().json()
        before = Trip.objects.get(pk=data["id"])
        self.assertEqual(self.call("post", f"{data['id']}/extend/", data["token"], {"minutes": 30}).status_code, 200)
        after = Trip.objects.get(pk=data["id"])
        self.assertEqual(after.alert_at - before.alert_at, timedelta(minutes=30))
        self.assertEqual(after.expected_arrival - before.expected_arrival, timedelta(minutes=30))

    def test_extend_limits(self, _):
        data = self.create().json()
        for minutes in [0, 4, 121, "x"]:
            self.assertEqual(self.call("post", f"{data['id']}/extend/", data["token"], {"minutes": minutes}).status_code, 400)
        far = self.create(expected_arrival=iso(timedelta(hours=23, minutes=50))).json()
        self.assertEqual(self.call("post", f"{far['id']}/extend/", far["token"], {"minutes": 60}).status_code, 400)

    def test_extend_after_alert_is_refused(self, _):
        data = self.create().json()
        Trip.objects.filter(pk=data["id"]).update(status=Trip.ALERTED)
        self.assertEqual(self.call("post", f"{data['id']}/extend/", data["token"], {"minutes": 30}).status_code, 409)

    def test_arrived_still_works_after_alert(self, _):
        data = self.create().json()
        Trip.objects.filter(pk=data["id"]).update(status=Trip.ALERTED)
        self.assertEqual(self.call("post", f"{data['id']}/arrived/", data["token"]).status_code, 200)
        self.assertFalse(Trip.objects.exists())

    def test_create_is_rate_limited(self, _):
        codes = [self.create().status_code for _ in range(11)]
        self.assertEqual(codes[-1], 429)


class UnavailableTests(TestCase):
    def test_refuses_when_no_sms_provider_is_configured(self):
        with mock.patch.dict("os.environ", {"SMS_BACKEND": "twilio", "TWILIO_ACCOUNT_SID": ""}):
            response = self.client.post(API, {"name": "Jane", "expected_arrival": iso(timedelta(hours=1)),
                                              "contacts": [PHONE_A]}, content_type="application/json")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(Trip.objects.count(), 0)


class AlertTests(TestCase):
    def trip(self, **kw):
        defaults = dict(token_hash="h", name="Jane", contacts=[PHONE_A, PHONE_B],
                        expected_arrival=timezone.now() - timedelta(hours=2),
                        alert_at=timezone.now() - timedelta(minutes=1))
        defaults.update(kw)
        return Trip.objects.create(**defaults)

    def test_not_due_sends_nothing(self):
        self.trip(alert_at=timezone.now() + timedelta(minutes=5))
        with mock.patch("safearrival.services.send_sms") as send:
            result = services.process_due()
        send.assert_not_called()
        self.assertEqual(result["alerted"], 0)

    def test_due_trip_texts_everyone_once_and_clears_numbers(self):
        trip = self.trip()
        with mock.patch("safearrival.services.send_sms", return_value=True) as send:
            services.process_due()
            services.process_due()  # a second run must not text again
        self.assertEqual({c.args[0] for c in send.call_args_list}, {PHONE_A, PHONE_B})
        self.assertEqual(send.call_count, 2)
        self.assertIn("Jane", send.call_args.args[1])
        trip.refresh_from_db()
        self.assertEqual((trip.status, trip.contacts), (Trip.ALERTED, []))
        self.assertIsNotNone(trip.alerted_at)

    def test_checked_in_trip_is_never_texted(self):
        trip = self.trip()
        trip.delete()
        with mock.patch("safearrival.services.send_sms") as send:
            services.process_due()
        send.assert_not_called()

    def test_partial_failure_retries_only_the_failed_number(self):
        trip = self.trip()
        with mock.patch("safearrival.services.send_sms", side_effect=lambda to, body: to == PHONE_A):
            services.process_due()
        trip.refresh_from_db()
        self.assertEqual((trip.status, trip.contacts, trip.attempts), (Trip.ACTIVE, [PHONE_B], 1))
        self.assertGreater(trip.alert_at, timezone.now())
        Trip.objects.filter(pk=trip.pk).update(alert_at=timezone.now() - timedelta(seconds=1))
        with mock.patch("safearrival.services.send_sms", return_value=True) as send:
            services.process_due()
        self.assertEqual([c.args[0] for c in send.call_args_list], [PHONE_B])
        trip.refresh_from_db()
        self.assertEqual(trip.status, Trip.ALERTED)

    def test_gives_up_after_max_attempts_and_drops_numbers(self):
        trip = self.trip()
        with mock.patch("safearrival.services.send_sms", return_value=False):
            for _ in range(services.MAX_ATTEMPTS):
                Trip.objects.filter(pk=trip.pk).update(alert_at=timezone.now() - timedelta(seconds=1))
                result = services.process_due()
        trip.refresh_from_db()
        self.assertEqual((trip.status, trip.contacts), (Trip.FAILED, []))
        self.assertEqual(result["failed"], 1)

    def test_message_template_is_safe_with_braces_in_name(self):
        self.assertIn("{0}", services.build_message("{0}"))

    def test_purge(self):
        old = timezone.now() - timedelta(days=2)
        keep = self.trip(status=Trip.ALERTED, contacts=[], alert_at=timezone.now() - timedelta(hours=1))
        self.trip(status=Trip.ALERTED, contacts=[], alert_at=old)
        self.trip(status=Trip.FAILED, contacts=[], alert_at=old)
        self.trip(status=Trip.ACTIVE, alert_at=timezone.now() - timedelta(days=8))
        self.assertEqual(services.purge(), 3)
        self.assertEqual(list(Trip.objects.values_list("pk", flat=True)), [keep.pk])

    def test_logs_never_contain_numbers_or_names(self):
        self.trip(name="Jane")
        with self.assertLogs("safearrival", "INFO") as logs, mock.patch.dict("os.environ", {"SMS_BACKEND": "console"}):
            services.process_due()
        text = " ".join(logs.output)
        self.assertNotIn("+251", text)
        self.assertNotIn("Jane", text)

    def test_command_prints_counts_only(self):
        self.trip()
        out = StringIO()
        with mock.patch("safearrival.services.send_sms", return_value=True):
            call_command("send_due_alerts", stdout=out)
        self.assertIn("alerted=1", out.getvalue())
        self.assertNotIn("+251", out.getvalue())


class TwilioTests(TestCase):
    ENV = {"SMS_BACKEND": "twilio", "TWILIO_ACCOUNT_SID": "ACx", "TWILIO_AUTH_TOKEN": "t", "TWILIO_FROM": "+15550000000"}

    def test_success_and_failure(self):
        from safearrival import sms
        with mock.patch.dict("os.environ", self.ENV):
            self.assertTrue(sms.is_configured())
            ok = mock.MagicMock()
            ok.__enter__.return_value.status = 201
            with mock.patch("urllib.request.urlopen", return_value=ok):
                self.assertTrue(sms.send_sms(PHONE_A, "hi"))
            with mock.patch("urllib.request.urlopen", side_effect=OSError(PHONE_A)):
                with self.assertLogs("safearrival", "INFO") as logs:
                    self.assertFalse(sms.send_sms(PHONE_A, "hi"))
                self.assertNotIn(PHONE_A, " ".join(logs.output))