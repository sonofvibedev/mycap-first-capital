import { BASE_PATH } from '@/data/assets'
import { createQuest, takeTurn, viewQuest, type Quest, type QuestActor, type QuestOptions, type QuestTurn, type QuestView } from '@/lib/domain/quest'

export function questInvite(code: string) {
  return BASE_PATH + '/simulator/?room=' + encodeURIComponent(code)
}

export function watchQuest(code: string, update: (view: QuestView) => void, onError?: (error: unknown) => void) {
  const url = BASE_PATH + '/api/quest/rooms/' + encodeURIComponent(code) + '/'
  const stream = new EventSource(url + 'events/')
  const stop = new AbortController()
  let revision = 0
  async function refresh() {
    try {
      const response = await fetch(url, { signal: stop.signal })
      if (!response.ok) throw new Error('Комната недоступна (' + response.status + ')')
      const view: QuestView = await response.json()
      if (!stop.signal.aborted && view.room.revision > revision) {
        revision = view.room.revision
        update(view)
      }
    } catch (error) { if (!stop.signal.aborted) onError?.(error) }
  }
  stream.addEventListener('changed', refresh)
  const poll = setInterval(refresh, 3000)
  void refresh()
  return () => { stop.abort(); clearInterval(poll); stream.close() }
}

export function localQuest(actor: QuestActor, options: QuestOptions = {}) {
  const key = 'mycap-solo-quest:' + actor.id
  let stored: string | null = null
  try { stored = localStorage.getItem(key) } catch { /* Storage unavailable in this browser. */ }
  let game: Quest | undefined
  try {
    const candidate: Quest | null = stored ? JSON.parse(stored) : null
    if (candidate?.players[0]?.profileId === actor.id && Date.parse(candidate.expiresAt) > Date.now()) game = candidate
  } catch { /* Reset old or corrupted local state. */ }
  function reset() {
    return createQuest(actor, { ...options, mode: 'solo' }, '0000', crypto.randomUUID())
  }
  let current = game ?? reset()
  function save() {
    try { localStorage.setItem(key, JSON.stringify(current)) } catch { /* Keep this instance playable. */ }
    return viewQuest(current, actor.id)
  }
  save()
  return {
    read: () => viewQuest(current, actor.id),
    turn: (turn: QuestTurn) => { takeTurn(current, actor.id, { ...turn }); return save() },
    reset: () => { current = reset(); return save() },
  }
}
