'use client'

import { useState } from 'react'
import { Check, ChevronDown, Minus, X } from 'lucide-react'
import { COMPETITORS, COMPETITOR_CRITERIA, MACRO_STATS } from '@/data/research'
import type { ComparisonCell, CompetitorCriterion } from '@/data/types'
import { cn } from '@/components/ui/cn'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

const CRITERION_LABELS: Record<CompetitorCriterion, string> = {
  custody: 'Хранение денег',
  groupMechanics: 'Групповая цель',
  reserveCheck: 'Учёт резерва',
  entryBarrier: 'Барьер входа',
  verdict: 'Итог',
}

const STATUS_META: Record<
  ComparisonCell['status'],
  { label: string; pillClass: string; icon: typeof Check }
> = {
  yes: {
    label: 'Есть',
    pillClass: 'bg-growth-soft text-growth-ink ring-1 ring-growth/20',
    icon: Check,
  },
  partial: {
    label: 'Частично',
    pillClass: 'bg-reserve-soft text-reserve-ink ring-1 ring-reserve/40',
    icon: Minus,
  },
  no: {
    label: 'Нет',
    pillClass: 'bg-deficit-soft text-deficit-ink ring-1 ring-deficit/20',
    icon: X,
  },
}

function StatusCell({
  cell,
  showDetail,
  highlight,
}: {
  cell: ComparisonCell
  showDetail: boolean
  highlight?: boolean
}) {
  const meta = STATUS_META[cell.status]
  const Icon = meta.icon
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'inline-flex size-5 shrink-0 items-center justify-center rounded-full',
            meta.pillClass,
          )}
          aria-label={meta.label}
          title={meta.label}
        >
          <Icon size={12} strokeWidth={2.4} aria-hidden="true" />
        </span>
        <span className={cn('text-[0.875rem] leading-snug', highlight ? 'font-bold text-ink' : 'font-semibold text-ink')}>
          {cell.shortLabel}
        </span>
      </div>
      {showDetail ? (
        <p className="pl-7 text-[0.8125rem] leading-relaxed text-ink-2">{cell.detail}</p>
      ) : null}
    </div>
  )
}

/**
 * Тёмная секция макрофона НБРБ + антислоп сравнительная матрица конкурентов (адаптивна под 375px).
 */
