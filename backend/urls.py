from django.urls import path

from . import views

urlpatterns = [
    path("", views.routing, name="routing"),
    path("csrf/", views.csrf_token, name="csrf_token"),
]
