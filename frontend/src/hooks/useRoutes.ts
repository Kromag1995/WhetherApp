import { useState } from "react";
import { fetchRoutes } from "../api/routesApi";
import type { RoutesResponse, RouteRequest } from "../types/route";

export function useRoutes() {
  const [data, setData] = useState<RoutesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadRoutes(payload: RouteRequest) {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchRoutes(payload);
      setData(result);
    } catch (err: unknown) {
      console.error("Error loading routes:", err);

      if (axiosError(err)) {
        setError(
          err.response?.data?.detail ??
          err.response?.data?.error ??
          `Error del servidor (${err.response?.status ?? "desconocido"})`
        );
      } else {
        setError("No se pudo conectar con el servidor.");
      }
    } finally {
      setLoading(false);
    }
  }

  return { data, loading, error, loadRoutes };
}

function axiosError(err: unknown): err is {
  response?: {
    status?: number;
    data?: {
      detail?: string;
      error?: string;
    };
  };
} {
  return typeof err === "object" && err !== null && "response" in err;
}