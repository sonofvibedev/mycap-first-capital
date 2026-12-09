'use client'

import { Check, Minus, ShieldAlert } from 'lucide-react'
import { PARTNER_HYPOTHESES } from '@/data/marketing'
import { COMPETITORS } from '@/data/research'
import { SourceTag } from '@/components/ui/SourceTag'
import { DeepLinksBar, type SceneRenderProps } from '../ScenePrimitives'

/**
 * Архетип 5: comparison-cards (сцены 08 `alternatives` и 12 `partners`).
 * Сравнительный экран без буллитных списков: контрастные карточки и матрица осей.
 */
export function ComparisonCardsScene({ scene, links }: SceneRenderProps) {
  const isAlternatives = scene.id === 'alternatives'
  const mycap = COMPETITORS[0]
  const rivals = COMPETITORS.slice(1, 4)

  return (
    <article className="ambient-emerald rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-white/10 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0 max-w-[46rem]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow text-accent">{scene.chapter}</span>
            {scene.statusTag ? <SourceTag status={scene.statusTag} source={scene.chapter} /> : null}
          </div>
          <h1 className="mt-2.5 text-[clamp(1.625rem,3.2vw,2.625rem)] font-bold leading-[1.06] tracking-[-0.03em] text-ink">
            {scene.title}
          </h1>
          <p className="mt-2 text-[0.9375rem] text-ink-2 sm:text-[1.0625rem]">{scene.headlineLabel}</p>
        </div>

        <span className="rounded-full bg-paper-deep px-4 py-2 text-[0.875rem] font-bold text-ink">
          {scene.headlineStat}
        </span>
      </div>

      {isAlternatives ? (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Карточка MyCap — контрастная тёмная панель */}
            <div className="flex flex-col justify-between rounded-[1.5rem] bg-ink p-5 text-white shadow-soft lg:col-span-5 sm:p-6">
              <div>
                <span className="eyebrow text-reserve">Проектируемая услуга</span>
                <h2 className="mt-2 text-[1.375rem] font-bold leading-snug">{mycap.name}</h2>
                <dl className="mt-4 divide-y divide-white/15 text-[0.875rem]">
                  <div className="py-2.5">
                    <dt className="text-on-dark-2">Хранение денег</dt>
                    <dd className="mt-0.5 font-semibold text-white">{mycap.custody}</dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-on-dark-2">Совместная цель</dt>
                    <dd className="mt-0.5 font-semibold text-white">{mycap.groupMechanics}</dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-on-dark-2">Проверка резерва</dt>
                    <dd className="mt-0.5 font-semibold text-reserve">{mycap.reserveCheck}</dd>
                  </div>
                </dl>
              </div>
              <p className="mt-4 border-t border-white/15 pt-3 text-[0.8125rem] text-on-dark-2">
                Барьер: {mycap.entryBarrier}
              </p>
            </div>

            {/* Существующие альтернативы */}
            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
              {rivals.map((row) => (
                <div
                  key={row.name}
                  className="flex flex-col justify-between rounded-[1.5rem] bg-paper p-4 ring-1 ring-line sm:p-5"
                >
                  <div>
                    <h2 className="text-[1rem] font-bold leading-snug text-ink">{row.name}</h2>
                    <dl className="mt-3 space-y-2.5 text-[0.8125rem]">
                      <div>
                        <dt className="font-semibold text-ink-3">Где средства</dt>
                        <dd className="mt-0.5 text-ink">{row.custody}</dd>
                      </div>
                      <div className="border-t border-line pt-2">
                        <dt className="flex items-center gap-1 font-semibold text-ink-3">
                          <Minus size={13} strokeWidth={2} aria-hidden="true" />
                          Резерв до выплаты
                        </dt>
                        <dd className="mt-0.5 text-ink-2">{row.reserveCheck}</dd>
                      </div>
                    </dl>
                  </div>
                  <p className="mt-3 border-t border-line pt-2.5 text-[0.8125rem] font-medium text-accent">
                    {row.verdict}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper-deep px-4 py-3 text-[0.8125rem] text-ink-2">
            <span className="inline-flex items-center gap-2 font-medium text-ink">
              <Check size={15} strokeWidth={2} className="shrink-0 text-growth-ink" aria-hidden="true" />
              Дополнительно в концепции: добровольный автовзнос, мини-курсы и финансовый паспорт.
            </span>
            <span>Проверка знака «Первый капитал» в НЦИС — до коммерческого запуска.</span>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {PARTNER_HYPOTHESES.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col justify-between rounded-[1.5rem] bg-paper p-5 ring-1 ring-line"
              >
                <div>
                  <h2 className="text-[1.0625rem] font-bold leading-snug text-ink">{partner.role}</h2>
                  <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-2">{partner.benefit}</p>
                </div>

                <dl className="mt-4 divide-y divide-line border-t border-line pt-1 text-[0.8125rem]">
                  <div className="py-2">
                    <dt className="font-semibold text-accent">Что измеряем</dt>
                    <dd className="mt-0.5 text-ink">{partner.metric}</dd>
                  </div>
                  <div className="pt-2">
                    <dt className="font-semibold text-deficit-ink">Ключевой риск</dt>
                    <dd className="mt-0.5 text-ink-2">{partner.risk}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-reserve-soft px-4 py-3 text-[0.875rem] text-reserve-ink">
            <ShieldAlert size={18} strokeWidth={1.85} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Честный статус:</strong> интервью и договоры с организациями не проводились — выгода и условия
              каждого партнёра проверяются до запуска пилота.
            </span>
          </div>
        </div>
      )}

      <DeepLinksBar links={links.deepLinks} className="mt-6" />
    </article>
  )
}
