'use client'

import { useMemo, useState, type CSSProperties } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import {
  computePilotModel,
  FORECAST_MONTHS,
  FORECAST_SCENARIOS,
  MODEL_EXPLANATION,
  type PilotModelInput,
} from '@/data/economics'
import { cn } from '@/components/ui/cn'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatMoney, formatNumber, formatPercent, withSign } from '@/components/ui/format'

function toInput(s: (typeof FORECAST_SCENARIOS)[number]): PilotModelInput {
  return {
    setup: s.setup,
    fixed: s.fixed,
    open: s.open,
    ref: s.ref,
    buy: s.buy,
    cash: s.cash,
    redeem: s.redeem,
    ad: s.ad,
    churn: s.churn,
    active: s.active,
    bank: s.bank,
    pro: s.pro,
    trade: s.trade,
    varcost: s.varcost,
  }
}

interface ParamFieldMeta {
  key: keyof PilotModelInput
  label: string
  unit: string
  isPercent?: boolean
  min: number
  max: number
  step: number
}

const PARAM_FIELDS: ParamFieldMeta[] = [
  { key: 'setup', label: 'Разовый запуск (setup)', unit: 'BYN', min: 0, max: 200000, step: 1000 },
  { key: 'fixed', label: 'Постоянные в месяц', unit: 'BYN', min: 0, max: 50000, step: 250 },
  { key: 'open', label: 'Новые счета с 4-го мес.', unit: 'шт./мес.', min: 20, max: 2000, step: 10 },
  { key: 'ref', label: 'Доля рефералов', unit: '%', isPercent: true, min: 0, max: 100, step: 1 },
  { key: 'buy', label: 'Покупка у приглашённого', unit: '%', isPercent: true, min: 0, max: 100, step: 1 },
  { key: 'cash', label: 'Выбор выплаты 16 BYN', unit: '%', isPercent: true, min: 0, max: 100, step: 1 },
  { key: 'redeem', label: 'Погашение баллов 20 BYN', unit: '%', isPercent: true, min: 0, max: 100, step: 1 },
  { key: 'ad', label: 'Реклама на платный счёт', unit: 'BYN', min: 0, max: 50, step: 0.5 },
  { key: 'churn', label: 'Месячный отток', unit: '%', isPercent: true, min: 0, max: 40, step: 0.5 },
  { key: 'active', label: 'Активация в первый взнос', unit: '%', isPercent: true, min: 5, max: 100, step: 1 },
  { key: 'bank', label: 'Плата банка за активного', unit: 'BYN/мес.', min: 0, max: 25, step: 0.5 },
  { key: 'pro', label: 'Конверсия в Pro (4 BYN)', unit: '%', isPercent: true, min: 0, max: 50, step: 0.5 },
  { key: 'trade', label: 'Партнёры на активного', unit: 'BYN/мес.', min: 0, max: 10, step: 0.05 },
  { key: 'varcost', label: 'Переменные на активного', unit: 'BYN/мес.', min: 0, max: 10, step: 0.05 },
]

function formatCompactByn(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1000) {
    const thousands = value / 1000
    return `${formatNumber(thousands, 1)} тыс. BYN`
  }
  return formatMoney(value, 0)
}

/**
 * Интерактивная финансовая модель на 60 месяцев:
 * - 3 сценария (Осторожный / Базовый / Рост) в чистом инлайн-SVG с подписями у кривых
 * - явные маркеры 19-го и 54-го месяцев в Базовом сценарии
 * - ползунок месяца 1–60 с живой таблицей месяца
 * - панель «Изменить допущения» со всеми 14 параметрами и сбросом к сценарию
 */
