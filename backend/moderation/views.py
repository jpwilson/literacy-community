from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from messaging.models import Conversation, Message
from messaging.serializers import ConversationSerializer, MessageSerializer


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_staff


class AdminConversationListView(APIView):
    """Admin view: list all conversations with optional flag filter."""

    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = Conversation.objects.prefetch_related("participants", "messages").all()
        flagged_only = request.query_params.get("flagged")
        if flagged_only and flagged_only.lower() in ("true", "1"):
            qs = qs.filter(is_flagged=True)

        serializer = ConversationSerializer(qs, many=True, context={"request": request})
        return Response(serializer.data)


class AdminConversationDetailView(APIView):
    """Admin view: see all messages in any conversation."""

    permission_classes = [IsAdminUser]

    def get(self, request, conversation_id):
        try:
            conversation = Conversation.objects.get(id=conversation_id)
        except Conversation.DoesNotExist:
            return Response({"error": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        messages = conversation.messages.all()
        return Response(
            {
                "conversation": ConversationSerializer(conversation, context={"request": request}).data,
                "messages": MessageSerializer(messages, many=True).data,
            }
        )


class FlagConversationView(APIView):
    """Admin: flag or unflag a conversation."""

    permission_classes = [IsAdminUser]

    def post(self, request, conversation_id):
        try:
            conversation = Conversation.objects.get(id=conversation_id)
        except Conversation.DoesNotExist:
            return Response({"error": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        conversation.is_flagged = request.data.get("flagged", True)
        conversation.flag_reason = request.data.get("reason", "")
        conversation.save()

        return Response(
            {"id": conversation.id, "is_flagged": conversation.is_flagged, "flag_reason": conversation.flag_reason}
        )


class ModeratorMessageView(APIView):
    """Admin: enter a conversation as moderator and send a message."""

    permission_classes = [IsAdminUser]

    def post(self, request, conversation_id):
        try:
            conversation = Conversation.objects.get(id=conversation_id)
        except Conversation.DoesNotExist:
            return Response({"error": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        content = request.data.get("content")
        if not content:
            return Response({"error": "Content is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Add moderator as participant if not already
        if not conversation.participants.filter(id=request.user.id).exists():
            conversation.participants.add(request.user)

        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            content=content,
            is_moderation=True,
        )
        conversation.save()

        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)
