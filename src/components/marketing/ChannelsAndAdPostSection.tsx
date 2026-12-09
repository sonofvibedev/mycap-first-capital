'use client'

import { useState } from 'react'
import { ExternalLink, MessageSquare, Sparkles } from 'lucide-react'
import { assetPath, PHOTOS, PHOTO_ALTS } from '@/data/assets'
import { CHANNELS_Q27, STUDENT_CHAT_POST } from '@/data/marketing'
import type { ChannelMetric } from '@/data/types'
import { cn } from '@/components/ui/cn'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { PhotoFrame } from '@/components/ui/PhotoFrame'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatPercent } from '@/components/ui/format'

const PRIORITY_STYLE: Record<ChannelMetric['priority'], string> = {
  Основной: 'bg-accent text-obsidian',
  Тест: 'bg-paper-deep text-ink ring-1 ring-line-strong',
  Органический: 'bg-reserve text-obsidian',
}

/**
 * Рейтинг каналов продвижения Q27 + интерактивное превью рекламного поста для студчата.
 */
export function ChannelsAndAdPostSection() {
  const [simulateSpend, setSimulateSpend] = useState(false)
  const maxMentions = CHANNELS_Q27[0]?.mentions ?? 26

  return (
    <section id="channels" aria-labelledby="channels-title" className="shell section-y-tight">
      <SectionHeader
        id="channels-title"
        index="03"
        chapter="Каналы и объявление"
        title="Где учащиеся заметят MyCap и на что кликнут"
        lead="В вопросе Q27 респонденты (N = 48) выбирали до двух каналов. Лидирует приложение банка (26), далее идут вузовские чаты и соцсети (по 14)."
        status="Опрос"
        source="Q27, N = 48 (до 2 вариантов)"
      />

      <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:items-start">
        {/* Левая колонка: горизонтальные полосы каналов (7 колонок) */}
        <Reveal className="min-w-0 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
            <h3 className="type-h3">Каналы контакта по опросу Q27</h3>
            <SourceTag status="Опрос" source="48 респондентов" />
          </div>

          <ul className="mt-6 divide-y divide-line border-b border-line">
            {CHANNELS_Q27.map((ch) => {
              const barWidth = (ch.mentions / maxMentions) * 100
              return (
                <li key={ch.id} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[1.0625rem] font-semibold text-ink">{ch.label}</span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.06em]',
                          PRIORITY_STYLE[ch.priority],
                        )}
                      >
                        {ch.priority}
                      </span>
                    </div>
                    <p className="num text-[0.9375rem] font-bold text-ink">
                      {ch.mentions}/48{' '}
                      <span className="font-medium text-ink-3">({formatPercent(ch.shareOf48, 1)})</span>
                    </p>
                  </div>

                  {/* Прямая полоса без лишней рамки */}
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper-deep">
                      <div
                        className={cn(
                          'h-full rounded-full transition-[width] duration-500 ease-out-soft',
                          ch.priority === 'Основной' ? 'bg-accent' : ch.priority === 'Органический' ? 'bg-growth' : 'bg-obsidian/80',
                        )}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>

                  <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-2">{ch.note}</p>
                </li>
              )
            })}
          </ul>

          {/* Крупное фото городской среды 12.jpg */}
          <div className="mt-10">
            <PhotoFrame
              src={PHOTOS['12']}
              alt={PHOTO_ALTS['12']}
              ratio="4/3"
              position="50% 45%"
              meta="Сцена 12 · Среда"
              caption="Повседневные точки рядом с корпусом и кофейнями: QR-материалы работают как дополнение к банковскому и студенческому каналам."
            />
          </div>
        </Reveal>

        {/* Правая колонка: интерактивное превью реального поста для студчата (5 колонок) */}
        <Reveal delay={100} className="lg:sticky lg:top-28 lg:col-span-5">
          <div className="rounded-[2rem] bg-surface p-6 shadow-float ring-1 ring-line sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div className="flex items-center gap-2">
                <MessageSquare size={16} strokeWidth={1.75} className="text-accent" />
                <span className="eyebrow text-ink-3">Превью поста для студчата</span>
              </div>
              <SourceTag status={STUDENT_CHAT_POST.status} source="реальное объявление" />
            </div>

            {/* Имитация сообщения в Telegram-канале студсовета: визуальная карточка вместо простыни текста */}
            <div className="mt-5 overflow-hidden rounded-[1.5rem] bg-paper ring-1 ring-line">
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line bg-paper-deep">
                {/* eslint-disable-next-line @next/next/no-img-element -- статический путь через assetPath */}
                <img
                  src={assetPath('/app-screens/chat-preview.jpg')}
                  alt="Превью приложения MyCap: банковская карта MyCap Card, защита резерва и расчёт взноса"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8125rem] font-bold text-accent">{STUDENT_CHAT_POST.brandHeader}</span>
                  <span className="text-[0.75rem] text-ink-3">{STUDENT_CHAT_POST.slogan}</span>
                </div>

                <h4 className="type-h3 mt-2.5">{STUDENT_CHAT_POST.headline}</h4>

                {/* Компактная живая строка расчёта вместо длинного текстового блока */}
                <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-[1rem] bg-surface p-3 text-center ring-1 ring-line">
                  <div>
                    <p className="text-[0.6875rem] font-medium text-ink-3">Бюджет</p>
                    <p className="num mt-0.5 text-[0.9375rem] font-bold text-ink">300 BYN</p>
                  </div>
                  <div className="border-x border-line">
                    <p className="text-[0.6875rem] font-medium text-ink-3">Резерв + база</p>
                    <p className="num mt-0.5 text-[0.9375rem] font-bold text-ink">250 BYN</p>
                  </div>
                  <div>
                    <p className="text-[0.6875rem] font-medium text-ink-3">Доступно</p>
                    <p
                      className={cn(
                        'num mt-0.5 text-[0.9375rem] font-bold',
                        simulateSpend ? 'text-deficit-ink' : 'text-accent',
                      )}
                    >
                      {simulateSpend ? 'до 20 BYN' : 'до 50 BYN'}
                    </p>
                  </div>
                </div>

                {/* Интерактивная проверка формулы прямо в превью */}
                <button
                  type="button"
                  onClick={() => setSimulateSpend((v) => !v)}
                  className={cn(
                    'mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[0.8125rem] font-semibold transition-colors',
                    simulateSpend
                      ? 'bg-reserve text-obsidian'
                      : 'bg-paper-deep text-ink hover:bg-surface-soft hover:text-ink',
                  )}
                >
                  <Sparkles size={15} strokeWidth={1.75} />
                  {simulateSpend ? 'Вернуть исходный расчёт (до 50 BYN)' : 'Проверить: внезапная трата −30 BYN'}
                </button>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <ButtonLink href="/simulator" variant="primary" className="w-full justify-between">
                    {STUDENT_CHAT_POST.ctaText}
                  </ButtonLink>
                </div>

                <p className="mt-3 text-[0.75rem] text-ink-3">{STUDENT_CHAT_POST.disclaimer}</p>
              </div>
            </div>

            {/* Паспорт рекламного объявления */}
            <dl className="mt-6 space-y-2.5 text-[0.8125rem]">
              <div>
                <dt className="font-semibold text-ink">Объект рекламы</dt>
                <dd className="text-ink-2">{STUDENT_CHAT_POST.adSpec.object}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Адресат и мотив</dt>
                <dd className="text-ink-2">
                  {STUDENT_CHAT_POST.adSpec.addressee}. {STUDENT_CHAT_POST.adSpec.motive}.
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[0.8125rem]">
              <a
                href={assetPath(STUDENT_CHAT_POST.materialHref)}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
              >
                Открыть макет announcement.html
                <ExternalLink size={14} strokeWidth={1.75} />
              </a>
              <ButtonLink href="/#wallet" variant="secondary" className="min-h-10 pl-4 text-[0.8125rem]">
                Расчёт на главной
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default ChannelsAndAdPostSection
