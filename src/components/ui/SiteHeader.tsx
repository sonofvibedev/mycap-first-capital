'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Presentation } from 'lucide-react'
import { BrandWordmark } from './BrandMark'
import { cn } from './cn'
import { NAV_ITEMS, PRESENTATION_HREF, isActivePath, isPresentationPath } from './nav'

/**
 * Плавающая шапка-«остров». На /presentation не рендерится (полноэкранный показ).
 * Десктоп (xl+): все 7 разделов + кнопка «Режим презентации».
 * Ниже xl: гамбургер → полноэкранное меню с каскадным появлением ссылок.
 */
export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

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

  if (isPresentationPath(pathname)) return null

  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Перейти к содержанию
      </a>

      <div
        className={cn(
          'relative z-20 mx-auto flex h-16 max-w-[80rem] items-center justify-between gap-4 rounded-full pl-4 pr-2 sm:pl-5',
          'bg-surface/85 ring-1 ring-line backdrop-blur-xl shadow-soft',
          open && 'bg-surface ring-transparent shadow-none',
        )}
      >
        <Link href="/" prefetch={false} aria-label="MyCap — на главную" className="rounded-full">
          <BrandWordmark />
        </Link>

        <nav aria-label="Разделы сайта" className="hidden xl:block">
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
                      'relative inline-flex h-10 items-center rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors duration-300 ease-out-soft',
                      active ? 'bg-paper text-ink' : 'text-ink-2 hover:text-ink',
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span aria-hidden="true" className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" />
                    ) : null}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={PRESENTATION_HREF}
            prefetch={false}
            className={cn(
              'group hidden h-12 items-center gap-2.5 rounded-full bg-ink py-1.5 pl-5 pr-1.5 text-[0.9375rem] font-semibold text-white sm:inline-flex',
              'transition-[background-color,transform] duration-300 ease-out-soft hover:bg-accent active:scale-[0.98]',
            )}
          >
            Режим презентации
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full bg-reserve text-ink transition-transform duration-500 ease-out-soft group-hover:scale-105"
            >
              <Presentation size={17} strokeWidth={1.75} />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            className="relative flex size-12 items-center justify-center rounded-full bg-paper text-ink xl:hidden"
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
                    className="flex items-baseline gap-4 py-4"
                  >
                    <span className={cn('num w-6 text-sm font-semibold', active ? 'text-accent' : 'text-ink-3')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex flex-col">
                      <span className={cn('text-[1.875rem] font-bold leading-tight tracking-[-0.03em]', active ? 'text-accent' : 'text-ink')}>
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
            className="mt-8 flex min-h-14 items-center justify-between rounded-full bg-ink py-2 pl-6 pr-2 text-base font-semibold text-white"
          >
            Режим презентации
            <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-reserve text-ink">
              <Presentation size={18} strokeWidth={1.75} />
            </span>
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default SiteHeader
