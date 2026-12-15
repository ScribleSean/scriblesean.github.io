// If the clip can't load, the CRT keeps its still poster with no notice over it, and the screen still enters the desktop.
// With reduced motion the clip stays paused on its first frame.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.route(/melee-loop\.mp4/, (route) => route.fulfill({ status: 404, body: '' }));
    const page = await context.newPage();
    await page.goto(url);
    await page.locator('[data-ready="true"]').waitFor({ timeout: 60000 });
    await page.waitForTimeout(2000);
    assert.equal(await page.locator('video').evaluate((video) => getComputedStyle(video).opacity), '0', 'a clip that never played stays hidden');
    assert(await page.locator('img[src="/scene/melee-poster.jpg"]').isVisible(), 'the poster shows');
    await page.getByRole('button', { name: 'Go to the desk' }).click();
    await page.waitForFunction(() => document.querySelector('main').dataset.camera === 'desk');
    await page.getByRole('button', { name: 'Enter the CRT', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('main').dataset.camera === 'entered');
    console.log('PASS: a missing clip leaves the poster, and the screen still enters');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(url);
    await page.locator('[data-ready="true"]').waitFor({ timeout: 60000 });
    await page.waitForTimeout(3000);
    assert.equal(await page.locator('video').evaluate((video) => video.paused), true, 'reduced motion: the clip stays paused');
    console.log('PASS: reduced motion keeps the clip paused');
    await context.close();
  }
} finally { await browser.close(); }
