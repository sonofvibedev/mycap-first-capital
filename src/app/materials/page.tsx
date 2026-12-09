import type { Metadata } from 'next'
import { Download, ExternalLink, FileSpreadsheet, FileText, Globe, ShieldCheck } from 'lucide-react'
import { PHOTO_ALTS, PHOTOS, assetPath } from '@/data/assets'
import { MATERIAL_ITEMS } from '@/data/materials'
import type { MaterialItem } from '@/data/types'
import { IconBadge } from '@/components/ui/FintechIcons'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { SourceTag } from '@/components/ui/SourceTag'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Reveal } from '@/components/ui/Reveal'

export const metadata: Metadata = {
  title: 'Материалы и первоисточники',
  description:
    'Полный комплект первоисточников проекта MyCap «Первый капитал»: отчёт PDF, анкета DOCX, итоговые таблицы Excel, вывод IBM SPSS Statistics, автономная финансовая модель и макет объявления.',
}

const GROUPS: readonly {
  kind: MaterialItem['kind']
  index: string
  title: string
  subtitle: string
  status: 'Опрос' | 'Статистика' | 'Гипотеза'
  source: string
}[] = [
  {
    kind: 'document',
    index: '01',
    title: 'Документы и отчёт исследования',
    subtitle: 'Сводные графики по минской подвыборке 48 учащихся и полный бланк первичной анкеты.',
    status: 'Опрос',
    source: '25.11–02.12.2026 · 107 / 48 анкет',
  },
  {
    kind: 'data',
    index: '02',
    title: 'Таблицы данных и вывод IBM SPSS Statistics',
    subtitle: 'Исходные частоты, перекрёстные таблицы и оригинальный экспорт статистических процедур.',
    status: 'Статистика',
    source: 'Excel + экспорт IBM SPSS',
  },
  {
    kind: 'interactive',
    index: '03',
    title: 'Интерактивные HTML-первоисточники',
    subtitle: 'Автономная 60-месячная модель с 14 параметрами и готовый макет объявления для студчата.',
    status: 'Гипотеза',
    source: 'открываются локально в браузере',
  },
]

function KindIcon({ kind }: { kind: MaterialItem['kind'] }) {
  if (kind === 'document') return <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
  if (kind === 'data') return <FileSpreadsheet size={20} strokeWidth={1.75} aria-hidden="true" />
  return <Globe size={20} strokeWidth={1.75} aria-hidden="true" />
}

function canOpenInlineInBrowser(fileName: string): boolean {
  return fileName.endsWith('.html') || fileName.endsWith('.pdf')
}

