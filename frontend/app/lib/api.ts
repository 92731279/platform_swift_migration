export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type AuthResponse = {
  access_token: string;
  token_type: string;
};

export type TransformResponse = {
  id?: number;
  status: string;
  confidence_score: number;
  parsed_data: Record<string, unknown>;
  signals: string[];
  xml_output: string;
  processing_time_ms?: number;
  created_at?: string;
};

export type HistoryItem = {
  id: number;
  status: string;
  confidence_score?: number | null;
  parsed_data?: Record<string, unknown> | null;
  signals?: string[];
  xml_output?: string | null;
  processing_time_ms?: number | null;
  created_at?: string | null;
};

export async function requestJson<T>(path: string, token: string, init?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.detail || "Une erreur est survenue");
  }

  return payload as T;
}
