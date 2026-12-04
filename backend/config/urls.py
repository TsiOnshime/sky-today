from django.urls import include, path

urlpatterns = [
    path("api/services/", include("directory.urls")),
    path("api/assist/", include("assist.urls")),
]
