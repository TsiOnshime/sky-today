import time

from django.core.management.base import BaseCommand

from safearrival.services import process_due, purge


class Command(BaseCommand):
    help = "Text trusted contacts for trips with no check-in. Run every minute (cron) or with --loop."

    def add_arguments(self, parser):
        parser.add_argument("--loop", action="store_true", help="keep running (a worker container)")
        parser.add_argument("--interval", type=int, default=30, help="seconds between runs with --loop")

    def run_once(self):
        result = process_due()
        purged = purge()
        self.stdout.write(f"alerted={result['alerted']} retrying={result['retrying']} "
                          f"failed={result['failed']} purged={purged}")  # counts only

    def handle(self, *args, **options):
        if not options["loop"]:
            return self.run_once()
        try:
            while True:
                self.run_once()
                time.sleep(options["interval"])
        except KeyboardInterrupt:
            pass