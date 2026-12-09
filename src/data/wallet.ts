import { balanceAfter, groupTotals } from '../lib/domain/budget'
import { GROUP_GOAL_DEMO, WALLET_DEFAULTS } from './product'

/** Учебная модель кошелька на 100 BYN (сверено с WALLET_DEFAULTS из @/data/product). */
export const W = WALLET_DEFAULTS
export const G = GROUP_GOAL_DEMO

export type WalletSegment = { kind: CellKind; amount: number; percent: number; share: number }

export interface WalletState {
  income: number
  mandatory: number
  contribution: number
  shockExpense: number
  reserveAfterShock: number
  segments: WalletSegment[]
  reserve: number
  urgent: number
  /** Сколько клеток резерва уйдёт на срочную трату */
  spent: number
  /** Нехватка при срочной трате */
  deficit: number
  /** Резерв после срочной траты */
  reserveAfter: number
  /** Максимальный взнос, при котором резерв покрывает трату */
  maxSafeContribution: number
}

export function clampContribution(v: number): number {
  if (!Number.isFinite(v)) return W.minContribution
  return Math.min(W.maxContribution, Math.max(W.minContribution, Math.round(v)))
}

export function computeWallet(contribution: number, shockOn = true): WalletState {
  const c = clampContribution(contribution)
  const reserve = balanceAfter(W.totalBudget, W.mandatoryTotal, c)
  const urgent = shockOn ? W.urgentExpense : 0
  const spent = Math.min(reserve, urgent)
  const deficit = Math.max(0, urgent - reserve)
  const reserveAfterShock = Math.max(0, balanceAfter(reserve, spent))
  const amounts = { fixed: W.mandatoryTotal, trip: c, reserve: reserveAfterShock, spent }
  const segments = (Object.keys(amounts) as CellKind[]).map(kind => ({
    kind, amount: amounts[kind], percent: 100 * amounts[kind] / W.totalBudget, share: amounts[kind] / W.totalBudget,
  }))
  return {
    income: W.totalBudget, mandatory: W.mandatoryTotal, shockExpense: urgent, reserveAfterShock, segments,
    contribution: c,
    reserve,
    urgent,
    spent,
    deficit,
    reserveAfter: reserveAfterShock,
    maxSafeContribution: balanceAfter(W.freePool, W.urgentExpense),
  }
}

export type CellKind = 'fixed' | 'trip' | 'reserve' | 'spent'

/** Адаптер для текущей сетки до подключения каскада в интерфейсе. */
export function buildCells(state: WalletState, urgentOn: boolean): CellKind[] {
  return computeWallet(state.contribution, urgentOn).segments.flatMap(({ kind, amount }) =>
    Array<CellKind>(amount).fill(kind),
  )
}

export function groupProgress(contribution: number) {
  const mine = clampContribution(contribution)
  const friend = G.friendContribution
  const target = G.targetAmount
  const { total, remaining, percent } = groupTotals(target, [mine, friend])
  return { mine, friend, total, target, left: remaining, pct: percent }
}
