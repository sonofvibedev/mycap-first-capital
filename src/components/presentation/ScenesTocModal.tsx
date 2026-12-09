'use client'

import { ArrowRight, X } from 'lucide-react'
import { PRESENTATION_SCENES, SPEAKERS } from '@/data/presentation'
import { cn } from '@/components/ui/cn'

export interface ScenesTocModalProps {
  open: boolean
  currentIndex: number
  isSpeakerMode: boolean
  speakerFilter: number | null
  onSpeakerFilterChange: (speakerId: number | null) => void
  onSelectScene: (index: number) => void
  onOpenReserve?: () => void
  onClose: () => void
}

export function ScenesTocModal({
  open,
  currentIndex,
  isSpeakerMode,
  speakerFilter,
  onSpeakerFilterChange,
  onSelectScene,
  onOpenReserve,
  onClose,
}: ScenesTocModalProps) {
  if (!open) return null

  const filteredScenes =
    speakerFilter === null
      ? PRESENTATION_SCENES
      : PRESENTATION_SCENES.filter((s) => s.speaker === speakerFilter)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="toc-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] bg-paper shadow-float ring-1 ring-line">
        <div className="flex items-start justify-between gap-4 border-b border-line bg-surface px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <p className="eyebrow text-accent">Оглавление презентации</p>
            <h2 id="toc-title" className="type-h3 mt-1 text-ink">
              Быстрый переход по {PRESENTATION_SCENES.length} сценам
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть оглавление"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink ring-1 ring-line hover:ring-line-strong"
          >
            <X size={18} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        {/* Фильтр по спикерам (доступен всегда для навигации по блокам) */}
        <div className="flex flex-wrap gap-2 border-b border-line bg-surface-soft px-5 py-3 sm:px-6">
          <button
            type="button"
            aria-pressed={speakerFilter === null}
            onClick={() => onSpeakerFilterChange(null)}
            className={cn(
              'min-h-[38px] rounded-full px-3.5 text-[0.8125rem] font-semibold transition-colors',
              speakerFilter === null
                ? 'bg-ink text-white'
                : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
            )}
          >
            Все {PRESENTATION_SCENES.length} сцен
          </button>
          {SPEAKERS.map((sp) => {
            const active = speakerFilter === sp.id
            return (
              <button
                key={sp.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSpeakerFilterChange(sp.id)}
                className={cn(
                  'min-h-[38px] rounded-full px-3.5 text-[0.8125rem] font-semibold transition-colors',
                  active
                    ? 'bg-accent text-white'
                    : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                )}
              >
                {isSpeakerMode ? `${sp.label} (${sp.scenesRange.replace('Сцены ', '')})` : sp.role.split(',')[0]}
              </button>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredScenes.map((s) => {
              const isCurrent = s.index - 1 === currentIndex
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelectScene(s.index - 1)}
                    className={cn(
                      'flex h-full w-full flex-col justify-between rounded-2xl p-4 text-left transition-[background-color,box-shadow] duration-200',
                      isCurrent
                        ? 'bg-ink text-white shadow-soft'
                        : 'bg-surface text-ink ring-1 ring-line hover:ring-line-strong',
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[0.75rem]">
                        <span className={cn('num font-bold', isCurrent ? 'text-reserve' : 'text-accent')}>
                          {String(s.index).padStart(2, '0')}
                          {isSpeakerMode ? ` · ${s.timeRange}` : ''}
                        </span>
                        <span className={isCurrent ? 'text-on-dark-2' : 'text-ink-3'}>{s.chapter}</span>
                      </div>
                      <p className="mt-2 text-[0.9375rem] font-bold leading-snug">{s.title}</p>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-current/10 pt-2.5">
                      <span className={cn('num text-[0.875rem] font-bold', isCurrent ? 'text-reserve' : 'text-ink')}>
                        {s.headlineStat}
                      </span>
                      {isSpeakerMode ? (
                        <span className={cn('text-[0.75rem]', isCurrent ? 'text-on-dark-2' : 'text-ink-3')}>
                          Спикер {s.speaker}
                        </span>
                      ) : null}
                    </div>
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[0.8125rem] text-ink-3">
            <span>Нажмите на любую сцену для перехода.</span>
            {isSpeakerMode && onOpenReserve ? (
              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
              >
                Открыть «Резерв FAQ»
                <ArrowRight size={14} strokeWidth={1.85} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
