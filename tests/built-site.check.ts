import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { pdfText } from "./pdf-text";

// Checks the exported site in out/ after `next build`: what a visitor's browser and a
// link preview actually receive, not the source that produced it.

const out = path.resolve(fileURLToPath(new URL("../out", import.meta.url)));
assert.ok(existsSync(path.join(out, "index.html")), "out/ is missing: run the build first");
// The address the site is published at. CI sets it on this step; the default is the live site.
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://arackal.org").replace(/\/$/, "");
const origin = new URL(site).origin;

const files = (readdirSync(out, { recursive: true }) as string[]).map((f) => f.split(path.sep).join("/"));
// Error pages (404, _not-found) are not shared or indexed, so they carry no canonical link.
const pages = files.filter((f) => (f === "index.html" || f.endsWith("/index.html")) && !/^(404|_not-found)\//.test(f));
const read = (file: string) => readFileSync(path.join(out, file), "utf8");
const head = (html: string) => html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1] ?? "";
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const decode = (text: string) => text.replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// Every value a <meta name|property="key"> tag in <head> carries, in order.
function metas(html: string, key: string): string[] {
  const values: string[] = [];
  for (const tag of head(html).match(/<meta\b[^>]*>/g) ?? []) {
    if (new RegExp(`\\s(?:name|property)="${escape(key)}"`).test(tag)) values.push(decode(tag.match(/\scontent="([^"]*)"/)?.[1] ?? ""));
  }
  return values;
}
const canonical = (html: string) => head(html).match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/)?.[1];
const title = (html: string) => decode(head(html).match(/<title>([^<]*)<\/title>/)?.[1] ?? "").trim();
const KEYS = ["description", "og:title", "og:description", "og:url", "og:image", "twitter:card", "twitter:title", "twitter:description", "twitter:image"];

// An image a preview points at: on this site, and a real, non-empty file in out/.
function imageProblem(value: string): string | undefined {
  let url: URL;
  try { url = new URL(value); } catch { return `${value} is not a URL`; }
  if (url.origin !== origin) return `${value} is not on ${origin}`;
  const file = path.join(out, decodeURIComponent(url.pathname));
  if (!existsSync(file) || !statSync(file).isFile() || statSync(file).size === 0) return `${value} is not a file in out/`;
}

test("every exported page carries one full, valid link preview", () => {
  assert.ok(pages.length >= 8, `found ${pages.length} pages`);
  const home = read("index.html");
  const problems: string[] = [];
  for (const page of pages) {
    const html = read(page);
    const route = `/${page.replace(/index\.html$/, "")}`;
    if (!title(html)) problems.push(`${route}: no <title>`);
    const value: Record<string, string> = {};
    for (const key of KEYS) {
      const found = metas(html, key);
      if (found.length !== 1) problems.push(`${route}: ${found.length} ${key} tags`);
      if (found.length && !found[0].trim()) problems.push(`${route}: blank ${key}`);
      value[key] = found[0] ?? "";
    }
    if (!["summary", "summary_large_image"].includes(value["twitter:card"])) problems.push(`${route}: twitter:card "${value["twitter:card"]}"`);
    if (value["og:url"] !== `${origin}${route}`) problems.push(`${route}: og:url ${value["og:url"]}, expected ${origin}${route}`);
    if (canonical(html) !== value["og:url"]) problems.push(`${route}: canonical ${canonical(html)} differs from og:url ${value["og:url"]}`);
    for (const key of ["og:image", "twitter:image"]) {
      const problem = value[key] && imageProblem(value[key]);
      if (problem) problems.push(`${route}: ${key} ${problem}`);
    }
    // A subpage that shows the home page's title or description is inheriting the layout's tags.
    if (route !== "/") {
      for (const key of ["description", "og:title", "og:description", "twitter:title", "twitter:description"]) {
        if (value[key] && value[key] === metas(home, key)[0]) problems.push(`${route}: ${key} is the home page's`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test("canonical URLs, the sitemap and robots.txt name the published site", () => {
  for (const page of pages) assert.equal(new URL(canonical(read(page)) ?? "about:blank").origin, origin, `${page} canonical is not on ${origin}`);
  const sitemapUrls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(sitemapUrls.length >= 8);
  for (const url of sitemapUrls) assert.equal(new URL(url).origin, origin, `sitemap lists ${url}`);
  assert.match(read("robots.txt"), new RegExp(`^Sitemap: ${escape(origin)}/sitemap\\.xml$`, "m"));
});

// A phone number in the 555-01xx range is fictional and fine.
const PHONE = /(?<![\w-])(?:\+?1[ .-]?)?\(\d{3}\)[ .-]?\d{3}[ .-]?\d{4}|(?<![\w.-])\d{3}[ .-]\d{3}[ .-]\d{4}(?![\w-])/g;

test("exported text and PDFs hold no phone numbers or local paths", () => {
  const problems: string[] = [];
  for (const file of files.filter((f) => /\.(html|js|css|txt|xml|json|pdf)$/.test(f))) {
    const text = file.endsWith(".pdf") ? pdfText(readFileSync(path.join(out, file))) : read(file);
    // pdfText returns "" for a PDF it can't read, which would pass unscanned.
    if (file.endsWith(".pdf") && !text.includes("Sean Arackal")) problems.push(`${file}: no readable text, so it can't be scanned`);
    const phones = (text.match(PHONE) ?? []).filter((n) => !/555\D?01\d\d$/.test(n));
    if (phones.length) problems.push(`${file}: phone number ${phones[0]}`);
    const local = text.match(/\/Users\/[A-Za-z][^/\s"'`]*\/|\/home\/[a-z][^/\s"'`]*\/|~\/Developer\b/);
    if (local) problems.push(`${file}: local path ${local[0]}`);
  }
  assert.deepEqual(problems, []);
});
