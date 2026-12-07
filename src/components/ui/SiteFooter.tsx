'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandWordmark } from './BrandMark'
import { NAV_ITEMS, PRESENTATION_HREF, isPresentationPath } from './nav'

/** Футер: дисклеймер учебного проекта БГЭУ, быстрые ссылки, метка статической версии. */
export function SiteFooter() {
  const pathname = usePathname()
  if (isPresentationPath(pathname)) return null

  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="shell grid gap-12 py-16 md:grid-cols-12 md:gap-8 md:py-20">
        <div className="md:col-span-5">
          <BrandWordmark tone="dark" />
          <p className="mt-6 max-w-[46ch] text-[0.9375rem] leading-relaxed text-white/70">
            Учебный проект студентов БГЭУ: концепция финансовой услуги MyCap «Первый капитал» для учащихся.
            Сайт не принимает деньги и не открывает счета. Данные опроса характеризуют опрошенную группу,
            а не всех учащихся Минска. Учебные примеры помечены отдельно.
          </p>
          <p className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-white/[0.07] px-3.5 py-2 text-[0.8125rem] font-medium text-white/80 ring-1 ring-white/10">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-growth" />
            Статическая версия без сервера
          </p>
        </div>

        <nav aria-label="Быстрые ссылки" className="md:col-span-4 md:col-start-7">
          <p className="eyebrow text-white/50">Разделы</p>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} prefetch={false} className="text-[0.9375rem] text-white/80 transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={PRESENTATION_HREF} prefetch={false} className="text-[0.9375rem] font-semibold text-reserve hover:text-white">
                Режим презентации
              </Link>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-2">
          <p className="eyebrow text-white/50">Слоган</p>
          <p className="mt-5 text-lg font-semibold leading-snug tracking-[-0.01em]">Понемногу на своё</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-2 py-6 text-[0.8125rem] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 · MyCap «Первый капитал» · БГЭУ</span>
          <span>Опрос: 25.11–02.12.2026 · Материалы и источники — в разделе «Материалы»</span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
