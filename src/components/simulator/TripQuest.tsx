'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react'
import { BASE_PATH } from '@/data/assets'
import { CARD_CONFIG, PARTNER_OFFERS, type PartnerId } from '@/data/partner-card-config'
import { SIMULATOR_CONFIG } from '@/data/simulator'
import type { QuestTurn, QuestView } from '@/lib/domain/quest'
import { accountRequest, startDemo } from '@/lib/supabase/app-client'
import { localQuest, questInvite, watchQuest } from '@/lib/supabase/quest-client'
import { cn } from '@/components/ui/cn'

const PARTNER_LIST = Object.entries(PARTNER_OFFERS) as [PartnerId, (typeof PARTNER_OFFERS)[PartnerId]][]
const CONTRIB_OPTIONS = [0, 10, 20, 30, 40] as const
const ROUND_TITLES: Record<number, string> = {
  1: 'Раунд 1 · Базовый взнос и резерв',
  2: 'Раунд 2 · Покупка по карте-коллабе',
  3: 'Раунд 3 · Внезапная трата и пересчёт',
  4: 'Раунд 4 · Бонус партнёра / ЗП-проект',
}

function fmtByn(kopecks: number): string {
  return `${(kopecks / 100).toFixed(2).replace('.', ',')} BYN`
}

