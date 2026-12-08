import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// Checks the exported site in out/ after `next build`: what a visitor's browser and a
// link preview actually receive, not the source that produced it.

const out = path.resolve(fileURLToPath(new URL("../out", import.meta.url)));
assert.ok(existsSync(path.join(out, "index.html")), "out/ is missing: run the build first");

const files = (readdirSync(out, { recursive: true }) as string[]).map((f) => f.split(path.sep).join("/"));
// Error pages (404, _not-found) are not shared or indexed, so they carry no canonical link.
const pages = files.filter((f) => (f === "index.html" || f.endsWith("/index.html")) && !/^(404|_not-found)\//.test(f));
const read = (file: string) => readFileSync(path.join(out, file), "utf8");

function meta(html: string, key: string): string | undefined {
  for (const tag of html.match(/<meta\b[^>]*>/g) ?? []) {
    if (new RegExp(`(?:name|property)="${key}"`).test(tag)) return tag.match(/content="([^"]*)"/)?.[1];
  }
}
const canonical = (html: string) => html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1];

test("every exported page carries a full link preview", () => {
  assert.ok(pages.length >= 8, `found ${pages.length} pages`);
  const problems: string[] = [];
  for (const page of pages) {
    const html = read(page);
    const route = `/${page.replace(/index\.html$/, "")}`;
    const want = (key: string) => { if (!meta(html, key)) problems.push(`${route}: no ${key}`); };
    ["description", "og:title", "og:description", "og:url", "og:image", "twitter:card", "twitter:title", "twitter:description", "twitter:image"].forEach(want);
    const url = meta(html, "og:url");
    if (url && new URL(url).pathname !== route) problems.push(`${route}: og:url points at ${url}`);
    if (canonical(html) !== url) problems.push(`${route}: canonical ${canonical(html)} differs from og:url ${url}`);
    const image = meta(html, "og:image");
    if (image && !existsSync(path.join(out, new URL(image).pathname))) problems.push(`${route}: og:image ${image} is not in out/`);
  }
  assert.deepEqual(problems, []);
});

test("canonical URLs, the sitemap and robots.txt name one site", () => {
  const origins = new Set(pages.map((page) => new URL(canonical(read(page)) ?? "about:blank").origin));
  assert.equal(origins.size, 1, `pages disagree on the site: ${[...origins].join(", ")}`);
  const [origin] = origins;
  const sitemapUrls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(sitemapUrls.length >= 8);
  for (const url of sitemapUrls) assert.equal(new URL(url).origin, origin, `sitemap lists ${url}`);
  assert.match(read("robots.txt"), new RegExp(`Sitemap: ${origin}/sitemap.xml`));
});

// A phone number in the 555-01xx range is fictional and fine.
const PHONE = /(?<![\w-])(?:\+?1[ .-]?)?\(\d{3}\)[ .-]?\d{3}[ .-]?\d{4}|(?<![\w.-])\d{3}[ .-]\d{3}[ .-]\d{4}(?![\w-])/g;

test("exported text files hold no phone numbers or local paths", () => {
  const problems: string[] = [];
  for (const file of files.filter((f) => /\.(html|js|css|txt|xml|json)$/.test(f))) {
    const text = read(file);
    const phones = (text.match(PHONE) ?? []).filter((n) => !/555\D?01\d\d$/.test(n));
    if (phones.length) problems.push(`${file}: phone number ${phones[0]}`);
    const local = text.match(/\/Users\/[A-Za-z][^/\s"'`]*\/|\/home\/[a-z][^/\s"'`]*\/|~\/Developer\b/);
    if (local) problems.push(`${file}: local path ${local[0]}`);
  }
  assert.deepEqual(problems, []);
});
