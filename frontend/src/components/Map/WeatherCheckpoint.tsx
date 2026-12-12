import { CircleMarker, Tooltip } from "react-leaflet";

import {
  getRiskColor,
  getRiskLabel,
} from "../../utils/riskColors";

import type { WeatherSegment } from "../../types/route";

interface Props {
  segment: WeatherSegment;
  highlighted: boolean;
  routeIndex: number;
}

export default function WeatherCheckpoint({
  segment,
  highlighted,
  routeIndex,
}: Props) {
  const color = getRiskColor(segment.risk);

  return (
    <CircleMarker
      center={segment.origin}
      radius={highlighted ? 5 : 4}
      pathOptions={{
        color: "#ffffff",
        weight: 1.5,
        fillColor: color,
        fillOpacity: highlighted ? 1 : 0.7,
        opacity: 1,
      }}
    >
      <Tooltip
        pane="tooltipPane"
        direction="top"
        offset={[0, -5]}
        opacity={1}
        className="weather-tooltip"
      >
        <div className="weather-tooltip-content">
          <h4>Weather checkpoint</h4>

          <div className="weather-tooltip-route">
            Route {routeIndex + 1}
          </div>

          <div className="weather-tooltip-row">
            <span>ETA: </span>
            <strong>
              {segment.eta.hours}h {segment.eta.minutes}m
            </strong>
          </div>

          <div className="weather-tooltip-row">
            <span>Risk: </span>
            <strong style={{ color }}>
              {getRiskLabel(segment.risk)} ({segment.risk})
            </strong>
          </div>

          <div className="weather-tooltip-row">
            <span>Rain: </span>
            <strong>{segment.rain}</strong>
          </div>

          <div className="weather-tooltip-row">
            <span>Snowfall: </span>
            <strong>{segment.snowfall}</strong>
          </div>

          <div className="weather-tooltip-row">
            <span>Wind: </span>
            <strong>{segment.wind}</strong>
          </div>
        </div>
      </Tooltip>
    </CircleMarker>
  );
}