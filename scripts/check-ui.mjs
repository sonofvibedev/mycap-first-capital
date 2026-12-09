import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const baseURL = process.env.MYCAP_TEST_URL ?? 'http://127.0.0.1:3100'
const browser = await chromium.launch({ executablePath: process.env.MYCAP_CHROMIUM, args: ['--disable-logging'] })
const context = async (viewport = { width: 844, height: 390 }) => {
  const ctx = await browser.newContext({ baseURL, viewport, reducedMotion: 'reduce' })
  ctx.setDefaultTimeout(7500)
  ctx.on('response', async response => {
    const path = new URL(response.url()).pathname
    if (path.startsWith('/api/') && response.status() >= 400 && !(path === '/api/app/me/' && response.status() === 401)) {
      console.error(response.request().method(), path, response.status(), await response.text().catch(() => ''))
    }
  })
  ctx.on('page', page => page.on('pageerror', error => console.error('Browser error:', error.message)))
  return ctx
}
const click = (p, name) => p.getByRole('button', { name, exact: typeof name === 'string' }).click()
const visible = (p, value) => p.getByText(value, { exact: typeof value === 'string' }).first().waitFor({ state: 'visible' })
const health = async (test, fn) => {
  try { await fn(); console.log('PASS', test) }
  catch (error) { console.error('FAIL', test, error.message); process.exitCode = 1 }
}

async function presentation() {
  const clipped = []
  for (const viewport of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) {
    const ctx = await context(viewport)
    const page = await ctx.newPage()
    await page.goto('/presentation/')
    await page.evaluate(() => document.fonts.ready)
    const titles = new Set()
    for (let i = 1; i <= 21; i++) {
      await page.waitForURL('**/#scene-' + String(i).padStart(2, '0'))
      const scene = await page.locator('.mc-deck-scene').evaluate(wrapper => {
        const article = wrapper.querySelector('article')
        const doc = document.documentElement
        return {
          title: article.querySelector('h1')?.textContent?.trim() ?? '',
          docOverflow: doc.scrollWidth > innerWidth + 1 || doc.scrollHeight > innerHeight + 1,
          clip: Math.max(article.scrollHeight - article.clientHeight, wrapper.scrollHeight - wrapper.clientHeight),
          right: Math.max(article.scrollWidth - article.clientWidth, wrapper.scrollWidth - wrapper.clientWidth),
        }
      })
      titles.add(scene.title)
      if (scene.docOverflow || scene.clip > 2 || scene.right > 2)
        clipped.push(viewport.width + '×' + viewport.height + ' #' + i + ' · ' + scene.title +
          ' · страница=' + scene.docOverflow + ', сцена +' + scene.clip + 'px по высоте, +' + scene.right + 'px по ширине')
      if (i < 21) await click(page, 'Дальше')
    }
    assert.equal(titles.size, 21)
    await ctx.close()
  }
  assert.equal(clipped.length, 0, clipped.join('\n'))
}

