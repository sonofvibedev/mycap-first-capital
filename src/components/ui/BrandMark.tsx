import { cn } from './cn'

/**
 * Знак MyCap.: графитовый корпус карты с золотым чипом и фирменной изумрудной точкой.
 * Инлайн-SVG в едином визуальном коде с физической картой MyCap Card.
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
      <rect x="0.75" y="0.75" width="26.5" height="26.5" rx="7.25" className="fill-none stroke-white/12" strokeWidth="1" />
      <rect x="5.5" y="10.5" width="7.5" height="5.5" rx="1.5" className="fill-reserve" />
      <path d="M5.5 20.5H15.5" className="stroke-white/80" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20.5" cy="9.5" r="2.5" className="fill-accent-vivid" />
    </svg>
  )
}

export function BrandWordmark({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className={cn('text-[1.0625rem] font-bold tracking-[-0.025em]', tone === 'dark' ? 'text-white' : 'text-ink')}>
          MyCap<span className="text-accent-vivid">.</span>
        </span>
        <span className={cn('mt-0.5 text-[0.6875rem] font-medium', tone === 'dark' ? 'text-on-dark-2' : 'text-ink-3')}>
          Первый капитал
        </span>
      </span>
    </span>
  )
}

export default BrandMark
