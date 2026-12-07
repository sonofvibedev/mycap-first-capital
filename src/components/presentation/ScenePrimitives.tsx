'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUpRight, CheckCircle2, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import { assetPath, PHOTO_ALTS, type PhotoKey } from '@/data/assets'
import { APP_DEMO, APP_PARTNERS } from '@/data/app-demo'
import type { SceneLinks } from '@/data/presentation-links'
import { GROUP_GOAL_DEMO, JOURNAL_SAMPLE, WALLET_DEFAULTS } from '@/data/product'
import type { PresentationScene } from '@/data/types'
import { cn } from '@/components/ui/cn'

export interface SceneRenderProps {
  scene: PresentationScene
  links: SceneLinks
  isSpeakerMode: boolean
}

export type AppScreenPngKey = 'wallet' | 'receipt' | 'group' | 'bonuses'

export const APP_SCREEN_PATHS: Record<AppScreenPngKey, string> = {
  wallet: '/app-screens/wallet.png',
  receipt: '/app-screens/receipt.png',
  group: '/app-screens/group.png',
  bonuses: '/app-screens/bonuses.png',
}

export function getPhotoAlt(photoPath: string, fallbackTitle: string): string {
  const match = photoPath.match(/\/photos\/([^.]+)\./)
  const key = match?.[1] as PhotoKey | undefined
  if (key && key in PHOTO_ALTS) {
    return PHOTO_ALTS[key]
  }
  return fallbackTitle
}

export function DeepLinksBar({
  links,
  tone = 'light',
  className,
}: {
  links: SceneLinks['deepLinks']
  tone?: 'light' | 'dark'
  className?: string
}) {
  if (!links.length) return null

  return (
    <nav aria-label="Связанные разделы исследования и демо" className={cn('flex flex-wrap gap-2.5', className)}>
      {links.map((item, idx) => {
        const isPrimary = idx === 0
        return (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            prefetch={false}
            className={cn(
              'group inline-flex min-h-[42px] max-w-full items-center gap-2 rounded-full px-4 py-2 text-[0.875rem] font-semibold transition-colors duration-200',
              tone === 'dark'
                ? isPrimary
                  ? 'bg-surface text-ink hover:bg-paper'
                  : 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15'
                : isPrimary
                  ? 'bg-accent text-white hover:bg-accent-strong'
                  : 'bg-surface text-ink ring-1 ring-line hover:bg-paper-deep hover:ring-line-strong',
            )}
          >
            <span className="truncate">{item.label}</span>
            <ArrowUpRight
              size={15}
              strokeWidth={1.85}
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        )
      })}
    </nav>
  )
}

