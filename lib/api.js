import axios from "axios";
import { getToken, clearToken, clearUser } from "./auth";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT on each request when present
api.interceptors.request.use((config) => {
  try {
    const token = getToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    // ignore (server-side rendering or missing localStorage)
  }
  return config;
});

// Global response interceptor to handle auth errors (401)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (status === 401) {
      try {
        clearToken();
        clearUser();
        if (typeof window !== "undefined") {
          window.location = "/login";
        }
      } catch {}
    }
    return Promise.reject(err);
  },
);

export default api;
