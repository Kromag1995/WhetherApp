import axios from "axios";

import type {
  City,
  GeocodingResponse,
} from "../types/geocoding";

const GEOCODING_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

export async function searchCities(
  name: string,
  signal?: AbortSignal
): Promise<City[]> {
  const response = await axios.get<GeocodingResponse>(
    GEOCODING_URL,
    {
      params: {
        name,
        count: 5,
        language: "en",
        format: "json",
      },
      signal,
    }
  );

  return response.data.results ?? [];
}