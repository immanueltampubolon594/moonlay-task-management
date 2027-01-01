import type { ApiErrorResponse, ApiResponse } from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

const TOKEN_STORAGE_KEY = "moonlay_access_token";

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    details?: unknown
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getStoredToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      "Tidak dapat terhubung ke server backend. Pastikan server FastAPI sedang berjalan.",
      0,
      "NETWORK_ERROR"
    );
  }

  const rawText = await response.text();
  let parsed: ApiResponse<T> | ApiErrorResponse | null = null;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new ApiClientError(
        "Respons server tidak valid.",
        response.status,
        "INVALID_JSON"
      );
    }
  }

  if (!response.ok || !parsed || !parsed.success) {
    const errBody = parsed as ApiErrorResponse | null;
    if (response.status === 401) {
      clearStoredToken();
    }
    throw new ApiClientError(
      errBody?.message || `Permintaan gagal (HTTP ${response.status}).`,
      response.status,
      errBody?.error?.code || "API_ERROR",
      errBody?.error?.details
    );
  }

  return parsed as ApiResponse<T>;
}