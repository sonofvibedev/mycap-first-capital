'use client'

import { useState } from 'react'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { SEVEN_P } from '@/data/marketing'
import { cn } from '@/components/ui/cn'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

/**
 * Интерактивный редакционный разбор комплекса 7P (P1–P7).
 */
export function SevenPInteractive() {
  const [activeCode, setActiveCode] = useState<string>(SEVEN_P[0].code)
  const active = SEVEN_P.find((item) => item.code === activeCode) ?? SEVEN_P[0]

  return (
    <section aria-labelledby="marketing-title" className="shell section-y-tight pt-10 md:pt-14">
      <SectionHeader
        id="marketing-title"
        as="h1"
        index="01"
        chapter="Комплекс маркетинга 7P"
        title="Архитектура услуги: от формулы расчёта до квитанции"
        lead="Для финансовой услуги критичны не только продукт и цена, но и люди, шаги процесса и материальные свидетельства — что именно видит студент до и после перевода."
        status="Гипотеза"
        source="7P · опора на опрос N = 48 и правовые рамки РБ"
      />

      <Reveal className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Левый индекс P1–P7 */}
        <div
          role="tablist"
          aria-label="Элементы комплекса маркетинга 7P"
          className="min-w-0 divide-y divide-line border-y border-line lg:col-span-5"
        >
          {SEVEN_P.map((item) => {
            const selected = item.code === active.code
            return (
              <button
                key={item.code}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveCode(item.code)}
                className={cn(
                  'group flex w-full items-center justify-between gap-4 px-3 py-4 text-left transition-colors duration-200 sm:px-4',
                  selected ? 'bg-ink text-white' : 'hover:bg-paper-deep/65',
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-3">
                    <span
                      className={cn(
                        'num text-xs font-bold tracking-[0.1em]',
                        selected ? 'text-reserve' : 'text-accent',
                      )}
                    >
                      {item.code}
                    </span>
                    <span className={cn('text-[1.0625rem] font-semibold', selected ? 'text-white' : 'text-ink')}>
                      {item.titleRu}
                    </span>
                    <span className={cn('text-xs', selected ? 'text-white/60' : 'text-ink-3')}>
                      {item.titleEn}
                    </span>
                  </div>
                  <p
                    className={cn(
                      'mt-1.5 line-clamp-2 text-[0.875rem] leading-snug',
                      selected ? 'text-white/80' : 'text-ink-2',
                    )}
                  >
                    {item.summary}
                  </p>
                </div>
                <ArrowRight
                  size={16}
                  strokeWidth={1.75}
                  className={cn(
                    'shrink-0 transition-transform duration-200',
                    selected ? 'translate-x-0.5 text-reserve' : 'text-ink-3 group-hover:translate-x-0.5',
                  )}
                />
              </button>
            )
          })}
        </div>

        {/* Правая редакционная карточка выбранного P */}
        <div
          role="tabpanel"
          aria-label={`${active.code} ${active.titleRu}`}
          className="min-w-0 rounded-[2rem] bg-surface p-6 shadow-float ring-1 ring-line sm:p-8 lg:sticky lg:top-28 lg:col-span-7 lg:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
            <div className="flex items-baseline gap-3">
              <span className="num rounded-full bg-paper-deep px-3 py-1 text-xs font-bold text-accent">
                {active.code}
              </span>
              <span className="eyebrow text-ink-3">{active.titleEn}</span>
            </div>
            <SourceTag status={active.status} />
          </div>

          <h2 className="type-h2 mt-6">{active.titleRu}</h2>
          <p className="type-lead mt-4 text-ink-2">{active.summary}</p>

          <ul className="mt-7 space-y-3.5 border-t border-line pt-6">
            {active.details.map((detail) => (
              <li key={detail} className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-ink">
                <CheckCircle2 size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-[1.25rem] bg-paper p-5 ring-1 ring-line">
            <p className="eyebrow text-ink-3">Опора и проверка</p>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{active.evidenceNote}</p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default SevenPInteractive