function AppScreenFallbackContent({ screen }: { screen: AppScreenPngKey }) {
  if (screen === 'wallet') {
    return (
      <div className="flex h-full flex-col justify-between gap-3 bg-surface p-4 text-ink">
        <div>
          <div className="flex items-center justify-between text-[0.75rem] text-ink-3">
            <span className="font-semibold uppercase tracking-[0.08em]">Кошелёк MyCap</span>
            <span className="num font-semibold">{WALLET_DEFAULTS.horizonDays} дн.</span>
          </div>
          <p className="num mt-2 text-[1.75rem] font-bold leading-none tracking-[-0.03em] text-ink">
            {WALLET_DEFAULTS.totalBudget} BYN
          </p>
          <p className="mt-1 text-[0.75rem] text-ink-2">Обязательные {WALLET_DEFAULTS.mandatoryTotal} BYN защищены</p>

          {/* Мини-сетка 100 клеток */}
          <div className="mt-3 grid grid-cols-10 gap-1" aria-hidden="true">
            {Array.from({ length: 100 }).map((_, idx) => (
              <span
                key={idx}
                className={cn(
                  'aspect-square rounded-[2px]',
                  idx < 50 ? 'bg-hatch' : idx < 70 ? 'bg-accent' : 'bg-reserve',
                )}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-line pt-3 text-[0.8125rem]">
          <div className="flex items-center justify-between">
            <span className="text-ink-2">Безопасный взнос</span>
            <span className="num font-bold text-accent">{WALLET_DEFAULTS.safeContribution} BYN</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-reserve-soft px-3 py-2 text-reserve-ink">
            <span className="font-medium">Личный резерв</span>
            <span className="num font-bold">{WALLET_DEFAULTS.safeReserve} BYN</span>
          </div>
        </div>
      </div>
    )
  }

  if (screen === 'receipt') {
    const sample = JOURNAL_SAMPLE[0]
    return (
      <div className="flex h-full flex-col justify-between gap-3 bg-surface p-4 text-ink">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-growth-soft px-2.5 py-1 text-[0.75rem] font-semibold text-growth-ink">
            <CheckCircle2 size={14} strokeWidth={1.85} aria-hidden="true" />
            {sample.status}
          </div>
          <p className="num mt-3 text-[2rem] font-bold leading-none tracking-[-0.03em] text-ink">
            {sample.amount} BYN
          </p>
          <p className="mt-1 text-[0.875rem] font-semibold text-ink">{sample.title}</p>
        </div>

        <dl className="divide-y divide-line border-y border-line text-[0.75rem]">
          <div className="flex items-center justify-between gap-2 py-2">
            <dt className="text-ink-3">Канал</dt>
            <dd className="text-right font-medium text-ink">{sample.channel}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-2">
            <dt className="text-ink-3">Исполнитель</dt>
            <dd className="text-right font-medium text-ink">Банк-партнёр</dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-2">
            <dt className="text-ink-3">Расчёт</dt>
            <dd className="text-right font-medium text-ink">MyCap</dd>
          </div>
        </dl>

        <p className="text-[0.75rem] leading-snug text-ink-3">{sample.subtitle}</p>
      </div>
    )
  }

  if (screen === 'group') {
    return (
      <div className="flex h-full flex-col justify-between gap-3 bg-surface p-4 text-ink">
        <div>
          <span className="eyebrow text-accent">Совместная цель</span>
          <p className="mt-1 text-[1rem] font-bold text-ink">{APP_DEMO.goal}</p>
          <div className="mt-3 rounded-xl bg-paper p-3">
            <div className="flex items-baseline justify-between">
              <span className="num text-[1.5rem] font-bold text-ink">
                {GROUP_GOAL_DEMO.defaultCombinedSaved} из {GROUP_GOAL_DEMO.targetAmount} BYN
              </span>
              <span className="num text-[0.75rem] font-semibold text-accent">50 %</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-paper-deep">
              <div className="h-full w-1/2 rounded-full bg-accent" />
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-line pt-3 text-[0.75rem]">
          <div className="flex items-center gap-2 text-growth-ink">
            <ShieldCheck size={15} strokeWidth={1.85} aria-hidden="true" />
            <span className="font-semibold">Другу виден только прогресс цели</span>
          </div>
          <div className="flex items-center gap-2 text-ink-2">
            <Lock size={15} strokeWidth={1.85} aria-hidden="true" />
            <span>Личный баланс и причина траты скрыты</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col justify-between gap-3 bg-surface p-4 text-ink">
      <div>
        <span className="eyebrow text-accent">Приветственное поощрение</span>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-accent-soft p-2.5 ring-1 ring-accent/25">
            <p className="num text-[1.125rem] font-bold text-accent">{APP_DEMO.discount} BYN</p>
            <p className="mt-0.5 text-[0.75rem] leading-tight text-ink-2">Скидка у партнёров</p>
          </div>
          <div className="rounded-xl bg-reserve-soft p-2.5">
            <p className="num text-[1.125rem] font-bold text-reserve-ink">{APP_DEMO.cash} BYN</p>
            <p className="mt-0.5 text-[0.75rem] leading-tight text-reserve-ink">Выплата на счёт</p>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 border-t border-line pt-2.5">
        <p className="text-[0.75rem] font-semibold text-ink-3">Топ категорий по опросу (Q21)</p>
        {APP_PARTNERS.slice(0, 3).map((cat) => (
          <div key={cat.code} className="flex items-center justify-between text-[0.75rem]">
            <span className="truncate text-ink">{cat.label}</span>
            <span className="num font-semibold text-accent">{cat.mentions}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AppScreenPreview({
  screen,
  alt,
  className,
}: {
  screen: AppScreenPngKey
  alt: string
  className?: string
}) {
  const srcPath = APP_SCREEN_PATHS[screen]
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [srcPath])

  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[270px] rounded-[2.25rem] bg-ink p-2.5 shadow-float ring-1 ring-white/15 sm:max-w-[290px]',
        className,
      )}
    >
      {imgError ? (
        <div
          className="mx-auto mb-2 flex h-4 w-24 items-center justify-center rounded-full bg-white/10"
          aria-hidden="true"
        >
          <span className="size-1.5 rounded-full bg-white/30" />
        </div>
      ) : null}

      {/* Экран приложения */}
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[1.75rem] bg-surface',
          imgError && 'aspect-[9/16]',
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт, assetPath() обязателен */}
        <img
          src={assetPath(srcPath)}
          alt={alt}
          onError={() => setImgError(true)}
          className={cn('block h-auto w-full', imgError && 'hidden')}
        />
        {imgError ? <AppScreenFallbackContent screen={screen} /> : null}
      </div>

      <div className="mt-2 flex items-center justify-center gap-1.5 text-[0.6875rem] font-medium text-on-dark-2">
        <Smartphone size={12} strokeWidth={1.75} aria-hidden="true" />
        <span>Экран демо-приложения MyCap</span>
      </div>
    </div>
  )
}
