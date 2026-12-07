import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatMoney } from '@/components/ui/format'
import { Presentation, ArrowDown, Smartphone } from 'lucide-react'
import { W } from './model'

/** Полноэкранный editorial-герой: фото сцены 01, слоган, вход в продукт. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="px-3 pt-3 sm:px-4">
      <div className="relative mx-auto flex min-h-[calc(100dvh-6.5rem)] max-w-[100rem] flex-col overflow-hidden rounded-[2rem] bg-ink md:min-h-[44rem]">
        <PhotoFrame
          src={PHOTOS['01']}
          alt={PHOTO_ALTS['01']}
          ratio="fill"
          radius="none"
          priority
          position="62% 30%"
          className="absolute inset-0"
          overlay={<div aria-hidden="true" className="scrim-hero absolute inset-0" />}
        />

        <p className="relative mt-6 ml-6 inline-flex w-max items-center gap-2 rounded-full bg-ink/40 px-3 py-1.5 text-[0.75rem] font-medium text-white/85 ring-1 ring-white/15 backdrop-blur-md sm:ml-8">
          <span className="num font-semibold text-reserve">01</span>
          Сто рублей. Сколько отложишь?
        </p>

        <div className="relative mt-auto grid gap-10 px-6 pb-8 pt-24 sm:px-8 sm:pb-10 md:grid-cols-12 md:items-end lg:px-12 lg:pb-14">
          <div className="md:col-span-8 lg:col-span-7">
            <p className="eyebrow text-white/75">MyCap «Первый капитал» · проект финансовой услуги · БГЭУ</p>
            <h1 id="hero-title" className="type-display mt-5 text-white">
              Понемногу
              <br />
              на своё
            </h1>
            <p className="type-lead mt-6 max-w-[44ch] text-white/80">
              Сервис рассчитывает, сколько учащийся может отложить на личную или общую цель, — с учётом
              обязательных расходов и резерва до следующей выплаты.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="/app" variant="onDark" icon={<Smartphone size={17} strokeWidth={1.75} />}>
                Открыть приложение MyCap
              </ButtonLink>
              <ButtonLink href="#wallet" variant="ghostDark" icon={<ArrowDown size={18} strokeWidth={1.75} />}>
                Симулятор 100 BYN
              </ButtonLink>
              <ButtonLink href="/presentation" variant="ghostDark" icon={<Presentation size={17} strokeWidth={1.75} />}>
                Презентация
              </ButtonLink>
            </div>
          </div>

          {/* Плашка-квитанция учебного примера */}
          <aside
            aria-label="Учебный пример: бюджет до выплаты"
            className="hidden rounded-[1.5rem] bg-surface/95 p-5 text-ink shadow-float backdrop-blur-md md:col-span-4 md:col-start-9 md:block lg:col-span-3 lg:col-start-10"
          >
            <p className="text-[0.8125rem] font-medium text-ink-3">До выплаты · {W.horizonDays} учебных дней</p>
            <p className="type-stat-sm mt-2">{formatMoney(W.totalBudget)}</p>
            <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-[0.875rem]">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-ink-2">
                  <span aria-hidden="true" className="bg-hatch size-3 rounded-[3px]" />
                  Обязательные
                </dt>
                <dd className="num font-semibold">{formatMoney(W.mandatoryTotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-ink-2">
                  <span aria-hidden="true" className="size-3 rounded-[3px] bg-accent" />
                  На поездку
                </dt>
                <dd className="num font-semibold">{formatMoney(W.defaultContribution)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-ink-2">
                  <span aria-hidden="true" className="size-3 rounded-[3px] bg-reserve" />
                  Личный резерв
                </dt>
                <dd className="num font-semibold">{formatMoney(W.defaultReserve)}</dd>
              </div>
            </dl>
            <SourceTag status="Учебный пример" className="mt-5" />
          </aside>
        </div>
      </div>
    </section>
  )
}

export default HomeHero
