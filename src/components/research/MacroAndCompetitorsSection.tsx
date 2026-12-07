import { Check, Minus } from 'lucide-react'
import { COMPETITORS, MACRO_STATS } from '@/data/research'
import { cn } from '@/components/ui/cn'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

/**
 * Тёмная секция макрофона НБРБ + сравнительная матрица конкурентов (адаптивна под 375px).
 */
export function MacroAndCompetitorsSection() {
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
        <SectionHeader
          id="competitors-title"
          index="05"
          chapter="Сравнение альтернатив"
          title="Чем MyCap отличается от банковских копилок и ручного учёта"
          lead="У действующих инструментов есть сильные стороны — особенно нулевой барьер или быстрый разовый сбор. Ниша MyCap: расчёт личного резерва до перевода и общая шкала без раскрытия личного остатка."
          status="Гипотеза"
          source="анализ открытых условий БСБ, Оплати, Альфа-Банка"
        />

        {/* Десктопная таблица с липкой первой колонкой */}
        <Reveal className="mt-12 hidden md:block">
          <div className="overflow-x-auto rounded-[1.5rem] bg-surface ring-1 ring-line">
            <table className="w-full min-w-[54rem] border-collapse text-left text-[0.9375rem]">
              <thead>
                <tr className="border-b border-line-strong bg-paper-deep/65 text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-ink-3">
                  <th className="sticky left-0 z-10 w-[13rem] bg-paper-deep/95 px-5 py-4 backdrop-blur-sm">
                    Инструмент
                  </th>
                  <th className="px-5 py-4">Где хранятся деньги</th>
                  <th className="px-5 py-4">Групповая механика</th>
                  <th className="px-5 py-4">Учёт резерва</th>
                  <th className="px-5 py-4">Барьер входа</th>
                  <th className="px-5 py-4">Итог</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPETITORS.map((row) => (
                  <tr
                    key={row.name}
                    className={cn(
                      'align-top transition-colors',
                      row.isMyCap ? 'bg-accent/[0.04]' : 'hover:bg-paper/60',
                    )}
                  >
                    <th
                      scope="row"
                      className={cn(
                        'sticky left-0 z-10 px-5 py-5 font-semibold text-ink',
                        row.isMyCap ? 'border-l-4 border-accent bg-surface' : 'bg-surface',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {row.isMyCap ? (
                          <Check size={16} strokeWidth={2} className="shrink-0 text-accent" />
                        ) : (
                          <Minus size={14} strokeWidth={1.75} className="shrink-0 text-ink-3" />
                        )}
                        <span>{row.name}</span>
                      </span>
                    </th>
                    <td className="px-5 py-5 leading-relaxed text-ink-2">{row.custody}</td>
                    <td className="px-5 py-5 leading-relaxed text-ink-2">{row.groupMechanics}</td>
                    <td className={cn('px-5 py-5 leading-relaxed', row.isMyCap ? 'font-medium text-ink' : 'text-ink-2')}>
                      {row.reserveCheck}
                    </td>
                    <td className="px-5 py-5 leading-relaxed text-ink-2">{row.entryBarrier}</td>
                    <td className="px-5 py-5 leading-relaxed text-ink-2">{row.verdict}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Мобильный карточный стек (для 375px без сжатия колонок) */}
        <div className="mt-10 space-y-4 md:hidden">
          {COMPETITORS.map((row) => (
            <article
              key={row.name}
              className={cn(
                'rounded-[1.25rem] bg-surface p-5 ring-1',
                row.isMyCap ? 'border-t-4 border-accent ring-accent/30 shadow-soft' : 'ring-line',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[1.0625rem] font-bold text-ink">{row.name}</h3>
                {row.isMyCap ? (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-white">
                    Проект
                  </span>
                ) : null}
              </div>
              <dl className="mt-4 space-y-3 border-t border-line pt-4 text-[0.875rem]">
                <div>
                  <dt className="text-ink-3">Где хранятся деньги</dt>
                  <dd className="mt-0.5 text-ink-2">{row.custody}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Групповая механика</dt>
                  <dd className="mt-0.5 text-ink-2">{row.groupMechanics}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Учёт резерва</dt>
                  <dd className={cn('mt-0.5', row.isMyCap ? 'font-semibold text-ink' : 'text-ink-2')}>
                    {row.reserveCheck}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-3">Барьер входа</dt>
                  <dd className="mt-0.5 text-ink-2">{row.entryBarrier}</dd>
                </div>
                <div className="border-t border-line pt-2.5">
                  <dt className="text-ink-3">Итог</dt>
                  <dd className="mt-0.5 font-medium text-ink">{row.verdict}</dd>
                </div>
              </dl>
            </article>
          ))}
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
