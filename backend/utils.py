from datetime import timedelta, datetime

import numpy as np

from backend.weather import get_weather_for_segment

R = 6378.137 # Radius of earth in KM
PI = 3.141592653
METER_PER_MILISECONDS_TO_MILES_PER_HOURE = 2237.41

def paths_to_segments(path, max_length):
    segments = []
    lat1, lon1, ETA = 0, 0, 0
    for coordinate in path["coordinates"]:
        if not lat1:
            lat1 = coordinate[1]
        if not lon1:
            lon1 = coordinate[0]
        length = from_lat_long_to_miles(lat1, lon1, coordinate[1], coordinate[0])
        if length > max_length:
            ETA = ETA + length / path["average_speed"] 
            segments.append({
                "origin": [lat1, lon1],
                "length": length,
                "ETA": ETA # Hours
            })
            lat1, lon1 = coordinate[1], coordinate[0]
    return segments

def from_lat_long_to_miles(lat1, lon1, lat2, lon2):
    dLat = (lat2- lat1) * PI / 180
    dLon = (lon2- lon1) * PI / 180
    a = np.sin(dLat/2) * np.sin(dLat/2) + np.cos(lat1 * PI / 180) * np.cos(lat2 * PI / 180) * np.sin(dLon/2) * np.sin(dLon/2)
    c = 2 * np.atan2(np.sqrt(a), np.sqrt(1-a))
    d = R * c
    return d / 1.609
    
def process_paths(paths, initial_datetime):
    date_limit = timedelta(days=15)+datetime.today()
    segmented_paths = {
        "10": [],
        "25": [],
        "50": [],
    }
    for k in segmented_paths.keys():
        for path in paths:
            arrival_datetime = timedelta(milliseconds=path["time"]) + initial_datetime
            arrival_datetime_weather = arrival_datetime 
            if arrival_datetime > date_limit:
                arrival_datetime_weather = date_limit
            segmented_paths[k].append({
                "segment": paths_to_segments(
                    path=path, 
                    max_length=int(k)
                ),
                "arrival_datetime": (arrival_datetime).strftime("%Y-%m-%dT%H:%M"),
                "arrival_datetime_weather": (arrival_datetime_weather).strftime("%Y-%m-%dT%H:%M")
            })
    return segmented_paths

def get_weather_segments(segmented_paths, initial_datetime, weight):
    weather_segment = {
        "10": [],
        "25": [],
        "50": []
    }
    for k in segmented_paths.keys():
        for segment in segmented_paths[k]:
            weather_dict = get_weather_for_segment(
                segment=segment["segment"], 
                initial_datetime=initial_datetime,
                final_datetime=segment["arrival_datetime_weather"],
                weight=weight
            )
            weather_dict["arrival_datetime"] = segment["arrival_datetime"]
            eta_datetime = datetime.fromisoformat(segment["arrival_datetime"]) - datetime.fromisoformat(initial_datetime)
            eta_hours = eta_datetime.seconds/60/60
            eta_minutes = (eta_hours-eta_hours//1) * 60 // 1
            weather_dict["eta"] = {
                "hours": eta_hours//1,
                "minutes": eta_minutes
            } 
            weather_segment[k].append(weather_dict)
    return weather_segment

def best_route(weather_segment):
    for k in weather_segment.keys():
        winner_segment = weather_segment[k][0]
        for i in range(1, len(weather_segment[k])):
            versus_segment = weather_segment[k][i]
            if winner_segment["no_travel_risk"]:
                winner_segment = versus_segment
                continue
            if versus_segment["no_travel_risk"]:
                continue                        

            if versus_segment["severe_miles"] <  winner_segment["severe_miles"]:
                winner_segment = versus_segment
                continue
            elif versus_segment["severe_miles"] >  winner_segment["severe_miles"]:
                continue

            if versus_segment["high_miles"] <  winner_segment["high_miles"]:
                winner_segment = versus_segment
                continue
            elif versus_segment["high_miles"] >  winner_segment["high_miles"]:
                continue

            if versus_segment["average_risk"] <  winner_segment["average_risk"]:
                winner_segment = versus_segment
                continue
            elif versus_segment["average_risk"] >  winner_segment["average_risk"]:
                continue

            versus_arrival=datetime.fromisoformat(versus_segment["arrival_datetime"])
            winner_arrival=datetime.fromisoformat(winner_segment["arrival_datetime"])
            if  versus_arrival <  winner_arrival:
                winner_segment = versus_segment

        winner_segment["best_route"] = True
    