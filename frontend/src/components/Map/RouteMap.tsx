import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMap,
  Pane,
} from "react-leaflet";

import WeatherCheckpointLayer from "./WeatherCheckpointLayer";
import RouteRiskLayer from "./RouteRiskLayer";

import type {
  RoutePath,
  RouteWeatherAnalysis,
} from "../../types/route";

interface Props {
  paths: RoutePath[];
  analyses: RouteWeatherAnalysis[];
}

function MapController({ paths }: { paths: RoutePath[] }) {
  const map = useMap();

  useEffect(() => {
    const positions = paths.flatMap((path) =>
      path.coordinates.map(
        ([lon, lat]) => [lat, lon] as [number, number]
      )
    );

    if (positions.length > 0) {
      map.invalidateSize();

      map.fitBounds(positions, {
        padding: [40, 40],
      });
    }
  }, [map, paths]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return null;
}

export default function RouteMap({ paths, analyses }: Props) {
  const firstPath = paths[0];

  const hasRoutes = Boolean(firstPath?.coordinates.length);

  const first = firstPath?.coordinates[0];

  const last = firstPath?.coordinates[
    firstPath.coordinates.length - 1
  ];

  const origin: [number, number] | null = first
    ? [first[1], first[0]]
    : null;

  const destination: [number, number] | null = last
    ? [last[1], last[0]]
    : null;

  const defaultCenter: [number, number] = [54.5, -105]

  const routes = paths.flatMap((path, index) => {
    const analysis = analyses[index];

    if (!analysis) return [];

    return [{ path, analysis, index }];
  });

  const alternativeRoutes = routes.filter(
    ({ analysis }) => !analysis.best_route
  );

  const bestRoutes = routes.filter(
    ({ analysis }) => analysis.best_route
  );

  return (
    <MapContainer
      center={origin ?? defaultCenter}
      zoom={hasRoutes ? 6 : 4}
      zoomSnap={0.25}
      className="route-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController paths={paths} />

      {/* Alternative routes */}
      <Pane
        name="alternative-routes"
        style={{ zIndex: 410 }}
      >
        {alternativeRoutes.map(({ path, analysis, index }) => (
          <RouteRiskLayer
            key={index}
            path={path}
            weatherSegments={analysis.weather_segments}
            highlighted={false}
          />
        ))}
      </Pane>

      {/* Best routes */}
      <Pane
        name="best-routes"
        style={{ zIndex: 420 }}
      >
        {bestRoutes.map(({ path, analysis, index }) => (
          <RouteRiskLayer
            key={index}
            path={path}
            weatherSegments={analysis.weather_segments}
            highlighted={true}
          />
        ))}
      </Pane>

      {/* Alternative route checkpoints */}
      <Pane
        name="alternative-checkpoints"
        style={{ zIndex: 430 }}
      >
        {alternativeRoutes.map(({ analysis, index }) => (
          <WeatherCheckpointLayer
            key={index}
            weatherSegments={analysis.weather_segments}
            highlighted={false}
            routeIndex={index}
          />
        ))}
      </Pane>

      {/* Best route checkpoints */}
      <Pane
        name="best-route-checkpoints"
        style={{ zIndex: 440 }}
      >
        {bestRoutes.map(({ analysis, index }) => (
          <WeatherCheckpointLayer
            key={index}
            weatherSegments={analysis.weather_segments}
            highlighted={true}
            routeIndex={index}
          />
        ))}
      </Pane>

      {/* Origin and destination */}
      <Pane
        name="route-endpoints"
        style={{ zIndex: 450 }}
      >
        {origin && (
          <CircleMarker
            center={origin}
            radius={8}
            interactive={false}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#2563EB",
              fillOpacity: 1,
              weight: 2,
            }}
          />
        )}

        {destination && (
          <CircleMarker
            center={destination}
            radius={8}
            interactive={false}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#7C3AED",
              fillOpacity: 1,
              weight: 2,
            }}
          />
        )}
      </Pane>
    </MapContainer>
  );
}
