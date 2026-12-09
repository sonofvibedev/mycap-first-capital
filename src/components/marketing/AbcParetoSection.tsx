'use client'

import { useState } from 'react'
import { ABC_GROUPS, ABC_PARETO } from '@/data/marketing'
import type { AbcItem } from '@/data/types'
import { cn } from '@/components/ui/cn'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SourceTag } from '@/components/ui/SourceTag'
import { formatPercent } from '@/components/ui/format'

type GroupKey = AbcItem['group']

const GROUP_BADGE: Record<GroupKey, string> = {
  A: 'bg-accent text-obsidian',
  B: 'bg-ink text-white',
  C: 'bg-paper-deep text-ink ring-1 ring-line-strong',
}

/**
 * Интерактивный ABC-анализ категорий бонусов (Q21, 71 упоминание по 9 категориям):
 * комбинированная инлайн-SVG диаграмма Парето (столбцы + кривая накопленного % с отсечкой 80%)
 * и выделение групп A / B / C при наведении или клике.
 */
export function AbcParetoSection() {
  const [activeGroup, setActiveGroup] = useState<GroupKey | null>(null)
  const [hoveredCode, setHoveredCode] = useState<string | null>(null)

  const highlightedCode = hoveredCode
  const selectedItem = ABC_PARETO.find((item) => item.code === highlightedCode) ?? null

  // Геометрия SVG Парето
  const W = 860
  const H = 400
  const padL = 56
  const padR = 64
  const padT = 46
  const padB = 96
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const maxMentions = 26
  const stepX = plotW / ABC_PARETO.length
  const barW = Math.min(54, stepX * 0.62)

  const yBar = (mentions: number) => padT + plotH - (mentions / maxMentions) * plotH
  const yPct = (pct: number) => padT + plotH - (pct / 100) * plotH
  const xCenter = (idx: number) => padL + stepX * idx + stepX / 2

  const linePoints = ABC_PARETO.map((item, idx) => `${xCenter(idx).toFixed(1)},${yPct(item.cumulativePercent).toFixed(1)}`).join(' ')
  const y80 = yPct(80)

  const isHighlighted = (item: AbcItem) => {
    if (hoveredCode) return item.code === hoveredCode
    if (activeGroup) return item.group === activeGroup
    return true
  }

  return (
    <section id="abc" aria-labelledby="pareto-title" className="shell section-y">
      <SectionHeader
        id="pareto-title"
        index="04"
        chapter="ABC-анализ бонусов (Парето)"
        title="Продукты и кафе дают больше половины выбора"
        lead="Из 71 упоминания 9 категорий бонусов (Q21) первые пять позиций группы A формируют 84,5% спроса — на них и фокусируем переговоры с партнёрами."
        status="Опрос"
        source="Q21 · 71 упоминание по 9 категориям"
      />

      <Reveal className="mt-12 rounded-[2rem] bg-surface p-5 shadow-float ring-1 ring-line sm:p-8 lg:p-10">
        {/* Групповые карточки-фильтры A / B / C */}
        <div className="grid gap-4 md:grid-cols-3">
          {ABC_GROUPS.map((grp) => {
            const isSelected = activeGroup === grp.group
            return (
              <button
                key={grp.group}
                type="button"
                onClick={() => {
                  setHoveredCode(null)
                  setActiveGroup((prev) => (prev === grp.group ? null : grp.group))
                }}
                onMouseEnter={() => setActiveGroup(grp.group)}
                onMouseLeave={() => setActiveGroup(null)}
                aria-pressed={isSelected}
                className={cn(
                  'rounded-[1.5rem] p-5 text-left transition-all duration-200 ring-1',
                  isSelected
                    ? 'bg-ink text-white ring-ink'
                    : 'bg-paper text-ink ring-line hover:bg-paper-deep/75',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-xs font-bold',
                      isSelected ? 'bg-reserve text-obsidian' : GROUP_BADGE[grp.group],
                    )}
                  >
                    Группа {grp.group} · {grp.codes}
                  </span>
                  <span className={cn('num text-sm font-bold', isSelected ? 'text-reserve' : 'text-accent')}>
                    {grp.mentions}/{grp.totalMentions} · {formatPercent(grp.sharePercent, 1)}
                  </span>
                </div>
                <h3 className={cn('mt-3 text-[1rem] font-semibold', isSelected ? 'text-white' : 'text-ink')}>
                  {grp.title}
                </h3>
                <p className={cn('mt-2 text-[0.8125rem] leading-relaxed', isSelected ? 'text-white/75' : 'text-ink-2')}>
                  {grp.summary}
                </p>
              </button>
            )
          })}
        </div>

        {/* Живая сводка по наведённой категории */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3 text-[0.875rem]">
          {selectedItem ? (
            <p className="text-ink">
              <span className="num font-bold text-accent">{selectedItem.code}</span> ·{' '}
              <span className="font-semibold">{selectedItem.label}</span> —{' '}
              <span className="num font-bold">{selectedItem.mentions}</span> упоминаний (
              <span className="num">{formatPercent(selectedItem.sharePercent, 1)}</span>, накопленно{' '}
              <span className="num font-semibold">{formatPercent(selectedItem.cumulativePercent, 1)}</span>)
            </p>
          ) : (
            <p className="text-ink-3">
              Наведите или нажмите на столбец диаграммы либо карточку группы выше, чтобы выделить долю категорий.
            </p>
          )}
          <SourceTag status="Опрос" source="71 упоминание (исключены «другое» и «не нужно» по 1)" />
        </div>

        {/* Инлайн-SVG диаграмма Парето */}
        <div className="mt-6 overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Диаграмма Парето желаемых категорий бонусов: группа A (продукты 24, кафе 16, спорт 9, онлайн 6, кино 5) — 84,5%; группа B — 9,9%; группа C — 5,6%"
            className="h-auto w-full min-w-[640px]"
          >
            <defs>
              {/* Штриховка для группы B, чтобы различать не только цветом */}
              <pattern id="pareto-hatch-b" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <rect width="6" height="6" fill="#FFFFFF" fillOpacity="0.08" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.28" />
              </pattern>
            </defs>

            {/* Горизонтальные направляющие процентов (0, 20, 40, 60, 80, 100) */}
            {[0, 20, 40, 60, 80, 100].map((pct) => {
              const y = yPct(pct)
              const is80 = pct === 80
              return (
                <g key={pct}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke={is80 ? '#F87171' : '#FFFFFF'}
                    strokeOpacity={is80 ? 0.75 : 0.08}
                    strokeWidth={is80 ? 1.5 : 1}
                    strokeDasharray={is80 ? '6 5' : undefined}
                  />
                  <text
                    x={W - padR + 8}
                    y={y + 4}
                    fontSize="11"
                    fontWeight={is80 ? 700 : 500}
                    fill={is80 ? '#FECACA' : '#8CA39C'}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {pct}%
                  </text>
                </g>
              )
            })}

            {/* Подпись порога Парето 80% в свободной правой зоне над B7–C9 */}
            <text
              x={W - padR - 8}
              y={y80 + 16}
              textAnchor="end"
              fontSize="11"
              fontWeight={700}
              fill="#FECACA"
            >
              Порог Парето 80% · отсечка группы A (84,5% на A5)
            </text>

            {/* Левая ось упоминаний */}
            {[0, 5, 10, 15, 20, 25].map((m) => (
              <text
                key={m}
                x={padL - 10}
                y={yBar(m) + 4}
                textAnchor="end"
                fontSize="11"
                fill="#8CA39C"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {m}
              </text>
            ))}

            {/* Столбцы категорий */}
            {ABC_PARETO.map((item, idx) => {
              const cx = xCenter(idx)
              const x = cx - barW / 2
              const y = yBar(item.mentions)
              const h = padT + plotH - y
              const active = isHighlighted(item)
              const fill =
                item.group === 'A' ? '#10B981' : item.group === 'B' ? 'url(#pareto-hatch-b)' : '#1B2A26'
              const stroke =
                item.group === 'A' ? '#34D399' : item.group === 'B' ? '#8CA39C' : '#475E57'

              return (
                <g
                  key={item.code}
                  opacity={active ? 1 : 0.25}
                  className="cursor-pointer transition-opacity duration-200"
                  onMouseEnter={() => setHoveredCode(item.code)}
                  onMouseLeave={() => setHoveredCode(null)}
                  onClick={() => setHoveredCode((prev) => (prev === item.code ? null : item.code))}
                >
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={6}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={item.group === 'A' ? 0 : 1.25}
                  />
                  {/* Число упоминаний прямо над столбцом */}
                  <text
                    x={cx}
                    y={y - 7}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight={700}
                    fill="#F4F7F6"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {item.mentions}
                  </text>

                  {/* Код и короткая подпись под осью */}
                  <text
                    x={cx}
                    y={padT + plotH + 20}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={700}
                    fill={item.group === 'A' ? '#34D399' : '#C5D1CD'}
                  >
                    {item.code}
                  </text>
                  <text
                    x={cx}
                    y={padT + plotH + 36}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="#C5D1CD"
                  >
                    {item.label.split(' ')[0]}
                  </text>
                  {item.label.split(' ').length > 1 ? (
                    <text
                      x={cx}
                      y={padT + plotH + 50}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#8CA39C"
                    >
                      {item.label.split(' ').slice(1).join(' ').slice(0, 14)}
                    </text>
                  ) : null}
                </g>
              )
            })}

            {/* Накопленная кривая % */}
            <polyline
              fill="none"
              stroke="#E5B95C"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={linePoints}
            />

            {/* Точки и прямые подписи накопленного % с контрастной подложкой */}
            {ABC_PARETO.map((item, idx) => {
              const cx = xCenter(idx)
              const cy = yPct(item.cumulativePercent)
              const active = isHighlighted(item)
              const placeBelow = idx === 0 || idx === 1 || idx === 3 || idx === 6 || idx === 8
              const labelY = placeBelow ? cy + 19 : cy - 12
              const labelText = `${item.cumulativePercent.toFixed(1).replace('.', ',')}%`
              return (
                <g key={`${item.code}-pt`} opacity={active ? 1 : 0.35}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={hoveredCode === item.code ? 6.5 : 4.5}
                    fill={item.code === 'A5' ? '#F87171' : '#E5B95C'}
                    stroke="#050908"
                    strokeWidth={1.75}
                  />
                  <rect
                    x={cx - 21}
                    y={labelY - 11}
                    width={42}
                    height={15}
                    rx={4}
                    fill="#0B1512"
                    fillOpacity={0.94}
                    stroke="#FFFFFF"
                    strokeOpacity={0.14}
                  />
                  <text
                    x={cx}
                    y={labelY}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight={700}
                    fill="#F4F7F6"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {labelText}
                  </text>
                </g>
              )
            })}

            {/* Заголовок у левой и правой осей */}
            <text x={padL} y={18} fontSize="11" fontWeight={600} fill="#8CA39C">
              Упоминания (из 71)
            </text>
            <text x={W - padR} y={18} textAnchor="end" fontSize="11" fontWeight={600} fill="#8CA39C">
              Накопленная доля, %
            </text>
          </svg>
        </div>

        {/* Подчеркиваем главный вывод: продукты + кафе = 40/71 */}
        <div className="mt-6 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
          <div>
            <p className="eyebrow text-accent">Ядро группы A</p>
            <p className="type-stat-sm num mt-1">40 из 71</p>
            <p className="mt-1 text-[0.875rem] text-ink-2">
              Только «Продукты» (24) и «Кафе и кофейни» (16) дают 56,3% всех упоминаний — стартовый приоритет витрины.
            </p>
          </div>
          <div>
            <p className="eyebrow text-ink-3">Вся группа A (A1–A5)</p>
            <p className="type-stat-sm num mt-1">84,5%</p>
            <p className="mt-1 text-[0.875rem] text-ink-2">
              60 упоминаний: продукты, кафе, спорт, онлайн-развлечения и кино (на отметке 84,5% пересекают порог 80%).
            </p>
          </div>
          <div>
            <p className="eyebrow text-ink-3">Группы B и C</p>
            <p className="type-stat-sm num mt-1">15,5%</p>
            <p className="mt-1 text-[0.875rem] text-ink-2">
              События (B: 7 / 9,9%) и нишевые парки/киберклубы (C: 4 / 5,6%) подключаются после запуска базовых партнёров.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default AbcParetoSection
