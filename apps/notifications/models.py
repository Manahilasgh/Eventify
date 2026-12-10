from django.conf import settings
from django.db import models


class Notification(models.Model):

    class Type(models.TextChoices):
        ORGANIZER = "organizer", "Organizer"
        BOOKING = "booking", "Booking"
        EVENT = "event", "Event"

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications"
    )

    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(
        max_length=20,
        choices=Type.choices
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title