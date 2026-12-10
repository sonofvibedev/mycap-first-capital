'use client'

import { useState } from 'react'
import { AlertOctagon, Building2, FileCheck2, Handshake, ShieldCheck } from 'lucide-react'
import { PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { SERVICE_BLUEPRINT } from '@/data/marketing'
import { BLUEPRINT_FAIL_POINTS } from '@/data/marketing-academic'
import type { BlueprintStep } from '@/data/types'
import { cn } from '@/components/ui/cn'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'

const OWNER_STYLE: Record<
  BlueprintStep['supportOwner'],
  { badge: string; icon: typeof ShieldCheck }
> = {
  MyCap: {
    badge: 'bg-accent/10 text-accent ring-1 ring-accent/20',
    icon: ShieldCheck,
  },
  'Банк-партнёр': {
    badge: 'bg-ink text-white',
    icon: Building2,
  },
  Совместно: {
    badge: 'bg-reserve/70 text-obsidian ring-1 ring-white/15',
    icon: Handshake,
  },
}

/**
 * 5-шаговый Service Blueprint: Учащийся ↔ MyCap ↔ Банк-партнёр
 * с зонами ответственности поддержки и материальным свидетельством.
 */
export function ServiceBlueprintSection() {
  const [selectedStep, setSelectedStep] = useState<number>(3)
  const current = SERVICE_BLUEPRINT.find((s) => s.step === selectedStep) ?? SERVICE_BLUEPRINT[0]

  return (
    <section id="blueprint" aria-labelledby="blueprint-title" className="shell section-y">
      <SectionHeader
        id="blueprint-title"
        index="02"
        chapter="Service Blueprint"
        title="Пять шагов услуги: кто за что отвечает"
        lead="На каждом шаге разделены действия учащегося, интерфейс MyCap и контур банка-партнёра. Нажмите на шаг, чтобы раскрыть детали ответственности и свидетельств."
        status="Гипотеза"
        source="архитектура процесса · разграничение с банком"
      />

      {/* Интерактивная полоса 5 шагов */}
      <Reveal className="mt-12">
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[54rem] grid-cols-5 gap-3">
            {SERVICE_BLUEPRINT.map((step) => {
              const active = step.step === selectedStep
              const owner = OWNER_STYLE[step.supportOwner]
              const OwnerIcon = owner.icon
              return (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => setSelectedStep(step.step)}
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col justify-between rounded-[1.5rem] p-5 text-left transition-all duration-200',
                    active
                      ? 'bg-ink text-white shadow-float'
                      : 'bg-surface text-ink ring-1 ring-line hover:bg-paper-deep/65',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn('num text-xs font-bold', active ? 'text-reserve' : 'text-accent')}>
                        Шаг 0{step.step}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold',
                          active ? 'bg-white/15 text-white' : owner.badge,
                        )}
                      >
                        <OwnerIcon size={11} strokeWidth={1.8} />
                        {step.supportOwner}
                      </span>
                    </div>
                    <h3 className={cn('mt-3 text-[0.9375rem] font-semibold leading-snug', active ? 'text-white' : 'text-ink')}>
                      {step.title}
                    </h3>
                  </div>

                  {/* Дорожки процесса */}
                  <div
                    className={cn(
                      'mt-5 space-y-2.5 border-t pt-4 text-[0.8125rem] leading-snug',
                      active ? 'border-white/15 text-white/80' : 'border-line text-ink-2',
                    )}
                  >
                    <div>
                      <span className={cn('block text-[0.6875rem] uppercase tracking-[0.08em]', active ? 'text-white/55' : 'text-ink-3')}>
                        Учащийся
                      </span>
                      <span className="line-clamp-2">{step.studentAction}</span>
                    </div>
                    <div>
                      <span className={cn('block text-[0.6875rem] uppercase tracking-[0.08em]', active ? 'text-reserve' : 'text-accent')}>
                        MyCap
                      </span>
                      <span className="line-clamp-2">{step.mycapAction}</span>
                    </div>
                    <div>
                      <span className={cn('block text-[0.6875rem] uppercase tracking-[0.08em]', active ? 'text-white/55' : 'text-ink-3')}>
                        Банк
                      </span>
                      <span className="line-clamp-2">{step.bankAction}</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Развёрнутая карточка выбранного шага + крупное фото 10.jpg */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 rounded-[2rem] bg-surface p-6 shadow-soft ring-1 ring-line sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-baseline gap-3">
                <span className="num text-sm font-bold text-accent">Шаг 0{current.step}</span>
                <h3 className="type-h3">{current.title}</h3>
              </div>
              <SourceTag status="Гипотеза" source={`Поддержка: ${current.supportOwner}`} />
            </div>

            <dl className="mt-6 space-y-5">
              <div className="grid gap-1 sm:grid-cols-12 sm:gap-4">
                <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-ink-3 sm:col-span-3">
                  Учащийся
                </dt>
                <dd className="text-[0.9375rem] leading-relaxed text-ink sm:col-span-9">{current.studentAction}</dd>
              </div>
              <div className="grid gap-1 border-t border-line pt-4 sm:grid-cols-12 sm:gap-4">
                <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-accent sm:col-span-3">
                  MyCap
                </dt>
                <dd className="text-[0.9375rem] leading-relaxed text-ink sm:col-span-9">{current.mycapAction}</dd>
              </div>
              <div className="grid gap-1 border-t border-line pt-4 sm:grid-cols-12 sm:gap-4">
                <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-ink-3 sm:col-span-3">
                  Банк-партнёр
                </dt>
                <dd className="text-[0.9375rem] leading-relaxed text-ink-2 sm:col-span-9">{current.bankAction}</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-start gap-3 rounded-[1.25rem] bg-paper p-4 ring-1 ring-line">
              <FileCheck2 size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-growth-ink" />
              <div className="text-[0.9375rem]">
                <span className="font-semibold text-ink">Материальное свидетельство: </span>
                <span className="text-ink-2">{current.materialEvidence}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PhotoFrame
              src={PHOTOS['10']}
              alt={PHOTO_ALTS['10']}
              ratio="4/3"
              position="50% 35%"
              meta="Сцена 10 · Точка входа"
              caption="Путь начинается со знакомого студенческого чата или приложения банка — и продолжается прозрачным расчётом до открытия счёта."
            />
          </div>
        </div>

        {/* Классическая 5-уровневая сетка Service Blueprint с 3 линиями и точками сбоя F1–F3 */}
        <div className="mt-10 rounded-[1.75rem] bg-surface p-6 ring-1 ring-line sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-accent">Линии видимости и критические точки сбоя (Fail Points)</p>
              <h3 className="mt-1 text-[1.125rem] font-bold text-ink">
                Архитектура слоёв процесса и 3 точки сбоя F1–F3
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-deficit-soft px-3 py-1 text-[0.75rem] font-bold text-deficit-ink">
              <AlertOctagon size={13} strokeWidth={2} aria-hidden="true" />F — точка возможного сбоя
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { line: 'Линия взаимодействия', desc: 'Отделяет действия учащегося (расчёт, выбор цели, подтверждение) от видимого интерфейса и поддержки.' },
              { line: 'Линия видимости', desc: 'Отделяет экраны приложения и оператора MyCap от фоновой логики расчёта, журнала ID и АБС банка.' },
              { line: 'Линия внутреннего взаимодействия', desc: 'Отделяет фоновую обработку MyCap/Банка от поддерживающих систем (KYC 18+, Supabase, эквайринг).' },
            ].map((item) => (
              <div key={item.line} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
                <p className="text-[0.8125rem] font-bold text-accent">{item.line}</p>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-2">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {BLUEPRINT_FAIL_POINTS.map((fp) => (
              <div key={fp.code} className="rounded-2xl bg-deficit-soft/75 p-4 ring-1 ring-deficit/30">
                <div className="flex items-center justify-between gap-2">
                  <span className="num inline-flex items-center rounded-full bg-deficit px-2.5 py-0.5 text-[0.75rem] font-bold text-obsidian">
                    {fp.code} · Шаг 0{fp.step}
                  </span>
                </div>
                <p className="mt-2 text-[0.9375rem] font-bold text-ink">{fp.title}</p>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-2">{fp.mitigation}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default ServiceBlueprintSection
