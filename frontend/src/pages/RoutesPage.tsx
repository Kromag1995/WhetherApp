import { useState, type FormEvent } from "react";

import { useRoutes } from "../hooks/useRoutes";

import RouteMap from "../components/Map/RouteMap";
import RiskLegend from "../components/Map/RiskLegend";

import type {
  RouteRequest,
  WeatherInterval,
} from "../types/route";

import "./RoutesPage.css";

export default function RoutesPage() {
  const { data, loading, error, loadRoutes } = useRoutes();

  const [selectedRoute, setSelectedRoute] = useState(0);
  const [interval, setInterval] = useState<WeatherInterval>("25");

  const [originLongitude, setOriginLongitude] = useState("-106.656027");
  const [originLatitude, setOriginLatitude] = useState("52.121114");

  const [destinyLongitude, setDestinyLongitude] = useState("-104.601583");
  const [destinyLatitude, setDestinyLatitude] = useState("50.406175");

  const [initialDatetime, setInitialDatetime] =
    useState("2026-12-16T00:00");

  const [loadWeight, setLoadWeight] = useState("10000");

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload: RouteRequest = {
      origin: [
        Number(originLongitude),
        Number(originLatitude),
      ],
      destiny: [
        Number(destinyLongitude),
        Number(destinyLatitude),
      ],
      initial_datetime: initialDatetime,
      load_weight: Number(loadWeight),
    };

    setSelectedRoute(0);

    await loadRoutes(payload);
  }

  const path = data?.paths[selectedRoute];

  const analysis =
    data?.weather_segment[interval]?.[selectedRoute];

  return (
    <main className="routes-page">
      <header>
        <h1>Route Risk Analysis</h1>
      </header>

      <form className="route-form" onSubmit={handleSearch}>
        <h2>Route parameters</h2>

        <div className="coordinate-group">
          <h3>Origin</h3>

          <div className="form-row">
            <label>
              Longitude
              <input
                type="number"
                step="any"
                value={originLongitude}
                onChange={(e) => setOriginLongitude(e.target.value)}
                required
              />
            </label>

            <label>
              Latitude
              <input
                type="number"
                step="any"
                value={originLatitude}
                onChange={(e) => setOriginLatitude(e.target.value)}
                required
              />
            </label>
          </div>
        </div>

        <div className="coordinate-group">
          <h3>Destination</h3>

          <div className="form-row">
            <label>
              Longitude
              <input
                type="number"
                step="any"
                value={destinyLongitude}
                onChange={(e) => setDestinyLongitude(e.target.value)}
                required
              />
            </label>

            <label>
              Latitude
              <input
                type="number"
                step="any"
                value={destinyLatitude}
                onChange={(e) => setDestinyLatitude(e.target.value)}
                required
              />
            </label>
          </div>
        </div>

        <div className="form-row">
          <label>
            Initial date and time
            <input
              type="datetime-local"
              value={initialDatetime}
              onChange={(e) => setInitialDatetime(e.target.value)}
              required
            />
          </label>

          <label>
            Load weight
            <input
              type="number"
              min="0"
              step="any"
              value={loadWeight}
              onChange={(e) => setLoadWeight(e.target.value)}
              required
            />
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Calculating routes..." : "Calculate routes"}
        </button>
      </form>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {data && (
  <>
    <section className="route-controls">
      <label>
        Weather interval
        <select
          value={interval}
          onChange={(e) =>
            setInterval(e.target.value as WeatherInterval)
          }
        >
          <option value="10">10 miles</option>
          <option value="25">25 miles</option>
          <option value="50">50 miles</option>
        </select>
      </label>
    </section>

    <section className="routes-summary">
      {data.paths.map((_, index) => {
        const analysis =
          data.weather_segment[interval]?.[index];

        if (!analysis) return null;

        return (
          <article
            key={index}
            className={`route-card ${
              analysis.best_route ? "best-route" : ""
            }`}
          >
            <div className="route-card-header">
              <h3>Route {index + 1}</h3>

              {analysis.best_route && (
                <span className="best-route-label">
                  Best route
                </span>
              )}
            </div>

            <p>
              <strong>Average risk:</strong>{" "}
              {analysis.average_risk}
            </p>

            <p>
              <strong>High-risk miles:</strong>{" "}
              {analysis.high_miles}
            </p>

            <p>
              <strong>Severe-risk miles:</strong>{" "}
              {analysis.severe_miles}
            </p>
          </article>
        );
      })}
    </section>

    <section className="map-container">
      <RouteMap
        paths={data.paths}
        analyses={data.weather_segment[interval]}
      />

      <RiskLegend />
    </section>
  </>
)}
    </main>
  );
}