from django.db import models
from django.contrib.auth.models import User
from districts.models import District


class ProblemStatement(models.Model):
    """Predefined literacy challenges that members can self-select."""

    title = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class MemberProfile(models.Model):
    """Extended profile for community members (literacy leaders / district admins)."""

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    district = models.ForeignKey(
        District, on_delete=models.SET_NULL, null=True, blank=True, related_name="members"
    )
    role_title = models.CharField(
        max_length=200,
        blank=True,
        help_text="e.g., Director of Literacy, Curriculum Coordinator",
    )
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    avatar_url = models.URLField(max_length=500, blank=True, help_text="External avatar URL (e.g. Unsplash)")
    years_in_education = models.PositiveIntegerField(null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    problem_statements = models.ManyToManyField(
        ProblemStatement,
        through="MemberProblemStatement",
        blank=True,
        related_name="members",
    )
    is_visible = models.BooleanField(
        default=True, help_text="Whether this profile appears in search results"
    )
    joined_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} - {self.role_title}"


class MemberProblemStatement(models.Model):
    """Through table linking members to their selected problem statements."""

    member = models.ForeignKey(MemberProfile, on_delete=models.CASCADE)
    problem_statement = models.ForeignKey(ProblemStatement, on_delete=models.CASCADE)
    priority = models.PositiveIntegerField(
        default=0, help_text="0 = no priority set, 1 = highest priority"
    )
    notes = models.TextField(blank=True, help_text="Member's specific context for this challenge")
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["member", "problem_statement"]
        ordering = ["priority", "added_at"]

    def __str__(self):
        return f"{self.member} -> {self.problem_statement}"
