'use client'

import Link from 'next/link'
import { Clock, ExternalLink, HelpCircle, MessageSquareQuote, Mic } from 'lucide-react'
import { RESERVE_QA, type PresentationSpeaker } from '@/data/presentation'
import type { PresentationScene } from '@/data/types'
import { cn } from '@/components/ui/cn'

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60)
  const rem = sec % 60
  if (mins === 0) return `${rem} сек.`
  return rem === 0 ? `${mins} мин.` : `${mins} мин. ${rem} сек.`
}

export interface SpeakerPanelProps {
  scene: PresentationScene
  totalScenes: number
  speaker: PresentationSpeaker
  activeTab: 'speech' | 'reserve'
  onTabChange: (tab: 'speech' | 'reserve') => void
}

export function SpeakerPanel({
  scene,
  totalScenes,
  speaker,
  activeTab,
  onTabChange,
}: SpeakerPanelProps) {
  const speechParagraphs = scene.speech
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <aside
      aria-label="Панель выступающего"
      className="flex min-w-0 flex-col overflow-hidden rounded-[2rem] bg-ink text-white shadow-float ring-1 ring-white/10"
    >
      {/* Шапка шпаргалки: сцена + тайминг + спикер */}
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="eyebrow text-reserve">Режим выступающего</span>
          <span className="num inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.75rem] font-semibold text-white">
            <Clock size={12} strokeWidth={1.85} aria-hidden="true" />
            {scene.timeRange} ({formatDuration(scene.durationSec)})
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-on-dark-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-white">
            <Mic size={14} strokeWidth={1.85} className="text-reserve" aria-hidden="true" />
            {speaker.label}
          </span>
          <span className="num">
            Сцена {String(scene.index).padStart(2, '0')} / {totalScenes}
          </span>
        </div>
      </div>

      {/* Вкладки: Реплика и cue / Резерв жюри */}
      <div className="grid grid-cols-2 gap-2 border-b border-white/10 p-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'speech'}
          onClick={() => onTabChange('speech')}
          className={cn(
            'min-h-[42px] rounded-xl px-3 text-[0.8125rem] font-semibold transition-colors',
            activeTab === 'speech' ? 'bg-surface text-ink' : 'bg-white/10 text-white hover:bg-white/15',
          )}
        >
          Реплика и cue
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reserve'}
          onClick={() => onTabChange('reserve')}
          className={cn(
            'min-h-[42px] rounded-xl px-3 text-[0.8125rem] font-semibold transition-colors',
            activeTab === 'reserve' ? 'bg-reserve text-reserve-ink' : 'bg-white/10 text-white hover:bg-white/15',
          )}
        >
          Резерв жюри ({RESERVE_QA.length})
        </button>
      </div>

      {/* Содержимое вкладки */}
      <div className="flex-1 space-y-4 p-5 lg:max-h-[38rem] lg:overflow-y-auto">
        {activeTab === 'speech' ? (
          <>
            {/* Подсказка действий (cue) */}
            <div className="rounded-2xl bg-reserve/15 p-4 ring-1 ring-reserve/35">
              <p className="eyebrow text-reserve">Что нажать / показать (cue)</p>
              <p className="mt-1.5 text-[0.9375rem] font-medium leading-relaxed text-white">{scene.cue}</p>
            </div>

            {/* Кто говорит и интервал */}
            <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
              <p className="eyebrow text-on-dark-2">Кто выступает</p>
              <p className="mt-1 text-[0.9375rem] font-semibold text-white">{scene.speakerName}</p>
              <p className="num mt-1 text-[0.8125rem] text-on-dark-2">
                {speaker.scenesRange} · {speaker.timeRange}
              </p>
            </div>

            {/* Полная реплика */}
            <div>
              <p className="eyebrow text-on-dark-2">Реплика спикера</p>
              <div className="mt-2.5 space-y-3 text-[0.9375rem] leading-[1.65] text-white/95">
                {speechParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.8125rem] leading-relaxed text-on-dark-2">
                Три резервных ответа на главные вопросы жюри:
              </p>
              <Link
                href="/faq"
                prefetch={false}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-reserve px-3.5 py-1.5 text-[0.8125rem] font-bold text-reserve-ink transition-opacity hover:opacity-90"
              >
                <HelpCircle size={14} strokeWidth={1.9} aria-hidden="true" />
                Все вопросы (/faq)
              </Link>
            </div>

            {RESERVE_QA.map((item, i) => (
              <div key={item.id} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                <p className="flex items-start gap-2 text-[0.9375rem] font-semibold text-reserve">
                  <MessageSquareQuote size={16} strokeWidth={1.75} className="mt-1 shrink-0" aria-hidden="true" />
                  <span>
                    {i + 1}. {item.question}
                  </span>
                </p>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-white/90">{item.answer}</p>
                <Link
                  href={item.relatedRoute}
                  prefetch={false}
                  className="mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:text-reserve"
                >
                  Открыть {item.relatedRoute}
                  <ExternalLink size={13} strokeWidth={1.85} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
