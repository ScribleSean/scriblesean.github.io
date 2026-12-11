// Keyboard focus on a project card draws one ring, on the card's edge, not a second one around the link text.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const problems = [];
try {
  for (const route of ['/projects/', '/portfolio/']) {
    for (const name of ['Observatory', 'Play Country Race']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      await page.goto(base + route);
      const link = page.locator('a', { hasText: name }).first();
      await link.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      const r = await link.evaluate((a) => {
        const card = a.closest('li');
        return { focused: a.matches(':focus-visible'), link: getComputedStyle(a).outlineStyle, card: getComputedStyle(card).outlineStyle };
      });
      if (!r.focused) problems.push(`${route} ${name}: link did not take keyboard focus`);
      if (r.link !== 'none') problems.push(`${route} ${name}: link draws its own ring (${r.link})`);
      if (r.card === 'none') problems.push(`${route} ${name}: card draws no ring`);
      await page.close();
    }
  }
  assert.deepEqual(problems, []);
  console.log('PASS: a focused card shows one ring, on the card');
} finally { await browser.close(); }
