import type { AppScreen } from './app-demo'

export type LayoutVariant = 'hero-question' | 'metric-split' | 'app-spotlight' | 'data-focus' | 'comparison-cards' | 'interactive-cta'

type DeepLink = { label: string; href: `/${string}` }
type AppStep = { screen: AppScreen; label: string }
export interface SceneLinks {
  layoutVariant: LayoutVariant
  deepLinks: readonly DeepLink[]
  appCallout?: readonly [AppStep, AppStep, AppStep?]
}

const wallet = { label: 'Распределить 100 BYN', href: '/#wallet' } as const
const app = { label: 'Открыть демо', href: '/app' } as const
const research = [
  { label: 'Выборка', href: '/research#sample' },
  { label: 'Результаты и методика SPSS', href: '/research#spss' },
] as const
const economics = [
  { label: 'Модель пилота', href: '/economics#model' },
  { label: 'Бюджет', href: '/economics#budget' },
  { label: 'Показатели качества', href: '/economics#kpi' },
] as const

export const PRESENTATION_LINKS: Record<string, SceneLinks> = {
  intro: { layoutVariant: 'hero-question', deepLinks: [wallet, app] },
  problem: { layoutVariant: 'metric-split', deepLinks: [wallet, { label: 'Проверить резерв', href: '/simulator' }] },
  experience: { layoutVariant: 'interactive-cta', deepLinks: research },
  survey: { layoutVariant: 'data-focus', deepLinks: research },
  service: {
    layoutVariant: 'app-spotlight', deepLinks: [app, wallet],
    appCallout: [
      { screen: 'wallet', label: 'Выберите взнос 30 BYN' },
      { screen: 'wallet', label: 'Включите срочную трату 30 BYN' },
      { screen: 'wallet', label: 'Уменьшите взнос до 20 BYN' },
    ],
  },
  receipt: {
    layoutVariant: 'metric-split',
    deepLinks: [app, { label: 'Service Blueprint', href: '/marketing#blueprint' }, wallet],
    appCallout: [
      { screen: 'wallet', label: 'Подтвердите учебный перевод' },
      { screen: 'journal', label: 'Откройте квитанцию взноса' },
    ],
  },
  group: {
    layoutVariant: 'app-spotlight', deepLinks: [app, { label: 'Опрос: 28 из 48', href: '/research#spss' }, wallet],
    appCallout: [
      { screen: 'goals', label: 'Откройте «Поездку с друзьями»' },
      { screen: 'goals', label: 'Выберите «Что вижу я»' },
      { screen: 'goals', label: 'Переключите на «Что видит друг»' },
    ],
  },
  alternatives: {
    layoutVariant: 'comparison-cards', deepLinks: [{ label: 'Сравнить способы накопления', href: '/research#competitors' }],
  },
  market: {
    layoutVariant: 'data-focus',
    deepLinks: [{ label: 'TAM/SAM/SOM и сезонность', href: '/research#tam-sam-som' }, { label: 'Ёмкость рынка', href: '/research#capacity' }],
  },
  'segments-positioning': {
    layoutVariant: 'data-focus',
    deepLinks: [{ label: 'Сегменты А/Б и 2D-карта', href: '/research#segments' }, { label: 'Конкуренты', href: '/research#competitors' }],
  },
  'service-brand-strategy': {
    layoutVariant: 'data-focus',
    deepLinks: [{ label: '4 свойства услуги и стандарты', href: '/marketing#service-nature' }, { label: 'Бренд, Котлер 2×2 и Place', href: '/marketing#branding' }],
  },
  channels: { layoutVariant: 'metric-split', deepLinks: [{ label: 'Каналы продвижения', href: '/marketing#channels' }] },
  'campaign-smart': {
    layoutVariant: 'data-focus',
    deepLinks: [{ label: 'SMART, ИМК, AIDA и 4 носителя', href: '/marketing#campaign' }, { label: 'Медиакалендарь', href: '/marketing#campaign' }],
  },
  'pestel-swot': {
    layoutVariant: 'data-focus',
    deepLinks: [{ label: 'SWOT-матрица', href: '/marketing#swot' }, { label: 'PESTEL (6 факторов)', href: '/marketing#pest' }],
  },
  funnel: { layoutVariant: 'data-focus', deepLinks: [{ label: 'Service Blueprint + F1–F3', href: '/marketing#blueprint' }, app] },
  partners: {
    layoutVariant: 'comparison-cards',
    deepLinks: [
      { label: 'Партнёры', href: '/marketing#partners' },
      { label: 'SWOT', href: '/marketing#swot' },
      { label: 'PEST', href: '/marketing#pest' },
    ],
  },
  pricing: {
    layoutVariant: 'app-spotlight', deepLinks: [{ label: 'ABC-анализ', href: '/marketing#abc' }, app],
    appCallout: [
      { screen: 'bonuses', label: 'Сравните скидку 20 BYN и выплату 16 BYN' },
      { screen: 'bonuses', label: 'Выберите скидку' },
      { screen: 'bonuses', label: 'Примерьте промокод в категории «Кино»' },
    ],
  },
  economics: { layoutVariant: 'data-focus', deepLinks: economics },
  pilot: { layoutVariant: 'metric-split', deepLinks: [economics[2], economics[1], economics[0]] },
  game: {
    layoutVariant: 'interactive-cta', deepLinks: [{ label: 'Пройти квест', href: '/simulator' }, app],
    appCallout: [
      { screen: 'wallet', label: 'Задайте взнос на поездку' },
      { screen: 'wallet', label: 'Проверьте резерв при срочной трате' },
      { screen: 'bonuses', label: 'Выберите одно поощрение' },
    ],
  },
  'collaboration-card': { layoutVariant: 'metric-split', deepLinks: [app, { label: 'Учебные партнёры', href: '/marketing#partners' }] },
  'employer-payroll': { layoutVariant: 'data-focus', deepLinks: [{ label: 'Роль работодателя', href: '/marketing#partners' }, economics[0]] },
  'services-mix': { layoutVariant: 'metric-split', deepLinks: [{ label: '7P', href: '/marketing#marketing-title' }, { label: 'Путь клиента', href: '/marketing#blueprint' }] },
  'media-retention': { layoutVariant: 'data-focus', deepLinks: [{ label: 'Каналы', href: '/marketing#channels' }, economics[2]] },
  finish: { layoutVariant: 'hero-question', deepLinks: [wallet, app, { label: 'Вопросы и ответы', href: '/faq' }] },
}
