'use client'

import { useState } from 'react'
import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { MARKET_CAPACITY, MARKET_SCENARIO_SHARES } from '@/data/research'
import { cn } from '@/components/ui/cn'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatNumber, formatPercent } from '@/components/ui/format'

/**
 * Сценарная ёмкость Минска: 176,9 тыс. учащихся (официальная статистика)
 * + интерактивный переключатель допущений 20% / 35% / 50% (Гипотеза).
 */
export function MarketCapacitySection() {
  const [selectedPercent, setSelectedPercent] = useState<number>(35)
  const scenario =
    MARKET_SCENARIO_SHARES.find((s) => s.percent === selectedPercent) ?? MARKET_SCENARIO_SHARES[1]

  const pilotAccountsShare = (MARKET_CAPACITY.pilotTargetAccounts / scenario.capacity) * 100
  const pilotActivationsShare = (MARKET_CAPACITY.pilotTargetActivations / scenario.capacity) * 100

  return (
    <section id="capacity" aria-labelledby="capacity-title" className="shell section-y">
      <SectionHeader
        id="capacity-title"
        index="03"
        chapter="Ёмкость рынка Минска"
        title="176,9 тыс. учащихся и три сценарных допущения"
        lead="Официальный контингент задаёт верхнюю границу города, а доли 20% / 35% / 50% проверяют, какую долю сегмента занимает пилот на 300 счетов."
        status={MARKET_CAPACITY.contingentStatus}
        source={MARKET_CAPACITY.source}
      />

      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Левая часть: данные и интерактивный переключатель (7 колонок) */}
        <Reveal className="min-w-0 lg:col-span-7">
          {/* Верхняя граница — официальный контингент */}
          <div className="rounded-[1.5rem] bg-surface p-6 ring-1 ring-line sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow text-ink-3">Образовательный контингент г. Минска</p>
                <p className="type-stat-sm num mt-2 text-ink">
                  {formatNumber(MARKET_CAPACITY.totalStudents)} <span className="text-lg font-medium text-ink-3">чел.</span>
                </p>
              </div>
              <SourceTag status="Статистика" source="Главное статуправление Минска, нач. 2026" />
            </div>

            {/* Пропорциональная полоса вузы / ССО / ПТО */}
            <div
              role="img"
              aria-label="Распределение 176,9 тыс. учащихся Минска: вузы 128,4 тыс., ССО 35,2 тыс., ПТО 13,3 тыс."
              className="mt-5 flex h-10 gap-[3px] overflow-hidden rounded-[0.75rem]"
            >
              <div
                className="flex items-center bg-ink px-3 text-[0.75rem] font-semibold text-white"
                style={{ width: `${(128400 / MARKET_CAPACITY.totalStudents) * 100}%` }}
              >
                <span className="num truncate">128,4 тыс.</span>
              </div>
              <div
                className="flex items-center bg-accent px-2.5 text-[0.75rem] font-semibold text-obsidian"
                style={{ width: `${(35200 / MARKET_CAPACITY.totalStudents) * 100}%` }}
              >
                <span className="num truncate">35,2</span>
              </div>
              <div className="flex flex-1 items-center bg-paper-deep px-2 text-[0.75rem] font-semibold text-ink">
                <span className="num truncate">13,3</span>
              </div>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              {MARKET_CAPACITY.educationBreakdown.map((item, idx) => (
                <div key={item.id} className="border-t border-line pt-3">
                  <dt className="text-[0.8125rem] text-ink-3">{item.label}</dt>
                  <dd className="num mt-1 text-[1.0625rem] font-bold text-ink">
                    {item.display}{' '}
                    <span className="text-[0.8125rem] font-medium text-ink-3">
                      ({formatPercent((item.count / MARKET_CAPACITY.totalStudents) * 100, 1)})
                    </span>
                  </dd>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-2 block h-1 w-8 rounded-full',
                      idx === 0 ? 'bg-ink' : idx === 1 ? 'bg-accent' : 'bg-white/20',
                    )}
                  />
                </div>
              ))}
            </dl>
          </div>

          {/* Интерактивный переключатель сценария 20 / 35 / 50 */}
          <div className="mt-6 rounded-[1.5rem] bg-surface p-6 shadow-soft ring-1 ring-line sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow text-accent">Сценарный расчёт целевой базы</p>
              <SourceTag status="Гипотеза" source="сценарное допущение чувствительности" />
            </div>

            <div role="radiogroup" aria-label="Доля сегмента от 176 900 учащихся" className="mt-5 grid grid-cols-3 gap-2.5">
              {MARKET_SCENARIO_SHARES.map((s) => {
                const active = s.percent === scenario.percent
                return (
                  <button
                    key={s.percent}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedPercent(s.percent)}
                    className={cn(
                      'flex min-h-14 flex-col items-start justify-center rounded-[1rem] px-4 py-3 text-left transition-colors duration-200',
                      active
                        ? 'bg-ink text-white'
                        : 'bg-paper text-ink ring-1 ring-line hover:bg-paper-deep',
                    )}
                  >
                    <span className={cn('num text-lg font-bold', active ? 'text-reserve' : 'text-accent')}>
                      {s.percent}%
                    </span>
                    <span className={cn('num text-[0.8125rem]', active ? 'text-white/80' : 'text-ink-3')}>
                      {formatNumber(s.capacity)} чел.
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Результат выбранного сценария */}
            <div className="mt-6 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
              <div>
                <p className="text-[0.8125rem] font-semibold text-ink-3">{scenario.label}</p>
                <p className="type-stat num mt-1 text-ink">{formatNumber(scenario.capacity)}</p>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-ink-2">{scenario.note}</p>
              </div>

              <div className="space-y-4 rounded-[1.25rem] bg-paper p-5 ring-1 ring-line">
                <div>
                  <p className="text-[0.8125rem] text-ink-3">План пилота: 300 открытых счетов</p>
                  <p className="num mt-0.5 text-xl font-bold text-accent">
                    {formatPercent(pilotAccountsShare, 2)} от {formatNumber(scenario.capacity)}
                  </p>
                </div>
                <div className="border-t border-line pt-3">
                  <p className="text-[0.8125rem] text-ink-3">План активации: 210 первых взносов</p>
                  <p className="num mt-0.5 text-xl font-bold text-growth-ink">
                    {formatPercent(pilotActivationsShare, 2)} от {formatNumber(scenario.capacity)}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-5 border-t border-line pt-4 text-[0.875rem] leading-relaxed text-ink-3">
              {MARKET_CAPACITY.boundaryWarning}
            </p>
          </div>
        </Reveal>

        {/* Правая часть: крупное фото 09.jpg (5 колонок) */}
        <Reveal delay={120} className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <PhotoFrame
              src={PHOTOS['09']}
              alt={PHOTO_ALTS['09']}
              ratio="4/5"
              position="50% 25%"
              meta="Сцена 09 · Минск"
              caption="Аудитория пилота — совершеннолетние учащиеся Минска, у которых уже есть стипендия или подработка и регулярные расходы на неделю."
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default MarketCapacitySection
