import { ExternalLink } from 'lucide-react'
import { assetPath, PHOTOS, PHOTO_ALTS } from '@/data/assets'
import {
  MODEL_EXPLANATION,
  PILOT_BUDGET_ROWS,
  PILOT_FUNNEL,
  PILOT_TOTALS,
} from '@/data/economics'
import { PILOT_CAMPAIGN_EFFICIENCY } from '@/data/marketing-academic'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatMoney, formatNumber } from '@/components/ui/format'

/**
 * Линейная воронка пилота (300 → 210, 70%) и детальная смета 10 114 BYN (CAC 48,16 BYN).
 */
export function PilotFunnelAndBudget() {
  return (
    <section id="budget" aria-labelledby="pilot-budget-title" className="shell section-y">
      <SectionHeader
        id="pilot-budget-title"
        index="02"
        chapter="Воронка и смета пилота"
        title="300 счетов, 210 первых взносов и 10 114 BYN"
        lead="Приоритизируем не открытия ради бонуса, а первые собственные взносы (план 70%). Все статьи сметы сведены с моделью без двойного счёта."
        status={PILOT_TOTALS.status}
        source="план минского пилота на 3 месяца"
      />

      {/* Линейная воронка пилота */}
      <Reveal className="mt-12 grid gap-4 md:grid-cols-4">
        {PILOT_FUNNEL.map((stage) => (
          <article
            key={stage.step}
            className="flex flex-col justify-between rounded-[1.5rem] bg-surface p-6 ring-1 ring-line"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="num text-xs font-bold text-accent">Этап 0{stage.step}</span>
                <SourceTag status={stage.status} />
              </div>
              <p className="type-stat-sm num mt-4 text-ink">
                {stage.count !== null ? formatNumber(stage.count) : 'D30'}
              </p>
              <p className="num mt-1 text-[0.8125rem] font-semibold text-accent">{stage.rateLabel}</p>
              <h3 className="mt-3 text-[1rem] font-semibold text-ink">{stage.label}</h3>
            </div>
            <p className="mt-3 border-t border-line pt-3 text-[0.8125rem] leading-relaxed text-ink-2">
              {stage.description}
            </p>
          </article>
        ))}
      </Reveal>

      {/* Смета 10 114 BYN + фото 14.jpg */}
      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start">
        <Reveal className="min-w-0 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="eyebrow text-accent">Бюджет привлечения пилота</p>
              <h3 className="type-h3 mt-2">
                Смета <span className="num">{formatMoney(PILOT_TOTALS.totalMarketingBudget)}</span> · CAC{' '}
                <span className="num text-accent">{formatMoney(PILOT_TOTALS.cacPerActivatedUser, 2)}</span>
              </h3>
            </div>
            <SourceTag status="Гипотеза" source="на 1 первый собственный взнос" />
          </div>

          <div className="mt-6 overflow-x-auto rounded-[1.5rem] bg-surface ring-1 ring-line">
            <table className="w-full min-w-[34rem] border-collapse text-left text-[0.9375rem]">
              <thead>
                <tr className="border-b border-line-strong bg-paper-deep/65 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-3">
                  <th className="px-5 py-3.5">Статья сметы</th>
                  <th className="px-5 py-3.5">Блок</th>
                  <th className="px-5 py-3.5 text-right">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {PILOT_BUDGET_ROWS.map((row) => (
                  <tr key={row.label} className="align-top">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{row.label}</p>
                      <p className="mt-1 text-[0.8125rem] text-ink-3">{row.note}</p>
                    </td>
                    <td className="px-5 py-4 text-[0.8125rem] font-medium text-ink-2">{row.group}</td>
                    <td className="num whitespace-nowrap px-5 py-4 text-right font-bold text-ink">
                      {formatMoney(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-ink bg-paper-deep/50 text-[0.9375rem]">
                <tr>
                  <td colSpan={2} className="px-5 py-3 font-semibold text-ink">
                    Коммуникации (4 000 в стартовом бюджете + 720 переменный таргет)
                  </td>
                  <td className="num whitespace-nowrap px-5 py-3 text-right font-bold text-ink">
                    {formatMoney(PILOT_TOTALS.communicationsTotal)}
                  </td>
                </tr>
                <tr className="border-t border-line">
                  <td colSpan={2} className="px-5 py-3 font-semibold text-ink">
                    Поощрения участников (372 × 14,50 BYN, макс. номинал {formatMoney(PILOT_TOTALS.rewardsMaxNominal)})
                  </td>
                  <td className="num whitespace-nowrap px-5 py-3 text-right font-bold text-ink">
                    {formatMoney(PILOT_TOTALS.rewardsExpectedTotal)}
                  </td>
                </tr>
                <tr className="border-t border-line-strong bg-ink text-white">
                  <td colSpan={2} className="px-5 py-4 font-bold">
                    Итого маркетинг и поощрения (CAC = 10 114 / 210 взносов)
                  </td>
                  <td className="num whitespace-nowrap px-5 py-4 text-right text-lg font-bold text-reserve">
                    {formatMoney(PILOT_TOTALS.totalMarketingBudget)} · {formatMoney(PILOT_TOTALS.cacPerActivatedUser, 2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Согласование сметы и общие затраты проекта */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.25rem] bg-paper-deep/75 p-5 ring-1 ring-line">
              <p className="eyebrow text-ink-3">Стартовые вложения (setup)</p>
              <p className="num mt-1 text-xl font-bold text-ink">{formatMoney(PILOT_TOTALS.setupTotal)}</p>
              <ul className="mt-3 space-y-1.5 text-[0.8125rem] text-ink-2">
                {PILOT_TOTALS.setupBreakdown.map((item) => (
                  <li key={item.label} className="flex justify-between gap-2">
                    <span>{item.label}</span>
                    <span className="num font-semibold text-ink">{formatMoney(item.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[1.25rem] bg-paper-deep/75 p-5 ring-1 ring-line">
              <p className="eyebrow text-ink-3">Постоянные в месяц (fixed)</p>
              <p className="num mt-1 text-xl font-bold text-ink">{formatMoney(PILOT_TOTALS.fixedMonthlyTotal)}/мес.</p>
              <ul className="mt-3 space-y-1.5 text-[0.8125rem] text-ink-2">
                {PILOT_TOTALS.fixedMonthlyBreakdown.map((item) => (
                  <li key={item.label} className="flex justify-between gap-2">
                    <span>{item.label}</span>
                    <span className="num font-semibold text-ink">{formatMoney(item.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-5 text-[0.875rem] leading-relaxed text-ink-2">
            {MODEL_EXPLANATION.budgetReconciliationRule}
          </p>

          {/* Эффективность рекламной кампании пилота (LTV / ROMI / ДРР / Безубыточность) */}
          <div className="mt-8 rounded-[1.5rem] bg-surface p-6 ring-1 ring-line">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
              <div>
                <p className="eyebrow text-accent">Эффективность рекламной кампании пилота</p>
                <h3 className="mt-1 text-[1.0625rem] font-bold text-ink">
                  LTV, когортный ROMI, ДРР и точка безубыточности
                </h3>
              </div>
              <SourceTag status="Гипотеза" source="ARPU 5,87 · маржа 5,07 BYN/мес." />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: 'LTV клиента (отток 7 %)', value: `${PILOT_CAMPAIGN_EFFICIENCY.ltvFull.toFixed(2).replace('.', ',')} BYN`, note: `LTV / CAC = ${PILOT_CAMPAIGN_EFFICIENCY.ltvCacRatio.toFixed(2).replace('.', ',')}×` },
                { label: 'ROMI когорты (24 мес.)', value: `+${PILOT_CAMPAIGN_EFFICIENCY.romi24mPercent.toFixed(1).replace('.', ',')} %`, note: `Маржа 12 545 BYN · ДРР ${PILOT_CAMPAIGN_EFFICIENCY.drr24mPercent.toFixed(1).replace('.', ',')} %` },
                { label: 'Полный когортный ROMI', value: `+${PILOT_CAMPAIGN_EFFICIENCY.romiFullPercent.toFixed(1).replace('.', ',')} %`, note: `Маржа 15 210 BYN · ДРР ${PILOT_CAMPAIGN_EFFICIENCY.drrFullPercent.toFixed(1).replace('.', ',')} %` },
                { label: 'Окупаемость CAC когорты', value: `${PILOT_CAMPAIGN_EFFICIENCY.cohortPaybackMonth}-й мес.`, note: 'Накопленная маржа 210 клиентов > 10 114 BYN' },
                { label: 'Покрытие fixed (4 500 BYN)', value: `${PILOT_CAMPAIGN_EFFICIENCY.fixedBreakevenUsers} акт.`, note: '4 500 / 5,07 BYN маржи в месяц' },
                { label: 'Операционный плюс проекта', value: `${PILOT_CAMPAIGN_EFFICIENCY.monthlyOpPositiveMonth}-й мес.`, note: `Полная окупаемость — ${PILOT_CAMPAIGN_EFFICIENCY.cumulativePaybackMonth}-й мес.` },
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-paper p-4 ring-1 ring-line">
                  <p className="text-[0.75rem] font-semibold text-ink-3">{m.label}</p>
                  <p className="num mt-1.5 text-[1.375rem] font-bold text-accent">{m.value}</p>
                  <p className="mt-1 text-[0.75rem] text-ink-2">{m.note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:sticky lg:top-28 lg:col-span-5">
          <PhotoFrame
            src={PHOTOS['14']}
            alt={PHOTO_ALTS['14']}
            ratio="4/3"
            position="50% 40%"
            meta="Сцена 14 · Смета и финмодель"
            caption="Смета пилота 10 114 BYN сведена с 60-месячной таблицей без двойного учёта: 4 000 BYN в старте и 720 BYN в переменном таргете."
          />

          <div className="mt-6 rounded-[1.25rem] bg-surface p-5 ring-1 ring-line">
            <p className="text-[0.9375rem] font-semibold text-ink">Первоисточник расчёта</p>
            <p className="mt-1 text-[0.875rem] text-ink-2">
              Открыть автономную расчётную таблицу «MyCap — экономика пилота» в новой вкладке.
            </p>
            <a
              href={assetPath('/materials/financial-model.html')}
              target="_blank"
              rel="noopener"
              className="mt-3 inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-accent hover:underline"
            >
              Открыть financial-model.html
              <ExternalLink size={14} strokeWidth={1.75} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default PilotFunnelAndBudget
