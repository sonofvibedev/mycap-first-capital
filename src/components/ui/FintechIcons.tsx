import type { ReactNode, SVGProps } from 'react'
import { cn } from './cn'

export interface FxIconProps extends SVGProps<SVGSVGElement> {
  size?: number
  strokeWidth?: number
}

const baseProps = (size: number, strokeWidth: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  className: cn('shrink-0', className),
})

/** Дуотон-иконка кошелька и счёта */
export function FxWalletIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <rect x="3" y="6" width="18" height="14" rx="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" />
      <path d="M5.5 6V5a2.5 2.5 0 0 1 2.5-2.5h8.5" />
      <path d="M15 12h6v4h-6a2 2 0 0 1 0-4Z" fill="currentColor" fillOpacity="0.22" />
      <circle cx="16.5" cy="14" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Дуотон-иконка совместных целей (группа) */
export function FxGoalsIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <circle cx="9.5" cy="8.5" r="3.25" fill="currentColor" fillOpacity="0.18" />
      <path d="M3.5 19.2c.6-3 3-4.7 6-4.7s5.4 1.7 6 4.7" fill="currentColor" fillOpacity="0.14" />
      <circle cx="16.8" cy="9.2" r="2.3" />
      <path d="M16.5 14.8c2 .3 3.6 1.6 4 3.9" />
    </svg>
  )
}

/** Дуотон-иконка бонусов и партнёров */
export function FxGiftIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <rect x="3.5" y="9" width="17" height="4" rx="1.5" fill="currentColor" fillOpacity="0.2" />
      <path d="M5 13h14v6.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V13Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 9v12.5" />
      <path d="M12 9H8.5a2.25 2.25 0 1 1 0-4.5C10.8 4.5 12 9 12 9Z" />
      <path d="M12 9h3.5a2.25 2.25 0 1 0 0-4.5C13.2 4.5 12 9 12 9Z" />
    </svg>
  )
}

/** Дуотон-иконка журнала операций и цифровой квитанции */
export function FxReceiptIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <path
        d="M5.5 3.5h13a1.5 1.5 0 0 1 1.5 1.5v15.5l-2.7-1.6-2.6 1.6-2.7-1.6-2.7 1.6-2.6-1.6L4 20.5V5a1.5 1.5 0 0 1 1.5-1.5Z"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path d="M8.5 9h7" />
      <path d="M8.5 13h5" />
    </svg>
  )
}

/** Дуотон-иконка профиля и приватности */
export function FxProfileIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <circle cx="12" cy="8.2" r="3.7" fill="currentColor" fillOpacity="0.2" />
      <path d="M4.8 19.5c.9-3.4 3.6-5.2 7.2-5.2s6.3 1.8 7.2 5.2" fill="currentColor" fillOpacity="0.14" />
    </svg>
  )
}

/** Дуотон-иконка металлической карты MyCap Card */
export function FxCardIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <rect x="2.5" y="5" width="19" height="14" rx="3" fill="currentColor" fillOpacity="0.16" />
      <rect x="6" y="10.5" width="4" height="3" rx="0.8" fill="currentColor" fillOpacity="0.35" />
      <path d="M13.5 15h4.5" />
      <circle cx="17.5" cy="9.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Дуотон-иконка защитного резерва */
export function FxShieldReserveIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <path
        d="M12 3 4.8 6.1v5.3c0 4.6 3.1 8.6 7.2 9.8 4.1-1.2 7.2-5.2 7.2-9.8V6.1L12 3Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="m9 12.2 2.1 2.1 4.1-4.3" />
    </svg>
  )
}

/** Дуотон-иконка автонакопления */
export function FxSparkAutoSaveIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <path
        d="M12 3.5 14.1 9.4 20 11.5l-5.9 2.1L12 19.5l-2.1-5.9L4 11.5l5.9-2.1L12 3.5Z"
        fill="currentColor"
        fillOpacity="0.2"
      />
      <circle cx="18.2" cy="5.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Дуотон-иконка работодателя / ЗП-проекта */
export function FxEmployerIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <rect x="3" y="7.5" width="18" height="12.5" rx="3" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.5 7.5V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8v1.7" />
      <path d="M3 13h18" />
      <path d="M10.5 13v2h3v-2" />
    </svg>
  )
}

/** Дуотон-иконка презентации */
export function FxPresentationIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <rect x="3" y="4" width="18" height="12" rx="2.5" fill="currentColor" fillOpacity="0.16" />
      <path d="M12 16v4" />
      <path d="M8.5 20h7" />
      <path d="m10 8.2 4.5 2.3-4.5 2.3V8.2Z" fill="currentColor" fillOpacity="0.35" />
    </svg>
  )
}

/** Дуотон-иконка графиков и экономики */
export function FxChartIcon({ size = 20, strokeWidth = 1.75, className, ...rest }: FxIconProps) {
  return (
    <svg {...baseProps(size, strokeWidth, className)} {...rest}>
      <path d="M4 19h16" />
      <rect x="5.5" y="12.5" width="3" height="6.5" rx="1" fill="currentColor" fillOpacity="0.2" />
      <rect x="10.5" y="9" width="3" height="10" rx="1" fill="currentColor" fillOpacity="0.24" />
      <rect x="15.5" y="5.5" width="3" height="13.5" rx="1" fill="currentColor" fillOpacity="0.32" />
    </svg>
  )
}

export type IconBadgeTone = 'emerald' | 'gold' | 'crimson' | 'neutral'

const BADGE_TONES: Record<IconBadgeTone, string> = {
  emerald: 'bg-accent-soft text-accent-vivid ring-accent/25',
  gold: 'bg-reserve-soft text-reserve ring-reserve/25',
  crimson: 'bg-deficit-soft text-deficit ring-deficit/25',
  neutral: 'bg-white/[0.06] text-ink-2 ring-white/12',
}

const BADGE_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-8 rounded-lg',
  md: 'size-10 rounded-xl',
  lg: 'size-11 rounded-2xl',
}

/** Единый тёмно-стеклянный контейнер-сквиркл для иконок (стиль Orbix / Uplinq / Velora) */
export function IconBadge({
  tone = 'emerald',
  size = 'md',
  className,
  children,
}: {
  tone?: IconBadgeTone
  size?: 'sm' | 'md' | 'lg'
  className?: string
  children: ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center border border-transparent ring-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]',
        BADGE_TONES[tone],
        BADGE_SIZES[size],
        className,
      )}
    >
      {children}
    </span>
  )
}
