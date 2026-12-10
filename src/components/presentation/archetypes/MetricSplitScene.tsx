'use client'

import { assetPath } from '@/data/assets'
import { PILOT_TOTALS, QUALITY_KPIS } from '@/data/economics'
import { CHANNELS_Q27, STUDENT_CHAT_POST } from '@/data/marketing'
import { PILOT_CAMPAIGN_EFFICIENCY } from '@/data/marketing-academic'
import { BUDGET_100, GROUP_GOAL_DEMO, WALLET_DEFAULTS } from '@/data/product'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { AppScreenPreview, DeepLinksBar, getPhotoAlt, type SceneRenderProps } from '../ScenePrimitives'

/**
 * Архетип 2: metric-split (сцены `problem`, `receipt`, `channels`, `pilot`, `collaboration-card`, `services-mix`).
 * Крупная метрика/история слева + визуальная композиция справа.
 */
export function MetricSplitScene({ scene, links }: SceneRenderProps) {
  const isProblem = scene.id === 'problem'
  const isReceipt = scene.id === 'receipt'
  const isChannels = scene.id === 'channels'
  const isPilot = scene.id === 'pilot'
  const isCustomMarketing = !isProblem && !isReceipt && !isChannels && !isPilot

  return (
    <article className="ambient-emerald rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-white/10 sm:p-8 lg:p-10">
      <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Левая колонка: крупная метрика + редакционные строки с разделителями */}
        <div className="min-w-0 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow text-accent">{scene.chapter}</span>
            {scene.statusTag ? <SourceTag status={scene.statusTag} source={scene.chapter} /> : null}
          </div>

          <h1 className="mt-3 text-[clamp(1.625rem,3.4vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-ink">
            {scene.title}
          </h1>

          <div className="mt-5 border-y border-line py-4">
            <p
              className={cn(
                'num text-[clamp(2.25rem,5vw,4.25rem)] font-bold leading-[0.95] tracking-[-0.04em]',
                isProblem ? 'text-deficit-ink' : 'text-accent',
              )}
            >
              {scene.headlineStat}
            </p>
            <p className="mt-2 text-[1rem] leading-snug text-ink-2 sm:text-[1.125rem]">{scene.headlineLabel}</p>
          </div>

          {isProblem ? (
            <dl className="divide-y divide-line text-[0.9375rem]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">Обязательные расходы (5 дней)</dt>
                <dd className="num font-bold text-ink">{WALLET_DEFAULTS.mandatoryTotal} BYN</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">Взнос на цель / резерв</dt>
                <dd className="num font-bold text-ink">
                  {WALLET_DEFAULTS.defaultContribution} / {WALLET_DEFAULTS.defaultReserve} BYN
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">При срочной трате {WALLET_DEFAULTS.urgentExpense} BYN</dt>
                <dd className="num font-bold text-deficit-ink">−{WALLET_DEFAULTS.deficitAtDefault} BYN дефицит</dd>
              </div>
            </dl>
          ) : null}

          {isReceipt ? (
            <div className="divide-y divide-line text-[0.9375rem]">
              <div className="py-3">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">Зона MyCap</p>
                <p className="mt-1 text-ink">{GROUP_GOAL_DEMO.responsibilitySplit.mycap}</p>
              </div>
              <div className="py-3">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                  Зона банка-партнёра
                </p>
                <p className="mt-1 text-ink">{GROUP_GOAL_DEMO.responsibilitySplit.bank}</p>
              </div>
              {links.appCallout ? (
                <div className="grid gap-2 pt-3 sm:grid-cols-2">
                  {links.appCallout
                    .flatMap((step) => (step ? [step] : []))
                    .map((step, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-xl bg-paper p-3 text-[0.875rem] ring-1 ring-line"
                      >
                        <span className="num inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[0.75rem] font-bold text-obsidian">
                          {i + 1}
                        </span>
                        <span className="font-medium text-ink">{step.label}</span>
                      </div>
                    ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {isChannels ? (
            <div className="mt-4 space-y-3">
              {CHANNELS_Q27.slice(0, 4).map((ch) => (
                <div key={ch.id} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-[0.875rem]">
                    <span className="font-semibold text-ink">{ch.label}</span>
                    <span className="num text-ink-2">
                      {ch.mentions} из 48 ({ch.shareOf48.toFixed(1).replace('.', ',')} %)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-paper-deep">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        ch.priority === 'Основной' ? 'bg-accent' : 'bg-white/20',
                      )}
                      style={{ width: `${(ch.mentions / 48) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              <p className="pt-1 text-[0.8125rem] text-ink-3">
                Опрос 48 учащихся Минска (до 2 ответов): приоритет — приложение банка и студчаты, соцсети — платный тест.
              </p>
            </div>
          ) : null}

          {isPilot ? (
            <dl className="divide-y divide-line text-[0.9375rem]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">План счетов → первые взносы</dt>
                <dd className="num font-bold text-ink">
                  {PILOT_TOTALS.plannedAccounts} → {PILOT_TOTALS.plannedActivations} ({PILOT_TOTALS.activationPercent} %)
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">Коммуникации + поощрения</dt>
                <dd className="num font-bold text-ink">4 720 + 5 394 = 10 114 BYN</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">LTV / CAC и когортный ROMI</dt>
                <dd className="num font-bold text-accent">
                  {PILOT_CAMPAIGN_EFFICIENCY.ltvFull.toFixed(2).replace('.', ',')} BYN ({PILOT_CAMPAIGN_EFFICIENCY.ltvCacRatio.toFixed(2).replace('.', ',')}×) · ROMI +{PILOT_CAMPAIGN_EFFICIENCY.romiFullPercent.toFixed(1).replace('.', ',')} %
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-ink-2">ДРР и безубыточность fixed (4 500 BYN)</dt>
                <dd className="num font-semibold text-growth-ink">
                  ДРР {PILOT_CAMPAIGN_EFFICIENCY.drrFullPercent.toFixed(1).replace('.', ',')} % · {PILOT_CAMPAIGN_EFFICIENCY.fixedBreakevenUsers} акт. · {QUALITY_KPIS[3].target.split('·')[0].trim()}
                </dd>
              </div>
            </dl>
          ) : null}

          {isCustomMarketing ? (
            <ul className="divide-y divide-line text-[0.9375rem]">
              {scene.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-3 py-3 text-ink-2">
                  <span className="num mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[0.75rem] font-bold text-accent">
                    0{idx + 1}
                  </span>
                  <span className="leading-snug text-ink">{bullet}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <DeepLinksBar links={links.deepLinks} className="mt-6" />
        </div>

        {/* Правая колонка: визуальная композиция под конкретную сцену */}
        <div className="min-w-0 lg:col-span-6">
          {isReceipt ? (
            <div className="rounded-[1.5rem] bg-paper-deep p-5 sm:p-6">
              <AppScreenPreview screen="receipt" alt="Экран квитанции учебного перевода MyCap на 30 BYN" />
            </div>
          ) : null}

          {isProblem ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[1.5rem] bg-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт */}
                <img
                  src={assetPath(scene.photo)}
                  alt={getPhotoAlt(scene.photo, scene.title)}
                  width={1448}
                  height={1086}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-1 gap-2 rounded-[1.25rem] bg-paper p-3.5 ring-1 ring-line sm:grid-cols-3 sm:p-4">
                <div className="min-w-0 px-1 py-1">
                  <p className="text-[0.75rem] text-ink-3">{BUDGET_100[0].label.split(' ')[0]} + еда</p>
                  <p className="num mt-0.5 text-[1rem] font-bold text-ink">{WALLET_DEFAULTS.mandatoryTotal} BYN</p>
                </div>
                <div className="min-w-0 rounded-xl bg-reserve-soft px-2.5 py-1.5">
                  <p className="text-[0.75rem] text-reserve-ink">Резерв</p>
                  <p className="num mt-0.5 text-[1rem] font-bold text-reserve-ink">
                    {WALLET_DEFAULTS.defaultReserve} BYN
                  </p>
                </div>
                <div className="min-w-0 rounded-xl bg-deficit-soft px-2.5 py-1.5">
                  <p className="text-[0.75rem] text-deficit-ink">Срочная трата</p>
                  <p className="num mt-0.5 text-[1rem] font-bold text-deficit-ink">
                    {WALLET_DEFAULTS.urgentExpense} BYN
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {isChannels ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[1.5rem] bg-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт */}
                <img
                  src={assetPath(scene.photo)}
                  alt={getPhotoAlt(scene.photo, scene.title)}
                  width={1448}
                  height={1086}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
                <p className="eyebrow text-accent">Макет поста в студчате</p>
                <p className="mt-1.5 text-[1rem] font-bold text-ink">{STUDENT_CHAT_POST.headline}</p>
                <p className="num mt-1 text-[0.875rem] font-medium text-ink-2">
                  300 − 100 − 150 = 50 BYN на цель до стипендии
                </p>
              </div>
            </div>
          ) : null}

          {isPilot ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[1.5rem] bg-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт */}
                <img
                  src={assetPath(scene.photo)}
                  alt={getPhotoAlt(scene.photo, scene.title)}
                  width={1448}
                  height={1086}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
                <div>
                  <p className="text-[0.75rem] text-ink-3">Порог пилота (3 мес.)</p>
                  <p className="num mt-1 text-[1.25rem] font-bold text-ink">
                    {PILOT_TOTALS.basePilot3MonthNeedDisplay}
                  </p>
                </div>
                <div>
                  <p className="text-[0.75rem] text-ink-3">Ожидаемый CAC</p>
                  <p className="num mt-1 text-[1.25rem] font-bold text-accent">
                    {PILOT_TOTALS.cacPerActivatedUser.toFixed(2).replace('.', ',')} BYN
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {isCustomMarketing ? (
            scene.id === 'collaboration-card' ? (
              <div className="space-y-4">
                <div className="rounded-[1.75rem] bg-paper-deep/90 p-2 ring-1 ring-line">
                  <div className="overflow-hidden rounded-[calc(1.75rem-0.5rem)] bg-ink shadow-float ring-1 ring-white/15">
                    {/* eslint-disable-next-line @next/next/no-img-element -- локальный мокап карты MyCap Card */}
                    <img
                      src={assetPath('/app-screens/mycap-card-front.jpg')}
                      alt="Банковская карта MyCap Card (MyCap × Банк-партнёр)"
                      width={1024}
                      height={646}
                      className="aspect-[1.586/1] w-full object-cover"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-paper p-3 ring-1 ring-line">
                    <p className="num text-[0.9375rem] font-bold text-accent">3 / 5 / 10%</p>
                    <p className="mt-0.5 text-[0.75rem] text-ink-2">Автонакопление в цель</p>
                  </div>
                  <div className="rounded-2xl bg-paper p-3 ring-1 ring-line">
                    <p className="num text-[0.9375rem] font-bold text-reserve-ink">до −15%</p>
                    <p className="mt-0.5 text-[0.75rem] text-ink-2">Скидки у партнёров</p>
                  </div>
                  <div className="rounded-2xl bg-paper p-3 ring-1 ring-line">
                    <p className="num text-[0.9375rem] font-bold text-growth-ink">0% ЗП</p>
                    <p className="mt-0.5 text-[0.75rem] text-ink-2">MyCap Salary 2-в-1</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="overflow-hidden rounded-[1.5rem] bg-paper-deep ring-1 ring-line">
                  {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт */}
                  <img
                    src={assetPath(scene.photo)}
                    alt={getPhotoAlt(scene.photo, scene.title)}
                    width={1448}
                    height={1086}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <div className="rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
                  <p className="eyebrow text-accent">{scene.chapter}</p>
                  <p className="mt-1 text-[0.9375rem] font-semibold text-ink">{scene.headlineLabel}</p>
                </div>
              </div>
            )
          ) : null}
        </div>
      </div>
    </article>
  )
}
