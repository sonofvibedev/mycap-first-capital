import { balanceAfter, groupTotals } from '../lib/domain/budget'
import { WALLET_DEFAULTS } from './product'
import type { DataStatusTag } from './types'

export const SIMULATOR_CONFIG = {
  startBudget: WALLET_DEFAULTS.totalBudget,
  mandatoryExpenses: WALLET_DEFAULTS.mandatoryTotal,
  metro: WALLET_DEFAULTS.metro,
  groceries: WALLET_DEFAULTS.groceries,
  priceGap: WALLET_DEFAULTS.priceGap,
  freePool: WALLET_DEFAULTS.freePool,
  ticketPrice: 60,
  urgentShock: WALLET_DEFAULTS.urgentExpense,
  partnerDiscount: 20,
  cashBonus: 16,
  minContribution: 0,
  maxContribution: WALLET_DEFAULTS.maxContribution,
  minTeamSize: 2,
  maxTeamSize: 4,
  defaultTeamSize: 3,
  status: 'Учебный пример' as DataStatusTag,
} as const

/** Условия кооперативного сценария. Денежные поля API выражены в копейках. */
export const QUEST_RULES = {
  rounds: ['Взнос', 'Покупка по карте', 'Внезапная трата', 'Бонус или зарплата'],
  defaultGoal: 'Поездка с друзьями',
  reserveFloor: 1000,
  salaryPayment: 1600,
} as const

export type SimulatorBonusChoice = 'cash' | 'discount'

export interface SimulatorDecision {
  id?: string
  name: string
  contribution: number
  expense: number
  refund: number
  bonus: SimulatorBonusChoice
}

export interface SimulatorMemberOutcome {
  id: string
  name: string
  contribution: number
  expense: number
  refund: number
  netGoalContribution: number
  bonus: SimulatorBonusChoice
  ticketAfterDiscount: number
  balance: number
  isSolvent: boolean
}

export interface SimulatorTeamBoard {
  teamCode: string
  members: SimulatorMemberOutcome[]
  saved: number
  cost: number
  remaining: number
  coveredPercent: number
  solventCount: number
  allSolvent: boolean
}

/**
 * Личный остаток участника после обязательных расходов (50 BYN):
 * 50 − взнос − срочная трата + возврат из взноса + (16 BYN, если выбрана денежная выплата).
 */
export function computeBalance(
  decision: Pick<SimulatorDecision, 'contribution' | 'expense' | 'refund' | 'bonus'>,
): number {
  const cashPayout = decision.bonus === 'cash' ? SIMULATOR_CONFIG.cashBonus : 0
  return balanceAfter(SIMULATOR_CONFIG.freePool + decision.refund + cashPayout, decision.contribution, decision.expense)
}

/**
 * Полный расчёт командного результата поездки (зеркало алгоритма живой защиты для статического сайта).
 */
export function computeTeamBoard(
  decisions: SimulatorDecision[],
  teamCode = 'ПРИМЕР',
): SimulatorTeamBoard {
  const members: SimulatorMemberOutcome[] = decisions.map((d, index) => {
    const clampedContribution = Math.max(
      SIMULATOR_CONFIG.minContribution,
      Math.min(SIMULATOR_CONFIG.maxContribution, Math.round(d.contribution)),
    )
    const clampedRefund = Math.max(0, Math.min(clampedContribution, Math.round(d.refund)))
    const expense = Math.max(0, Math.round(d.expense))
    const normalized = {
      contribution: clampedContribution,
      expense,
      refund: clampedRefund,
      bonus: d.bonus,
    }
    const balance = computeBalance(normalized)
    const ticketAfterDiscount =
      d.bonus === 'discount'
        ? SIMULATOR_CONFIG.ticketPrice - SIMULATOR_CONFIG.partnerDiscount
        : SIMULATOR_CONFIG.ticketPrice

    return {
      id: d.id ?? `member-${index + 1}`,
      name: d.name,
      contribution: clampedContribution,
      expense,
      refund: clampedRefund,
      netGoalContribution: clampedContribution - clampedRefund,
      bonus: d.bonus,
      ticketAfterDiscount,
      balance,
      isSolvent: balance >= 0,
    }
  })

  const cost = members.reduce((sum, m) => sum + m.ticketAfterDiscount, 0)
  const { total: saved, remaining, percent } = groupTotals(cost, members.map(m => m.netGoalContribution))
  const coveredPercent = Math.round(percent)
  const solventCount = members.filter((m) => m.isSolvent).length

  return {
    teamCode,
    members,
    saved,
    cost,
    remaining,
    coveredPercent,
    solventCount,
    allSolvent: solventCount === members.length,
  }
}

/**
 * Контрольный учебный пример из сцены 16:
 * Трое друзей отложили по 30 BYN. У первого участника возникла срочная трата 30 BYN:
 * он покрывает 20 BYN из резерва, возвращает 10 BYN из своего взноса и выбирает выплату 16 BYN в резерв.
 * Двое остальных участников выбирают скидку 20 BYN на билет.
 */
export const CONTROL_EXAMPLE_TEAM: SimulatorDecision[] = [
  { id: 'member-1', name: 'Первый участник', contribution: 30, expense: 30, refund: 10, bonus: 'cash' },
  { id: 'member-2', name: 'Второй участник', contribution: 30, expense: 0, refund: 0, bonus: 'discount' },
  { id: 'member-3', name: 'Третий участник', contribution: 30, expense: 0, refund: 0, bonus: 'discount' },
]

export const CONTROL_EXPECTED_SUMMARY = {
  saved: 80,
  cost: 140,
  remaining: 60,
  balances: [16, 20, 20] as const,
  coveredPercent: 57,
  alternativeComparison: {
    title: 'Если первый участник тоже выберет скидку 20 BYN вместо выплаты 16 BYN',
    saved: 80,
    cost: 120,
    remaining: 40,
    balances: [0, 20, 20] as const,
    explanation:
      'Общая стоимость билетов снизится со 140 до 120 BYN (до цели останется 40 BYN вместо 60 BYN), но личный резерв первого участника до выплаты станет равен 0 BYN.',
  },
  status: 'Учебный пример' as DataStatusTag,
} as const
