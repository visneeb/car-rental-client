// HTTP transport: the axios instance, the in-memory access token and silent refresh.
// Endpoint modules (auth.ts, users.ts) build on this and never touch tokens or headers directly.
import axios, {
  type AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_URL } from "@/config/api";
import type { ApiResponse, Session } from "./types";

export const http = axios.create({
  baseURL: `${API_URL}/api/v1`,
  withCredentials: true, // sends the httpOnly refresh_token cookie to /auth
});

/* Unwraps the server's { data } envelope. */
export const unwrap = <T>(res: Promise<AxiosResponse<ApiResponse<T>>>) =>
  res.then((r) => r.data.data);

// Access token stays in memory only; the refresh cookie restores it after reload.
let accessToken: string | null = null;

export const hasAccessToken = () => accessToken !== null;

/* Stores the token from a login/register/refresh response and returns its user. */
export function startSession(session: Session) {
  accessToken = session.accessToken;
  return session.user;
}

export function endSession() {
  accessToken = null;
}

// Server rotates the refresh token, so concurrent callers must share one refresh call.
let refreshing: Promise<Session> | null = null;

export function refreshSession() {
  return (refreshing ??= unwrap(
    http.post<ApiResponse<Session>>("/auth/refresh"),
  )
    .then((session) => {
      startSession(session);
      return session;
    })
    .catch((err) => {
      endSession();
      throw err;
    })
    .finally(() => (refreshing = null)));
}

http.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// On 401, refresh once and replay the request. /auth/* calls are exempt so a failed
// login or refresh can't loop; change-password needs a signed-in user, so it is not.
http.interceptors.response.use(undefined, async (err: AxiosError) => {
  const original = err.config as
    | (InternalAxiosRequestConfig & { _retry?: boolean })
    | undefined;
  if (
    err.response?.status !== 401 ||
    !original ||
    original._retry ||
    (original.url?.startsWith("/auth/") &&
      original.url !== "/auth/change-password")
  ) {
    throw err;
  }
  original._retry = true;
  try {
    await refreshSession();
  } catch {
    throw err;
  }
  return http(original);
});
