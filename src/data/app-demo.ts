import { CARD_CONFIG, EMPLOYER_CONFIG, PARTNER_OFFERS } from './partner-card-config'
import { PILOT_TOTALS } from './economics'
import { ABC_PARETO } from './marketing'
import { SIMULATOR_CONFIG as S, type SimulatorBonusChoice } from './simulator'
import { W, G, buildCells, clampContribution, computeWallet, groupProgress } from './wallet'
import type { JournalEntry } from './types'

// MyCap Final: «Текст по сценам», «Рынок, продвижение и оказание услуги», FAQ проекта.
export const APP_SCREENS = {
  wallet: 'Кошелёк',
  goals: 'Общие цели',
  bonuses: 'Бонусы и партнёры',
  journal: 'Журнал и квитанции',
  profile: 'Профиль',
} as const
export type AppScreen = keyof typeof APP_SCREENS

export const APP_DEMO = {
  budget: W,
  card: CARD_CONFIG,
  employer: EMPLOYER_CONFIG,
  loyaltyOffers: PARTNER_OFFERS,
  goal: 'Поездка с друзьями',
  target: G.targetAmount,
  ticket: S.ticketPrice,
  discount: S.partnerDiscount,
  cash: S.cashBonus,
  pro: { monthlyPrice: PILOT_TOTALS.proMonthlyPrice, status: 'Допущение модели' },
  support: {
    mycap: 'Интерфейс, расчёт взноса, статус в журнале и бонусы.',
    bank: 'Открытие и блокировка счёта, исполнение перевода, спорные списания и подозрение на мошенничество.',
  },
  courses: {
    reserve: 'При взносе 30 BYN в резерве остаётся 20 BYN. Для срочной траты 30 BYN не хватит 10 BYN.',
    contribution: 'Вычтите из бюджета обязательные расходы и желаемый резерв. Взнос можно уменьшить или пропустить.',
    rewards: 'После открытия счёта выберите одно поощрение. Скидка снижает цену покупки, выплата пополняет счёт.',
  },
} as const

const categoryCodes = ['A1', 'A2', 'A3', 'A5'] as const
type Category = typeof categoryCodes[number]
export const APP_PARTNERS = ABC_PARETO.filter(
  (item): item is typeof item & { code: Category } => categoryCodes.some(code => code === item.code),
)
type Course = keyof typeof APP_DEMO.courses

export interface AppDemoState {
  screen: AppScreen
  contribution: number
  urgent: boolean
  perspective: 'owner' | 'friend'
  bonus: SimulatorBonusChoice | null
  promo: Category | null
  journal: readonly JournalEntry[]
  receiptId: string | null
  auto: { enabled: boolean; paused: boolean; limit: number }
  completed: readonly Course[]
  passportConsent: boolean
  sharedPassport: ReturnType<typeof previewPassport> | null
}

export const initialAppDemoState: AppDemoState = {
  screen: 'wallet',
  contribution: W.defaultContribution,
  urgent: false,
  perspective: 'owner',
  bonus: null,
  promo: null,
  journal: [],
  receiptId: null,
  auto: { enabled: false, paused: false, limit: 0 },
  completed: [],
  passportConsent: false,
  sharedPassport: null,
}

export type AppDemoAction =
  | { type: 'navigate'; screen: AppScreen }
  | { type: 'setContribution'; amount: number }
  | { type: 'setUrgent'; active: boolean }
  | { type: 'confirmTransfer' }
  | { type: 'setPerspective'; view: AppDemoState['perspective'] }
  | { type: 'chooseBonus'; bonus: SimulatorBonusChoice }
  | { type: 'previewPromo'; category: Category | null }
  | { type: 'openReceipt'; id: string | null }
  | { type: 'setAuto'; settings: AppDemoState['auto'] }
  | { type: 'finishCourse'; course: Course }
  | { type: 'setPassportConsent'; consent: boolean }
  | { type: 'sharePassport' }
  | { type: 'reset' }

