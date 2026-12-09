'use client'

import { Check, Gift, Tag, Wallet } from 'lucide-react'
import { APP_DEMO, APP_PARTNERS, appBonus, type AppDemoAction, type AppDemoState } from '@/data/app-demo'
import { cn } from '@/components/ui/cn'
import { formatMoney, formatPercent } from '@/components/ui/format'

interface BonusesScreenProps {
  state: AppDemoState
  dispatch: (action: AppDemoAction) => void
}

export function BonusesScreen({ state, dispatch }: BonusesScreenProps) {
  const b = appBonus(state)

  return (
    <div className="space-y-4">
      {/* Выбор приветственного бонуса */}
      <section className="rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="eyebrow text-[0.6875rem] text-accent">Приветственное поощрение</p>
            <h2 className="mt-1 text-[1rem] font-bold leading-snug text-ink">
              Выберите один вариант после открытия счёта
            </h2>
          </div>
          <Gift aria-hidden="true" size={18} strokeWidth={1.75} className="shrink-0 text-accent" />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            aria-pressed={state.bonus === 'discount'}
            onClick={() => dispatch({ type: 'chooseBonus', bonus: 'discount' })}
            className={cn(
              'flex min-h-24 flex-col justify-between rounded-[1rem] p-3 text-left transition-all',
              state.bonus === 'discount'
                ? 'bg-accent text-obsidian shadow-soft'
                : 'bg-surface text-ink ring-1 ring-line hover:ring-line-strong',
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <Tag aria-hidden="true" size={15} strokeWidth={1.85} />
              {state.bonus === 'discount' ? <Check aria-hidden="true" size={15} strokeWidth={2.2} /> : null}
            </div>
            <div className="mt-2">
              <p className="num text-[1.125rem] font-bold leading-tight">{formatMoney(APP_DEMO.discount)}</p>
              <p className={cn('mt-0.5 text-[0.75rem] leading-tight', state.bonus === 'discount' ? 'text-white/85' : 'text-ink-2')}>
                Скидка у партнёров
              </p>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={state.bonus === 'cash'}
            onClick={() => dispatch({ type: 'chooseBonus', bonus: 'cash' })}
            className={cn(
              'flex min-h-24 flex-col justify-between rounded-[1rem] p-3 text-left transition-all',
              state.bonus === 'cash'
                ? 'bg-reserve text-obsidian font-bold shadow-soft'
                : 'bg-surface text-ink ring-1 ring-line hover:ring-line-strong',
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <Wallet aria-hidden="true" size={15} strokeWidth={1.85} />
              {state.bonus === 'cash' ? <Check aria-hidden="true" size={15} strokeWidth={2.2} /> : null}
            </div>
            <div className="mt-2">
              <p className="num text-[1.125rem] font-bold leading-tight">{formatMoney(APP_DEMO.cash)}</p>
              <p className={cn('mt-0.5 text-[0.75rem] leading-tight', state.bonus === 'cash' ? 'text-reserve-ink/85' : 'text-ink-2')}>
                Выплата на личный счёт
              </p>
            </div>
          </button>
        </div>

        {/* Живой итог выбора на примере билета 60 BYN */}
        <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
          <div className="min-w-0 rounded-[0.75rem] bg-surface p-2.5 ring-1 ring-line">
            <dt className="text-[0.6875rem] text-ink-3">Билет в поездку</dt>
            <dd className="num mt-0.5 flex items-baseline gap-1.5 text-[1rem] font-bold text-ink">
              <span>{formatMoney(b.ticket)}</span>
              {state.bonus === 'discount' ? (
                <span className="text-[0.75rem] font-normal text-ink-3 line-through">{APP_DEMO.ticket}</span>
              ) : null}
            </dd>
          </div>
          <div className="min-w-0 rounded-[0.75rem] bg-surface p-2.5 ring-1 ring-line">
            <dt className="text-[0.6875rem] text-ink-3">Пополнение резерва</dt>
            <dd
              className={cn(
                'num mt-0.5 text-[1rem] font-bold',
                b.payout > 0 ? 'text-growth-ink' : 'text-ink-3',
              )}
            >
              +{formatMoney(b.payout)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Каталог категорий ABC-анализа (Q21) */}
      <section className="rounded-[1.25rem] bg-surface p-4 ring-1 ring-line">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[0.875rem] font-semibold text-ink">Категории партнёров (группа A)</h3>
          <span className="text-[0.6875rem] font-medium text-ink-3">Опрос Q21</span>
        </div>
        <p className="mt-1 text-[0.75rem] leading-snug text-ink-2">
          Выберите категорию, чтобы примерить скидку {formatMoney(APP_DEMO.discount)}. Примерка не погашает бонус.
        </p>

        <div className="mt-3 divide-y divide-line border-y border-line">
          {APP_PARTNERS.map((cat) => {
            const selected = state.promo === cat.code
            return (
              <button
                key={cat.code}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  if (state.bonus !== 'discount') {
                    dispatch({ type: 'chooseBonus', bonus: 'discount' })
                  }
                  dispatch({ type: 'previewPromo', category: selected ? null : cat.code })
                }}
                className={cn(
                  'flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left transition-colors',
                  selected ? 'bg-accent-soft/70 px-2 -mx-2 rounded-[0.625rem]' : 'hover:bg-paper/70',
                )}
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-ink">
                    <span className="num rounded bg-paper-deep px-1.5 py-0.5 text-[0.6875rem] font-bold text-ink-2">
                      {cat.code}
                    </span>
                    <span className="truncate">{cat.label}</span>
                  </p>
                  <p className="mt-0.5 text-[0.6875rem] text-ink-3">
                    <span className="num">{cat.mentions}</span> упом. · доля{' '}
                    <span className="num">{formatPercent(cat.sharePercent, 1)}</span>
                  </p>
                </div>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold',
                    selected
                      ? 'bg-accent text-obsidian'
                      : 'bg-paper text-ink-2 ring-1 ring-line',
                  )}
                >
                  {selected ? 'Выбрано' : 'Примерить'}
                </span>
              </button>
            )
          })}
        </div>

        {/* Активный демо-промокод */}
        <div className="mt-3" aria-live="polite">
          {b.promo ? (
            <div className="rounded-[0.875rem] bg-growth-soft p-3 text-growth-ink">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[0.75rem] font-semibold">Промокод примерки</span>
                <code className="rounded-md bg-surface px-2 py-0.5 text-[0.8125rem] font-bold tracking-[0.08em] text-ink ring-1 ring-growth/20">
                  {b.promo.code}
                </code>
              </div>
              <p className="mt-1.5 text-[0.75rem] leading-snug">
                Категория «{b.promo.label}» · номинал <strong className="num">{formatMoney(b.promo.discount)}</strong>.
                В учебных материалах действующих кодов нет — примерка показывает механику без погашения.
              </p>
            </div>
          ) : state.bonus === 'cash' ? (
            <p className="rounded-[0.875rem] bg-reserve-soft p-3 text-[0.75rem] leading-snug text-reserve-ink">
              Выбрана денежная выплата <strong className="num">{formatMoney(APP_DEMO.cash)}</strong> на личный счёт.
              Чтобы примерить промокод партнёра, нажмите на любую категорию выше — выбор переключится на скидку {formatMoney(APP_DEMO.discount)}.
            </p>
          ) : (
            <p className="text-[0.75rem] text-ink-3">
              Нажмите на скидку {formatMoney(APP_DEMO.discount)} или категорию выше, чтобы примерить промокод.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
