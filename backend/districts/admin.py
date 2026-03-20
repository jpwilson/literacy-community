from django.contrib import admin
from .models import District


@admin.register(District)
class DistrictAdmin(admin.ModelAdmin):
    list_display = ["name", "state", "district_type", "total_students", "free_reduced_lunch_pct", "esl_pct"]
    list_filter = ["state", "district_type"]
    search_fields = ["name", "state"]
    ordering = ["state", "name"]
