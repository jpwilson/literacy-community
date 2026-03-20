from django.urls import path
from .views import (
    AdminConversationListView,
    AdminConversationDetailView,
    FlagConversationView,
    ModeratorMessageView,
)

urlpatterns = [
    path("conversations/", AdminConversationListView.as_view(), name="admin-conversations"),
    path(
        "conversations/<int:conversation_id>/",
        AdminConversationDetailView.as_view(),
        name="admin-conversation-detail",
    ),
    path(
        "conversations/<int:conversation_id>/flag/",
        FlagConversationView.as_view(),
        name="flag-conversation",
    ),
    path(
        "conversations/<int:conversation_id>/moderate/",
        ModeratorMessageView.as_view(),
        name="moderator-message",
    ),
]
