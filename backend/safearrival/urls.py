from django.urls import path
from . import views

urlpatterns = [
    path("", views.create),
    path("<uuid:pk>/", views.detail),
    path("<uuid:pk>/arrived/", views.arrived),
    path("<uuid:pk>/extend/", views.extend),
    path("<uuid:pk>/cancel/", views.cancel),
]