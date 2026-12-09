import { AlertCircle } from 'lucide-react'
import { RESEARCH_METHOD_NOTE, SAMPLE_FUNNEL } from '@/data/research'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatNumber, formatPercent } from '@/components/ui/format'

/**
 * Воронка отбора респондентов (115 → 107 → 48 → 40 → 19)
 * с честной пометкой про доступную неслучайную выборку.
 */
export function SampleFunnelSection() {
  const topCount = SAMPLE_FUNNEL[0]?.count ?? 115

  return (
    <section id="sample" aria-labelledby="research-title" className="shell section-y-tight pt-10 md:pt-14">
      <SectionHeader
        id="research-title"
        as="h1"
        index="01"
        chapter="Исследование аудитории"
        title="Спрос изнутри: 48 учащихся Минска"
        lead={
          <>
            Первичный опрос проводился с 25 ноября по 2 декабря 2026 года (анкетный опрос через студенческие
            Telegram-чаты и личный устный опрос по единому бланку). Из{' '}
            {formatNumber(RESEARCH_METHOD_NOTE.totalRecords)} анкет до целевой минской подвыборки дошли{' '}
            <span className="num font-semibold text-ink">48</span> человек.
          </>
        }
        status="Опрос"
        source="25.11–02.12.2026 · доступная выборка"
      />

      {/* Воронка выборки */}
      <Reveal className="mt-14 lg:mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="eyebrow text-accent">Воронка отбора</p>
            <h2 className="type-h3 mt-2">От 115 записей анкеты до 19 готовых к пробе с доходом</h2>
          </div>
          <SourceTag status="Опрос" source="IBM SPSS Statistics · N = 115 → 48 → 19" />
        </div>

        <ol className="mt-6 divide-y divide-line border-b border-line">
          {SAMPLE_FUNNEL.map((stage, idx) => {
            const widthPct = Math.max(18, Math.round((stage.count / topCount) * 100))
            const prevCount = idx > 0 ? SAMPLE_FUNNEL[idx - 1].count : null
            const shareOfPrev = prevCount ? (stage.count / prevCount) * 100 : 100
            const isTarget = stage.count === 48 || stage.count === 19

            return (
              <li key={stage.label} className="grid items-center gap-4 py-6 md:grid-cols-12 md:gap-8">
                {/* Число и шаг */}
                <div className="flex items-baseline gap-4 md:col-span-3">
                  <span className="num text-xs font-semibold text-ink-3">0{idx + 1}</span>
                  <div>
                    <p className="type-stat-sm num text-ink">{formatNumber(stage.count)}</p>
                    {prevCount ? (
                      <p className="num mt-1 text-[0.8125rem] text-ink-3">
                        {formatPercent(shareOfPrev, 1)} от шага 0{idx}
                      </p>
                    ) : (
                      <p className="mt-1 text-[0.8125rem] text-ink-3">исходный сбор</p>
                    )}
                  </div>
                </div>

                {/* Пропорциональная полоса и описание */}
                <div className="md:col-span-9">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[1.0625rem] font-semibold text-ink">{stage.label}</h3>
                    <SourceTag status={stage.status} />
                  </div>

                  {/* Полоса пропорции */}
                  <div
                    aria-hidden="true"
                    className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-paper-deep"
                  >
                    <div
                      className={
                        isTarget
                          ? 'h-full rounded-full bg-accent transition-[width] duration-500 ease-out-soft'
                          : 'h-full rounded-full bg-obsidian/85 transition-[width] duration-500 ease-out-soft'
                      }
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>

                  <p className="mt-3 max-w-[66ch] text-[0.9375rem] leading-relaxed text-ink-2">
                    {stage.description}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>

        {/* Честная оговорка по методу отбора */}
        <div className="mt-8 flex items-start gap-3.5 rounded-[1.25rem] bg-paper-deep/80 px-5 py-4 ring-1 ring-line">
          <AlertCircle size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" />
          <div className="text-[0.9375rem] leading-relaxed text-ink-2">
            <span className="font-semibold text-ink">{RESEARCH_METHOD_NOTE.samplingKind}. </span>
            {RESEARCH_METHOD_NOTE.honestLimitation}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default SampleFunnelSection
