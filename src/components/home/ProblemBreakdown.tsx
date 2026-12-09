import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatMoney, formatNumber } from '@/components/ui/format'
import { W } from './model'

const FIXED = [
  { id: 'metro', label: 'Метро', detail: '10 поездок', amount: W.metro, swatch: 'bg-ink' },
  { id: 'groceries', label: 'Продукты', detail: '8 базовых позиций', amount: W.groceries, swatch: 'bg-white/35' },
  { id: 'gap', label: 'Запас', detail: 'на разницу цены', amount: W.priceGap, swatch: 'bg-white/20' },
] as const

/** Визуальный разбор «100 BYN до выплаты» и сценарий срочной траты. */
export function ProblemBreakdown() {
  const pct = (v: number) => `${(v / W.totalBudget) * 100}%`
  const freePct = (v: number) => `${(v / W.freePool) * 100}%`

  return (
    <section aria-labelledby="problem-title" className="shell section-y">
      <SectionHeader
        id="problem-title"
        index="01"
        chapter="Задача"
        title="100 BYN до выплаты. Сколько можно отложить?"
        lead={
          <>
            У студента {formatMoney(W.totalBudget)} на {W.horizonDays} учебных дней и общая цель с другом — поездка.
            Половина бюджета уже занята обязательными расходами: проезд и продукты.
          </>
        }
        status="Учебный пример"
        source="тариф метро от 25.11.2026, цены Минска"
      />

      <div className="mt-16 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-10">
        {/* ---------- Данные ---------- */}
        <Reveal className="lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4">
            <p className="eyebrow text-ink-3">Бюджет на 5 дней</p>
            <p className="num text-[0.9375rem] font-semibold">{formatMoney(W.totalBudget, 2)}</p>
          </div>

          {/* Полоса 100 BYN */}
          <div
            role="img"
            aria-label={`Из ${W.totalBudget} BYN: метро ${formatNumber(W.metro, 2)}, продукты ${formatNumber(W.groceries, 2)}, запас ${formatNumber(W.priceGap, 2)} — всего ${W.mandatoryTotal} BYN обязательных; ${W.freePool} BYN свободно.`}
            className="mt-4 flex h-16 gap-[3px] overflow-hidden rounded-[0.875rem]"
          >
            {FIXED.map((f) => (
              <div
                key={f.id}
                className={`${f.swatch} flex items-end px-2.5 pb-2 text-[0.75rem] font-semibold text-white`}
                style={{ width: pct(f.amount) }}
              >
                {f.amount >= 5 ? <span className="num">{formatNumber(f.amount, 2)}</span> : null}
              </div>
            ))}
            <div className="flex flex-1 items-end bg-surface px-3 pb-2 ring-1 ring-inset ring-line-strong">
              <span className="num text-[0.75rem] font-semibold text-ink-2">{formatNumber(W.freePool, 2)}</span>
            </div>
          </div>

          {/* Скобки-итоги */}
          <div className="mt-3 grid grid-cols-2 gap-[3px] text-[0.875rem]">
            <div className="border-t-[1.5px] border-ink pt-2.5">
              <p className="num font-semibold">{formatMoney(W.mandatoryTotal, 2)}</p>
              <p className="text-ink-3">обязательные · не трогаем</p>
            </div>
            <div className="border-t-[1.5px] border-line-strong pt-2.5">
              <p className="num font-semibold">{formatMoney(W.freePool, 2)}</p>
              <p className="text-ink-3">свободно · делим сами</p>
            </div>
          </div>

          {/* Легенда обязательных */}
          <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3">
            {FIXED.map((f) => (
              <div key={f.id} className="flex items-start gap-3">
                <span aria-hidden="true" className={`${f.swatch} mt-1.5 size-2.5 shrink-0 rounded-[3px]`} />
                <div>
                  <dt className="text-[0.9375rem] font-semibold">
                    {f.label} <span className="num">{formatNumber(f.amount, 2)}</span>
                  </dt>
                  <dd className="text-[0.8125rem] text-ink-3">{f.detail}</dd>
                </div>
              </div>
            ))}
          </dl>

          {/* Зум свободной половины */}
          <div className="mt-14">
            <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="h-6 w-full text-line-strong">
              <path d="M50 0 L0 10 M100 0 L100 10" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
            </svg>
            <p className="eyebrow text-ink-3">Свободные 50 BYN в примере</p>
            <div className="mt-3 flex h-12 gap-[3px] overflow-hidden rounded-[0.75rem]">
              <div className="flex items-center bg-accent px-3 text-[0.8125rem] font-semibold text-obsidian" style={{ width: freePct(W.defaultContribution) }}>
                Поездка&nbsp;<span className="num">{W.defaultContribution}</span>
              </div>
              <div className="flex flex-1 items-center bg-reserve px-3 text-[0.8125rem] font-semibold text-obsidian">
                Резерв&nbsp;<span className="num">{W.defaultReserve}</span>
              </div>
            </div>
          </div>

          {/* Уравнение срочной траты */}
          <div className="mt-16 border-t border-line pt-8">
            <p className="type-h3">А если завтра понадобятся деньги?</p>
            <div
              role="img"
              aria-label={`Резерв ${W.defaultReserve} BYN минус срочная трата ${W.urgentExpense} BYN равно дефицит ${W.deficitAtDefault} BYN`}
              className="mt-8 grid grid-cols-[auto_auto_auto] items-end justify-start gap-x-4 gap-y-6 sm:grid-cols-[auto_auto_auto_auto_auto] sm:gap-x-6"
            >
              <div>
                <p className="type-stat-sm">
                  <span className="bg-[linear-gradient(transparent_62%,var(--color-reserve)_62%)] px-0.5">{W.defaultReserve}</span>
                </p>
                <p className="mt-2 text-[0.8125rem] text-ink-3">резерв, BYN</p>
              </div>
              <p aria-hidden="true" className="type-stat-sm text-ink-3">−</p>
              <div>
                <p className="type-stat-sm">{W.urgentExpense}</p>
                <p className="mt-2 text-[0.8125rem] text-ink-3">срочная трата, BYN</p>
              </div>
              <p aria-hidden="true" className="type-stat-sm text-ink-3">=</p>
              <div>
                <p className="type-stat-sm text-deficit">−{W.deficitAtDefault}</p>
                <p className="mt-2 text-[0.8125rem] font-semibold text-deficit-ink">дефицит, BYN</p>
              </div>
            </div>
            <p className="mt-8 max-w-[52ch] text-[0.9375rem] text-ink-2">
              Чтобы закрыть трату, придётся вернуть {W.deficitAtDefault} BYN из взноса на поездку. Гипотеза проекта:
              при ограниченном бюджете человеку нужен расчёт доступного взноса с учётом обязательных расходов и резерва.
            </p>
            <SourceTag status="Учебный пример" source="сцена 02" className="mt-5" />
          </div>
        </Reveal>

        {/* ---------- Фото ---------- */}
        <Reveal delay={120} className="lg:col-span-5 lg:pt-2">
          <div className="lg:sticky lg:top-28">
            <PhotoFrame
              src={PHOTOS['02']}
              alt={PHOTO_ALTS['02']}
              ratio="4/5"
              position="58% 50%"
              meta="Сцена 02"
              caption="Повседневные покупки, проездной — и сломанные наушники. Незапланированная трата приходит без предупреждения."
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default ProblemBreakdown
