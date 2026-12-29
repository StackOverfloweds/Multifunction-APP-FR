import { useAuthStore } from '@/stores/auth'

const BASE = import.meta.env.VITE_API_URL || '/api'

/** fetch ke REST backend dengan token login. Sesi yang habis langsung dibersihkan. */
export async function apiFetch(path, options = {}) {
  const auth = useAuthStore()
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body && { 'Content-Type': 'application/json' }),
      ...(auth.token && { Authorization: `Bearer ${auth.token}` }),
      ...options.headers,
    },
  })
  if (response.status === 401) auth.clearSession()
  return response
}
