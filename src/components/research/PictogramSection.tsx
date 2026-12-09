'use client'

import { useState } from 'react'
import { BarChart3, CheckCircle2, HelpCircle, Users } from 'lucide-react'
import {
  PICTOGRAM_STATS,
  RESEARCH_METHOD_NOTE,
  SURVEY_BENEFIT_FORM_Q22,
  SURVEY_FEATURE_PREFERENCES_Q20,
} from '@/data/research'
import { cn } from '@/components/ui/cn'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatNumber, formatPercent } from '@/components/ui/format'

type SliceColor = 'cobalt' | 'amber' | 'muted'

interface PersonCell {
  index: number
  color: SliceColor
  label: string
}

function buildCells(stat: (typeof PICTOGRAM_STATS)[number]): PersonCell[] {
  const cells: PersonCell[] = []
  let idx = 0
  for (const slice of stat.breakdown) {
    for (let i = 0; i < slice.count; i++) {
      cells.push({ index: idx++, color: slice.color, label: slice.label })
    }
  }
  return cells
}

const SLICE_STYLE: Record<SliceColor, { cell: string; legend: string; marker: 'solid' | 'ring' | 'dash' }> = {
  cobalt: {
    cell: 'bg-accent text-obsidian shadow-[inset_0_0_0_1px_rgb(5_9_8/0.25)]',
    legend: 'bg-accent',
    marker: 'solid',
  },
  amber: {
    cell: 'bg-reserve text-obsidian shadow-[inset_0_0_0_1px_rgb(5_9_8/0.25)]',
    legend: 'bg-reserve ring-1 ring-white/20',
    marker: 'ring',
  },
  muted: {
    cell: 'bg-paper-deep text-ink-3 shadow-[inset_0_0_0_1px_rgb(15_28_63/0.14)]',
    legend: 'bg-paper-deep ring-1 ring-line-strong',
    marker: 'dash',
  },
}

/** Рисунок 1 человека (фигура-глиф), различается и формой/контуром при muted. */
function PersonGlyph({ color }: { color: SliceColor }) {
  const isMuted = color === 'muted'
  const isAmber = color === 'amber'
  return (
    <svg aria-hidden="true" viewBox="0 0 20 24" className="h-5 w-4 sm:h-6 sm:w-5">
      <circle
        cx="10"
        cy="6.5"
        r="3.2"
        fill={isMuted ? 'none' : 'currentColor'}
        stroke="currentColor"
        strokeWidth={isMuted ? 1.5 : 0}
      />
      <path
        d="M4.2 19.5c0-3.2 2.6-5.4 5.8-5.4s5.8 2.2 5.8 5.4"
        fill={isMuted ? 'none' : 'currentColor'}
        stroke="currentColor"
        strokeWidth={isMuted || isAmber ? 1.6 : 0}
        strokeLinecap="round"
        strokeDasharray={isMuted ? '2.2 2' : undefined}
      />
    </svg>
  )
}

/**
 * Живые пиктограммные диаграммы (1 человек = 1 знак) + открытый блок методики IBM SPSS Statistics.
 */
