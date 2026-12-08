// On narrow phones the name and the time-of-day button share the top of the room view.
// Their text must not overlap in any phase, including the widest label, "Golden hour".
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

try {
  for (const width of [320, 360, 375]) {
    for (const phase of ['day', 'golden', 'night']) {
      const context = await browser.newContext({ viewport: { width, height: 720 }, hasTouch: true, isMobile: true });
      await context.addInitScript((p) => localStorage.setItem('sean-time-of-day', p), phase);
      const page = await context.newPage();
      await page.goto(url);
      const toggle = page.getByRole('button', { name: /^Time of day/ });
      await toggle.waitFor({ timeout: 30000 });
      await page.waitForFunction(() => document.fonts.status === 'loaded');
      const boxes = await page.evaluate(() => {
        const box = (r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
        const rect = (el) => box(el.getBoundingClientRect());
        // Measure the text itself, not the header box, so a wide header with short text passes.
        const textRects = (el) => { const range = document.createRange(); range.selectNodeContents(el); return [...range.getClientRects()].map(box); };
        const header = document.querySelector('header');
        return {
          text: [...header.querySelectorAll('h1, p')].flatMap(textRects),
          toggle: rect(document.querySelector('button[aria-label^="Time of day"]')),
          label: document.querySelector('button[aria-label^="Time of day"] span').textContent,
          docWidth: document.documentElement.scrollWidth,
        };
      });
      const where = `${width}px, ${phase} ("${boxes.label}")`;
      assert.ok(boxes.toggle.right <= width, `${where}: the toggle runs off the right edge`);
      assert.ok(boxes.docWidth <= width, `${where}: the page scrolls sideways (${boxes.docWidth}px)`);
      for (const line of boxes.text) assert.ok(!overlap(line, boxes.toggle), `${where}: the name or tagline overlaps the toggle`);
      if (width === 320 && phase === 'golden') await page.screenshot({ path: path.join(process.env.SHOT_DIR || tmpdir(), 'room-header-320-golden.png') });
      await context.close();
    }
  }
  console.log('room header: no overlap at 320, 360 and 375 px in day, golden hour and night');
} finally {
  await browser.close();
}
