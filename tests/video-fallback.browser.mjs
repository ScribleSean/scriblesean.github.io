// When YouTube can't play, the CRT shows "Watch the original" and that link takes the click, not the CRT button under it.
// With reduced motion the video stays paused, so nothing loads from YouTube until the visitor presses "Play video".
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

try {
  // 1. YouTube blocked: the notice link is on top at the desk and in the room.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // Block the player; answer the link's own page locally so the popup never depends on the network.
    await context.route(/youtube\.com\/(iframe_api|embed)|youtube-nocookie|ytimg|googlevideo/, (route) => route.abort());
    await context.route(/youtu\.be\//, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>original</title>' }));
    const page = await context.newPage();
    await page.goto(url);
    await page.locator('[data-ready="true"]').waitFor({ timeout: 60000 });
    const link = page.getByRole('link', { name: 'Watch the original ↗' });
    await link.waitFor({ timeout: 20000 });
    const linkOnTop = () => link.evaluate((a) => {
      const r = a.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return a === hit || a.contains(hit);
    });
    assert(await linkOnTop(), 'room: the link is the top element at its center');
    await page.getByRole('button', { name: 'Go to the desk' }).click();
    await page.waitForFunction(() => document.querySelector('main').dataset.camera === 'desk');
    await page.waitForTimeout(2500);
    assert(await linkOnTop(), 'desk: the link is the top element at its center');
    await page.screenshot({ path: path.join(process.env.SHOT_DIR || tmpdir(), 'video-fallback-desk.png') });
    const box = await link.boundingBox();
    const [popup] = await Promise.all([
      page.waitForEvent('popup', { timeout: 10000 }),
      page.mouse.click(box.x + box.width / 2, box.y + box.height / 2),
    ]);
    assert.equal(await link.getAttribute('href'), 'https://youtu.be/TFmpEWb0Nqk?t=17');
    await popup.waitForLoadState();
    assert.match(popup.url(), /youtu\.be\/TFmpEWb0Nqk/, 'the click opens the original video');
    await popup.close();
    assert.equal(await page.locator('main').getAttribute('data-camera'), 'desk', 'clicking the link does not enter the CRT');
    // Clicking the screen away from the notice still enters the desktop.
    await page.getByRole('button', { name: 'Enter the CRT', exact: true }).click({ position: { x: 40, y: 40 } });
    await page.waitForFunction(() => document.querySelector('main').dataset.camera === 'entered');
    console.log('PASS: blocked video link opens the original; the rest of the screen still enters');
    await context.close();
  }

  // 2. Reduced motion: no YouTube request until "Play video".
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const youtube = [];
    page.on('request', (request) => { if (/youtube/.test(request.url())) youtube.push(request.url()); });
    await page.goto(url);
    await page.locator('[data-ready="true"]').waitFor({ timeout: 60000 });
    await page.waitForTimeout(4000);
    assert.deepEqual(youtube, [], 'reduced motion: nothing loads from YouTube on its own');
    await Promise.all([
      page.waitForRequest(/youtube\.com\/iframe_api/, { timeout: 10000 }),
      page.getByRole('button', { name: 'Play video' }).click(),
    ]);
    console.log('PASS: reduced motion loads YouTube only after Play video');
    await context.close();
  }
} finally { await browser.close(); }
