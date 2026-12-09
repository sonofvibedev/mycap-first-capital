// Start Next.js on MYCAP_TEST_URL before running this check.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const routes = ['/', '/app/', '/economics/', '/faq/', '/marketing/', '/materials/', '/presentation/', '/presentation/speaker/', '/research/', '/simulator/']
const origin = process.env.MYCAP_TEST_URL ?? 'http://127.0.0.1:3100'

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
  if (location.pathname === '/' && !document.querySelector('#wallet [role="img"][aria-label^="Распределение"]'))
    issues.push('Missing accessible budget cascade')
  return issues
}

const errors = []
const browser = await chromium.launch({ executablePath: process.env.MYCAP_CHROMIUM })
try {
  for (const [width, height] of [[320, 568], [375, 812], [390, 844], [844, 390], [1280, 720]]) {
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

    }
    console.log(width + '×' + height, routes.length, 'routes and budget cascade')
    await page.close()
  }
} finally {
  await browser.close()
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
}
