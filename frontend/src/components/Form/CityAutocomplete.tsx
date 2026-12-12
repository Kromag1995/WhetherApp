import { useEffect, useState } from "react";

import { searchCities } from "../../api/geocodingApi";
import type { City } from "../../types/geocoding";

interface Props {
  label: string;
  value: City | null;
  onChange: (city: City | null) => void;
}

function getCityLabel(city: City): string {
  return [city.name, city.admin1, city.country]
    .filter(Boolean)
    .join(", ");
}

export default function CityAutocomplete({
  label,
  value,
  onChange,
}: Props) {
  const [query, setQuery] = useState(
    value ? getCityLabel(value) : ""
  );

  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open || query.trim().length < 3 || value) {
      setCities([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setCities([]);
    setLoading(true);
    setError(false);

    const timeout = window.setTimeout(async () => {
      try {
        const results = await searchCities(
          query.trim(),
          controller.signal
        );

        if (!controller.signal.aborted) {
          setCities(results);
        }
      } catch {
        if (!controller.signal.aborted) {
          setCities([]);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, value, open]);

  function handleSelect(city: City) {
    setQuery(getCityLabel(city));
    onChange(city);
    setCities([]);
    setOpen(false);
  }

  return (
    <div className="city-autocomplete">
      <label>
        {label}

        <input
          type="text"
          value={query}
          placeholder="Search for a city..."
          autoComplete="off"
          required
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            setQuery(event.target.value);
            onChange(null);
            setOpen(true);
          }}
        />
      </label>

      {open && !value && query.trim().length >= 3 && (
        <div className="city-suggestions">
          {loading && (
            <div className="city-message">
              Searching cities...
            </div>
          )}

          {!loading && error && (
            <div className="city-message">
              Unable to search cities.
            </div>
          )}

          {!loading && !error && cities.length === 0 && (
            <div className="city-message">
              No cities found.
            </div>
          )}

          {!loading &&
            cities.map((city) => (
              <button
                key={city.id}
                type="button"
                className="city-option"
                onMouseDown={(event) =>
                  event.preventDefault()
                }
                onClick={() => handleSelect(city)}
              >
                <strong>{city.name}</strong>

                <span>
                  {[city.admin1, city.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}