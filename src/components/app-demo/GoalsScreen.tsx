'use client'

import { Eye, EyeOff, Lock, Users } from 'lucide-react'
import { APP_DEMO, appGoal, type AppDemoAction, type AppDemoState } from '@/data/app-demo'
import { GROUP_GOAL_DEMO } from '@/data/product'
import { cn } from '@/components/ui/cn'
import { formatMoney } from '@/components/ui/format'

interface GoalsScreenProps {
  state: AppDemoState
  dispatch: (action: AppDemoAction) => void
}

export function GoalsScreen({ state, dispatch }: GoalsScreenProps) {
  const goal = appGoal(state)
  const isOwner = 'wallet' in goal
  const myPct = (goal.mine / goal.target) * 100
  const friendPct = (goal.friend / goal.target) * 100

  return (
    <div className="space-y-4">
      {/* Переключатель перспективы приватности */}
      <section className="rounded-[1.25rem] bg-paper p-3 ring-1 ring-line">
        <p className="px-1 text-[0.75rem] font-semibold text-ink-3">Граница приватности экрана</p>
        <div
          role="tablist"
          aria-label="Перспектива просмотра общей цели"
          className="mt-2 grid grid-cols-2 gap-1 rounded-full bg-paper-deep p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={state.perspective === 'owner'}
            onClick={() => dispatch({ type: 'setPerspective', view: 'owner' })}
            className={cn(
              'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-semibold transition-colors',
              state.perspective === 'owner'
                ? 'bg-accent text-obsidian font-bold shadow-soft'
                : 'text-ink-2 hover:text-ink',
            )}
          >
            <Eye size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>Что вижу я</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={state.perspective === 'friend'}
            onClick={() => dispatch({ type: 'setPerspective', view: 'friend' })}
            className={cn(
              'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-semibold transition-colors',
              state.perspective === 'friend'
                ? 'bg-reserve text-obsidian font-bold shadow-soft'
                : 'text-ink-2 hover:text-ink',
            )}
          >
            <Users size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>Что видит друг</span>
          </button>
        </div>
      </section>

      {/* Карточка общей цели */}
      <section className="rounded-[1.25rem] bg-ink p-4 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow text-[0.6875rem] text-on-dark-2">Общая цель</p>
            <h2 className="mt-1 text-[1.125rem] font-bold leading-snug text-white">{goal.title}</h2>
          </div>
          <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[0.75rem] font-semibold text-reserve ring-1 ring-white/15">
            <span className="num">{Math.round(goal.pct)}%</span>
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <p className="num text-[1.875rem] font-bold leading-none tracking-[-0.03em] text-white">
            {goal.total}
            <span className="ml-1.5 text-[0.5em] font-medium text-on-dark-2">
              из {formatMoney(goal.target)}
            </span>
          </p>
          <p className="text-[0.75rem] text-on-dark-2">
            Осталось <span className="num font-semibold text-reserve">{formatMoney(goal.left)}</span>
          </p>
        </div>

        {/* Общая шкала 120 BYN */}
        <div
          role="img"
          aria-label={`План цели: ${goal.total} из ${goal.target} BYN. Ваш план ${goal.mine} BYN, вклад друга ${goal.friend} BYN.`}
          className="mt-3.5 flex h-9 overflow-hidden rounded-[0.625rem] bg-white/10 p-1 ring-1 ring-white/15"
        >
          {myPct > 0 ? (
            <div
              className="flex items-center justify-center overflow-hidden rounded-l-[0.375rem] bg-accent px-1 text-[0.6875rem] font-semibold text-obsidian transition-[width] duration-300 ease-out-soft"
              style={{ width: `${myPct}%` }}
            >
              <span className="truncate num">Вы · {goal.mine}</span>
            </div>
          ) : null}
          <div
            className={cn(
              'flex items-center overflow-hidden bg-growth px-2 text-[0.75rem] font-semibold text-obsidian transition-[width] duration-300 ease-out-soft',
              myPct > 0 ? 'ml-0.5 rounded-r-[0.375rem]' : 'rounded-[0.375rem]',
            )}
            style={{ width: `${friendPct}%` }}
          >
            <span className="truncate num">Друг · {goal.friend}</span>
          </div>
        </div>

        <dl className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/12 pt-3 text-[0.75rem]">
          <div className="min-w-0">
            <dt className="text-on-dark-2">План группы</dt>
            <dd className="num mt-0.5 font-semibold text-white">
              {formatMoney(goal.mine)} + {formatMoney(goal.friend)}
            </dd>
          </div>
          <div className="min-w-0 text-right">
            <dt className="text-on-dark-2">Подтверждено в банке</dt>
            <dd className="num mt-0.5 font-semibold text-reserve">{formatMoney(goal.saved)}</dd>
          </div>
        </dl>
      </section>

      {/* В зависимости от перспективы: либо личный блок владельца, либо строго приватный экран друга */}
      {isOwner ? (
        <section className="rounded-[1.25rem] bg-surface p-4 ring-1 ring-line">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
            <p className="eyebrow text-[0.6875rem] text-accent">Личный контур</p>
            <span className="text-[0.75rem] text-ink-3">Видно только вам</span>
          </div>

          <dl className="mt-3 grid grid-cols-3 gap-2">
            <div className="min-w-0 rounded-[0.75rem] bg-paper p-2.5">
              <dt className="truncate text-[0.6875rem] text-ink-3">Обязат.</dt>
              <dd className="num mt-0.5 text-[0.9375rem] font-bold text-ink">
                {formatMoney(APP_DEMO.budget.mandatoryTotal)}
              </dd>
            </div>
            <div className="min-w-0 rounded-[0.75rem] bg-reserve-soft p-2.5">
              <dt className="truncate text-[0.6875rem] text-reserve-ink">Резерв</dt>
              <dd className="num mt-0.5 text-[0.9375rem] font-bold text-reserve-ink">
                {formatMoney(goal.wallet.reserve)}
              </dd>
            </div>
            <div className="min-w-0 rounded-[0.75rem] bg-paper p-2.5">
              <dt className="truncate text-[0.6875rem] text-ink-3">Дефицит</dt>
              <dd
                className={cn(
                  'num mt-0.5 text-[0.9375rem] font-bold',
                  goal.wallet.deficit > 0 ? 'text-deficit-ink' : 'text-growth-ink',
                )}
              >
                {formatMoney(goal.wallet.deficit)}
              </dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[0.75rem] text-ink-3">Шаг взноса:</span>
            {[APP_DEMO.budget.defaultContribution, APP_DEMO.budget.safeContribution, 0].map((val) => {
              const disabled = val < goal.wallet.paid
              const active = state.contribution === val
              return (
                <button
                  key={val}
                  type="button"
                  disabled={disabled}
                  onClick={() => dispatch({ type: 'setContribution', amount: val })}
                  className={cn(
                    'min-h-8 rounded-full px-2.5 text-[0.75rem] font-semibold transition-colors',
                    active ? 'bg-accent text-obsidian' : 'bg-paper text-ink ring-1 ring-line',
                    disabled && 'cursor-not-allowed opacity-45',
                  )}
                >
                  <span className="num">{val} BYN</span>
                </button>
              )
            })}
          </div>

          <p className="mt-3 border-t border-line pt-2.5 text-[0.75rem] leading-snug text-ink-2">
            {GROUP_GOAL_DEMO.custodyNote}
          </p>
        </section>
      ) : (
        <section className="rounded-[1.25rem] bg-surface p-4 ring-1 ring-line">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
            <p className="eyebrow text-[0.6875rem] text-growth-ink">Экран друга</p>
            <span className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-ink-3">
              <Lock size={13} strokeWidth={1.85} aria-hidden="true" />
              Приватный режим
            </span>
          </div>

          <div className="mt-3 rounded-[0.875rem] bg-paper p-3">
            <p className="flex items-center gap-2 text-[0.8125rem] font-semibold text-ink">
              <EyeOff size={15} strokeWidth={1.85} aria-hidden="true" className="shrink-0 text-ink-3" />
              Личный баланс и резерв скрыты
            </p>
            <p className="mt-1 text-[0.75rem] leading-snug text-ink-2">
              Участник группы видит только обновлённый общий прогресс цели ({goal.total} из {goal.target} BYN), без доступа к вашему счёту и причине изменения взноса.
            </p>
          </div>

          <div className="mt-3 space-y-2.5">
            <div>
              <p className="eyebrow text-[0.625rem] text-growth-ink">Видно участнику</p>
              <ul className="mt-1.5 space-y-1 text-[0.75rem] leading-snug text-ink-2">
                {GROUP_GOAL_DEMO.visibleToFriend.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-growth" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-line pt-2.5">
              <p className="eyebrow text-[0.625rem] text-ink-3">Скрыто настройками</p>
              <ul className="mt-1.5 space-y-1 text-[0.75rem] leading-snug text-ink-3">
                {GROUP_GOAL_DEMO.hiddenFromFriend.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Lock size={12} strokeWidth={1.85} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <p className="px-1 text-[0.75rem] leading-snug text-ink-3">
        {GROUP_GOAL_DEMO.surveyEvidence} (Опрос, n = {GROUP_GOAL_DEMO.surveySubsampleTotal}).
      </p>
    </div>
  )
}
