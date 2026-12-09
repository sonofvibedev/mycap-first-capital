'use client'

import { ArrowRight, Building2, CheckCircle2, FileText, Shield } from 'lucide-react'
import { APP_DEMO, appReceipt, type AppDemoAction, type AppDemoState } from '@/data/app-demo'
import { cn } from '@/components/ui/cn'
import { formatMoney, formatNumber } from '@/components/ui/format'

interface JournalScreenProps {
  state: AppDemoState
  dispatch: (action: AppDemoAction) => void
}

export function JournalScreen({ state, dispatch }: JournalScreenProps) {
  const receipt = appReceipt(state)

  return (
    <div className="space-y-4">
      {/* Список операций */}
      <section className="rounded-[1.25rem] bg-surface p-4 ring-1 ring-line">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[0.875rem] font-semibold text-ink">Операции журнала</h2>
          <span className="num rounded-full bg-paper px-2.5 py-0.5 text-[0.75rem] font-semibold text-ink-2">
            {state.journal.length}
          </span>
        </div>

        {state.journal.length === 0 ? (
          <div className="mt-3 rounded-[0.875rem] bg-paper p-3.5 text-center">
            <FileText aria-hidden="true" size={20} strokeWidth={1.6} className="mx-auto text-ink-3" />
            <p className="mt-2 text-[0.8125rem] font-semibold text-ink">
              Пока нет подтверждённых переводов
            </p>
            <p className="mt-1 text-[0.75rem] leading-snug text-ink-2">
              Подтвердите учебный взнос в «Кошельке», чтобы сформировать квитанцию и запись в журнале.
            </p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'navigate', screen: 'wallet' })}
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[0.8125rem] font-semibold text-obsidian hover:bg-accent-strong"
            >
              Перейти в Кошелёк
              <ArrowRight aria-hidden="true" size={14} strokeWidth={2} />
            </button>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {state.journal.map((entry) => {
              const active = state.receiptId === entry.id
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => dispatch({ type: 'openReceipt', id: entry.id })}
                    className={cn(
                      'flex min-h-13 w-full items-center justify-between gap-3 py-2.5 text-left transition-colors',
                      active ? 'bg-accent-soft/75 -mx-2 px-2 rounded-[0.625rem]' : 'hover:bg-paper/70',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[0.8125rem] font-semibold text-ink">{entry.title}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[0.6875rem] text-growth-ink">
                        <CheckCircle2 aria-hidden="true" size={12} strokeWidth={2} className="shrink-0" />
                        <span className="truncate">{entry.status}</span>
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="num text-[0.9375rem] font-bold text-ink">{formatMoney(entry.amount)}</p>
                      <p className="num text-[0.6875rem] text-ink-3">{entry.id}</p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Детальная квитанция */}
      {receipt ? (
        <section aria-label="Детальная квитанция операции" className="rounded-[1.25rem] bg-paper-deep p-3">
          <div className="receipt-edge bg-surface px-4 py-6 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow text-[0.625rem] text-ink-3">Квитанция · {receipt.id}</span>
              <span className="rounded-full bg-growth-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-growth-ink">
                {receipt.status}
              </span>
            </div>

            <p className="mt-2 text-[0.9375rem] font-semibold text-ink">{receipt.title}</p>
            <p className="num mt-2 text-[2rem] font-bold leading-none tracking-[-0.03em] text-ink">
              {formatNumber(receipt.amount, 2)}
              <span className="ml-1 text-[0.45em] font-semibold text-ink-3">BYN</span>
            </p>

            <dl className="mt-4 divide-y divide-dashed divide-line-strong border-y border-dashed border-line-strong text-[0.75rem]">
              <div className="flex items-start justify-between gap-2 py-2">
                <dt className="text-ink-3">Канал</dt>
                <dd className="text-right font-medium text-ink">{receipt.channel}</dd>
              </div>
              <div className="flex items-start justify-between gap-2 py-2">
                <dt className="text-ink-3">Контур</dt>
                <dd className="text-right font-medium text-ink">Личный счёт (18+)</dd>
              </div>
              <div className="flex items-start justify-between gap-2 py-2">
                <dt className="text-ink-3">Пояснение</dt>
                <dd className="max-w-[65%] text-right text-ink-2">{receipt.subtitle}</dd>
              </div>
            </dl>
          </div>
        </section>
      ) : null}

      {/* Разделение ответственности (MyCap vs банк-партнёр) */}
      <section className="rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
        <p className="eyebrow text-[0.6875rem] text-ink-3">Зоны ответственности</p>
        <div className="mt-3 space-y-2.5">
          <div className="flex items-start gap-2.5 rounded-[0.875rem] bg-surface p-3 ring-1 ring-line">
            <Shield aria-hidden="true" size={16} strokeWidth={1.85} className="mt-0.5 shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="text-[0.8125rem] font-bold text-ink">MyCap</p>
              <p className="mt-0.5 text-[0.75rem] leading-snug text-ink-2">{APP_DEMO.support.mycap}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-[0.875rem] bg-surface p-3 ring-1 ring-line">
            <Building2 aria-hidden="true" size={16} strokeWidth={1.85} className="mt-0.5 shrink-0 text-growth-ink" />
            <div className="min-w-0">
              <p className="text-[0.8125rem] font-bold text-ink">Банк-партнёр</p>
              <p className="mt-0.5 text-[0.75rem] leading-snug text-ink-2">{APP_DEMO.support.bank}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
