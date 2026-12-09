'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { BrandWordmark } from './BrandMark'
import { FxPresentationIcon } from './FintechIcons'
import { cn } from './cn'
import { NAV_ITEMS, PRESENTATION_HREF, isActivePath, isPresentationPath } from './nav'

/**
 * Плавающая шапка-«остров». Отображается на всех страницах сайта, включая /presentation и /app.
 * Десктоп (xl+): все 8 разделов + кнопка «Презентация».
 * Ниже xl: гамбургер → полноэкранное меню с каскадным появлением ссылок.
 */
export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const onPresentation = isPresentationPath(pathname)

  // Закрываем меню при смене маршрута
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Esc и блокировка прокрутки под открытым меню
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header
      data-presentation-chrome={onPresentation ? 'true' : undefined}
      className="sticky top-0 z-30 px-2.5 pt-2 sm:px-4 sm:pt-3"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-obsidian"
      >
        Перейти к содержанию
      </a>

      <div
        className={cn(
          'relative z-20 mx-auto flex h-14 max-w-[80rem] items-center justify-between gap-3 rounded-full pl-3.5 pr-1.5 sm:h-16 sm:pl-5 sm:pr-2',
          'bg-surface/85 ring-1 ring-white/10 backdrop-blur-xl shadow-soft',
          open && 'bg-surface ring-transparent shadow-none',
        )}
      >
        <Link href="/" prefetch={false} aria-label="MyCap — на главную" className="shrink-0 rounded-full">
          <BrandWordmark />
        </Link>

        <nav aria-label="Разделы сайта" className="hidden min-w-0 xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-[0.875rem] font-medium transition-colors duration-300 ease-out-soft',
                      active ? 'bg-surface-soft text-ink ring-1 ring-accent/25' : 'text-ink-2 hover:text-ink',
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span aria-hidden="true" className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent-vivid" />
                    ) : null}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={PRESENTATION_HREF}
            prefetch={false}
            aria-current={onPresentation ? 'page' : undefined}
            className={cn(
              'group hidden h-11 items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 text-[0.875rem] font-bold text-obsidian sm:inline-flex',
              'transition-[background-color,box-shadow,transform] duration-300 ease-out-soft active:scale-[0.98]',
              onPresentation
                ? 'bg-accent-vivid shadow-[0_0_24px_-4px_rgb(52_211_153/0.55)]'
                : 'bg-accent shadow-[0_0_20px_-4px_rgb(16_185_129/0.45)] hover:bg-accent-vivid',
            )}
          >
            Презентация
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-full bg-obsidian/15 text-obsidian transition-transform duration-500 ease-out-soft group-hover:scale-105"
            >
              <FxPresentationIcon size={16} strokeWidth={1.85} />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            className="relative flex size-11 items-center justify-center rounded-full bg-paper text-ink xl:hidden"
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-500 ease-out-soft',
                open ? 'rotate-45' : '-translate-y-[4px]',
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                'absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-500 ease-out-soft',
                open ? '-rotate-45' : 'translate-y-[4px]',
              )}
            />
          </button>
        </div>
      </div>

      {/* Полноэкранное мобильное меню */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-10 overflow-y-auto bg-paper/95 px-5 pb-10 pt-28 backdrop-blur-2xl xl:hidden"
      >
        <nav aria-label="Разделы сайта (мобильное меню)" className="mx-auto max-w-xl">
          <ol className="flex flex-col">
            {NAV_ITEMS.map((item, i) => {
              const active = isActivePath(pathname, item.href)
              return (
                <li
                  key={item.href}
                  className="border-b border-line motion-safe:animate-[menu-in_0.7s_var(--ease-out-soft)_both]"
                  style={{ animationDelay: `${60 + i * 45}ms` }}
                >
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-current={active ? 'page' : undefined}
                    className="flex items-baseline gap-4 py-3.5"
                  >
                    <span className={cn('num w-6 text-sm font-semibold', active ? 'text-accent' : 'text-ink-3')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className={cn('text-[1.625rem] font-bold leading-tight tracking-[-0.03em] sm:text-[1.875rem]', active ? 'text-accent' : 'text-ink')}>
                        {item.label}
                      </span>
                      <span className="text-sm text-ink-3">{item.hint}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
          <Link
            href={PRESENTATION_HREF}
            prefetch={false}
            aria-current={onPresentation ? 'page' : undefined}
            className="mt-8 flex min-h-14 items-center justify-between rounded-full bg-accent py-2 pl-6 pr-2 text-base font-bold text-obsidian shadow-[0_0_24px_-4px_rgb(16_185_129/0.45)]"
          >
            Презентация
            <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-obsidian/15 text-obsidian">
              <FxPresentationIcon size={18} strokeWidth={1.75} />
            </span>
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default SiteHeader
