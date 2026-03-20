from django.contrib import admin
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/token/", obtain_auth_token, name="api_token_auth"),
    path("api/districts/", include("districts.urls")),
    path("api/members/", include("members.urls")),
    path("api/matching/", include("matching.urls")),
    path("api/messaging/", include("messaging.urls")),
    path("api/moderation/", include("moderation.urls")),
]
