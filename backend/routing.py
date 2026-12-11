import requests
from django.conf import settings

R = 6378.137 # Radius of earth in KM
PI = 3.141592653
METER_PER_MILISECONDS_TO_MILES_PER_HOURE = 2237.41

def get_paths(origin, destiny, max_weight_factor=1.4, retries=1):
    data = {
        "profile": "car",
        "points": [
            origin,
            destiny
        ],
        "details": [
            "road_class",
            "surface"
        ],
        "algorithm": "alternative_route",
        "alternative_route.max_paths": 3,
        "alternative_route.max_weight_factor": max_weight_factor,
        "calc_points": True,
        "points_encoded": False
    }
    response = requests.post(
        url=f"https://graphhopper.com/api/1/route?key={settings.GRASHOPER_KEY}", 
        json=data,
        headers={"Content-Type": "application/json"}
    )
    body = response.json()
    if len(body["paths"]) < 3 and retries < 10:
        return get_paths(origin, destiny, max_weight_factor=max_weight_factor+1, retries=retries+1)
    paths = []
    for path in body["paths"]:
        paths.append({
            "coordinates": [origin] + path["points"]["coordinates"] + [destiny],
            "average_speed": (path["distance"] / path["time"]) * METER_PER_MILISECONDS_TO_MILES_PER_HOURE, # miles/hours
            "time": path["time"], # miliseconds
        })
    return paths
