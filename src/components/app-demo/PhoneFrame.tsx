'use client'

import type { ReactNode } from 'react'
import { Gift, ReceiptText, RotateCcw, Signal, UserRound, Users, Wallet, Wifi } from 'lucide-react'
import { APP_SCREENS, type AppScreen } from '@/data/app-demo'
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

const TAB_ICONS: Record<AppScreen, typeof Wallet> = {
  wallet: Wallet,
  goals: Users,
  bonuses: Gift,
  journal: ReceiptText,
  profile: UserRound,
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
        'lg:w-[390px] lg:shrink-0 lg:rounded-[2.75rem] lg:bg-ink lg:p-[11px] lg:shadow-float lg:ring-1 lg:ring-white/10',
        captureMode && 'mx-auto',
      )}
    >
      <div
        data-testid="app-phone-screen"
        className={cn(
          'flex min-h-[calc(100dvh-9rem)] flex-col bg-surface text-ink',
          captureMode
            ? 'lg:h-[min(844px,92dvh)] lg:min-h-[640px] lg:overflow-hidden lg:rounded-[2.25rem]'
            : 'lg:h-[min(844px,86dvh)] lg:min-h-[640px] lg:overflow-hidden lg:rounded-[2.25rem]',
        )}
      >
        {/* Статус-бар и остров камеры — только в рамке смартфона на десктопе */}
        <div
          aria-hidden="true"
          className="hidden shrink-0 items-center justify-between bg-surface px-6 pb-2 pt-3 text-[0.75rem] font-semibold text-ink lg:flex"
        >
          <span className="num w-12">9:41</span>
          <span className="h-[26px] w-[108px] rounded-full bg-ink" />
          <span className="flex w-12 items-center justify-end gap-1.5 text-ink">
            <Signal size={13} strokeWidth={2} />
            <Wifi size={13} strokeWidth={2} />
            <span className="inline-flex h-3 w-5 items-center rounded-[3px] border border-ink/80 p-[1.5px]">
              <span className="h-full w-full rounded-[1px] bg-ink" />
            </span>
          </span>
        </div>

        {/* Шапка приложения */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-4 py-3">
          <div className="min-w-0">
            <p className="eyebrow text-[0.625rem] text-accent">MyCap · Первый капитал</p>
            <h1 className="truncate text-[1.0625rem] font-bold leading-tight tracking-[-0.02em] text-ink">
              {APP_SCREENS[activeScreen]}
            </h1>
          </div>
          <button
            type="button"
            onClick={onReset}
            title="Сбросить состояние демо"
            aria-label="Сбросить состояние демо"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink-2 ring-1 ring-line transition-colors hover:text-ink hover:ring-line-strong"
          >
            <RotateCcw size={15} strokeWidth={1.85} />
          </button>
        </div>

        {/* Скроллируемая область экрана */}
        <div className="min-w-0 flex-1 bg-surface-soft px-3.5 py-4 lg:overflow-y-auto lg:px-4">
          {children}
        </div>

        {/* Нижняя 5-таб навигация */}
        <nav
          aria-label="Экраны приложения MyCap"
          className="sticky bottom-0 z-20 shrink-0 border-t border-line bg-surface/95 px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md lg:static lg:px-1.5 lg:pb-2.5"
        >
          <ul className="grid grid-cols-5 gap-0.5">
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
                      'relative flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-[0.875rem] px-0.5 py-1 transition-colors',
                      active ? 'bg-accent-soft text-accent' : 'text-ink-3 hover:bg-paper hover:text-ink',
                    )}
                  >
                    <span className="relative">
                      <Icon size={18} strokeWidth={active ? 2 : 1.75} aria-hidden="true" />
                      {showBadge ? (
                        <span className="num absolute -right-2.5 -top-1.5 flex min-w-4 items-center justify-center rounded-full bg-growth px-1 text-[0.625rem] font-bold leading-4 text-white">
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
