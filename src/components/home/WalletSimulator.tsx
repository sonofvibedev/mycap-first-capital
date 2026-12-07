'use client'

import { useMemo, type CSSProperties } from 'react'
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { cn } from '@/components/ui/cn'
import { formatMoney } from '@/components/ui/format'
import { W, buildCells, computeWallet, type WalletState } from './model'
import { WalletReceipt } from './WalletReceipt'

export interface WalletSimulatorProps {
  contribution: number
  onContribution: (v: number) => void
  urgentOn: boolean
  onUrgent: (v: boolean) => void
}

const TICKS = [0, 10, 20, 30, 40, 50]

function Readout({ label, value, swatch, emphasis }: { label: string; value: number; swatch: string; emphasis?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-3">
        <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-[3px]', swatch)} />
        {label}
      </p>
      <p className={cn('num mt-1.5 font-bold tracking-[-0.03em]', emphasis ? 'text-[1.35rem] leading-none sm:text-[2.25rem]' : 'text-[1.35rem] leading-none sm:text-[2rem]')}>
        {value}
        <span className="ml-1 text-[0.45em] font-semibold tracking-normal text-ink-3">BYN</span>
      </p>
    </div>
  )
}

function UrgentVerdict({ s, urgentOn }: { s: WalletState; urgentOn: boolean }) {
  if (!urgentOn) {
    return (
      <p className="text-[0.9375rem] text-ink-2">
        Включите проверку, чтобы увидеть, хватит ли резерва на срочную трату {formatMoney(s.urgent)}.
      </p>
    )
  }
  if (s.deficit > 0) {
    return (
      <p className="flex items-start gap-2.5 text-[0.9375rem] font-medium text-deficit-ink">
        <AlertTriangle aria-hidden="true" size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
        <span>
          Резерва не хватает: дефицит <span className="num font-bold">{formatMoney(s.deficit)}</span>. Чтобы покрыть
          трату, взнос должен быть не больше {formatMoney(s.maxSafeContribution)}.
        </span>
      </p>
    )
  }
  return (
    <p className="flex items-start gap-2.5 text-[0.9375rem] font-medium text-growth-ink">
      <ShieldCheck aria-hidden="true" size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
      <span>
        Резерв покрывает трату. После неё останется <span className="num font-bold">{formatMoney(s.reserveAfter)}</span>,
        взнос на поездку не трогаем.
      </span>
    </p>
  )
}

