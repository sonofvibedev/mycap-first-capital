import { CalendarClock, Compass, Layers, Users } from 'lucide-react'
import {
  POSITIONING_MAP_POINTS,
  STUDENT_SEASONALITY,
  TAM_SAM_SOM_MONEY,
  TARGET_SUBSEGMENTS,
} from '@/data/marketing-academic'
import { cn } from '@/components/ui/cn'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

/**
 * Академический блок исследования:
 * 1) Денежная воронка TAM / SAM / SOM + календарная сезонность спроса студентов;
 * 2) Два целевых подсегмента (А и Б) + 2D-карта позиционирования (SVG).
 */
export function AcademicMarketDeepDive() {
  return (
    <>
      {/* ---------- TAM / SAM / SOM в деньгах + Сезонность ---------- */}
      <section id="tam-sam-som" aria-labelledby="tam-sam-som-title" className="shell section-y-tight">
        <SectionHeader
          id="tam-sam-som-title"
          index="03B"
          chapter="Ёмкость в деньгах и сезонность"
          title="TAM, SAM, SOM в BYN/год и календарь спроса"
          lead={`Перевод контингента Минска в годовой потенциал выручки на базе модельного ARPU ${TAM_SAM_SOM_MONEY.arpuMonthly.toFixed(2).replace('.', ',')} BYN/мес. (${TAM_SAM_SOM_MONEY.arpuAnnual.toFixed(2).replace('.', ',')} BYN/год).`}
          status="Гипотеза"
          source="ГСУ г. Минска + базовая юнит-экономика MyCap"
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Денежная воронка TAM / SAM / SOM */}
          <Reveal className="min-w-0 space-y-4 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line lg:col-span-7 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/25">
                  <Layers size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="text-[1.125rem] font-bold text-ink">Денежная воронка рынка Минска</h3>
              </div>
              <SourceTag status="Гипотеза" source="ARPU 5,87 BYN/мес." />
            </div>

            <div className="space-y-3.5 pt-2">
              {TAM_SAM_SOM_MONEY.levels.map((lvl, idx) => {
                const isSom = idx === 2
                const isSam = idx === 1
                return (
                  <div
                    key={lvl.code}
                    className={cn(
                      'rounded-2xl p-4 ring-1',
                      isSom
                        ? 'bg-accent-soft ring-accent/35'
                        : isSam
                          ? 'bg-paper ring-line-strong'
                          : 'bg-paper ring-line',
                    )}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className={cn('num text-sm font-extrabold', isSom ? 'text-accent' : 'text-reserve')}>
                          {lvl.code}
                        </span>
                        <span className="text-[0.9375rem] font-semibold text-ink">{lvl.title}</span>
                      </div>
                      <span className={cn('num text-[1.125rem] font-bold', isSom ? 'text-accent' : 'text-ink')}>
                        {lvl.valueMoney}
                      </span>
                    </div>

                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper-deep">
                      <div
                        className={cn('h-full rounded-full', isSom ? 'bg-accent' : isSam ? 'bg-reserve' : 'bg-white/30')}
                        style={{ width: `${lvl.barPercent}%` }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-ink-2">
                      <span>{lvl.formula}</span>
                      <span className="num font-semibold text-ink-3">{lvl.valuePeople}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <p className="rounded-xl bg-paper px-4 py-3 text-[0.8125rem] text-ink-3 ring-1 ring-line">
              Расчёт ARPU: {TAM_SAM_SOM_MONEY.arpuFormula} Средства на личных счетах студентов в выручку MyCap не входят.
            </p>
          </Reveal>

          {/* Сезонность студенческого спроса */}
          <Reveal delay={80} className="min-w-0 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line lg:col-span-5 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-reserve-soft text-reserve ring-1 ring-reserve/25">
                <CalendarClock size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="text-[1.125rem] font-bold text-ink">Сезонность спроса учащихся</h3>
            </div>

            <div className="mt-5 space-y-3">
              {STUDENT_SEASONALITY.map((item) => (
                <div key={item.period} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.875rem] font-bold text-ink">{item.period}</span>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold',
                        item.tone === 'peak'
                          ? 'bg-accent-soft text-accent'
                          : item.tone === 'neutral'
                            ? 'bg-reserve-soft text-reserve-ink'
                            : 'bg-paper-deep text-ink-2',
                      )}
                    >
                      {item.phase}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-2">{item.detail}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Два целевых подсегмента + 2D-карта позиционирования ---------- */}
      <section id="segments" aria-labelledby="segments-title" className="shell section-y-tight">
        <SectionHeader
          id="segments-title"
          index="03C"
          chapter="Сегментация и позиционирование"
          title="Два целевых подсегмента и 2D-карта позиционирования"
          lead="Внутри минского студенческого ядра выделяем два подсегмента с разным источником дохода и точкой входа в продукт, а затем фиксируем свободную нишу относительно конкурентов."
          status="Опрос"
          source="подвыборка N = 48 (40 с доходом/стипендией)"
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {TARGET_SUBSEGMENTS.map((seg, idx) => (
            <Reveal
              key={seg.id}
              delay={idx * 70}
              className="flex flex-col justify-between rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[0.75rem] font-bold text-accent">
                    <Users size={13} strokeWidth={1.85} aria-hidden="true" />
                    {seg.code}
                  </span>
                </div>
                <h3 className="mt-3 text-[1.25rem] font-bold text-ink">{seg.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{seg.profile}</p>

                <dl className="mt-5 divide-y divide-line border-t border-line text-[0.875rem]">
                  <div className="py-2.5">
                    <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">Главный мотив</dt>
                    <dd className="mt-1 text-ink">{seg.motive}</dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">Повод и триггер</dt>
                    <dd className="mt-1 text-ink-2">{seg.trigger}</dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-accent">Ценность MyCap</dt>
                    <dd className="mt-1 font-medium text-ink">{seg.value}</dd>
                  </div>
                  <div className="pt-2.5">
                    <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-reserve">Каналы входа</dt>
                    <dd className="mt-1 text-ink-2">{seg.channels}</dd>
                  </div>
                </dl>
              </div>
            </Reveal>
          ))}
        </div>

        {/* 2D-карта позиционирования (SVG Perceptual Map) */}
        <Reveal delay={100} className="mt-8 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-7">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/25">
                  <Compass size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[1.125rem] font-bold text-ink">2D-карта позиционирования MyCap</h3>
                  <p className="text-[0.8125rem] text-ink-3">
                    Свободный верхний правый квадрант: предварительная защита резерва + совместный план поверх раздельных счетов
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl bg-paper p-3 ring-1 ring-line">
                <svg
                  viewBox="0 0 600 380"
                  role="img"
                  aria-label="Двухмерная карта позиционирования MyCap относительно альтернатив"
                  className="h-auto w-full"
                >
                  {/* Квадрантные направляющие */}
                  <rect x="64" y="28" width="496" height="296" rx="14" fill="#0B1210" stroke="#1E302B" strokeWidth="1.2" />
                  <line x1="312" y1="28" x2="312" y2="324" stroke="#1E302B" strokeWidth="1.2" strokeDasharray="5 5" />
                  <line x1="64" y1="176" x2="560" y2="176" stroke="#1E302B" strokeWidth="1.2" strokeDasharray="5 5" />

                  {/* Подсветка свободной ниши (верхний правый квадрант) */}
                  <rect x="313" y="29" width="246" height="146" rx="10" fill="rgba(16, 185, 129, 0.09)" />

                  {/* Подписи осей */}
                  <text x="312" y="18" textAnchor="middle" fill="#34D399" fontSize="11.5" fontWeight="700">
                    ↑ Предварительная защита личного резерва до выплаты
                  </text>
                  <text x="312" y="344" textAnchor="middle" fill="#8CA39C" fontSize="11">
                    ↓ Списание без проверки личного бюджета
                  </text>
                  <text x="64" y="366" textAnchor="start" fill="#8CA39C" fontSize="11">
                    ← Только личный счёт
                  </text>
                  <text x="560" y="366" textAnchor="end" fill="#34D399" fontSize="11.5" fontWeight="700">
                    Совместный план без общего котла →
                  </text>

                  {/* Точки конкурентов и MyCap */}
                  {POSITIONING_MAP_POINTS.map((pt) => {
                    const cx = 64 + (pt.x / 100) * 496
                    const cy = 324 - (pt.y / 100) * 296
                    const anchor = pt.x > 65 ? 'end' : 'start'
                    const labelX = pt.x > 65 ? cx - 14 : cx + 14
                    return (
                      <g key={pt.id}>
                        {pt.highlight ? (
                          <circle cx={cx} cy={cy} r="18" fill="rgba(16, 185, 129, 0.22)" />
                        ) : null}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={pt.highlight ? 8.5 : 6}
                          fill={pt.highlight ? '#10B981' : '#0F1715'}
                          stroke={pt.highlight ? '#34D399' : '#E5B95C'}
                          strokeWidth={pt.highlight ? 2.5 : 2}
                        />
                        <text
                          x={labelX}
                          y={cy + (pt.highlight ? 4 : 4)}
                          textAnchor={anchor}
                          fill={pt.highlight ? '#34D399' : '#F4F7F6'}
                          fontSize={pt.highlight ? '13' : '11.5'}
                          fontWeight={pt.highlight ? '700' : '600'}
                        >
                          {pt.name}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>
            </div>

            <div className="min-w-0 space-y-4 lg:col-span-5">
              <div className="rounded-2xl bg-accent-soft p-5 ring-1 ring-accent/35">
                <p className="eyebrow text-accent">Формулировка позиционирования</p>
                <p className="mt-2 text-[1rem] font-semibold leading-snug text-ink">
                  MyCap «Первый капитал» — цифровой финансовый сервис и карта для учащихся Минска, которые позволяют
                  копить на личные и совместные цели без риска кассового разрыва до стипендии и без раскрытия личного
                  остатка друзьям.
                </p>
              </div>

              <ul className="space-y-2.5 text-[0.875rem] text-ink-2">
                {POSITIONING_MAP_POINTS.map((pt) => (
                  <li key={pt.id} className="flex items-start gap-2.5 rounded-xl bg-paper px-3.5 py-2.5 ring-1 ring-line">
                    <span
                      className={cn(
                        'mt-1.5 size-2.5 shrink-0 rounded-full',
                        pt.highlight ? 'bg-accent' : 'bg-reserve',
                      )}
                      aria-hidden="true"
                    />
                    <span>
                      <strong className={pt.highlight ? 'text-accent' : 'text-ink'}>{pt.name}:</strong> {pt.note}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}

export default AcademicMarketDeepDive
