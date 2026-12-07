import type { AssetConfig } from './types'

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
export const BASE_PATH = rawBasePath.replace(/\/+$/, '')

export const ASSET_CONFIG: AssetConfig = {
  basePath: BASE_PATH,
}

/**
 * Префиксирует публичный путь ассета значением `NEXT_PUBLIC_BASE_PATH`
 * для корректной работы на GitHub Pages (`/repo-name/...`) и локально (`/...`).
 */
export function assetPath(p: string): string {
  if (!p) return BASE_PATH || '/'
  if (/^(https?:|mailto:|tel:|data:|#)/.test(p)) return p
  const normalized = p.startsWith('/') ? p : `/${p}`
  return `${BASE_PATH}${normalized}`
}

export const PHOTOS = {
  '01': '/photos/01.jpg',
  '02': '/photos/02.jpg',
  '03': '/photos/03.jpg',
  '04': '/photos/04.jpg',
  '05': '/photos/05.jpg',
  '06': '/photos/06.jpg',
  '07': '/photos/07.jpg',
  '08': '/photos/08.jpg',
  '09': '/photos/09.jpg',
  '10': '/photos/10.jpg',
  '11': '/photos/11.jpg',
  '12': '/photos/12.jpg',
  '13': '/photos/13.jpg',
  '14': '/photos/14.jpg',
  '15': '/photos/15.jpg',
  '16': '/photos/16.jpg',
  '17': '/photos/17.jpg',
  J: '/photos/J.jpg',
  campus: '/photos/campus.jpg',
  friends: '/photos/friends.jpg',
  groceries: '/photos/groceries.jpg',
  train: '/photos/train.jpg',
} as const

export type PhotoKey = keyof typeof PHOTOS

export const PHOTO_ALTS: Record<PhotoKey, string> = {
  '01': 'Друзья обсуждают совместную поездку у выхода из минского метро',
  '02': 'Повседневные покупки, проездной и повреждённые проводные наушники на столе',
  '03': 'Студентка с блокнотом у окна в учебном корпусе',
  '04': 'Студент пересматривает и корректирует запись в бумажном ежедневнике',
  '05': 'Студент обдумывает доступный взнос и резерв за столом в кафе',
  '06': 'Проверка подтверждённого перевода в телефоне и по чеку',
  '07': 'Двое студентов планируют маршрут общей поездки за картой',
  '08': 'Бумажный конверт, закрытый блокнот и телефон как разные способы накопления',
  '09': 'Студентка возле учебного корпуса в Минске после занятий',
  '10': 'Учащиеся в холле обсуждают сообщение в студенческом чате на телефоне',
  '11': 'Студент открывает расчёт на телефоне по пути на остановку',
  '12': 'Повседневная городская среда рядом с учебным корпусом и кафе в Минске',
  '13': 'Выбор между скидкой на покупку и выплатой на личный счёт за столом в кафе',
  '14': 'Команда сверяет помесячный бюджет и расчёты финансовой модели',
  '15': 'Планирование этапов трёхмесячного пилота у доски',
  '16': 'Трое друзей обсуждают совместное решение по бюджету поездки',
  '17': 'Студент смотрит в окно пригородного поезда по пути в поездку',
  J: 'Студентка на остановке в Минске смотрит расчёт до стипендии в телефоне',
  campus: 'Учащаяся у фасада учебного корпуса в Минске',
  friends: 'Двое друзей у подземного перехода обсуждают планы на неделю',
  groceries: 'Базовый набор продуктов студента на пять учебных дней',
  train: 'Поездка в пригородном поезде на закате',
}

export const FONTS = {
  manropeCyrillic: '/fonts/manrope-cyrillic-wght-normal.woff2',
  manropeLatin: '/fonts/manrope-latin-wght-normal.woff2',
  family: "'Manrope', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  numericFeatureSettings: "'tnum' 1, 'lnum' 1",
} as const
