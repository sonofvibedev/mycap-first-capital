import Link from 'next/link'
import { ArrowUpRight, Presentation, Smartphone } from 'lucide-react'
import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import type { DataStatusTag } from '@/data/types'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

interface ChapterLink {
  num: string
  href: string
  title: string
  metric: string
  summary: string
  status: DataStatusTag
  source: string
}

const CHAPTERS: ChapterLink[] = [
  {
    num: '01',
    href: '/research',
    title: 'Исследование и рынок',
    metric: '48 из 107',
    summary:
      'Опрос учащихся в Минске (25.11–02.12.2026): 39 из 48 пытались откладывать, 41 из 48 меняли планы за месяц. Потенциальная база — 176,9 тыс. учащихся.',
    status: 'Опрос',
    source: 'N = 48 · статистика Минска',
  },
  {
    num: '02',
    href: '/marketing',
    title: 'Маркетинг, 7P и каналы',
    metric: '26 / 48',
    summary:
      'Приложение банка — главный канал (26 упоминаний), далее вузовский чат и соцсети (по 14). ABC-анализ бонусов Q21: продукты и кафе дают 40 из 71 выбора.',
    status: 'Опрос',
    source: 'Q27 · Q21 · схема процесса',
  },
  {
    num: '03',
    href: '/economics',
    title: 'Экономика и модель на 60 мес.',
    metric: '48,16 BYN',
    summary:
      'Смета минского пилота (10 114 BYN на 300 счетов и 210 первых взносов) и расчёт окупаемости для Осторожного, Базового и Ростового сценариев.',
    status: 'Гипотеза',
    source: 'смета пилота · 60 месяцев',
  },
  {
    num: '04',
    href: '/simulator',
    title: 'Квест «Поездка с друзьями»',
    metric: '80 из 140',
    summary:
      'Сцена 16 в действии: сравните выбор между 16 BYN выплаты в личный резерв и 20 BYN скидки на билет и посмотрите, что останется у всей группы.',
    status: 'Учебный пример',
    source: 'сцена 16 · командный разбор',
  },
  {
    num: '05',
    href: '/app',
    title: 'Интерактивное демо приложения',
    metric: '5 экранов',
    summary:
      'Полноценный прототип MyCap: кошелёк 100 BYN, общая цель с тумблером приватности, бонусы 20 vs 16 BYN, журнал с квитанцией и профиль с финансовым паспортом.',
    status: 'Учебный пример',
    source: 'интерактивный прототип',
  },
]

/** Крупная фото-сцена (05.jpg) и плавный переход к основным разделам проекта. */
export function NextChapters() {
  return (
    <section aria-labelledby="chapters-title" className="shell section-y">
      {/* Крупная фото-сцена 05 */}
      <Reveal className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-24">
        <div className="lg:col-span-7">
          <PhotoFrame
            src={PHOTOS['05']}
            alt={PHOTO_ALTS['05']}
            ratio="4/3"
            position="50% 35%"
            meta="Сцена 05"
            caption="«Сдвиньте взнос с 30 до 20 BYN» — решение остаётся за человеком, а приложение показывает последствия до подтверждения."
          />
        </div>
        <div className="lg:col-span-5">
          <p className="eyebrow text-accent">Позиционирование услуги</p>
          <h2 className="type-h2 mt-4">Никаких «чёрных ящиков»</h2>
          <p className="type-lead mt-5 text-ink-2">
            В концепции MyCap клиент сам подтверждает взнос и видит разницу между своим резервом и общей целью.
            При ошибке расчёта отвечает сервис, при спорном списании — банк-партнёр.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/app" variant="primary" icon={<Smartphone size={17} strokeWidth={1.75} />}>
              Открыть демо-приложение
            </ButtonLink>
            <ButtonLink href="/presentation" variant="secondary" icon={<Presentation size={17} strokeWidth={1.75} />}>
              Презентация
            </ButtonLink>
          </div>
        </div>
      </Reveal>

      {/* Переход к разделам */}
      <div className="pt-16 lg:pt-20">
        <SectionHeader
          id="chapters-title"
          index="04"
          chapter="Дальше по проекту"
          title="Все доказательства и расчёты — по главам"
          lead="От первичного опроса в Минске и 7P-архитектуры до сметы пилота и интерактивного разбора финальной сцены."
        />

        <div className="mt-12 divide-y divide-line border-y border-line">
          {CHAPTERS.map((ch, idx) => (
            <Reveal key={ch.href} delay={idx * 60}>
              <Link
                href={ch.href}
                prefetch={false}
                className="group grid items-baseline gap-4 py-7 transition-colors duration-300 ease-out-soft hover:bg-paper-deep/50 sm:px-4 md:grid-cols-12 md:gap-8 md:py-8"
              >
                <div className="flex items-baseline gap-4 md:col-span-4">
                  <span className="num text-sm font-semibold text-accent">{ch.num}</span>
                  <h3 className="type-h3 transition-colors group-hover:text-accent">{ch.title}</h3>
                </div>

                <div className="min-w-0 md:col-span-2">
                  <p className="num text-[1.25rem] font-bold leading-tight tracking-[-0.03em] text-ink lg:text-[1.5rem]">{ch.metric}</p>
                </div>

                <div className="md:col-span-5">
                  <p className="text-[0.9375rem] leading-relaxed text-ink-2">{ch.summary}</p>
                  <SourceTag status={ch.status} source={ch.source} className="mt-3" />
                </div>

                <div className="flex justify-end md:col-span-1">
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-full bg-surface text-ink ring-1 ring-line transition-transform duration-500 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-accent group-hover:text-obsidian group-hover:ring-accent"
                  >
                    <ArrowUpRight size={18} strokeWidth={1.75} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default NextChapters
