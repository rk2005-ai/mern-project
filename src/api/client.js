import axios from "axios";
import { getToken } from "../utils/storage";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
});

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function unwrap(response) {
  return response.data.data;
}

export function unwrapList(response, mapper = (item) => item) {
  return response.data.data.map(mapper);
}

export function unwrapPage(response, mapper = (item) => item) {
  const items = response.data.data.map(mapper);
  const meta = response.data.meta || {};

  return {
    content: items,
    page: meta.page ?? 0,
    totalPages: meta.totalPages ?? 1,
    totalElements: meta.totalItems ?? items.length,
    size: meta.size ?? items.length,
  };
}

export default client;
