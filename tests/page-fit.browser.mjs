// The 2D pages fit phones: every top-bar link stays inside the page margin and stays visible, nothing scrolls
// sideways, and the prototype's side-work column lines up with the card beside it.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.TEST_URL || 'http://127.0.0.1:3124';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const problems = [];

try {
  for (const width of [320, 361, 375, 390, 414, 561, 580, 600, 620, 641, 660, 680, 700, 720, 721, 760]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    // Pin golden hour: its time-button label is the widest.
    await page.addInitScript(() => localStorage.setItem('sean-time-of-day', 'golden'));
    for (const route of ['/portfolio/', '/projects/', '/prototype/']) {
      await page.goto(base + route);
      const r = await page.evaluate(() => {
        const header = document.querySelector('header');
        const inner = header.querySelector('nav')?.parentElement ?? header;
        const cs = getComputedStyle(inner);
        const edge = inner.getBoundingClientRect().right - parseFloat(cs.paddingRight);
        const links = [...header.querySelectorAll('a, button')].map((a) => ({ text: a.textContent.trim(), right: a.getBoundingClientRect().right, shown: a.getClientRects().length > 0 }));
        return { edge, links, scroll: document.documentElement.scrollWidth, width: document.documentElement.clientWidth };
      });
      if (r.scroll > r.width) problems.push(`${route} ${width}: page scrolls sideways (${r.scroll} > ${r.width})`);
      for (const link of r.links) {
        if (!link.shown) problems.push(`${route} ${width}: "${link.text}" is hidden`);
        else if (link.right > r.edge + 0.5) problems.push(`${route} ${width}: "${link.text}" ends at ${Math.round(link.right)}, past the margin at ${Math.round(r.edge)}`);
      }
      if (route !== '/prototype/' && width === 720) {
        // The Play links use the same accent as the featured cards' links, not the page's plain link color.
        const colors = await page.evaluate(() => {
          const play = [...document.querySelectorAll('a')].find((a) => a.textContent.startsWith('Play Country Race'));
          const demo = [...document.querySelectorAll('a')].find((a) => a.textContent.startsWith('Try the demo'));
          const plain = document.querySelector('header a');
          return { play: play && getComputedStyle(play).color, demo: demo && getComputedStyle(demo).color, plain: getComputedStyle(plain).color };
        });
        if (!colors.play || colors.play !== colors.demo || colors.play === colors.plain) problems.push(`${route}: Play link color ${colors.play}, featured link ${colors.demo}, plain link ${colors.plain}`);
      }
      if (route === '/prototype/') {
        const s = await page.evaluate(() => {
          const card = [...document.querySelectorAll('article')].find((a) => a.textContent.includes('Repurposing an iPad'));
          const side = card.nextElementSibling;
          const cardLabel = card.firstElementChild.firstElementChild;
          const sideLabel = side.querySelector('article > :first-child');
          return { cardTop: cardLabel.getBoundingClientRect().top - card.getBoundingClientRect().top, sideTop: sideLabel.getBoundingClientRect().top - side.getBoundingClientRect().top,
            cardLeft: cardLabel.getBoundingClientRect().left, sideLeft: sideLabel.getBoundingClientRect().left, cardSize: getComputedStyle(cardLabel).fontSize, sideSize: getComputedStyle(sideLabel).fontSize, stacked: side.getBoundingClientRect().top >= card.getBoundingClientRect().bottom };
        });
        if (s.stacked && Math.abs(s.cardLeft - s.sideLeft) > 1.5) problems.push(`/prototype/ ${width}: side-work label starts at ${Math.round(s.sideLeft)}px, the card's at ${Math.round(s.cardLeft)}px`);
        if (!s.stacked && Math.abs(s.cardTop - s.sideTop) > 1.5) problems.push(`/prototype/ ${width}: side-work label sits ${Math.round(s.sideTop)}px down, the card's at ${Math.round(s.cardTop)}px`);
        if (s.cardSize !== s.sideSize) problems.push(`/prototype/ ${width}: side-work label ${s.sideSize}, card label ${s.cardSize}`);
      }
    }
    await page.close();
  }
  assert.deepEqual(problems, []);
  console.log('PASS: top-bar links fit and show on /portfolio/, /projects/ and /prototype/ from 320 to 760 px (golden hour, the widest time label); side-work lines up');
} finally { await browser.close(); }
