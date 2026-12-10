from django.db import IntegrityError, transaction
from rest_framework import generics, permissions, serializers

from apps.notifications.models import Notification
from apps.notifications.services import create_notification
from django.db import transaction

from .models import OrganizerProfile
from .serializers import (
    OrganizerApplicationSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterAPIView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class CurrentUserAPIView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ApplyOrganizerAPIView(generics.CreateAPIView):
    serializer_class = OrganizerApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

        create_notification(
            recipient=self.request.user,
            title="Application Submitted",
            message="Your organizer application is pending approval.",
            notification_type=Notification.Type.ORGANIZER,
        )
