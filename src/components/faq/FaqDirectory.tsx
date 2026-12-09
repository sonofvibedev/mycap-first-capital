'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { BookMarked, ChevronDown, ChevronsDownUp, ChevronsUpDown, Search, X } from 'lucide-react'
import { FAQ_CATEGORIES, FAQ_ITEMS } from '@/data/faq'
import { cn } from '@/components/ui/cn'

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function highlightMatch(text: string, query: string): ReactNode {
  const trimmed = query.trim()
  if (!trimmed) return text
  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, 'gi'))
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark key={i} className="rounded bg-reserve px-0.5 text-obsidian">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export function FaqDirectory() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(['faq-01', 'faq-11', 'faq-21']))
  const [collapsedInSearch, setCollapsedInSearch] = useState<Set<string>>(() => new Set())

  const normalizedQuery = query.trim().toLowerCase()

  const handleQueryChange = (value: string) => {
    setQuery(value)
    setCollapsedInSearch(new Set())
  }

  const indexedItems = useMemo(
    () => FAQ_ITEMS.map((item, idx) => ({ ...item, number: idx + 1 })),
    [],
  )

  // Подсчёт совпадений по категориям с учётом текущего поиска
  const countsByCategory = useMemo(() => {
    const map = new Map<string, number>()
    let totalMatches = 0
    for (const item of indexedItems) {
      const matchesSearch =
        !normalizedQuery ||
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery) ||
        (item.source?.toLowerCase().includes(normalizedQuery) ?? false)

      if (matchesSearch) {
        totalMatches += 1
        map.set(item.category, (map.get(item.category) ?? 0) + 1)
      }
    }
    return { map, totalMatches }
  }, [indexedItems, normalizedQuery])

  const visibleItems = useMemo(() => {
    return indexedItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!normalizedQuery) return true
      return (
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery) ||
        (item.source?.toLowerCase().includes(normalizedQuery) ?? false)
      )
    })
  }, [indexedItems, category, normalizedQuery])

  const isItemOpen = (id: string) =>
    normalizedQuery ? !collapsedInSearch.has(id) : openIds.has(id)

  const allVisibleOpen =
    visibleItems.length > 0 && visibleItems.every((item) => isItemOpen(item.id))

  const toggleItem = (id: string) => {
    if (normalizedQuery) {
      setCollapsedInSearch((prev) => {
        const next = new Set(prev)
        if (next.has(id)) {
          next.delete(id)
        } else {
          next.add(id)
        }
        return next
      })
      return
    }
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleToggleAll = () => {
    if (normalizedQuery) {
      if (allVisibleOpen) {
        setCollapsedInSearch((prev) => {
          const next = new Set(prev)
          for (const item of visibleItems) next.add(item.id)
          return next
        })
      } else {
        setCollapsedInSearch((prev) => {
          const next = new Set(prev)
          for (const item of visibleItems) next.delete(item.id)
          return next
        })
      }
      return
    }
    if (allVisibleOpen) {
      setOpenIds((prev) => {
        const next = new Set(prev)
        for (const item of visibleItems) next.delete(item.id)
        return next
      })
    } else {
      setOpenIds((prev) => {
        const next = new Set(prev)
        for (const item of visibleItems) next.add(item.id)
        return next
      })
    }
  }

  const handleReset = () => {
    setQuery('')
    setCategory('all')
    setCollapsedInSearch(new Set())
  }

  return (
    <div className="space-y-8">
      {/* ---------- Панель поиска, фильтров и раскрытия ---------- */}
      <div className="rounded-[2rem] bg-surface p-5 shadow-soft ring-1 ring-line sm:p-7">
        {/* Поиск */}
        <div className="relative">
          <label htmlFor="faq-search" className="sr-only">
            Поиск по вопросам и ответам FAQ
          </label>
          <Search
            size={20}
            strokeWidth={1.75}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3"
          />
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Поиск по вопросам, ответам или цифрам (например: SPSS, 54, Pro, резерв, БК РБ)..."
            className="min-h-[52px] w-full rounded-full bg-paper pl-12 pr-12 text-[1rem] text-ink ring-1 ring-line transition-shadow placeholder:text-ink-3 focus:bg-surface focus:ring-2 focus:ring-accent focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              aria-label="Очистить поиск"
              className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-paper-deep hover:text-ink"
            >
              <X size={18} strokeWidth={1.85} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Категории + счётчик + «Раскрыть все» */}
        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Фильтр по категориям FAQ">
            <button
              type="button"
              aria-pressed={category === 'all'}
              onClick={() => setCategory('all')}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[0.875rem] font-semibold transition-colors',
                category === 'all'
                  ? 'bg-ink text-white'
                  : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
              )}
            >
              <span>Все категории</span>
              <span
                className={cn(
                  'num rounded-full px-2 py-0.5 text-[0.75rem]',
                  category === 'all' ? 'bg-white/15 text-reserve' : 'bg-paper-deep text-ink-2',
                )}
              >
                {countsByCategory.totalMatches}
              </span>
            </button>

            {FAQ_CATEGORIES.map((cat) => {
              const active = category === cat
              const count = countsByCategory.map.get(cat) ?? 0
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[0.875rem] font-semibold transition-colors',
                    active
                      ? 'bg-accent text-obsidian'
                      : 'bg-paper text-ink ring-1 ring-line hover:ring-line-strong',
                  )}
                >
                  <span>{cat}</span>
                  <span
                    className={cn(
                      'num rounded-full px-2 py-0.5 text-[0.75rem]',
                      active ? 'bg-white/20 text-white' : 'bg-paper-deep text-ink-2',
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
            <output aria-live="polite" className="num text-[0.875rem] font-medium text-ink-3">
              Показано {visibleItems.length} из {FAQ_ITEMS.length}
            </output>

            {visibleItems.length > 0 ? (
              <button
                type="button"
                onClick={handleToggleAll}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-paper px-4 text-[0.875rem] font-semibold text-ink ring-1 ring-line transition-colors hover:ring-line-strong"
              >
                {allVisibleOpen ? (
                  <>
                    <ChevronsDownUp size={16} strokeWidth={1.75} aria-hidden="true" />
                    Свернуть все
                  </>
                ) : (
                  <>
                    <ChevronsUpDown size={16} strokeWidth={1.75} aria-hidden="true" />
                    Раскрыть все
                  </>
                )}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* ---------- Список вопросов или пустое состояние ---------- */}
      {visibleItems.length === 0 ? (
        <div className="rounded-[2rem] bg-surface px-6 py-14 text-center shadow-soft ring-1 ring-line">
          <p className="eyebrow text-ink-3">Ничего не найдено</p>
          <h2 className="type-h3 mt-2 text-ink">
            По запросу «{query}» совпадений нет
          </h2>
          <p className="mx-auto mt-3 max-w-[46ch] text-[0.9375rem] text-ink-2">
            Попробуйте сократить запрос (например: «резерв», «счёт», «Pro», «SPSS», «пилот») или сбросить фильтр
            категорий.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-semibold text-obsidian transition-colors hover:bg-accent-strong"
          >
            Сбросить поиск и показать все 30 ответов
          </button>
        </div>
      ) : (
        <div className="divide-y divide-line rounded-[2rem] bg-surface px-5 shadow-soft ring-1 ring-line sm:px-8">
          {visibleItems.map((item) => {
            const isOpen = isItemOpen(item.id)
            const panelId = `faq-panel-${item.id}`
            const buttonId = `faq-btn-${item.id}`

            return (
              <article key={item.id} className="py-1">
                <h2 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="group flex w-full items-start justify-between gap-4 py-5 text-left"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <span className="num mt-0.5 w-7 shrink-0 text-[0.875rem] font-bold text-accent">
                        {String(item.number).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <span className="eyebrow block text-ink-3">{item.category}</span>
                        <span className="mt-1 block text-[1.125rem] font-bold leading-snug text-ink transition-colors group-hover:text-accent sm:text-[1.25rem]">
                          {highlightMatch(item.question, query)}
                        </span>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform duration-300 ease-out-soft group-hover:bg-paper-deep',
                        isOpen && 'rotate-180 bg-accent text-obsidian group-hover:bg-accent-vivid',
                      )}
                    >
                      <ChevronDown size={18} strokeWidth={1.85} />
                    </span>
                  </button>
                </h2>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="pb-6 pl-11 pr-2 sm:pr-12"
                >
                  <p className="type-body max-w-[66ch] text-ink-2">
                    {highlightMatch(item.answer, query)}
                  </p>
                  {item.source ? (
                    <p className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-[0.75rem] font-semibold text-ink-2 ring-1 ring-line">
                      <BookMarked size={13} strokeWidth={1.85} className="text-accent" aria-hidden="true" />
                      <span>Источник: {highlightMatch(item.source, query)}</span>
                    </p>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default FaqDirectory
