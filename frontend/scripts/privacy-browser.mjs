import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Runs only against the disposable CI installation with synthetic credentials.
const base = 'http://127.0.0.1:2053/privacyci/';
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext();
  const requests = [];
  context.on('request', request => requests.push(request.url()));
  const page = await context.newPage();
  await page.goto(base);
  await page.locator('input[autocomplete="username"]').fill('personal-ci');
  await page.locator('input[autocomplete="current-password"]').fill('ephemeral-ci-password-not-for-deployment');
  assert.equal(await page.locator('.login-sponsor, .sponsor-slot').count(), 0);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(base + 'panel/');
  await page.locator('.ov-page').waitFor({ state: 'attached', timeout: 15000 }).catch(async () => {
    await page.locator('a[href$="/panel/sponsors"]').first().waitFor();
  });
  assert.equal(await page.locator('.sponsor-slot').count(), 0);
  await page.goto(base + 'panel/sponsors');
  const content = page.locator('.sponsors-page .content-area');
  await content.waitFor();
  assert.equal((await content.innerHTML()).trim(), '');
  await page.waitForTimeout(1000);
  const adRequests = requests.filter(url => {
    const parsed = new URL(url);
    return parsed.pathname === '/privacyci/sponsors' ||
      parsed.pathname.startsWith('/privacyci/sponsors/logo/') ||
      /MHSanaei\/sponsors/i.test(url);
  });
  assert.deepEqual(adRequests, [], 'Browser must not request advertising data or images');
  console.log('Browser login, dashboard and empty sponsor page passed; no advertising requests.');
} finally {
  await browser.close();
}
