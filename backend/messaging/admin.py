from django.contrib import admin
from .models import Conversation, Message


class MessageInline(admin.TabularInline):
    model = Message
    extra = 0
    readonly_fields = ["sender", "content", "timestamp", "is_read"]


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ["id", "get_participants", "is_flagged", "created_at", "updated_at"]
    list_filter = ["is_flagged"]
    inlines = [MessageInline]

    def get_participants(self, obj):
        return ", ".join(u.get_full_name() or u.username for u in obj.participants.all())
    get_participants.short_description = "Participants"


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ["sender", "conversation", "content_preview", "timestamp", "is_read"]
    list_filter = ["is_read", "is_moderation"]

    def content_preview(self, obj):
        return obj.content[:80]
