from django.db import models


class Service(models.Model):
    """Public service info only. Never add anything about a user."""
    id = models.SlugField(primary_key=True)
    name = models.CharField(max_length=200)
    type = models.CharField(max_length=20)
    services = models.JSONField(default=list)
    region = models.CharField(max_length=60)
    address = models.CharField(max_length=300)
    hours = models.JSONField(default=dict)
    cost = models.CharField(max_length=10)
    languages = models.JSONField(default=list)
    accessibility = models.CharField(max_length=300, blank=True)
    phone = models.CharField(max_length=30)
    verified_date = models.DateField(null=True, blank=True)
    verified_by = models.CharField(max_length=80, blank=True)
    synthetic = models.BooleanField(default=True)
