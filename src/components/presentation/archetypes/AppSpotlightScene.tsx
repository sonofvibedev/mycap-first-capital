'use client'

import { PILOT_TOTALS } from '@/data/economics'
import { ABC_GROUPS, ABC_PARETO } from '@/data/marketing'
import { SourceTag } from '@/components/ui/SourceTag'
import { AppScreenPreview, DeepLinksBar, type AppScreenPngKey, type SceneRenderProps } from '../ScenePrimitives'

const SCENE_TO_SCREEN: Record<string, AppScreenPngKey> = {
  service: 'wallet',
  group: 'group',
  pricing: 'bonuses',
}

const SCREEN_ALTS: Record<AppScreenPngKey, string> = {
  wallet: 'Скриншот экрана «Кошелёк» демо-приложения MyCap: расчёт взноса 20–30 BYN и резерва',
  receipt: 'Скриншот квитанции учебного перевода MyCap',
  group: 'Скриншот экрана «Общие цели» демо-приложения MyCap: Поездка с друзьями 60 из 120 BYN',
  bonuses: 'Скриншот экрана «Бонусы и партнёры» демо-приложения MyCap: выбор 20 BYN скидки или 16 BYN выплаты',
}

/**
 * Архетип 4: app-spotlight (сцены 05 `service`, 07 `group`, 13 `pricing`).
 * Встроенный реальный скриншот из `public/app-screens/` (через assetPath) + пронумерованные выноски-указатели.
 */
export function AppSpotlightScene({ scene, links }: SceneRenderProps) {
  const screenKey: AppScreenPngKey = SCENE_TO_SCREEN[scene.id] ?? 'wallet'
  const callouts = (links.appCallout ?? []).flatMap((step) => (step ? [step] : []))

  return (
    <article className="rounded-[2rem] bg-paper-deep p-5 ring-1 ring-line sm:p-8 lg:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Левая колонка: главный тезис, метрика, пронумерованные шаги 1 -> 2 -> 3 */}
        <div className="min-w-0 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="eyebrow text-accent">{scene.chapter}</span>
            {scene.statusTag ? <SourceTag status={scene.statusTag} source="Интерфейс MyCap" /> : null}
          </div>

          <h1 className="mt-3 text-[clamp(1.625rem,3.4vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-ink">
            {scene.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-y border-line-strong py-3.5">
            <span className="num text-[clamp(1.875rem,4vw,3.25rem)] font-bold leading-none tracking-[-0.035em] text-accent">
              {scene.headlineStat}
            </span>
            <span className="text-[0.9375rem] font-medium text-ink-2 sm:text-[1rem]">{scene.headlineLabel}</span>
          </div>

          {/* Пронумерованные выноски-указатели к экрану приложения */}
          {callouts.length > 0 ? (
            <ol className="mt-5 space-y-2.5" aria-label="Разбор элементов экрана">
              {callouts.map((step, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3.5 rounded-2xl bg-surface p-3.5 shadow-soft ring-1 ring-line"
                >
                  <span className="num inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[0.875rem] font-bold text-white">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.9375rem] font-semibold text-ink sm:text-[1rem]">
                      <span aria-hidden="true" className="mr-1.5 text-accent">
                        →
                      </span>
                      {step.label}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}

          {/* Для сцены pricing (13) — компактная полоса ABC-анализа Q21 и тарифа */}
          {scene.id === 'pricing' ? (
            <div className="mt-4 grid gap-2.5 rounded-2xl bg-surface-soft p-4 ring-1 ring-line sm:grid-cols-2">
              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">
                  ABC-анализ (Q21 · {ABC_GROUPS[0].totalMentions} упом.)
                </p>
                <p className="mt-1 text-[0.875rem] text-ink">
                  <strong className="num text-accent">{ABC_PARETO[0].label.split(' ')[0]} (24)</strong> +{' '}
                  <strong className="num text-accent">Кафе (16)</strong> = 40 из 71 упоминания
                </p>
              </div>
              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-3">Тарифная модель</p>
                <p className="mt-1 text-[0.875rem] text-ink">
                  База <strong>0 BYN</strong> (18 из 48) · Pro{' '}
                  <strong className="num">{PILOT_TOTALS.proMonthlyPrice} BYN/мес.</strong> (допущение)
                </p>
              </div>
            </div>
          ) : null}

          <DeepLinksBar links={links.deepLinks} className="mt-6" />
        </div>

        {/* Правая колонка: реальный скриншот смартфона из public/app-screens/ */}
        <div className="min-w-0 lg:col-span-5">
          <AppScreenPreview screen={screenKey} alt={SCREEN_ALTS[screenKey]} />
        </div>
      </div>
    </article>
  )
}
