'use client'

import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react'
import { ChevronLeft, ChevronRight, Clock, Grid2X2, Mic, MonitorPlay } from 'lucide-react'
import { PRESENTATION_SCENES, SPEAKERS } from '@/data/presentation'
import { PRESENTATION_LINKS, type LayoutVariant } from '@/data/presentation-links'
import { cn } from '@/components/ui/cn'
import { AppSpotlightScene } from './archetypes/AppSpotlightScene'
import { ComparisonCardsScene } from './archetypes/ComparisonCardsScene'
import { DataFocusScene } from './archetypes/DataFocusScene'
import { HeroQuestionScene } from './archetypes/HeroQuestionScene'
import { InteractiveCtaScene } from './archetypes/InteractiveCtaScene'
import { MetricSplitScene } from './archetypes/MetricSplitScene'
import { ScenesTocModal } from './ScenesTocModal'
import { SpeakerPanel } from './SpeakerPanel'

type DeckMode = 'viewer' | 'speaker'

function renderSceneByVariant(
  variant: LayoutVariant,
  props: {
    scene: (typeof PRESENTATION_SCENES)[number]
    links: (typeof PRESENTATION_LINKS)[string]
    isSpeakerMode: boolean
  },
) {
  switch (variant) {
    case 'hero-question':
      return <HeroQuestionScene {...props} />
    case 'metric-split':
      return <MetricSplitScene {...props} />
    case 'data-focus':
      return <DataFocusScene {...props} />
    case 'app-spotlight':
      return <AppSpotlightScene {...props} />
    case 'comparison-cards':
      return <ComparisonCardsScene {...props} />
    case 'interactive-cta':
      return <InteractiveCtaScene {...props} />
  }
}

