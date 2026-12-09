import { ArrowDown } from 'lucide-react'
import { assetPath, PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { FxPresentationIcon, FxShieldReserveIcon, FxWalletIcon } from '@/components/ui/FintechIcons'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatMoney } from '@/components/ui/format'
import { W } from './model'

/**
 * Первый экран главной страницы (Nordic Fintech):
 * компактная посадка на мобильном (390×844 и landscape 844×390) без пустых простыней,
 * прямое объяснение модели 100 BYN и витрина физической карты MyCap Card.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="px-2.5 pt-2 sm:px-4 sm:pt-3">
      {/* Внешний Double-Bezel корпус */}
      <div className="mx-auto max-w-[84rem] rounded-[2rem] bg-paper-deep/80 p-1.5 ring-1 ring-line sm:rounded-[2.25rem] sm:p-2">
        <div className="relative overflow-hidden rounded-[calc(2rem-0.375rem)] bg-ink text-white shadow-float sm:rounded-[calc(2.25rem-0.5rem)]">
          <PhotoFrame
            src={PHOTOS['01']}
            alt={PHOTO_ALTS['01']}
            ratio="fill"
            radius="none"
            priority
            position="64% 30%"
            className="absolute inset-0 opacity-45"
            overlay={<div aria-hidden="true" className="scrim-hero absolute inset-0" />}
          />

          <div className="relative z-10 grid items-center gap-6 px-5 py-6 sm:px-8 sm:py-9 md:grid-cols-12 md:gap-8 lg:px-12 lg:py-12">
            {/* Левая колонка: суть сервиса, объяснение 100 BYN и действия */}
            <div className="min-w-0 md:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3 py-1 text-[0.75rem] font-semibold text-on-dark-2 ring-1 ring-white/15">
                <span aria-hidden="true" className="size-2 rounded-full bg-accent-vivid" />
                <span>MyCap «Первый капитал» · финансовый сервис для студентов БГЭУ</span>
              </div>

              <h1
                id="hero-title"
                className="mt-3.5 text-[clamp(2.25rem,6.5vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white sm:mt-4"
              >
                Понемногу на своё<span className="text-accent-vivid">.</span>
              </h1>

              <p className="mt-3 max-w-[46ch] text-[0.9375rem] leading-[1.5] text-on-dark-2 sm:mt-4 sm:text-[1.125rem]">
                Сервис заранее считает безопасный взнос на личную или общую цель с друзьями и сохраняет личный резерв до следующей выплаты.
              </p>

              {/* Ясное объяснение 100 BYN на первом экране (видно и на телефоне, и на ПК) */}
              <div className="mt-4 rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/12 sm:mt-5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <FxShieldReserveIcon size={15} className="text-accent-vivid" />
                    Учебный пример недели до стипендии ({formatMoney(W.totalBudget)})
                  </span>
                  <span className="num font-semibold text-reserve">{W.horizonDays} учебных дней</span>
                </div>
                <p className="mt-1.5 text-[0.8125rem] leading-[1.45] text-on-dark-2">
                  <strong className="num font-semibold text-white">{W.mandatoryTotal} BYN</strong> закрывают базу на метро и еду, а оставшиеся{' '}
                  <strong className="num font-semibold text-white">{W.freePool} BYN</strong> вы делите между целью и личным резервом.
                </p>

                {/* Наглядная пропорция 50 / 30 / 20 прямо в первом экране */}
                <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <span className="h-full w-1/2 bg-white/35" />
                  <span className="h-full w-[30%] bg-accent-vivid" />
                  <span className="h-full w-1/5 bg-reserve" />
                </div>
                <div className="num mt-1.5 flex flex-wrap justify-between gap-2 text-[0.6875rem] font-medium text-on-dark-2">
                  <span>50 BYN база</span>
                  <span className="text-accent-vivid">{W.defaultContribution} BYN в цель</span>
                  <span className="text-reserve">{W.defaultReserve} BYN резерв</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                <ButtonLink href="/app" variant="primary" icon={<FxWalletIcon size={17} strokeWidth={1.75} />}>
                  Открыть приложение
                </ButtonLink>
                <ButtonLink href="#wallet" variant="ghostDark" icon={<ArrowDown size={17} strokeWidth={1.75} />}>
                  Каскад 100 BYN
                </ButtonLink>
                <ButtonLink
                  href="/presentation"
                  variant="ghostDark"
                  icon={<FxPresentationIcon size={16} strokeWidth={1.75} />}
                  className="hidden sm:inline-flex"
                >
                  Презентация
                </ButtonLink>
              </div>
            </div>

            {/* Правая колонка: физическая/виртуальная карта MyCap Card в Double-Bezel лотке */}
            <aside
              aria-label="Карта MyCap Card и сводка бюджета"
              className="min-w-0 md:col-span-5"
            >
              <div className="rounded-[1.75rem] bg-white/[0.05] p-2 ring-1 ring-accent/20 shadow-[0_0_56px_-18px_rgb(16_185_129/0.35)]">
                <div className="overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-obsidian ring-1 ring-white/10 shadow-float md:transition-transform md:duration-500 md:hover:scale-[1.01]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- локальный ассет через assetPath */}
                  <img
                    src={assetPath('/app-screens/mycap-card-front.jpg')}
                    alt="Банковская карта MyCap Card Student Edition от банка-партнёра"
                    width={1024}
                    height={646}
                    className="aspect-[1.586/1] w-full object-cover"
                  />
                </div>

                <div className="mt-2 hidden items-center justify-between gap-3 rounded-2xl bg-surface/95 px-4 py-3 text-ink ring-1 ring-line sm:flex">
                  <div>
                    <p className="text-[0.75rem] font-semibold text-ink-3">MyCap Card · Банк-партнёр</p>
                    <p className="mt-0.5 text-[0.875rem] font-bold text-ink">
                      Автонакопление 3–10% и скидки у партнёров
                    </p>
                  </div>
                  <SourceTag status="Учебный пример" />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeHero
