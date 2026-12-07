import type { ReactNode } from 'react'
import type { DataStatusTag } from '@/data/types'
import { cn } from './cn'
import { SourceTag } from './SourceTag'

export interface SectionHeaderProps {
  /** Номер главы: «01», «02»… */
  index?: string
  /** Название главы/надзаголовок: «Исследование», «Сцена 05» */
  chapter?: string
  title: ReactNode
  lead?: ReactNode
  status?: DataStatusTag
  source?: string
  /** h1 — только первый заголовок страницы */
  as?: 'h1' | 'h2'
  tone?: 'light' | 'dark'
  /** split — метаданные слева (3/12), заголовок справа (9/12); stack — всё в колонку */
  layout?: 'split' | 'stack'
  id?: string
  className?: string
  children?: ReactNode
}

/**
 * Редакционный заголовок секции: тонкая линейка сверху, номер главы,
 * крупный заголовок, лид и честная метка источника.
 */
export function SectionHeader({
  index,
  chapter,
  title,
  lead,
  status,
  source,
  as = 'h2',
  tone = 'light',
  layout = 'split',
  id,
  className,
  children,
}: SectionHeaderProps) {
  const Heading = as
  const dark = tone === 'dark'
  const hasMeta = Boolean(index || chapter)

  const meta = hasMeta ? (
    <div className={cn('flex items-baseline gap-3', layout === 'split' && 'md:flex-col md:gap-2')}>
      {index ? (
        <span className={cn('num text-sm font-semibold', dark ? 'text-reserve' : 'text-accent')}>{index}</span>
      ) : null}
      {chapter ? (
        <span className={cn('eyebrow', dark ? 'text-white/70' : 'text-ink-3')}>{chapter}</span>
      ) : null}
    </div>
  ) : null

  const body = (
    <div className="min-w-0">
      <Heading
        id={id}
        className={cn(
          as === 'h1' ? 'type-h1' : 'type-h2',
          'max-w-[20ch]',
          dark ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </Heading>
      {lead ? (
        <div className={cn('type-lead mt-6 max-w-[58ch]', dark ? 'text-white/75' : 'text-ink-2')}>{lead}</div>
      ) : null}
      {status ? (
        <div className="mt-6">
          <SourceTag status={status} source={source} tone={tone} />
        </div>
      ) : null}
      {children}
    </div>
  )

  return (
    <header
      className={cn(
        'border-t pt-6',
        dark ? 'border-white/15' : 'border-line-strong',
        layout === 'split' ? 'grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8' : 'flex flex-col gap-6',
        className,
      )}
    >
      {layout === 'split' ? (
        <>
          <div className="min-w-0 md:col-span-3">{meta}</div>
          <div className="min-w-0 md:col-span-9">{body}</div>
        </>
      ) : (
        <>
          {meta}
          {body}
        </>
      )}
    </header>
  )
}

export default SectionHeader
