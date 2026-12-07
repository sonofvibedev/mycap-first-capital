'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Grid2X2,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  Mic,
  X,
} from 'lucide-react'
import { PHOTO_ALTS, type PhotoKey } from '@/data/assets'
import { PRESENTATION_SCENES, RESERVE_QA, SPEAKERS } from '@/data/presentation'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'

function getPhotoAlt(photoPath: string, fallbackTitle: string): string {
  const match = photoPath.match(/\/photos\/([^.]+)\./)
  const key = match?.[1] as PhotoKey | undefined
  if (key && key in PHOTO_ALTS) {
    return PHOTO_ALTS[key]
  }
  return fallbackTitle
}

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60)
  const rem = sec % 60
  if (mins === 0) return `${rem} сек.`
  return rem === 0 ? `${mins} мин.` : `${mins} мин. ${rem} сек.`
}

export function PresentationDeck() {
  const deckRef = useRef<HTMLDivElement | null>(null)
  const [index, setIndex] = useState<number>(0)
  const [notesOpen, setNotesOpen] = useState<boolean>(false)
  const [notesTab, setNotesTab] = useState<'speech' | 'reserve'>('speech')
  const [tocOpen, setTocOpen] = useState<boolean>(false)
  const [speakerFilter, setSpeakerFilter] = useState<number | null>(null)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null)

  const total = PRESENTATION_SCENES.length
  const scene = PRESENTATION_SCENES[index] ?? PRESENTATION_SCENES[0]
  const activeSpeaker = SPEAKERS.find((s) => s.id === scene.speaker) ?? SPEAKERS[0]

  // Восстановление сцены из URL-хэша (#scene-16 или #16)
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

  // Синхронизируем хэш при смене слайда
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

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return
    setFullscreenNotice(null)
    try {
      if (!document.fullscreenElement) {
        const el = deckRef.current ?? document.documentElement
        if (el.requestFullscreen) {
          await el.requestFullscreen()
        } else {
          setFullscreenNotice('Полный экран не поддерживается этим браузером — нажмите F11.')
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen()
      }
    } catch {
      setFullscreenNotice('Браузер заблокировал автопереход — нажмите F11 или повторите клик.')
    }
  }, [])

  // Слушатель системного выхода из fullscreen
  useEffect(() => {
    if (typeof document === 'undefined') return
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Клавиатурное управление проектором: ← / →, F, N, G, Esc, Home/End
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'Home') {
        e.preventDefault()
        setIndex(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        setIndex(total - 1)
      } else if (e.key === 'n' || e.key === 'N' || e.key === 'т' || e.key === 'Т') {
        e.preventDefault()
        setNotesOpen((v) => !v)
      } else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
        e.preventDefault()
        void toggleFullscreen()
      } else if (e.key === 'g' || e.key === 'G' || e.key === 'п' || e.key === 'П') {
        e.preventDefault()
        setTocOpen((v) => !v)
      } else if (e.key === 'Escape') {
        if (tocOpen) {
          setTocOpen(false)
        } else if (notesOpen) {
          setNotesOpen(false)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev, notesOpen, tocOpen, toggleFullscreen, total])

  const filteredScenes = useMemo(() => {
    if (speakerFilter === null) return PRESENTATION_SCENES
    return PRESENTATION_SCENES.filter((s) => s.speaker === speakerFilter)
  }, [speakerFilter])

  const speechParagraphs = useMemo(
    () => scene.speech.split(/\n\n+/).map((p) => p.trim()).filter(Boolean),
    [scene.speech],
  )

  const progressPct = ((index + 1) / total) * 100

  return (
    <div
      ref={deckRef}
      className="relative flex min-h-dvh flex-col bg-paper text-ink selection:bg-reserve selection:text-ink lg:h-dvh lg:overflow-hidden"
    >
      {/* Верхняя полоса прогресса 1–17 */}
      <div className="h-1 w-full shrink-0 bg-paper-deep" aria-hidden="true">
        <div
          className="h-full bg-accent transition-[width] duration-500 ease-out-soft"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* ---------- Верхняя панель презентации ---------- */}
      <header className="shrink-0 border-b border-line bg-surface/90 px-4 py-2 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-paper px-4 text-[0.875rem] font-semibold text-ink ring-1 ring-line transition-colors hover:bg-paper-deep hover:ring-line-strong"
            >
              <ArrowLeft size={16} strokeWidth={1.85} aria-hidden="true" />
              <span className="hidden sm:inline">Выйти из презентации</span>
              <span className="sm:hidden">На сайт</span>
            </Link>

            <div className="hidden h-5 w-px bg-line md:block" aria-hidden="true" />

            <div className="flex items-center gap-2.5 text-[0.875rem]">
              <span className="num rounded-full bg-ink px-2.5 py-1 text-[0.75rem] font-bold text-white">
                {String(scene.index).padStart(2, '0')} / {total}
              </span>
              <span className="hidden font-semibold text-ink md:inline">{scene.chapter}</span>
              <span className="hidden text-ink-3 lg:inline">·</span>
              <span className="num hidden items-center gap-1.5 text-ink-2 lg:inline-flex">
                <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                {scene.timeRange}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTocOpen((v) => !v)}
              aria-expanded={tocOpen}
              className={cn(
                'inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-[0.875rem] font-semibold transition-colors',
                tocOpen
                  ? 'bg-ink text-white'
                  : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
              )}
            >
              <Grid2X2 size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Сцены</span>
              <kbd className="hidden rounded bg-black/10 px-1.5 py-0.5 text-[0.7rem] font-bold lg:inline">G</kbd>
            </button>

            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              aria-expanded={notesOpen}
              className={cn(
                'inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-[0.875rem] font-semibold transition-colors',
                notesOpen
                  ? 'bg-reserve text-ink'
                  : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
              )}
            >
              <BookOpen size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Шпаргалка</span>
              <kbd className="hidden rounded bg-black/10 px-1.5 py-0.5 text-[0.7rem] font-bold lg:inline">N</kbd>
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-ink px-3.5 text-[0.875rem] font-semibold text-white transition-colors hover:bg-accent"
            >
              {isFullscreen ? (
                <Minimize2 size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Maximize2 size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isFullscreen ? 'Свернуть' : 'Экран'}</span>
              <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 text-[0.7rem] font-bold lg:inline">F</kbd>
            </button>
          </div>
        </div>

        {fullscreenNotice ? (
          <p className="mx-auto mt-1.5 max-w-[92rem] text-[0.8125rem] text-deficit-ink" role="status">
            {fullscreenNotice}
          </p>
        ) : null}
      </header>

      {/* ---------- Основная проекторная сцена ---------- */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <main
          aria-live="polite"
          className={cn(
            'mx-auto flex w-full max-w-[92rem] flex-1 flex-col justify-center overflow-y-auto px-4 py-4 sm:px-6 lg:px-10 lg:py-4',
            notesOpen && 'lg:pr-[27rem]',
          )}
        >
          <article
            key={scene.id}
            className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10"
          >
            {/* Левая колонка: ключевая цифра + заголовок + 3 проекторных тезиса */}
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-paper-deep px-3 py-1 text-[0.8125rem] font-semibold text-ink">
                  <Mic size={14} strokeWidth={1.85} className="text-accent" aria-hidden="true" />
                  {activeSpeaker.label}
                </span>
                <span className="num rounded-full bg-surface px-3 py-1 text-[0.8125rem] font-semibold text-ink-2 ring-1 ring-line">
                  Сцена {String(scene.index).padStart(2, '0')} · {scene.timeRange}
                </span>
                {scene.statusTag ? (
                  <SourceTag status={scene.statusTag} source={scene.chapter} />
                ) : null}
              </div>

              <h1 className="mt-3 text-[clamp(1.85rem,3.4vw,3.25rem)] font-bold leading-[1.04] tracking-[-0.035em] text-ink">
                {scene.title}
              </h1>

              {/* Крупная ключевая цифра */}
              <div className="mt-4 rounded-[1.25rem] bg-surface p-4 shadow-soft ring-1 ring-line lg:p-5">
                <p className="num text-[clamp(2.25rem,4vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-accent">
                  {scene.headlineStat}
                </p>
                <p className="mt-1.5 text-[1.0625rem] font-medium leading-snug text-ink-2 lg:text-[1.25rem]">
                  {scene.headlineLabel}
                </p>
              </div>

              {/* 2–3 ёмких тезиса проекторным кеглем (>= 22px на десктопе) */}
              <ul className="mt-4 space-y-2.5 lg:mt-5 lg:space-y-3">
                {scene.bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-[1.0625rem] font-medium leading-[1.36] text-ink sm:text-[1.1875rem] lg:text-[1.375rem]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 size-2 shrink-0 rounded-full bg-accent"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Правая колонка: крупное 4:3 фото без обрезки в полоску и без выхода за 720px */}
            <div className="min-w-0 lg:col-span-5">
              <div className="mx-auto w-full lg:max-w-[min(100%,calc(50dvh*4/3))]">
                <PhotoFrame
                  src={scene.photo}
                  alt={getPhotoAlt(scene.photo, scene.title)}
                  ratio="4/3"
                  priority
                  meta={`Сцена ${String(scene.index).padStart(2, '0')}`}
                  caption={scene.speakerName}
                />
              </div>
            </div>
          </article>
        </main>

        {/* ---------- Скрытая панель подсказок спикера [N] ---------- */}
        {notesOpen ? (
          <aside
            aria-label="Шпаргалка спикера"
            className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[26rem] flex-col border-l border-white/10 bg-ink text-white shadow-float"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <p className="eyebrow text-reserve">Шпаргалка докладчика</p>
                <p className="num mt-0.5 text-[0.875rem] font-semibold text-white/80">
                  Сцена {String(scene.index).padStart(2, '0')} · {scene.timeRange} ({formatDuration(scene.durationSec)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotesOpen(false)}
                aria-label="Закрыть шпаргалку"
                className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X size={18} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Вкладки шпаргалки */}
            <div className="grid grid-cols-2 gap-2 border-b border-white/10 p-3" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={notesTab === 'speech'}
                onClick={() => setNotesTab('speech')}
                className={cn(
                  'min-h-[42px] rounded-xl px-3 text-[0.8125rem] font-semibold transition-colors',
                  notesTab === 'speech' ? 'bg-white text-ink' : 'bg-white/10 text-white/80 hover:bg-white/15',
                )}
              >
                Реплика и cue
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={notesTab === 'reserve'}
                onClick={() => setNotesTab('reserve')}
                className={cn(
                  'min-h-[42px] rounded-xl px-3 text-[0.8125rem] font-semibold transition-colors',
                  notesTab === 'reserve' ? 'bg-reserve text-ink' : 'bg-white/10 text-white/80 hover:bg-white/15',
                )}
              >
                Резерв жюри ({RESERVE_QA.length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {notesTab === 'speech' ? (
                <div className="space-y-5">
                  {/* Что нажать / показать */}
                  <div className="rounded-2xl bg-reserve/15 p-4 ring-1 ring-reserve/35">
                    <p className="eyebrow text-reserve">Что нажать / показать</p>
                    <p className="mt-2 text-[0.9375rem] font-medium leading-relaxed text-white">
                      {scene.cue}
                    </p>
                  </div>

                  {/* Кто говорит */}
                  <div className="rounded-2xl bg-white/[0.06] p-4">
                    <p className="eyebrow text-white/55">Спикер</p>
                    <p className="mt-1 text-[0.9375rem] font-semibold text-white">{scene.speakerName}</p>
                    <p className="mt-1 text-[0.8125rem] text-white/65">
                      {activeSpeaker.scenesRange} · {activeSpeaker.timeRange}
                    </p>
                  </div>

                  {/* Полная реплика */}
                  <div>
                    <p className="eyebrow text-white/55">Текст выступления</p>
                    <div className="mt-3 space-y-3.5 text-[0.9375rem] leading-[1.65] text-white/90">
                      {speechParagraphs.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-[0.8125rem] leading-relaxed text-white/65">
                    Три резервных ответа на главные методологические вопросы жюри после защиты:
                  </p>
                  {RESERVE_QA.map((item, i) => (
                    <div key={item.id} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                      <p className="flex items-start gap-2 text-[0.9375rem] font-semibold text-reserve">
                        <MessageSquareQuote size={16} strokeWidth={1.75} className="mt-1 shrink-0" aria-hidden="true" />
                        <span>
                          {i + 1}. {item.question}
                        </span>
                      </p>
                      <p className="mt-2.5 text-[0.875rem] leading-relaxed text-white/85">{item.answer}</p>
                      <Link
                        href={item.relatedRoute}
                        prefetch={false}
                        className="mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-white underline decoration-white/35 underline-offset-4 hover:text-reserve"
                      >
                        Открыть раздел {item.relatedRoute}
                        <ExternalLink size={13} strokeWidth={1.85} aria-hidden="true" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        ) : null}
      </div>

      {/* ---------- Нижняя панель навигации слайдов ---------- */}
      <footer className="shrink-0 border-t border-line bg-surface/90 px-4 py-2.5 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[92rem] flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={index === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-paper px-5 text-[0.9375rem] font-semibold text-ink ring-1 ring-line transition-colors hover:ring-line-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} strokeWidth={1.85} aria-hidden="true" />
              Назад
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={index === total - 1}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-accent px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              Дальше
              <ChevronRight size={18} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>

          {/* 17-сегментная кликабельная полоса сцен */}
          <div
            role="navigation"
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
                  title={`${String(s.index).padStart(2, '0')}. ${s.title} (${s.timeRange})`}
                  aria-label={`Сцена ${s.index}: ${s.title}`}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'h-3 flex-1 rounded-full transition-all duration-300 ease-out-soft',
                    active
                      ? 'bg-accent ring-2 ring-accent/25'
                      : i < index
                        ? 'bg-ink/45 hover:bg-ink'
                        : 'bg-paper-deep hover:bg-line-strong',
                  )}
                />
              )
            })}
          </div>

          <p className="hidden text-[0.75rem] font-medium text-ink-3 xl:block">
            ← → слайды · N шпаргалка · F полный экран · G оглавление
          </p>
        </div>
      </footer>

      {/* ---------- Модальное оглавление 1–17 + фильтр по 4 спикерам [G] ---------- */}
      {tocOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="toc-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTocOpen(false)
          }}
        >
          <div className="flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] bg-paper shadow-float ring-1 ring-line">
            <div className="flex items-start justify-between gap-4 border-b border-line bg-surface px-6 py-5">
              <div>
                <p className="eyebrow text-accent">Структура защиты · 20 минут</p>
                <h2 id="toc-title" className="type-h3 mt-1 text-ink">
                  17 сцен и 4 выступающих
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setTocOpen(false)}
                aria-label="Закрыть оглавление"
                className="flex size-10 items-center justify-center rounded-full bg-paper text-ink ring-1 ring-line hover:ring-line-strong"
              >
                <X size={18} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Фильтр по 4 спикерам */}
            <div className="flex flex-wrap gap-2 border-b border-line bg-surface/60 px-6 py-3.5">
              <button
                type="button"
                aria-pressed={speakerFilter === null}
                onClick={() => setSpeakerFilter(null)}
                className={cn(
                  'min-h-[40px] rounded-full px-4 text-[0.8125rem] font-semibold transition-colors',
                  speakerFilter === null
                    ? 'bg-ink text-white'
                    : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                )}
              >
                Все 17 сцен
              </button>
              {SPEAKERS.map((sp) => {
                const active = speakerFilter === sp.id
                return (
                  <button
                    key={sp.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSpeakerFilter(sp.id)}
                    className={cn(
                      'min-h-[40px] rounded-full px-4 text-[0.8125rem] font-semibold transition-colors',
                      active
                        ? 'bg-accent text-white'
                        : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                    )}
                  >
                    {sp.label} ({sp.scenesRange.replace('Сцены ', '')})
                  </button>
                )
              })}
            </div>

            {/* Список сцен */}
            <div className="flex-1 overflow-y-auto p-6">
              {speakerFilter !== null ? (
                <p className="mb-4 text-[0.875rem] text-ink-2">
                  <strong className="text-ink">
                    {SPEAKERS.find((s) => s.id === speakerFilter)?.label}:
                  </strong>{' '}
                  {SPEAKERS.find((s) => s.id === speakerFilter)?.role} (
                  <span className="num">{SPEAKERS.find((s) => s.id === speakerFilter)?.timeRange}</span>)
                </p>
              ) : null}

              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredScenes.map((s) => {
                  const isCurrent = s.index - 1 === index
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => jumpTo(s.index - 1)}
                        className={cn(
                          'flex h-full w-full flex-col justify-between rounded-2xl p-4 text-left transition-[background-color,box-shadow] duration-200',
                          isCurrent
                            ? 'bg-ink text-white shadow-soft'
                            : 'bg-surface text-ink ring-1 ring-line hover:ring-line-strong',
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[0.75rem]">
                            <span
                              className={cn(
                                'num font-bold',
                                isCurrent ? 'text-reserve' : 'text-accent',
                              )}
                            >
                              {String(s.index).padStart(2, '0')} · {s.timeRange}
                            </span>
                            <span className={isCurrent ? 'text-white/65' : 'text-ink-3'}>
                              Спикер {s.speaker}
                            </span>
                          </div>
                          <p className="mt-2 text-[0.9375rem] font-bold leading-snug">{s.title}</p>
                        </div>

                        <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-current/10 pt-2.5">
                          <span
                            className={cn(
                              'num text-[0.875rem] font-bold',
                              isCurrent ? 'text-reserve' : 'text-ink',
                            )}
                          >
                            {s.headlineStat}
                          </span>
                          <span className={cn('text-[0.75rem]', isCurrent ? 'text-white/65' : 'text-ink-3')}>
                            {s.chapter}
                          </span>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ol>

              {/* Ссылка на следующую главу прямо из оглавления */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[0.8125rem] text-ink-3">
                <span>Нажмите на любую сцену, чтобы перейти к ней на проекторе.</span>
                <button
                  type="button"
                  onClick={() => {
                    setTocOpen(false)
                    setNotesOpen(true)
                    setNotesTab('reserve')
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
                >
                  Открыть 3 резервных ответа жюри
                  <ArrowRight size={14} strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default PresentationDeck
