import type { Metadata } from 'next'
import { FAQ_CATEGORIES, FAQ_ITEMS } from '@/data/faq'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Reveal } from '@/components/ui/Reveal'
import { FaqDirectory } from '@/components/faq/FaqDirectory'

export const metadata: Metadata = {
  title: 'FAQ — Частые вопросы',
  description:
    'Ответы на частые вопросы о сервисе MyCap «Первый капитал»: устройство услуги, хранение денег, партнёрства, экономика пилота, исследование и квест.',
}

export default function FaqPage() {
  return (
    <div className="pb-16">
      {/* ---------- Редакционный заголовок ---------- */}
      <section className="shell pt-10 sm:pt-14">
        <SectionHeader
          as="h1"
          index="06"
          chapter="FAQ"
          title="Частые вопросы о MyCap"
          lead="Быстрый поиск по всем темам сервиса: от разделения ролей с банком и приватности личного бюджета до партнёрских программ, финансовой модели и методологии исследования."
          status="Опрос"
          source={`${FAQ_ITEMS.length} ответов · ${FAQ_CATEGORIES.length} тематических блока`}
        />

        {/* Краткая сводка 3 блоков */}
        <dl className="mt-10 grid gap-4 border-y border-line py-6 sm:grid-cols-3">
          {FAQ_CATEGORIES.map((cat, idx) => {
            const count = FAQ_ITEMS.filter((item) => item.category === cat).length
            return (
              <div key={cat} className="flex items-baseline justify-between gap-3 sm:flex-col sm:gap-1">
                <dt className="text-[0.875rem] font-medium text-ink-3">
                  <span className="num mr-2 font-semibold text-accent">0{idx + 1}</span>
                  {cat}
                </dt>
                <dd className="num text-[1.5rem] font-bold leading-none text-ink">{count} вопросов</dd>
              </div>
            )
          })}
        </dl>
      </section>

      {/* ---------- Интерактивный каталог FAQ ---------- */}
      <section aria-label="Список вопросов и ответов" className="shell mt-10 sm:mt-12">
        <FaqDirectory />
      </section>

      {/* ---------- Завершающий переход ---------- */}
      <Reveal as="section" className="shell mt-16 border-t border-line pt-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-ink-3">Нужен первоисточник?</p>
            <h2 className="type-h3 mt-2 max-w-[36ch]">
              Откройте исходные файлы SPSS и финмодели или перейдите к проекторным слайдам
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/materials" variant="primary">
              Открыть 6 материалов
            </ButtonLink>
            <ButtonLink href="/presentation" variant="secondary">
              Режим презентации
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
