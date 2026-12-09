'use client'

import { useRef, useState, type ChangeEvent } from 'react'
import {
  AlertTriangle,
  Briefcase,
  Camera,
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  Lock,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import { assetPath } from '@/data/assets'
import { CARD_CONFIG, EMPLOYER_CONFIG, PARTNER_OFFERS, type AutoSave, type PartnerId } from '@/data/partner-card-config'
import type { AccountView, Permissions } from '@/lib/domain/account'
import { cn } from '@/components/ui/cn'

export type LiveAction = (
  path: string,
  method: 'GET' | 'POST' | 'PATCH',
  input?: Record<string, unknown>,
  needsIdempotency?: boolean,
) => Promise<void>

export function formatByn(kopecks: number): string {
  return `${(kopecks / 100).toFixed(2).replace('.', ',')} BYN`
}

function formatPoints(hundredths: number): string {
  return `${(hundredths / 100).toFixed(2).replace('.', ',')} б.`
}

const PARTNER_LIST = Object.entries(PARTNER_OFFERS) as [PartnerId, (typeof PARTNER_OFFERS)[PartnerId]][]

export function LiveWalletScreen({
  account,
  busy,
  onAction,
}: {
  account: AccountView
  busy: boolean
  onAction: LiveAction
}) {
  const { profile, card, goals, employer } = account
  const [partnerId, setPartnerId] = useState<PartnerId>('coffee')
  const [purchaseByn, setPurchaseByn] = useState<number>(15)
  const [expenseByn, setExpenseByn] = useState<number>(30)
  const [copiedCode, setCopiedCode] = useState(false)

  const freeToSpend = Math.max(0, profile.balance - profile.reserveFloor)

  const handleSavePolicy = (autoSave: AutoSave, goalId: string | null) => {
    void onAction('card', 'PATCH', { autoSave, goalId })
  }

  const copyRef = async () => {
    if (!card?.referralCode) return
    try {
      await navigator.clipboard.writeText(card.referralCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 1800)
    } catch {
      /* noop */
    }
  }

  return (
    <div className="space-y-3.5 p-3.5 text-ink">
      {/* Баланс и резерв (Velora Emerald Glass Card) */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0f211c] via-[#0d1815] to-[#0a1210] p-4 ring-1 ring-accent/25 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_14px_30px_-14px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between gap-2 text-[0.6875rem] text-ink-3">
          <span className="font-semibold uppercase tracking-[0.08em] text-accent-vivid">Личный счёт · Банк-партнёр</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.07] px-2.5 py-0.5 font-semibold text-ink-2 ring-1 ring-white/10">
            <Lock size={10} aria-hidden="true" />
            {profile.permissions.hideBalance ? 'Скрыт от друзей' : 'Виден вам'}
          </span>
        </div>

        <p className="num mt-2.5 text-[1.9rem] font-extrabold leading-none tracking-[-0.03em] text-white">
          {formatByn(profile.balance)}
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2 text-[0.75rem]">
          <div className="rounded-xl bg-reserve-soft px-2.5 py-2 text-reserve-ink ring-1 ring-reserve/25">
            <span className="block text-[0.6875rem] opacity-85">Порог резерва</span>
            <span className="num font-bold">{formatByn(profile.reserveFloor)}</span>
          </div>
          <div className="rounded-xl bg-accent-soft px-2.5 py-2 text-accent-vivid ring-1 ring-accent/25">
            <span className="block text-[0.6875rem] opacity-85">Свободно на цели</span>
            <span className="num font-bold">{formatByn(freeToSpend)}</span>
          </div>
        </div>

        {profile.gapAlert ? (
          <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-deficit-soft px-2.5 py-2 text-[0.75rem] font-semibold text-deficit-ink">
            <AlertTriangle size={14} className="shrink-0" aria-hidden="true" />
            Баланс ниже защитного резерва — автосписания приостановлены.
          </p>
        ) : null}
      </div>

      {/* Банковская карта MyCap Card или согласие на открытие счёта */}
      {!card ? (
        <div className="rounded-2xl bg-paper-deep/90 p-1.5 ring-1 ring-line">
          <div className="rounded-[calc(1rem-2px)] bg-ink p-3.5 text-white">
            <div className="relative overflow-hidden rounded-xl ring-1 ring-white/15">
              {/* eslint-disable-next-line @next/next/no-img-element -- локальный мокап карты */}
              <img
                src={assetPath('/app-screens/mycap-card-front.jpg')}
                alt="Банковская карта MyCap Card (MyCap × Банк-партнёр)"
                className="aspect-[1.586/1] w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-obsidian/95 via-obsidian/45 to-transparent p-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[0.6875rem] font-semibold text-white backdrop-blur-sm">
                  <CreditCard size={12} className="text-accent-vivid" aria-hidden="true" />
                  MyCap Card · ожидание выпуска
                </span>
              </div>
            </div>

            <p className="mt-3 text-[0.875rem] font-bold leading-snug">
              Откройте счёт в банке-партнёре для выпуска MyCap Card
            </p>
            <p className="mt-1 text-[0.75rem] leading-[1.45] text-on-dark-2">
              Виртуальная карта выпускается мгновенно: автонакопление 3–10% и скидки у партнёров. Заказ пластика 0 BYN.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onAction('consent', 'POST', { granted: true })}
              className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-[0.8125rem] font-bold text-obsidian transition-colors hover:bg-accent-strong disabled:opacity-50"
            >
              <ShieldCheck size={15} aria-hidden="true" />
              Подтвердить счёт и выпустить MyCap Card
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-paper-deep/90 p-1.5 ring-1 ring-line">
          <div className="rounded-[calc(1rem-2px)] bg-surface p-2.5 shadow-soft ring-1 ring-line">
            {/* Заголовок и статус-бейджи над картой (без перекрытия чипа и логотипа) */}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 px-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[0.75rem] font-bold text-ink">{card.name}</span>
                <span className="text-[0.6875rem] font-medium text-ink-3">· {CARD_CONFIG.partnerLabel}</span>
              </div>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[0.625rem] font-bold tracking-[0.02em]',
                  card.isSalaryCard
                    ? 'bg-reserve-soft text-reserve-ink ring-1 ring-reserve/40'
                    : 'bg-accent-soft text-accent',
                )}
              >
                {card.isSalaryCard ? 'MyCap Salary · ЗП 0% + Бонусы' : 'Виртуальная / Пластик 0 BYN'}
              </span>
            </div>

            {/* Мокап карты в точной банковской пропорции 1.586:1 */}
            <div className="relative overflow-hidden rounded-xl bg-obsidian shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85),0_0_24px_-6px_rgb(16_185_129/0.3)] ring-1 ring-white/15">
              {/* eslint-disable-next-line @next/next/no-img-element -- локальный мокап карты */}
              <img
                src={assetPath('/app-screens/mycap-card-front.jpg')}
                alt="Банковская карта MyCap Card"
                className="aspect-[1.586/1] w-full object-cover"
              />
            </div>

            {/* Нижняя статусная плашка: формат выпуска, баллы, ЗП 0% и реф-код */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[0.75rem]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-paper px-2.5 py-0.5 text-[0.6875rem] font-semibold text-ink-2 ring-1 ring-line">
                  {card.type === 'plastic_ordered' ? 'Пластик 0 BYN заказан' : 'Виртуальная активна'}
                </span>
                <span className="num rounded-full bg-reserve-soft/85 px-2.5 py-0.5 text-[0.6875rem] font-bold text-reserve-ink">
                  Баллы: {formatPoints(card.points)}
                </span>
                {card.isSalaryCard ? (
                  <span className="rounded-full bg-growth-soft px-2 py-0.5 text-[0.6875rem] font-bold text-growth-ink">
                    ЗП 0%
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => void copyRef()}
                className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-0.5 text-[0.6875rem] font-semibold text-ink-2 ring-1 ring-line hover:bg-paper-deep hover:text-ink"
              >
                <Copy size={11} aria-hidden="true" />
                {copiedCode ? 'Скопировано' : 'Реф-код'}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-line pt-2.5">
              {card.type === 'virtual' ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onAction('card/plastic', 'POST', {})}
                  className="inline-flex min-h-8 flex-1 items-center justify-center rounded-full bg-paper px-3 text-[0.75rem] font-semibold text-ink ring-1 ring-line hover:bg-paper-deep disabled:opacity-50"
                >
                  Заказать пластик · 0 BYN
                </button>
              ) : (
                <span className="inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-full bg-growth-soft px-3 text-[0.75rem] font-semibold text-growth-ink">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  Пластик 0 BYN оформлен
                </span>
              )}
              {card.isSalaryCard && employer ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onAction('payroll', 'POST', {}, true)}
                  className="inline-flex min-h-8 flex-1 items-center justify-center rounded-full bg-accent px-3 text-[0.75rem] font-bold text-obsidian hover:bg-accent-strong disabled:opacity-50"
                >
                  Получить ЗП +{employer.demoSalary} BYN (0%)
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Настройка автонакопления с покупок */}
      {card ? (
        <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-line">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.75rem] font-bold text-ink">Автонакопление с покупок</span>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void onAction('profile', 'PATCH', {
                  permissions: { autoSave: !profile.permissions.autoSave },
                })
              }
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold transition-colors',
                profile.permissions.autoSave ? 'bg-growth text-obsidian' : 'bg-paper-deep text-ink-3',
              )}
            >
              {profile.permissions.autoSave ? 'Включено' : 'Выключено'}
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {CARD_CONFIG.percentOptions.map((pct) => {
              const active = card.autoSave.mode === 'percent' && card.autoSave.value === pct
              return (
                <button
                  key={`p-${pct}`}
                  type="button"
                  disabled={busy}
                  onClick={() => handleSavePolicy({ mode: 'percent', value: pct }, card.goalId)}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[0.75rem] font-semibold transition-colors',
                    active ? 'bg-accent text-obsidian' : 'bg-paper text-ink-2 ring-1 ring-line',
                  )}
                >
                  {pct}%
                </button>
              )
            })}
            {CARD_CONFIG.roundupOptions.map((step) => {
              const active = card.autoSave.mode === 'roundup' && card.autoSave.value === step
              return (
                <button
                  key={`r-${step}`}
                  type="button"
                  disabled={busy}
                  onClick={() => handleSavePolicy({ mode: 'roundup', value: step }, card.goalId)}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[0.75rem] font-semibold transition-colors',
                    active ? 'bg-accent text-obsidian' : 'bg-paper text-ink-2 ring-1 ring-line',
                  )}
                >
                  Округл. {step} BYN
                </button>
              )
            })}
          </div>

          {goals.length > 0 ? (
            <label className="mt-2.5 block text-[0.6875rem] text-ink-3">
              Цель для автонакопления
              <select
                value={card.goalId ?? ''}
                disabled={busy}
                onChange={(e) => handleSavePolicy(card.autoSave, e.target.value || null)}
                className="mt-1 w-full rounded-xl bg-paper px-2.5 py-1.5 text-[0.75rem] font-semibold text-ink ring-1 ring-line"
              >
                <option value="">Не выбрана</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title} ({g.kind === 'group' ? 'группа' : 'личная'})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p className="mt-2 text-[0.6875rem] text-ink-3">Создайте цель во вкладке «Цели», чтобы направлять туда % с покупок.</p>
          )}
        </div>
      ) : null}

      {/* Симуляция покупки у партнёра и срочной траты */}
      {card ? (
        <div className="space-y-2.5 rounded-2xl bg-surface p-3.5 ring-1 ring-line">
          <div className="flex items-center gap-1.5 text-[0.75rem] font-bold text-ink">
            <ShoppingBag size={14} className="text-accent" aria-hidden="true" />
            <span>Оплата картой у партнёра</span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2">
            <select
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value as PartnerId)}
              className="rounded-xl bg-paper px-2.5 py-1.5 text-[0.75rem] font-medium text-ink ring-1 ring-line"
            >
              {PARTNER_LIST.map(([id, offer]) => (
                <option key={id} value={id}>
                  {offer.name} ({offer.discountPercent > 0 ? `−${offer.discountPercent}%` : `+${offer.pointsPercent}% б.`})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={500}
              value={purchaseByn}
              onChange={(e) => setPurchaseByn(Math.max(1, Number(e.target.value) || 1))}
              aria-label="Сумма покупки в BYN"
              className="num rounded-xl bg-paper px-2 py-1.5 text-right text-[0.75rem] font-bold text-ink ring-1 ring-line"
            />
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void onAction('purchases', 'POST', { amount: Math.round(purchaseByn * 100), partnerId }, true)
            }
            className="inline-flex min-h-9 w-full items-center justify-center rounded-full bg-accent px-4 text-[0.75rem] font-bold text-obsidian hover:bg-accent-strong disabled:opacity-50"
          >
            Оплатить {purchaseByn} BYN картой
          </button>

          <div className="flex items-center gap-2 border-t border-line pt-2.5">
            <input
              type="number"
              min={5}
              max={200}
              value={expenseByn}
              onChange={(e) => setExpenseByn(Math.max(5, Number(e.target.value) || 5))}
              aria-label="Сумма срочной траты в BYN"
              className="num w-16 rounded-xl bg-paper px-2 py-1.5 text-right text-[0.75rem] font-bold text-ink ring-1 ring-line"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void onAction(
                  'expenses',
                  'POST',
                  { amount: Math.round(expenseByn * 100), goalId: goals[0]?.id },
                  true,
                )
              }
              className="inline-flex min-h-8 flex-1 items-center justify-center rounded-full bg-paper-deep px-3 text-[0.75rem] font-semibold text-ink hover:bg-deficit-soft hover:text-deficit-ink disabled:opacity-50"
            >
              Срочная трата −{expenseByn} BYN
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function LiveGoalsScreen({
  account,
  busy,
  onAction,
}: {
  account: AccountView
  busy: boolean
  onAction: LiveAction
}) {
  const [tab, setTab] = useState<'personal' | 'group'>('personal')
  const [title, setTitle] = useState('')
  const [targetByn, setTargetByn] = useState(120)
  const [joinId, setJoinId] = useState('')
  const [contribByn, setContribByn] = useState(10)

  const filtered = account.goals.filter((g) => g.kind === tab)

  const handleCreate = () => {
    const clean = title.trim() || (tab === 'group' ? 'Поездка с друзьями' : 'Новый ноутбук')
    void onAction(
      'goals',
      'POST',
      { kind: tab, title: clean, targetAmount: Math.round(Math.max(10, targetByn) * 100) },
      true,
    )
    setTitle('')
  }

  return (
    <div className="space-y-3.5 p-3.5 text-ink">
      {/* Переключатель: собственные / групповые */}
      <div className="grid grid-cols-2 gap-1.5 rounded-full bg-paper-deep p-1">
        <button
          type="button"
          onClick={() => setTab('personal')}
          className={cn(
            'rounded-full py-1.5 text-[0.75rem] font-bold transition-colors',
            tab === 'personal' ? 'bg-surface text-ink shadow-soft' : 'text-ink-3',
          )}
        >
          Мои цели ({account.goals.filter((g) => g.kind === 'personal').length})
        </button>
        <button
          type="button"
          onClick={() => setTab('group')}
          className={cn(
            'rounded-full py-1.5 text-[0.75rem] font-bold transition-colors',
            tab === 'group' ? 'bg-surface text-ink shadow-soft' : 'text-ink-3',
          )}
        >
          Групповые ({account.goals.filter((g) => g.kind === 'group').length})
        </button>
      </div>

      {/* Создание цели */}
      <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-line">
        <p className="text-[0.75rem] font-bold text-ink">
          {tab === 'group' ? 'Создать групповую цель' : 'Создать личную цель'}
        </p>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tab === 'group' ? 'Поездка в Гродно' : 'Курсы / гаджет'}
            className="rounded-xl bg-paper px-2.5 py-1.5 text-[0.75rem] text-ink ring-1 ring-line"
          />
          <input
            type="number"
            min={10}
            max={10000}
            value={targetByn}
            onChange={(e) => setTargetByn(Math.max(10, Number(e.target.value) || 10))}
            aria-label="Целевая сумма BYN"
            className="num rounded-xl bg-paper px-2 py-1.5 text-right text-[0.75rem] font-bold text-ink ring-1 ring-line"
          />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleCreate}
          className="mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-[0.75rem] font-bold text-obsidian hover:bg-accent-strong disabled:opacity-50"
        >
          <Plus size={14} aria-hidden="true" />
          Добавить цель ({targetByn} BYN)
        </button>

        {tab === 'group' ? (
          <div className="mt-2.5 flex gap-1.5 border-t border-line pt-2.5">
            <input
              type="text"
              value={joinId}
              onChange={(e) => setJoinId(e.target.value)}
              placeholder="UUID групповой цели друга"
              className="min-w-0 flex-1 rounded-xl bg-paper px-2.5 py-1.5 text-[0.6875rem] text-ink ring-1 ring-line"
            />
            <button
              type="button"
              disabled={busy || !joinId.trim()}
              onClick={() => void onAction('goals/join', 'POST', { goalId: joinId.trim() })}
              className="rounded-xl bg-ink px-3 text-[0.75rem] font-semibold text-white disabled:opacity-40"
            >
              Войти
            </button>
          </div>
        ) : null}
      </div>

      {/* Список целей */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-surface p-4 text-center text-[0.75rem] text-ink-3 ring-1 ring-line">
          Пока нет {tab === 'group' ? 'групповых' : 'личных'} целей. Создайте первую выше.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0
            return (
              <div key={g.id} className="rounded-2xl bg-surface p-3.5 ring-1 ring-line">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[0.875rem] font-bold text-ink">{g.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[0.6875rem] text-ink-3">
                      {g.kind === 'group' ? (
                        <>
                          <Users size={11} aria-hidden="true" />
                          <span>Участников: {g.memberCount} · личные балансы скрыты</span>
                        </>
                      ) : (
                        <span>Личная цель</span>
                      )}
                    </p>
                  </div>
                  <span className="num rounded-full bg-accent-soft px-2 py-0.5 text-[0.6875rem] font-bold text-accent">
                    {pct}%
                  </span>
                </div>

                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper-deep">
                  <div style={{ width: `${pct}%` }} className="h-full rounded-full bg-accent transition-[width] duration-300" />
                </div>

                <div className="mt-2 flex items-baseline justify-between text-[0.75rem]">
                  <span className="num font-bold text-ink">{formatByn(g.currentAmount)}</span>
                  <span className="num text-ink-3">из {formatByn(g.targetAmount)}</span>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={contribByn}
                    onChange={(e) => setContribByn(Math.max(1, Number(e.target.value) || 1))}
                    aria-label="Сумма взноса в BYN"
                    className="num w-16 rounded-xl bg-paper px-2 py-1 text-right text-[0.75rem] font-bold text-ink ring-1 ring-line"
                  />
                  <button
                    type="button"
                    disabled={busy || !account.card}
                    onClick={() =>
                      void onAction(
                        'goals/contribute',
                        'POST',
                        { goalId: g.id, amount: Math.round(contribByn * 100) },
                        true,
                      )
                    }
                    className="inline-flex min-h-8 flex-1 items-center justify-center rounded-full bg-accent px-3 text-[0.75rem] font-bold text-obsidian hover:bg-accent-vivid disabled:opacity-40"
                  >
                    Внести {contribByn} BYN
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function LiveBonusesScreen({ account }: { account: AccountView }) {
  const { card, referrals, employer } = account

  return (
    <div className="space-y-3.5 p-3.5 text-ink">
      <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-bold text-accent">
            <Gift size={14} aria-hidden="true" />
            Карта лояльности MyCap
          </span>
          <span className="num rounded-full bg-reserve-soft px-2.5 py-0.5 text-[0.75rem] font-bold text-reserve-ink">
            {formatPoints(card?.points ?? 0)}
          </span>
        </div>
        <p className="mt-1.5 text-[0.75rem] text-ink-2">
          Скидка применяется сразу при оплате картой MyCap Card. Приглашённых друзей: <strong className="num text-ink">{referrals.count}</strong>.
        </p>
      </div>

      {/* Условные партнёры с конкретными скидками/баллами */}
      <div className="space-y-2">
        <p className="px-1 text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-ink-3">
          Партнёры программы (учебные)
        </p>
        {PARTNER_LIST.map(([id, offer]) => (
          <div key={id} className="flex items-center justify-between gap-2 rounded-2xl bg-surface px-3.5 py-2.5 ring-1 ring-line">
            <div className="min-w-0">
              <p className="truncate text-[0.8125rem] font-bold text-ink">{offer.name}</p>
              <p className="text-[0.6875rem] text-ink-3">{offer.label}</p>
            </div>
            <span
              className={cn(
                'num shrink-0 rounded-full px-2.5 py-1 text-[0.75rem] font-bold',
                offer.discountPercent > 0 ? 'bg-accent-soft text-accent' : 'bg-reserve-soft text-reserve-ink',
              )}
            >
              {offer.discountPercent > 0 ? `−${offer.discountPercent}%` : `+${offer.pointsPercent}% б.`}
            </span>
          </div>
        ))}
      </div>

      {/* ЗП-проект и бонусы работодателя */}
      <div className="rounded-2xl bg-ink p-3.5 text-white">
        <div className="flex items-center gap-1.5 text-reserve">
          <Briefcase size={14} aria-hidden="true" />
          <span className="text-[0.6875rem] font-bold uppercase tracking-[0.08em]">Работодатель-участник</span>
        </div>
        <p className="mt-1.5 text-[0.875rem] font-bold">{EMPLOYER_CONFIG.name}</p>
        <p className="mt-1 text-[0.75rem] leading-snug text-on-dark-2">
          ЮЛ в банке-партнёре: ЗП на карту 2-в-1 приходит с комиссией <strong className="text-white">{EMPLOYER_CONFIG.payrollFeePercent}%</strong> (вместо {EMPLOYER_CONFIG.regularPayrollFeePercent}%).
        </p>
        <ul className="mt-2.5 space-y-1 text-[0.72rem] text-on-dark-2">
          <li>• Скидка на РКО для компании: −{EMPLOYER_CONFIG.rkoDiscountPercent}%</li>
          <li>• Реферальный бонус работодателю: +{EMPLOYER_CONFIG.referralBonus} BYN</li>
          <li>• Корпоративный кэшбэк: {EMPLOYER_CONFIG.corporateCashbackPercent}% · витрина студентов</li>
        </ul>
        {employer ? (
          <p className="mt-2.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-[0.72rem] font-semibold text-reserve">
            Статус активен: карта работает как ЗП + бонусы.
          </p>
        ) : (
          <p className="mt-2.5 text-[0.72rem] text-on-dark-2/80">
            Включите трудоустройство во вкладке «Профиль», чтобы активировать карту 2-в-1.
          </p>
        )}
      </div>
    </div>
  )
}

export function LiveJournalScreen({ account }: { account: AccountView }) {
  const KIND_LABELS: Record<AccountView['transactions'][number]['kind'], string> = {
    contribution: 'Взнос в цель',
    purchase: 'Покупка по карте',
    expense: 'Срочная трата',
    payroll: 'Зарплата (0% ком.)',
  }

  return (
    <div className="space-y-3 p-3.5 text-ink">
      <div className="flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-bold text-ink">
          <ReceiptText size={14} className="text-accent" aria-hidden="true" />
          Журнал операций
        </span>
        <span className="num text-[0.75rem] font-semibold text-ink-3">{account.transactions.length}</span>
      </div>

      {account.transactions.length === 0 ? (
        <div className="rounded-2xl bg-surface p-4 text-center text-[0.75rem] text-ink-3 ring-1 ring-line">
          Операций пока нет. Совершите покупку, взнос или зачисление ЗП.
        </div>
      ) : (
        <ul className="space-y-2">
          {account.transactions.map((tx) => (
            <li key={tx.id} className="rounded-2xl bg-surface p-3 ring-1 ring-line">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[0.8125rem] font-bold text-ink">
                  {tx.partner_name ? `${tx.partner_name}` : KIND_LABELS[tx.kind]}
                </span>
                <span
                  className={cn(
                    'num text-[0.8125rem] font-bold',
                    tx.kind === 'payroll' ? 'text-growth-ink' : 'text-ink',
                  )}
                >
                  {tx.kind === 'payroll' ? '+' : '−'}
                  {formatByn(tx.amount)}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[0.6875rem] text-ink-3">
                <span>{KIND_LABELS[tx.kind]}</span>
                {tx.discount_amount > 0 ? <span className="text-accent">· скидка {formatByn(tx.discount_amount)}</span> : null}
                {tx.auto_saved_amount > 0 ? <span className="text-growth-ink">· в цель +{formatByn(tx.auto_saved_amount)}</span> : null}
                {tx.bonus_earned > 0 ? <span className="text-reserve-ink">· +{formatPoints(tx.bonus_earned)}</span> : null}
                {tx.withdrawn_amount > 0 ? <span className="text-deficit-ink">· из цели {formatByn(tx.withdrawn_amount)}</span> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function LiveProfileScreen({
  account,
  busy,
  onAction,
}: {
  account: AccountView
  busy: boolean
  onAction: LiveAction
}) {
  const { profile, employer } = account
  const [fullName, setFullName] = useState(profile.fullName)
  const [nickname, setNickname] = useState(profile.nickname)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void onAction('avatar', 'POST', { dataUrl: reader.result })
      }
    }
    reader.readAsDataURL(file)
  }

  const togglePermission = (key: keyof Permissions) => {
    void onAction('profile', 'PATCH', {
      permissions: { [key]: !profile.permissions[key] },
    })
  }

  return (
    <div className="space-y-3.5 p-3.5 text-ink">
      {/* Аватар + ФИО + ник */}
      <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-line">
        <div className="flex items-center gap-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-accent-soft ring-2 ring-line">
            {profile.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element -- загруженный аватар пользователя */
              <img src={profile.avatarUrl} alt={profile.nickname} className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center text-[1.125rem] font-bold text-accent">
                {(profile.nickname || 'M').slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.9375rem] font-bold text-ink">{profile.fullName || 'Без имени'}</p>
            <p className="truncate text-[0.75rem] text-ink-3">@{profile.nickname}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-[0.6875rem] font-semibold text-ink ring-1 ring-line hover:bg-paper-deep"
            >
              <Camera size={11} aria-hidden="true" />
              Загрузить фото
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-2 border-t border-line pt-3">
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="ФИО"
            aria-label="ФИО"
            className="w-full rounded-xl bg-paper px-2.5 py-1.5 text-[0.75rem] text-ink ring-1 ring-line"
          />
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Никнейм"
            aria-label="Никнейм"
            className="w-full rounded-xl bg-paper px-2.5 py-1.5 text-[0.75rem] text-ink ring-1 ring-line"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void onAction('profile', 'PATCH', {
                ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
                ...(nickname.trim() ? { nickname: nickname.trim() } : {}),
              })
            }
            className="inline-flex min-h-8 w-full items-center justify-center rounded-full bg-accent px-3 text-[0.75rem] font-bold text-obsidian hover:bg-accent-vivid disabled:opacity-50"
          >
            Сохранить профиль
          </button>
        </div>
      </div>

      {/* Разрешения и согласие на счёт */}
      <div className="space-y-2 rounded-2xl bg-surface p-3.5 ring-1 ring-line">
        <p className="text-[0.75rem] font-bold text-ink">Разрешения и банк</p>
        {(
          [
            ['hideBalance', 'Скрывать личный баланс в группах'],
            ['autoSave', 'Автонакопление с покупок по карте'],
            ['gapAlerts', 'Предупреждать о кассовом разрыве'],
          ] as [keyof Permissions, string][]
        ).map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center justify-between gap-2 py-1 text-[0.75rem]">
            <span className="text-ink-2">{label}</span>
            <input
              type="checkbox"
              checked={profile.permissions[key]}
              disabled={busy}
              onChange={() => togglePermission(key)}
              className="size-4 accent-accent"
            />
          </label>
        ))}

        <div className="border-t border-line pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onAction('consent', 'POST', { granted: !profile.bankConsentAt })}
            className={cn(
              'inline-flex min-h-8 w-full items-center justify-center rounded-full px-3 text-[0.75rem] font-semibold',
              profile.bankConsentAt ? 'bg-growth-soft text-growth-ink' : 'bg-accent text-obsidian',
            )}
          >
            {profile.bankConsentAt ? 'Согласие на счёт активно (отозвать)' : 'Подтвердить открытие счёта'}
          </button>
        </div>
      </div>

      {/* Работодатель-участник */}
      <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-bold text-ink">
            <Briefcase size={14} className="text-accent" aria-hidden="true" />
            Работодатель-участник
          </span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[0.625rem] font-bold uppercase',
              employer ? 'bg-growth-soft text-growth-ink' : 'bg-paper-deep text-ink-3',
            )}
          >
            {employer ? 'Активен' : 'Не указан'}
          </span>
        </div>
        <p className="mt-1.5 text-[0.72rem] leading-snug text-ink-2">
          {EMPLOYER_CONFIG.name} (ЮЛ в банке-партнёре): при трудоустройстве MyCap Card переходит в режим MyCap Salary (ЗП 0% + бонусы и реф-код).
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => void onAction('employment', 'POST', { employed: !employer })}
          className={cn(
            'mt-2.5 inline-flex min-h-8 w-full items-center justify-center rounded-full px-3 text-[0.75rem] font-bold transition-colors',
            employer ? 'bg-paper-deep text-ink' : 'bg-accent text-obsidian hover:bg-accent-strong',
          )}
        >
          {employer ? 'Снять статус сотрудника' : 'Устроен у работодателя-участника'}
        </button>
      </div>
    </div>
  )
}

export { Wallet, Sparkles }
