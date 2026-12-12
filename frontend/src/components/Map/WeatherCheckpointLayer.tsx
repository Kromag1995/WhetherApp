import WeatherCheckpoint from "./WeatherCheckpoint";
import type { WeatherSegment } from "../../types/route";

interface Props {
  weatherSegments: WeatherSegment[];
  highlighted: boolean;
  routeIndex: number;
}

export default function WeatherCheckpointLayer({
  weatherSegments,
  highlighted,
  routeIndex,
}: Props) {
  return (
    <>
      {weatherSegments.map((segment, index) => (
        <WeatherCheckpoint
          key={index}
          segment={segment}
          highlighted={highlighted}
          routeIndex={routeIndex}
        />
      ))}
    </>
  );
}