export const apiConfig = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || 'http://vjweb.dskorea.com:9090',
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 30_000),
  useMockApi: String(import.meta.env.VITE_USE_MOCK_API ?? 'false').toLowerCase() === 'true',
  fallbackToMockOnApiError: String(import.meta.env.VITE_FALLBACK_TO_MOCK_ON_API_ERROR ?? 'true').toLowerCase() === 'true',
  digitalTwinDbName: (import.meta.env.VITE_DIGITAL_TWIN_DB_NAME as string | undefined)?.trim() || 'LMES',
  dsfNosDbName: (import.meta.env.VITE_DSF_NOS_DB_NAME as string | undefined)?.trim() || 'SEPHIROTH',
}
