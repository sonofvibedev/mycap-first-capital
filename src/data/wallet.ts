import { GROUP_GOAL_DEMO, WALLET_DEFAULTS } from './product'

/** Учебная модель кошелька на 100 BYN (сверено с WALLET_DEFAULTS из @/data/product). */
export const W = WALLET_DEFAULTS
export const G = GROUP_GOAL_DEMO

export interface WalletState {
  contribution: number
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

export function computeWallet(contribution: number): WalletState {
  const c = clampContribution(contribution)
  const reserve = W.freePool - c
  const urgent = W.urgentExpense
  const spent = Math.min(reserve, urgent)
  const deficit = Math.max(0, urgent - reserve)
  return {
    contribution: c,
    reserve,
    urgent,
    spent,
    deficit,
    reserveAfter: Math.max(0, reserve - urgent),
    maxSafeContribution: W.freePool - urgent,
  }
}

export type CellKind = 'fixed' | 'trip' | 'reserve' | 'spent'

/** 100 клеток: 0–49 обязательные, далее взнос, затем резерв; при срочной трате — хвост резерва «тратится». */
export function buildCells(state: WalletState, urgentOn: boolean): CellKind[] {
  const cells: CellKind[] = []
  const fixed = W.mandatoryTotal
  for (let i = 0; i < W.totalBudget; i++) {
    if (i < fixed) cells.push('fixed')
    else if (i < fixed + state.contribution) cells.push('trip')
    else cells.push('reserve')
  }
  if (urgentOn) {
    for (let k = 0; k < state.spent; k++) cells[W.totalBudget - 1 - k] = 'spent'
  }
  return cells
}

export function groupProgress(contribution: number) {
  const mine = clampContribution(contribution)
  const friend = G.friendContribution
  const total = mine + friend
  return {
    mine,
    friend,
    total,
    target: G.targetAmount,
    left: Math.max(0, G.targetAmount - total),
    pct: Math.min(100, (total / G.targetAmount) * 100),
  }
}
