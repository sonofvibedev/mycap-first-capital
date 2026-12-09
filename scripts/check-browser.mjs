import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright'

const baseURL = process.env.MYCAP_TEST_URL ?? 'http://127.0.0.1:3100'
const browser = await chromium.launch({ executablePath: process.env.MYCAP_CHROMIUM })
const context = () => browser.newContext({ baseURL, viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' })
const call = async (ctx, path, method = 'GET', data, status = 200, headers = {}) => {
  const response = await ctx.request.fetch('/api/' + path + '/', { method, data, headers })
  const raw = await response.text()
  assert.equal(response.status(), status, path + ' · ' + raw.slice(0, 300))
  return JSON.parse(raw)
}
const once = (ctx, path, data, key = randomUUID()) => call(ctx, path, 'POST', data, 200, { 'Idempotency-Key': key })
try {
  const host = await context()
  const guest = await context()
  const outsider = await context()
  await call(host, 'app/me', 'GET', undefined, 401)
  const errors = []
  const page = await host.newPage()
  page.on('pageerror', e => errors.push(e.message))
  for (const path of ['/app/', '/simulator/', '/faq/', '/presentation/']) {
    assert.equal((await page.goto(path)).status(), 200)
    await page.evaluate(() => document.fonts.ready)
    assert(await page.locator('h1').first().isVisible(), path)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Overflow ' + path)
  }
  assert.deepEqual(errors, [])
  const { profile } = await call(host, 'app/session', 'POST', { preset: 'employee' }, 201)
  assert((await host.cookies()).find(c => c.name === 'mycap_session' && c.httpOnly && c.sameSite === 'Lax'))
  await call(guest, 'app/session', 'POST', { preset: 'custom', nickname: 'Друг' }, 201)
  await call(outsider, 'app/session', 'POST', { preset: 'student' }, 201)
  await call(host, 'app/profile', 'PATCH', { nickname: 'Аня' }, 403, { Origin: 'https://unrelated.example' })
  await call(host, 'app/profile', 'PATCH', { fullName: 'Анна Павлова', nickname: 'Аня', permissions: { autoSave: true } })
  const avatar = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg=='
  assert.equal((await call(host, 'app/avatar', 'POST', { dataUrl: avatar })).profile.avatarUrl, avatar)
  await call(host, 'app/avatar', 'POST', { dataUrl: 'data:image/png;base64,PHN2Zz4=' }, 400)
  const { card } = await call(host, 'app/consent', 'POST', { granted: true })
  assert(card.isSalaryCard)
  await call(host, 'app/card/plastic', 'POST', {})
  const { goals: [goal] } = await once(host, 'app/goals', { kind: 'group', title: 'Поездка', targetAmount: 12000 })
  await call(host, 'app/card', 'PATCH', { autoSave: { mode: 'percent', value: 5 }, goalId: goal.id })
  const key = randomUUID()
  const orders = await Promise.all([once(host, 'app/purchases', { amount: 2000, partnerId: 'coffee' }, key),
    once(host, 'app/purchases', { amount: 2000, partnerId: 'coffee' }, key)])
  assert(orders.every(order => order.profile.balance === 3110 && order.goals[0].currentAmount === 90))
  const joined = await call(guest, 'app/goals/join', 'POST', { goalId: goal.id })
  assert.equal(joined.goals[0].currentAmount, 90)
  assert.equal(joined.goals[0].myContribution, 0)
  assert.equal(JSON.stringify(joined).includes(profile.id), false)
  const payroll = await once(host, 'app/payroll', {})
  assert.equal(payroll.employer.payroll.fee, 0)
  assert.equal(payroll.profile.balance, 43110)

  const { room: { code } } = await call(host, 'quest/rooms', 'POST', { size: 2 }, 201)
  const roomPath = 'quest/rooms/' + code
  await call(outsider, roomPath, 'GET', undefined, 403)
  await call(outsider, roomPath + '/events', 'GET', undefined, 403)
  await call(guest, roomPath + '/join', 'POST', {})
  await call(host, roomPath + '/start', 'POST', {})
  for (const [a,b] of [
    [{ round: 1, amount: 3000 }, { round: 1, amount: 3000 }],
    [{ round: 2, price: 500, percent: 10, partnerId: 'coffee' }, { round: 2, skip: true }],
    [{ round: 3 }, { round: 3 }],
    [{ round: 4, bonus: 'salary' }, { round: 4, bonus: 'discount' }],
  ]) await Promise.all([call(host, roomPath + '/turn', 'POST', a), call(guest, roomPath + '/turn', 'POST', b)])
  const result = await call(guest, roomPath)
  assert.equal(result.room.phase, 'finished')
  assert.equal(result.room.result.remaining, 5450)
  assert.equal(result.me.balance, 2000)
  assert.deepEqual(Object.keys(result.room.members[0]).sort(), ['contribution','name','ready','seat'])
  const solo = await call(host, 'quest/rooms', 'POST', { mode: 'solo' }, 201)
  assert.equal(solo.room.members.length, 3)
  assert.equal(solo.room.round, 1)
  console.log('Playwright · 844×390, четыре страницы, мини-апп и четыре сетевых раунда с двумя сессиями')
} finally { await browser.close() }