export function PilotModelExplorer() {
  const [scenarioId, setScenarioId] = useState<number>(1) // Базовый по умолчанию
  const [params, setParams] = useState<PilotModelInput>(() => toInput(FORECAST_SCENARIOS[1]))
  const [selectedMonth, setSelectedMonth] = useState<number>(19)
  const [showEditor, setShowEditor] = useState<boolean>(false)

  const baseScenario = FORECAST_SCENARIOS[scenarioId] ?? FORECAST_SCENARIOS[1]

  // Референсные расчёты всех 3 сценариев
  const referenceModels = useMemo(
    () => FORECAST_SCENARIOS.map((sc) => ({ scenario: sc, result: computePilotModel(toInput(sc)) })),
    [],
  )

  const activeModel = useMemo(() => computePilotModel(params), [params])

  const isEdited = useMemo(() => {
    const ref = toInput(baseScenario)
    return (Object.keys(ref) as (keyof PilotModelInput)[]).some(
      (k) => Math.abs(params[k] - ref[k]) > 1e-6,
    )
  }, [baseScenario, params])

  const selectScenario = (id: number) => {
    const sc = FORECAST_SCENARIOS[id] ?? FORECAST_SCENARIOS[1]
    setScenarioId(sc.id)
    setParams(toInput(sc))
    setSelectedMonth(sc.id === 1 ? 19 : sc.id === 2 ? 23 : 24)
  }

  const resetToScenario = () => {
    setParams(toInput(baseScenario))
  }

  const updateField = (field: ParamFieldMeta, rawValue: string) => {
    const parsed = Number(rawValue.replace(',', '.'))
    if (Number.isNaN(parsed)) return
    const clamped = Math.min(field.max, Math.max(field.min, parsed))
    const nextValue = field.isPercent ? Math.round(clamped * 1000) / 100000 : clamped
    setParams((prev) => ({ ...prev, [field.key]: nextValue }))
  }

  const monthRow = activeModel.rows[selectedMonth - 1] ?? activeModel.rows[0]

  // Геометрия SVG 60-месячного графика
  const W = 900
  const H = 410
  const padL = 74
  const padR = 148
  const padT = 36
  const padB = 48
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const allValues = [
    0,
    ...referenceModels.flatMap((m) => m.result.rows.map((r) => r.cash)),
    ...(isEdited ? activeModel.rows.map((r) => r.cash) : []),
  ]
  const rawMin = Math.min(...allValues)
  const rawMax = Math.max(...allValues)
  const yMin = Math.floor(rawMin / 100000) * 100000
  const yMax = Math.ceil(Math.max(100000, rawMax) / 100000) * 100000
  const ySpan = Math.max(1, yMax - yMin)

  const xOfMonth = (m: number) => padL + ((m - 1) / (FORECAST_MONTHS - 1)) * plotW
  const yOfCash = (v: number) => padT + ((yMax - v) / ySpan) * plotH
  const zeroY = yOfCash(0)

  const buildPath = (rows: { m: number; cash: number }[]) =>
    rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'}${xOfMonth(r.m).toFixed(1)},${yOfCash(r.cash).toFixed(1)}`)
      .join(' ')

  // Горизонтальные тики каждые 200 тыс. (или 100 тыс., если диапазон узкий)
  const stepTick = ySpan > 900000 ? 200000 : 100000
  const yTicks: number[] = []
  for (let v = yMin; v <= yMax; v += stepTick) {
    yTicks.push(v)
  }
  if (!yTicks.includes(0)) yTicks.push(0)

  // Подписи прямо у правых концов кривых (с небольшим разведением по вертикали при пересечении)
  const scenarioColors = ['#F87171', '#E5B95C', '#34D399'] as const
  const monthProgress = ((selectedMonth - 1) / (FORECAST_MONTHS - 1)) * 100

  // Ключевые маркеры Базового сценария (19-й и 54-й мес.)
  const baseRows = referenceModels[1].result.rows
  const baseM19 = baseRows[18] // 19-й месяц
  const baseM54 = baseRows[53] // 54-й месяц

  return (
    <section id="model" aria-labelledby="economics-title" className="shell section-y-tight pt-10 md:pt-14">
      <SectionHeader
        id="economics-title"
        as="h1"
        index="01"
        chapter="Финансовая модель 60 мес."
        title="Сколько нужно на пилот и когда проект окупается"
        lead="Три сценария на 5 лет до налогов. В Базовом сценарии потребность к концу 3-го месяца пилота составляет 47,6 тыс. BYN, месячный плюс наступает на 19-м месяце, накопленная окупаемость — на 54-м."
        status="Гипотеза"
        source="помесячная модель MyCap · 60 месяцев до налогов"
      />

      {/* Выбор сценария + кнопка редактирования допущений */}
      <Reveal className="mt-12 rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-line sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div role="radiogroup" aria-label="Сценарий финансовой модели" className="flex flex-wrap gap-2">
            {FORECAST_SCENARIOS.map((sc) => {
              const active = sc.id === scenarioId
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => selectScenario(sc.id)}
                  className={cn(
                    'min-h-11 rounded-full px-5 py-2 text-[0.9375rem] font-semibold transition-colors',
                    active
                      ? 'bg-ink text-white'
                      : 'bg-paper text-ink-2 ring-1 ring-line hover:bg-paper-deep hover:text-ink',
                  )}
                >
                  {sc.name}
                  {active && isEdited ? ' · изменён' : ''}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isEdited ? (
              <button
                type="button"
                onClick={resetToScenario}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-reserve/70 px-4 py-2 text-[0.875rem] font-semibold text-obsidian transition-colors hover:bg-reserve"
              >
                <RotateCcw size={15} strokeWidth={1.75} />
                Сбросить к сценарию
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setShowEditor((v) => !v)}
              aria-expanded={showEditor}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-[0.875rem] font-semibold ring-1 transition-colors',
                showEditor
                  ? 'bg-accent text-obsidian ring-accent'
                  : 'bg-paper text-ink ring-line hover:bg-paper-deep',
              )}
            >
              <SlidersHorizontal size={15} strokeWidth={1.75} />
              {showEditor ? 'Скрыть допущения' : 'Изменить допущения'}
            </button>
          </div>
        </div>

        {/* Живые 4 ключевых показателя модели */}
        <dl className="mt-6 grid gap-5 border-b border-line pb-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-[0.8125rem] text-ink-3">Потребность к концу 3-го мес.</dt>
            <dd className="type-stat-sm num mt-1 text-deficit">{formatMoney(activeModel.pilot3MonthNeed, 0)}</dd>
            <p className="mt-1 text-[0.75rem] text-ink-3">в Базе 47 582 ≈ 47,6 тыс. BYN</p>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-ink-3">Первый прибыльный месяц</dt>
            <dd className="type-stat-sm num mt-1 text-ink">
              {activeModel.positive > 0 ? `${activeModel.positive}-й мес.` : 'Не за 60 мес.'}
            </dd>
            <p className="mt-1 text-[0.75rem] text-ink-3">в Базе 19-й · в Росте 11-й</p>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-ink-3">Накопленная окупаемость</dt>
            <dd
              className={cn(
                'type-stat-sm num mt-1',
                activeModel.payback > 0 ? 'text-growth-ink' : 'text-deficit-ink',
              )}
            >
              {activeModel.payback > 0 ? `${activeModel.payback}-й мес.` : 'Не за 60 мес.'}
            </dd>
            <p className="mt-1 text-[0.75rem] text-ink-3">в Базе 54-й · в Росте 23-й</p>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-ink-3">Ставка банка для 0 на 24-м мес.</dt>
            <dd className="type-stat-sm num mt-1 text-accent">
              {activeModel.breakevenBankRateMonth24 !== null
                ? formatMoney(activeModel.breakevenBankRateMonth24, 2)
                : '—'}
            </dd>
            <p className="mt-1 text-[0.75rem] text-ink-3">BYN в месяц за активного клиента</p>
          </div>
        </dl>

        {/* Панель «Изменить допущения» (14 параметров) */}
        {showEditor ? (
          <div className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="eyebrow text-accent">Редактирование допущений модели (14 параметров)</p>
              <button
                type="button"
                onClick={resetToScenario}
                className="text-[0.8125rem] font-semibold text-accent hover:underline"
              >
                Сбросить к «{baseScenario.name}»
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PARAM_FIELDS.map((field) => {
                const rawVal = params[field.key]
                const displayVal = field.isPercent ? Math.round(rawVal * 10000) / 100 : rawVal
                return (
                  <label key={field.key} className="block rounded-[1rem] bg-surface p-3.5 ring-1 ring-line">
                    <span className="block text-[0.75rem] font-semibold text-ink-2">{field.label}</span>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <input
                        type="number"
                        value={displayVal}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        onChange={(e) => updateField(field, e.target.value)}
                        className="num w-full bg-transparent text-[1.0625rem] font-bold text-ink focus:outline-none"
                      />
                      <span className="shrink-0 text-[0.75rem] text-ink-3">{field.unit}</span>
                    </div>
                  </label>
                )
              })}
            </div>
          </div>
        ) : null}

        {/* Интерактивный 60-месячный график (инлайн-SVG в стиле Dark Obsidian Cash Flow) */}
        <div className="mt-8 overflow-x-auto rounded-[1.5rem] bg-obsidian p-4 ring-1 ring-white/10">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="График накопленного результата до налогов на 60 месяцев для Осторожного, Базового и Ростового сценариев"
            className="h-auto w-full min-w-[680px]"
          >
            {/* Горизонтальная сетка и тики Y */}
            {yTicks.map((tick) => {
              const y = yOfCash(tick)
              const isZero = tick === 0
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke="#FFFFFF"
                    strokeOpacity={isZero ? 0.42 : 0.08}
                    strokeWidth={isZero ? 1.5 : 1}
                    strokeDasharray={isZero ? undefined : '4 4'}
                  />
                  <text
                    x={padL - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight={isZero ? 700 : 500}
                    fill={isZero ? '#F4F7F6' : '#8CA39C'}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {tick === 0 ? '0 BYN' : `${formatNumber(tick / 1000, 0)} тыс.`}
                  </text>
                </g>
              )
            })}

            {/* Вертикальные отметки месяцев 3, 19, 54, 60 */}
            {[1, 3, 12, 19, 24, 36, 48, 54, 60].map((m) => {
              const x = xOfMonth(m)
              const isBaseMilestone = m === 19 || m === 54
              return (
                <g key={m}>
                  <line
                    x1={x}
                    x2={x}
                    y1={padT}
                    y2={padT + plotH}
                    stroke="#FFFFFF"
                    strokeOpacity={isBaseMilestone ? 0.2 : 0.06}
                    strokeDasharray={isBaseMilestone ? '3 3' : undefined}
                  />
                  <text
                    x={x}
                    y={padT + plotH + 20}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isBaseMilestone ? 700 : 500}
                    fill={isBaseMilestone ? '#34D399' : '#8CA39C'}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {m}м
                  </text>
                </g>
              )
            })}

            {/* Линии трёх референсных сценариев */}
            {referenceModels.map(({ scenario, result }, idx) => {
              const isCurrentUnedited = !isEdited && scenario.id === scenarioId
              const color = scenarioColors[idx]
              const last = result.rows[result.rows.length - 1]
              const labelY = yOfCash(last.cash)

              return (
                <g key={scenario.id}>
                  <path
                    d={buildPath(result.rows)}
                    fill="none"
                    stroke={color}
                    strokeWidth={isCurrentUnedited ? 3.25 : 2}
                    strokeOpacity={isEdited ? 0.38 : isCurrentUnedited ? 1 : 0.5}
                    strokeDasharray={isEdited ? '5 4' : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Подпись прямо у правого края кривой */}
                  <text
                    x={W - padR + 10}
                    y={labelY + 4}
                    fontSize="11.5"
                    fontWeight={isCurrentUnedited ? 700 : 600}
                    fill={color}
                    opacity={isEdited ? 0.65 : 1}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {scenario.name} ({withSign(formatNumber(last.cash / 1000, 0), last.cash)} тыс.)
                  </text>
                </g>
              )
            })}

            {/* Пользовательская линия при редактировании допущений */}
            {isEdited ? (
              <g>
                <path
                  d={buildPath(activeModel.rows)}
                  fill="none"
                  stroke="#F4F7F6"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x={W - padR + 10}
                  y={Math.max(padT + 14, Math.min(padT + plotH - 8, yOfCash(activeModel.finalCash) - 10))}
                  fontSize="11.5"
                  fontWeight={700}
                  fill="#F4F7F6"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  Ваш расчёт ({formatCompactByn(activeModel.finalCash)})
                </text>
              </g>
            ) : null}

            {/* Явные маркеры Базового сценария: 19-й мес. (месячный плюс) и 54-й мес. (окупаемость) */}
            {baseM19 ? (
              <g>
                <circle
                  cx={xOfMonth(19)}
                  cy={yOfCash(baseM19.cash)}
                  r={5}
                  fill="#E5B95C"
                  stroke="#050908"
                  strokeWidth={2}
                />
                <text
                  x={xOfMonth(19)}
                  y={yOfCash(baseM19.cash) + 19}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={700}
                  fill="#FDE68A"
                >
                  19м: мес. плюс (База)
                </text>
              </g>
            ) : null}

            {baseM54 ? (
              <g>
                <circle
                  cx={xOfMonth(54)}
                  cy={yOfCash(baseM54.cash)}
                  r={5.5}
                  fill="#34D399"
                  stroke="#050908"
                  strokeWidth={2}
                />
                <text
                  x={xOfMonth(54) - 8}
                  y={yOfCash(baseM54.cash) - 12}
                  textAnchor="end"
                  fontSize="10.5"
                  fontWeight={700}
                  fill="#A7F3D0"
                >
                  54м: окупаемость (База)
                </text>
              </g>
            ) : null}

            {/* Вертикальный бегунок выбранного месяца */}
            <line
              x1={xOfMonth(selectedMonth)}
              x2={xOfMonth(selectedMonth)}
              y1={padT}
              y2={padT + plotH}
              stroke="#34D399"
              strokeOpacity={0.55}
              strokeWidth={1.75}
            />
            <circle
              cx={xOfMonth(selectedMonth)}
              cy={yOfCash(monthRow.cash)}
              r={6.5}
              fill={monthRow.cash >= 0 ? '#34D399' : '#F87171'}
              stroke="#050908"
              strokeWidth={2}
            />
          </svg>
        </div>

        {/* Ползунок месяца 1–60 */}
        <div className="mt-4 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="month-slider" className="text-[0.9375rem] font-semibold text-ink">
              Детализация по месяцу:{' '}
              <span className="num text-lg font-bold text-accent">{selectedMonth}-й месяц</span>
              {selectedMonth <= 3 ? (
                <span className="ml-2 rounded-full bg-reserve/70 px-2.5 py-0.5 text-xs font-semibold text-obsidian">
                  Период пилота
                </span>
              ) : null}
            </label>
            <span className="num text-[0.875rem] text-ink-3">1 — 60 мес.</span>
          </div>

          <input
            id="month-slider"
            type="range"
            min={1}
            max={FORECAST_MONTHS}
            step={1}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="mc-range mt-2"
            style={{ '--fill': `${monthProgress}%` } as CSSProperties}
          />

          {/* Синхронная карточка выбранного месяца */}
          <div className="mt-4 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="eyebrow text-ink-3">Клиенты</p>
              <p className="num mt-1.5 text-[1.0625rem] font-bold text-ink">
                {formatNumber(monthRow.users, 0)} активных
              </p>
              <p className="num mt-1 text-[0.8125rem] text-ink-2">
                +{formatNumber(monthRow.opened, 0)} новых счетов · {formatNumber(monthRow.referrals, 1)} реф. наград
              </p>
            </div>

            <div>
              <p className="eyebrow text-growth-ink">Выручка месяца</p>
              <p className="num mt-1.5 text-[1.0625rem] font-bold text-growth-ink">
                {formatMoney(monthRow.revenue, 0)}
              </p>
              <p className="num mt-1 text-[0.8125rem] text-ink-2">
                Банк {formatNumber(monthRow.bank, 0)} · Pro {formatNumber(monthRow.pro, 0)} · Партн.{' '}
                {formatNumber(monthRow.trade, 0)}
              </p>
            </div>

            <div>
              <p className="eyebrow text-ink-3">Затраты месяца</p>
              <p className="num mt-1.5 text-[1.0625rem] font-bold text-ink">{formatMoney(monthRow.cost, 0)}</p>
              <p className="num mt-1 text-[0.8125rem] text-ink-2">
                Награды {formatNumber(monthRow.reward, 0)} · Реклама {formatNumber(monthRow.ads, 0)} · Фикс{' '}
                {formatNumber(params.fixed, 0)} · Перем. {formatNumber(monthRow.varCost, 0)}
              </p>
            </div>

            <div>
              <p className="eyebrow text-ink-3">Итог месяца и накопленно</p>
              <p
                className={cn(
                  'num mt-1.5 text-[1.0625rem] font-bold',
                  monthRow.result >= 0 ? 'text-growth-ink' : 'text-deficit-ink',
                )}
              >
                Месяц: {withSign(formatMoney(monthRow.result, 0), monthRow.result)}
              </p>
              <p
                className={cn(
                  'num mt-1 text-[0.875rem] font-semibold',
                  monthRow.cash >= 0 ? 'text-growth-ink' : 'text-ink',
                )}
              >
                Накопленно: {withSign(formatMoney(monthRow.cash, 0), monthRow.cash)}
              </p>
            </div>
          </div>
        </div>

        {/* Примечание по выручке и сценарию */}
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4 text-[0.875rem] text-ink-2">
          <p className="max-w-[74ch]">{isEdited ? MODEL_EXPLANATION.revenueRule : baseScenario.note}</p>
          <SourceTag status="Гипотеза" source={MODEL_EXPLANATION.horizonLabel} />
        </div>
      </Reveal>
    </section>
  )
}

export default PilotModelExplorer
