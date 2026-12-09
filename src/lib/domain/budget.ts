export function balanceAfter(income: number, ...outflows: number[]) {
  return outflows.reduce((remaining, amount) => remaining - amount, income)
}

export function groupTotals(target: number, contributions: number[]) {
  const total = contributions.reduce((sum, amount) => sum + amount, 0)
  return { total, remaining: Math.max(0, target - total), percent: target > 0 ? Math.min(100, 100 * total / target) : 0 }
}
