from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MemberProfileViewSet, ProblemStatementViewSet, RegisterView

router = DefaultRouter()
router.register(r"profiles", MemberProfileViewSet, basename="profile")
router.register(r"problems", ProblemStatementViewSet, basename="problem")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("", include(router.urls)),
]
