import { cn } from './cn'

/**
 * Знак MyCap: четыре клетки «кошелька» (1 клетка = 1 BYN),
 * одна — солнечный резерв. Инлайн-SVG, без <img src="*.svg">.
 */
export function BrandMark({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 28 28"
      className={cn('shrink-0', className)}
    >
      <rect width="28" height="28" rx="8" className="fill-ink" />
      <rect x="6" y="6" width="7" height="7" rx="1.6" className="fill-white" />
      <rect x="15" y="6" width="7" height="7" rx="1.6" className="fill-white/35" />
      <rect x="6" y="15" width="7" height="7" rx="1.6" className="fill-white/35" />
      <rect x="15" y="15" width="7" height="7" rx="1.6" className="fill-reserve" />
    </svg>
  )
}

export function BrandWordmark({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className={cn('text-[1.0625rem] font-bold tracking-[-0.02em]', tone === 'dark' ? 'text-white' : 'text-ink')}>
          MyCap
        </span>
        <span className={cn('mt-0.5 text-[0.6875rem] font-medium', tone === 'dark' ? 'text-white/60' : 'text-ink-3')}>
          Первый капитал
        </span>
      </span>
    </span>
  )
}

export default BrandMark
