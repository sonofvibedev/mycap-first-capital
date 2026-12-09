import { randomInt, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { createQuest, QuestError, viewQuest, type Quest, type QuestActor } from '../domain/quest'
import { configured, db } from './server'

const rooms = new Map<string, Quest>()
const rpc = <T>(name: string, args: object) => db<T>('rpc/' + name, { method: 'POST', body: JSON.stringify(args) })

export async function readRoom(code: string) {
  if (!/^\d{4}$/.test(code)) throw new QuestError(404, 'Комната не найдена.')
  const game = configured() ? await rpc<Quest | null>('quest_read', { p_code: code }) : rooms.get(code)
  if (!game || Date.parse(game.expiresAt) <= Date.now()) throw new QuestError(404, 'Комната не найдена или закрыта.')
  return structuredClone(game)
}

async function write(game: Quest, expected: number) {
  if (configured()) return rpc<boolean>('quest_write', { p_game: game, p_expected: expected })
  const current = rooms.get(game.code)
  if (expected === 0) {
    if (current && Date.parse(current.expiresAt) > Date.now()) return false
  } else if (current?.id !== game.id || current.revision !== expected) return false
  rooms.set(game.code, game)
  return true
}

export async function openRoom(owner: QuestActor, input: Record<string, unknown>) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const code = String(randomInt(10000)).padStart(4,'0')
    const game = createQuest(owner, input, code, randomUUID())
    if (await write(game, 0)) return viewQuest(game, owner.id)
  }
  throw new QuestError(503, 'Не удалось подобрать код комнаты. Попробуйте позже.')
}

export async function updateRoom(code: string, apply: (game: Quest) => void) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const game = await readRoom(code)
    const expected = game.revision
    apply(game)
    if (game.revision === expected || await write(game, expected)) return game
  }
  throw new QuestError(409, 'Комната изменилась. Повторите ход.')
}

export function roomEvents(request: Request, game: Quest) {
  if (!configured()) return new Response(null, { status: 204 })
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const encoder = new TextEncoder()
  let dispose = () => {}
  return new Response(new ReadableStream({
    start(controller) {
      const notify = () => controller.enqueue(encoder.encode('event: changed\ndata: {}\n\n'))
      let closed = false
      const channel = client.channel('quest:' + game.id, { config: { private: true } })
      const close = (cancelled = false) => {
        if (closed) return
        closed = true
        clearTimeout(timeout)
        request.signal.removeEventListener('abort', abort)
        void client.removeChannel(channel)
        if (!cancelled) controller.close()
      }
      const abort = () => close()
      const timeout = setTimeout(abort, 25000)
      dispose = () => close(true)
      request.signal.addEventListener('abort', abort, { once: true })
      if (request.signal.aborted) { close(); return }
      notify()
      channel.on('broadcast', { event: 'changed' }, () => { if (!closed) notify() })
        .subscribe(status => { if (!closed && status === 'SUBSCRIBED') notify() })
    },
    cancel() { dispose() },
  }), { headers: {
    'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'private, no-store, no-transform',
    'X-Accel-Buffering': 'no',
  } })
}
