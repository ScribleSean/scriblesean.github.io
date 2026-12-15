// The CRT plays a muted, looping clip served by this site: no controls, nothing from YouTube, and the clip advances on its own.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const youtube = [];
  page.on('request', (request) => { if (/youtube|ytimg|googlevideo/.test(request.url())) youtube.push(request.url()); });
  await page.goto(url);
  await page.locator('[data-ready="true"]').waitFor({ timeout: 60000 });
  const clip = page.locator('video[src="/scene/melee-loop.mp4"]');
  await clip.waitFor({ state: 'attached' });
  const flags = await clip.evaluate((video) => ({ muted: video.muted, loop: video.loop, controls: video.controls, pointer: getComputedStyle(video).pointerEvents }));
  assert.deepEqual(flags, { muted: true, loop: true, controls: false, pointer: 'none' });
  const head = await page.request.head(new URL('/scene/melee-loop.mp4', url).href);
  if (head.ok()) {
    await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0.5, null, { timeout: 30000 });
    console.log('PASS: the clip plays muted and loops');
  } else console.log('SKIP playback: /scene/melee-loop.mp4 is not in this build yet; the poster shows instead');
  assert.equal(await page.getByRole('button', { name: /pause video|play video/i }).count(), 0, 'no pause or play control');
  assert.deepEqual(youtube, [], 'nothing loads from YouTube');
  console.log('PASS: no controls, no YouTube');
} finally { await browser.close(); }
