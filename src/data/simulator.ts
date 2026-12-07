import type { DataStatusTag } from './types'

export const SIMULATOR_CONFIG = {
  startBudget: 100,
  mandatoryExpenses: 50,
  metro: 11.4,
  groceries: 38.03,
  priceGap: 0.57,
  freePool: 50,
  ticketPrice: 60,
  urgentShock: 30,
  partnerDiscount: 20,
  cashBonus: 16,
  minContribution: 0,
  maxContribution: 50,
  minTeamSize: 2,
  maxTeamSize: 4,
  defaultTeamSize: 3,
  status: 'Учебный пример' as DataStatusTag,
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
  return SIMULATOR_CONFIG.freePool - decision.contribution - decision.expense + decision.refund + cashPayout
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

  const saved = members.reduce((sum, m) => sum + m.netGoalContribution, 0)
  const cost = members.reduce((sum, m) => sum + m.ticketAfterDiscount, 0)
  const remaining = Math.max(0, cost - saved)
  const coveredPercent = cost > 0 ? Math.min(100, Math.round((100 * saved) / cost)) : 0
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
