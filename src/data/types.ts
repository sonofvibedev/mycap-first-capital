export type DataStatusTag = 'Опрос' | 'Статистика' | 'Гипотеза' | 'Учебный пример'

export interface AssetConfig {
  basePath: string
}

export interface BudgetBreakdownItem {
  id: string
  label: string
  amount: number
  category: 'fixed' | 'flex' | 'reserve' | 'goal'
  colorToken: 'navy' | 'cobalt' | 'emerald' | 'amber' | 'coral'
  note: string
}

export interface JournalEntry {
  id: string
  title: string
  subtitle: string
  amount: number
  type: 'transfer' | 'reserve' | 'expense'
  status: string
  channel: string
}

export interface SampleFunnelStage {
  label: string
  count: number
  description: string
  status: DataStatusTag
}

export interface PictogramStat {
  id: string
  title: string
  subtitle: string
  numerator: number
  denominator: number
  breakdown: { label: string; count: number; color: 'cobalt' | 'amber' | 'muted' }[]
  spssNote: string
  status: DataStatusTag
}

export interface MarketScenarioShare {
  percent: number
  label: string
  capacity: number
  note: string
}

export interface MacroStatItem {
  id: string
  metric: string
  value: string
  delta?: string
  period: string
  source: string
  note: string
}

export type CompetitorCriterion = 'custody' | 'groupMechanics' | 'reserveCheck' | 'entryBarrier' | 'verdict'
export interface ComparisonCell {
  status: 'yes' | 'partial' | 'no'
  shortLabel: string
  detail: string
}

export interface CompetitorRow {
  name: string
  isMyCap?: boolean
  custody: string
  groupMechanics: string
  reserveCheck: string
  entryBarrier: string
  verdict: string
}

export interface SevenPItem {
  code: string
  titleRu: string
  titleEn: string
  summary: string
  details: string[]
  evidenceNote: string
  status: DataStatusTag
}

export interface BlueprintStep {
  step: number
  title: string
  studentAction: string
  mycapAction: string
  bankAction: string
  supportOwner: 'MyCap' | 'Банк-партнёр' | 'Совместно'
  materialEvidence: string
}

export interface ChannelMetric {
  id: string
  label: string
  mentions: number
  shareOf48: number
  priority: 'Основной' | 'Тест' | 'Органический'
  note: string
}

export interface AbcItem {
  code: string
  label: string
  mentions: number
  sharePercent: number
  cumulativePercent: number
  group: 'A' | 'B' | 'C'
}

export interface PartnerCard {
  id: string
  role: string
  benefit: string
  metric: string
  risk: string
  hypothesisNote: string
  status: DataStatusTag
}

export interface SwotItem {
  quadrant: 'S' | 'W' | 'O' | 'T'
  title: string
  points: string[]
}

export interface PestItem {
  factor: 'P' | 'E' | 'S' | 'T' | 'Eco' | 'L'
  codeLabel?: string
  impact?: '+' | '−' | '±' | '!'
  title: string
  riskOrDriver: string
  pilotResponse: string
}

export interface ForecastScenarioParams {
  id: number
  name: 'Осторожный' | 'Базовый' | 'Рост'
  setup: number
  fixed: number
  open: number
  ref: number
  buy: number
  cash: number
  redeem: number
  ad: number
  churn: number
  active: number
  bank: number
  pro: number
  trade: number
  varcost: number
  note: string
}

export interface PilotBudgetRow {
  label: string
  amount: number
  group: 'Коммуникации' | 'Поощрения'
  note: string
}

export interface QualityKpi {
  id: string
  title: string
  target: string
  formula: string
  stopCriteria: string
  status: DataStatusTag
}

export interface PresentationScene {
  index: number
  id: string
  speaker: number
  speakerName: string
  chapter: string
  title: string
  timeRange: string
  durationSec: number
  photo: string
  headlineStat: string
  headlineLabel: string
  bullets: string[]
  cue: string
  speech: string
  statusTag?: DataStatusTag
}

export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
  source?: string
}

export interface MaterialItem {
  id: string
  title: string
  description: string
  format: string
  fileName: string
  kind: 'document' | 'data' | 'interactive'
}
