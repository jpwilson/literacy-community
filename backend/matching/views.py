import math
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from members.models import MemberProfile
from members.serializers import MemberProfileSummarySerializer


def compute_demographic_similarity(d1, d2):
    """
    Compute a demographic similarity score (0-1) between two districts.
    Uses normalized Euclidean distance across key metrics.
    """
    if d1 is None or d2 is None:
        return 0.0

    # Normalization ranges (approximate real-world ranges)
    metrics = [
        (float(d1.free_reduced_lunch_pct), float(d2.free_reduced_lunch_pct), 100.0),
        (float(d1.esl_pct), float(d2.esl_pct), 100.0),
        (float(d1.minority_pct), float(d2.minority_pct), 100.0),
        (float(d1.iep_pct), float(d2.iep_pct), 30.0),
    ]

    # Normalized size comparison (log scale since district sizes vary enormously)
    if d1.total_students > 0 and d2.total_students > 0:
        size_diff = abs(math.log10(d1.total_students) - math.log10(d2.total_students))
        size_sim = max(0, 1 - size_diff / 3.0)  # 3 orders of magnitude = 0 similarity
    else:
        size_sim = 0.0

    # District type match bonus
    type_sim = 1.0 if d1.district_type == d2.district_type else 0.3

    # Calculate Euclidean distance for percentage metrics
    sum_sq = sum(((a - b) / r) ** 2 for a, b, r in metrics)
    pct_sim = max(0, 1 - math.sqrt(sum_sq / len(metrics)))

    # Weighted combination
    score = (pct_sim * 0.4) + (size_sim * 0.3) + (type_sim * 0.3)
    return round(score, 3)


def compute_problem_overlap(ps_set1, ps_set2):
    """
    Compute Jaccard similarity of problem statement sets.
    Returns a score between 0 and 1.
    """
    if not ps_set1 or not ps_set2:
        return 0.0

    intersection = ps_set1 & ps_set2
    union = ps_set1 | ps_set2

    if not union:
        return 0.0

    return round(len(intersection) / len(union), 3)


def compute_match_score(member1, member2, demo_weight=0.4, problem_weight=0.6):
    """
    Compute overall match score between two members.
    Weighted combination of demographic similarity and problem statement overlap.
    """
    demo_score = compute_demographic_similarity(member1.district, member2.district)
    ps1 = set(member1.problem_statements.values_list("id", flat=True))
    ps2 = set(member2.problem_statements.values_list("id", flat=True))
    problem_score = compute_problem_overlap(ps1, ps2)

    overall = (demo_score * demo_weight) + (problem_score * problem_weight)
    return {
        "overall": round(overall, 3),
        "demographic_similarity": demo_score,
        "problem_overlap": problem_score,
        "shared_problems": list(ps1 & ps2),
    }


class MatchView(APIView):
    """Find members with similar demographics and/or shared problem statements."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            current_profile = request.user.profile
        except MemberProfile.DoesNotExist:
            return Response({"error": "Complete your profile first."}, status=400)

        # Optional filters
        district_type = request.query_params.get("district_type")
        min_students = request.query_params.get("min_students")
        max_students = request.query_params.get("max_students")
        problem_ids = request.query_params.getlist("problem_ids")
        min_score = float(request.query_params.get("min_score", 0.1))

        candidates = (
            MemberProfile.objects.filter(is_visible=True)
            .exclude(user=request.user)
            .select_related("user", "district")
            .prefetch_related("problem_statements")
        )

        if district_type:
            candidates = candidates.filter(district__district_type=district_type)
        if min_students:
            candidates = candidates.filter(district__total_students__gte=int(min_students))
        if max_students:
            candidates = candidates.filter(district__total_students__lte=int(max_students))
        if problem_ids:
            candidates = candidates.filter(
                problem_statements__id__in=problem_ids
            ).distinct()

        results = []
        for candidate in candidates:
            scores = compute_match_score(current_profile, candidate)
            if scores["overall"] >= min_score:
                results.append(
                    {
                        "member": MemberProfileSummarySerializer(candidate).data,
                        "scores": scores,
                    }
                )

        results.sort(key=lambda x: x["scores"]["overall"], reverse=True)

        return Response(
            {
                "count": len(results),
                "results": results[:50],  # Cap at 50 results
            }
        )
