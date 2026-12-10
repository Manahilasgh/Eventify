from django.urls import path
from .consumers import NotificationConsumer, EventConsumer

websocket_urlpatterns = [
    path("ws/notifications/", NotificationConsumer.as_asgi()),
    path("ws/events/<int:event_id>/", EventConsumer.as_asgi()),
]