async function questFetch(path: string, method: 'GET' | 'POST' = 'GET', body?: Record<string, unknown>): Promise<QuestView> {
  const headers = new Headers()
  if (body) headers.set('Content-Type', 'application/json')
  const res = await fetch(`${BASE_PATH}/api/quest/rooms/${path}`, {
    method,
    headers,
    credentials: 'same-origin',
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Не удалось выполнить действие в комнате.')
  return data as QuestView
}

export function TripQuest() {
  const [view, setView] = useState<QuestView | null>(null)
  const [localEngine, setLocalEngine] = useState<ReturnType<typeof localQuest> | null>(null)
  const [nickname, setNickname] = useState('Алексей')
  const [teamSize, setTeamSize] = useState<2 | 3 | 4>(3)
  const [goalTitle, setGoalTitle] = useState('Поездка с друзьями')
  const [joinCode, setJoinCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Параметры ходов по раундам
  const [r1Amount, setR1Amount] = useState<number>(30)
  const [r2Partner, setR2Partner] = useState<PartnerId>('coffee')
  const [r2Price, setR2Price] = useState<number>(15)
  const [r2Percent, setR2Percent] = useState<3 | 5 | 10>(5)
  const [r4Bonus, setR4Bonus] = useState<'discount' | 'cash' | 'salary'>('discount')

  const unwatchRef = useRef<(() => void) | null>(null)

  const ensureSession = useCallback(async () => {
    try {
      const me = await accountRequest('me', 'GET')
      if (nickname.trim() && nickname.trim() !== me.profile.nickname) {
        await accountRequest('profile', 'PATCH', { nickname: nickname.trim() })
      }
      return me
    } catch {
      return await startDemo('student', { nickname: nickname.trim() || 'Участник' })
    }
  }, [nickname])

  const attachWatcher = useCallback((code: string) => {
    unwatchRef.current?.()
    unwatchRef.current = watchQuest(
      code,
      (next) => setView(next),
      () => {
        /* тихо продолжаем опрос */
      },
    )
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const roomParam = params.get('room')
    if (roomParam && /^\d{4}$/.test(roomParam.trim())) {
      setJoinCode(roomParam.trim())
    }
    return () => {
      unwatchRef.current?.()
    }
  }, [])

  const handleCreateRoom = async (mode: 'live' | 'solo') => {
    setBusy(true)
    setError(null)
    setLocalEngine(null)
    try {
      await ensureSession()
      const created = await questFetch('', 'POST', {
        mode,
        size: teamSize,
        goal: goalTitle.trim() || 'Поездка с друзьями',
      })
      setView(created)
      attachWatcher(created.room.code)
    } catch (e) {
      if (mode === 'solo') {
        const engine = localQuest(
          { id: crypto.randomUUID(), nickname: nickname.trim() || 'Участник', employed: false },
          { mode: 'solo', size: teamSize, goal: goalTitle.trim() || 'Поездка с друзьями' },
        )
        setLocalEngine(engine)
        setView(engine.read())
      } else {
        setError(e instanceof Error ? e.message : 'Не удалось создать комнату')
      }
    } finally {
      setBusy(false)
    }
  }

  const handleJoinRoom = async () => {
    const clean = joinCode.trim()
    if (!/^\d{4}$/.test(clean)) {
      setError('Введите 4-значный код комнаты.')
      return
    }
    setBusy(true)
    setError(null)
    setLocalEngine(null)
    try {
      await ensureSession()
      const joined = await questFetch(`${encodeURIComponent(clean)}/join/`, 'POST', {})
      setView(joined)
      attachWatcher(joined.room.code)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось присоединиться к комнате')
    } finally {
      setBusy(false)
    }
  }

  const handleStartRoom = async () => {
    if (!view) return
    setBusy(true)
    setError(null)
    try {
      const started = await questFetch(`${encodeURIComponent(view.room.code)}/start/`, 'POST', {})
      setView(started)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось запустить игру')
    } finally {
      setBusy(false)
    }
  }

  const handleSubmitTurn = async (turn: QuestTurn) => {
    if (!view) return
    setBusy(true)
    setError(null)
    try {
      if (localEngine) {
        const next = localEngine.turn(turn)
        setView(next)
      } else {
        const next = await questFetch(`${encodeURIComponent(view.room.code)}/turn/`, 'POST', turn as Record<string, unknown>)
        setView(next)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ход не принят')
    } finally {
      setBusy(false)
    }
  }

  const handleCopyInvite = async () => {
    if (!view) return
    const inviteUrl = `${window.location.origin}${questInvite(view.room.code)}`
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* noop */
    }
  }

  const handleExit = () => {
    unwatchRef.current?.()
    unwatchRef.current = null
    setLocalEngine(null)
    setView(null)
    setError(null)
  }

  // ---------- 1. Экран выбора режима / создания или входа в комнату ----------
  if (!view) {
    return (
      <div className="rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-line sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <div>
            <p className="eyebrow text-accent">Кооперативный квест · 2–4 друга</p>
            <h2 className="type-h2 mt-1.5 text-ink">Соберите комнату или сыграйте с ботами</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-1.5 text-[0.8125rem] font-semibold text-ink-2 ring-1 ring-line">
            <Lock size={14} className="text-accent" aria-hidden="true" />
            Личный остаток скрыт от друзей
          </span>
        </div>

        {error ? (
          <div role="alert" className="mt-5 rounded-2xl bg-deficit-soft px-4 py-3 text-[0.875rem] font-semibold text-deficit-ink ring-1 ring-deficit/25">
            {error}
          </div>
        ) : null}

        <div className="mt-7 grid gap-8 lg:grid-cols-12">
          {/* Создание комнаты */}
          <div className="space-y-4 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line lg:col-span-7 sm:p-6">
            <h3 className="type-h3 text-ink">Новая игра</h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[0.8125rem] font-semibold text-ink-2">
                Ваш ник в команде
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={32}
                  className="mt-1.5 w-full rounded-xl bg-surface px-3.5 py-2.5 text-[0.9375rem] font-semibold text-ink ring-1 ring-line"
                />
              </label>

              <label className="block text-[0.8125rem] font-semibold text-ink-2">
                Название общей цели
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  maxLength={80}
                  className="mt-1.5 w-full rounded-xl bg-surface px-3.5 py-2.5 text-[0.9375rem] font-semibold text-ink ring-1 ring-line"
                />
              </label>
            </div>

            <div>
              <p className="text-[0.8125rem] font-semibold text-ink-2">Количество участников</p>
              <div className="mt-2 flex gap-2">
                {([2, 3, 4] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={teamSize === n}
                    onClick={() => setTeamSize(n)}
                    className={cn(
                      'min-h-10 flex-1 rounded-full text-[0.875rem] font-bold transition-colors',
                      teamSize === n ? 'bg-ink text-white' : 'bg-surface text-ink ring-1 ring-line hover:bg-paper-deep',
                    )}
                  >
                    {n} друга
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleCreateRoom('live')}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 text-[0.9375rem] font-bold text-white hover:bg-accent-strong disabled:opacity-50"
              >
                <Users size={17} aria-hidden="true" />
                Создать сетевую комнату
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleCreateRoom('solo')}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-surface px-5 text-[0.9375rem] font-bold text-ink ring-1 ring-line hover:bg-paper-deep disabled:opacity-50"
              >
                <Bot size={17} aria-hidden="true" />
                Играть одному с ботами
              </button>
            </div>
          </div>

          {/* Вход по 4-значному коду */}
          <div className="flex flex-col justify-between rounded-[1.5rem] bg-ink p-5 text-white lg:col-span-5 sm:p-6">
            <div>
              <p className="eyebrow text-reserve">Приглашение от друга</p>
              <h3 className="type-h3 mt-2 text-white">Войти по 4-значному коду</h3>
              <p className="mt-2 text-[0.875rem] leading-relaxed text-on-dark-2">
                Если друг уже создал комнату, введите код ниже — вы попадёте в общее лобби с приватным личным счётом.
              </p>

              <div className="mt-5 flex gap-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="0000"
                  aria-label="4-значный код комнаты"
                  className="num w-32 rounded-xl bg-white/10 px-4 py-3 text-center text-[1.25rem] font-bold tracking-[0.2em] text-white ring-1 ring-white/20 placeholder:text-white/35"
                />
                <button
                  type="button"
                  disabled={busy || joinCode.length !== 4}
                  onClick={() => void handleJoinRoom()}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-reserve px-5 text-[0.9375rem] font-bold text-reserve-ink hover:opacity-95 disabled:opacity-40"
                >
                  Войти
                </button>
              </div>
            </div>

            <p className="mt-6 border-t border-white/10 pt-4 text-[0.75rem] text-on-dark-2">
              4 раунда: взнос → покупка по карте-коллабе → срочная трата → бонус партнёра / ЗП.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const { room, me } = view
  const progressPct = room.cost > 0 ? Math.min(100, Math.round((room.saved / room.cost) * 100)) : 0
  const myTurnDone = room.round >= 1 && room.round <= 4 && me.turns.length >= room.round

  return (
    <div className="rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-line sm:p-8">
      {/* Шапка активной комнаты */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="num rounded-full bg-ink px-3.5 py-1.5 text-[0.875rem] font-bold text-reserve">
            Код: {room.code}
          </span>
          <h2 className="text-[1.125rem] font-bold text-ink">{room.goal}</h2>
          <span className="rounded-full bg-paper px-2.5 py-1 text-[0.75rem] font-semibold text-ink-3 ring-1 ring-line">
            {room.mode === 'solo' ? 'Соло с ботами' : `Сетевая · ${room.members.length}/${room.size}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {room.mode === 'live' ? (
            <button
              type="button"
              onClick={() => void handleCopyInvite()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-paper px-3.5 text-[0.8125rem] font-semibold text-ink ring-1 ring-line hover:bg-paper-deep"
            >
              <Copy size={14} aria-hidden="true" />
              {copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleExit}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-paper-deep px-3.5 text-[0.8125rem] font-semibold text-ink-2 hover:text-ink"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Выйти
          </button>
        </div>
      </div>

      {error ? (
        <div role="alert" className="mt-4 rounded-2xl bg-deficit-soft px-4 py-3 text-[0.875rem] font-semibold text-deficit-ink ring-1 ring-deficit/25">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* ---------- Левая колонка: Лобби / Личный пульт / Итог ---------- */}
        <div className="space-y-5 lg:col-span-7">
          {room.phase === 'lobby' ? (
            <div className="rounded-[1.5rem] bg-paper p-6 ring-1 ring-line">
              <p className="eyebrow text-accent">Ожидание друзей ({room.members.length} из {room.size})</p>
              <h3 className="type-h3 mt-2 text-ink">Поделитесь кодом {room.code} или ссылкой</h3>
              <p className="mt-2 text-[0.9375rem] text-ink-2">
                Как только подключатся минимум {SIMULATOR_CONFIG.minTeamSize} участника, создатель комнаты сможет начать первый раунд.
              </p>

              {me.owner ? (
                <button
                  type="button"
                  disabled={busy || room.members.length < SIMULATOR_CONFIG.minTeamSize}
                  onClick={() => void handleStartRoom()}
                  className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-bold text-white hover:bg-accent-strong disabled:opacity-45"
                >
                  <Play size={16} aria-hidden="true" />
                  Начать квест ({room.members.length}/{room.size})
                </button>
              ) : (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-[0.875rem] font-semibold text-ink-2 ring-1 ring-line">
                  Ждём, пока создатель комнаты запустит первый раунд…
                </p>
              )}
            </div>
          ) : null}

          {room.phase === 'playing' ? (
            <div className="space-y-4">
              {/* Личный приватный баланс игрока */}
              <div className="rounded-[1.5rem] bg-ink p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem] text-on-dark-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Wallet size={14} className="text-reserve" aria-hidden="true" />
                    Ваш личный пульт · {me.card}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-white">
                    <Lock size={11} aria-hidden="true" />
                    Видно только вам
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[0.75rem] text-on-dark-2">Ваш остаток</p>
                    <p className="num mt-0.5 text-[1.25rem] font-bold text-white">{fmtByn(me.balance)}</p>
                  </div>
                  <div>
                    <p className="text-[0.75rem] text-on-dark-2">Ваш вклад</p>
                    <p className="num mt-0.5 text-[1.25rem] font-bold text-reserve">{fmtByn(me.contribution)}</p>
                  </div>
                  <div>
                    <p className="text-[0.75rem] text-on-dark-2">Мин. резерв</p>
                    <p className="num mt-0.5 text-[1.25rem] font-bold text-on-dark-2">{fmtByn(me.reserveFloor)}</p>
                  </div>
                </div>
              </div>

              {/* Карточка текущего раунда */}
              <div className="rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-6">
                <p className="eyebrow text-accent">{ROUND_TITLES[room.round]}</p>

                {myTurnDone ? (
                  <div className="mt-4 flex items-center gap-3 rounded-2xl bg-growth-soft p-4 text-growth-ink ring-1 ring-growth/25">
                    <CheckCircle2 size={20} className="shrink-0" aria-hidden="true" />
                    <p className="text-[0.9375rem] font-semibold">
                      Ваш ход принят. Ждём остальных участников команды…
                    </p>
                  </div>
                ) : (
                  <>
                    {room.round === 1 ? (
                      <div className="mt-4 space-y-4">
                        <p className="text-[0.9375rem] text-ink-2">
                          Из свободных {fmtByn(me.balance)} выберите первый взнос на цель. Порог резерва — не менее {fmtByn(me.reserveFloor)}.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {CONTRIB_OPTIONS.map((v) => (
                            <button
                              key={v}
                              type="button"
                              aria-pressed={r1Amount === v}
                              onClick={() => setR1Amount(v)}
                              className={cn(
                                'num min-h-11 rounded-full px-4 text-[0.9375rem] font-bold transition-colors',
                                r1Amount === v ? 'bg-accent text-white' : 'bg-surface text-ink ring-1 ring-line hover:bg-paper-deep',
                              )}
                            >
                              {v} BYN
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSubmitTurn({ round: 1, amount: r1Amount * 100 })}
                          className="inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-6 text-[0.9375rem] font-bold text-white hover:bg-accent disabled:opacity-50"
                        >
                          Подтвердить взнос {r1Amount} BYN
                        </button>
                      </div>
                    ) : null}

                    {room.round === 2 ? (
                      <div className="mt-4 space-y-4">
                        <p className="flex items-center gap-2 text-[0.9375rem] text-ink-2">
                          <CreditCard size={16} className="shrink-0 text-accent" aria-hidden="true" />
                          Оплатите повседневную покупку картой-коллабой со скидкой партнёра и автонакоплением % в цель, или пропустите.
                        </p>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <label className="text-[0.75rem] font-semibold text-ink-3">
                            Партнёр
                            <select
                              value={r2Partner}
                              onChange={(e) => setR2Partner(e.target.value as PartnerId)}
                              className="mt-1 w-full rounded-xl bg-surface px-3 py-2 text-[0.875rem] font-semibold text-ink ring-1 ring-line"
                            >
                              {PARTNER_LIST.map(([id, offer]) => (
                                <option key={id} value={id}>
                                  {offer.name} ({offer.discountPercent > 0 ? `−${offer.discountPercent}%` : `+${offer.pointsPercent}% б.`})
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="text-[0.75rem] font-semibold text-ink-3">
                            Сумма (BYN)
                            <input
                              type="number"
                              min={5}
                              max={40}
                              value={r2Price}
                              onChange={(e) => setR2Price(Math.max(5, Number(e.target.value) || 5))}
                              className="num mt-1 w-full rounded-xl bg-surface px-3 py-2 text-[0.875rem] font-bold text-ink ring-1 ring-line"
                            />
                          </label>
                          <label className="text-[0.75rem] font-semibold text-ink-3">
                            Автонакопление
                            <select
                              value={r2Percent}
                              onChange={(e) => setR2Percent(Number(e.target.value) as 3 | 5 | 10)}
                              className="num mt-1 w-full rounded-xl bg-surface px-3 py-2 text-[0.875rem] font-bold text-ink ring-1 ring-line"
                            >
                              {CARD_CONFIG.percentOptions.map((pct) => (
                                <option key={pct} value={pct}>
                                  {pct}% в цель
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void handleSubmitTurn({
                                round: 2,
                                partnerId: r2Partner,
                                price: r2Price * 100,
                                percent: r2Percent,
                              })
                            }
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-[0.875rem] font-bold text-white hover:bg-accent-strong disabled:opacity-50"
                          >
                            <ShoppingBag size={15} aria-hidden="true" />
                            Оплатить {r2Price} BYN (+{r2Percent}% в цель)
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleSubmitTurn({ round: 2, skip: true })}
                            className="inline-flex min-h-11 items-center rounded-full bg-surface px-5 text-[0.875rem] font-semibold text-ink ring-1 ring-line hover:bg-paper-deep disabled:opacity-50"
                          >
                            Пропустить покупку
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {room.round === 3 ? (
                      <div className="mt-4 space-y-4">
                        {me.shockExpense > 0 ? (
                          <div className="rounded-2xl bg-deficit-soft p-4 text-deficit-ink ring-1 ring-deficit/25">
                            <p className="flex items-center gap-2 font-bold">
                              <AlertTriangle size={17} aria-hidden="true" />
                              У вас случилась внезапная трата {fmtByn(me.shockExpense)}
                            </p>
                            <p className="mt-1.5 text-[0.875rem] text-ink-2">
                              MyCap автоматически проверит резерв и при нехватке вернёт нужную часть из вашего взноса, не раскрывая друзьям ваш остаток.
                            </p>
                          </div>
                        ) : (
                          <div className="rounded-2xl bg-growth-soft p-4 text-growth-ink ring-1 ring-growth/25">
                            <p className="flex items-center gap-2 font-bold">
                              <ShieldCheck size={17} aria-hidden="true" />
                              У одного из участников команды случилась срочная трата
                            </p>
                            <p className="mt-1.5 text-[0.875rem] text-ink-2">
                              Личные причины и баланс скрыты — сервис пересчитает только общий прогресс цели.
                            </p>
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSubmitTurn({ round: 3 })}
                          className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-[0.9375rem] font-bold text-white hover:bg-accent disabled:opacity-50"
                        >
                          Подтвердить пересчёт раунда 3
                        </button>
                      </div>
                    ) : null}

                    {room.round === 4 ? (
                      <div className="mt-4 space-y-4">
                        <p className="flex items-center gap-2 text-[0.9375rem] text-ink-2">
                          <Gift size={16} className="shrink-0 text-accent" aria-hidden="true" />
                          Выберите итоговое поощрение программы лояльности:
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <button
                            type="button"
                            aria-pressed={r4Bonus === 'discount'}
                            onClick={() => setR4Bonus('discount')}
                            className={cn(
                              'rounded-2xl p-3.5 text-left ring-1 transition-colors',
                              r4Bonus === 'discount' ? 'bg-accent-soft ring-accent' : 'bg-surface ring-line',
                            )}
                          >
                            <p className="num text-[1rem] font-bold text-accent">−{SIMULATOR_CONFIG.partnerDiscount} BYN</p>
                            <p className="mt-0.5 text-[0.8125rem] font-semibold text-ink">Скидка партнёра на цель</p>
                          </button>
                          <button
                            type="button"
                            aria-pressed={r4Bonus === 'cash'}
                            onClick={() => setR4Bonus('cash')}
                            className={cn(
                              'rounded-2xl p-3.5 text-left ring-1 transition-colors',
                              r4Bonus === 'cash' ? 'bg-reserve-soft ring-reserve' : 'bg-surface ring-line',
                            )}
                          >
                            <p className="num text-[1rem] font-bold text-reserve-ink">+{SIMULATOR_CONFIG.cashBonus} BYN</p>
                            <p className="mt-0.5 text-[0.8125rem] font-semibold text-ink">Выплата в личный резерв</p>
                          </button>
                        </div>
                        {me.employed ? (
                          <button
                            type="button"
                            aria-pressed={r4Bonus === 'salary'}
                            onClick={() => setR4Bonus('salary')}
                            className={cn(
                              'w-full rounded-2xl p-3.5 text-left ring-1 transition-colors',
                              r4Bonus === 'salary' ? 'bg-growth-soft ring-growth' : 'bg-surface ring-line',
                            )}
                          >
                            <p className="text-[0.9375rem] font-bold text-growth-ink">Зарплатный проект работодателя (0% ком.)</p>
                            <p className="mt-0.5 text-[0.8125rem] text-ink-2">Зачисление на карту 2-в-1 без комиссии</p>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSubmitTurn({ round: 4, bonus: r4Bonus })}
                          className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-[0.9375rem] font-bold text-white hover:bg-accent-strong disabled:opacity-50"
                        >
                          Завершить 4-й раунд
                        </button>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          ) : null}

          {room.phase === 'finished' && room.result ? (
            <div className="space-y-4 rounded-[1.5rem] bg-paper p-6 ring-1 ring-line">
              <p className="eyebrow text-growth-ink">Квест завершён · сверка с контрольным сценарием</p>
              <h3 className="type-h2 text-ink">
                Собрано {fmtByn(room.result.saved)} из {fmtByn(room.result.cost)}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
                  <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-accent">Ваша команда</p>
                  <p className="num mt-1.5 text-[1.375rem] font-bold text-ink">{fmtByn(room.result.saved)}</p>
                  <p className="mt-1 text-[0.8125rem] text-ink-2">
                    Осталось собрать: <strong className="num text-ink">{fmtByn(room.result.remaining)}</strong>
                  </p>
                </div>
                <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
                  <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">Контрольный ориентир</p>
                  <p className="num mt-1.5 text-[1.375rem] font-bold text-ink">{fmtByn(room.result.control.saved)}</p>
                  <p className="mt-1 text-[0.8125rem] text-ink-2">
                    Остаток по ориентиру: <strong className="num text-ink">{fmtByn(room.result.control.remaining)}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleExit}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-bold text-white hover:bg-accent"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Сыграть ещё раз
              </button>
            </div>
          ) : null}
        </div>

        {/* ---------- Правая колонка: Общее табло команды (приватное) ---------- */}
        <aside className="rounded-[1.5rem] bg-paper p-5 ring-1 ring-line lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow text-ink-3">Общее табло цели</p>
            <span className="num rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.75rem] font-bold text-accent">
              {progressPct}%
            </span>
          </div>

          <p className="num mt-2 text-[1.625rem] font-bold leading-none text-ink">
            {fmtByn(room.saved)} <span className="text-[0.9375rem] font-medium text-ink-3">/ {fmtByn(room.cost)}</span>
          </p>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-paper-deep">
            <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-accent transition-[width] duration-500" />
          </div>

          <ul className="mt-5 divide-y divide-line border-y border-line">
            {room.members.map((m) => (
              <li key={m.seat} className="flex items-center justify-between gap-3 py-3 text-[0.875rem]">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'size-2.5 rounded-full',
                      m.ready ? 'bg-growth' : 'bg-line-strong',
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-ink">
                    {m.name} {m.seat === me.seat ? '(вы)' : ''}
                  </span>
                </div>
                <span className="num font-bold text-ink">{fmtByn(m.contribution)}</span>
              </li>
            ))}
          </ul>

          <p className="mt-4 flex items-start gap-2 text-[0.75rem] leading-snug text-ink-3">
            <Lock size={13} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            В общем табло отображается только вклад в цель и статус готовности. Личные остатки и причины трат участников скрыты.
          </p>
        </aside>
      </div>
    </div>
  )
}

export default TripQuest
