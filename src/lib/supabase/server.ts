/** Server-only credentials. This module is imported exclusively by Route Handlers. */
export function configured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
}

export class DbError extends Error {
  constructor(readonly status: number, readonly code?: string) {
    super('Supabase request failed')
  }
}

export async function supabaseFetch(path: string, init: RequestInit = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!configured() || !key) throw new DbError(503)
  const headers = new Headers(init.headers)
  headers.set('apikey', key)
  if (!key.startsWith('sb_secret_') && !key.startsWith('sb_publishable_')) {
    headers.set('Authorization', 'Bearer ' + key)
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, '') + path
  const response = await fetch(url, { ...init, headers, cache: 'no-store', signal: AbortSignal.timeout(15000) })
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new DbError(response.status, error.code)
  }
  return response
}

export async function db<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  const response = await supabaseFetch('/rest/v1/' + path, { ...init, headers })
  const raw = await response.text()
  return raw ? JSON.parse(raw) as T : null as T
}
