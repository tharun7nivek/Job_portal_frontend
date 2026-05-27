export const AppConfig = {
  AUTH_API_BASE_URL:
    (import.meta.env.VITE_AUTH_API_URL as string | undefined)?.replace(/\/$/, '') ?? 'http://localhost:8000',
  CORE_API_BASE_URL: 'http://localhost:8001',
}
