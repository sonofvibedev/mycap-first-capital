import type { DataStatusTag } from '@/data/types'
import { cn } from './cn'

const STATUS_META: Record<DataStatusTag, { hint: string; glyph: 'dot' | 'square' | 'ring' | 'diamond' }> = {
  'Опрос': {
    hint: 'Анкетирование 25.11–02.12.2026. Результаты характеризуют опрошенную группу, а не всех учащихся.',
    glyph: 'dot',
  },
  'Статистика': {
    hint: 'Официальная статистика или внешний опубликованный источник.',
    glyph: 'square',
  },
  'Гипотеза': {
    hint: 'Предположение команды. Проверяется в пилоте, не является измеренным фактом.',
    glyph: 'ring',
  },
  'Учебный пример': {
    hint: 'Расчётный пример для демонстрации механики, а не реальные данные пользователей.',
    glyph: 'diamond',
  },
}

export interface SourceTagProps {
  status: DataStatusTag
  /** Короткая подпись источника: «НБРБ, 2026», «Q27, n = 48» */
  source?: string
  tone?: 'light' | 'dark'
  className?: string
}

function Glyph({ kind, tone }: { kind: (typeof STATUS_META)[DataStatusTag]['glyph']; tone: 'light' | 'dark' }) {
  const color =
    kind === 'dot'
      ? tone === 'dark'
        ? 'text-reserve'
        : 'text-accent-vivid'
      : kind === 'diamond'
        ? 'text-reserve'
        : 'text-accent-vivid'
  return (
    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" className={cn('shrink-0', color)}>
      {kind === 'dot' && <circle cx="5" cy="5" r="4" fill="currentColor" />}
      {kind === 'square' && <rect x="1" y="1" width="8" height="8" rx="1.5" fill="currentColor" />}
      {kind === 'ring' && (
        <circle cx="5" cy="5" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 1.6" />
      )}
      {kind === 'diamond' && (
        <rect
          x="2.2"
          y="2.2"
          width="5.6"
          height="5.6"
          transform="rotate(45 5 5)"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      )}
    </svg>
  )
}

/**
 * Честная метка статуса данных. Ставится рядом с каждой цифрой/графиком.
 * Форма значка (не только цвет) различает статусы.
 */
export function SourceTag({ status, source, tone = 'light', className }: SourceTagProps) {
  const meta = STATUS_META[status]
  return (
    <span
      title={meta.hint}
      className={cn(
        'inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full py-1.5 pl-2.5 pr-3 text-[0.6875rem] leading-tight',
        tone === 'dark'
          ? 'bg-white/[0.08] text-white ring-1 ring-white/15 backdrop-blur-sm'
          : 'bg-surface-soft/90 text-ink ring-1 ring-line',
        className,
      )}
    >
      <Glyph kind={meta.glyph} tone={tone} />
      <span className="sr-only">Статус данных: </span>
      <span className="font-semibold uppercase tracking-[0.08em]">{status}</span>
      {source ? (
        <>
          <span aria-hidden="true" className={tone === 'dark' ? 'text-white/40' : 'text-ink-3/60'}>
            ·
          </span>
          <span className={cn('min-w-0 break-words font-medium', tone === 'dark' ? 'text-white/75' : 'text-ink-3')}>{source}</span>
        </>
      ) : null}
    </span>
  )
}

export default SourceTag
