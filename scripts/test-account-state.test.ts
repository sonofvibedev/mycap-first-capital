import assert from 'node:assert/strict'
import test from 'node:test'
import { createProfile, transact, accountView, type AccountSnapshot } from '../src/lib/domain/account'

test('consent issues one card, protected goal contributions and urgent withdrawals preserve private ownership', () => {
  const profile = createProfile('employee', {})
  const s: AccountSnapshot = { profile, card: null, goals: [], transactions: [], extraGoal: null, prior: null, referrer: null, referrals: { count: 0, points: 0, employerBonus: 0 } }
  const run = (path: string, input: Record<string, unknown> = {}) => {
    const change = transact(s, path, input)
    s.profile = change.profile
    s.card = change.card
    if (change.goal) s.goals = [change.goal]
    if (change.transaction) s.transactions.unshift(change.transaction)
    return change
  }
  assert.throws(() => run('payroll'))
  run('consent', { granted: true })
  const cardId = s.card?.id
  run('consent', { granted: true })
  assert.equal(s.card?.id, cardId)
  assert.equal(s.card?.is_salary_card, true)
  const goal = run('goals', { title: 'Поездка', kind: 'group', targetAmount: 12000 }).goal!
  assert.throws(() => run('goals/contribute', { goalId: goal.id, amount: 3001 }))
  run('goals/contribute', { goalId: goal.id, amount: 3000 })
  run('expenses', { goalId: goal.id, amount: 3000 })
  assert.equal(s.goals[0].current_amount, 2000)
  assert.equal(s.profile.balance, 0)
  assert.equal(accountView(s).goals[0].myContribution, 2000)
  assert.equal('members' in accountView(s).goals[0], false)
  assert.equal(run('payroll').transaction?.amount, 40000)
  assert.throws(() => run('payroll'))
})