export function PresentationDeck() {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState<number>(0)
  const [mode, setMode] = useState<DeckMode>('viewer')
  const [notesTab, setNotesTab] = useState<'speech' | 'reserve'>('speech')
  const [tocOpen, setTocOpen] = useState<boolean>(false)
  const [speakerFilter, setSpeakerFilter] = useState<number | null>(null)

  const total = PRESENTATION_SCENES.length
  const scene = PRESENTATION_SCENES[index] ?? PRESENTATION_SCENES[0]
  const links = PRESENTATION_LINKS[scene.id] ?? { layoutVariant: 'metric-split', deepLinks: [] }
  const activeSpeaker = SPEAKERS.find((s) => s.id === scene.speaker) ?? SPEAKERS[0]
  const isSpeakerMode = mode === 'speaker'

  // Восстановление сцены из URL-хэша (#scene-16, #16 или #game)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = window.location.hash.replace(/^#/, '')
    if (!raw) return
    const numMatch = raw.match(/(\d+)/)
    if (numMatch) {
      const parsed = Number(numMatch[1])
      if (parsed >= 1 && parsed <= total) {
        setIndex(parsed - 1)
      }
      return
    }
    const byId = PRESENTATION_SCENES.findIndex((s) => s.id === raw)
    if (byId >= 0) {
      setIndex(byId)
    }
  }, [total])

  // Синхронизация URL-хэша при переключении сцен
  useEffect(() => {
    if (typeof window === 'undefined') return
    const hash = `#scene-${String(scene.index).padStart(2, '0')}`
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', hash)
    }
  }, [scene.index])

  const goPrev = useCallback(() => {
    setIndex((prev) => Math.max(0, prev - 1))
  }, [])

  const goNext = useCallback(() => {
    setIndex((prev) => Math.min(total - 1, prev + 1))
  }, [total])

  const jumpTo = useCallback(
    (targetIdx: number) => {
      const safe = Math.max(0, Math.min(total - 1, targetIdx))
      setIndex(safe)
      setTocOpen(false)
    },
    [total],
  )

  // Клавиатурное управление: ← / →, Space, Home / End, G, Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName ?? ''
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        goPrev()
      } else if (e.key === ' ') {
        // Не перехватываем Space, если фокус на кнопке или ссылке
        if (tag === 'BUTTON' || tag === 'A') return
        e.preventDefault()
        if (e.shiftKey) {
          goPrev()
        } else {
          goNext()
        }
      } else if (e.key === 'Home') {
        e.preventDefault()
        setIndex(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        setIndex(total - 1)
      } else if (e.key === 'g' || e.key === 'G' || e.key === 'п' || e.key === 'П') {
        e.preventDefault()
        setTocOpen((v) => !v)
      } else if (e.key === 'Escape' && tocOpen) {
        setTocOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev, tocOpen, total])

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (!touch) return
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const touch = e.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext()
      else goPrev()
    }
  }

  const progressPct = ((index + 1) / total) * 100

  return (
    <section aria-label="Презентация проекта MyCap" className="overflow-x-clip pb-12 pt-5 sm:pb-16 sm:pt-7">
      <div className="shell space-y-5">
        {/* ---------- Верхняя панель презентации: переключатель режимов + оглавление ---------- */}
        <div className="flex flex-col gap-3 rounded-[1.5rem] bg-surface p-3 shadow-soft ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:px-4 sm:py-2.5">
          {/* Сегментированный переключатель 2 режимов */}
          <div
            role="group"
            aria-label="Режим просмотра презентации"
            className="flex flex-wrap gap-1 rounded-2xl bg-paper-deep p-1 sm:inline-flex sm:rounded-full"
          >
            <button
              type="button"
              aria-pressed={mode === 'viewer'}
              onClick={() => setMode('viewer')}
              className={cn(
                'inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-1.5 text-[0.8125rem] font-semibold transition-colors sm:flex-initial sm:rounded-full',
                mode === 'viewer'
                  ? 'bg-surface text-ink shadow-soft'
                  : 'text-ink-2 hover:text-ink',
              )}
            >
              <MonitorPlay size={15} strokeWidth={1.85} aria-hidden="true" className="shrink-0" />
              <span>Общий (Мультиборд / Зритель)</span>
            </button>
            <button
              type="button"
              aria-pressed={mode === 'speaker'}
              onClick={() => setMode('speaker')}
              className={cn(
                'inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-1.5 text-[0.8125rem] font-semibold transition-colors sm:flex-initial sm:rounded-full',
                mode === 'speaker'
                  ? 'bg-ink text-white shadow-soft'
                  : 'text-ink-2 hover:text-ink',
              )}
            >
              <Mic size={15} strokeWidth={1.85} aria-hidden="true" className="shrink-0" />
              <span>Режим выступающего</span>
            </button>
          </div>

          {/* Правая группа: в режиме выступающего — тайминг/сцена; всегда — кнопка оглавления «Сцены» */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
            {isSpeakerMode ? (
              <div className="flex items-center gap-2 text-[0.8125rem] text-ink-2">
                <span className="num rounded-full bg-paper px-2.5 py-1 font-bold text-ink ring-1 ring-line">
                  {String(scene.index).padStart(2, '0')} / {total}
                </span>
                <span className="num inline-flex items-center gap-1 font-medium">
                  <Clock size={14} strokeWidth={1.8} aria-hidden="true" />
                  {scene.timeRange}
                </span>
              </div>
            ) : (
              <span className="text-[0.8125rem] font-medium text-ink-3 sm:px-1">{scene.chapter}</span>
            )}

            <button
              type="button"
              onClick={() => setTocOpen(true)}
              aria-expanded={tocOpen}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-paper px-4 text-[0.8125rem] font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper-deep hover:ring-line-strong"
            >
              <Grid2X2 size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Сцены</span>
              <span className="num text-ink-3">({total})</span>
            </button>
          </div>
        </div>

        {/* Тонкая полоса прогресса */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-paper-deep" aria-hidden="true">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out-soft"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* ---------- Основная область: Сцена + (в режиме выступающего) шпаргалка ---------- */}
        <div
          className={cn(
            'grid items-start gap-6',
            isSpeakerMode ? 'lg:grid-cols-[minmax(0,1fr)_23rem] xl:grid-cols-[minmax(0,1fr)_25.5rem]' : 'grid-cols-1',
          )}
        >
          <div
            aria-live="polite"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="min-w-0"
          >
            {renderSceneByVariant(links.layoutVariant, {
              scene,
              links,
              isSpeakerMode,
            })}
          </div>

          {isSpeakerMode ? (
            <SpeakerPanel
              scene={scene}
              totalScenes={total}
              speaker={activeSpeaker}
              activeTab={notesTab}
              onTabChange={setNotesTab}
            />
          ) : null}
        </div>

        {/* ---------- Нижняя панель навигации по сценам ---------- */}
        <div className="flex flex-col gap-3 rounded-[1.5rem] bg-surface p-3.5 shadow-soft ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={index === 0}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-paper px-5 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper-deep hover:ring-line-strong disabled:cursor-not-allowed disabled:opacity-40 sm:flex-initial"
            >
              <ChevronLeft size={18} strokeWidth={1.85} aria-hidden="true" />
              Назад
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={index === total - 1}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-40 sm:flex-initial"
            >
              Дальше
              <ChevronRight size={18} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>

          {/* 17-сегментная кликабельная полоса сцен */}
          <nav
            aria-label="Быстрый переход по 17 сценам"
            className="flex flex-1 items-center gap-1 sm:max-w-[34rem]"
          >
            {PRESENTATION_SCENES.map((s, i) => {
              const active = i === index
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpTo(i)}
                  title={`${s.title} (${s.chapter})`}
                  aria-label={`${s.title}`}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'h-3 min-w-0 flex-1 rounded-full transition-all duration-300 ease-out-soft',
                    active
                      ? 'bg-accent ring-2 ring-accent/25'
                      : i < index
                        ? 'bg-ink/40 hover:bg-ink'
                        : 'bg-paper-deep hover:bg-line-strong',
                  )}
                />
              )
            })}
          </nav>

          <p className="hidden text-[0.75rem] font-medium text-ink-3 lg:block">
            ← → или Space · G сцены
          </p>
        </div>
      </div>

      {/* Модальное оглавление 17 сцен */}
      <ScenesTocModal
        open={tocOpen}
        currentIndex={index}
        isSpeakerMode={isSpeakerMode}
        speakerFilter={speakerFilter}
        onSpeakerFilterChange={setSpeakerFilter}
        onSelectScene={jumpTo}
        onOpenReserve={() => {
          setTocOpen(false)
          setMode('speaker')
          setNotesTab('reserve')
        }}
        onClose={() => setTocOpen(false)}
      />
    </section>
  )
}

export default PresentationDeck
