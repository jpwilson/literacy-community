from django.db import models
from django.contrib.auth.models import User


class Conversation(models.Model):
    """A conversation between two or more members."""

    participants = models.ManyToManyField(User, related_name="conversations")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_flagged = models.BooleanField(default=False)
    flag_reason = models.TextField(blank=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        names = ", ".join(u.get_full_name() or u.username for u in self.participants.all()[:3])
        return f"Conversation: {names}"

    @property
    def last_message(self):
        return self.messages.order_by("-timestamp").first()


class Message(models.Model):
    """An individual message within a conversation."""

    conversation = models.ForeignKey(
        Conversation, on_delete=models.CASCADE, related_name="messages"
    )
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_messages")
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    is_moderation = models.BooleanField(
        default=False, help_text="True if sent by a moderator entering the conversation"
    )

    class Meta:
        ordering = ["timestamp"]

    def __str__(self):
        return f"{self.sender.username}: {self.content[:50]}"
