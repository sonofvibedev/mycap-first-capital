import { AccountError } from '@/lib/domain/account'
import { getAccount, registerAccount, updateAccount } from '@/lib/supabase/account'
import { saveAvatar } from '@/lib/supabase/avatar'
import { actor, ApiError, body, endpoint, issueSession, json, sessionResponse } from '@/lib/supabase/http'

const methods: Record<string, string> = {
  session: 'POST', me: 'GET', profile: 'PATCH', avatar: 'POST', consent: 'POST', employment: 'POST',
  'card/plastic': 'POST', card: 'PATCH', goals: 'POST', 'goals/join': 'POST', 'goals/contribute': 'POST',
  purchases: 'POST', expenses: 'POST', payroll: 'POST',
}
const monetary = new Set(['goals', 'goals/contribute', 'purchases', 'expenses', 'payroll'])

async function handler(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  return endpoint(request, async () => {
    const path = (await params).path.join('/')
    if (!Object.hasOwn(methods, path)) throw new ApiError(404, 'Метод не найден.')
    if (methods[path] !== request.method) throw new ApiError(405, 'Метод недоступен.')
    try {
      if (path === 'session') {
        const input = await body(request)
        const { token, hash } = issueSession()
        return sessionResponse(request, token, await registerAccount(input.preset, input, hash))
      }
      const user = await actor(request)
      if (path === 'me') return json(await getAccount(user.id))
      let input = await body(request)
      if (path === 'avatar') {
        if (typeof input.dataUrl !== 'string') throw new ApiError(400, 'Передайте изображение.')
        input = { storedUrl: await saveAvatar(user.id, input.dataUrl) }
      }
      const key = request.headers.get('idempotency-key')
      if (!key && monetary.has(path)) throw new ApiError(400, 'Требуется заголовок Idempotency-Key.')
      return json(await updateAccount(user.id, path, input, key))
    } catch (error) {
      if (error instanceof AccountError) throw new ApiError(error.status, error.message)
      throw error
    }
  })
}
export { handler as GET, handler as PATCH, handler as POST }
