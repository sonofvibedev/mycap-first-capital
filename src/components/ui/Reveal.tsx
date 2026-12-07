'use client'

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { cn } from './cn'

export interface RevealProps {
  children: ReactNode
  as?: ElementType
  /** Задержка появления, мс (для каскада соседних блоков) */
  delay?: number
  className?: string
  id?: string
}

/**
 * Мягкое появление при входе в вьюпорт (IntersectionObserver, без scroll-листенеров).
 * Без JS и при prefers-reduced-motion контент виден сразу (см. globals.css, `.js [data-reveal]`).
 */
export function Reveal({ children, as: Tag = 'div', delay = 0, className, id }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      node.dataset.visible = 'true'
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            ;(entry.target as HTMLElement).dataset.visible = 'true'
            io.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal=""
      className={cn(className)}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  )
}

export default Reveal
