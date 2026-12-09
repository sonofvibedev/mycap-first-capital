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
    root: 'bg-accent text-obsidian font-bold shadow-[0_0_26px_-6px_rgb(16_185_129/0.55)] hover:bg-accent-vivid',
    icon: 'bg-obsidian/15 text-obsidian',
  },
  secondary: {
    root: 'bg-surface text-ink ring-1 ring-line hover:bg-surface-soft hover:ring-line-strong',
    icon: 'bg-surface-soft text-accent-vivid ring-1 ring-white/10',
  },
  onDark: {
    root: 'bg-accent text-obsidian font-bold shadow-[0_0_24px_-6px_rgb(16_185_129/0.5)] hover:bg-accent-vivid',
    icon: 'bg-obsidian/15 text-obsidian',
  },
  ghostDark: {
    root: 'bg-white/[0.07] text-white ring-1 ring-white/15 backdrop-blur-md hover:bg-white/[0.12] hover:ring-accent/40',
    icon: 'bg-white/10 text-accent-vivid',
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
