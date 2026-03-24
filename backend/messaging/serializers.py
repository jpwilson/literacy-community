from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ["id", "conversation", "sender", "sender_name", "content", "timestamp", "is_read", "is_moderation"]
        read_only_fields = ["sender", "timestamp", "is_moderation"]

    def get_sender_name(self, obj):
        return obj.sender.get_full_name() or obj.sender.username


class ConversationSerializer(serializers.ModelSerializer):
    participants = serializers.SerializerMethodField()
    last_message = MessageSerializer(read_only=True)
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ["id", "participants", "last_message", "unread_count", "created_at", "updated_at", "is_flagged"]

    def get_participants(self, obj):
        participants = []
        for u in obj.participants.all():
            avatar_url = None
            if hasattr(u, 'profile'):
                profile = u.profile
                if profile.avatar_url:
                    avatar_url = profile.avatar_url
                elif profile.avatar:
                    request = self.context.get("request")
                    if request:
                        avatar_url = request.build_absolute_uri(profile.avatar.url)
            participants.append({
                "id": u.id,
                "username": u.username,
                "full_name": u.get_full_name() or u.username,
                "avatar_url": avatar_url,
            })
        return participants

    def get_unread_count(self, obj):
        request = self.context.get("request")
        if request and request.user:
            return obj.messages.filter(is_read=False).exclude(sender=request.user).count()
        return 0


class SendMessageSerializer(serializers.Serializer):
    recipient_id = serializers.IntegerField(required=False)
    conversation_id = serializers.IntegerField(required=False)
    content = serializers.CharField()

    def validate(self, data):
        if not data.get("recipient_id") and not data.get("conversation_id"):
            raise serializers.ValidationError(
                "Provide either recipient_id (to start a new conversation) or conversation_id."
            )
        return data
