'use client'

import { useMemo, useState } from 'react'
import { Eye, EyeOff, Lock, Users } from 'lucide-react'
import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { cn } from '@/components/ui/cn'
import { formatMoney } from '@/components/ui/format'
import { G, W, computeWallet, groupProgress } from './model'

export interface GroupGoalDemoProps {
  contribution: number
  onContribution: (v: number) => void
}

type ViewMode = 'owner' | 'friend'

/**
 * Демонстрация «Групповой цели» (120 BYN):
 * пересчёт общей шкалы в реальном времени и тумблер «Что вижу я / Что видит друг».
 */
export function GroupGoalDemo({ contribution, onContribution }: GroupGoalDemoProps) {
  const [view, setView] = useState<ViewMode>('owner')
  const wallet = useMemo(() => computeWallet(contribution), [contribution])
  const progress = useMemo(() => groupProgress(contribution), [contribution])

  const myPct = (progress.mine / progress.target) * 100
  const friendPct = (progress.friend / progress.target) * 100

  return (
    <section aria-labelledby="group-goal-title" className="bg-ink text-white">
      <div className="shell section-y">
        <SectionHeader
          id="group-goal-title"
          index="03"
          chapter="Групповая цель"
          title="Копим вместе — деньги остаются на личных счетах"
          lead={
            <>
              {G.surveyEvidence} В демонстрации каждый откладывает на «{G.title}», а приложение складывает
              только общий прогресс без доступа к чужому личному счёту.
            </>
          }
          tone="dark"
          status="Опрос"
          source="n = 48 · минские учащиеся"
        />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* ---------- Интерактивный экран цели и приватности ---------- */}
          <div className="min-w-0 rounded-[2rem] bg-white/[0.05] p-5 ring-1 ring-white/12 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-6">
              <div>
                <p className="eyebrow text-white/60">Общая цель</p>
                <h3 className="type-h3 mt-1.5 text-white">{G.title}</h3>
              </div>
              <div className="text-left sm:text-right">
                <p className="num text-[2.25rem] font-bold leading-none tracking-[-0.03em] text-white" aria-live="polite">
                  {progress.total}
                  <span className="ml-1.5 text-[0.5em] font-medium text-white/60">из {formatMoney(progress.target)}</span>
                </p>
                <p className="mt-1.5 text-[0.8125rem] text-white/65">
                  Осталось собрать: <span className="num font-semibold text-reserve">{formatMoney(progress.left)}</span>
                </p>
              </div>
            </div>

            {/* Общая шкала 120 BYN */}
            <div className="mt-7">
              <div
                role="img"
                aria-label={`Собрано ${progress.total} из ${progress.target} BYN: ваш взнос ${progress.mine} BYN, взнос друга ${progress.friend} BYN`}
                className="flex h-12 overflow-hidden rounded-[0.875rem] bg-white/10 p-1 ring-1 ring-white/15"
              >
                {myPct > 0 ? (
                  <div
                    className="flex items-center overflow-hidden rounded-l-[0.625rem] bg-accent px-3 text-[0.8125rem] font-semibold text-obsidian transition-[width] duration-500 ease-out-soft"
                    style={{ width: `${myPct}%` }}
                  >
                    <span className="truncate">
                      Вы · <span className="num">{progress.mine}</span>
                    </span>
                  </div>
                ) : null}
                <div
                  className={cn(
                    'flex items-center overflow-hidden bg-growth px-3 text-[0.8125rem] font-semibold text-obsidian transition-[width] duration-500 ease-out-soft',
                    myPct > 0 ? 'ml-[3px] rounded-r-[0.625rem]' : 'rounded-[0.625rem]',
                  )}
                  style={{ width: `${friendPct}%` }}
                >
                  <span className="truncate">
                    Друг · <span className="num">{progress.friend}</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[0.8125rem] text-white/70">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-accent" />
                    Ваш взнос: <strong className="num text-white">{formatMoney(progress.mine)}</strong>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-growth" />
                    Доля друга: <strong className="num text-white">{formatMoney(progress.friend)}</strong>
                  </span>
                </div>
                <SourceTag status="Учебный пример" source="сцена 07" tone="dark" />
              </div>

              {/* Быстрое переключение своего взноса прямо здесь (синхронно с симулятором выше) */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[0.8125rem] text-white/60">Проверить свой шаг:</span>
                {[W.defaultContribution, W.safeContribution, 0].map((val) => {
                  const active = wallet.contribution === val
                  return (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onContribution(val)}
                      className={cn(
                        'min-h-10 rounded-full px-3.5 text-[0.8125rem] font-semibold transition-colors duration-300 ease-out-soft',
                        active ? 'bg-reserve text-obsidian' : 'bg-white/10 text-white/85 hover:bg-white/15',
                      )}
                    >
                      <span className="num">{val} BYN</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Тумблер «Что вижу я / Что видит друг» */}
            <div className="mt-9 border-t border-white/12 pt-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[0.9375rem] font-semibold text-white">Граница приватности экрана</p>
                <div
                  role="tablist"
                  aria-label="Переключение перспективы экрана"
                  className="inline-flex rounded-full bg-white/10 p-1 ring-1 ring-white/15"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-owner"
                    aria-selected={view === 'owner'}
                    aria-controls="panel-privacy"
                    onClick={() => setView('owner')}
                    className={cn(
                      'inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.875rem] font-semibold transition-colors duration-300 ease-out-soft',
                      view === 'owner' ? 'bg-accent text-obsidian font-bold' : 'text-white/75 hover:text-white',
                    )}
                  >
                    <Eye size={15} strokeWidth={1.85} aria-hidden="true" />
                    Что вижу я
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-friend"
                    aria-selected={view === 'friend'}
                    aria-controls="panel-privacy"
                    onClick={() => setView('friend')}
                    className={cn(
                      'inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.875rem] font-semibold transition-colors duration-300 ease-out-soft',
                      view === 'friend' ? 'bg-reserve text-obsidian' : 'text-white/75 hover:text-white',
                    )}
                  >
                    <Users size={15} strokeWidth={1.85} aria-hidden="true" />
                    Что видит друг
                  </button>
                </div>
              </div>

              <div
                id="panel-privacy"
                role="tabpanel"
                aria-labelledby={view === 'owner' ? 'tab-owner' : 'tab-friend'}
                className="mt-6 rounded-[1.5rem] bg-surface p-5 text-ink shadow-float sm:p-6"
              >
                {view === 'owner' ? (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                      <span className="eyebrow text-accent">Личный экран владельца счёта</span>
                      <span className="text-[0.8125rem] font-medium text-ink-3">Видите только вы</span>
                    </div>
                    <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-[1rem] bg-paper p-4">
                        <dt className="text-[0.8125rem] text-ink-3">Обязательные</dt>
                        <dd className="num mt-1 text-[1.375rem] font-bold">{formatMoney(W.mandatoryTotal)}</dd>
                      </div>
                      <div className="rounded-[1rem] bg-paper p-4">
                        <dt className="text-[0.8125rem] text-ink-3">Личный резерв</dt>
                        <dd className="num mt-1 text-[1.375rem] font-bold">
                          <span className="bg-[linear-gradient(transparent_62%,var(--color-reserve)_62%)] px-0.5">
                            {formatMoney(wallet.reserve)}
                          </span>
                        </dd>
                      </div>
                      <div className="rounded-[1rem] bg-paper p-4">
                        <dt className="text-[0.8125rem] text-ink-3">Причина изменения</dt>
                        <dd className="mt-1 text-[0.875rem] font-semibold text-ink">
                          {wallet.contribution < W.defaultContribution
                            ? 'Снижен взнос ради резерва на срочную трату'
                            : 'Базовый взнос без снижения резерва'}
                        </dd>
                      </div>
                    </dl>
                    <ul className="mt-5 space-y-2 border-t border-line pt-4 text-[0.875rem] text-ink-2">
                      {G.visibleToOwner.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                      <span className="eyebrow text-growth-ink">Экран участника группы</span>
                      <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-ink-3">
                        <Lock size={14} strokeWidth={1.85} aria-hidden="true" />
                        Без доступа к личному счёту
                      </span>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-[1rem] bg-paper p-4">
                        <p className="text-[0.8125rem] text-ink-3">Общий прогресс цели «{G.title}»</p>
                        <p className="num mt-1 text-[1.5rem] font-bold text-ink">
                          {progress.total} из {formatMoney(progress.target)}
                        </p>
                      </div>
                      <div className="rounded-[1rem] bg-paper p-4">
                        <p className="text-[0.8125rem] text-ink-3">Личный остаток и причина траты</p>
                        <p className="mt-1 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-ink-2">
                          <EyeOff size={16} strokeWidth={1.85} aria-hidden="true" />
                          Скрыто настройками приватности
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-5 border-t border-line pt-4 sm:grid-cols-2">
                      <div>
                        <p className="eyebrow text-[0.6875rem] text-growth-ink">Видно другу</p>
                        <ul className="mt-2.5 space-y-2 text-[0.875rem] text-ink-2">
                          {G.visibleToFriend.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-growth" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="eyebrow text-[0.6875rem] text-ink-3">Скрыто от друга</p>
                        <ul className="mt-2.5 space-y-2 text-[0.875rem] text-ink-3">
                          {G.hiddenFromFriend.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Lock size={13} strokeWidth={1.85} aria-hidden="true" className="mt-1 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ---------- Фото-сцена 07 и архитектура счетов ---------- */}
          <div className="min-w-0 lg:col-span-5">
            <PhotoFrame
              src={PHOTOS['07']}
              alt={PHOTO_ALTS['07']}
              ratio="4/3"
              position="50% 35%"
              tone="dark"
              meta="Сцена 07"
              caption="Двое друзей планируют маршрут поездки: каждый видит общую цель и сумму прогресса, не открывая личный остаток."
            />
            <div className="mt-8 border-t border-white/15 pt-6">
              <p className="eyebrow text-reserve">Принцип хранения</p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/80">{G.custodyNote}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default GroupGoalDemo
