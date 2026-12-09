'use client'

import type { CSSProperties } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react'
import { APP_DEMO, appWallet, type AppDemoAction, type AppDemoState } from '@/data/app-demo'
import { cn } from '@/components/ui/cn'
import { formatMoney, formatNumber } from '@/components/ui/format'

interface WalletScreenProps {
  state: AppDemoState
  dispatch: (action: AppDemoAction) => void
}

const TICKS = [0, 10, 20, 30, 40, 50]

export function WalletScreen({ state, dispatch }: WalletScreenProps) {
  const w = appWallet(state)
  const b = APP_DEMO.budget
  const fill = `${(w.contribution / b.maxContribution) * 100}%`
  const canConfirm = w.pending > 0
  const hasDeficit = state.urgent && w.deficit > 0

  return (
    <div className="space-y-3">
      {/* Шапка баланса */}
      <section className="rounded-[1.25rem] bg-paper p-3.5 ring-1 ring-line">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[0.75rem] font-medium text-ink-3">
              Бюджет на {b.horizonDays} учебных дней
            </p>
            <p className="num mt-0.5 text-[1.75rem] font-bold leading-none tracking-[-0.03em] text-ink">
              {formatMoney(b.totalBudget)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-ink-3 ring-1 ring-line">
            Учебный пример
          </span>
        </div>

        {/* 3 показателя: Взнос / Резерв / Обязательные */}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3">
          <div className="min-w-0 rounded-[0.75rem] bg-accent-soft px-2.5 py-2">
            <dt className="truncate text-[0.6875rem] font-medium text-accent">На цель</dt>
            <dd className="num mt-0.5 text-[1rem] font-bold leading-tight text-ink">
              {w.contribution}
              <span className="ml-0.5 text-[0.6875rem] font-semibold text-ink-3">BYN</span>
            </dd>
          </div>
          <div className="min-w-0 rounded-[0.75rem] bg-reserve-soft px-2.5 py-2">
            <dt className="truncate text-[0.6875rem] font-medium text-reserve-ink">Резерв</dt>
            <dd className="num mt-0.5 text-[1rem] font-bold leading-tight text-reserve-ink">
              {w.reserve}
              <span className="ml-0.5 text-[0.6875rem] font-semibold text-reserve-ink/80">BYN</span>
            </dd>
          </div>
          <div className="min-w-0 rounded-[0.75rem] bg-surface px-2.5 py-2 ring-1 ring-line">
            <dt className="truncate text-[0.6875rem] font-medium text-ink-3">Обязат.</dt>
            <dd className="num mt-0.5 text-[1rem] font-bold leading-tight text-ink">
              {b.mandatoryTotal}
              <span className="ml-0.5 text-[0.6875rem] font-semibold text-ink-3">BYN</span>
            </dd>
          </div>
        </dl>

        <p className="mt-2.5 text-[0.75rem] leading-snug text-ink-3">
          Обязательные: метро <span className="num">{formatNumber(b.metro, 2)}</span> + продукты{' '}
          <span className="num">{formatNumber(b.groceries, 2)}</span> + запас{' '}
          <span className="num">{formatNumber(b.priceGap, 2)}</span> BYN.
        </p>
      </section>

      {/* 100 клеток бюджета */}
      <section className="rounded-[1.25rem] bg-surface p-3.5 ring-1 ring-line">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="text-[0.8125rem] font-semibold text-ink">100 клеток кошелька</h2>
          <span className="text-[0.75rem] text-ink-3">1 клетка = 1 BYN</span>
        </div>

        <div
          role="img"
          aria-label={`Распределение 100 BYN: обязательные ${b.mandatoryTotal}, взнос ${w.contribution}, резерв ${w.reserve}${hasDeficit ? `, дефицит ${w.deficit}` : ''}`}
          className="mx-auto grid max-w-[260px] grid-cols-10 gap-1"
        >
          {w.cells.map((kind, i) => (
            <span
              key={i}
              className="mc-cell"
              data-kind={kind}
              style={{ '--cell-delay': `${(i % 25) * 4}ms` } as CSSProperties}
            />
          ))}
        </div>

        {hasDeficit ? (
          <div className="mt-2.5 rounded-[0.75rem] bg-deficit-soft p-2.5">
            <p className="mb-1.5 text-[0.75rem] font-semibold text-deficit-ink">
              Нехватка при срочной трате: <span className="num">{formatMoney(w.deficit)}</span>
            </p>
            <div aria-hidden="true" className="mx-auto grid max-w-[260px] grid-cols-10 gap-1">
              {Array.from({ length: w.deficit }, (_, i) => (
                <span key={i} className="mc-cell" data-kind="deficit" />
              ))}
            </div>
          </div>
        ) : null}

        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-[0.75rem] text-ink-2">
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="mc-cell size-2.5" data-kind="fixed" />
            обязательные
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="mc-cell size-2.5" data-kind="trip" />
            взнос
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="mc-cell size-2.5" data-kind="reserve" />
            резерв
          </li>
          {state.urgent ? (
            <li className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="mc-cell size-2.5" data-kind="spent" />
              срочная трата
            </li>
          ) : null}
        </ul>
      </section>

      {/* Ползунок взноса */}
      <section className="rounded-[1.25rem] bg-surface p-3.5 ring-1 ring-line">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="app-contribution-range" className="text-[0.875rem] font-semibold text-ink">
            План взноса на цель
          </label>
          <output htmlFor="app-contribution-range" className="num text-[1.0625rem] font-bold text-accent">
            {formatMoney(w.contribution)}
          </output>
        </div>

        <input
          id="app-contribution-range"
          type="range"
          min={b.minContribution}
          max={b.maxContribution}
          step={1}
          value={w.contribution}
          onChange={(e) => dispatch({ type: 'setContribution', amount: Number(e.target.value) })}
          aria-valuetext={`Взнос ${w.contribution} BYN, резерв ${w.reserve} BYN`}
          className="mc-range mt-1"
          style={{ '--fill': fill } as CSSProperties}
        />

        <div aria-hidden="true" className="num -mt-1.5 flex justify-between px-1 text-[0.6875rem] text-ink-3">
          {TICKS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        {/* Быстрые кнопки выбора */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { amount: b.safeContribution, label: `Безопасный · ${b.safeContribution}` },
            { amount: b.defaultContribution, label: `Как в примере · ${b.defaultContribution}` },
            { amount: 0, label: 'Пауза · 0' },
          ].map((preset) => {
            const disabled = preset.amount < w.paid
            const active = w.contribution === preset.amount
            return (
              <button
                key={preset.amount}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                onClick={() => dispatch({ type: 'setContribution', amount: preset.amount })}
                className={cn(
                  'min-h-9 rounded-full px-3 text-[0.75rem] font-semibold transition-colors',
                  active
                    ? 'bg-accent text-obsidian font-bold'
                    : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                  disabled && 'cursor-not-allowed opacity-45',
                )}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        {w.paid > 0 ? (
          <p className="mt-2.5 text-[0.75rem] text-ink-3">
            Уже переведено: <strong className="num text-ink">{formatMoney(w.paid)}</strong>. Можно увеличить план до{' '}
            <span className="num">{formatMoney(b.maxContribution)}</span> или сбросить демо.
          </p>
        ) : null}
      </section>

      {/* Срочная трата 30 BYN */}
      <section className="rounded-[1.25rem] bg-paper p-3.5 ring-1 ring-line">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span id="app-urgent-label" className="block text-[0.875rem] font-semibold text-ink">
              Срочная трата {formatMoney(b.urgentExpense)}
            </span>
            <span className="block text-[0.75rem] text-ink-3">
              Проверка запаса до следующей выплаты
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.urgent}
            aria-labelledby="app-urgent-label"
            onClick={() => dispatch({ type: 'setUrgent', active: !state.urgent })}
            className={cn(
              'relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ease-out-soft',
              state.urgent ? 'bg-ink' : 'bg-line-strong',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-1 top-1 size-6 rounded-full bg-surface shadow-soft transition-transform duration-300 ease-spring',
                state.urgent && 'translate-x-6',
              )}
            />
          </button>
        </div>

        <div className="mt-3" aria-live="polite">
          {!state.urgent ? (
            <p className="text-[0.8125rem] leading-snug text-ink-2">
              Включите проверку, чтобы увидеть, покроет ли личный резерв ({formatMoney(w.reserve)}) внеплановый расход {formatMoney(b.urgentExpense)}.
            </p>
          ) : hasDeficit ? (
            <div className="rounded-[0.875rem] bg-deficit-soft p-3 text-deficit-ink">
              <p className="flex items-start gap-2 text-[0.8125rem] font-medium leading-snug">
                <AlertTriangle aria-hidden="true" size={16} strokeWidth={1.85} className="mt-0.5 shrink-0" />
                <span>
                  Резерва не хватает: дефицит <strong className="num">{formatMoney(w.deficit)}</strong>. Снизьте взнос до{' '}
                  <strong className="num">{formatMoney(w.maxSafeContribution)}</strong>, чтобы не занимать из цели.
                </span>
              </p>
              {w.paid <= w.maxSafeContribution ? (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'setContribution', amount: w.maxSafeContribution })}
                  className="mt-2.5 inline-flex min-h-9 items-center rounded-full bg-surface px-3.5 text-[0.75rem] font-semibold text-deficit-ink ring-1 ring-deficit/25 transition-colors hover:bg-surface-soft"
                >
                  Снизить взнос до {formatMoney(w.maxSafeContribution)}
                </button>
              ) : null}
            </div>
          ) : (
            <p className="flex items-start gap-2 rounded-[0.875rem] bg-growth-soft p-3 text-[0.8125rem] font-medium leading-snug text-growth-ink">
              <ShieldCheck aria-hidden="true" size={16} strokeWidth={1.85} className="mt-0.5 shrink-0" />
              <span>
                Резерв покрывает трату {formatMoney(w.spent)}. После неё останется{' '}
                <strong className="num">{formatMoney(w.reserveAfter)}</strong>, взнос не затронут.
              </span>
            </p>
          )}
        </div>
      </section>

      {/* Подтверждение учебного перевода */}
      <section className="space-y-2.5 pt-1">
        <button
          type="button"
          disabled={!canConfirm}
          onClick={() => dispatch({ type: 'confirmTransfer' })}
          className={cn(
            'flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-[0.9375rem] font-semibold transition-colors',
            canConfirm
              ? 'bg-accent text-obsidian hover:bg-accent-strong active:scale-[0.99]'
              : 'cursor-not-allowed bg-paper-deep text-ink-3',
          )}
        >
          <span>
            {canConfirm
              ? `Подтвердить учебный перевод · ${formatMoney(w.pending)}`
              : hasDeficit
                ? 'Сначала закройте дефицит резерва'
                : w.paid > 0
                  ? 'Запланированный взнос уже переведён'
                  : 'Выберите сумму взноса > 0 BYN'}
          </span>
        </button>

        {state.journal.length > 0 ? (
          <div className="flex items-center justify-between gap-2 rounded-[1rem] bg-growth-soft px-3.5 py-2.5 text-growth-ink">
            <span className="flex min-w-0 items-center gap-2 text-[0.8125rem] font-medium">
              <CheckCircle2 aria-hidden="true" size={16} strokeWidth={1.85} className="shrink-0" />
              <span className="truncate">
                Переведено: <strong className="num">{formatMoney(w.paid)}</strong> ({state.journal.length} оп.)
              </span>
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'navigate', screen: 'journal' })}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[0.75rem] font-semibold text-growth-ink ring-1 ring-growth/20 hover:bg-surface-soft"
            >
              Квитанция
              <ArrowRight aria-hidden="true" size={13} strokeWidth={2} />
            </button>
          </div>
        ) : (
          <p className="text-center text-[0.75rem] leading-snug text-ink-3">
            MyCap рассчитывает сумму, а банк-партнёр исполняет поручение на ваш личный счёт.
          </p>
        )}
      </section>
    </div>
  )
}
