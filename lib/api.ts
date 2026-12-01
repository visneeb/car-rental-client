import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

// Mirrors server/src/modules/users/user.types.ts (dates arrive as ISO strings).
export interface PublicUser {
  id: string;
  email: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  roles: ("ADMIN" | "CUSTOMER")[];
  profile: {
    firstName: string;
    lastName: string;
    phone: string | null;
    dateOfBirth: string | null;
    address: string | null;
    profileImage: string | null;
  } | null;
  createdAt: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}

interface Session {
  accessToken: string;
  user: PublicUser;
}

export const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1`,
  withCredentials: true, // sends the httpOnly refresh_token cookie to /auth
});

// Access token stays in memory only; the refresh cookie restores it after reload.
let accessToken: string | null = null;

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Server rotates the refresh token, so concurrent 401s must share one refresh call.
let refreshing: Promise<Session> | null = null;

api.interceptors.response.use(undefined, async (err: AxiosError) => {
  const original = err.config as
    | (InternalAxiosRequestConfig & { _retry?: boolean })
    | undefined;
  if (
    err.response?.status !== 401 ||
    !original ||
    original._retry ||
    original.url?.startsWith("/auth/")
  ) {
    throw err;
  }
  original._retry = true;
  try {
    await (refreshing ??= auth.refresh().finally(() => (refreshing = null)));
  } catch {
    throw err;
  }
  return api(original);
});

async function session(p: Promise<{ data: { data: Session } }>) {
  const { data } = (await p).data;
  accessToken = data.accessToken;
  return data.user;
}

export const auth = {
  register: (body: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) => session(api.post("/auth/register", body)),

  login: (body: { email: string; password: string }) =>
    session(api.post("/auth/login", body)),

  refresh: async () => {
    try {
      const res = await api.post<{ data: Session }>("/auth/refresh");
      accessToken = res.data.data.accessToken;
      return res.data.data;
    } catch (e) {
      accessToken = null;
      throw e;
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      accessToken = null;
    }
  },
};

export const users = {
  getMe: async () =>
    (await api.get<{ data: PublicUser }>("/users/me")).data.data,

  updateMe: async (
    body: Partial<{
      firstName: string;
      lastName: string;
      phone: string | null;
      dateOfBirth: string | null;
      address: string | null;
    }>,
  ) => (await api.patch<{ data: PublicUser }>("/users/me", body)).data.data,
};

/** Server's error message, or a generic fallback for network errors. */
export const errorMessage = (e: unknown) =>
  axios.isAxiosError<ApiErrorBody>(e)
    ? (e.response?.data?.error?.message ?? e.message)
    : "Something went wrong";
