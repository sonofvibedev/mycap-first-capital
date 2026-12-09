'use client'

import type { ReactNode } from 'react'
import { RotateCcw, Signal, Wifi } from 'lucide-react'
import { APP_SCREENS, type AppScreen } from '@/data/app-demo'
import { BrandMark } from '@/components/ui/BrandMark'
import {
  FxGiftIcon,
  FxGoalsIcon,
  FxProfileIcon,
  FxReceiptIcon,
  FxWalletIcon,
} from '@/components/ui/FintechIcons'
import { cn } from '@/components/ui/cn'
import { SCREEN_LIST } from './scenarios'

interface PhoneFrameProps {
  activeScreen: AppScreen
  journalCount: number
  onSelectScreen: (screen: AppScreen) => void
  onReset: () => void
  captureMode?: boolean
  children: ReactNode
}

const TAB_ICONS: Record<AppScreen, typeof FxWalletIcon> = {
  wallet: FxWalletIcon,
  goals: FxGoalsIcon,
  bonuses: FxGiftIcon,
  journal: FxReceiptIcon,
  profile: FxProfileIcon,
}

export function PhoneFrame({
  activeScreen,
  journalCount,
  onSelectScreen,
  onReset,
  captureMode = false,
  children,
}: PhoneFrameProps) {
  return (
    <div
      data-testid="app-phone-frame"
      className={cn(
        'w-full min-w-0',
        'lg:w-[390px] lg:shrink-0 lg:rounded-[2.75rem] lg:bg-[#040807] lg:p-[11px] lg:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.9),0_0_52px_-12px_rgba(16,185,129,0.22)] lg:ring-1 lg:ring-accent/25',
        captureMode && 'mx-auto',
      )}
    >
      <div
        data-testid="app-phone-screen"
        className={cn(
          'flex min-h-[calc(100dvh-9rem)] flex-col bg-[#080f0d] text-ink',
          captureMode
            ? 'lg:h-[min(844px,92dvh)] lg:min-h-[640px] lg:overflow-hidden lg:rounded-[2.25rem]'
            : 'lg:h-[min(844px,86dvh)] lg:min-h-[640px] lg:overflow-hidden lg:rounded-[2.25rem]',
        )}
      >
        {/* Статус-бар и Dynamic Island — только в рамке смартфона на десктопе */}
        <div
          aria-hidden="true"
          className="hidden shrink-0 items-center justify-between bg-[#0a1310] px-6 pb-2 pt-3 text-[0.75rem] font-semibold text-ink lg:flex"
        >
          <span className="num w-12">9:41</span>
          <span className="h-[26px] w-[108px] rounded-full bg-black ring-1 ring-white/10" />
          <span className="flex w-12 items-center justify-end gap-1.5 text-ink">
            <Signal size={13} strokeWidth={2} />
            <Wifi size={13} strokeWidth={2} />
            <span className="inline-flex h-3 w-5 items-center rounded-[3px] border border-white/50 p-[1.5px]">
              <span className="h-full w-full rounded-[1px] bg-accent-vivid" />
            </span>
          </span>
        </div>

        {/* Стеклянная шапка приложения (Velora / Orbix) */}
        <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/10 bg-[#0b1512]/95 px-4 py-3 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark size={28} tone="dark" />
            <div className="min-w-0">
              <p className="eyebrow text-[0.625rem] text-accent-vivid">MyCap · Первый капитал</p>
              <h1 className="truncate text-[1.0625rem] font-bold leading-tight tracking-[-0.02em] text-ink">
                {APP_SCREENS[activeScreen]}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            title="Сбросить состояние демо"
            aria-label="Сбросить состояние демо"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-ink-2 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-ink hover:ring-accent/35"
          >
            <RotateCcw size={15} strokeWidth={1.85} />
          </button>
        </div>

        {/* Скроллируемая область экрана с мягким верхним изумрудным свечением */}
        <div className="ambient-emerald min-w-0 flex-1 bg-[#070d0b] px-3.5 py-4 lg:overflow-y-auto lg:px-4">
          {children}
        </div>

        {/* Нижняя 5-таб навигация (Velora dark glass dock) */}
        <nav
          aria-label="Экраны приложения MyCap"
          className="sticky bottom-0 z-20 shrink-0 border-t border-white/10 bg-[#0b1411]/95 px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl lg:static lg:px-1.5 lg:pb-2.5"
        >
          <ul className="grid grid-cols-5 gap-1">
            {SCREEN_LIST.map((item) => {
              const Icon = TAB_ICONS[item.id]
              const active = activeScreen === item.id
              const showBadge = item.id === 'journal' && journalCount > 0
              return (
                <li key={item.id} className="min-w-0">
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSelectScreen(item.id)}
                    className={cn(
                      'relative flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-[0.875rem] px-0.5 py-1 transition-colors duration-200',
                      active
                        ? 'bg-accent/15 text-accent-vivid ring-1 ring-accent/30 shadow-[0_0_18px_-4px_rgb(16_185_129/0.35)]'
                        : 'text-ink-3 hover:bg-white/[0.05] hover:text-ink',
                    )}
                  >
                    <span className="relative">
                      <Icon size={19} strokeWidth={active ? 2 : 1.75} />
                      {showBadge ? (
                        <span className="num absolute -right-2.5 -top-1.5 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[0.625rem] font-extrabold leading-4 text-obsidian">
                          {journalCount}
                        </span>
                      ) : null}
                    </span>
                    <span className="max-w-full truncate text-[0.625rem] font-semibold leading-tight sm:text-[0.6875rem]">
                      {item.tabLabel}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </div>
  )
}
