// Run after pnpm build with local Playwright and Chrome (or Playwright Chromium).
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { chromium } from 'playwright'

const root = new URL('../out/', import.meta.url)
const files = new Set((await readdir(root, { recursive: true })).map(f => f.replaceAll('\\', '/')))
const routes = [...files].filter(f => /(^|\/)index\.html$/.test(f)).map(f => '/' + f.slice(0, -10))
for (const route of ['/', '/simulator/']) assert(routes.includes(route), 'Run pnpm build first')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
}
const server = createServer(async (req, res) => {
  try {
    let file = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1))
    if (file.endsWith('/') || !file) file += 'index.html'
    if (!files.has(file)) return res.writeHead(404).end()
    const data = await readFile(new URL(file, root))
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(data)
  } catch {
    res.writeHead(400).end()
  }
})

function inspect(geometry) {
  const issues = []
  const width = document.documentElement.scrollWidth
  if (width > innerWidth) issues.push('scrollWidth ' + width)
  if (!geometry) return issues

  const label = el => el.tagName + ' ' + el.innerText.trim().replace(/\s+/g, ' ').slice(0, 48)
  const items = [...document.querySelectorAll('.num, dt, dd, button, h1, h2, h3')]
    .filter(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible')
  const boxes = items.flatMap(el => {
    const rect = el.getBoundingClientRect()
    if (rect.left < -0.5 || rect.right > innerWidth + 0.5 || el.scrollWidth > el.clientWidth + 1)
      issues.push('overflow ' + label(el))
    // An inline amount can span lines. Its union rectangle includes empty space.
    const rects = el.getClientRects().length > 1 ? [...el.getClientRects()] : [rect]
    return rects.map(r => ({ el, r }))
  })
  for (const [i, { el, r }] of boxes.entries()) {
    for (const { el: other, r: b } of boxes.slice(i + 1)) {
      if (el.contains(other) || other.contains(el)) continue
      if (Math.min(r.right, b.right) - Math.max(r.left, b.left) > 0.5 &&
          Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 0.5)
        issues.push(label(el) + ' overlaps ' + label(other))
    }
  }
  const grid = document.querySelector('#wallet .grid-cols-10')
  if (location.pathname === '/' && !grid) issues.push('Missing wallet grid')
  if (grid && (grid.children.length !== 100 || [...grid.children].some(cell => {
    const { width, height } = cell.getBoundingClientRect()
    return !width || Math.abs(width - height) > 0.5
  }))) issues.push('Expected 100 square wallet cells')
  return issues
}

const errors = []
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  for (const [width, height] of [[320, 568], [375, 812], [390, 844], [1280, 720]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(8000)
    for (const route of routes) {
      const response = await page.goto(origin + route)
      assert(response.ok(), route)
      await page.evaluate(() => document.fonts.ready.then(() => true))
      const check = async stage => {
        // Measure in normal flow, then test the pinned navigation separately.
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
        const issues = await page.evaluate(inspect, route === '/' || route === '/simulator/')
        for (const issue of issues) errors.push([width, route, stage, issue].join(' '))
      }
      await check('initial')
      if (route === '/') {
        await page.locator('#wallet [role=switch]').click()
        await page.locator('#wallet [aria-checked=false]').waitFor()
        await check('без траты')
        await page.locator('#tab-friend').click()
        await page.locator('#tab-friend[aria-selected=true]').waitFor()
        await check('экран друга')
      }
      if (route !== '/simulator/') continue
      const nav = page.getByRole('navigation', { name: 'Шаги квеста' })
      const presets = page.getByRole('group', { name: 'Пресеты взноса' }).getByRole('button')
      assert.equal(await presets.count(), 6)
      for (const amount of [0, 10, 20, 40, 50, 30]) {
        await presets.nth(amount / 10).click()
        assert.equal(await page.locator('#quest-contribution').inputValue(), String(amount))
        await check('взнос ' + amount)
      }
      const next = [/Подтвердить .*перейти к раунду 2/, /К раунду 3/, /Показать итоговый разбор/]
      for (let i = 0; i <= next.length; i++) {
        await nav.locator('button').nth(i).and(page.locator('[aria-current=step]')).waitFor()
        if (i === 1) {
          // The zero preset also clears the refund. Restore the control scenario explicitly.
          await page.getByRole('button', { name: /10 BYN.*закрыть дефицит/ }).click()
          assert.equal(await page.locator('#quest-refund').inputValue(), '10')
        }
        if (i) await check('step ' + (i + 1))
        const gap = await nav.evaluate(el => {
          el.scrollIntoView({ block: 'start', behavior: 'instant' })
          window.scrollBy({ top: 180, behavior: 'instant' })
          return el.closest('.sticky').getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom
        })
        if (gap <= 0) errors.push(width + ' header gap ' + gap)
        if (next[i]) await page.getByRole('button', { name: next[i] }).click()
      }
      await page.getByRole('heading', { name: /Разбор вашей поездки/ }).waitFor()
      for (const [key, value] of [['Собрано', 80], ['Билеты со скидкой', 140], ['Осталось собрать', 60]]) {
        const amount = page.getByText(key, { exact: true }).locator('..').locator('.num')
        assert.equal((await amount.innerText()).replace(/\s/g, ' '), value + ' BYN')
      }
    }
    console.log(width + '×' + height, routes.length, 'routes, home, quest 1–4')
    await page.close()
  }
} finally {
  server.close()
  await browser.close()
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
}
