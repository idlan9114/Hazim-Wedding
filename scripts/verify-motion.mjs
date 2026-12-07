import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { chromium } from 'playwright-core'
import { openInvitation } from './helpers/open-invitation.mjs'

const origin = 'http://localhost:5195'
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--configLoader', 'runner', '--port', '5195', '--strictPort'], {
  cwd: new URL('../', import.meta.url), windowsHide: true,
  env: { ...process.env, VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let log = ''
server.stdout.on('data', chunk => { log += chunk })
server.stderr.on('data', chunk => { log += chunk })
let browser
try {
  let ready = false
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(log)
    try { if ((await fetch(origin)).ok) { ready = true; break } } catch { /* Starting. */ }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  assert.ok(ready, log)
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 390, height: 1000 }, reducedMotion: 'no-preference' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text()) })
  await page.goto(origin)
  await openInvitation(page)
  await page.getByRole('heading', { level: 1 }).waitFor()
  assert.equal(await page.locator('h1').evaluate(node => getComputedStyle(node).animationName), 'none')
  assert.equal(await page.locator('.hero-date-seal').evaluate(node => getComputedStyle(node).animationName), 'none')
  await page.waitForFunction(() => ['.hero-art', '.hero-date-seal', 'h1'].every(selector => document.querySelector(selector).getAnimations().every(animation => animation.playState === 'finished')))
  assert.equal(await page.locator('.hero-art').evaluate(node => getComputedStyle(node).opacity), '1')
  await page.screenshot({ path: '.verification/motion-hero-390.png' })
  assert.equal(await page.locator('footer').evaluate(node => node.classList.contains('reveal-pending')), true)
  console.log('PASS The hero and date badge are immediately visible as the envelope opens')

  await page.locator('#rsvp a').focus()
  assert.equal(await page.locator('#rsvp').evaluate(node => getComputedStyle(node).opacity), '1')
  assert.equal(await page.getByRole('link', { name: 'Sahkan kehadiran', exact: true }).getAttribute('target'), '_blank')
  console.log('PASS Keyboard focus reveals content immediately and RSVP remains accessible')

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow at ' + width)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => document.querySelectorAll('.reveal-pending').length === 0)
  assert.equal(await page.locator('h1').evaluate(node => getComputedStyle(node).animationName), 'none')
  assert.equal(await page.locator('footer').evaluate(node => getComputedStyle(node).opacity), '1')
  console.log('PASS Changing reduced-motion preference makes pending content visible and disables animations')

  const reduced = await browser.newContext({ reducedMotion: 'reduce' })
  const reducedPage = await reduced.newPage()
  await reducedPage.goto(origin)
  await openInvitation(reducedPage)
  await reducedPage.getByRole('heading', { level: 1 }).waitFor()
  assert.equal(await reducedPage.locator('.reveal-pending').count(), 0)
  assert.equal(await reducedPage.locator('.hero-art').evaluate(node => getComputedStyle(node).animationName), 'none')
  const fallbackPage = await context.newPage()
  await fallbackPage.addInitScript(() => { delete window.IntersectionObserver })
  await fallbackPage.goto(origin)
  await openInvitation(fallbackPage)
  await fallbackPage.getByRole('heading', { level: 1 }).waitFor()
  assert.equal(await fallbackPage.locator('.reveal-pending').count(), 0)
  console.log('PASS Reduced-motion and missing-observer fallbacks keep every section readable')

  await page.emulateMedia({ reducedMotion: 'no-preference', media: 'print' })
  assert.equal(await page.locator('footer').evaluate(node => getComputedStyle(node).opacity), '1')
  assert.equal(await page.locator('h1').evaluate(node => getComputedStyle(node).animationName), 'none')
  assert.deepEqual(errors, [])
  console.log('PASS Printing, responsive layouts, and browser diagnostics remain clear')
} finally {
  await browser?.close()
  server.kill()
}
