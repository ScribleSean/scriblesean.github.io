// The room's Projects and Portfolio links open the site in the CRT's browser, like Contact opens Messages,
// and the site's own links (project cards) stay in that browser too.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const address = (page) => page.getByRole('textbox', { name: 'Search or enter website address' }).inputValue();
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812, isMobile: true, hasTouch: true }]) {
    const { isMobile = false, hasTouch = false, ...size } = viewport;
    const context = await browser.newContext({ viewport: size, isMobile, hasTouch });
    await context.route(/melee-loop\.mp4/, (route) => route.fulfill({ status: 404, body: '' }));
    const page = await context.newPage();
    await page.goto(url);
    await page.locator('[data-ready="true"]').waitFor({ timeout: 60000 }).catch(() => {});
    const start = page.url();
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await page.getByRole('heading', { name: 'Projects', level: 2 }).waitFor({ timeout: 20000 });
    assert.equal(new URL(page.url()).pathname, new URL(start).pathname, 'Projects stays on the home page');
    assert.equal(await address(page), 'arackal.org/portfolio/#work');
    await page.locator('[data-desktop-window="chrome"] a[href="/projects/observatory/"]').first().click();
    await page.getByRole('heading', { name: 'Observatory', level: 1 }).waitFor({ timeout: 20000 });
    assert.equal(await address(page), 'arackal.org/projects/observatory/');
    await page.getByRole('link', { name: 'All projects' }).click();
    assert.equal(await address(page), 'arackal.org/portfolio/#work');
    await page.getByRole('button', { name: 'Browser back' }).click();
    assert.equal(await address(page), 'arackal.org/projects/observatory/');
    assert.equal(context.pages().length, 1, 'no new tabs');
    console.log(`PASS ${size.width}px: Projects, a project page and All projects stay in the CRT`);
    await context.close();
  }
} finally { await browser.close(); }
