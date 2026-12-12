export type Coordinate = [number, number];

export type WeatherInterval = "10" | "25" | "50";

export interface ETA {
  hours: number;
  minutes: number;
}

export interface WeatherSegment {
  origin: [number, number]; // [latitud, longitud]
  risk: number;
  rain?: number;
  snowfall?: number;
  wind?: number;
  eta: ETA;
}

export interface RoutePath {
  coordinates: Coordinate[]; // [longitud, latitud]
}

export interface RouteWeatherAnalysis {
  weather_segments: WeatherSegment[];
  severe_miles: number;
  high_miles: number;
  average_risk: number;
  no_travel_risk: boolean;
  best_route: boolean;
  arrival_datetime: string;
  eta: ETA;
}

export interface RoutesResponse {
  paths: RoutePath[];
  weather_segment: Record<
    WeatherInterval,
    RouteWeatherAnalysis[]
  >;
}

export interface RouteRequest {
  origin: [number, number];
  destiny: [number, number];
  initial_datetime: string;
  load_weight: number;
}

export interface RiskSegment {
  positions: [number, number][];
  risk: number;
}