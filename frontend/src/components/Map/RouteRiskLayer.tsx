import { Polyline } from "react-leaflet";
import { buildRiskSegments } from "../../utils/buildRiskSegments";
import { getRiskColor } from "../../utils/riskColors";
import type { RoutePath, WeatherSegment } from "../../types/route";

interface Props {
  path: RoutePath;
  weatherSegments: WeatherSegment[];
  highlighted: boolean;
}

export default function RouteRiskLayer({
  path,
  weatherSegments,
  highlighted,
}: Props) {
  const segments = buildRiskSegments(path, weatherSegments);

  return (
    <>
      {segments.map((segment, index) => (
        <Polyline
          key={index}
          positions={segment.positions}
          pathOptions={{
            color: getRiskColor(segment.risk),
            weight: highlighted ? 8 : 5,
            opacity: highlighted ? 1 : 0.45,
          }}
        />
      ))}
    </>
  );
}