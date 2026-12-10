import { Award, CheckCircle2, Megaphone, Palette, ShieldCheck, Target } from 'lucide-react'
import {
  AD_CARRIER_MOCKUPS,
  AD_MEDIA_SELECTION,
  AD_MOTIVES,
  AIDA_STAGES,
  BRAND_PASSPORT,
  CAMPAIGN_SMART_GOALS,
  IMC_MIX,
  KOTLER_PRICING_MATRIX,
  MEDIA_CALENDAR_3M,
  PLACE_CHANNEL_OPTIONS,
  QUALITY_STANDARDS_3G,
  SERVICE_PROPERTIES_4I,
  SOCIAL_RUBRICS,
} from '@/data/marketing-academic'
import { cn } from '@/components/ui/cn'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

/**
 * Академические блоки курса «Маркетинг услуг» (БГЭУ):
 * - 4 свойства услуги (4 I) + 3 группы стандартов качества;
 * - Брендинг, матрица ценовой стратегии Котлера 2×2 и выбор канала сбыта (Place);
 * - Полная рекламная кампания (SMART, ИМК, AIDA, мотивы, отбор медиа, 4 макета, соцсети, медиакалендарь 3 мес.).
 */
export function AcademicMarketingBlocks() {
  return (
    <>
      {/* ---------- 4 свойства услуги (4 I) + 3 группы стандартов качества ---------- */}
      <section id="service-nature" aria-labelledby="service-nature-title" className="shell section-y-tight">
        <SectionHeader
          id="service-nature-title"
          index="01B"
          chapter="Природа услуги и качество"
          title="4 свойства услуги (4 I) и три группы стандартов качества"
          lead="Финансовый сервис MyCap нематериален на старте, поэтому каждое классическое свойство услуги закрыто конкретным продуктовым и правовым решением."
          status="Гипотеза"
          source="Лекции 1, 5, 10 курса «Маркетинг услуг» БГЭУ"
        />

        <Reveal className="mt-10 overflow-x-auto rounded-[1.5rem] bg-surface ring-1 ring-line">
          <table className="w-full min-w-[46rem] border-collapse text-left text-[0.9375rem]">
            <thead>
              <tr className="border-b border-line-strong bg-paper-deep/70 text-[0.75rem] font-semibold uppercase tracking-[0.09em] text-accent">
                <th className="px-5 py-3.5">Свойство услуги</th>
                <th className="px-5 py-3.5">Проявление в цифровом финтехе</th>
                <th className="px-5 py-3.5">Маркетинговое решение MyCap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SERVICE_PROPERTIES_4I.map((row) => (
                <tr key={row.property} className="align-top">
                  <td className="px-5 py-4 font-bold text-ink">{row.property}</td>
                  <td className="px-5 py-4 text-ink-2">{row.manifestation}</td>
                  <td className="px-5 py-4 font-medium text-ink">{row.solution}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {QUALITY_STANDARDS_3G.map((item, idx) => (
            <Reveal
              key={item.group}
              delay={idx * 60}
              className="flex flex-col justify-between rounded-[1.5rem] bg-surface p-5 ring-1 ring-line"
            >
              <div>
                <div className="flex items-center gap-2 text-accent">
                  <ShieldCheck size={16} strokeWidth={1.8} aria-hidden="true" />
                  <h3 className="text-[1rem] font-bold text-ink">{item.group}</h3>
                </div>
                <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-2">{item.what}</p>
              </div>
              <p className="mt-4 border-t border-line pt-3 text-[0.875rem] font-medium text-accent">{item.standard}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Брендинг, Матрица Котлера 2×2, Выбор канала Place ---------- */}
      <section id="branding" aria-labelledby="branding-title" className="shell section-y-tight">
        <SectionHeader
          id="branding-title"
          index="02B"
          chapter="Бренд, цена и сбыт"
          title="Фирменный стиль, стратегия внедрения и канал распределения"
          lead="Единый паспорт марки MyCap, выбор ценовой стратегии по матрице Котлера на стадии внедрения и обоснование прямого цифрового канала сбыта."
          status="Учебный пример"
          source="Лекции 3, 6, 7 · проверка ИС в НЦИС до комм. запуска"
        />

        {/* Паспорт бренда + точки контакта */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <Reveal className="min-w-0 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line lg:col-span-7 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/25">
                <Palette size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="text-[1.125rem] font-bold text-ink">Паспорт бренда MyCap «Первый капитал»</h3>
            </div>
            <dl className="mt-5 divide-y divide-line text-[0.875rem]">
              {BRAND_PASSPORT.rows.map((r) => (
                <div key={r.label} className="grid gap-1 py-2.5 sm:grid-cols-12 sm:gap-4">
                  <dt className="font-semibold text-ink-3 sm:col-span-4">{r.label}</dt>
                  <dd className="text-ink sm:col-span-8">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={70} className="min-w-0 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line lg:col-span-5 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-reserve-soft text-reserve ring-1 ring-reserve/25">
                <Award size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="text-[1.125rem] font-bold text-ink">Фирменный стиль в 5 точках контакта</h3>
            </div>
            <ol className="mt-5 space-y-3 text-[0.875rem] text-ink-2">
              {BRAND_PASSPORT.touchpoints.map((tp, idx) => (
                <li key={tp} className="flex items-start gap-3 rounded-xl bg-paper px-3.5 py-2.5 ring-1 ring-line">
                  <span className="num inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[0.75rem] font-bold text-accent">
                    {idx + 1}
                  </span>
                  <span className="leading-snug text-ink">{tp}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        {/* Матрица ценовой стратегии на стадии внедрения (Котлер 2×2) */}
        <Reveal delay={80} className="mt-8 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-accent">Жизненный цикл услуги · Стадия «Внедрение»</p>
              <h3 className="mt-1 text-[1.125rem] font-bold text-ink">
                Матрица ценовой стратегии (Котлер 2×2): выбор Freemium / широкого проникновения
              </h3>
            </div>
            <SourceTag status="Гипотеза" source="18/48 выбрали 0 BYN" />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {KOTLER_PRICING_MATRIX.map((cell) => (
              <div
                key={cell.id}
                className={cn(
                  'rounded-2xl p-5 ring-1',
                  cell.selected ? 'bg-accent-soft ring-accent/45' : 'bg-paper ring-line',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className={cn('text-[1rem] font-bold', cell.selected ? 'text-accent' : 'text-ink')}>
                    {cell.title}
                  </h4>
                  <span className="text-[0.75rem] font-semibold text-ink-3">{cell.axes}</span>
                </div>
                <p className={cn('mt-2 text-[0.875rem] leading-relaxed', cell.selected ? 'text-ink' : 'text-ink-2')}>
                  {cell.verdict}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[0.8125rem] text-ink-3">
            Вектор стадии «Рост» (2-й год): расширение подписки Pro (4 BYN/мес.), подключение работодателей к MyCap Salary
            (0 %) и масштабирование на вузы областных центров Беларуси.
          </p>
        </Reveal>

        {/* Выбор канала распределения (Place) */}
        <Reveal delay={90} className="mt-8 overflow-x-auto rounded-[1.5rem] bg-surface ring-1 ring-line">
          <table className="w-full min-w-[46rem] border-collapse text-left text-[0.9375rem]">
            <thead>
              <tr className="border-b border-line-strong bg-paper-deep/70 text-[0.75rem] font-semibold uppercase tracking-[0.09em] text-accent">
                <th className="px-5 py-3.5">Альтернатива канала сбыта (Place)</th>
                <th className="px-5 py-3.5">Плюсы</th>
                <th className="px-5 py-3.5">Ограничения</th>
                <th className="px-5 py-3.5">Решение</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PLACE_CHANNEL_OPTIONS.map((row) => (
                <tr key={row.option} className={cn('align-top', row.isPrimary ? 'bg-accent-soft/65' : '')}>
                  <td className={cn('px-5 py-4 font-bold', row.isPrimary ? 'text-accent' : 'text-ink')}>
                    {row.option}
                  </td>
                  <td className="px-5 py-4 text-ink-2">{row.pros}</td>
                  <td className="px-5 py-4 text-ink-2">{row.cons}</td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        'inline-flex rounded-full px-3 py-1 text-[0.75rem] font-bold',
                        row.isPrimary ? 'bg-accent text-obsidian' : 'bg-paper-deep text-ink-2',
                      )}
                    >
                      {row.decision}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      {/* ---------- Полный блок «Рекламная кампания и ИМК» ---------- */}
      <section id="campaign" aria-labelledby="campaign-title" className="shell section-y-tight">
        <SectionHeader
          id="campaign-title"
          index="03B"
          chapter="Рекламная кампания и ИМК"
          title="Цели по SMART, ИМК, AIDA, 4 носителя и медиакалендарь"
          lead="Полная архитектура трёхмесячной пилотной кампании в Минске (бюджет 10 114 BYN): от целей и мотивов до конкретных макетов и помесячного графика."
          status="Гипотеза"
          source="смета пилота 10 114 BYN · опрос 48 учащихся Минска"
        />

        {/* SMART-цели */}
        <Reveal className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAMPAIGN_SMART_GOALS.map((goal) => (
            <div key={goal.label} className="rounded-[1.5rem] bg-surface p-5 ring-1 ring-line">
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow text-accent">SMART-цель</span>
                <Target size={15} strokeWidth={1.8} className="text-accent" aria-hidden="true" />
              </div>
              <p className="num mt-3 text-[1.75rem] font-bold leading-none text-ink">{goal.value}</p>
              <p className="mt-2 text-[0.9375rem] font-semibold text-ink">{goal.label}</p>
              <p className="mt-1.5 text-[0.8125rem] leading-snug text-ink-2">{goal.note}</p>
            </div>
          ))}
        </Reveal>

        {/* Комплекс продвижения (ИМК) + Отбор видов рекламы */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <Reveal className="min-w-0 overflow-x-auto rounded-[1.5rem] bg-surface ring-1 ring-line lg:col-span-6">
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-[1.0625rem] font-bold text-ink">Комплекс маркетинговых коммуникаций (ИМК)</h3>
            </div>
            <table className="w-full min-w-[28rem] border-collapse text-left text-[0.875rem]">
              <thead>
                <tr className="border-b border-line bg-paper-deep/65 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                  <th className="px-4 py-3">Инструмент</th>
                  <th className="px-4 py-3">Средства</th>
                  <th className="px-4 py-3">Задача</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {IMC_MIX.map((row) => (
                  <tr key={row.tool} className="align-top">
                    <td className="px-4 py-3 font-bold text-accent">{row.tool}</td>
                    <td className="px-4 py-3 text-ink-2">{row.means}</td>
                    <td className="px-4 py-3 text-ink">{row.task}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>

          <Reveal delay={70} className="min-w-0 overflow-x-auto rounded-[1.5rem] bg-surface ring-1 ring-line lg:col-span-6">
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-[1.0625rem] font-bold text-ink">Отбор видов рекламы: что берём и от чего отказываемся</h3>
            </div>
            <table className="w-full min-w-[28rem] border-collapse text-left text-[0.875rem]">
              <thead>
                <tr className="border-b border-line bg-paper-deep/65 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                  <th className="px-4 py-3">Вид рекламы</th>
                  <th className="px-4 py-3">Решение</th>
                  <th className="px-4 py-3">Обоснование</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {AD_MEDIA_SELECTION.map((row) => {
                  const isMain = row.decision === 'Основной'
                  const isNo = row.decision.startsWith('Не')
                  return (
                    <tr key={row.channel} className="align-top">
                      <td className="px-4 py-3 font-semibold text-ink">{row.channel}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2.5 py-0.5 text-[0.72rem] font-bold',
                            isMain
                              ? 'bg-accent-soft text-accent'
                              : isNo
                                ? 'bg-deficit-soft text-deficit-ink'
                                : 'bg-reserve-soft text-reserve-ink',
                          )}
                        >
                          {row.decision}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-2">{row.rationale}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Reveal>
        </div>

        {/* Воронка AIDA + 4 мотива */}
        <Reveal delay={80} className="mt-8 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-7">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/25">
              <Megaphone size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h3 className="text-[1.125rem] font-bold text-ink">Воронка рекламного обращения (AIDA) и мотивы</h3>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {AIDA_STAGES.map((st, idx) => (
              <div key={st.name} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                <div className="flex items-center justify-between gap-2">
                  <span className="num inline-flex size-7 items-center justify-center rounded-full bg-accent text-[0.8125rem] font-bold text-obsidian">
                    {st.code}
                  </span>
                  <span className="text-[0.75rem] font-semibold text-ink-3">Этап 0{idx + 1}</span>
                </div>
                <p className="mt-2.5 text-[0.9375rem] font-bold text-ink">{st.name}</p>
                <p className="mt-1 text-[0.8125rem] leading-snug text-ink-2">{st.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {AD_MOTIVES.map((m) => (
              <div key={m.motive} className="rounded-xl bg-paper-deep/70 p-3.5 ring-1 ring-line">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8125rem] font-bold text-reserve">{m.motive}</span>
                  <span className="text-[0.72rem] font-semibold text-ink-3">Сегмент {m.segment}</span>
                </div>
                <p className="mt-1.5 text-[0.8125rem] leading-snug text-ink-2">{m.accent}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 4 макета носителей + регламент соцсетей */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <Reveal className="min-w-0 grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {AD_CARRIER_MOCKUPS.map((m) => (
              <article
                key={m.id}
                className="flex flex-col justify-between rounded-[1.5rem] bg-surface p-5 ring-1 ring-line"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-accent">{m.format}</span>
                    <span className="rounded-full bg-paper-deep px-2.5 py-0.5 text-[0.6875rem] font-semibold text-ink-3">
                      {m.tag}
                    </span>
                  </div>
                  <h4 className="mt-2.5 text-[1rem] font-bold leading-snug text-ink">{m.headline}</h4>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-2">{m.copy}</p>
                </div>
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-accent-soft px-3 py-2 text-[0.8125rem] font-bold text-accent">
                  <CheckCircle2 size={14} strokeWidth={1.85} aria-hidden="true" />
                  {m.cta}
                </p>
              </article>
            ))}
          </Reveal>

          <Reveal delay={70} className="min-w-0 rounded-[1.5rem] bg-surface p-6 ring-1 ring-line lg:col-span-4">
            <p className="eyebrow text-reserve">Регламент соцсетей</p>
            <h3 className="mt-1.5 text-[1.0625rem] font-bold text-ink">Рубрикатор контента</h3>
            <p className="mt-1 text-[0.8125rem] text-ink-2">
              Telegram-посты 3 раза/нед. · Reels/TikTok 2–3 ролика/нед. · Stories 4–5 раз/нед.
            </p>
            <div className="mt-5 space-y-3.5">
              {SOCIAL_RUBRICS.map((r) => (
                <div key={r.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-[0.8125rem]">
                    <span className="font-medium text-ink">{r.label}</span>
                    <span className="num font-bold text-accent">{r.share} %</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${r.share}%` }} />
                  </div>
                  <p className="text-[0.72rem] text-ink-3">{r.freq}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Помесячный медиакалендарь и смета 3 месяцев */}
        <Reveal delay={90} className="mt-8 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="eyebrow text-accent">Медиакалендарь пилота (3 месяца)</p>
              <h3 className="mt-1 text-[1.125rem] font-bold text-ink">
                Помесячный план волн и распределение сметы 10 114 BYN
              </h3>
            </div>
            <span className="num text-[0.9375rem] font-bold text-reserve">4 171 + 2 971 + 2 972 = 10 114 BYN</span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {MEDIA_CALENDAR_3M.map((m, idx) => (
              <div
                key={m.month}
                className={cn(
                  'flex flex-col justify-between rounded-2xl p-5 ring-1',
                  idx === 0 ? 'bg-accent-soft ring-accent/35' : 'bg-paper ring-line',
                )}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent">
                      {m.month}
                    </span>
                    <span className="num text-[1.25rem] font-bold text-ink">
                      {m.budget.toLocaleString('ru-RU')} BYN
                    </span>
                  </div>
                  <h4 className="mt-2 text-[1rem] font-bold text-ink">{m.title}</h4>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-2">{m.focus}</p>
                </div>
                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-line pt-3 text-[0.75rem] text-ink-3">
                  <span>Комм.: {m.comms.toLocaleString('ru-RU')} BYN</span>
                  <span>Награды: {m.rewards.toLocaleString('ru-RU')} BYN</span>
                  <span className="font-semibold text-ink">План: {m.accounts} счетов</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  )
}

export default AcademicMarketingBlocks
