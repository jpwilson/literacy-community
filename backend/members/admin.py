from django.contrib import admin
from .models import MemberProfile, ProblemStatement, MemberProblemStatement


class MemberProblemStatementInline(admin.TabularInline):
    model = MemberProblemStatement
    extra = 0


@admin.register(MemberProfile)
class MemberProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "role_title", "district", "is_visible", "joined_at"]
    list_filter = ["is_visible", "district__district_type", "district__state"]
    search_fields = ["user__username", "user__first_name", "user__last_name", "role_title"]
    inlines = [MemberProblemStatementInline]


@admin.register(ProblemStatement)
class ProblemStatementAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "is_active"]
    list_filter = ["category", "is_active"]
