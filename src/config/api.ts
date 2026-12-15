const rawApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_BASE_URL = (rawApiUrl && rawApiUrl.length > 0
  ? rawApiUrl
  : "http://localhost:3000"
).replace(/\/+$/, "");