async function app() {
  const ctx = await context()
  const p = await ctx.newPage()
  const nav = p.getByRole('navigation', { name: 'Экраны приложения MyCap' })
  const tab = name => click(nav, name)
  await p.goto('/app/')
  await click(p, 'Роль входа')
  const employee = p.waitForResponse(r => r.url().endsWith('/api/app/session/') && r.status() === 201)
  await click(p, 'У работодателя')
  assert.equal((await (await employee).json()).profile.employmentStatus, 'employed')
  await click(p, 'Роль входа')
  await click(p, 'Свой профиль')
  await click(p, 'Дать согласие и выпустить карту')
  await visible(p, 'Виртуальная')
  await click(p, /Заказать пластик/)
  await visible(p, 'Пластик оформлен бесплатно')
  await click(p, /Оплатить 15 BYN картой/)
  await visible(p, '36,50 BYN')
  await tab('Цели')
  await p.getByPlaceholder('Курсы / гаджет').fill('Личная цель QA')
  await click(p, /Добавить цель/)
  await visible(p, 'Личная цель QA')
  await click(p, /Групповые/)
  await p.getByPlaceholder('Поездка в Гродно').fill('Общая цель QA')
  await click(p, /Добавить цель/)
  await visible(p, 'Общая цель QA')
  await tab('Профиль')
  await p.getByLabel('ФИО', { exact: true }).fill('Анна Павлова')
  await p.getByLabel('Никнейм').fill('Анна QA')
  await click(p, 'Сохранить профиль')
  await visible(p, '@Анна QA')
  const file = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a2ZkAAAAASUVORK5CYII=', 'base64')
  await p.locator('input[type=file]').setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: file })
  await p.getByRole('img', { name: 'Анна QA' }).waitFor()
  await p.waitForFunction(() => [...document.images].some(i => i.alt === 'Анна QA' && i.naturalWidth === 1))
  await p.getByRole('checkbox', { name: 'Автонакопление с покупок по карте' }).click()
  await p.getByRole('checkbox', { name: 'Автонакопление с покупок по карте', checked: true }).waitFor()
  await click(p, 'Устроен у работодателя-участника')
  await visible(p, 'Снять статус сотрудника')
  await tab('Кошелёк')
  await p.getByLabel('Цель для автонакопления').selectOption({ label: 'Личная цель QA (личная)' })
  await click(p, '5%')
  await click(p, /ЗП \+400 BYN/)
  await visible(p, '436,50 BYN')
  await click(p, /Оплатить 15 BYN картой/)
  await visible(p, '422,32 BYN')
  await tab(/Журнал/)
  await visible(p, 'Журнал операций')
  const profile = await (await ctx.request.get('/api/app/me/')).json()
  assert.equal(profile.profile.nickname, 'Анна QA')
  assert.equal(profile.transactions[0].auto_saved_amount, 68)
  assert.equal(profile.goals.find(g => g.title === 'Личная цель QA').currentAmount, 68)
  assert.equal(profile.transactions.some(t => t.kind === 'payroll' && t.amount === 40000), true)
  await ctx.close()
}

async function quest(solo, offline = false) {
  const host = await context()
  if (offline) await host.route('**/api/**', route => route.abort())
  const guest = solo ? null : await context()
  const a = await host.newPage()
  const b = await guest?.newPage()
  await a.goto('/simulator/')
  if (b) {
    await b.goto('/simulator/')
    await click(a, '2 друга')
    const created = a.waitForResponse(r => r.url().endsWith('/api/quest/rooms/') && r.request().method() === 'POST' && r.status() === 201)
    await click(a, 'Создать сетевую комнату')
    const { room: { code } } = await (await created).json()
    await b.getByLabel('4-значный код комнаты').fill(code)
    await click(b, 'Войти')
    await click(a, /Начать квест \(2\/2\)/)
  } else {
    await click(a, 'Играть одному с ботами')
  }
  const both = async (first, second = first) => {
    await Promise.all([click(a, first), ...(b ? [click(b, second)] : [])])
  }
  await both(/Подтвердить взнос/)
  await both(solo ? 'Пропустить покупку' : /Оплатить \d+ BYN/, 'Пропустить покупку')
  await visible(a, /У вас случилась внезапная трата/)
  if (b) {
    await visible(b, /У одного из участников команды случилась срочная трата/)
    assert.equal(await b.getByText(/У вас случилась внезапная трата/).count(), 0)
  }
  await both('Подтвердить пересчёт раунда 3')
  await click(a, /Выплата в личный резерв/)
  await both('Завершить 4-й раунд')
  await visible(a, /Квест завершён/)
  await visible(a, 'Контрольный ориентир')
  if (b) await visible(b, /Квест завершён/)
  await host.close()
  await guest?.close()
}

async function labels() {
  const ctx = await context()
  const p = await ctx.newPage()
  const issues = []
  for (const path of ['/faq/', '/simulator/', '/materials/', '/presentation/', '/presentation/speaker/']) {
    await p.goto(path)
    if (path.startsWith('/presentation')) {
      const toc = p.getByRole('button', { name: 'Сцены', exact: true })
      if (await toc.isVisible()) await toc.click()
    }
    const matches = (await p.locator('body').innerText()).split('\n').filter(line => /жюри|Версия для зрителей|Справочник защиты/i.test(line))
    if (matches.length) issues.push(path + ' · ' + matches.join(' / '))
  }
  await ctx.close()
  assert.equal(issues.length, 0, issues.join('\n'))
}

try {
  for (const [name, run] of [
    ['мини-аппка', app], ['квест с двумя сессиями', () => quest(false)], ['квест с ботами', () => quest(true)],
    ['квест с ботами без API', () => quest(true, true)],
    ['21 сцена на двух landscape-размерах', presentation], ['нейтральные подписи', labels],
  ]) await health(name, run)
} finally { await browser.close() }
