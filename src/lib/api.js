import axios from "axios";

const openEndpoints = [/\/products/i, /\/auth/i];

const fallbackBaseUrl = "http://localhost:5000/api";
const apiBase =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? fallbackBaseUrl;

const apiClient = axios.create({
  baseURL: apiBase,
  withCredentials: false,
});

const shouldAttachAuth = (url = "") =>
  !openEndpoints.some((regex) => regex.test(url));

apiClient.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  if (shouldAttachAuth(config.url ?? "")) {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export const getAuthToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("token");
};

export const buildAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default apiClient;

