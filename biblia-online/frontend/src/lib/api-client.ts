import axios from "axios";
import { getPublicApiUrl } from "@/lib/env";
import { useAuthStore } from "@/stores/auth-store";

export const api = axios.create({
  baseURL: `${getPublicApiUrl().replace(/\/$/, "")}/api/v1`,
});

api.interceptors.request.use((config) => {
  const { token, expiresAtUtc, clearSession } = useAuthStore.getState();
  if (expiresAtUtc && Date.parse(expiresAtUtc) <= Date.now()) {
    clearSession();
    return config;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      useAuthStore.getState().clearSession();
    }

    return Promise.reject(error);
  },
);
