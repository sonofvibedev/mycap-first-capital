'use client'

import { useMemo, type CSSProperties } from 'react'
import { AlertTriangle, ArrowDownRight, CheckCircle2, ShieldCheck } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { cn } from '@/components/ui/cn'
import { formatMoney } from '@/components/ui/format'
import { W, computeWallet, type WalletSegment, type WalletState } from './model'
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

const SEGMENT_META: Record<
  WalletSegment['kind'],
  { label: string; short: string; barClass: string; badgeClass: string; textClass: string }
> = {
  fixed: {
    label: 'Обязательные расходы',
    short: 'Обязательные',
    barClass: 'bg-hatch border-r border-surface/70',
    badgeClass: 'bg-hatch ring-1 ring-line',
    textClass: 'text-ink-2',
  },
  trip: {
    label: 'Взнос на поездку',
    short: 'Поездка',
    barClass: 'bg-accent text-obsidian',
    badgeClass: 'bg-accent',
    textClass: 'text-accent',
  },
  reserve: {
    label: 'Свободный резерв',
    short: 'Резерв',
    barClass: 'bg-reserve text-obsidian font-bold',
    badgeClass: 'bg-reserve',
    textClass: 'text-reserve-ink',
  },
  spent: {
    label: 'Покрыло срочную трату',
    short: 'На трату',
    barClass: 'bg-paper-deep text-ink-3 border-l border-dashed border-line-strong',
    badgeClass: 'bg-paper-deep ring-1 ring-line-strong',
    textClass: 'text-ink-3',
  },
}

