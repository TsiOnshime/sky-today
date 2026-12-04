import json
from django.conf import settings
from django.core.management.base import BaseCommand
from directory.models import Service

SOURCE = settings.BASE_DIR.parent / "frontend/src/data/directory.json"


class Command(BaseCommand):
    help = "Load the versioned directory file into Postgres."

    def handle(self, *args, **options):
        rows = json.loads(SOURCE.read_text(encoding="utf-8"))
        for row in rows:
            Service.objects.update_or_create(id=row["id"], defaults=row)
        Service.objects.exclude(id__in=[r["id"] for r in rows]).delete()
        self.stdout.write(f"Seeded {len(rows)} services")