export default function MaterialsPage() {
  return (
    <div className="pb-16">
      {/* ---------- Редакционный заголовок + живое фото J.jpg ---------- */}
      <section className="shell pt-10 sm:pt-14">
        <SectionHeader
          as="h1"
          index="05"
          chapter="Материалы и первоисточники"
          title="Шесть файлов, на которых держится каждая цифра проекта"
          lead="Анкета, итоговые таблицы, оригинальный вывод IBM SPSS Statistics, отчёт с графиками, автономная финансовая модель и образец объявления. Любой файл можно открыть или скачать напрямую для проверки."
          status="Опрос"
          source="6 первоисточников · доступны статически без сервера"
        />

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-6">
            <PhotoFrame
              src={PHOTOS.J}
              alt={PHOTO_ALTS.J}
              ratio="4/3"
              priority
              meta="Первоисточники"
              caption="Макет объявления, анкета, таблицы IBM SPSS и финансовая модель проверены на согласованность чисел"
            />
          </div>

          <div className="min-w-0 space-y-6 lg:col-span-6">
            <p className="eyebrow text-accent">Состав комплекта</p>
            <h2 className="type-h3 max-w-[28ch]">
              Прозрачная трассировка: от сырого вопроса анкеты до 54-го месяца окупаемости
            </h2>
            <p className="type-body text-ink-2">
              Все числа на страницах исследования, маркетинга и экономики взяты из этих шести файлов. Ни один расчёт не
              спрятан за скриншотом — любой желающий может открыть HTML-вывод SPSS или финансовую модель в отдельной вкладке и
              пересчитать любой показатель самостоятельно.
            </p>

            <dl className="grid grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-[0.8125rem] text-ink-3">Файлов в архиве</dt>
                <dd className="num mt-1 text-[2rem] font-bold leading-none text-ink">{MATERIAL_ITEMS.length}</dd>
              </div>
              <div>
                <dt className="text-[0.8125rem] text-ink-3">Валидных анкет</dt>
                <dd className="num mt-1 text-[2rem] font-bold leading-none text-accent">107 / 48</dd>
              </div>
              <div>
                <dt className="text-[0.8125rem] text-ink-3">Горизонт модели</dt>
                <dd className="num mt-1 text-[2rem] font-bold leading-none text-ink">60 мес.</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ---------- Библиотека 6 материалов по типам ---------- */}
      <section aria-label="Список файлов проекта" className="shell mt-16 space-y-14 sm:mt-20">
        {GROUPS.map((group) => {
          const items = MATERIAL_ITEMS.filter((item) => item.kind === group.kind)
          return (
            <Reveal key={group.kind} as="div" className="border-t border-line-strong pt-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
                {/* Левая колонка: название категории */}
                <div className="min-w-0 md:col-span-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="num text-sm font-semibold text-accent">{group.index}</span>
                    <span className="eyebrow text-ink-3">
                      {items.length} {items.length === 1 ? 'файл' : 'файла'}
                    </span>
                  </div>
                  <h2 className="type-h3 mt-2 text-ink">{group.title}</h2>
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-2">{group.subtitle}</p>
                  <div className="mt-4">
                    <SourceTag status={group.status} source={group.source} />
                  </div>
                </div>

                {/* Правая колонка: редакционный реестр файлов */}
                <div className="min-w-0 divide-y divide-line rounded-[1.5rem] bg-surface px-5 shadow-soft ring-1 ring-line sm:px-7 md:col-span-8">
                  {items.map((item) => {
                    const href = assetPath(`/materials/${item.fileName}`)
                    const openInline = canOpenInlineInBrowser(item.fileName)
                    return (
                      <article
                        key={item.id}
                        className="flex flex-col justify-between gap-5 py-6 sm:flex-row sm:items-start"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <IconBadge tone={item.kind === 'data' ? 'gold' : 'emerald'} size="sm">
                              <KindIcon kind={item.kind} />
                            </IconBadge>
                            <span className="num rounded-full bg-paper-deep px-3 py-1 text-[0.75rem] font-semibold text-ink ring-1 ring-line">
                              {item.format}
                            </span>
                            <span className="truncate font-mono text-[0.75rem] text-ink-3">{item.fileName}</span>
                          </div>

                          <h3 className="mt-3 text-[1.1875rem] font-bold leading-snug text-ink">{item.title}</h3>
                          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{item.description}</p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                          {openInline ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener"
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 text-[0.875rem] font-semibold text-obsidian transition-colors hover:bg-accent-strong"
                            >
                              Открыть
                              <ExternalLink size={15} strokeWidth={1.85} aria-hidden="true" />
                            </a>
                          ) : null}
                          <a
                            href={href}
                            download={item.fileName}
                            className={
                              openInline
                                ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-paper px-5 text-[0.875rem] font-semibold text-ink ring-1 ring-line transition-colors hover:ring-line-strong'
                                : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 text-[0.875rem] font-bold text-obsidian transition-colors hover:bg-accent-vivid'
                            }
                          >
                            Скачать
                            <Download size={15} strokeWidth={1.85} aria-hidden="true" />
                          </a>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>
            </Reveal>
          )
        })}
      </section>

      {/* ---------- Тёмный финальный блок сверки с фото 15.jpg ---------- */}
      <Reveal as="section" className="shell mt-16 sm:mt-20">
        <div className="grid grid-cols-1 items-center gap-8 rounded-[2rem] bg-ink p-6 text-white shadow-float sm:p-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <p className="eyebrow text-reserve">Проверка для комиссии</p>
            <h2 className="type-h2 text-white">Честные границы данных и открытая методология</h2>
            <p className="text-[1rem] leading-relaxed text-white/75">
              Данные анкетирования (25.11–02.12.2026) относятся к доступной неслучайной выборке и описывают опрошенную
              группу учащихся Минска. Финансовая модель на 60 месяцев и условия партнёрств являются проектными
              гипотезами, которые проверяются в трёхмесячном пилоте.
            </p>
            <p className="flex items-start gap-2.5 text-[0.875rem] text-white/80">
              <ShieldCheck size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-reserve" aria-hidden="true" />
              <span>
                Все ссылки на файлы работают автономно с учётом префикса публикации на GitHub Pages и не требуют
                бэкенд-сервера.
              </span>
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/faq" variant="onDark">
                Перейти к 30 ответам FAQ
              </ButtonLink>
              <ButtonLink href="/presentation" variant="ghostDark">
                Открыть режим презентации
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PhotoFrame
              src={PHOTOS['15']}
              alt={PHOTO_ALTS['15']}
              ratio="4/3"
              tone="dark"
              meta="Сцена 15"
              caption="План трёхмесячного пилота: 300 счетов, 210 первых взносов, смета 10 114 BYN"
            />
          </div>
        </div>
      </Reveal>
    </div>
  )
}
