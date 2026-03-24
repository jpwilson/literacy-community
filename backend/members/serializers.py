from django.contrib.auth.models import User
from rest_framework import serializers
from .models import MemberProfile, ProblemStatement, MemberProblemStatement
from districts.serializers import DistrictSummarySerializer


class ProblemStatementSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProblemStatement
        fields = ["id", "title", "description", "category"]


class MemberProblemStatementSerializer(serializers.ModelSerializer):
    problem_statement = ProblemStatementSerializer(read_only=True)
    problem_statement_id = serializers.PrimaryKeyRelatedField(
        queryset=ProblemStatement.objects.all(),
        source="problem_statement",
        write_only=True,
    )

    class Meta:
        model = MemberProblemStatement
        fields = ["id", "problem_statement", "problem_statement_id", "priority", "notes"]


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_staff"]
        read_only_fields = ["id", "is_staff"]


class MemberProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    district = DistrictSummarySerializer(read_only=True)
    district_id = serializers.PrimaryKeyRelatedField(
        queryset=__import__("districts.models", fromlist=["District"]).District.objects.all(),
        source="district",
        write_only=True,
        required=False,
    )
    problem_statements = ProblemStatementSerializer(many=True, read_only=True)
    selected_problems = MemberProblemStatementSerializer(
        source="memberproblemstatement_set", many=True, read_only=True
    )

    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = MemberProfile
        fields = [
            "id",
            "user",
            "district",
            "district_id",
            "role_title",
            "bio",
            "avatar",
            "avatar_url",
            "years_in_education",
            "phone",
            "problem_statements",
            "selected_problems",
            "is_visible",
            "joined_at",
        ]
        read_only_fields = ["joined_at"]
        extra_kwargs = {"avatar": {"write_only": True, "required": False}}

    def get_avatar_url(self, obj):
        # Prefer external URL (e.g. Unsplash) over uploaded file
        if obj.avatar_url:
            return obj.avatar_url
        if obj.avatar:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.avatar.url)
            return obj.avatar.url
        return None


class MemberProfileSummarySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    district = DistrictSummarySerializer(read_only=True)
    problem_statements = ProblemStatementSerializer(many=True, read_only=True)
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = MemberProfile
        fields = ["id", "user", "district", "role_title", "problem_statements", "avatar_url"]

    def get_avatar_url(self, obj):
        if obj.avatar_url:
            return obj.avatar_url
        if obj.avatar:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.avatar.url)
            return obj.avatar.url
        return None


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    district_id = serializers.IntegerField(required=False, allow_null=True)
    role_title = serializers.CharField(max_length=200, required=False, default="")
    bio = serializers.CharField(required=False, default="")
    problem_statement_ids = serializers.ListField(
        child=serializers.IntegerField(), required=False, default=list
    )

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already taken.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered.")
        return value

    def create(self, validated_data):
        problem_ids = validated_data.pop("problem_statement_ids", [])
        district_id = validated_data.pop("district_id", None)
        role_title = validated_data.pop("role_title", "")
        bio = validated_data.pop("bio", "")

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data["first_name"],
            last_name=validated_data["last_name"],
        )

        from districts.models import District

        district = None
        if district_id:
            district = District.objects.filter(id=district_id).first()

        profile = MemberProfile.objects.create(
            user=user,
            district=district,
            role_title=role_title,
            bio=bio,
        )

        for ps_id in problem_ids:
            MemberProblemStatement.objects.create(
                member=profile,
                problem_statement_id=ps_id,
            )

        return user
