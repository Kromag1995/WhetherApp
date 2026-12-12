import axios from "axios";
import type { RoutesResponse, RouteRequest } from "../types/route";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "csrftoken",
  xsrfHeaderName: "X-CSRFToken",
  headers: {
    Accept: "application/json",
  },
  timeout: 60000,
});

function getCookie(name: string): string | null {
  const cookies = document.cookie.split(";");

  for (const cookie of cookies) {
    const [key, ...value] = cookie.trim().split("=");

    if (key === name) {
      return decodeURIComponent(value.join("="));
    }
  }

  return null;
}

export async function initializeCsrf(): Promise<void> {
  await api.get("/routing/csrf/");
}

export async function fetchRoutes(
  payload: RouteRequest
): Promise<RoutesResponse> {
  await initializeCsrf();
  const csrfToken = getCookie("csrftoken");

  if (!csrfToken) {
    throw new Error("CSRF token not found");
  }

  const response = await api.post<RoutesResponse>(
    "/routing/",
    payload,
    {
      headers: {
        "X-CSRFToken": csrfToken,
      },
    }
  );

  return response.data;
}