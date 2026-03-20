from rest_framework import serializers
from .models import District


class DistrictSerializer(serializers.ModelSerializer):
    size_category = serializers.ReadOnlyField()

    class Meta:
        model = District
        fields = [
            "id",
            "name",
            "state",
            "district_type",
            "total_students",
            "size_category",
            "free_reduced_lunch_pct",
            "esl_pct",
            "minority_pct",
            "iep_pct",
            "per_pupil_expenditure",
            "nces_id",
        ]


class DistrictSummarySerializer(serializers.ModelSerializer):
    size_category = serializers.ReadOnlyField()

    class Meta:
        model = District
        fields = ["id", "name", "state", "district_type", "total_students", "size_category"]
