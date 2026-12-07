'use client'

import { useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Gift,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import {
  SIMULATOR_CONFIG,
  computeBalance,
  computeTeamBoard,
  type SimulatorBonusChoice,
  type SimulatorDecision,
} from '@/data/simulator'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { formatMoney, formatPercent } from '@/components/ui/format'
import { ControlComparison } from './ControlComparison'

type QuestStep = 1 | 2 | 3 | 4

const STEP_META: readonly { step: QuestStep; shortMobile: string; short: string; title: string }[] = [
  { step: 1, shortMobile: 'Взнос', short: 'Взнос', title: 'Раунд 1 · Взнос на поездку' },
  { step: 2, shortMobile: 'Трата', short: 'Срочная трата', title: 'Раунд 2 · Внезапная трата 30 BYN' },
  { step: 3, shortMobile: 'Бонус', short: 'Бонус', title: 'Раунд 3 · Выбор приветственного бонуса' },
  { step: 4, shortMobile: 'Итог', short: 'Итог', title: 'Итог поездки и сверка' },
]

const CONTRIBUTION_PRESETS = [
  { value: 0, note: 'Всё в резерв' },
  { value: 10, note: 'Осторожно' },
  { value: 20, note: 'Безопасный' },
  { value: 30, note: 'Как в примере' },
  { value: 40, note: 'Впритык' },
  { value: 50, note: 'Без резерва' },
] as const

const COMPANIONS: readonly SimulatorDecision[] = [
  { id: 'companion-1', name: 'Напарник 1', contribution: 30, expense: 0, refund: 0, bonus: 'discount' },
  { id: 'companion-2', name: 'Напарник 2', contribution: 30, expense: 0, refund: 0, bonus: 'discount' },
]

function buildWalletSegments(contribution: number, refund: number, step: QuestStep) {
  const free = SIMULATOR_CONFIG.freePool
  const netTrip = step >= 2 ? Math.max(0, contribution - refund) : contribution
  const initialReserve = free - contribution
  const reservePlusRefund = initialReserve + (step >= 2 ? refund : 0)
  return { netTrip, initialReserve, reservePlusRefund }
}

export function TripQuest() {
  const [step, setStep] = useState<QuestStep>(1)
  const [contribution, setContribution] = useState<number>(30)
  const [refund, setRefund] = useState<number>(10)
  const [bonus, setBonus] = useState<SimulatorBonusChoice>('cash')
  const cardTopRef = useRef<HTMLDivElement | null>(null)

  const reserveAfterRound1 = SIMULATOR_CONFIG.freePool - contribution
  const clampedRefund = Math.max(0, Math.min(contribution, refund))
  const deficitBeforeRefund = Math.max(0, SIMULATOR_CONFIG.urgentShock - reserveAfterRound1)

  const balanceBeforeBonus = useMemo(
    () =>
      SIMULATOR_CONFIG.freePool -
      contribution -
      SIMULATOR_CONFIG.urgentShock +
      clampedRefund,
    [contribution, clampedRefund],
  )

  const playerDecision: SimulatorDecision = useMemo(
    () => ({
      id: 'player-you',
      name: 'Вы (участник 1)',
      contribution,
      expense: SIMULATOR_CONFIG.urgentShock,
      refund: clampedRefund,
      bonus,
    }),
    [contribution, clampedRefund, bonus],
  )

  const playerBalance = useMemo(() => computeBalance(playerDecision), [playerDecision])

  const teamBoard = useMemo(
    () => computeTeamBoard([playerDecision, ...COMPANIONS], 'ВАША КОМАНДА'),
    [playerDecision],
  )

  // Предпросмотр обоих вариантов в Раунде 3
  const previewDiscountBoard = useMemo(
    () =>
      computeTeamBoard(
        [{ ...playerDecision, bonus: 'discount' }, ...COMPANIONS],
        'ПРЕДПРОСМОТР-СКИДКА',
      ),
    [playerDecision],
  )
  const previewCashBoard = useMemo(
    () =>
      computeTeamBoard(
        [{ ...playerDecision, bonus: 'cash' }, ...COMPANIONS],
        'ПРЕДПРОСМОТР-ВЫПЛАТА',
      ),
    [playerDecision],
  )

  const scrollToQuestTop = () => {
    if (cardTopRef.current) {
      cardTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const goToStep = (next: QuestStep) => {
    if (next === 2) {
      // Подставляем аккуратное стартовое значение возврата, не выходящее за границы взноса
      const minNeeded = Math.max(0, SIMULATOR_CONFIG.urgentShock - (SIMULATOR_CONFIG.freePool - contribution))
      setRefund((prev) => {
        if (prev > contribution) return Math.min(contribution, minNeeded)
        return prev
      })
    }
    setStep(next)
    scrollToQuestTop()
  }

  const handleContributionChange = (nextVal: number) => {
    const safeVal = Math.max(SIMULATOR_CONFIG.minContribution, Math.min(SIMULATOR_CONFIG.maxContribution, nextVal))
    setContribution(safeVal)
    setRefund((prev) => {
      const minNeeded = Math.max(0, SIMULATOR_CONFIG.urgentShock - (SIMULATOR_CONFIG.freePool - safeVal))
      return Math.min(safeVal, prev > safeVal ? minNeeded : prev)
    })
  }

  const handleReset = () => {
    setContribution(30)
    setRefund(10)
    setBonus('cash')
    setStep(1)
    scrollToQuestTop()
  }

  const handleLoadControl = () => {
    setContribution(30)
    setRefund(10)
    setBonus('cash')
    setStep(4)
    scrollToQuestTop()
  }

  const currentPersonalReserve =
    step === 1 ? reserveAfterRound1 : step === 2 ? balanceBeforeBonus : playerBalance

  const contribFill = `${(contribution / SIMULATOR_CONFIG.maxContribution) * 100}%`
  const refundFill = contribution > 0 ? `${(clampedRefund / contribution) * 100}%` : '0%'

  const refundQuickPresets = useMemo(() => {
    const raw = [0, deficitBeforeRefund, Math.min(10, contribution), contribution]
    const unique = Array.from(new Set(raw.filter((v) => v >= 0 && v <= contribution))).sort((a, b) => a - b)
    return unique
  }, [deficitBeforeRefund, contribution])

  const walletSeg = buildWalletSegments(contribution, clampedRefund, step)

  return (
    <div ref={cardTopRef} className="space-y-8">
      {/* ---------- Липкий прогресс-бар квеста (под один большой палец на 375px) ---------- */}
      <div className="sticky top-[5.25rem] z-20 rounded-[1.5rem] bg-surface/95 p-3 shadow-soft ring-1 ring-line backdrop-blur-xl sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Шаги квеста" className="grid min-w-0 basis-full grid-cols-4 lg:flex-1 gap-1.5 sm:gap-2">
            {STEP_META.map((item) => {
              const isCurrent = step === item.step
              const isPassed = step > item.step
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => goToStep(item.step)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'flex min-h-[48px] min-w-0 flex-col items-center justify-center rounded-xl px-1 py-1.5 text-left transition-colors duration-300 ease-out-soft sm:flex-row sm:gap-2 sm:px-2',
                    isCurrent
                      ? 'bg-ink text-white'
                      : isPassed
                        ? 'bg-paper text-ink hover:bg-paper-deep'
                        : 'bg-paper/60 text-ink-3 hover:bg-paper hover:text-ink',
                  )}
                >
                  <span
                    className={cn(
                      'num flex size-5 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold',
                      isCurrent
                        ? 'bg-reserve text-ink'
                        : isPassed
                          ? 'bg-growth text-white'
                          : 'bg-line text-ink-2',
                    )}
                  >
                    {isPassed ? <Check size={12} strokeWidth={2.5} aria-hidden="true" /> : item.step}
                  </span>
                  <span className="mt-0.5 text-[0.75rem] font-semibold leading-tight sm:mt-0 sm:text-[0.8125rem]">
                    <span className="sm:hidden">{item.shortMobile}</span>
                    <span className="hidden sm:inline">{item.short}</span>
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Живой индикатор личного остатка */}
          <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-paper px-3.5 py-2 sm:w-auto sm:justify-start">
            <span className="text-[0.75rem] font-medium text-ink-3">Ваш личный остаток</span>
            <output
              className={cn(
                'num text-[0.9375rem] font-bold',
                currentPersonalReserve < 0 ? 'text-deficit-ink' : 'text-ink',
              )}
              aria-live="polite"
            >
              {formatMoney(currentPersonalReserve)}
            </output>
          </div>
        </div>
      </div>

      {/* ---------- Основная интерактивная панель раунда ---------- */}
      <div className="rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-line sm:p-8 lg:p-10">
        {/* ================= РАУНД 1 ================= */}
        {step === 1 ? (
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="eyebrow text-accent">Раунд 1 из 3</span>
                <SourceTag status="Учебный пример" source="бюджет 100 BYN на 5 дней" />
              </div>

              <h2 className="type-h2 mt-3">Сколько отложишь на поездку из свободных 50&nbsp;BYN?</h2>
              <p className="type-body mt-4 max-w-[54ch] text-ink-2">
                Обязательные 50&nbsp;BYN уже защищены (метро 11,40&nbsp;BYN, продукты 38,03&nbsp;BYN и 0,57&nbsp;BYN
                запаса на разницу цены). Двое напарников по поездке откладывают по 30&nbsp;BYN. Выбери свой взнос —
                остальное останется в личном резерве на непредвиденное.
              </p>

              {/* Крупные тап-пресеты под большой палец */}
              <div className="mt-7">
                <p className="text-[0.875rem] font-semibold text-ink">Быстрый выбор взноса</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="Пресеты взноса">
                  {CONTRIBUTION_PRESETS.map((preset) => {
                    const active = contribution === preset.value
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleContributionChange(preset.value)}
                        className={cn(
                          'flex min-h-[56px] min-w-0 flex-col [overflow-wrap:anywhere] items-center justify-center rounded-2xl px-2 py-2 text-center transition-[background-color,box-shadow,transform] duration-300 ease-out-soft active:scale-[0.97]',
                          active
                            ? 'bg-ink text-white shadow-soft'
                            : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                        )}
                      >
                        <span className="num text-[1.125rem] font-bold leading-none">{preset.value}</span>
                        <span
                          className={cn(
                            'mt-1 text-[0.6875rem] font-medium leading-tight',
                            active ? 'text-reserve' : 'text-ink-3',
                          )}
                        >
                          {preset.note}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Ползунок */}
              <div className="mt-7 border-t border-line pt-6">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="quest-contribution" className="text-[0.9375rem] font-semibold text-ink">
                    Точный взнос на поездку
                  </label>
                  <output
                    htmlFor="quest-contribution"
                    className="num text-[1.5rem] font-bold text-accent"
                    aria-live="polite"
                  >
                    {formatMoney(contribution)}
                  </output>
                </div>
                <input
                  id="quest-contribution"
                  type="range"
                  min={SIMULATOR_CONFIG.minContribution}
                  max={SIMULATOR_CONFIG.maxContribution}
                  step={1}
                  value={contribution}
                  onChange={(e) => handleContributionChange(Number(e.target.value))}
                  aria-valuetext={`Взнос ${contribution} BYN, личный резерв ${reserveAfterRound1} BYN`}
                  className="mc-range mt-2"
                  style={{ '--fill': contribFill } as CSSProperties}
                />
                <div aria-hidden="true" className="num -mt-1 flex justify-between px-1 text-[0.75rem] text-ink-3">
                  <span>0 BYN</span>
                  <span>20 BYN</span>
                  <span>30 BYN</span>
                  <span>50 BYN</span>
                </div>
              </div>

              {/* Кнопка далее (крупная, на всю ширину на мобильном) */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 text-[1rem] font-semibold text-white transition-[background-color,transform] duration-300 ease-out-soft hover:bg-accent-strong active:scale-[0.98] sm:w-auto"
                >
                  Подтвердить {formatMoney(contribution)} и перейти к раунду 2
                  <ArrowRight size={18} strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Правая колонка: живая структура 100 BYN */}
            <aside className="flex flex-col justify-between rounded-[1.5rem] bg-paper p-5 sm:p-6 lg:col-span-5">
              <div>
                <p className="eyebrow text-ink-3">Ваши 100 BYN сейчас</p>
                <div className="mt-4 grid grid-cols-1 gap-4 min-[375px]:grid-cols-2">
                  <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
                    <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-3">
                      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-accent" />
                      На поездку
                    </p>
                    <p className="num mt-2 text-[2rem] font-bold leading-none text-accent">{contribution}</p>
                    <p className="mt-1 text-[0.75rem] text-ink-3">BYN на вашем счёте</p>
                  </div>
                  <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
                    <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-ink-3">
                      <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-reserve" />
                      Личный резерв
                    </p>
                    <p className="num mt-2 text-[2rem] font-bold leading-none text-ink">{reserveAfterRound1}</p>
                    <p className="mt-1 text-[0.75rem] text-ink-3">BYN до следующей выплаты</p>
                  </div>
                </div>

                {/* Линейная диаграмма 100 BYN */}
                <div className="mt-5">
                  <div
                    className="flex h-5 w-full overflow-hidden rounded-full bg-paper-deep ring-1 ring-line"
                    role="img"
                    aria-label={`Из 100 BYN: 50 BYN обязательные, ${contribution} BYN на поездку, ${reserveAfterRound1} BYN личный резерв`}
                  >
                    <div className="bg-hatch h-full shrink-0" style={{ width: '50%' }} />
                    <div
                      className="h-full bg-accent transition-[width] duration-300 ease-out-soft"
                      style={{ width: `${contribution}%` }}
                    />
                    <div
                      className="h-full bg-reserve transition-[width] duration-300 ease-out-soft"
                      style={{ width: `${reserveAfterRound1}%` }}
                    />
                  </div>
                  <div className="num mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[0.75rem] text-ink-3">
                    <span>Обязательные 50</span>
                    <span>Взнос {walletSeg.netTrip}</span>
                    <span>Резерв {walletSeg.initialReserve}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-line pt-4">
                <p className="flex items-center gap-2 text-[0.8125rem] font-semibold text-ink">
                  <Users size={16} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
                  Что делают двое напарников в симуляции
                </p>
                <p className="mt-1.5 text-[0.875rem] leading-relaxed text-ink-2">
                  Напарник 1 и Напарник 2 откладывают по <span className="num font-semibold text-ink">30&nbsp;BYN</span>{' '}
                  на личных счетах и в 3-м раунде выбирают скидку{' '}
                  <span className="num font-semibold text-ink">20&nbsp;BYN</span> на билет.
                </p>
              </div>
            </aside>
          </div>
        ) : null}

        {/* ================= РАУНД 2 ================= */}
        {step === 2 ? (
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="eyebrow text-deficit-ink">Раунд 2 из 3 · Непредвиденный расход</span>
                <SourceTag status="Учебный пример" source="срочная трата 30 BYN" />
              </div>

              <h2 className="type-h2 mt-3">Внезапная срочная трата — 30&nbsp;BYN</h2>
              <p className="type-body mt-4 max-w-[54ch] text-ink-2">
                На третий учебный день понадобилось срочно потратить <strong className="num text-ink">30&nbsp;BYN</strong>{' '}
                (например, наушники для учёбы или срочный проезд). Обязательные 50&nbsp;BYN трогать нельзя. Твой личный
                резерв сейчас равен <strong className="num text-ink">{formatMoney(reserveAfterRound1)}</strong>.
              </p>

              {/* Статус покрытия */}
              <div
                className={cn(
                  'mt-6 rounded-[1.25rem] p-4 sm:p-5',
                  deficitBeforeRefund > 0 ? 'bg-deficit/10 ring-1 ring-deficit/25' : 'bg-growth/10 ring-1 ring-growth/25',
                )}
              >
                {deficitBeforeRefund > 0 ? (
                  <p className="flex items-start gap-3 text-[0.9375rem] font-medium text-deficit-ink">
                    <AlertTriangle size={20} strokeWidth={1.85} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      Резерва ({formatMoney(reserveAfterRound1)}) не хватает на 30&nbsp;BYN — возникает дефицит{' '}
                      <strong className="num">{formatMoney(deficitBeforeRefund)}</strong>. Выбери, сколько вернуть из
                      своего взноса ({formatMoney(contribution)}), чтобы перекрыть трату.
                    </span>
                  </p>
                ) : (
                  <p className="flex items-start gap-3 text-[0.9375rem] font-medium text-growth-ink">
                    <ShieldCheck size={20} strokeWidth={1.85} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      Личного резерва ({formatMoney(reserveAfterRound1)}) полностью хватает на срочные 30&nbsp;BYN!
                      Возвращать деньги из цели не обязательно — после траты в резерве останется{' '}
                      <strong className="num">{formatMoney(reserveAfterRound1 - SIMULATOR_CONFIG.urgentShock)}</strong>.
                    </span>
                  </p>
                )}
              </div>

              {/* Управление возвратом */}
              {contribution > 0 ? (
                <div className="mt-7">
                  <p className="text-[0.875rem] font-semibold text-ink">Сколько вернуть из своего взноса на поездку?</p>
                  <div className="mt-3 flex flex-wrap gap-2.5" role="group" aria-label="Быстрый выбор возврата">
                    {refundQuickPresets.map((val) => {
                      const active = clampedRefund === val
                      const isMinNeed = deficitBeforeRefund > 0 && val === deficitBeforeRefund
                      return (
                        <button
                          key={val}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setRefund(val)}
                          className={cn(
                            'min-h-[48px] rounded-full px-4 text-[0.875rem] font-semibold transition-colors duration-300 ease-out-soft',
                            active
                              ? 'bg-ink text-white'
                              : isMinNeed
                                ? 'bg-reserve text-ink hover:brightness-95'
                                : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                          )}
                        >
                          <span className="num">{formatMoney(val)}</span>
                          {isMinNeed ? ' · закрыть дефицит' : val === 0 ? ' · не трогать цель' : val === contribution ? ' · вернуть всё' : ''}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-6 border-t border-line pt-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <label htmlFor="quest-refund" className="text-[0.9375rem] font-semibold text-ink">
                        Возврат из взноса (от 0 до {formatMoney(contribution)})
                      </label>
                      <output
                        htmlFor="quest-refund"
                        className="num text-[1.5rem] font-bold text-ink"
                        aria-live="polite"
                      >
                        {formatMoney(clampedRefund)}
                      </output>
                    </div>
                    <input
                      id="quest-refund"
                      type="range"
                      min={0}
                      max={contribution}
                      step={1}
                      value={clampedRefund}
                      onChange={(e) => setRefund(Number(e.target.value))}
                      aria-valuetext={`Возврат ${clampedRefund} BYN, остаток на цели ${contribution - clampedRefund} BYN`}
                      className="mc-range mt-2"
                      style={{ '--fill': refundFill } as CSSProperties}
                    />
                    <div aria-hidden="true" className="num -mt-1 flex justify-between px-1 text-[0.75rem] text-ink-3">
                      <span>0 BYN</span>
                      <span>{formatMoney(contribution)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl bg-paper p-4 text-[0.9375rem] text-ink-2">
                  В первом раунде вы отложили <span className="num font-semibold text-ink">0&nbsp;BYN</span>, поэтому
                  возвращать из цели нечего — все 30&nbsp;BYN покрываются из вашего резерва (50&nbsp;BYN).
                </div>
              )}

              {/* Кнопки навигации */}
              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-paper px-6 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition-colors hover:ring-line-strong sm:w-auto"
                >
                  <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
                  Назад к взносу
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 text-[1rem] font-semibold text-white transition-[background-color,transform] duration-300 ease-out-soft hover:bg-accent-strong active:scale-[0.98] sm:w-auto"
                >
                  К раунду 3 · Выбор бонуса
                  <ArrowRight size={18} strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Правая колонка: проверка остатка после срочной траты */}
            <aside className="flex flex-col justify-between rounded-[1.5rem] bg-paper p-5 sm:p-6 lg:col-span-5">
              <div>
                <p className="eyebrow text-ink-3">Проверка после траты 30 BYN</p>

                <dl className="mt-4 divide-y divide-line text-[0.9375rem]">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
                    <dt className="text-ink-2">Резерв до траты</dt>
                    <dd className="num font-semibold text-ink">{formatMoney(reserveAfterRound1)}</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
                    <dt className="text-ink-2">Срочная трата</dt>
                    <dd className="num font-semibold text-deficit-ink">−30&nbsp;BYN</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
                    <dt className="text-ink-2">Возврат из цели</dt>
                    <dd className="num font-semibold text-accent">+{formatMoney(clampedRefund)}</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3.5">
                    <dt className="font-semibold text-ink">Личный остаток до бонуса</dt>
                    <dd
                      className={cn(
                        'num text-[1.5rem] font-bold',
                        balanceBeforeBonus < 0 ? 'text-deficit-ink' : 'text-growth-ink',
                      )}
                    >
                      {formatMoney(balanceBeforeBonus)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 rounded-2xl bg-surface p-4 ring-1 ring-line">
                  <p className="text-[0.8125rem] font-medium text-ink-3">Остаётся в вашей доле поездки</p>
                  <p className="num mt-1 text-[1.75rem] font-bold leading-none text-accent">
                    {formatMoney(contribution - clampedRefund)}
                  </p>
                  <p className="mt-1.5 text-[0.8125rem] text-ink-2">
                    Напарники видят только обновлённый общий прогресс — причина вашей срочной траты остаётся приватной.
                  </p>
                </div>
              </div>

              {balanceBeforeBonus < 0 ? (
                <p className="mt-5 rounded-xl bg-deficit/10 px-3.5 py-3 text-[0.8125rem] font-medium text-deficit-ink">
                  Внимание: сейчас баланс уходит в минус ({formatMoney(balanceBeforeBonus)}). Вы можете закрыть дефицит
                  возвратом сейчас или перекрыть его выплатой 16&nbsp;BYN на следующем шаге.
                </p>
              ) : null}
            </aside>
          </div>
        ) : null}

        {/* ================= РАУНД 3 ================= */}
        {step === 3 ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="eyebrow text-accent">Раунд 3 из 3 · Приветственное поощрение</span>
              <SourceTag status="Учебный пример" source="один выбор после открытия счёта" />
            </div>

            <h2 className="type-h2 mt-3 max-w-[24ch]">Какой приветственный бонус выберешь?</h2>
            <p className="type-body mt-4 max-w-[62ch] text-ink-2">
              После подтверждённого открытия личного счёта в банке-партнёре участник выбирает одно поощрение. Сравни
              оба варианта на своих цифрах — приложение честно показывает влияние и на твой резерв, и на общую цель.
            </p>

            <div className="mt-8 grid gap-5 md:grid-cols-2" role="radiogroup" aria-label="Выбор приветственного бонуса">
              {/* Вариант A: Скидка 20 BYN */}
              <button
                type="button"
                role="radio"
                aria-checked={bonus === 'discount'}
                onClick={() => setBonus('discount')}
                className={cn(
                  'flex min-h-[220px] flex-col justify-between rounded-[1.5rem] p-6 text-left transition-[background-color,box-shadow,transform] duration-300 ease-out-soft active:scale-[0.99]',
                  bonus === 'discount'
                    ? 'bg-ink text-white shadow-float'
                    : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        'inline-flex size-11 items-center justify-center rounded-2xl',
                        bonus === 'discount' ? 'bg-reserve text-ink' : 'bg-surface text-accent ring-1 ring-line',
                      )}
                    >
                      <Gift size={20} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-3 py-1 text-[0.75rem] font-semibold',
                        bonus === 'discount' ? 'bg-white/15 text-reserve' : 'bg-surface text-ink-3 ring-1 ring-line',
                      )}
                    >
                      Снижает цену билета
                    </span>
                  </div>

                  <p className="num mt-5 text-[2rem] font-bold leading-none">20&nbsp;BYN</p>
                  <h3 className="mt-2 text-[1.25rem] font-bold leading-snug">
                    Скидка у партнёров на билет
                  </h3>
                  <p
                    className={cn(
                      'mt-2 text-[0.9375rem] leading-relaxed',
                      bonus === 'discount' ? 'text-white/75' : 'text-ink-2',
                    )}
                  >
                    Твой билет подешевеет с 60 до 40&nbsp;BYN. Общая цель группы станет ближе на 20&nbsp;BYN, но личный
                    остаток на повседневные расходы не увеличится.
                  </p>
                </div>

                <dl
                  className={cn(
                    'mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 border-t pt-4 text-[0.875rem]',
                    bonus === 'discount' ? 'border-white/15' : 'border-line',
                  )}
                >
                  <div>
                    <dt className={bonus === 'discount' ? 'text-white/60' : 'text-ink-3'}>Твой личный остаток</dt>
                    <dd
                      className={cn(
                        'num mt-0.5 text-lg font-bold',
                        previewDiscountBoard.members[0].balance < 0
                          ? bonus === 'discount'
                            ? 'text-deficit'
                            : 'text-deficit-ink'
                          : bonus === 'discount'
                            ? 'text-white'
                            : 'text-ink',
                      )}
                    >
                      {formatMoney(previewDiscountBoard.members[0].balance)}
                    </dd>
                  </div>
                  <div>
                    <dt className={bonus === 'discount' ? 'text-white/60' : 'text-ink-3'}>Останется собрать группе</dt>
                    <dd className="num mt-0.5 text-lg font-bold">{formatMoney(previewDiscountBoard.remaining)}</dd>
                  </div>
                </dl>
              </button>

              {/* Вариант B: 16 BYN на счёт */}
              <button
                type="button"
                role="radio"
                aria-checked={bonus === 'cash'}
                onClick={() => setBonus('cash')}
                className={cn(
                  'flex min-h-[220px] flex-col justify-between rounded-[1.5rem] p-6 text-left transition-[background-color,box-shadow,transform] duration-300 ease-out-soft active:scale-[0.99]',
                  bonus === 'cash'
                    ? 'bg-ink text-white shadow-float'
                    : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        'inline-flex size-11 items-center justify-center rounded-2xl',
                        bonus === 'cash' ? 'bg-reserve text-ink' : 'bg-surface text-accent ring-1 ring-line',
                      )}
                    >
                      <Wallet size={20} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-3 py-1 text-[0.75rem] font-semibold',
                        bonus === 'cash' ? 'bg-white/15 text-reserve' : 'bg-surface text-ink-3 ring-1 ring-line',
                      )}
                    >
                      Укрепляет личный резерв
                    </span>
                  </div>

                  <p className="num mt-5 text-[2rem] font-bold leading-none">16&nbsp;BYN</p>
                  <h3 className="mt-2 text-[1.25rem] font-bold leading-snug">
                    Выплата на личный счёт
                  </h3>
                  <p
                    className={cn(
                      'mt-2 text-[0.9375rem] leading-relaxed',
                      bonus === 'cash' ? 'text-white/75' : 'text-ink-2',
                    )}
                  >
                    Деньги сразу пополнят твой личный остаток до следующей выплаты. Твой билет останется по полной цене
                    60&nbsp;BYN, зато в кармане сохранится подушка безопасности.
                  </p>
                </div>

                <dl
                  className={cn(
                    'mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 border-t pt-4 text-[0.875rem]',
                    bonus === 'cash' ? 'border-white/15' : 'border-line',
                  )}
                >
                  <div>
                    <dt className={bonus === 'cash' ? 'text-white/60' : 'text-ink-3'}>Твой личный остаток</dt>
                    <dd
                      className={cn(
                        'num mt-0.5 text-lg font-bold',
                        previewCashBoard.members[0].balance < 0
                          ? bonus === 'cash'
                            ? 'text-deficit'
                            : 'text-deficit-ink'
                          : bonus === 'cash'
                            ? 'text-reserve'
                            : 'text-growth-ink',
                      )}
                    >
                      {formatMoney(previewCashBoard.members[0].balance)}
                    </dd>
                  </div>
                  <div>
                    <dt className={bonus === 'cash' ? 'text-white/60' : 'text-ink-3'}>Останется собрать группе</dt>
                    <dd className="num mt-0.5 text-lg font-bold">{formatMoney(previewCashBoard.remaining)}</dd>
                  </div>
                </dl>
              </button>
            </div>

            {/* Навигация */}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-paper px-6 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition-colors hover:ring-line-strong sm:w-auto"
              >
                <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
                Назад к срочной трате
              </button>
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 text-[1rem] font-semibold text-white transition-[background-color,transform] duration-300 ease-out-soft hover:bg-accent-strong active:scale-[0.98] sm:w-auto"
              >
                Показать итоговый разбор
                <Sparkles size={18} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {/* ================= ФИНАЛЬНЫЙ ЭКРАН (ШАГ 4) ================= */}
        {step === 4 ? (
          <div className="space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
              <div>
                <span className="eyebrow text-accent">Итог 3 раундов · Локальный расчёт</span>
                <h2 className="type-h2 mt-2">Разбор вашей поездки и личного баланса</h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-paper px-5 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition-colors hover:ring-line-strong"
                >
                  <RotateCcw size={16} strokeWidth={1.85} aria-hidden="true" />
                  Пройти заново
                </button>
              </div>
            </div>

            {/* Главные показатели: Личный остаток + Прогресс группы */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Личный итог */}
              <div className="rounded-[1.5rem] bg-paper p-5 sm:p-6 lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow text-ink-3">Ваш личный итог</p>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.75rem] font-semibold',
                      playerBalance >= 0 ? 'bg-growth/15 text-growth-ink' : 'bg-deficit/15 text-deficit-ink',
                    )}
                  >
                    {playerBalance >= 0 ? (
                      <ShieldCheck size={14} strokeWidth={1.85} aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={14} strokeWidth={1.85} aria-hidden="true" />
                    )}
                    {playerBalance >= 0 ? 'Без дефицита' : 'Дефицит'}
                  </span>
                </div>

                <p
                  className={cn(
                    'num mt-4 text-[2rem] sm:text-[3rem] font-bold leading-none tracking-[-0.04em]',
                    playerBalance < 0 ? 'text-deficit' : 'text-ink',
                  )}
                >
                  {formatMoney(playerBalance)}
                </p>
                <p className="mt-2 text-[0.875rem] text-ink-2">
                  Личный остаток до следующей выплаты сверх обязательных 50&nbsp;BYN
                </p>

                <dl className="mt-5 divide-y divide-line text-[0.875rem]">
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
                    <dt className="text-ink-2">Свободный пул (100 − 50)</dt>
                    <dd className="num font-semibold text-ink">50&nbsp;BYN</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
                    <dt className="text-ink-2">Взнос на поездку</dt>
                    <dd className="num font-semibold text-ink">−{formatMoney(contribution)}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
                    <dt className="text-ink-2">Срочная трата (раунд 2)</dt>
                    <dd className="num font-semibold text-deficit-ink">−30&nbsp;BYN</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
                    <dt className="text-ink-2">Возврат из взноса</dt>
                    <dd className="num font-semibold text-accent">+{formatMoney(clampedRefund)}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
                    <dt className="text-ink-2">Приветственный бонус</dt>
                    <dd className="num font-semibold text-growth-ink">
                      {bonus === 'cash' ? '+16\u00A0BYN на счёт' : 'Скидка 20\u00A0BYN на билет'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Общий прогресс группы */}
              <div className="flex flex-col justify-between rounded-[1.5rem] bg-paper p-5 sm:p-6 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="eyebrow text-ink-3">Общий прогресс тройки друзей</p>
                    <SourceTag status="Учебный пример" source="раздельные личные счета" />
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5 [&>div]:min-w-0">
                    <div>
                      <p className="text-[0.8125rem] text-ink-3">Собрано</p>
                      <p className="num mt-1 text-[clamp(1.25rem,5vw,2rem)] font-bold leading-none text-accent [overflow-wrap:anywhere]">
                        {formatMoney(teamBoard.saved)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.8125rem] text-ink-3">Билеты со скидкой</p>
                      <p className="num mt-1 text-[clamp(1.25rem,5vw,2rem)] font-bold leading-none text-ink [overflow-wrap:anywhere]">
                        {formatMoney(teamBoard.cost)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.8125rem] text-ink-3">Осталось собрать</p>
                      <p className="num mt-1 text-[clamp(1.25rem,5vw,2rem)] font-bold leading-none text-ink [overflow-wrap:anywhere]">
                        {formatMoney(teamBoard.remaining)}
                      </p>
                    </div>
                  </div>

                  {/* Прогресс-бар */}
                  <div className="mt-5">
                    <div className="flex items-baseline justify-between text-[0.8125rem]">
                      <span className="font-medium text-ink-2">Покрытие стоимости поездки</span>
                      <span className="num font-bold text-accent">{formatPercent(teamBoard.coveredPercent, 0)}</span>
                    </div>
                    <div
                      className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-paper-deep"
                      role="progressbar"
                      aria-valuenow={teamBoard.coveredPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out-soft"
                        style={{ width: `${teamBoard.coveredPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Список 3 участников */}
                <div className="mt-6 border-t border-line pt-4">
                  <p className="text-[0.8125rem] font-semibold text-ink-3">Участники поездки (деньги на личных счетах)</p>
                  <ul className="mt-3 divide-y divide-line">
                    {teamBoard.members.map((m, idx) => (
                      <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[0.875rem]">
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">
                            {m.name}
                            {idx === 0 ? (
                              <span className="ml-2 rounded-full bg-reserve px-2 py-0.5 text-[0.7rem] font-bold text-ink">
                                ваш выбор
                              </span>
                            ) : null}
                          </p>
                          <p className="text-[0.8125rem] text-ink-3">
                            В цели: <span className="num font-medium text-ink">{formatMoney(m.netGoalContribution)}</span>{' '}
                            · Билет: <span className="num font-medium text-ink">{formatMoney(m.ticketAfterDiscount)}</span>{' '}
                            ({m.bonus === 'discount' ? 'скидка 20' : 'выплата 16'})
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="block text-[0.75rem] text-ink-3">Личный остаток</span>
                          <span
                            className={cn(
                              'num font-bold',
                              m.balance < 0 ? 'text-deficit-ink' : 'text-growth-ink',
                            )}
                          >
                            {formatMoney(m.balance)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Быстрый возврат к правке любого шага */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-6">
              <span className="mr-1 text-[0.875rem] font-medium text-ink-3">Поэкспериментировать:</span>
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="min-h-[44px] rounded-full bg-paper px-4 text-[0.875rem] font-semibold text-ink ring-1 ring-line hover:ring-line-strong"
              >
                Изменить взнос ({formatMoney(contribution)})
              </button>
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="min-h-[44px] rounded-full bg-paper px-4 text-[0.875rem] font-semibold text-ink ring-1 ring-line hover:ring-line-strong"
              >
                Изменить возврат ({formatMoney(clampedRefund)})
              </button>
              <button
                type="button"
                onClick={() => goToStep(3)}
                className="min-h-[44px] rounded-full bg-paper px-4 text-[0.875rem] font-semibold text-ink ring-1 ring-line hover:ring-line-strong"
              >
                Сменить бонус ({bonus === 'cash' ? '16 BYN' : 'скидка 20 BYN'})
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* ---------- Сверка с контрольным учебным примером на троих ---------- */}
      <ControlComparison playerBoard={teamBoard} onLoadControl={handleLoadControl} />
    </div>
  )
}

export default TripQuest
