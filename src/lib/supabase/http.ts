import { createHash, randomBytes } from 'node:crypto'
import { lookupActor } from './account'
import { DbError } from './server'

export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message) }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie, Authorization' } })
}

export async function endpoint(request: Request, action: () => Promise<Response>) {
  try {
    const origin = request.headers.get('origin')
    if (request.method !== 'GET' && origin && origin !== new URL(request.url).origin) {
      // Next.js may normalize the URL host while preserving the browser-facing Host header.
      const browserSameOrigin = request.headers.get('sec-fetch-site') === 'same-origin'
        && URL.canParse(origin) && new URL(origin).host === request.headers.get('host')
      if (!browserSameOrigin) throw new ApiError(403, 'Запрос с другого сайта отклонён.')
    }
    return await action()
  } catch (error) {
    if (error instanceof ApiError) return json({ error: error.message }, error.status)
    console.error('MyCap API', error instanceof DbError ? { status: error.status, code: error.code } : 'request failed')
    return json({ error: 'Сервис временно недоступен.' }, 503)
  }
}

export async function body(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    throw new ApiError(415, 'Требуется JSON.')
  const maxBytes = new URL(request.url).pathname.replace(/\/$/, '').endsWith('/app/avatar') ? 710000 : 16384
  const reader = request.body?.getReader()
  if (!reader) throw new ApiError(400, 'Требуется объект JSON.')
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      throw new ApiError(413, 'Превышен допустимый размер.')
    }
    chunks.push(value)
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (value && typeof value === 'object' && !Array.isArray(value)) return value
  } catch { /* Invalid JSON uses the same client error as an invalid root. */ }
  throw new ApiError(400, 'Требуется объект JSON.')
}

const digest = (token: string) => createHash('sha256').update(token).digest('hex')

export function issueSession() {
  const token = randomBytes(32).toString('hex')
  return { token, hash: digest(token) }
}

export async function actor(request: Request) {
  const bearer = request.headers.get('authorization')
  const cookie = request.headers.get('cookie')?.match(/(?:^|;\s*)mycap_session=([\da-f]{64})(?:;|$)/)?.[1]
  const token = bearer ? bearer.match(/^Bearer ([\da-f]{64})$/i)?.[1] : cookie
  const profile = token && await lookupActor(digest(token))
  if (!profile) throw new ApiError(401, 'Откройте демо-профиль.')
  return profile
}

export function sessionResponse(request: Request, token: string, data: unknown) {
  const response = json(data, 201)
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  response.headers.set('Set-Cookie', 'mycap_session=' + token + '; Path=' + (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/; HttpOnly; SameSite=Lax' + secure)
  return response
}
