import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { openInvitation } from './helpers/open-invitation.mjs'

const baseURL = process.env.VERIFY_URL || 'http://localhost:5173'
const report = []
const browserErrors = []
const add = (message) => { report.push(message); console.log(`PASS ${message}`) }
await mkdir(new URL('../.verification/', import.meta.url), { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
const page = await context.newPage()
page.on('pageerror', (error) => browserErrors.push(error.message))
page.on('console', (message) => { if (message.type() === 'error') browserErrors.push(message.text()) })
page.on('request', (request) => { if (request.method() === 'POST') browserErrors.push(`Unexpected submission: ${request.url()}`) })

try {
  const response = await page.goto(baseURL)
  assert.equal(response?.status(), 200)
  await openInvitation(page)
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.waitForFunction(() => [...document.images].filter((image) => image.loading !== 'lazy').every((image) => image.complete && image.naturalWidth > 0))
  add('Development server responds with a rendered Vue invitation')

  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.waitForFunction((expected) => window.innerWidth === expected, width)
    const layout = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }))
    assert.ok(layout.document <= width && layout.body <= width, `Horizontal overflow at ${width}px: ${JSON.stringify(layout)}`)
    assert.equal(await page.getByRole('navigation').count(), 0)
    add(`No horizontal overflow at ${width}px`)
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: new URL(`../.verification/${width === 390 ? 'mobile' : 'desktop'}.png`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1') })
    }
  }

  await page.setViewportSize({ width: 390, height: 900 })

  const rsvp = page.getByRole('link', { name: 'Sahkan kehadiran', exact: true })
  assert.equal(await rsvp.getAttribute('href'), 'https://docs.google.com/forms/d/e/1FAIpQLSdMUU3C-cvtM4g5oDwJ2BPG4R7Ksy-7fuYxc22Gp2fCuUkLeg/closedform')
  assert.equal(await rsvp.getAttribute('target'), '_blank')
  assert.equal(await rsvp.getAttribute('rel'), 'noopener noreferrer')
  assert.equal(await page.locator('#rsvp form, #rsvp input, #rsvp select, #rsvp textarea').count(), 0)
  add('RSVP links to the supplied Google Form in a new tab')

  assert.equal(await page.locator('audio, .music-control').count(), 0)
  add('Demo music controls and audio are absent')

  const countdownBefore = await page.getByRole('timer').innerText()
  await page.waitForFunction((text) => document.querySelector('[role="timer"]')?.innerText !== text, countdownBefore, { timeout: 3000 })
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto')
  add('Countdown ticks and reduced-motion settings disable smooth scrolling')

  await page.goto(`${baseURL}/a-nonexistent-route`)
  await openInvitation(page)
  await page.waitForURL(`${baseURL}/`)
  add('Vue Router safely redirects unknown routes to the invitation')

  const pageToken = `document-${Date.now()}`
  await page.evaluate((token) => { window.__verificationToken = token }, pageToken)
  const checkToken = async () => assert.equal(await page.evaluate(() => window.__verificationToken), pageToken, 'HMR unexpectedly reloaded the document')
  const vuePath = new URL('../src/components/wedding/WeddingHero.vue', import.meta.url)
  const tsPath = new URL('../src/config/wedding.ts', import.meta.url)
  const cssPath = new URL('../src/assets/styles/main.css', import.meta.url)
  const vueOriginal = await readFile(vuePath, 'utf8')
  const tsOriginal = await readFile(tsPath, 'utf8')
  const cssOriginal = await readFile(cssPath, 'utf8')
  try {
    assert.ok(vueOriginal.includes('Majlis Doa Selamat'))
    await writeFile(vuePath, vueOriginal.replace('Majlis Doa Selamat', 'HMR Vue verification.'))
    await page.getByText('HMR Vue verification.', { exact: false }).waitFor()
    await checkToken()
    add('Saving a Vue template automatically updates Chrome without refreshing')
    await writeFile(vuePath, vueOriginal)
    await page.getByText('Majlis Doa Selamat', { exact: true }).waitFor()

    assert.match(tsOriginal, /closingMessage: '[^']+'/)
    await writeFile(tsPath, tsOriginal.replace(/closingMessage: '[^']+'/, "closingMessage: 'HMR TypeScript verification.'"))
    await page.getByText('HMR TypeScript verification.', { exact: true }).waitFor()
    await checkToken()
    add('Saving TypeScript wedding data automatically updates Chrome without refreshing')
    await writeFile(tsPath, tsOriginal)
    await page.getByText('HMR TypeScript verification.', { exact: true }).waitFor({ state: 'detached' })

    await writeFile(cssPath, `${cssOriginal}\nbody { --hmr-verification: confirmed; }\n`)
    await page.waitForFunction(() => getComputedStyle(document.body).getPropertyValue('--hmr-verification').trim() === 'confirmed')
    await checkToken()
    add('Saving CSS automatically updates Chrome without refreshing')
  } finally {
    await writeFile(vuePath, vueOriginal)
    await writeFile(tsPath, tsOriginal)
    await writeFile(cssPath, cssOriginal)
  }
  await page.waitForFunction(() => getComputedStyle(document.body).getPropertyValue('--hmr-verification').trim() === '')
  await page.clock.install({ time: new Date('2026-12-25T23:59:58+08:00') })
  await page.reload()
  await openInvitation(page)
  await page.clock.runFor(3000)
  assert.equal(await page.getByRole('heading', { name: 'Hari majlis telah tiba' }).isVisible(), true)
  assert.match(await page.getByRole('timer').innerText(), /00/)
  add('Expired countdown stops at zero and shows the celebration message')

  const launch = JSON.parse(await readFile(new URL('../.vscode/launch.json', import.meta.url), 'utf8'))
  assert.equal(launch.configurations[0].type, 'pwa-chrome')
  assert.equal(launch.configurations[0].url, baseURL)
  const tasks = JSON.parse(await readFile(new URL('../.vscode/tasks.json', import.meta.url), 'utf8'))
  assert.equal(tasks.tasks[0].label, launch.configurations[0].preLaunchTask)
  add('VS Code F5 configuration selects Chrome and the matching Vite background task')
  assert.deepEqual(browserErrors, [], 'Browser errors or unexpected submissions')
  add('No browser exceptions, console errors, or network form submissions')
  await writeFile(new URL('../.verification/report.json', import.meta.url), JSON.stringify({ browser: await browser.version(), baseURL, passed: report, browserErrors }, null, 2))
  console.log(`\nAll ${report.length} browser checks passed in Google Chrome.`)
} finally {
  await browser.close()
}
