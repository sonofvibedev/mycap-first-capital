'use client'

import { useEffect, useReducer, useState } from 'react'
import { ChevronDown, ChevronUp, Presentation, RotateCcw, Sparkles } from 'lucide-react'
import { appDemoReducer, initialAppDemoState } from '@/data/app-demo'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { BonusesScreen } from './BonusesScreen'
import { GoalsScreen } from './GoalsScreen'
import { JournalScreen } from './JournalScreen'
import { PhoneFrame } from './PhoneFrame'
import { ProfileScreen } from './ProfileScreen'
import { WalletScreen } from './WalletScreen'
import {
  QUICK_SCENARIOS,
  SCREEN_META_MAP,
  detectActiveScenario,
  isAppScreen,
  runScenario,
  type ScenarioId,
} from './scenarios'

const PROMO_CODES = new Set(['A1', 'A2', 'A3', 'A5'])

export function AppDemoWorkbench() {
  const [state, dispatch] = useReducer(appDemoReducer, initialAppDemoState)
  const [captureMode, setCaptureMode] = useState(false)
  const [mobileScenariosOpen, setMobileScenariosOpen] = useState(false)
  const [selectedScenario, setSelectedScenario] = useState<ScenarioId | null>(null)

  // Поддержка query-параметров: ?screen=wallet|goals|bonuses|journal|profile, ?scenario=..., ?capture=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const capture = params.get('capture')
    if (capture === '1' || capture === 'true') {
      setCaptureMode(true)
    }

    const scenario = params.get('scenario')
    if (
      scenario === 'urgent' ||
      scenario === 'receipt' ||
      scenario === 'friend' ||
      scenario === 'bonus' ||
      scenario === 'passport' ||
      scenario === 'reset'
    ) {
      runScenario(dispatch, scenario)
      setSelectedScenario(scenario === 'reset' ? null : scenario)
    }

    const screen = params.get('screen')
    if (isAppScreen(screen)) {
      dispatch({ type: 'navigate', screen })
    }

    const contributionParam = params.get('contribution')
    if (contributionParam !== null && contributionParam !== '') {
      const amount = Number(contributionParam)
      if (Number.isFinite(amount)) {
        dispatch({ type: 'setContribution', amount })
      }
    }

    if (params.get('urgent') === '1') {
      dispatch({ type: 'setUrgent', active: true })
    }

    if (params.get('transfer') === '1') {
      dispatch({ type: 'confirmTransfer' })
    }

    const view = params.get('view')
    if (view === 'owner' || view === 'friend') {
      dispatch({ type: 'setPerspective', view })
    }

    const bonus = params.get('bonus')
    if (bonus === 'discount' || bonus === 'cash') {
      dispatch({ type: 'chooseBonus', bonus })
    }

    const promo = params.get('promo')
    if (promo && PROMO_CODES.has(promo)) {
      dispatch({ type: 'previewPromo', category: promo as 'A1' | 'A2' | 'A3' | 'A5' })
    }
  }, [])

  const screenMeta = SCREEN_META_MAP[state.screen]
  const activeScenarioId = selectedScenario ?? detectActiveScenario(state)
  const activeScenario = QUICK_SCENARIOS.find((s) => s.id === activeScenarioId) ?? null

  function handleScenario(id: ScenarioId) {
    runScenario(dispatch, id)
    setSelectedScenario(id === 'reset' ? null : id)
    setMobileScenariosOpen(false)
  }

  function handleReset() {
    dispatch({ type: 'reset' })
    setSelectedScenario(null)
  }

  function renderScreen() {
    switch (state.screen) {
      case 'wallet':
        return <WalletScreen state={state} dispatch={dispatch} />
      case 'goals':
        return <GoalsScreen state={state} dispatch={dispatch} />
      case 'bonuses':
        return <BonusesScreen state={state} dispatch={dispatch} />
      case 'journal':
        return <JournalScreen state={state} dispatch={dispatch} />
      case 'profile':
        return <ProfileScreen state={state} dispatch={dispatch} />
    }
  }

  if (captureMode) {
    return (
      <section aria-label="Скриншот-режим прототипа MyCap" className="fixed inset-0 z-50 overflow-y-auto bg-paper px-4 py-8">
        <div className="mx-auto flex max-w-fit flex-col items-center">
          <PhoneFrame
            activeScreen={state.screen}
            journalCount={state.journal.length}
            onSelectScreen={(screen) => {
              dispatch({ type: 'navigate', screen })
              setSelectedScenario(null)
            }}
            onReset={handleReset}
            captureMode
          >
            {renderScreen()}
          </PhoneFrame>
        </div>
      </section>
    )
  }

  return (
    <section aria-label="Интерактивный прототип приложения MyCap" className="bg-paper lg:py-10">
      {/* Мобильная раскрывающаяся плашка сценариев (< lg) */}
      <div className="border-b border-line bg-paper px-3.5 py-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-expanded={mobileScenariosOpen}
            aria-controls="mobile-scenarios-drawer"
            onClick={() => setMobileScenariosOpen((v) => !v)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-3.5 text-[0.8125rem] font-semibold text-ink ring-1 ring-line"
          >
            <Sparkles aria-hidden="true" size={14} strokeWidth={1.85} className="text-accent" />
            <span>Сценарии</span>
            {mobileScenariosOpen ? (
              <ChevronUp aria-hidden="true" size={15} strokeWidth={1.85} />
            ) : (
              <ChevronDown aria-hidden="true" size={15} strokeWidth={1.85} />
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-paper-deep px-3.5 text-[0.8125rem] font-semibold text-ink-2 hover:text-ink"
          >
            <RotateCcw aria-hidden="true" size={14} strokeWidth={1.85} />
            <span>Сбросить</span>
          </button>
        </div>

        <div id="mobile-scenarios-drawer" hidden={!mobileScenariosOpen} className="mt-3 space-y-2 pb-1">
          <p className="text-[0.75rem] leading-snug text-ink-2">{screenMeta.watchFor}</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SCENARIOS.map((sc) => {
              const active = activeScenarioId === sc.id
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleScenario(sc.id)}
                  className={cn(
                    'min-h-10 rounded-full px-3 text-[0.75rem] font-semibold transition-colors',
                    active
                      ? 'bg-accent text-white'
                      : 'bg-surface text-ink ring-1 ring-line',
                  )}
                >
                  {sc.title}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Основная сетка: на мобилке полноэкранно, на десктопе — смартфон + колонка сценариев */}
      <div className="lg:mx-auto lg:w-full lg:max-w-[80rem] lg:px-[clamp(1.25rem,4vw,3rem)]">
        <div className="lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:justify-center lg:gap-12 xl:gap-16">
          {/* Левая колонка — смартфон + подпись под рамкой */}
          <div className="min-w-0 lg:flex lg:flex-col lg:items-center">
            <PhoneFrame
              activeScreen={state.screen}
              journalCount={state.journal.length}
              onSelectScreen={(screen) => {
                dispatch({ type: 'navigate', screen })
                setSelectedScenario(null)
              }}
              onReset={handleReset}
            >
              {renderScreen()}
            </PhoneFrame>

            <div className="mt-4 hidden items-center justify-center gap-2 lg:flex">
              <SourceTag status="Учебный пример" source="Прототип. Данные учебные" />
            </div>
          </div>

          {/* Правая колонка — описание активного экрана и быстрые сценарии (только desktop lg+) */}
          <aside
            aria-label="Описание экрана и быстрые сценарии"
            className="hidden max-w-[30rem] pt-2 lg:block"
          >
            <p className="eyebrow text-accent">Интерактивное демо · 5 экранов</p>
            <h2 className="type-h2 mt-3 text-ink">{screenMeta.title}</h2>
            <p className="type-body mt-4 text-ink-2">{screenMeta.subtitle}</p>

            {/* Заметка «Что смотреть на экране» */}
            <div className="mt-6 rounded-[1.25rem] bg-surface-soft p-5 ring-1 ring-line">
              <p className="eyebrow text-[0.6875rem] text-ink-3">Что смотреть на экране</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink">
                {activeScenario ? activeScenario.watchNote : screenMeta.watchFor}
              </p>
            </div>

            {/* Список быстрых сценариев */}
            <div className="mt-8">
              <div className="flex items-center justify-between gap-4">
                <p className="eyebrow text-ink-3">Сценарии проверки</p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-paper-deep px-3.5 text-[0.8125rem] font-semibold text-ink-2 transition-colors hover:bg-line hover:text-ink"
                >
                  <RotateCcw aria-hidden="true" size={14} strokeWidth={1.85} />
                  Сбросить демо
                </button>
              </div>

              <div className="mt-3 divide-y divide-line border-y border-line">
                {QUICK_SCENARIOS.map((sc) => {
                  const active = activeScenarioId === sc.id
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleScenario(sc.id)}
                      className={cn(
                        'group flex w-full items-start justify-between gap-4 py-3.5 text-left transition-colors',
                        active ? 'text-accent' : 'text-ink hover:text-accent',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-[0.9375rem] font-semibold">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'size-2 shrink-0 rounded-full transition-colors',
                              active ? 'bg-accent' : 'bg-line-strong group-hover:bg-accent/50',
                            )}
                          />
                          <span>{sc.title}</span>
                        </p>
                        <p className="mt-1 pl-4 text-[0.8125rem] leading-snug text-ink-2">
                          {sc.caption}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-semibold',
                          active ? 'bg-accent-soft text-accent' : 'bg-paper-deep text-ink-3',
                        )}
                      >
                        {SCREEN_META_MAP[sc.screen].tabLabel}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Переходы к связанным разделам */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/presentation" variant="primary" icon={<Presentation size={16} strokeWidth={1.85} />}>
                Открыть презентацию
              </ButtonLink>
              <ButtonLink href="/simulator" variant="secondary">
                Командный квест
              </ButtonLink>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
