import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("rr_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  const canRefresh = error.response?.status === 401 && original && !original._retried && !original.url.includes("/api/auth/");

  if (canRefresh) {
    original._retried = true;
    try {
      const refreshed = await api.post("/api/auth/refresh");
      localStorage.setItem("rr_token", refreshed.data.token);
      original.headers.Authorization = `Bearer ${refreshed.data.token}`;
      return api(original);
    } catch {
      localStorage.removeItem("rr_token");
    }
  }

  return Promise.reject(new Error(error.response?.data?.message || error.message || "Request failed"));
});

export const list = (value, keys) =>
  Array.isArray(value) ? value : (keys.map((key) => value?.[key]).find(Array.isArray) || value?.data || []);

export const services = {
  vehicles: () => api.get("/api/vehicles"),
  addVehicle: (body) => api.post("/api/vehicles", body),
  myRequests: () => api.get("/api/requests/my"),
  available: () => api.get("/api/requests/available"),
  createRequest: (body) => api.post("/api/requests", body),
  accept: (id) => api.patch(`/api/requests/${id}/accept`),
  status: (id, status) => api.patch(`/api/requests/${id}/status`, { status }),
  rate: (id, body) => api.patch(`/api/requests/${id}/rating`, body),
  availability: (body) => api.patch("/api/mechanics/availability", body)
};
