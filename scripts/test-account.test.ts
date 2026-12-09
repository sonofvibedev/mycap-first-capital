import assert from 'node:assert/strict'
import test from 'node:test'
import { quotePurchase } from '../src/lib/domain/account-money'

test('discount is applied before saving, protected reserve caps the transfer', () => {
  const purchase = { price: 1000, balance: 2920, reserveFloor: 2000, partnerId: 'coffee', autoSave: { mode: 'percent', value: 5 } } as const
  assert.deepEqual(quotePurchase(purchase), { charged: 900, discount: 100, saved: 20, points: 0 })
  assert.equal(quotePurchase({ ...purchase, goalRemaining: 3 }).saved, 3)
})

test('round up the discounted price once, no extra transfer on exact multiples', () => {
  const purchase = { price: 1000, balance: 5000, reserveFloor: 2000, partnerId: null, autoSave: { mode: 'roundup', value: 5 } } as const
  assert.equal(quotePurchase(purchase).saved, 0)
  assert.equal(quotePurchase({ ...purchase, price: 1001 }).saved, 499)
  assert.deepEqual(quotePurchase({ ...purchase, partnerId: 'cinema' }), { charged: 1000, discount: 0, saved: 0, points: 50 })
  assert.throws(() => quotePurchase({ ...purchase, price: 6000 }))
})
