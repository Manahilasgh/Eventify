import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

from .models import Notification
from .seriallizers import NotificationSerializer

logger = logging.getLogger(__name__)


def create_notification(recipient, title, message, notification_type):
    notification = Notification.objects.create(
        recipient=recipient,
        title=title,
        message=message,
        notification_type=notification_type,
    )

    data = dict(NotificationSerializer(notification).data)

    def broadcast():
        try:
            channel_layer = get_channel_layer()

            async_to_sync(channel_layer.group_send)(
                f"user_{recipient.id}",
                {
                    "type": "notification.message",
                    "data": data,
                }
            )
        except Exception:
            logger.exception("Failed to broadcast notification")

    transaction.on_commit(broadcast)

    return notification

def broadcast_ticket_update(event_id):
    def broadcast():
        try:
            channel_layer = get_channel_layer()

            async_to_sync(channel_layer.group_send)(
                f"event_{event_id}",
                {
                    "type": "ticket.update",
                    "data": {
                        "type": "ticket_update",
                        "event_id": event_id,
                    },
                }
            )
        except Exception:
            logger.exception("Failed to broadcast ticket update")

    transaction.on_commit(broadcast)