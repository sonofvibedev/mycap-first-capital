'use client'

import { assetPath } from '@/data/assets'
import { PILOT_TOTALS } from '@/data/economics'
import { WALLET_DEFAULTS } from '@/data/product'
import { SourceTag } from '@/components/ui/SourceTag'
import { DeepLinksBar, getPhotoAlt, type SceneRenderProps } from '../ScenePrimitives'

/**
 * Архетип 1: hero-question (сцены 01 `intro` и 17 `finish`).
 * Полноширинная обложка-вопрос с крупным фото, чистой типографикой и лаконичным акцентом.
 */
export function HeroQuestionScene({ scene, links, isSpeakerMode }: SceneRenderProps) {
  const isFinish = scene.id === 'finish'

  return (
    <article className="relative overflow-hidden rounded-[2rem] bg-ink text-white shadow-float ring-1 ring-line">
      {/* Полнокадровая фотография с чернильным скримом */}
      <div className="relative min-h-[26rem] sm:min-h-[30rem] lg:min-h-[34rem]">
        {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт */}
        <img
          src={assetPath(scene.photo)}
          alt={getPhotoAlt(scene.photo, scene.title)}
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="scrim-hero absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-0 bg-obsidian/55" />

        <div className="relative z-10 flex min-h-[26rem] flex-col justify-between gap-8 p-5 sm:min-h-[30rem] sm:p-8 lg:min-h-[34rem] lg:p-12">
          {/* Верхняя полоса: только тема и честный статус данных */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="eyebrow text-on-dark-2">{scene.chapter}</span>
            {scene.statusTag ? (
              <SourceTag status={scene.statusTag} source={isFinish ? 'Итог пилота' : 'Учебный бюджет'} tone="dark" />
            ) : null}
          </div>

          {/* Нижний акцент: вопрос + ключевая структура 100 BYN + действия */}
          <div className={isSpeakerMode ? 'grid items-end gap-6' : 'grid items-end gap-6 lg:grid-cols-12 lg:gap-10'}>
            <div className={isSpeakerMode ? 'min-w-0' : 'min-w-0 lg:col-span-7'}>
              <p className="num text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-reserve">
                {scene.headlineStat}
              </p>
              <h1 className="mt-3 text-[clamp(1.75rem,4.5vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
                {scene.title}
              </h1>
              <p className="mt-3 max-w-[46ch] text-[1rem] leading-relaxed text-on-dark-2 sm:text-[1.125rem]">
                {scene.headlineLabel}
              </p>

              <DeepLinksBar links={links.deepLinks} tone="dark" className="mt-6" />
            </div>

            {/* Правый лаконичный акцент: структура решения (без буллитов) */}
            <div className={isSpeakerMode ? 'min-w-0' : 'min-w-0 lg:col-span-5'}>
              {isFinish ? (
                <dl className="grid grid-cols-1 gap-3 rounded-[1.25rem] bg-obsidian/85 p-4 backdrop-blur-md ring-1 ring-white/15 sm:grid-cols-3 sm:p-5">
                  <div className="min-w-0">
                    <dt className="text-[0.75rem] text-on-dark-2">Смена планов</dt>
                    <dd className="num mt-1 text-[1.125rem] font-bold text-white sm:text-[1.375rem]">41 из 48</dd>
                  </div>
                  <div className="min-w-0 border-t border-white/15 pt-2.5 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                    <dt className="text-[0.75rem] text-on-dark-2">План пилота</dt>
                    <dd className="num mt-1 text-[1.125rem] font-bold text-white sm:text-[1.375rem]">
                      {PILOT_TOTALS.plannedActivations} взн.
                    </dd>
                  </div>
                  <div className="min-w-0 border-t border-white/15 pt-2.5 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                    <dt className="text-[0.75rem] text-on-dark-2">CAC цель</dt>
                    <dd className="num mt-1 text-[1.125rem] font-bold text-reserve sm:text-[1.375rem]">48,16 BYN</dd>
                  </div>
                </dl>
              ) : (
                <div className="rounded-[1.25rem] bg-obsidian/85 p-4 backdrop-blur-md ring-1 ring-white/15 sm:p-5">
                  <div className="flex items-center justify-between text-[0.75rem] font-semibold uppercase tracking-[0.1em] text-on-dark-2">
                    <span>Бюджет на 5 дней</span>
                    <span className="num">{WALLET_DEFAULTS.totalBudget} BYN</span>
                  </div>
                  <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <div className="w-1/2 bg-white/35" />
                    <div className="w-[30%] bg-accent" />
                    <div className="w-[20%] bg-reserve" />
                  </div>
                  <dl className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-2 text-[0.8125rem]">
                    <div className="min-w-0">
                      <dt className="text-on-dark-2">Обязательные</dt>
                      <dd className="num font-bold text-white">{WALLET_DEFAULTS.mandatoryTotal} BYN</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-on-dark-2">Взнос на цель</dt>
                      <dd className="num font-bold text-white">{WALLET_DEFAULTS.defaultContribution} BYN</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-on-dark-2">Личный резерв</dt>
                      <dd className="num font-bold text-reserve">{WALLET_DEFAULTS.defaultReserve} BYN</dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
