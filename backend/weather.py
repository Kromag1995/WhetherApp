import time
import logging
import random

import requests
import numpy as np

logger = logging.getLogger(__name__)

WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"

def get_weather_for_segment(segment, initial_datetime, final_datetime, weight):
    lats, longs = [], []
    for coordinates in segment:
        lats.append(str(coordinates["origin"][0]))
        longs.append(str(coordinates["origin"][1]))
    params = {
        "latitude": ",".join(lats),
        "longitude": ",".join(longs),
        "hourly": ["rain", "snowfall", "wind_speed_10m"],
        "start_hour": initial_datetime,
        "end_hour": final_datetime,
        "wind_speed_unit": "mph",
    	"precipitation_unit": "inch",
    }
    response = weather_api_request(
        params=params,
        retries=10
    )
    body = response.json()
    weather_path = {
        "weather_segments": [],
        "severe_miles": 0,    
        "high_miles": 0,
        "average_risk": 0,
        "no_travel_risk": False,
        "best_route": False    
    }
    i ,j  = 0, 0
    total_risk = 0
    total_segments = len(segment)
    for coordinates in segment:
        if np.floor(coordinates["ETA"]) > j and j<len(body[i]["hourly"]["rain"])-1:
            j = j + 1
        risk = calculate_risk(
            rain=body[i]["hourly"]["rain"][j],
            snowfall=body[i]["hourly"]["snowfall"][j],
            wind=body[i]["hourly"]["wind_speed_10m"][j],
            weight=weight
        )
        weather_path["weather_segments"].append({
            "origin": coordinates["origin"],
            "rain": body[i]["hourly"]["rain"][j],
            "snowfall": body[i]["hourly"]["snowfall"][j],
            "wind": body[i]["hourly"]["wind_speed_10m"][j],
            "risk": risk,
            "eta": from_eta_to_hour_minute(coordinates["ETA"])
        })
        total_risk += risk
        if risk == 4:
            weather_path["no_travel_risk"] = True
        if risk == 3:
            weather_path["severe_miles"] += 1
        if risk == 2:
            weather_path["high_miles"] += 1
        i = i + 1
    weather_path["average_risk"] = np.round(total_risk / total_segments, 2)
    return weather_path

def calculate_risk(rain, snowfall, wind, weight):
    if rain < 0.1:
        risk_rain = 0
    elif rain < 0.25: 
        risk_rain = 1
    elif rain < 0.5: 
        risk_rain = 2
    elif rain < 1: 
        risk_rain = 3
    else:
        risk_rain = 4

    if wind < 25:
        risk_wind = 0
    elif wind < 35: 
        risk_wind = 1
    elif wind < 45:
        if weight > 40_000:
            risk_wind = 3
        else:
            risk_wind = 2
    elif wind < 55:
        if weight > 30_000: 
            risk_wind = 4
        else:
            risk_wind = 3
    else:
        risk_wind = 4
    if snowfall < 0.5:
        risk_snowfall = 0
    elif snowfall < 1: 
        risk_snowfall = 1
    elif snowfall < 2: 
        risk_snowfall = 2
    elif snowfall < 3: 
        risk_snowfall = 3
    else:
        risk_snowfall = 4
    return max(risk_rain, risk_wind, risk_snowfall)

def from_eta_to_hour_minute(eta):
    hours = eta // 1
    minutes = np.floor((eta - hours) * 60)
    return {"hours": hours, "minutes": minutes}

def weather_api_request(params, retries=10):
    for attempt in range(retries + 1):
        try:
            response = requests.get(
                url=WEATHER_API_URL,
                params=params,
                timeout=(5, 30)
            )

            response.raise_for_status()
            return response

        except requests.exceptions.HTTPError as exc:
            status_code = exc.response.status_code

            if status_code not in (429, 500, 502, 503, 504):
                raise

            if attempt == retries:
                raise

            retry_after = exc.response.headers.get("Retry-After")

            if retry_after and retry_after.isdigit():
                delay = int(retry_after)
            else:
                delay = 5 * (2 ** attempt) + random.uniform(0, 1)

            logger.warning(
                "Weather API error %s: %s. Retrying in %.2fs",
                status_code,
                exc.response.text,
                delay
            )

            time.sleep(delay)

        except (
            requests.exceptions.ConnectionError,
            requests.exceptions.Timeout
        ):
            if attempt == retries:
                raise

            time.sleep(5 * (2 ** attempt))
