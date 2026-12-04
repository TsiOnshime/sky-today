import json
from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from directory.management.commands.seed_directory import SOURCE
from directory.models import Service


class SeedTests(TestCase):
    def seed(self):
        call_command("seed_directory", stdout=StringIO())

    def test_seeding_twice_creates_no_duplicates(self):
        expected = len(json.loads(SOURCE.read_text(encoding="utf-8")))
        self.seed()
        self.seed()
        self.assertEqual(Service.objects.count(), expected)

    def test_api_returns_entries(self):
        self.seed()
        response = self.client.get("/api/services/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), Service.objects.count())
