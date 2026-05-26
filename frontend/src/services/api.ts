/**
 * api.ts
 *
 * Wraps fetch() and automatically unwraps the backend ApiResponse<T> envelope.
 * Backend always returns: { success: bool, data: T, message: string, errors: [] }
 *
 * What it does automatically:
 * 1. Prepends base URL from .env
 * 2. Attaches JWT access token
 * 3. On 401 → tries to refresh silently
 * 4. Unwraps response.data so callers receive T directly
 * 5. Throws with response.message on failure
 */

import { authStorage } from "./authStorage";
import { ENDPOINTS } from "./endpoints";

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export class ApiValidationError extends Error {
  readonly errors: string[];
  constructor(errors: string[]) {
    super(errors.join(", "));
    this.errors = errors;
    this.name = "ApiValidationError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  isFormData?: boolean;
}

// Backend envelope shape
interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
  errors: string[];
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {}, isFormData = false } = options;

  const token = authStorage.getAccessToken();
  const requestHeaders: Record<string, string> = { ...headers };

  if (token) requestHeaders["Authorization"] = `Bearer ${token}`;
  if (!isFormData) requestHeaders["Content-Type"] = "application/json";

  const config: RequestInit = {
    method,
    headers: requestHeaders,
    body: isFormData
      ? (body as FormData)
      : body !== undefined
      ? JSON.stringify(body)
      : undefined,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (response.status === 401) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      const newToken = authStorage.getAccessToken();
      if (newToken) requestHeaders["Authorization"] = `Bearer ${newToken}`;
      const retry = await fetch(`${BASE_URL}${endpoint}`, { ...config, headers: requestHeaders });
      if (!retry.ok) throw await extractError(retry);
      return parseResponse<T>(retry);
    } else {
      handleLogout();
      throw new Error("Session expired. Please log in again.");
    }
  }

  if (!response.ok) throw await extractError(response);
  return parseResponse<T>(response);
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = authStorage.getRefreshToken();
    if (!refreshToken) return false;
    try {
      const response = await fetch(`${BASE_URL}${ENDPOINTS.AUTH.REFRESH_TOKEN}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return false;
      const envelope = await response.json() as ApiEnvelope<{ accessToken: string; refreshToken: string }>;
      const tokens = envelope.data ?? envelope as any;
      authStorage.setAccessToken(tokens.accessToken);
      authStorage.setRefreshToken(tokens.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("Content-Type") ?? "";
  if (!contentType.includes("application/json")) {
    const text = await response.text();
    return text as unknown as T;
  }
  const json = await response.json();
  // Unwrap backend ApiResponse<T> envelope
  if (json && typeof json === "object" && "success" in json && "data" in json) {
    return (json as ApiEnvelope<T>).data;
  }
  return json as T;
}

async function extractError(response: Response): Promise<Error> {
  try {
    const json = await response.json() as { message?: string; title?: string; errors?: string[] };
    if (json.errors && json.errors.length > 0) return new ApiValidationError(json.errors);
    return new Error(json.message ?? json.title ?? `Request failed (${response.status})`);
  } catch {
    return new Error(`Request failed (${response.status})`);
  }
}

function handleLogout(): void {
  authStorage.clear();
  window.location.href = "/login";
}

export const api = {
  get<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: "GET" });
  },
  post<T>(endpoint: string, body?: unknown): Promise<T> {
    return request<T>(endpoint, { method: "POST", body });
  },
  put<T>(endpoint: string, body?: unknown): Promise<T> {
    return request<T>(endpoint, { method: "PUT", body });
  },
  patch<T>(endpoint: string, body?: unknown): Promise<T> {
    return request<T>(endpoint, { method: "PATCH", body });
  },
  delete<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: "DELETE" });
  },
  upload<T>(endpoint: string, formData: FormData): Promise<T> {
    return request<T>(endpoint, { method: "POST", body: formData, isFormData: true });
  },
};
