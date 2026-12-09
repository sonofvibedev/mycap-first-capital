'use client'

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { Briefcase, ChevronDown, ChevronUp, Presentation, RotateCcw, Sparkles, User, UserPlus } from 'lucide-react'
import { appDemoReducer, initialAppDemoState, type AppScreen } from '@/data/app-demo'
import type { AccountView, Preset } from '@/lib/domain/account'
import { accountRequest, startDemo } from '@/lib/supabase/app-client'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { BonusesScreen } from './BonusesScreen'
import { GoalsScreen } from './GoalsScreen'
import { JournalScreen } from './JournalScreen'
import {
  LiveBonusesScreen,
  LiveGoalsScreen,
  LiveJournalScreen,
  LiveProfileScreen,
  LiveWalletScreen,
  type LiveAction,
} from './LiveMiniAppScreens'
import { PhoneFrame } from './PhoneFrame'
import { ProfileScreen } from './ProfileScreen'
import { WalletScreen } from './WalletScreen'
import { SCREEN_META_MAP, isAppScreen } from './scenarios'

const PRESETS: readonly { id: Preset; label: string; hint: string; icon: typeof User }[] = [
  { id: 'student', label: 'Студент', hint: 'Базовый учебный счёт и банковская карта MyCap Card', icon: User },
  { id: 'employee', label: 'У работодателя', hint: 'ООО «ТехноСтарт» · MyCap Salary (ЗП 0% + бонусы)', icon: Briefcase },
  { id: 'custom', label: 'Свой профиль', hint: 'Чистый профиль: ФИО, ник, фото и разрешения', icon: UserPlus },
]

