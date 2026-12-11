import type {
  RoutePath,
  WeatherSegment,
  RiskSegment,
} from "../types/route";

function distance(
  a: [number, number],
  b: [number, number]
): number {
  const lat1 = a[0] * Math.PI / 180;
  const lat2 = b[0] * Math.PI / 180;

  const dLat = lat2 - lat1;
  const dLon = (b[1] - a[1]) * Math.PI / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLon / 2) ** 2;

  return 6371000 * 2 * Math.atan2(
    Math.sqrt(h),
    Math.sqrt(1 - h)
  );
}

function findNearestIndex(
  coordinates: [number, number][],
  origin: [number, number]
): number {
  let nearestIndex = 0;
  let minDistance = Infinity;

  coordinates.forEach((point, index) => {
    const currentDistance = distance(point, origin);

    if (currentDistance < minDistance) {
      minDistance = currentDistance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

export function buildRiskSegments(
  path: RoutePath,
  weatherSegments: WeatherSegment[]
): RiskSegment[] {
  // GeoJSON: [longitude, latitude]
  // Leaflet: [latitude, longitude]
  const coordinates = path.coordinates.map(
    ([longitude, latitude]) => [latitude, longitude] as [number, number]
  );

  const origins = weatherSegments.map((segment) =>
    findNearestIndex(coordinates, segment.origin)
  );

  const result: RiskSegment[] = [];

  weatherSegments.forEach((segment, index) => {
    const start = origins[index];
    const end =
      index < origins.length - 1
        ? origins[index + 1]
        : coordinates.length - 1;

    if (end <= start) return;

    result.push({
      positions: coordinates.slice(start, end + 1),
      risk: segment.risk,
    });
  });

  return result;
}