import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from './cn'

export interface ButtonLinkProps {
  href: string
  children: ReactNode
  /**
   * primary — одно главное действие на экран (кобальт);
   * secondary — нейтральная поверхность;
   * onDark — белая кнопка на тёмной/фото-секции;
   * ghostDark — прозрачная на тёмной/фото-секции.
   */
  variant?: 'primary' | 'secondary' | 'onDark' | 'ghostDark'
  icon?: ReactNode
  /** Файлы из /materials и внешние ссылки: обычный <a> (href уже через assetPath) */
  external?: boolean
  download?: boolean
  className?: string
}

const VARIANTS: Record<NonNullable<ButtonLinkProps['variant']>, { root: string; icon: string }> = {
  primary: {
    root: 'bg-accent text-white hover:bg-accent-strong',
    icon: 'bg-white/15 text-white',
  },
  secondary: {
    root: 'bg-surface text-ink ring-1 ring-line hover:ring-line-strong',
    icon: 'bg-paper-deep text-ink',
  },
  onDark: {
    root: 'bg-white text-ink hover:bg-paper',
    icon: 'bg-ink text-white',
  },
  ghostDark: {
    root: 'bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-sm hover:bg-white/15',
    icon: 'bg-white/15 text-white',
  },
}

/** Кнопка-пилюля с вложенным кругом-иконкой («button-in-button»). */
export function ButtonLink({
  href,
  children,
  variant = 'primary',
  icon,
  external = false,
  download = false,
  className,
}: ButtonLinkProps) {
  const v = VARIANTS[variant]
  const classes = cn(
    'group inline-flex min-h-12 items-center gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-[0.9375rem] font-semibold',
    'transition-[background-color,box-shadow,transform] duration-300 ease-out-soft active:scale-[0.98]',
    v.root,
    className,
  )
  const content = (
    <>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-9 items-center justify-center rounded-full transition-transform duration-500 ease-out-soft',
          'group-hover:-translate-y-px group-hover:translate-x-0.5 group-hover:scale-105',
          v.icon,
        )}
      >
        {icon ?? <ArrowUpRight size={18} strokeWidth={1.75} />}
      </span>
    </>
  )

  if (external) {
    return (
      <a href={href} className={classes} download={download || undefined} target={download ? undefined : '_blank'} rel="noopener">
        {content}
      </a>
    )
  }
  return (
    <Link href={href} prefetch={false} className={classes}>
      {content}
    </Link>
  )
}

export default ButtonLink
