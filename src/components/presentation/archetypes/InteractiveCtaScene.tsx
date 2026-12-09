'use client'

import { useState } from 'react'
import { assetPath } from '@/data/assets'
import { RESEARCH_METHOD_NOTE, SAMPLE_FUNNEL } from '@/data/research'
import { CONTROL_EXPECTED_SUMMARY } from '@/data/simulator'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { DeepLinksBar, getPhotoAlt, type SceneRenderProps } from '../ScenePrimitives'

/**
 * Архетип 6: interactive-cta (сцены 03 `experience` и 16 `game`).
 * Тёмная сцена `bg-ink` с карточками шагов/разбора, интерактивом (на сцене 16) и крупным переходом к исследованию/квесту.
 */
export function InteractiveCtaScene({ scene, links }: SceneRenderProps) {
  const isGame = scene.id === 'game'
  const [strategy, setStrategy] = useState<'cash' | 'discount'>('cash')

  const alt = CONTROL_EXPECTED_SUMMARY.alternativeComparison
  const activeSummary =
    strategy === 'cash'
      ? {
          title: 'Выплата 16 BYN первому, двое берут скидку 20 BYN',
          saved: CONTROL_EXPECTED_SUMMARY.saved,
          cost: CONTROL_EXPECTED_SUMMARY.cost,
          remaining: CONTROL_EXPECTED_SUMMARY.remaining,
          balances: CONTROL_EXPECTED_SUMMARY.balances,
          note: 'У первого участника сохраняется личный резерв 16 BYN до следующей выплаты.',
        }
      : {
          title: 'Все трое выбирают скидку 20 BYN у партнёров',
          saved: alt.saved,
          cost: alt.cost,
          remaining: alt.remaining,
          balances: alt.balances,
          note: alt.explanation,
        }

  return (
    <article className="relative overflow-hidden rounded-[2rem] bg-ink p-5 text-white shadow-float ring-1 ring-white/10 sm:p-8 lg:p-10">
      {/* Приглушённый фон фотографии (opacity <= 0.20) */}
      {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт */}
      <img
        src={assetPath(scene.photo)}
        alt={getPhotoAlt(scene.photo, scene.title)}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div aria-hidden="true" className="scrim-hero pointer-events-none absolute inset-0" />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-[44rem]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="eyebrow text-reserve">{scene.chapter}</span>
              {scene.statusTag ? (
                <SourceTag
                  status={scene.statusTag}
                  source={isGame ? 'Контрольный пример' : RESEARCH_METHOD_NOTE.dates}
                  tone="dark"
                />
              ) : null}
            </div>
            <h1 className="mt-3 text-[clamp(1.625rem,3.4vw,2.875rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
              {scene.title}
            </h1>
            <p className="mt-2 text-[0.9375rem] text-on-dark-2 sm:text-[1.0625rem]">{scene.headlineLabel}</p>
          </div>

          <p className="num text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-reserve">
            {scene.headlineStat}
          </p>
        </div>

        {isGame ? (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Интерактивный разбор двух стратегий для 1-го участника */}
            <div className="min-w-0 rounded-[1.5rem] bg-white/[0.07] p-4 ring-1 ring-white/15 backdrop-blur-sm sm:p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow text-on-dark-2">Выбор 1-го участника (после срочной траты 30 BYN)</p>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2" role="group" aria-label="Сравнение поощрений">
                <button
                  type="button"
                  onClick={() => setStrategy('cash')}
                  aria-pressed={strategy === 'cash'}
                  className={cn(
                    'min-h-[44px] rounded-xl px-3.5 py-2 text-left text-[0.875rem] font-semibold transition-colors',
                    strategy === 'cash'
                      ? 'bg-reserve text-obsidian font-bold'
                      : 'bg-white/10 text-white hover:bg-white/15',
                  )}
                >
                  Выплата 16 BYN на счёт
                </button>
                <button
                  type="button"
                  onClick={() => setStrategy('discount')}
                  aria-pressed={strategy === 'discount'}
                  className={cn(
                    'min-h-[44px] rounded-xl px-3.5 py-2 text-left text-[0.875rem] font-semibold transition-colors',
                    strategy === 'discount'
                      ? 'bg-reserve text-obsidian font-bold'
                      : 'bg-white/10 text-white hover:bg-white/15',
                  )}
                >
                  Скидка 20 BYN на билет
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 border-y border-white/15 py-3.5 sm:grid-cols-3 sm:gap-2.5">
                <div className="min-w-0">
                  <dt className="text-[0.75rem] text-on-dark-2">Собрано / цена</dt>
                  <dd className="num mt-0.5 text-[1.125rem] font-bold text-white sm:text-[1.375rem]">
                    {activeSummary.saved} / {activeSummary.cost}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[0.75rem] text-on-dark-2">До цели осталось</dt>
                  <dd className="num mt-0.5 text-[1.125rem] font-bold text-reserve sm:text-[1.375rem]">
                    {activeSummary.remaining} BYN
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[0.75rem] text-on-dark-2">Резервы [1, 2, 3]</dt>
                  <dd
                    className={cn(
                      'num mt-0.5 text-[1.125rem] font-bold sm:text-[1.375rem]',
                      activeSummary.balances[0] === 0 ? 'text-deficit-on-dark' : 'text-white',
                    )}
                  >
                    {activeSummary.balances.join(' · ')}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-[0.875rem] leading-relaxed text-on-dark-2">{activeSummary.note}</p>
            </div>

            {/* 3 шага квеста из appCallout */}
            <div className="min-w-0 space-y-2.5 lg:col-span-5">
              {(links.appCallout ?? [])
                .flatMap((step) => (step ? [step] : []))
                .map((step, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-2xl bg-white/[0.08] p-3.5 ring-1 ring-white/15"
                >
                  <span className="num inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-reserve text-[0.875rem] font-bold text-obsidian">
                    {i + 1}
                  </span>
                  <span className="text-[0.9375rem] font-medium text-white">{step.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Воронка отбора 115 -> 107 -> 48 */}
            <ol className="grid gap-3 sm:grid-cols-3">
              {SAMPLE_FUNNEL.slice(0, 3).map((stage, idx) => (
                <li
                  key={stage.label}
                  className={cn(
                    'flex flex-col justify-between rounded-2xl p-4 ring-1',
                    idx === 2 ? 'bg-accent text-obsidian ring-white/25' : 'bg-white/[0.07] ring-white/15',
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="num text-[1.875rem] font-bold leading-none text-reserve">{stage.count}</span>
                    <span className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-on-dark-2">
                      Шаг {idx + 1}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[0.9375rem] font-semibold text-white">{stage.label}</p>
                  <p className="mt-1.5 text-[0.8125rem] leading-snug text-on-dark-2">{stage.description}</p>
                </li>
              ))}
            </ol>

            {/* Разбивка 39 пробовали vs 9 не пробовали */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/[0.07] px-4 py-3.5 ring-1 ring-white/15">
              <div className="flex flex-wrap items-center gap-4">
                <span className="num text-[1.125rem] font-bold text-reserve">39 пробовали копить</span>
                <span className="text-on-dark-2">·</span>
                <span className="num text-[1.125rem] font-semibold text-white">9 не пробовали</span>
              </div>
              <span className="text-[0.8125rem] text-on-dark-2">
                {RESEARCH_METHOD_NOTE.samplingKind} · {RESEARCH_METHOD_NOTE.dates}
              </span>
            </div>
          </div>
        )}

        <DeepLinksBar links={links.deepLinks} tone="dark" />
      </div>
    </article>
  )
}
