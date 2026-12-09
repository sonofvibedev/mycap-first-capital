import { assetPath } from '@/data/assets'
import { cn } from './cn'

/**
 * Официальный фирменный знак MyCap.: геометрическая монограмма «M»
 * на тёмно-графитовой базе резерва с изумрудной точкой цели и золотым акцентом.
 */
export function BrandMark({
  className,
  size = 32,
  tone = 'dark',
}: {
  className?: string
  size?: number
  tone?: 'light' | 'dark'
}) {
  const src = tone === 'light' ? assetPath('/brand/logo-icon-light.jpg') : assetPath('/brand/logo-icon-dark.jpg')
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={cn(
        'shrink-0 rounded-[9px] object-cover',
        tone === 'dark' ? 'ring-1 ring-white/15' : 'ring-1 ring-line',
        className,
      )}
    />
  )
}

export function BrandWordmark({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark size={32} tone="dark" />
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
