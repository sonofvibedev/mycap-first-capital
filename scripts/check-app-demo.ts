// pnpm exec tsc scripts/check-app-demo.ts --outDir .next/demo-check --target es2020 --module commonjs --skipLibCheck
// node .next/demo-check/scripts/check-app-demo.js
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  APP_DEMO, APP_PARTNERS, appBonus, appDemoReducer, appGoal, appReceipt, appWallet,
  initialAppDemoState, type AppDemoAction,
} from '../src/data/app-demo'
import { PRESENTATION_SCENES } from '../src/data/presentation'
import { PRESENTATION_LINKS } from '../src/data/presentation-links'

let state = initialAppDemoState
function dispatch(action: AppDemoAction) {
  state = appDemoReducer(state, action)
}

const { metro, groceries, priceGap, freePool } = APP_DEMO.budget
assert.equal(metro + groceries + priceGap + freePool, 100)
assert.equal(appGoal(state).total, 60)
assert.equal(appGoal(state).target, 120)
for (const amount of [-1, 0, 20, 30, 50, 51, NaN]) {
  dispatch({ type: 'setContribution', amount })
  const { cells, contribution, reserve } = appWallet(state)
  assert.equal(cells.length, 100)
  assert.equal(cells.filter(kind => kind === 'trip').length, contribution)
  assert.equal(contribution + reserve, 50)
}
dispatch({ type: 'reset' })
dispatch({ type: 'setUrgent', active: true })
assert.equal(appWallet(state).deficit, 10)
dispatch({ type: 'confirmTransfer' })
assert.equal(state.journal.length, 0)
dispatch({ type: 'setContribution', amount: 20 })
assert.equal(appWallet(state).spent, 30)
assert.equal(appGoal(state).total, 50)
dispatch({ type: 'setPerspective', view: 'friend' })
assert(!('wallet' in appGoal(state)))
dispatch({ type: 'setAuto', settings: { enabled: true, limit: 10, paused: false } })
assert.equal(appWallet(state).autoAmount, 10)
dispatch({ type: 'setAuto', settings: { ...state.auto, paused: true } })
assert.equal(appWallet(state).autoAmount, 0)
dispatch({ type: 'confirmTransfer' })
dispatch({ type: 'confirmTransfer' })
assert.equal(state.journal.length, 1)
const first = appReceipt(state)!
assert.equal(first.amount, 20)
dispatch({ type: 'sharePassport' })
assert.equal(Boolean(state.sharedPassport), false)
dispatch({ type: 'setPassportConsent', consent: true })
dispatch({ type: 'sharePassport' })
assert.equal(state.passportConsent, false)
dispatch({ type: 'setUrgent', active: false })
dispatch({ type: 'setContribution', amount: 50 })
dispatch({ type: 'confirmTransfer' })
assert.equal(appReceipt(state)?.amount, 30)
assert.equal(state.sharedPassport?.savings.length, 1)
dispatch({ type: 'openReceipt', id: first.id })
assert.equal(appReceipt(state), first)
dispatch({ type: 'finishCourse', course: 'reserve' })
dispatch({ type: 'finishCourse', course: 'reserve' })
assert.deepEqual(state.completed, ['reserve'])
dispatch({ type: 'chooseBonus', bonus: 'discount' })
assert.equal(APP_PARTNERS.length, 4)
for (const category of APP_PARTNERS) {
  dispatch({ type: 'previewPromo', category: category.code })
  assert.deepEqual(appBonus(state).promo, { label: category.label, code: 'ДЕМО', discount: 20 })
}
assert.equal(appBonus(state).ticket, 40)
dispatch({ type: 'chooseBonus', bonus: 'cash' })
assert.deepEqual(appBonus(state), { ticket: 60, payout: 16, promo: null })

assert.equal(PRESENTATION_SCENES.length, 17)
assert.deepEqual(Object.keys(PRESENTATION_LINKS).sort(), PRESENTATION_SCENES.map(s => s.id).sort())
const layouts = new Set<string>()
let previous
for (const { index, id } of PRESENTATION_SCENES) {
  const { layoutVariant, deepLinks, appCallout } = PRESENTATION_LINKS[id]
  assert.notEqual(layoutVariant, previous, id)
  previous = layoutVariant
  layouts.add(layoutVariant)
  assert.equal(Boolean(appCallout), [5, 6, 7, 13, 16].includes(index))
  assert(deepLinks.length)
  for (const { href } of deepLinks) {
    const [route, anchor] = href.split('#')
    if (route === '/app') continue // Страница появится на этапе вёрстки демо.
    const html = readFileSync('out' + route.replace(/\/$/, '') + '/index.html', 'utf8')
    if (anchor) assert.equal(html.split(' id="' + anchor + '"').length, 2, href)
  }
}
assert.equal(layouts.size, 6)
console.log('Demo, receipts, privacy, 17 scenes and exported anchors OK')
