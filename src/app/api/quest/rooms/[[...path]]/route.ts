import { joinQuest, QuestError, startQuest, takeTurn, viewQuest } from '@/lib/domain/quest'
import { actor, ApiError, body, endpoint, json } from '@/lib/supabase/http'
import { openRoom, readRoom, roomEvents, updateRoom } from '@/lib/supabase/quest'

export const maxDuration = 30

async function handler(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  return endpoint(request, async () => {
    const [code, action, extra] = (await params).path ?? []
    const user = await actor(request)
    try {
      if (request.method === 'POST' && !code) return json(await openRoom(user, await body(request)), 201)
      if (!code || extra) throw new ApiError(404, 'Метод не найден.')
      if (request.method === 'GET' && (!action || action === 'events')) {
        const game = await readRoom(code)
        const view = viewQuest(game, user.id)
        return action ? roomEvents(request, game) : json(view)
      }
      if (request.method === 'POST' && action === 'join')
        return json(viewQuest(await updateRoom(code, game => joinQuest(game, user)), user.id))
      if (request.method === 'POST' && action === 'start')
        return json(viewQuest(await updateRoom(code, game => startQuest(game, user.id)), user.id))
      if (request.method === 'POST' && action === 'turn') {
        const turn = await body(request)
        return json(viewQuest(await updateRoom(code, game => takeTurn(game, user.id, turn)), user.id))
      }
      throw new ApiError(404, 'Метод не найден.')
    } catch (error) {
      if (error instanceof QuestError) throw new ApiError(error.status, error.message)
      throw error
    }
  })
}
export { handler as GET, handler as POST }
