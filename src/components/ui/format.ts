/**
 * Форматирование чисел для русского интерфейса.
 * Десятичная запятая, неразрывный пробел перед «BYN», минус — типографский «−».
 * Выводи результат внутри элемента с классом `num` (табличные цифры).
 */
const NBSP = '\u00A0'
const MINUS = '\u2212'

const cache = new Map<string, Intl.NumberFormat>()
function nf(min: number, max: number): Intl.NumberFormat {
  const key = `${min}:${max}`
  let f = cache.get(key)
  if (!f) {
    f = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: min, maximumFractionDigits: max })
    cache.set(key, f)
  }
  return f
}

/** 1234.5 → «1 234,5»; отрицательные — с «−». */
export function formatNumber(value: number, digits = 0, maxDigits = digits): string {
  const abs = nf(digits, maxDigits).format(Math.abs(value))
  return value < 0 ? `${MINUS}${abs}` : abs
}

/** 30 → «30 BYN»; formatMoney(11.4, 2) → «11,40 BYN». */
export function formatMoney(value: number, digits = 0, currency = 'BYN'): string {
  return `${formatNumber(value, digits)}${NBSP}${currency}`
}

/** 0.338 → «33,8 %» (при asFraction) или 33.8 → «33,8 %». */
export function formatPercent(value: number, digits = 1, asFraction = false): string {
  const v = asFraction ? value * 100 : value
  return `${formatNumber(v, digits)}${NBSP}%`
}

/** Знак для дельт: +39,5 % / −10 BYN */
export function withSign(formatted: string, value: number): string {
  if (value > 0) return `+${formatted}`
  return formatted
}
