import type { ReactNode } from 'react'
import { assetPath } from '@/data/assets'
import { cn } from './cn'

type Ratio = '4/3' | '3/2' | '16/10' | '16/9' | '4/5' | '1/1'

const RATIO_CLASS: Record<Ratio, string> = {
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '16/10': 'aspect-[16/10]',
  '16/9': 'aspect-[16/9]',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
}

export interface PhotoFrameProps {
  /** Публичный путь без basePath: '/photos/01.jpg' (или значение из PHOTOS) */
  src: string
  alt: string
  /** Подпись под фото (figcaption) */
  caption?: ReactNode
  /** Метка над подписью: «Сцена 01» */
  meta?: string
  /**
   * Пропорции рамки. Исходники 4:3 — по умолчанию без обрезки.
   * Шире 16:9 не используем: фото не режем в полоски.
   * `fill` — заполнить родителя (полноэкранные сцены; родитель задаёт высоту).
   */
  ratio?: Ratio | 'fill'
  /** object-position, например 'center 30%' */
  position?: string
  priority?: boolean
  radius?: 'none' | 'card' | 'panel'
  tone?: 'light' | 'dark'
  className?: string
  imgClassName?: string
  /** Слой поверх фото (градиент-скрим, плашки) */
  overlay?: ReactNode
}

/**
 * Достойная подача фотографии: крупно, с подписью, через assetPath()
 * (корректно на GitHub Pages с basePath).
 */
export function PhotoFrame({
  src,
  alt,
  caption,
  meta,
  ratio = '4/3',
  position = 'center',
  priority = false,
  radius = 'panel',
  tone = 'light',
  className,
  imgClassName,
  overlay,
}: PhotoFrameProps) {
  const fill = ratio === 'fill'
  const radiusClass = radius === 'none' ? '' : radius === 'card' ? 'rounded-[1.25rem]' : 'rounded-[2rem]'

  return (
    <figure className={cn(fill ? 'relative h-full w-full' : 'relative', className)}>
      <div
        className={cn(
          'relative overflow-hidden bg-paper-deep',
          fill ? 'absolute inset-0' : RATIO_CLASS[ratio as Ratio],
          radiusClass,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт, images.unoptimized */}
        <img
          src={assetPath(src)}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          width={1448}
          height={1086}
          className={cn('absolute inset-0 h-full w-full object-cover', imgClassName)}
          style={{ objectPosition: position }}
        />
        {overlay}
      </div>
      {caption || meta ? (
        <figcaption
          className={cn(
            'mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm',
            fill && 'sr-only',
            tone === 'dark' ? 'text-white/70' : 'text-ink-3',
          )}
        >
          {meta ? (
            <span className={cn('eyebrow', tone === 'dark' ? 'text-white' : 'text-ink')}>{meta}</span>
          ) : null}
          {caption ? <span className="max-w-[60ch]">{caption}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  )
}

export default PhotoFrame