export function PictogramSection() {
  const [activeId, setActiveId] = useState<string>(PICTOGRAM_STATS[0].id)
  const active = PICTOGRAM_STATS.find((s) => s.id === activeId) ?? PICTOGRAM_STATS[0]
  const cells = buildCells(active)
  const pct = (active.numerator / active.denominator) * 100

  return (
    <section id="spss" aria-labelledby="pictogram-title" className="shell section-y-tight">
      <SectionHeader
        id="pictogram-title"
        index="02"
        chapter="Живая пиктограмма"
        title="Один человек — один знак в сетке"
        lead="Переключайте ключевые вопросы анкеты: каждый символ показывает реального респондента минской подвыборки, без сглаживания."
        status="Опрос"
        source="Q5, Q8, Q15, Q19 · N = 48 (40 с доходом)"
      />

      <Reveal className="mt-12 rounded-[2rem] bg-surface p-6 shadow-float ring-1 ring-line sm:p-8 lg:p-10">
        {/* Переключатель показателей */}
        <div
          role="tablist"
          aria-label="Показатели опроса учащихся Минска"
          className="flex flex-wrap gap-2 border-b border-line pb-6"
        >
          {PICTOGRAM_STATS.map((item) => {
            const selected = item.id === active.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 text-left text-[0.875rem] font-semibold transition-colors duration-200',
                  selected
                    ? 'bg-ink text-white'
                    : 'bg-paper text-ink-2 ring-1 ring-line hover:bg-paper-deep hover:text-ink',
                )}
              >
                <span className={cn('num font-bold', selected ? 'text-reserve' : 'text-accent')}>
                  {item.numerator}/{item.denominator}
                </span>
                <span className="line-clamp-1">{item.title}</span>
              </button>
            )
          })}
        </div>

        {/* Основная раскладка: пиктограмма слева (7) + расшифровка справа (5) */}
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="eyebrow text-ink-3">{active.subtitle}</p>
                <h3 className="type-h3 mt-2">{active.title}</h3>
              </div>
              <SourceTag status={active.status} source={`N = ${active.denominator}`} />
            </div>

            {/* Сетка 48 (или 40) пиктограмм: 8 колонок на десктопе, 6 на мобильном */}
            <div
              role="img"
              aria-label={`${active.title}: ${active.numerator} из ${active.denominator} (${formatPercent(pct, 1)})`}
              className="mt-6 grid grid-cols-6 gap-2 sm:grid-cols-8 sm:gap-2.5"
            >
              {cells.map((cell) => (
                <div
                  key={`${active.id}-${cell.index}`}
                  title={`Респондент №${cell.index + 1}: ${cell.label}`}
                  className={cn(
                    'flex aspect-square items-center justify-center rounded-[0.625rem] transition-transform duration-300 ease-out-soft',
                    SLICE_STYLE[cell.color].cell,
                  )}
                >
                  <PersonGlyph color={cell.color} />
                </div>
              ))}
            </div>

            <p className="mt-4 text-[0.8125rem] text-ink-3">
              1 ячейка = 1 учащийся Минска. Всего отображено{' '}
              <span className="num font-semibold text-ink">{active.denominator}</span>{' '}
              {active.denominator === 40 ? 'респондентов с доходом или стипендией' : 'респондентов подвыборки'}.
            </p>
          </div>

          {/* Правая панель: крупная цифра, разбивка и SPSS */}
          <div className="flex min-w-0 flex-col justify-between gap-6 lg:col-span-5 lg:border-l lg:border-line lg:pl-8">
            <div>
              <div className="flex items-baseline gap-4">
                <p className="type-stat num text-ink">
                  {active.numerator}
                  <span className="text-[0.48em] font-semibold text-ink-3">/{active.denominator}</span>
                </p>
                <span className="num rounded-full bg-paper-deep px-3 py-1 text-sm font-semibold text-accent">
                  {formatPercent(pct, 1)}
                </span>
              </div>

              {/* Разбивка с формой и цветом */}
              <ul className="mt-6 space-y-3 border-t border-line pt-5">
                {active.breakdown.map((slice) => {
                  const st = SLICE_STYLE[slice.color]
                  return (
                    <li key={slice.label} className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={cn('mt-1.5 size-3.5 shrink-0 rounded-[4px]', st.legend)}
                        />
                        <span className="text-[0.9375rem] leading-snug text-ink-2">{slice.label}</span>
                      </div>
                      <span className="num shrink-0 text-[0.9375rem] font-semibold text-ink">
                        {slice.count} <span className="text-ink-3">({formatPercent((slice.count / active.denominator) * 100, 1)})</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Вывод SPSS по текущему вопросу */}
            <div className="rounded-[1.25rem] bg-paper p-5 ring-1 ring-line">
              <div className="flex items-center gap-2 text-ink">
                <BarChart3 size={16} strokeWidth={1.75} className="text-accent" />
                <p className="eyebrow">Выгрузка {RESEARCH_METHOD_NOTE.software}</p>
              </div>
              <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-2">{active.spssNote}</p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Открытый блок методики IBM SPSS Statistics + предпочтения Q20 / Q22 */}
      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <Reveal className="min-w-0 rounded-[1.5rem] bg-paper-deep/75 p-6 ring-1 ring-line sm:p-8 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users size={18} strokeWidth={1.75} className="text-accent" />
              <h3 className="type-h3">{RESEARCH_METHOD_NOTE.title}</h3>
            </div>
            <SourceTag status={RESEARCH_METHOD_NOTE.status} source={RESEARCH_METHOD_NOTE.software} />
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-4 text-[0.875rem]">
            <div>
              <dt className="text-ink-3">Даты сбора</dt>
              <dd className="num mt-1 font-semibold text-ink">{RESEARCH_METHOD_NOTE.dates}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Инструмент расчёта</dt>
              <dd className="mt-1 font-semibold text-ink">{RESEARCH_METHOD_NOTE.software}</dd>
            </div>
          </dl>

          <p className="mt-5 text-[0.875rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
            Применённые процедуры анализа
          </p>
          <ul className="mt-3 space-y-2.5">
            {RESEARCH_METHOD_NOTE.procedures.map((proc) => (
              <li key={proc} className="flex items-start gap-2.5 text-[0.9375rem] leading-relaxed text-ink-2">
                <CheckCircle2 size={16} strokeWidth={1.75} className="mt-1 shrink-0 text-growth-ink" />
                <span>{proc}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-start gap-2.5 border-t border-line pt-4 text-[0.875rem] leading-relaxed text-ink-2">
            <HelpCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" />
            <p>{RESEARCH_METHOD_NOTE.honestLimitation}</p>
          </div>
        </Reveal>

        {/* Q20 + Q22: какие функции и какую форму выгоды выбирают учащиеся */}
        <Reveal delay={100} className="min-w-0 rounded-[1.5rem] bg-surface p-6 ring-1 ring-line sm:p-8 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow text-accent">Запрос к продукту · Q20 и Q22</p>
            <SourceTag status="Опрос" source="N = 48" />
          </div>
          <h3 className="type-h3 mt-2">Какие функции и форма выгоды важнее</h3>

          <div className="mt-6">
            <p className="text-[0.8125rem] font-semibold text-ink-3">
              Q20 · Желаемые функции (до 2 вариантов ответа)
            </p>
            <ul className="mt-3 space-y-2.5">
              {SURVEY_FEATURE_PREFERENCES_Q20.map((row) => {
                const width = (row.count / row.denominator) * 100
                return (
                  <li key={row.label} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                      <span className="text-ink">{row.label}</span>
                      <span className="num shrink-0 font-semibold text-ink">
                        {row.count} <span className="text-ink-3">({formatPercent(width, 1)})</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-paper-deep">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${width}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="mt-7 border-t border-line pt-5">
            <p className="text-[0.8125rem] font-semibold text-ink-3">
              Q22 · Предпочтительная форма стартового бонуса (одиночный выбор)
            </p>
            <ul className="mt-3 space-y-2">
              {SURVEY_BENEFIT_FORM_Q22.map((row) => {
                const width = (row.count / row.denominator) * 100
                return (
                  <li key={row.label} className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                    <span className="text-ink-2">{row.label}</span>
                    <span className="num shrink-0 font-semibold text-ink">
                      {row.count}/{formatNumber(row.denominator)} · {formatPercent(width, 1)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default PictogramSection