export function MacroAndCompetitorsSection() {
  const [showAllDetails, setShowAllDetails] = useState(false)
  const [expandedRows, setExpandedRows] = useState<Set<string>>(() => new Set(['MyCap «Первый капитал»']))

  const isRowExpanded = (name: string) => showAllDetails || expandedRows.has(name)

  const toggleRow = (name: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  return (
    <>
      {/* ---------- 04. Макрофон НБРБ (тёмный ритм bg-ink) ---------- */}
      <section aria-labelledby="macro-title" className="bg-ink py-20 text-white md:py-28">
        <div className="shell">
          <SectionHeader
            id="macro-title"
            index="04"
            chapter="Макросреда Беларуси"
            title="Цифровые платежи привычны, сбережения растут"
            lead="Внешняя статистика НБРБ подтверждает привычность безналичных расчётов и интерес к рублёвым накоплениям, но не заменяет проверки спроса в пилоте."
            status="Статистика"
            source="Национальный банк РБ · ГСУ г. Минска"
            tone="dark"
          />

          <div className="mt-14 grid gap-8 border-t border-white/15 pt-10 md:grid-cols-3 md:gap-10">
            {MACRO_STATS.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 80} className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="num text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
                      {item.period}
                    </span>
                    <SourceTag status="Статистика" tone="dark" />
                  </div>
                  <p className="type-stat-sm num mt-4 text-white">{item.value}</p>
                  {item.delta ? (
                    <p className="num mt-2 text-[0.9375rem] font-semibold text-reserve">{item.delta}</p>
                  ) : null}
                  <h3 className="mt-4 text-[1.0625rem] font-semibold text-white">{item.metric}</h3>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-white/70">{item.note}</p>
                </div>
                <p className="mt-5 border-t border-white/10 pt-3 text-[0.8125rem] text-white/55">
                  Источник: {item.source}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 05. Сравнительная матрица конкурентов ---------- */}
      <section id="competitors" aria-labelledby="competitors-title" className="shell section-y">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            id="competitors-title"
            index="05"
            chapter="Сравнение альтернатив"
            title="Чем MyCap отличается от копилок и ручного учёта"
            lead="Ключевая разница считывается по статусам: предварительный расчёт личного резерва и общая шкала без раскрытия чужого баланса. Нажмите на любую строку для подробностей."
            status="Гипотеза"
            source="анализ открытых условий БСБ, Оплати, Альфа-Банка"
          />
        </div>

        {/* Легенда статусов и переключатель пояснений */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
          <div className="flex flex-wrap items-center gap-4 text-[0.8125rem] font-medium text-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-growth-soft text-growth-ink ring-1 ring-growth/20">
                <Check size={12} strokeWidth={2.4} aria-hidden="true" />
              </span>
              Реализовано
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-reserve-soft text-reserve-ink ring-1 ring-reserve/40">
                <Minus size={12} strokeWidth={2.4} aria-hidden="true" />
              </span>
              Частично / с условием
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-deficit-soft text-deficit-ink ring-1 ring-deficit/20">
                <X size={12} strokeWidth={2.4} aria-hidden="true" />
              </span>
              Отсутствует
            </span>
          </div>

          <button
            type="button"
            aria-pressed={showAllDetails}
            onClick={() => setShowAllDetails((v) => !v)}
            className={cn(
              'inline-flex min-h-[36px] items-center gap-2 rounded-full px-3.5 text-[0.8125rem] font-semibold transition-colors',
              showAllDetails
                ? 'bg-ink text-white'
                : 'bg-paper text-ink ring-1 ring-line hover:bg-paper-deep',
            )}
          >
            {showAllDetails ? 'Свернуть пояснения' : 'Показать все пояснения'}
          </button>
        </div>

        {/* Десктопная структурированная матрица */}
        <Reveal className="mt-5 hidden md:block">
          <div className="overflow-x-auto rounded-[1.5rem] bg-surface shadow-soft ring-1 ring-line">
            <table className="w-full min-w-[56rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-line-strong bg-paper-deep/75 text-[0.75rem] font-bold uppercase tracking-[0.1em] text-ink-3">
                  <th className="sticky left-0 z-10 w-[14.5rem] bg-paper-deep px-5 py-4">
                    Инструмент
                  </th>
                  {COMPETITOR_CRITERIA.map((key) => (
                    <th key={key} className="px-4 py-4">
                      {CRITERION_LABELS[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPETITORS.map((row, rowIdx) => {
                  const expanded = isRowExpanded(row.name)
                  return (
                    <tr
                      key={row.name}
                      className={cn(
                        'align-top transition-colors',
                        row.isMyCap
                          ? 'bg-accent-soft/55'
                          : rowIdx % 2 === 0
                            ? 'bg-surface hover:bg-paper/70'
                            : 'bg-paper/45 hover:bg-paper/85',
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          'sticky left-0 z-10 px-5 py-4 text-left font-bold text-ink',
                          row.isMyCap
                            ? 'border-l-4 border-accent bg-accent-soft/90'
                            : rowIdx % 2 === 0
                              ? 'bg-surface'
                              : 'bg-surface-soft',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => toggleRow(row.name)}
                          aria-expanded={expanded}
                          className="group flex w-full items-start justify-between gap-2 text-left"
                        >
                          <span className="space-y-1">
                            <span className="block text-[0.9375rem] leading-snug text-ink group-hover:text-accent">
                              {row.name}
                            </span>
                            {row.isMyCap ? (
                              <span className="inline-flex rounded-full bg-accent px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-[0.08em] text-obsidian">
                                Решение MyCap
                              </span>
                            ) : null}
                          </span>
                          <ChevronDown
                            size={15}
                            strokeWidth={2}
                            aria-hidden="true"
                            className={cn(
                              'mt-1 shrink-0 text-ink-3 transition-transform duration-200',
                              expanded && 'rotate-180 text-accent',
                            )}
                          />
                        </button>
                      </th>
                      {COMPETITOR_CRITERIA.map((key) => (
                        <td key={key} className="px-4 py-4">
                          <StatusCell
                            cell={row.criteria[key]}
                            showDetail={expanded}
                            highlight={row.isMyCap}
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Мобильный карточный стек (без горизонтального скролла) */}
        <div className="mt-6 space-y-4 md:hidden">
          {COMPETITORS.map((row) => {
            const expanded = isRowExpanded(row.name)
            return (
              <article
                key={row.name}
                className={cn(
                  'rounded-[1.25rem] p-5 ring-1',
                  row.isMyCap
                    ? 'border-t-4 border-accent bg-accent-soft/45 ring-accent/30 shadow-soft'
                    : 'bg-surface ring-line',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[1.0625rem] font-bold text-ink">{row.name}</h3>
                    {row.isMyCap ? (
                      <span className="mt-1 inline-flex rounded-full bg-accent px-2.5 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-obsidian">
                        Решение MyCap
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleRow(row.name)}
                    aria-expanded={expanded}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-paper px-3 text-[0.75rem] font-semibold text-ink-2 ring-1 ring-line"
                  >
                    {expanded ? 'Скрыть' : 'Детали'}
                    <ChevronDown
                      size={14}
                      strokeWidth={2}
                      className={cn('transition-transform', expanded && 'rotate-180')}
                    />
                  </button>
                </div>

                <dl className="mt-4 grid gap-3 border-t border-line pt-4">
                  {COMPETITOR_CRITERIA.map((key) => (
                    <div key={key} className="space-y-1">
                      <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                        {CRITERION_LABELS[key]}
                      </dt>
                      <dd>
                        <StatusCell
                          cell={row.criteria[key]}
                          showDetail={expanded}
                          highlight={row.isMyCap}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            )
          })}
        </div>

        {/* Переход дальше */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <p className="max-w-[54ch] text-[0.9375rem] text-ink-2">
            Дальше — как выводы опроса превращаются в комплекс 7P, карту процесса, каналы привлечения и ABC-анализ бонусов.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/marketing" variant="primary">
              Маркетинг и ABC-анализ
            </ButtonLink>
            <ButtonLink href="/materials" variant="secondary">
              Скачать анкету и SPSS
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

export default MacroAndCompetitorsSection
