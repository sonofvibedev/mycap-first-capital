import type { Metadata } from 'next'
import { PHOTO_ALTS, PHOTOS } from '@/data/assets'
import { SIMULATOR_CONFIG } from '@/data/simulator'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Reveal } from '@/components/ui/Reveal'
import { formatMoney } from '@/components/ui/format'
import { TripQuest } from '@/components/simulator/TripQuest'

export const metadata: Metadata = {
  title: 'Квест «Поездка с друзьями»',
  description:
    'Автономный 3-шаговый симулятор MyCap: распределите 100 BYN на 5 учебных дней, пройдите внезапную трату 30 BYN, выберите приветственный бонус и сравните результат с контрольным примером на троих.',
}

const CONTEXT_ITEMS = [
  {
    label: 'Стартовый бюджет',
    value: formatMoney(SIMULATOR_CONFIG.startBudget),
    detail: 'На 5 учебных дней до следующей выплаты',
  },
  {
    label: 'Обязательные траты',
    value: formatMoney(SIMULATOR_CONFIG.mandatoryExpenses),
    detail: `${formatMoney(SIMULATOR_CONFIG.metro, 2)} метро + ${formatMoney(SIMULATOR_CONFIG.groceries, 2)} продукты + ${formatMoney(SIMULATOR_CONFIG.priceGap, 2)} запас`,
  },
  {
    label: 'Свободный пул',
    value: formatMoney(SIMULATOR_CONFIG.freePool),
    detail: 'Делится между взносом на поездку и личным резервом',
  },
  {
    label: 'Билет и команда',
    value: `${formatMoney(SIMULATOR_CONFIG.ticketPrice)} / чел.`,
    detail: 'Двое напарников откладывают по 30 BYN и выбирают скидку 20 BYN',
  },
] as const

export default function SimulatorPage() {
  return (
    <div className="pb-16">
      {/* ---------- Редакционный вводный блок ---------- */}
      <section className="shell pt-10 sm:pt-14">
        <SectionHeader
          as="h1"
          index="04"
          chapter="Интерактивный квест"
          title="Поездка с друзьями: три решения за три минуты"
          lead="Автономный браузерный тренажёр механики MyCap. Пройдите три коротких раунда со смартфона или ноутбука и посмотрите, как ваш выбор меняет и личный резерв, и общий прогресс поездки."
          status={SIMULATOR_CONFIG.status}
          source="сцена 16 · автономная симуляция в браузере"
        />

        {/* Вводный контекст + живое фото 4:3 */}
        <div className="mt-10 grid items-start gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <dl className="divide-y divide-line border-y border-line">
              {CONTEXT_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-1 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <dt className="text-[0.875rem] font-medium text-ink-3 sm:col-span-4">{item.label}</dt>
                  <dd className="num text-[1.375rem] font-bold tracking-[-0.02em] text-ink sm:col-span-3">
                    {item.value}
                  </dd>
                  <dd className="text-[0.875rem] leading-snug text-ink-2 sm:col-span-5">{item.detail}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-2">
              Все расчёты выполняются локально в вашем браузере и не передаются на сервер. Симулятор воспроизводит ту же
              математику, по которой проверяется контрольный пример защиты на троих участников.
            </p>
          </div>

          <div className="lg:col-span-5">
            <PhotoFrame
              src={PHOTOS['16']}
              alt={PHOTO_ALTS['16']}
              ratio="4/3"
              priority
              meta="Сцена 16"
              caption="Трое друзей планируют общую поездку, сохраняя деньги на собственных счетах"
            />
          </div>
        </div>
      </section>

      {/* ---------- Сам 3-шаговый квест ---------- */}
      <section aria-label="Симулятор «Поездка с друзьями»" className="shell mt-12 sm:mt-16">
        <TripQuest />
      </section>

      {/* ---------- Переход к смежным разделам ---------- */}
      <Reveal as="section" className="shell mt-16 border-t border-line pt-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-ink-3">Что посмотреть дальше</p>
            <h2 className="type-h3 mt-2 max-w-[34ch]">
              Эта же механика в презентации и ответах на частые вопросы
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/presentation" variant="primary">
              Открыть презентацию
            </ButtonLink>
            <ButtonLink href="/faq" variant="secondary">
              Частые вопросы
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
