"""
Management command to seed the database with sample data:
districts, problem statements, and test users.
"""
from django.core.management.base import BaseCommand
from django.core.management import call_command
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from districts.models import District
from members.models import MemberProfile, ProblemStatement, MemberProblemStatement


PROBLEM_STATEMENTS = [
    {
        "title": "Implementing new curriculum materials",
        "description": "Challenges related to adopting and rolling out new literacy curriculum across the district.",
        "category": "Curriculum",
    },
    {
        "title": "Improving early reading intervention programs",
        "description": "Strengthening K-3 intervention systems for struggling readers.",
        "category": "Intervention",
    },
    {
        "title": "Addressing reading achievement gaps",
        "description": "Closing persistent gaps in reading proficiency across student subgroups.",
        "category": "Equity",
    },
    {
        "title": "Building teacher capacity in literacy instruction",
        "description": "Professional development and support for teachers delivering literacy instruction.",
        "category": "Professional Development",
    },
    {
        "title": "Integrating technology in literacy education",
        "description": "Effective use of edtech tools and digital resources for literacy learning.",
        "category": "Technology",
    },
    {
        "title": "Supporting multilingual learners in literacy",
        "description": "Literacy strategies for English learners and multilingual students.",
        "category": "Equity",
    },
    {
        "title": "Developing family literacy engagement programs",
        "description": "Building partnerships with families to support literacy at home.",
        "category": "Community",
    },
    {
        "title": "Transitioning to science of reading approaches",
        "description": "Shifting instructional practice toward evidence-based reading science.",
        "category": "Curriculum",
    },
    {
        "title": "Improving adolescent literacy outcomes",
        "description": "Addressing literacy needs of middle and high school students.",
        "category": "Intervention",
    },
    {
        "title": "Building sustainable literacy coaching models",
        "description": "Creating and maintaining effective instructional coaching programs.",
        "category": "Professional Development",
    },
]

TEST_USERS = [
    {
        "username": "maria_garcia",
        "email": "maria@example.com",
        "first_name": "Maria",
        "last_name": "Garcia",
        "role_title": "Director of Literacy",
        "bio": "20 years in urban education. Passionate about science of reading and early intervention.",
        "years_in_education": 20,
        "district_name": "Chicago Public Schools",
        "problem_ids": [1, 2, 3, 8],
    },
    {
        "username": "james_wilson",
        "email": "james@example.com",
        "first_name": "James",
        "last_name": "Wilson",
        "role_title": "Curriculum Coordinator",
        "bio": "Former reading specialist. Now leading curriculum adoption for a large suburban district.",
        "years_in_education": 15,
        "district_name": "Naperville CUSD 203",
        "problem_ids": [1, 4, 5, 8],
    },
    {
        "username": "aisha_johnson",
        "email": "aisha@example.com",
        "first_name": "Aisha",
        "last_name": "Johnson",
        "role_title": "Assistant Superintendent",
        "bio": "Focus on equity and closing achievement gaps in literacy across diverse communities.",
        "years_in_education": 18,
        "district_name": "Houston ISD",
        "problem_ids": [3, 6, 7, 9],
    },
    {
        "username": "david_chen",
        "email": "david@example.com",
        "first_name": "David",
        "last_name": "Chen",
        "role_title": "Literacy Coach Lead",
        "bio": "Building coaching models that scale. Interested in technology-enhanced instruction.",
        "years_in_education": 12,
        "district_name": "Irvine USD",
        "problem_ids": [4, 5, 10],
    },
    {
        "username": "sarah_miller",
        "email": "sarah@example.com",
        "first_name": "Sarah",
        "last_name": "Miller",
        "role_title": "Reading Specialist Supervisor",
        "bio": "Rural education advocate. Working to bring evidence-based practices to small districts.",
        "years_in_education": 10,
        "district_name": "Harlan County Schools",
        "problem_ids": [2, 4, 8, 10],
    },
    {
        "username": "admin_user",
        "email": "admin@literacyleaders.org",
        "first_name": "Admin",
        "last_name": "User",
        "role_title": "Platform Administrator",
        "bio": "Community moderator and support.",
        "years_in_education": 0,
        "district_name": None,
        "problem_ids": [],
        "is_staff": True,
        "is_superuser": True,
    },
]


class Command(BaseCommand):
    help = "Seed the database with sample districts, problem statements, and test users"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear existing data before seeding",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            self.stdout.write("Clearing existing data...")
            MemberProblemStatement.objects.all().delete()
            MemberProfile.objects.all().delete()
            User.objects.filter(is_superuser=False).delete()
            ProblemStatement.objects.all().delete()
            District.objects.all().delete()

        # 1. Seed districts
        self.stdout.write("Seeding districts...")
        call_command("ingest_districts")

        # 2. Seed problem statements
        self.stdout.write("Seeding problem statements...")
        ps_objects = []
        for ps_data in PROBLEM_STATEMENTS:
            obj, created = ProblemStatement.objects.get_or_create(
                title=ps_data["title"],
                defaults=ps_data,
            )
            ps_objects.append(obj)
            if created:
                self.stdout.write(f"  Created: {obj.title}")

        # 3. Seed test users
        self.stdout.write("Seeding test users...")
        for user_data in TEST_USERS:
            if User.objects.filter(username=user_data["username"]).exists():
                self.stdout.write(f"  Skipping {user_data['username']} (already exists)")
                continue

            user = User.objects.create_user(
                username=user_data["username"],
                email=user_data["email"],
                password="testpass123",
                first_name=user_data["first_name"],
                last_name=user_data["last_name"],
            )
            if user_data.get("is_staff"):
                user.is_staff = True
                user.is_superuser = user_data.get("is_superuser", False)
                user.save()

            Token.objects.get_or_create(user=user)

            district = None
            if user_data["district_name"]:
                district = District.objects.filter(name=user_data["district_name"]).first()

            profile = MemberProfile.objects.create(
                user=user,
                district=district,
                role_title=user_data["role_title"],
                bio=user_data["bio"],
                years_in_education=user_data.get("years_in_education", 0),
            )

            for ps_id in user_data.get("problem_ids", []):
                if ps_id <= len(ps_objects):
                    MemberProblemStatement.objects.create(
                        member=profile,
                        problem_statement=ps_objects[ps_id - 1],
                        priority=user_data["problem_ids"].index(ps_id) + 1,
                    )

            self.stdout.write(f"  Created user: {user.username}")

        self.stdout.write(self.style.SUCCESS("Seeding complete!"))
        self.stdout.write(f"  Districts: {District.objects.count()}")
        self.stdout.write(f"  Problem Statements: {ProblemStatement.objects.count()}")
        self.stdout.write(f"  Users: {User.objects.count()}")
        self.stdout.write("\nTest credentials (all passwords: testpass123):")
        for u in TEST_USERS:
            self.stdout.write(f"  {u['username']} - {u['role_title']}")
