import { BASE_PATH } from '@/data/assets'
import type { AccountView, Preset } from '@/lib/domain/account'

/** Sends same-origin requests in both Supabase and local demo mode. */
export async function accountRequest(path: string, method: 'GET' | 'POST' | 'PATCH' = 'GET',
  input?: Record<string, unknown>, idempotencyKey?: string): Promise<AccountView> {
  const headers = new Headers()
  if (input) headers.set('Content-Type', 'application/json')
  if (idempotencyKey) headers.set('Idempotency-Key', idempotencyKey)
  const response = await fetch(BASE_PATH + '/api/app/' + path + '/', {
    method, headers, credentials: 'same-origin', body: input ? JSON.stringify(input) : undefined,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Запрос не выполнен.')
  return data as AccountView
}

export function startDemo(preset: Preset, profile: { fullName?: string; nickname?: string } = {}) {
  return accountRequest('session', 'POST', { preset, ...profile })
}
