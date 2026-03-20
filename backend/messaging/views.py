from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db.models import Q
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer, SendMessageSerializer


class ConversationListView(generics.ListAPIView):
    """List all conversations for the current user."""

    serializer_class = ConversationSerializer

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).prefetch_related("participants", "messages")


class ConversationDetailView(generics.RetrieveAPIView):
    """Get a single conversation with its messages."""

    serializer_class = ConversationSerializer

    def get_queryset(self):
        return Conversation.objects.filter(participants=self.request.user)


class ConversationMessagesView(generics.ListAPIView):
    """List all messages in a conversation."""

    serializer_class = MessageSerializer

    def get_queryset(self):
        conversation_id = self.kwargs["conversation_id"]
        # Verify user is a participant
        conversation = Conversation.objects.filter(
            id=conversation_id, participants=self.request.user
        ).first()
        if not conversation:
            return Message.objects.none()
        return Message.objects.filter(conversation_id=conversation_id)


class SendMessageView(APIView):
    """Send a message. Either starts a new conversation or continues an existing one."""

    def post(self, request):
        serializer = SendMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if data.get("conversation_id"):
            # Continue existing conversation
            try:
                conversation = Conversation.objects.get(
                    id=data["conversation_id"],
                    participants=request.user,
                )
            except Conversation.DoesNotExist:
                return Response(
                    {"error": "Conversation not found."}, status=status.HTTP_404_NOT_FOUND
                )
        else:
            # Start new conversation or find existing one with this recipient
            try:
                recipient = User.objects.get(id=data["recipient_id"])
            except User.DoesNotExist:
                return Response(
                    {"error": "Recipient not found."}, status=status.HTTP_404_NOT_FOUND
                )

            if recipient == request.user:
                return Response(
                    {"error": "Cannot message yourself."}, status=status.HTTP_400_BAD_REQUEST
                )

            # Check for existing 1:1 conversation
            existing = Conversation.objects.filter(
                participants=request.user
            ).filter(participants=recipient)

            # Filter to only 1:1 conversations (exactly 2 participants)
            conversation = None
            for conv in existing:
                if conv.participants.count() == 2:
                    conversation = conv
                    break

            if not conversation:
                conversation = Conversation.objects.create()
                conversation.participants.add(request.user, recipient)

        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            content=data["content"],
        )

        # Update conversation timestamp
        conversation.save()  # triggers auto_now on updated_at

        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)


class MarkReadView(APIView):
    """Mark all messages in a conversation as read for the current user."""

    def post(self, request, conversation_id):
        try:
            conversation = Conversation.objects.get(
                id=conversation_id, participants=request.user
            )
        except Conversation.DoesNotExist:
            return Response(
                {"error": "Conversation not found."}, status=status.HTTP_404_NOT_FOUND
            )

        updated = Message.objects.filter(
            conversation=conversation, is_read=False
        ).exclude(sender=request.user).update(is_read=True)

        return Response({"marked_read": updated})
