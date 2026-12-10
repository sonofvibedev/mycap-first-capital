import { AlertTriangle } from 'lucide-react'
import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { PARTNER_HYPOTHESES, PEST_FACTORS, SWOT_MATRIX } from '@/data/marketing'
import { cn } from '@/components/ui/cn'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

const QUADRANT_ACCENT = {
  S: 'border-t-4 border-growth',
  W: 'border-t-4 border-deficit',
  O: 'border-t-4 border-accent',
  T: 'border-t-4 border-ink',
} as const

/**
 * Экосистема партнёров (явная метка «Гипотезы пилота»), SWOT-матрица и PEST-таблица.
 */
export function EcosystemSwotPestSection() {
  return (
    <>
      {/* ---------- 05. Экосистема партнёров ---------- */}
      <section id="partners" aria-labelledby="partners-title" className="shell section-y-tight">
        <SectionHeader
          id="partners-title"
          index="05"
          chapter="Экосистема партнёров"
          title="Четыре стороны, без которых пилот не запускается"
          lead="Роли банка, вуза, работодателя и торговых точек сформулированы как проверяемые гипотезы пилота: переговоры и интервью с организациями ещё предстоят."
          status="Гипотеза"
          source="Гипотезы пилота · интервью предстоят"
        />

        {/* Честное предупреждение про гипотезы */}
        <div className="mt-8 flex items-start gap-3.5 rounded-[1.25rem] bg-reserve/45 px-5 py-4 ring-1 ring-white/15">
          <AlertTriangle size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink" />
          <p className="text-[0.9375rem] leading-relaxed text-ink">
            <span className="font-bold">Гипотезы пилота:</span> ни с одним банком, вузом, работодателем или торговой сетью
            договоры и интервью на этапе защиты ещё не проводились. Каждая карточка фиксирует метрику и риск для переговоров.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* 4 партнёра в редакционной сетке (7 колонок) */}
          <div className="min-w-0 divide-y divide-line border-y border-line lg:col-span-7">
            {PARTNER_HYPOTHESES.map((partner, idx) => (
              <Reveal key={partner.id} delay={idx * 60} className="py-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-reserve/65 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-obsidian">
                    Гипотеза пилота
                  </span>
                  <SourceTag status={partner.status} />
                </div>

                <h3 className="type-h3 mt-3">{partner.role}</h3>

                <dl className="mt-4 space-y-3 text-[0.9375rem]">
                  <div>
                    <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-ink-3">
                      Зачем партнёру
                    </dt>
                    <dd className="mt-0.5 leading-relaxed text-ink-2">{partner.benefit}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-ink-3">
                      Что измеряем в пилоте
                    </dt>
                    <dd className="mt-0.5 leading-relaxed text-ink">{partner.metric}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-deficit-ink">
                      Ключевой риск
                    </dt>
                    <dd className="mt-0.5 leading-relaxed text-ink-2">{partner.risk}</dd>
                  </div>
                </dl>

                <p className="mt-3 text-[0.8125rem] text-ink-3">{partner.hypothesisNote}</p>
              </Reveal>
            ))}
          </div>

          {/* Крупное фото 13.jpg (5 колонок) */}
          <Reveal delay={120} className="lg:sticky lg:top-28 lg:col-span-5">
            <PhotoFrame
              src={PHOTOS['13']}
              alt={PHOTO_ALTS['13']}
              ratio="4/5"
              position="50% 35%"
              meta="Сцена 13 · Партнёрская выгода"
              caption="Студент выбирает между скидкой 20 BYN у торгового партнёра и выплатой 16 BYN на счёт — экономика напрямую зависит от условий партнёров."
            />
          </Reveal>
        </div>
      </section>

      {/* ---------- 06. SWOT-матрица ---------- */}
      <section id="swot" aria-labelledby="swot-title" className="shell section-y-tight">
        <SectionHeader
          id="swot-title"
          index="06"
          chapter="SWOT-анализ"
          title="Сильные стороны, ограничения и риски проекта"
          status="Гипотеза"
          source="синтез опроса 48 студентов, финмодели и правовой рамки"
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {SWOT_MATRIX.map((item, idx) => (
            <Reveal
              key={item.quadrant}
              delay={idx * 60}
              className={cn(
                'rounded-[1.5rem] bg-surface p-6 ring-1 ring-line sm:p-7',
                QUADRANT_ACCENT[item.quadrant],
              )}
            >
              <div className="flex items-baseline gap-3">
                <span className="num text-xl font-extrabold text-ink">{item.quadrant}</span>
                <h3 className="type-h3">{item.title}</h3>
              </div>
              <ul className="mt-4 space-y-3 border-t border-line pt-4">
                {item.points.map((pt) => (
                  <li key={pt} className="text-[0.9375rem] leading-relaxed text-ink-2">
                    {pt}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- 07. PESTEL-анализ (тёмная контрастная глава, 6 факторов) ---------- */}
      <section id="pest" aria-labelledby="pest-title" className="mt-12 bg-ink py-20 text-white md:py-24">
        <div className="shell">
          <SectionHeader
            id="pest-title"
            index="07"
            chapter="PESTEL-среда"
            title="Шесть факторов внешней среды и ответ в конструкции пилота"
            lead="Каждый фактор среды (политика, экономика, общество, технологии, экология/ESG и право РБ) закрыт конкретным проектным ограничением до запуска."
            status="Гипотеза"
            source="БК РБ ст. 121/197 · Законы № 99-З, № 164-З, № 225-З · НБРБ"
            tone="dark"
          />

          <div className="mt-12 divide-y divide-white/15 border-y border-white/15">
            {PEST_FACTORS.map((row) => (
              <Reveal key={row.factor} className="grid gap-5 py-7 md:grid-cols-12 md:gap-8">
                <div className="flex items-center gap-3 md:col-span-3">
                  <span className="num inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-base font-extrabold text-accent ring-1 ring-accent/35">
                    {row.codeLabel ?? row.factor}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[1.0625rem] font-semibold text-white">{row.title}</h3>
                    {row.impact ? (
                      <span className="mt-0.5 inline-block text-[0.75rem] font-bold text-reserve">
                        Влияние: {row.impact}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="md:col-span-5">
                  <p className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-white/55">
                    Риск или драйвер среды
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-white/80">{row.riskOrDriver}</p>
                </div>
                <div className="md:col-span-4">
                  <p className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-reserve">
                    Ответ пилота
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-white">{row.pilotResponse}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-[52ch] text-[0.9375rem] text-white/75">
              Следующий шаг — смета пилота на 300 счетов и помесячная финансовая модель на 60 месяцев.
            </p>
            <ButtonLink href="/economics" variant="onDark">
              Экономика и модель 60 мес.
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}

export default EcosystemSwotPestSection
