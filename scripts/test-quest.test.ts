import assert from 'node:assert/strict'
import test from 'node:test'
import { createQuest, joinQuest, startQuest, takeTurn, viewQuest } from '../src/lib/domain/quest'

const host = { id: 'alice', nickname: 'Аня', employed: true }
const guest = { id: 'bob', nickname: 'Борис', employed: false }
const fresh = () => createQuest(host, { mode: 'live', size: 2 }, '0042', 'room-a')

test('only members read the board and only the owner starts with at least two people', () => {
  const game = fresh()
  assert.throws(() => viewQuest(game, guest.id))
  assert.throws(() => startQuest(game, host.id))
  joinQuest(game, guest)
  joinQuest(game, guest)
  assert.equal(game.players.length, 2)
  assert.throws(() => joinQuest(game, { ...guest, id: 'new' }))
  assert.throws(() => startQuest(game, guest.id))
  startQuest(game, host.id)
  assert.throws(() => takeTurn(game, host.id, { round: 1, amount: 5000 }))
  takeTurn(game, host.id, { round: 1, amount: 3000 })
  takeTurn(game, host.id, { round: 1, amount: 3000 })
  assert.throws(() => takeTurn(game, host.id, { round: 1, amount: 2000 }))
  const view = viewQuest(game, guest.id)
  assert.equal(view.me.balance, 5000)
  assert.deepEqual(Object.keys(view.room.members[0]).sort(), ['contribution', 'name', 'ready', 'seat'])
  assert.equal(view.room.members[0].contribution, 3000)
  assert.equal(view.room.members[0].ready, true)
  takeTurn(game, guest.id, { round: 1, amount: 2000 })
  takeTurn(game, host.id, { round: 1, amount: 3000 })
  assert.equal(game.round, 2)
})

test('two actual players settle purchase, one personal shock and the employer reward', () => {
  const game = fresh()
  joinQuest(game, guest)
  startQuest(game, host.id)
  for (const p of [host, guest]) takeTurn(game, p.id, { round: 1, amount: 3000 })
  takeTurn(game, host.id, { round: 2, price: 500, percent: 10, partnerId: 'coffee' })
  takeTurn(game, guest.id, { round: 2, skip: true })
  assert.equal(viewQuest(game, host.id).me.balance, 1505)
  for (const p of [guest, host]) takeTurn(game, p.id, { round: 3 })
  assert.equal(viewQuest(game, host.id).me.contribution, 1550)
  assert.equal(viewQuest(game, guest.id).me.balance, 2000)
  assert.throws(() => takeTurn(game, guest.id, { round: 4, bonus: 'salary' }))
  takeTurn(game, guest.id, { round: 4, bonus: 'discount' })
  takeTurn(game, host.id, { round: 4, bonus: 'salary' })
  assert.equal(viewQuest(game, host.id).room.result?.remaining, 5450)
  assert.ok(viewQuest(game, host.id).me.balance > 0)
})

test('solo bots play the four rounds on the same ledger as friends', () => {
  const game = createQuest(host, { mode: 'solo', size: 3 }, '0001', 'solo')
  takeTurn(game, host.id, { round: 1, amount: 3000 })
  takeTurn(game, host.id, { round: 2, skip: true })
  takeTurn(game, host.id, { round: 3 })
  takeTurn(game, host.id, { round: 4, bonus: 'cash' })
  const { room, me } = viewQuest(game, host.id)
  assert.equal(room.phase, 'finished')
  assert.equal(room.result?.saved, 8000)
  assert.equal(room.result?.cost, 14000)
  assert.equal(room.result?.remaining, 6000)
  assert.equal(me.balance, 1600)
  assert.equal(room.result?.control.remaining, 6000)
})