/** Интерактивный кошелёк: каскад бюджета, ползунок взноса, проверка срочной траты, живая квитанция. */
export function WalletSimulator({ contribution, onContribution, urgentOn, onUrgent }: WalletSimulatorProps) {
  const s = useMemo(() => computeWallet(contribution, urgentOn), [contribution, urgentOn])
  const fill = `${(s.contribution / W.maxContribution) * 100}%`

  const presets = [
    { value: W.defaultContribution, label: `Как в примере · взнос ${W.defaultContribution}` },
    { value: W.safeContribution, label: `Безопасный резерв · взнос ${W.safeContribution}` },
  ]

  const cascadeSteps = [
    {
      id: 'income',
      label: 'Доступно до выплаты',
      value: `${s.income} BYN`,
      share: 100,
      tone: 'neutral' as const,
      detail: 'Весь личный остаток на 5 учебных дней',
    },
    {
      id: 'mandatory',
      label: 'Обязательные платежи',
      value: `−${s.mandatory} BYN`,
      share: (s.mandatory / s.income) * 100,
      tone: 'fixed' as const,
      detail: 'Метро 11,40 · продукты 38,03 · запас 0,57',
    },
    {
      id: 'trip',
      label: 'Взнос на поездку',
      value: `−${s.contribution} BYN`,
      share: (s.contribution / s.income) * 100,
      tone: 'trip' as const,
      detail: `${Math.round((s.contribution / s.income) * 100)}% бюджета уходит в цель`,
    },
    {
      id: 'reserve',
      label: 'Личный резерв до траты',
      value: `${s.reserve} BYN`,
      share: (s.reserve / s.income) * 100,
      tone: 'reserve' as const,
      detail: 'Подушка безопасности на непредвиденные расходы',
    },
  ]

  return (
    <section id="wallet" aria-labelledby="wallet-title" className="shell section-y">
      <SectionHeader
        id="wallet-title"
        index="02"
        chapter="Симулятор кошелька"
        title="Сдвиньте взнос — и посмотрите, что останется на завтра"
        lead="Половина бюджета закрыта обязательными расходами. Остаток вы делите между целью и личным резервом — каскад сразу показывает запас прочности или кассовый разрыв."
        status="Учебный пример"
        source="сцены 05–06"
      />

      <div className="mt-14 rounded-[2rem] bg-surface p-4 shadow-float ring-1 ring-line sm:p-6 lg:mt-20 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* ---------- Кошелёк: каскад бюджета ---------- */}
          <div className="min-w-0 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 border-b border-line pb-6 sm:grid-cols-3">
              <Readout label="На поездку" value={s.contribution} swatch="bg-accent" emphasis />
              <Readout label="Личный резерв" value={s.reserve} swatch="bg-reserve" emphasis />
              <Readout label="Обязательные" value={W.mandatoryTotal} swatch="bg-hatch" />
            </div>

            {/* Сегментированная полоса распределения 100 BYN */}
            <div className="mt-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="eyebrow text-ink-3">Структура бюджета · {s.income} BYN</p>
                <p className="num text-[0.8125rem] font-semibold text-ink-2">
                  {urgentOn ? `После срочной траты ${W.urgentExpense} BYN` : 'До непредвиденных трат'}
                </p>
              </div>

              <div
                role="img"
                aria-label={`Распределение ${s.income} BYN: обязательные ${s.mandatory} BYN, поездка ${s.contribution} BYN, резерв после траты ${s.reserveAfterShock} BYN${urgentOn && s.deficit > 0 ? `, дефицит ${s.deficit} BYN` : ''}`}
                className="mt-3 flex h-12 w-full overflow-hidden rounded-[0.875rem] bg-paper-deep ring-1 ring-line"
              >
                {s.segments.map((seg) => {
                  if (seg.amount <= 0) return null
                  const meta = SEGMENT_META[seg.kind]
                  return (
                    <div
                      key={seg.kind}
                      style={{ width: `${seg.percent}%` }}
                      className={cn(
                        'flex items-center justify-center overflow-hidden px-1.5 transition-[width] duration-500 ease-out-soft',
                        meta.barClass,
                      )}
                      title={`${meta.label}: ${seg.amount} BYN (${Math.round(seg.percent)}%)`}
                    >
                      {seg.percent >= 12 ? (
                        <span className="num truncate text-[0.75rem] font-bold">
                          {seg.amount}
                          <span className="ml-0.5 hidden text-[0.6875rem] font-medium opacity-80 sm:inline">BYN</span>
                        </span>
                      ) : null}
                    </div>
                  )
                })}
              </div>

              {/* Легенда сегментов с точными суммами и долями */}
              <ul className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {s.segments.map((seg) => {
                  if (seg.kind === 'spent' && !urgentOn) return null
                  const meta = SEGMENT_META[seg.kind]
                  return (
                    <li key={seg.kind} className="rounded-xl bg-paper px-3 py-2 ring-1 ring-line">
                      <div className="flex items-center gap-1.5 text-[0.75rem] text-ink-3">
                        <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-[3px]', meta.badgeClass)} />
                        <span className="truncate">{meta.short}</span>
                      </div>
                      <p className={cn('num mt-1 text-[0.9375rem] font-bold', meta.textClass)}>
                        {seg.amount} BYN{' '}
                        <span className="text-[0.75rem] font-medium text-ink-3">({Math.round(seg.percent)}%)</span>
                      </p>
                    </li>
                  )
                })}
              </ul>

              {/* Пошаговый каскад списания */}
              <div className="mt-6 rounded-[1.25rem] bg-paper p-4 ring-1 ring-line sm:p-5">
                <p className="eyebrow text-ink-3">Каскад расчёта</p>
                <ol className="mt-3.5 space-y-2.5">
                  {cascadeSteps.map((step) => (
                    <li key={step.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-[0.875rem]">
                      <div className="min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold text-ink">{step.label}</span>
                          <span className="hidden text-[0.75rem] text-ink-3 sm:inline">{step.detail}</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-paper-deep">
                          <div
                            style={{ width: `${step.share}%` }}
                            className={cn(
                              'h-full rounded-full transition-[width] duration-500 ease-out-soft',
                              step.tone === 'neutral' && 'bg-white/15',
                              step.tone === 'fixed' && 'bg-hatch',
                              step.tone === 'trip' && 'bg-accent',
                              step.tone === 'reserve' && 'bg-reserve',
                            )}
                          />
                        </div>
                      </div>
                      <span
                        className={cn(
                          'num min-w-[4.75rem] text-right font-bold',
                          step.tone === 'trip' ? 'text-accent' : step.tone === 'reserve' ? 'text-reserve-ink' : 'text-ink',
                        )}
                      >
                        {step.value}
                      </span>
                    </li>
                  ))}
                </ol>

                {/* Отдельный блок срочной траты и кассового разрыва (вне полосы дохода) */}
                {urgentOn ? (
                  <div
                    className={cn(
                      'mt-4 rounded-xl p-3.5 ring-1',
                      s.deficit > 0
                        ? 'bg-deficit-soft ring-deficit/30'
                        : 'bg-growth-soft ring-growth/25',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 text-[0.8125rem] font-bold',
                          s.deficit > 0 ? 'text-deficit-ink' : 'text-growth-ink',
                        )}
                      >
                        <ArrowDownRight size={15} strokeWidth={2} aria-hidden="true" />
                        Срочная трата −{W.urgentExpense} BYN
                      </span>
                      <span
                        className={cn(
                          'num rounded-full px-2.5 py-0.5 text-[0.8125rem] font-bold',
                          s.deficit > 0 ? 'bg-deficit text-obsidian' : 'bg-growth text-obsidian',
                        )}
                      >
                        {s.deficit > 0 ? `Дефицит −${s.deficit} BYN` : `Остаток резерва ${s.reserveAfterShock} BYN`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[0.8125rem] text-ink-2">
                      {s.deficit > 0
                        ? `Резерв ${s.reserve} BYN полностью исчерпан (0 BYN), не хватает ${s.deficit} BYN — придётся занять или трогать взнос.`
                        : `Трата полностью покрыта резервом (${s.spent} из ${s.reserve} BYN). Взнос на поездку ${s.contribution} BYN остаётся нетронутым.`}
                    </p>
                  </div>
                ) : null}
              </div>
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
