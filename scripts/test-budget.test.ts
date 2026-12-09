import { strict as assert } from 'node:assert'
import test from 'node:test'
import { computeWallet } from '../src/data/wallet'

test('каскад показывает распределение всего дохода и нехватку после траты', () => {
  const wallet = computeWallet(30)
  assert.equal(wallet.income, 100)
  assert.equal(wallet.mandatory, 50)
  assert.equal(wallet.reserveAfterShock, 0)
  assert.equal(wallet.deficit, 10)
  assert.equal(wallet.segments.reduce((sum, segment) => sum + segment.share, 0), 1)
  assert.equal(computeWallet(0).reserveAfterShock, 20)
})
