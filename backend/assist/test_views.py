import os
from unittest import mock

from django.core.cache import cache
from django.test import SimpleTestCase


@mock.patch.dict(os.environ, {"GEMINI_API_KEY": ""})
class ViewTests(SimpleTestCase):
    def setUp(self):
        cache.clear()

    def post(self, body):
        return self.client.post("/api/assist/", body, content_type="application/json")

    def test_danger_without_key(self):
        self.assertTrue(self.post({"text": "SYNTHETIC he has a knife"}).json()["danger"])

    def test_bad_bodies_fall_back(self):
        for body in ["not json", "[]", '{"text": 5}']:
            self.assertTrue(self.post(body).json()["fallback"])

    def test_rate_limit_logs_event_only(self):
        with self.assertLogs("assist", "WARNING") as logs:
            codes = [self.post({"text": "SYNTHETIC secret words"}).status_code for _ in range(11)]
        self.assertEqual(codes[-1], 429)
        self.assertNotIn("secret", " ".join(logs.output))