function transferred(state: AppDemoState) {
  return state.journal.reduce((sum, entry) => sum + entry.amount, 0)
}

// Ползунок задаёт план на весь период. Подтверждается только ещё не переведённая часть.
export function appWallet(state: AppDemoState) {
  const wallet = computeWallet(state.contribution, state.urgent)
  const paid = transferred(state)
  const available = state.urgent ? wallet.maxSafeContribution : W.freePool
  const pending = state.contribution <= available ? state.contribution - paid : 0
  const { enabled, paused, limit } = state.auto
  return {
    ...wallet,
    cells: buildCells(wallet, state.urgent),
    available, paid, pending,
    autoAmount: enabled && !paused ? Math.min(limit, pending) : 0,
  }
}

export function appGoal(state: AppDemoState) {
  const progress = groupProgress(state.contribution)
  const shared = { title: APP_DEMO.goal, ...progress, saved: G.friendContribution + transferred(state) }
  return state.perspective === 'friend' ? shared : { ...shared, wallet: appWallet(state) }
}

export function appBonus(state: AppDemoState) {
  const category = APP_PARTNERS.find(partner => partner.code === state.promo)
  return {
    ticket: S.ticketPrice - (state.bonus === 'discount' ? S.partnerDiscount : 0),
    payout: state.bonus === 'cash' ? S.cashBonus : 0,
    // В материалах нет действующих кодов. Примерка не погашает бонус.
    promo: category ? { label: category.label, code: 'ДЕМО', discount: S.partnerDiscount } : null,
  }
}

export function appReceipt(state: AppDemoState) {
  return state.journal.find(entry => entry.id === state.receiptId) ?? null
}

export function previewPassport(state: Pick<AppDemoState, 'journal'>) {
  return {
    obligations: W.mandatoryTotal,
    savings: state.journal.map(({ id, amount }) => ({ id, amount })),
    incomeSource: null,
    incomeFrequency: null,
  }
}

export function appDemoReducer(state: AppDemoState, action: AppDemoAction): AppDemoState {
  switch (action.type) {
    case 'navigate': return { ...state, screen: action.screen }
    case 'setContribution':
      return { ...state, contribution: Math.max(transferred(state), clampContribution(action.amount)) }
    case 'setUrgent': return { ...state, urgent: action.active }
    case 'confirmTransfer': {
      const { pending } = appWallet(state)
      if (pending <= 0) return state
      const entry: JournalEntry = {
        id: `trip-${state.journal.length + 1}`,
        type: 'transfer',
        title: APP_DEMO.goal,
        amount: pending,
        subtitle: 'MyCap рассчитывает взнос, банк-партнёр исполняет поручение.',
        channel: 'Личный целевой счёт в банке-партнёре',
        status: 'Учебный перевод выполнен',
      }
      return { ...state, journal: [entry, ...state.journal], receiptId: entry.id }
    }
    case 'setPerspective': return { ...state, perspective: action.view }
    case 'chooseBonus': return { ...state, bonus: action.bonus, promo: null }
    case 'previewPromo':
      return { ...state, promo: state.bonus === 'discount' ? action.category : null }
    case 'openReceipt':
      return { ...state, receiptId: state.journal.find(entry => entry.id === action.id)?.id ?? null }
    case 'setAuto':
      return { ...state, auto: { ...action.settings, limit: clampContribution(action.settings.limit) } }
    case 'finishCourse':
      return state.completed.includes(action.course) ? state : { ...state, completed: [...state.completed, action.course] }
    case 'setPassportConsent': return { ...state, passportConsent: action.consent }
    case 'sharePassport':
      // Только локальная имитация ручной передачи. Новая отправка требует отдельного согласия.
      return state.passportConsent ? { ...state, sharedPassport: previewPassport(state), passportConsent: false } : state
    case 'reset': return initialAppDemoState
  }
}
