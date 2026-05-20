export const AUTH_API_BASE_URL =
  (import.meta.env.VITE_AUTH_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:8000'
