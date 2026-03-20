from django.db import models


class District(models.Model):
    DISTRICT_TYPE_CHOICES = [
        ("urban", "Urban"),
        ("suburban", "Suburban"),
        ("rural", "Rural"),
    ]

    name = models.CharField(max_length=255)
    state = models.CharField(max_length=2, help_text="Two-letter state abbreviation")
    district_type = models.CharField(max_length=10, choices=DISTRICT_TYPE_CHOICES)
    total_students = models.PositiveIntegerField(help_text="Total student enrollment")
    free_reduced_lunch_pct = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text="Percentage of students eligible for free/reduced lunch",
    )
    esl_pct = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text="Percentage of English as second language students",
    )
    minority_pct = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        help_text="Percentage of minority students",
    )
    iep_pct = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        help_text="Percentage of students with IEPs",
    )
    per_pupil_expenditure = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Per-pupil expenditure in dollars",
    )
    nces_id = models.CharField(
        max_length=20,
        blank=True,
        unique=True,
        null=True,
        help_text="NCES District ID",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["state", "name"]

    def __str__(self):
        return f"{self.name}, {self.state}"

    @property
    def size_category(self):
        if self.total_students < 1000:
            return "small"
        elif self.total_students < 10000:
            return "medium"
        elif self.total_students < 50000:
            return "large"
        return "very_large"
