import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_URL } from "./config";
import { authStore } from "./authStore";

type RefreshResponse = { accessToken: string };

export const http = axios.create({
  baseURL: API_URL,
  withCredentials: true, // <- para enviar cookie HttpOnly al /refresh
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authStore.getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let refreshWaiters: Array<(token: string | null) => void> = [];

function notifyWaiters(token: string | null) {
  refreshWaiters.forEach((cb) => cb(token));
  refreshWaiters = [];
}

async function refreshToken(): Promise<string> {
  const res = await axios.post<RefreshResponse>(
    `${API_URL}/api/auth/refresh`,
    {},
    { withCredentials: true } // importante
  );
  return res.data.accessToken;
}

http.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const original = error.config as any;

    if (status !== 401 || original?._retry) {
      return Promise.reject(error);
    }

    // Evitar loop si el 401 viene de refresh/login/etc.
    const url = (original?.url ?? "") as string;
    if (url.includes("/api/auth/login") || url.includes("/api/auth/register") || url.includes("/api/auth/refresh")) {
      return Promise.reject(error);
    }

    original._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshWaiters.push((token) => {
          if (!token) return reject(error);
          original.headers = original.headers ?? {};
          original.headers.Authorization = `Bearer ${token}`;
          resolve(http(original));
        });
      });
    }

    isRefreshing = true;
    try {
      const newAccess = await refreshToken();
      authStore.setAccessToken(newAccess);
      notifyWaiters(newAccess);

      original.headers = original.headers ?? {};
      original.headers.Authorization = `Bearer ${newAccess}`;
      return http(original);
    } catch (e) {
      authStore.clear();
      notifyWaiters(null);
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  }
);
