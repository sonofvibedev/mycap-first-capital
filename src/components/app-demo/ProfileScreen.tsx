'use client'

import type { CSSProperties } from 'react'
import { BookOpen, CheckCircle2, FileCheck2, PauseCircle, PlayCircle, ShieldCheck } from 'lucide-react'
import { APP_DEMO, appWallet, previewPassport, type AppDemoAction, type AppDemoState } from '@/data/app-demo'
import { cn } from '@/components/ui/cn'
import { formatMoney } from '@/components/ui/format'

interface ProfileScreenProps {
  state: AppDemoState
  dispatch: (action: AppDemoAction) => void
}

const COURSE_ITEMS = [
  { key: 'reserve' as const, title: '1. Как работает личный резерв' },
  { key: 'contribution' as const, title: '2. Как выбрать посильный взнос' },
  { key: 'rewards' as const, title: '3. Скидка 20 BYN или выплата 16 BYN' },
] as const

export function ProfileScreen({ state, dispatch }: ProfileScreenProps) {
  const wallet = appWallet(state)
  const passport = previewPassport(state)
  const { enabled, paused, limit } = state.auto
  const fill = `${(limit / APP_DEMO.budget.maxContribution) * 100}%`

  return (
    <div className="space-y-4">
      {/* Добровольный автовзнос с лимитом и паузой */}
      <section className="rounded-[1.25rem] bg-surface p-4 ring-1 ring-line">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span id="auto-transfer-label" className="block text-[0.875rem] font-semibold text-ink">
              Добровольный автовзнос
            </span>
            <span className="block text-[0.75rem] text-ink-3">
              С жёстким лимитом и мгновенной паузой
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-labelledby="auto-transfer-label"
            onClick={() =>
              dispatch({
                type: 'setAuto',
                settings: {
                  enabled: !enabled,
                  paused: false,
                  limit: !enabled && limit === 0 ? 10 : limit,
                },
              })
            }
            className={cn(
              'relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ease-out-soft',
              enabled ? 'bg-accent' : 'bg-line-strong',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-1 top-1 size-6 rounded-full bg-surface shadow-soft transition-transform duration-300 ease-spring',
                enabled && 'translate-x-6',
              )}
            />
          </button>
        </div>

        {enabled ? (
          <div className="mt-3.5 space-y-3 border-t border-line pt-3">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="auto-limit-range" className="text-[0.8125rem] font-medium text-ink-2">
                Максимум за период
              </label>
              <output htmlFor="auto-limit-range" className="num text-[0.9375rem] font-bold text-accent">
                {formatMoney(limit)}
              </output>
            </div>
            <input
              id="auto-limit-range"
              type="range"
              min={0}
              max={APP_DEMO.budget.maxContribution}
              step={5}
              value={limit}
              onChange={(e) =>
                dispatch({
                  type: 'setAuto',
                  settings: { ...state.auto, limit: Number(e.target.value) },
                })
              }
              className="mc-range"
              style={{ '--fill': fill } as CSSProperties}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.75rem] text-ink-2">
                К автовзносу сейчас:{' '}
                <strong className="num text-ink">{formatMoney(wallet.autoAmount)}</strong>
              </p>
              <button
                type="button"
                aria-pressed={paused}
                onClick={() =>
                  dispatch({
                    type: 'setAuto',
                    settings: { ...state.auto, paused: !paused },
                  })
                }
                className={cn(
                  'inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[0.75rem] font-semibold transition-colors',
                  paused
                    ? 'bg-reserve-soft text-reserve-ink'
                    : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                )}
              >
                {paused ? (
                  <>
                    <PlayCircle aria-hidden="true" size={14} strokeWidth={1.85} />
                    Снять с паузы
                  </>
                ) : (
                  <>
                    <PauseCircle aria-hidden="true" size={14} strokeWidth={1.85} />
                    Поставить на паузу
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-2.5 text-[0.75rem] leading-snug text-ink-3">
            Сейчас каждый взнос подтверждается вручную. При включении автоперевод никогда не превысит лимит и не сработает при дефиците.
          </p>
        )}
      </section>

      {/* 3 коротких мини-курса */}
      <section className="rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-[0.875rem] font-semibold text-ink">
            <BookOpen aria-hidden="true" size={15} strokeWidth={1.85} className="text-accent" />
            Мини-курсы
          </h2>
          <span className="num rounded-full bg-surface px-2.5 py-0.5 text-[0.75rem] font-semibold text-ink-2 ring-1 ring-line">
            {state.completed.length} / {COURSE_ITEMS.length}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {COURSE_ITEMS.map(({ key, title }) => {
            const done = state.completed.includes(key)
            return (
              <button
                key={key}
                type="button"
                aria-pressed={done}
                onClick={() => dispatch({ type: 'finishCourse', course: key })}
                className={cn(
                  'w-full rounded-[0.875rem] p-3 text-left transition-colors',
                  done
                    ? 'bg-growth-soft ring-1 ring-growth/20'
                    : 'bg-surface ring-1 ring-line hover:ring-line-strong',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8125rem] font-semibold text-ink">{title}</span>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold',
                      done ? 'bg-surface text-growth-ink' : 'bg-paper text-ink-3',
                    )}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 aria-hidden="true" size={12} strokeWidth={2} />
                        Пройдено
                      </>
                    ) : (
                      'Отметить'
                    )}
                  </span>
                </div>
                <p className="mt-1.5 text-[0.75rem] leading-snug text-ink-2">{APP_DEMO.courses[key]}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Превью «Финансового паспорта» + ручное согласие */}
      <section className="rounded-[1.25rem] bg-surface p-4 ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-[0.875rem] font-semibold text-ink">
            <FileCheck2 aria-hidden="true" size={15} strokeWidth={1.85} className="text-accent" />
            Финансовый паспорт
          </h2>
          <span className="text-[0.6875rem] font-medium text-ink-3">Добровольно</span>
        </div>

        <dl className="mt-3 divide-y divide-line border-y border-line text-[0.75rem]">
          <div className="flex items-center justify-between gap-2 py-2">
            <dt className="text-ink-3">Обязательные расходы</dt>
            <dd className="num font-semibold text-ink">{formatMoney(passport.obligations)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-2">
            <dt className="text-ink-3">Подтверждённые взносы</dt>
            <dd className="num font-semibold text-ink">{passport.savings.length} оп.</dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-2">
            <dt className="text-ink-3">Источник и частота дохода</dt>
            <dd className="text-right text-ink-3">Не передаются</dd>
          </div>
        </dl>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-[0.875rem] bg-paper p-3">
          <span id="passport-consent-label" className="text-[0.75rem] font-medium leading-snug text-ink">
            Согласен(на) разово передать превью паспорта банку-партнёру
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={state.passportConsent}
            aria-labelledby="passport-consent-label"
            onClick={() => dispatch({ type: 'setPassportConsent', consent: !state.passportConsent })}
            className={cn(
              'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ease-out-soft',
              state.passportConsent ? 'bg-growth' : 'bg-line-strong',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-0.5 top-0.5 size-6 rounded-full bg-surface shadow-soft transition-transform duration-300 ease-spring',
                state.passportConsent && 'translate-x-5',
              )}
            />
          </button>
        </div>

        <button
          type="button"
          disabled={!state.passportConsent}
          onClick={() => dispatch({ type: 'sharePassport' })}
          className={cn(
            'mt-3 flex min-h-11 w-full items-center justify-center rounded-full px-4 text-[0.8125rem] font-semibold transition-colors',
            state.passportConsent
              ? 'bg-accent text-obsidian font-bold hover:bg-accent-vivid'
              : 'cursor-not-allowed bg-paper-deep text-ink-3',
          )}
        >
          Передать превью банку (демо)
        </button>

        {state.sharedPassport ? (
          <p className="mt-2.5 flex items-start gap-2 rounded-[0.875rem] bg-growth-soft p-2.5 text-[0.75rem] leading-snug text-growth-ink">
            <ShieldCheck aria-hidden="true" size={15} strokeWidth={1.85} className="mt-0.5 shrink-0" />
            <span>
              Снимок паспорта отправлен в учебном режиме (взносов в снимке:{' '}
              <strong className="num">{state.sharedPassport.savings.length}</strong>). Для новой отправки потребуется повторное согласие.
            </span>
          </p>
        ) : null}

        <p className="mt-3 border-t border-line pt-2.5 text-[0.6875rem] leading-snug text-ink-3">
          Базовое ядро бесплатно. Подписка Pro ({formatMoney(APP_DEMO.pro.monthlyPrice)}/мес.) — {APP_DEMO.pro.status.toLowerCase()}.
        </p>
      </section>
    </div>
  )
}
