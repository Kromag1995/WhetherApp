import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMap,
} from "react-leaflet";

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
      map.fitBounds(positions, { padding: [40, 40] });
    }
  }, [map, paths]);

  return null;
}

export default function RouteMap({ paths, analyses }: Props) {
  const firstPath = paths[0];

  if (!firstPath || firstPath.coordinates.length === 0) {
    return <p>No hay coordenadas disponibles.</p>;
  }

  const first = firstPath.coordinates[0];
  const last = firstPath.coordinates[firstPath.coordinates.length - 1];

  const origin: [number, number] = [first[1], first[0]];
  const destination: [number, number] = [last[1], last[0]];

  // Dibujar primero las rutas normales y al final la mejor ruta.
  const routeIndexes = paths
    .map((_, index) => index)
    .sort((a, b) =>
      Number(analyses[a]?.best_route) -
      Number(analyses[b]?.best_route)
    );

  return (
    <MapContainer
      center={origin}
      zoom={6}
      style={{ height: "600px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController paths={paths} />

      {routeIndexes.map((index) => {
        const path = paths[index];
        const analysis = analyses[index];

        if (!path || !analysis) return null;

        return (
          <RouteRiskLayer
            key={index}
            path={path}
            weatherSegments={analysis.weather_segments}
            highlighted={analysis.best_route}
          />
        );
      })}

      <CircleMarker
        center={origin}
        radius={8}
        pathOptions={{
          color: "#ffffff",
          fillColor: "#2563EB",
          fillOpacity: 1,
          weight: 2,
        }}
      />

      <CircleMarker
        center={destination}
        radius={8}
        pathOptions={{
          color: "#ffffff",
          fillColor: "#7C3AED",
          fillOpacity: 1,
          weight: 2,
        }}
      />
    </MapContainer>
  );
}