/** Интерактивный кошелёк: 100 клеток, ползунок взноса, проверка срочной траты, живая квитанция. */
export function WalletSimulator({ contribution, onContribution, urgentOn, onUrgent }: WalletSimulatorProps) {
  const s = useMemo(() => computeWallet(contribution), [contribution])
  const cells = useMemo(() => buildCells(s, urgentOn), [s, urgentOn])
  const fill = `${(s.contribution / W.maxContribution) * 100}%`

  const presets = [
    { value: W.defaultContribution, label: `Как в примере · взнос ${W.defaultContribution}` },
    { value: W.safeContribution, label: `Безопасный резерв · взнос ${W.safeContribution}` },
  ]

  return (
    <section id="wallet" aria-labelledby="wallet-title" className="shell section-y">
      <SectionHeader
        id="wallet-title"
        index="02"
        chapter="Симулятор кошелька"
        title="Сдвиньте взнос — и посмотрите, что останется на завтра"
        lead="Каждая клетка — 1 BYN. Половина закрыта обязательными расходами. Остальное вы делите между поездкой и личным резервом. Взнос выбирает и подтверждает сам человек."
        status="Учебный пример"
        source="сцены 05–06"
      />

      <div className="mt-14 rounded-[2rem] bg-surface p-4 shadow-float ring-1 ring-line sm:p-6 lg:mt-20 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* ---------- Кошелёк ---------- */}
          <div className="min-w-0 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 border-b sm:grid-cols-3 border-line pb-6">
              <Readout label="На поездку" value={s.contribution} swatch="bg-accent" emphasis />
              <Readout label="Личный резерв" value={s.reserve} swatch="bg-reserve" emphasis />
              <Readout label="Обязательные" value={W.mandatoryTotal} swatch="bg-hatch" />
            </div>

            <div className="mx-auto mt-8 max-w-[34rem]">
              <div aria-hidden="true" className="grid grid-cols-10 gap-1.5 sm:gap-2">
                {cells.map((kind, i) => (
                  <span
                    key={i}
                    className="mc-cell"
                    data-kind={kind}
                    style={{ '--cell-delay': `${(i % 50) * 7}ms` } as CSSProperties}
                  />
                ))}
              </div>

              {urgentOn && s.deficit > 0 ? (
                <div className="mt-5">
                  <p className="mb-2 text-[0.8125rem] font-semibold text-deficit-ink">
                    Не хватает <span className="num">{formatMoney(s.deficit)}</span>
                  </p>
                  <div aria-hidden="true" className="grid grid-cols-10 gap-1.5 sm:gap-2">
                    {Array.from({ length: s.deficit }, (_, i) => (
                      <span key={i} className="mc-cell" data-kind="deficit" style={{ '--cell-delay': `${200 + i * 20}ms` } as CSSProperties} />
                    ))}
                  </div>
                </div>
              ) : null}

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-ink-2">
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="mc-cell size-3" data-kind="fixed" /> обязательные · 1 клетка = 1 BYN
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="mc-cell size-3" data-kind="trip" /> на поездку
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true" className="mc-cell size-3" data-kind="reserve" /> личный резерв
                </li>
                {urgentOn ? (
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true" className="mc-cell size-3" data-kind="spent" /> ушло на срочную трату
                  </li>
                ) : null}
              </ul>
            </div>

            {/* ---------- Управление ---------- */}
            <div className="mt-10 border-t border-line pt-8">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="contribution" className="text-[0.9375rem] font-semibold">
                  Взнос на поездку
                </label>
                <output htmlFor="contribution" className="num text-[1.25rem] font-bold text-accent" aria-live="polite">
                  {formatMoney(s.contribution)}
                </output>
              </div>
              <input
                id="contribution"
                type="range"
                min={W.minContribution}
                max={W.maxContribution}
                step={1}
                value={s.contribution}
                onChange={(e) => onContribution(Number(e.target.value))}
                aria-valuetext={`Взнос ${s.contribution} BYN, резерв ${s.reserve} BYN`}
                className="mc-range mt-2"
                style={{ '--fill': fill } as CSSProperties}
              />
              <div aria-hidden="true" className="num -mt-1 flex justify-between px-1 text-[0.75rem] text-ink-3">
                {TICKS.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="Быстрое сравнение">
                {presets.map((p) => {
                  const active = s.contribution === p.value
                  return (
                    <button
                      key={p.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onContribution(p.value)}
                      className={cn(
                        'min-h-11 rounded-full px-4 text-[0.875rem] font-semibold transition-[background-color,box-shadow,color] duration-300 ease-out-soft',
                        active ? 'bg-ink text-white' : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                      )}
                    >
                      {active ? (
                        <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-reserve align-middle" />
                      ) : null}
                      {p.label}
                    </button>
                  )
                })}
              </div>

              <div className="mt-8 rounded-[1.25rem] bg-paper p-5">
                <div className="flex items-center justify-between gap-4">
                  <span id="urgent-label" className="text-[0.9375rem] font-semibold">
                    Если завтра срочная трата {formatMoney(W.urgentExpense)}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={urgentOn}
                    aria-labelledby="urgent-label"
                    onClick={() => onUrgent(!urgentOn)}
                    className={cn(
                      'relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ease-out-soft',
                      urgentOn ? 'bg-ink' : 'bg-line-strong',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-1 top-1 size-6 rounded-full bg-surface shadow-soft transition-transform duration-500 ease-spring',
                        urgentOn && 'translate-x-6',
                      )}
                    />
                  </button>
                </div>
                <div className="mt-3" aria-live="polite">
                  <UrgentVerdict s={s} urgentOn={urgentOn} />
                </div>
              </div>
            </div>
          </div>

          {/* ---------- Журнал / квитанция ---------- */}
          <div className="min-w-0 lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <WalletReceipt s={s} urgentOn={urgentOn} />
            </div>
          </div>
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 text-[0.8125rem] text-ink-3">
        <CheckCircle2 aria-hidden="true" size={15} strokeWidth={1.75} />
        Приложение показывает последствия обоих решений. Критерий качества расчёта — видно, откуда взялась доступная сумма и
        сколько останется до выплаты.
      </p>
    </section>
  )
}

export default WalletSimulator
