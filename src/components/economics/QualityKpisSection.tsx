import { OctagonAlert, ShieldCheck } from 'lucide-react'
import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { MODEL_EXPLANATION, QUALITY_KPIS } from '@/data/economics'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

/**
 * Дашборд KPI качества пилота и явные стоп-критерии.
 */
export function QualityKpisSection() {
  return (
    <section id="kpi" aria-labelledby="kpi-title" className="bg-ink py-20 text-white md:py-28">
      <div className="shell">
        <SectionHeader
          id="kpi-title"
          index="03"
          chapter="Контроль качества и стоп-критерии"
          title="По каким метрикам пилот признаётся успешным — или останавливается"
          lead="В пилоте оценивается не количество регистраций, а сохранность сбережений D30, качество расчёта резерва, 0 двойных списаний и подтверждённая банком экономика."
          status="Гипотеза"
          source="KPI пилота · целевые ориентиры и правила остановки"
          tone="dark"
        />

        {/* Правило учёта средств и 3 общих стоп-критерия + фото 15.jpg */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-center">
          <Reveal className="space-y-5 lg:col-span-7">
            <div className="rounded-[1.5rem] bg-white/5 p-6 ring-1 ring-white/15">
              <div className="flex items-center gap-2.5 text-reserve">
                <ShieldCheck size={18} strokeWidth={1.75} />
                <p className="eyebrow">Граница выручки MyCap</p>
              </div>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/85">
                {MODEL_EXPLANATION.revenueRule}
              </p>
            </div>

            <div className="rounded-[1.5rem] bg-deficit/15 p-6 ring-1 ring-deficit/45">
              <div className="flex items-center gap-2.5 text-reserve">
                <OctagonAlert size={18} strokeWidth={1.75} />
                <p className="eyebrow">Стоп-критерии пилота</p>
              </div>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-white">
                {MODEL_EXPLANATION.stopRule}
              </p>
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-5">
            <PhotoFrame
              src={PHOTOS['15']}
              alt={PHOTO_ALTS['15']}
              ratio="4/3"
              position="50% 40%"
              tone="dark"
              meta="Сцена 15 · Контроль пилота"
              caption="Чёткие критерии остановки фиксируются до старта: при двойных списаниях или неподтверждении ставки банка пилот не масштабируется."
            />
          </Reveal>
        </div>

        {/* Таблица-индекс всех 7 KPI качества */}
        <div className="mt-14 divide-y divide-white/15 border-y border-white/15">
          {QUALITY_KPIS.map((kpi) => (
            <Reveal key={kpi.id} className="grid gap-4 py-6 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[1.0625rem] font-semibold text-white">{kpi.title}</h3>
                </div>
                <p className="num mt-2 text-[0.9375rem] font-bold text-reserve">{kpi.target}</p>
                <SourceTag status={kpi.status} tone="dark" className="mt-3" />
              </div>

              <div className="md:col-span-4">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-white/55">
                  Как измеряется
                </p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-white/80">{kpi.formula}</p>
              </div>

              <div className="md:col-span-4">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-[#FF8A75]">
                  Условие пересмотра / стоп
                </p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-white/90">{kpi.stopCriteria}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Дальнейший переход к квесту и презентации */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-[52ch] text-[0.9375rem] text-white/75">
            Проверьте механику личного резерва и групповой цели своими руками в квесте на троих.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/simulator" variant="onDark">
              Пройти квест «Поездка»
            </ButtonLink>
            <ButtonLink href="/presentation" variant="ghostDark">
              Режим презентации
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export default QualityKpisSection