export function AppDemoWorkbench() {
  const [fallbackState, dispatch] = useReducer(appDemoReducer, initialAppDemoState)
  const [screen, setScreen] = useState<AppScreen>('wallet')
  const [captureMode, setCaptureMode] = useState(false)
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)

  const [account, setAccount] = useState<AccountView | null>(null)
  const [activePreset, setActivePreset] = useState<Preset>('student')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pendingKeyRef = useRef<string | null>(null)

  const initPreset = useCallback(async (preset: Preset) => {
    setBusy(true)
    setError(null)
    try {
      const view = await startDemo(preset)
      setAccount(view)
      setActivePreset(preset)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось создать учебную сессию')
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('capture') === '1' || params.get('capture') === 'true') {
      setCaptureMode(true)
    }
    const scr = params.get('screen')
    if (isAppScreen(scr)) {
      setScreen(scr)
      dispatch({ type: 'navigate', screen: scr })
    }

    let cancelled = false
    ;(async () => {
      setBusy(true)
      try {
        const view = await accountRequest('me', 'GET')
        if (!cancelled) {
          setAccount(view)
          setActivePreset(view.profile.employmentStatus === 'employed' ? 'employee' : 'student')
        }
      } catch {
        try {
          const view = await startDemo('student')
          if (!cancelled) {
            setAccount(view)
            setActivePreset('student')
          }
        } catch (e) {
          if (!cancelled) {
            setError(e instanceof Error ? e.message : 'Бэкенд недоступен, используется локальный предпросмотр')
          }
        }
      } finally {
        if (!cancelled) setBusy(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const runLiveAction: LiveAction = useCallback(async (path, method, input, needsIdempotency) => {
    setBusy(true)
    setError(null)
    const key = needsIdempotency ? (pendingKeyRef.current ?? crypto.randomUUID()) : undefined
    if (key) pendingKeyRef.current = key
    try {
      const next = await accountRequest(path, method, input, key)
      pendingKeyRef.current = null
      setAccount(next)
    } catch (e) {
      pendingKeyRef.current = null
      setError(e instanceof Error ? e.message : 'Операция не выполнена')
    } finally {
      setBusy(false)
    }
  }, [])

  const handleReset = () => {
    void initPreset(activePreset)
  }

  const screenMeta = SCREEN_META_MAP[screen]

  function renderScreen() {
    if (captureMode || !account) {
      switch (screen) {
        case 'wallet':
          return <WalletScreen state={fallbackState} dispatch={dispatch} />
        case 'goals':
          return <GoalsScreen state={fallbackState} dispatch={dispatch} />
        case 'bonuses':
          return <BonusesScreen state={fallbackState} dispatch={dispatch} />
        case 'journal':
          return <JournalScreen state={fallbackState} dispatch={dispatch} />
        case 'profile':
          return <ProfileScreen state={fallbackState} dispatch={dispatch} />
      }
    }

    switch (screen) {
      case 'wallet':
        return <LiveWalletScreen account={account} busy={busy} onAction={runLiveAction} />
      case 'goals':
        return <LiveGoalsScreen account={account} busy={busy} onAction={runLiveAction} />
      case 'bonuses':
        return <LiveBonusesScreen account={account} />
      case 'journal':
        return <LiveJournalScreen account={account} />
      case 'profile':
        return <LiveProfileScreen account={account} busy={busy} onAction={runLiveAction} />
    }
  }

  if (captureMode) {
    return (
      <section aria-label="Скриншот-режим прототипа MyCap" className="fixed inset-0 z-50 overflow-y-auto bg-paper px-4 py-8">
        <div className="mx-auto flex max-w-fit flex-col items-center">
          <PhoneFrame
            activeScreen={screen}
            journalCount={account?.transactions.length ?? fallbackState.journal.length}
            onSelectScreen={setScreen}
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
      {/* Мобильная плашка переключения пресетов (< lg) */}
      <div className="border-b border-line bg-paper px-3.5 py-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-expanded={mobilePanelOpen}
            aria-controls="mobile-presets-drawer"
            onClick={() => setMobilePanelOpen((v) => !v)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-3.5 text-[0.8125rem] font-semibold text-ink ring-1 ring-line"
          >
            <Sparkles aria-hidden="true" size={14} strokeWidth={1.85} className="text-accent" />
            <span>Роль входа</span>
            {mobilePanelOpen ? (
              <ChevronUp aria-hidden="true" size={15} strokeWidth={1.85} />
            ) : (
              <ChevronDown aria-hidden="true" size={15} strokeWidth={1.85} />
            )}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-paper-deep px-3.5 text-[0.8125rem] font-semibold text-ink-2 hover:text-ink disabled:opacity-50"
          >
            <RotateCcw aria-hidden="true" size={14} strokeWidth={1.85} />
            <span>Сбросить</span>
          </button>
        </div>

        <div id="mobile-presets-drawer" hidden={!mobilePanelOpen} className="mt-3 space-y-2 pb-1">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => {
              const active = activePreset === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void initPreset(p.id)
                    setMobilePanelOpen(false)
                  }}
                  className={cn(
                    'min-h-10 rounded-full px-3.5 text-[0.75rem] font-semibold transition-colors',
                    active ? 'bg-accent text-obsidian' : 'bg-surface text-ink ring-1 ring-line',
                  )}
                >
                  {p.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Основная сетка */}
      <div className="lg:mx-auto lg:w-full lg:max-w-[80rem] lg:px-[clamp(1.25rem,4vw,3rem)]">
        <div className="lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:justify-center lg:gap-12 xl:gap-16">
          {/* Смартфон */}
          <div className="min-w-0 lg:flex lg:flex-col lg:items-center">
            {error ? (
              <div
                role="alert"
                className="mx-3.5 mb-3 max-w-[390px] rounded-2xl bg-deficit-soft px-4 py-2.5 text-[0.8125rem] font-semibold text-deficit-ink ring-1 ring-deficit/25 lg:mx-0"
              >
                {error}
              </div>
            ) : null}

            <PhoneFrame
              activeScreen={screen}
              journalCount={account?.transactions.length ?? fallbackState.journal.length}
              onSelectScreen={setScreen}
              onReset={handleReset}
            >
              {renderScreen()}
            </PhoneFrame>

            <div className="mt-4 hidden items-center justify-center gap-2 lg:flex">
              <SourceTag status="Учебный пример" source={account ? 'Живой API /api/app/*' : 'Локальный режим'} />
            </div>
          </div>

          {/* Правая колонка (desktop lg+) */}
          <aside aria-label="Управление учебной сессией и описание" className="hidden max-w-[30rem] pt-2 lg:block">
            <p className="eyebrow text-accent">Мини-приложение · Бэкенд + UI</p>
            <h2 className="type-h2 mt-3 text-ink">{screenMeta.title}</h2>
            <p className="type-body mt-4 text-ink-2">{screenMeta.subtitle}</p>

            {/* Быстрый демо-вход в 1 клик */}
            <div className="mt-7 rounded-[1.5rem] bg-surface p-5 shadow-soft ring-1 ring-line">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-ink-3">Быстрый вход (пресеты)</p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleReset}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-paper-deep px-3 text-[0.75rem] font-semibold text-ink-2 hover:text-ink disabled:opacity-50"
                >
                  <RotateCcw aria-hidden="true" size={13} />
                  Новая сессия
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {PRESETS.map((p) => {
                  const Icon = p.icon
                  const active = activePreset === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={busy}
                      aria-pressed={active}
                      onClick={() => void initPreset(p.id)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors ring-1',
                        active
                          ? 'bg-accent-soft/75 text-ink ring-accent/35'
                          : 'bg-paper text-ink-2 ring-line hover:bg-paper-deep',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                          active ? 'bg-accent text-obsidian' : 'bg-surface text-ink-3 ring-1 ring-line',
                        )}
                      >
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[0.875rem] font-bold text-ink">{p.label}</span>
                        <span className="block text-[0.75rem] text-ink-2">{p.hint}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 rounded-[1.25rem] bg-surface-soft p-5 ring-1 ring-line">
              <p className="eyebrow text-[0.6875rem] text-ink-3">Что можно проверить прямо сейчас</p>
              <ul className="mt-2.5 space-y-1.5 text-[0.875rem] leading-relaxed text-ink-2">
                <li>1. Дайте согласие на счёт в банке → мгновенно выпустится виртуальная MyCap Card (пластик 0 BYN).</li>
                <li>2. Включите автонакопление (% или округление) и проведите покупку у партнёра.</li>
                <li>3. В «Профиле» загрузите фото, настройте разрешения и активируйте работодателя-участника (MyCap Salary · ЗП 0%).</li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/presentation" variant="primary" icon={<Presentation size={16} strokeWidth={1.85} />}>
                Открыть презентацию
              </ButtonLink>
              <ButtonLink href="/simulator" variant="secondary">
                Сетевой квест (2–4 друга)
              </ButtonLink>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default AppDemoWorkbench
