/** Единая карта разделов сайта: шапка, мобильное меню и футер читают её. */
export interface NavItem {
  href: string
  label: string
  /** Короткое пояснение для футера и мобильного меню */
  hint: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', label: 'Главная', hint: 'Сто рублей до выплаты' },
  { href: '/app', label: 'Приложение', hint: 'Интерактивное демо MyCap' },
  { href: '/research', label: 'Исследование', hint: 'Опрос 48 минских учащихся' },
  { href: '/marketing', label: 'Маркетинг', hint: '7P, каналы, ABC-анализ' },
  { href: '/economics', label: 'Экономика', hint: 'Пилот и модель на 60 месяцев' },
  { href: '/simulator', label: 'Квест', hint: 'Поездка с друзьями' },
  { href: '/materials', label: 'Материалы', hint: 'Отчёт, анкета, SPSS' },
  { href: '/faq', label: 'FAQ', hint: 'Ответы на вопросы' },
] as const

export const PRESENTATION_HREF = '/presentation'

/** Убирает завершающий слэш (trailingSlash: true в next.config). */
export function normalizePath(pathname: string | null | undefined): string {
  if (!pathname) return '/'
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

export function isActivePath(pathname: string | null | undefined, href: string): boolean {
  const p = normalizePath(pathname)
  if (href === '/') return p === '/'
  return p === href || p.startsWith(`${href}/`)
}

/** Проверяет, открыта ли страница презентации (/presentation). */
export function isPresentationPath(pathname: string | null | undefined): boolean {
  return isActivePath(pathname, PRESENTATION_HREF)
}
