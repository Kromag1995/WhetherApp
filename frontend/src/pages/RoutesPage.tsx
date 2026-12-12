import { useState, type FormEvent } from "react";

import { useRoutes } from "../hooks/useRoutes";

import RouteMap from "../components/Map/RouteMap";
import RiskLegend from "../components/Map/RiskLegend";
import CityAutocomplete from "../components/Form/CityAutocomplete";

import type { City } from "../types/geocoding";
import type {
  RouteRequest,
  WeatherInterval,
} from "../types/route";

import "./RoutesPage.css";

export default function RoutesPage() {
  const { data, loading, error, loadRoutes } = useRoutes();

  const [selectedRoute, setSelectedRoute] = useState(0);
  const [interval, setInterval] = useState<WeatherInterval>("25");
  const [originCity, setOriginCity] = useState<City | null>(null);
  const [destinationCity, setDestinationCity] = useState<City | null>(null);

  const [initialDatetime, setInitialDatetime] =
    useState("2026-12-16T00:00");

  const [loadWeight, setLoadWeight] = useState("10000");

  async function handleSearch(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!originCity || !destinationCity) {
      return;
    }

    const payload: RouteRequest = {
      origin: [
        originCity.longitude,
        originCity.latitude,
      ],
      destiny: [
        destinationCity.longitude,
        destinationCity.latitude,
      ],
      initial_datetime: initialDatetime,
      load_weight: Number(loadWeight),
    };

    await loadRoutes(payload);
  }

  const path = data?.paths[selectedRoute];

  const analysis =
    data?.weather_segment[interval]?.[selectedRoute];

  return (
  <main className="routes-page">
    <header className="page-header">
      <h1>Route Risk Analysis</h1>
      <p>Weather-based route planning</p>
    </header>
    <div className="dashboard-layout">
      <aside className="sidebar">
        <form className="route-form" onSubmit={handleSearch}>
          <h2>Route parameters</h2>

          <CityAutocomplete
            label="Origin"
            value={originCity}
            onChange={setOriginCity}
          />

          <CityAutocomplete
            label="Destination"
            value={destinationCity}
            onChange={setDestinationCity}
          />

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

          <button
            type="submit"
            disabled={
              loading ||
              !originCity ||
              !destinationCity
            }
          >
            {loading ? "Calculating routes..." : "Calculate routes"}
          </button>
        </form>
              {data && (
        <section className="interval-control">
          <span>Weather interval</span>

          <div className="interval-buttons">
            {(["10", "25", "50"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={interval === value ? "active" : ""}
                onClick={() => setInterval(value)}
              >
                {value} mi
              </button>
            ))}
          </div>
        </section>
      )}
      </aside>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {data && (
    <section className="dashboard-content">
      <section className="route-controls">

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

                <div class="route-eta">
                  <span>Estimated travel time</span>
                  <strong>
                    {analysis.eta.hours} h {analysis.eta.minutes} m
                  </strong>
                </div>

                <div className="route-card-details">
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
                </div>
              </article>
            );
          })}
        </section>

        <section className="map-container">
          <RouteMap
            paths={data?.paths ?? []}
            analyses={data?.weather_segment[interval] ?? []}
          />

          {data && <RiskLegend />}

          {!data && !loading && (
            <div className="map-initial-message">
              Select an origin and destination to calculate routes.
            </div>
          )}

          {loading && <LoadingOverlay />}
        </section>
      </section>
    </section>
)}
  </div>
    </main>
  );
}