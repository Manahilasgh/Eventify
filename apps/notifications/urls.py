from django.urls import path
from .views import (
    NotificationListAPIView,
    MarkAsReadAPIView,
    MarkAllAsReadAPIView,
    UnreadCountAPIView,
)

urlpatterns = [
    path("", NotificationListAPIView.as_view()),
    path("unread-count/", UnreadCountAPIView.as_view()),
    path("read-all/", MarkAllAsReadAPIView.as_view()),
    path("<int:pk>/read/", MarkAsReadAPIView.as_view()),
]