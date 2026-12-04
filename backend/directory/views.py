from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Service


@api_view(["GET"])
def service_list(request):
    return Response(list(Service.objects.order_by("id").values()))
