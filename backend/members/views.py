from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from .models import MemberProfile, ProblemStatement, MemberProblemStatement
from .serializers import (
    MemberProfileSerializer,
    ProblemStatementSerializer,
    MemberProblemStatementSerializer,
    RegisterSerializer,
)


class RegisterView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "token": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class ProblemStatementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ProblemStatement.objects.filter(is_active=True)
    serializer_class = ProblemStatementSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class MemberProfileViewSet(viewsets.ModelViewSet):
    queryset = MemberProfile.objects.select_related("user", "district").prefetch_related(
        "problem_statements"
    )
    serializer_class = MemberProfileSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == "list":
            qs = qs.filter(is_visible=True)
        return qs

    @action(detail=False, methods=["get", "put", "patch"])
    def me(self, request):
        profile, _ = MemberProfile.objects.get_or_create(user=request.user)
        if request.method == "GET":
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=["post", "put"], url_path="me/problems")
    def update_problems(self, request):
        profile, _ = MemberProfile.objects.get_or_create(user=request.user)
        problem_ids = request.data.get("problem_statement_ids", [])

        # Clear existing and re-create
        MemberProblemStatement.objects.filter(member=profile).delete()
        for i, ps_id in enumerate(problem_ids):
            MemberProblemStatement.objects.create(
                member=profile,
                problem_statement_id=ps_id,
                priority=i + 1,
            )

        profile.refresh_from_db()
        serializer = self.get_serializer(profile)
        return Response(serializer.data)
