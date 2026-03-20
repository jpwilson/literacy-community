"""
Management command to ingest school district data.

In production, this would pull from:
- NCES (National Center for Education Statistics) Common Core of Data
- US Census Bureau SAIPE (Small Area Income and Poverty Estimates)
- State education department APIs

For now, it seeds sample data representative of real district profiles.
"""
from django.core.management.base import BaseCommand
from districts.models import District


SAMPLE_DISTRICTS = [
    {
        "name": "Chicago Public Schools",
        "state": "IL",
        "district_type": "urban",
        "total_students": 340000,
        "free_reduced_lunch_pct": 77.0,
        "esl_pct": 19.5,
        "minority_pct": 89.0,
        "iep_pct": 14.2,
        "per_pupil_expenditure": 16800,
        "nces_id": "1709930",
    },
    {
        "name": "Naperville CUSD 203",
        "state": "IL",
        "district_type": "suburban",
        "total_students": 17500,
        "free_reduced_lunch_pct": 12.0,
        "esl_pct": 8.3,
        "minority_pct": 42.0,
        "iep_pct": 11.5,
        "per_pupil_expenditure": 14200,
        "nces_id": "1728350",
    },
    {
        "name": "Houston ISD",
        "state": "TX",
        "district_type": "urban",
        "total_students": 197000,
        "free_reduced_lunch_pct": 80.5,
        "esl_pct": 33.2,
        "minority_pct": 91.0,
        "iep_pct": 9.8,
        "per_pupil_expenditure": 12400,
        "nces_id": "4823640",
    },
    {
        "name": "Plano ISD",
        "state": "TX",
        "district_type": "suburban",
        "total_students": 51000,
        "free_reduced_lunch_pct": 28.0,
        "esl_pct": 15.7,
        "minority_pct": 65.0,
        "iep_pct": 10.3,
        "per_pupil_expenditure": 10800,
        "nces_id": "4838430",
    },
    {
        "name": "Rural Valley SD",
        "state": "PA",
        "district_type": "rural",
        "total_students": 650,
        "free_reduced_lunch_pct": 55.0,
        "esl_pct": 2.1,
        "minority_pct": 12.0,
        "iep_pct": 18.0,
        "per_pupil_expenditure": 13600,
        "nces_id": "4225500",
    },
    {
        "name": "Los Angeles USD",
        "state": "CA",
        "district_type": "urban",
        "total_students": 430000,
        "free_reduced_lunch_pct": 80.0,
        "esl_pct": 25.8,
        "minority_pct": 90.5,
        "iep_pct": 13.0,
        "per_pupil_expenditure": 18200,
        "nces_id": "0622710",
    },
    {
        "name": "Irvine USD",
        "state": "CA",
        "district_type": "suburban",
        "total_students": 36000,
        "free_reduced_lunch_pct": 15.0,
        "esl_pct": 18.5,
        "minority_pct": 68.0,
        "iep_pct": 9.5,
        "per_pupil_expenditure": 12800,
        "nces_id": "0621390",
    },
    {
        "name": "Harlan County Schools",
        "state": "KY",
        "district_type": "rural",
        "total_students": 3800,
        "free_reduced_lunch_pct": 82.0,
        "esl_pct": 1.5,
        "minority_pct": 6.0,
        "iep_pct": 20.0,
        "per_pupil_expenditure": 11200,
        "nces_id": "2101890",
    },
    {
        "name": "Atlanta Public Schools",
        "state": "GA",
        "district_type": "urban",
        "total_students": 52000,
        "free_reduced_lunch_pct": 72.0,
        "esl_pct": 12.0,
        "minority_pct": 83.0,
        "iep_pct": 12.5,
        "per_pupil_expenditure": 15400,
        "nces_id": "1300120",
    },
    {
        "name": "Cobb County SD",
        "state": "GA",
        "district_type": "suburban",
        "total_students": 107000,
        "free_reduced_lunch_pct": 42.0,
        "esl_pct": 11.0,
        "minority_pct": 62.0,
        "iep_pct": 11.8,
        "per_pupil_expenditure": 11500,
        "nces_id": "1301230",
    },
    {
        "name": "Delta-Schoolcraft ISD",
        "state": "MI",
        "district_type": "rural",
        "total_students": 2200,
        "free_reduced_lunch_pct": 60.0,
        "esl_pct": 1.0,
        "minority_pct": 8.0,
        "iep_pct": 16.5,
        "per_pupil_expenditure": 12000,
        "nces_id": "2612090",
    },
    {
        "name": "Denver Public Schools",
        "state": "CO",
        "district_type": "urban",
        "total_students": 90000,
        "free_reduced_lunch_pct": 60.0,
        "esl_pct": 32.0,
        "minority_pct": 75.0,
        "iep_pct": 11.0,
        "per_pupil_expenditure": 13200,
        "nces_id": "0803360",
    },
]


class Command(BaseCommand):
    help = "Ingest sample school district data (stub for real NCES data pipeline)"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear existing district data before ingesting",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            count = District.objects.count()
            District.objects.all().delete()
            self.stdout.write(f"Cleared {count} existing districts.")

        created_count = 0
        updated_count = 0

        for data in SAMPLE_DISTRICTS:
            district, created = District.objects.update_or_create(
                nces_id=data["nces_id"],
                defaults=data,
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Done: {created_count} districts created, {updated_count} updated."
            )
        )
