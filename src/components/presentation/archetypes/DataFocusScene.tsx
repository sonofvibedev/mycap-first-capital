'use client'

import { FORECAST_PROJECTION, FORECAST_SCENARIOS, PILOT_TOTALS } from '@/data/economics'
import { SERVICE_BLUEPRINT } from '@/data/marketing'
import { BLUEPRINT_FAIL_POINTS, TAM_SAM_SOM_MONEY } from '@/data/marketing-academic'
import { MACRO_STATS, MARKET_CAPACITY, PICTOGRAM_STATS } from '@/data/research'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { DeepLinksBar, type SceneRenderProps } from '../ScenePrimitives'

function EconomicsChartSvg() {
  // Строим плавный полилинейный график по FORECAST_PROJECTION (60 мес., 3 сценария)
  const width = 640
  const height = 270
  const padL = 58
  const padR = 112
  const padT = 22
  const padB = 34
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const allValues = FORECAST_PROJECTION.flat()
  const minVal = Math.min(...allValues, -500000)
  const maxVal = Math.max(...allValues, 650000)
  const span = maxVal - minVal || 1

  const toX = (monthIdx: number) => padL + (monthIdx / 59) * plotW
  const toY = (val: number) => padT + ((maxVal - val) / span) * plotH
  const zeroY = toY(0)

  const buildPath = (series: number[]) =>
    series.map((v, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(idx).toFixed(1)} ${toY(v).toFixed(1)}`).join(' ')

  const basePaybackX = toX(PILOT_TOTALS.baseCumulativePaybackMonth - 1)
  const growthPaybackX = toX(PILOT_TOTALS.growthCumulativePaybackMonth - 1)

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Накопленный результат до налогов за 60 месяцев по трём сценариям"
        className="h-auto w-full"
      >
        {/* Горизонтальная нулевая линия */}
        <line
          x1={padL}
          y1={zeroY}
          x2={width - padR}
          y2={zeroY}
          stroke="var(--color-line-strong)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <text x={padL - 8} y={zeroY + 4} textAnchor="end" className="fill-ink-3 text-[11px] font-semibold">
          0 BYN
        </text>
        <text x={padL - 8} y={padT + 8} textAnchor="end" className="fill-ink-3 text-[11px]">
          +630 тыс.
        </text>
        <text x={padL - 8} y={height - padB} textAnchor="end" className="fill-ink-3 text-[11px]">
          −477 тыс.
        </text>

        {/* Кривые 3 сценариев */}
        <path
          d={buildPath(FORECAST_PROJECTION[0])}
          fill="none"
          stroke="var(--color-deficit)"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <path d={buildPath(FORECAST_PROJECTION[1])} fill="none" stroke="var(--color-accent)" strokeWidth="3.5" />
        <path d={buildPath(FORECAST_PROJECTION[2])} fill="none" stroke="var(--color-growth)" strokeWidth="2.5" />

        {/* Точки окупаемости на линии 0 */}
        <circle cx={growthPaybackX} cy={zeroY} r="4.5" fill="var(--color-growth)" />
        <text x={growthPaybackX} y={zeroY - 10} textAnchor="middle" className="fill-growth-ink text-[11px] font-bold">
          23-й мес.
        </text>

        <circle cx={basePaybackX} cy={zeroY} r="5" fill="var(--color-accent)" />
        <text x={basePaybackX - 4} y={zeroY + 18} textAnchor="middle" className="fill-accent text-[11px] font-bold">
          54-й мес.
        </text>

        {/* Подписи кривых прямо у правого края */}
        <text
          x={toX(59) + 8}
          y={toY(FORECAST_PROJECTION[2][59]) + 4}
          className="fill-growth-ink text-[12px] font-bold"
        >
          Рост (+630 т.)
        </text>
        <text
          x={toX(59) + 8}
          y={toY(FORECAST_PROJECTION[1][59]) + 4}
          className="fill-accent text-[12px] font-bold"
        >
          База (+28,5 т.)
        </text>
        <text
          x={toX(59) + 8}
          y={toY(FORECAST_PROJECTION[0][59]) + 4}
          className="fill-deficit-ink text-[12px] font-bold"
        >
          Осторожный
        </text>

        {/* Подписи оси X */}
        <text x={padL} y={height - 8} textAnchor="start" className="fill-ink-3 text-[11px]">
          1 мес.
        </text>
        <text x={toX(18)} y={height - 8} textAnchor="middle" className="fill-ink-3 text-[11px]">
          19 мес. (плюс в базе)
        </text>
        <text x={toX(59)} y={height - 8} textAnchor="end" className="fill-ink-3 text-[11px]">
          60 мес.
        </text>
      </svg>
    </div>
  )
}

/**
 * Архетип 3: data-focus (сцены 04 `survey`, 09 `market`, 11 `funnel`, 14 `economics`).
 * Крупная статистика + встроенная визуализация прямо на холсте (без списков из 3 точек).
 */
export function DataFocusScene({ scene, links }: SceneRenderProps) {
  const isSurvey = scene.id === 'survey'
  const isMarket = scene.id === 'market'
  const isFunnel = scene.id === 'funnel'
  const isEconomics = scene.id === 'economics'

  const q8 = PICTOGRAM_STATS[1]

  return (
    <article className="ambient-emerald rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-white/10 sm:p-8 lg:p-10">
      {/* Верхний заголовок-вывод */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0 max-w-[44rem]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow text-accent">{scene.chapter}</span>
            {scene.statusTag ? <SourceTag status={scene.statusTag} source={scene.chapter} /> : null}
          </div>
          <h1 className="mt-2.5 text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
            {scene.title}
          </h1>
          <p className="mt-2 text-[0.9375rem] text-ink-2 sm:text-[1.0625rem]">{scene.headlineLabel}</p>
        </div>

        <div className="shrink-0">
          <p className="num text-[clamp(2rem,4vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-accent">
            {scene.headlineStat}
          </p>
        </div>
      </div>

      {/* Основная зона визуализации (>= 70% сцены) */}
      <div className="mt-6">
        {isSurvey ? (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            {/* Пиктограмма 48 респондентов (1 точка = 1 учащийся Минска) */}
            <div className="min-w-0 rounded-[1.5rem] bg-paper p-4 ring-1 ring-line sm:p-6 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.875rem] font-semibold text-ink">Опрос 48 учащихся Минска · срывы плана за 30 дней</p>
                <span className="num text-[0.8125rem] font-bold text-accent">41 / 48</span>
              </div>
              <div className="mt-4 grid grid-cols-8 gap-2 sm:grid-cols-12" aria-label="Пиктограмма 48 респондентов">
                {Array.from({ length: 48 }).map((_, idx) => {
                  const kind = idx < 41 ? 'changed' : idx < 45 ? 'stable' : 'unknown'
                  return (
                    <span
                      key={idx}
                      className={cn(
                        'aspect-square rounded-[5px]',
                        kind === 'changed'
                          ? 'bg-accent'
                          : kind === 'stable'
                            ? 'bg-reserve'
                            : 'bg-paper-deep ring-1 ring-line-strong',
                      )}
                    />
                  )
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[0.8125rem] text-ink-2">
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-[3px] bg-accent" aria-hidden="true" />
                  Меняли планы (41)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-[3px] bg-reserve" aria-hidden="true" />
                  Не меняли (4)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-[3px] bg-paper-deep ring-1 ring-line-strong" aria-hidden="true" />
                  Не помнят (3)
                </span>
              </div>
            </div>

            {/* Частотная разбивка из IBM SPSS Statistics */}
            <div className="min-w-0 space-y-4 lg:col-span-6">
              <p className="eyebrow text-ink-3">Частоты в IBM SPSS Statistics</p>
              {[
                { label: 'Меняли планы 2–3 раза за месяц', count: 20, pct: '41,7 %' },
                { label: 'Меняли планы 1 раз за месяц', count: 16, pct: '33,3 %' },
                { label: 'Меняли планы 4 раза и чаще', count: 5, pct: '10,4 %' },
                { label: 'Ни разу не меняли / не помнят', count: 7, pct: '14,6 %' },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-[0.875rem]">
                    <span className="font-medium text-ink">{row.label}</span>
                    <span className="num font-bold text-ink">
                      {row.count} ({row.pct})
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(row.count / 48) * 100}%` }} />
                  </div>
                </div>
              ))}
              <p className="rounded-xl bg-accent-soft px-4 py-3 text-[0.875rem] font-medium text-ink">
                Вывод для продукта: до подтверждения перевода показывать остаток на жизнь и личный резерв. ({q8.subtitle})
              </p>
            </div>
          </div>
        ) : null}

        {isMarket ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Сценарии ёмкости Минска */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[0.9375rem] font-semibold text-ink">
                  {MARKET_CAPACITY.totalLabel} (128,4 вузы · 35,2 ССО · 13,3 ПТО)
                </p>
              </div>

              <div className="space-y-3">
                {MARKET_CAPACITY.scenarios.map((sc) => {
                  const isBase = sc.percent === 35
                  return (
                    <div
                      key={sc.percent}
                      className={cn(
                        'rounded-2xl p-4 ring-1',
                        isBase ? 'bg-accent-soft ring-accent/30' : 'bg-paper ring-line',
                      )}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[0.9375rem] font-semibold text-ink">{sc.label}</span>
                        <span className={cn('num text-[1.25rem] font-bold', isBase ? 'text-accent' : 'text-ink')}>
                          {sc.capacity.toLocaleString('ru-RU')} чел.
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface">
                        <div
                          className={cn('h-full rounded-full', isBase ? 'bg-accent' : 'bg-white/20')}
                          style={{ width: `${sc.percent}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[0.8125rem] text-ink-2">{sc.note}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Макросреда + честное ограничение подвыборки */}
            <div className="min-w-0 flex flex-col justify-between gap-4 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line lg:col-span-5">
              <div className="divide-y divide-line">
                <div className="pb-3">
                  <p className="eyebrow text-accent">Денежная воронка (ARPU 5,87 BYN/мес.)</p>
                  <p className="num mt-1 text-[1.125rem] font-bold text-ink">
                    TAM {TAM_SAM_SOM_MONEY.levels[0].valueMoney} → SAM {TAM_SAM_SOM_MONEY.levels[1].valueMoney}
                  </p>
                  <p className="mt-1 text-[0.8125rem] text-ink-2">
                    SOM: 55,95 тыс. (1-й год) → 206,47 тыс. BYN/год (5-й год). Пики: 20–25 числа (дни стипендии).
                  </p>
                </div>
                {MACRO_STATS.slice(0, 2).map((macro) => (
                  <div key={macro.id} className="py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="num text-[1.25rem] font-bold text-ink">{macro.value}</span>
                      <span className="num text-[0.8125rem] font-semibold text-growth-ink">{macro.delta}</span>
                    </div>
                    <p className="mt-0.5 text-[0.8125rem] text-ink-2">{macro.metric}</p>
                  </div>
                ))}
              </div>
              <p className="text-[0.75rem] leading-relaxed text-ink-3">{MARKET_CAPACITY.boundaryWarning}</p>
            </div>
          </div>
        ) : null}

        {isFunnel ? (
          <div className="space-y-5">
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SERVICE_BLUEPRINT.map((step, i) => {
                const isActivation = step.step === 3
                return (
                  <li
                    key={step.step}
                    className={cn(
                      'flex flex-col justify-between rounded-2xl p-4 ring-1',
                      isActivation
                        ? 'bg-growth-soft ring-growth/35'
                        : i === 0
                          ? 'bg-paper ring-line'
                          : 'bg-surface-soft ring-line',
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'num inline-flex size-7 items-center justify-center rounded-full text-[0.8125rem] font-bold',
                            isActivation ? 'bg-growth text-obsidian' : 'bg-ink text-white',
                          )}
                        >
                          {step.step}
                        </span>
                        <span className="text-[0.75rem] font-semibold text-ink-3">{step.supportOwner}</span>
                      </div>
                      <p className="mt-3 text-[0.9375rem] font-bold leading-snug text-ink">{step.title}</p>
                    </div>
                    <p className="mt-3 border-t border-line pt-2.5 text-[0.8125rem] leading-snug text-ink-2">
                      {step.mycapAction}
                    </p>
                  </li>
                )
              })}
            </ol>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {BLUEPRINT_FAIL_POINTS.map((fp) => (
                <div key={fp.code} className="rounded-xl bg-deficit-soft/75 px-3.5 py-2.5 ring-1 ring-deficit/30">
                  <p className="num text-[0.75rem] font-bold text-deficit-ink">
                    {fp.code} · Шаг 0{fp.step}: {fp.title}
                  </p>
                  <p className="mt-0.5 text-[0.75rem] leading-snug text-ink-2">{fp.mitigation}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 text-[0.875rem] ring-1 ring-line">
              <span className="font-semibold text-ink">
                3 линии видимости · Единая точка активации: первый собственный взнос (шаг 3)
              </span>
              <span className="text-ink-2">Приветственный бонус сам по себе активацией не считается.</span>
            </div>
          </div>
        ) : null}

        {isEconomics ? (
          <div className="space-y-5">
            <div className="rounded-[1.5rem] bg-paper p-4 ring-1 ring-line sm:p-5">
              <EconomicsChartSvg />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {FORECAST_SCENARIOS.map((sc) => {
                const isBase = sc.id === 1
                const isCautious = sc.id === 0
                return (
                  <div
                    key={sc.id}
                    className={cn(
                      'rounded-2xl p-4 ring-1',
                      isBase
                        ? 'bg-accent-soft ring-accent/30'
                        : isCautious
                          ? 'bg-deficit-soft ring-deficit/25'
                          : 'bg-growth-soft ring-growth/25',
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[0.9375rem] font-bold text-ink">{sc.name}</span>
                      <span className="num text-[0.8125rem] font-semibold text-ink-2">ставка {sc.bank} BYN</span>
                    </div>
                    <p className="mt-1.5 text-[0.8125rem] leading-snug text-ink-2">{sc.note}</p>
                  </div>
                )
              })}
            </div>

            <p className="text-[0.8125rem] text-ink-3">
              Старт {PILOT_TOTALS.setupTotal.toLocaleString('ru-RU')} BYN · постоянные{' '}
              {PILOT_TOTALS.fixedMonthlyTotal.toLocaleString('ru-RU')} BYN/мес. · потребность к концу 3-го мес.{' '}
              {PILOT_TOTALS.basePilot3MonthNeedDisplay}. Средства клиентов на счетах в выручку MyCap не входят.
            </p>
          </div>
        ) : null}
        {!isSurvey && !isMarket && !isFunnel && !isEconomics ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scene.bullets.map((bullet, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-[1.5rem] bg-paper p-5 ring-1 ring-line"
              >
                <span className="num inline-flex size-7 items-center justify-center rounded-full bg-accent-soft text-[0.75rem] font-bold text-accent">
                  0{idx + 1}
                </span>
                <p className="mt-3 text-[0.9375rem] font-medium leading-relaxed text-ink">{bullet}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Сравнительный блок для ABC на сцене 13 не здесь, а в AppSpotlight; здесь только deepLinks */}
      <DeepLinksBar links={links.deepLinks} className="mt-6" />
    </article>
  )
}
