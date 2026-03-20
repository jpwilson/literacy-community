from rest_framework import viewsets, permissions
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import District
from .serializers import DistrictSerializer


class DistrictViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = District.objects.all()
    serializer_class = DistrictSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["state", "district_type"]
    search_fields = ["name", "state"]
    ordering_fields = ["name", "total_students", "free_reduced_lunch_pct", "esl_pct"]

    def get_queryset(self):
        qs = super().get_queryset()
        min_students = self.request.query_params.get("min_students")
        max_students = self.request.query_params.get("max_students")
        min_frl = self.request.query_params.get("min_frl")
        max_frl = self.request.query_params.get("max_frl")

        if min_students:
            qs = qs.filter(total_students__gte=int(min_students))
        if max_students:
            qs = qs.filter(total_students__lte=int(max_students))
        if min_frl:
            qs = qs.filter(free_reduced_lunch_pct__gte=float(min_frl))
        if max_frl:
            qs = qs.filter(free_reduced_lunch_pct__lte=float(max_frl))

        return qs
