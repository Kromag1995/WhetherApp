import json
from datetime import datetime

from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST
from backend.utils import process_paths, get_weather_segments, best_route
from backend.routing import get_paths

@require_POST
def routing(request):
    data = json.loads(request.body)
    initial_datetime = data["initial_datetime"]
    weight = data["load_weight"]
    try:
        paths = get_paths(origin=data["origin"], destiny=data["destiny"])
        segmented_paths = process_paths(
            paths=paths, 
            initial_datetime=datetime.fromisoformat(initial_datetime)
        )
        weather_segment = get_weather_segments(
            segmented_paths=segmented_paths, 
            initial_datetime=initial_datetime, 
            weight=weight
        )
        best_route(weather_segment)
        return JsonResponse(
            data={
                "weather_segment": weather_segment,
                "paths": paths
            }
        )
    except Exception:
        return JsonResponse(
            data={
                "message": "There was an error while trying to calculate the routes, try again later"
            },
            status=500
        )


@ensure_csrf_cookie
def csrf_token(request):
    return JsonResponse({"detail": "CSRF cookie set"})
