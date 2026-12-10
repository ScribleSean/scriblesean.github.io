import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { featured, featuredProjects, projectPages } from "../data/featured-projects";
import { validateProjectFilm, validateProjectSections } from "../lib/project-validation";
import { scrub } from "../scripts/portfolio-agent/gather.mjs";


const root = path.resolve(__dirname, "..");
const configPath = path.join(root, "portfolio-agent.config.json");
const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, "utf8")) : null;
const noConfig = !config && "no local portfolio-agent.config.json";
const rawDraft = readFileSync(path.join(root, "data/featured-projects.json"), "utf8");

test("the draft follows the config's projects and order", { skip: noConfig }, () => {
  assert.deepEqual(featuredProjects.map((p) => p.slug), config.projects.map((p: { slug: string }) => p.slug));
  assert.equal(new Set(featuredProjects.map((p) => p.slug)).size, featuredProjects.length);
  assert.match(featured.checkedThrough, /^\d{4}-\d{2}-\d{2}$/);
});

test("every project page has its content and every image exists", () => {
  for (const project of projectPages) {
    validateProjectSections(project);
    for (const field of ["name", "verb", "kind", "status", "tagline", "summary"] as const) {
      assert.ok(project[field]?.trim(), `${project.slug}: missing ${field}`);
    }
    assert.ok(project.sections?.length, `${project.slug}: needs at least one section`);
    assert.ok(project.icon || project.mark, `${project.slug}: needs an icon or mark`);
    validateProjectFilm(project);
    assert.ok(project.film || project.hero || project.heroPlaceholder, `${project.slug}: needs a film, a hero image or a placeholder`);
    const film = project.film && [project.film.src, project.film.loop, project.film.poster];
    const images = [project.icon, project.card, project.hero?.light, project.hero?.dark, ...(film ?? []), ...(project.gallery ?? []).flatMap((g) => [g.src, g.darkSrc])];
    for (const src of images.filter(Boolean) as string[]) {
      assert.ok(src.startsWith(`/projects/${project.slug}/`), `${project.slug}: ${src} should live in public/projects/${project.slug}/`);
      assert.ok(existsSync(path.join(root, "public", src)), `${project.slug}: ${src} is missing`);
    }
    for (const link of project.connects ?? []) {
      assert.notEqual(link.slug, project.slug);
      assert.ok(projectPages.some((p) => p.slug === link.slug), `${project.slug}: connects to unknown ${link.slug}`);
    }
  }
});

const rawPublicRepos = readFileSync(path.join(root, "data/public-repos.json"), "utf8");
const publicRepos: string[] = JSON.parse(rawPublicRepos);

function repoOf(href: string) {
  const url = new URL(href);
  if (url.hostname === "github.com") return url.pathname.match(/^\/ScribleSean\/([^/]+)\/?$/i)?.[1]?.toLowerCase();
  if (url.hostname === "scriblesean.github.io" || url.hostname === "arackal.org") return url.pathname.split("/")[1]?.toLowerCase() || undefined;
  // Sites with their own arackal.org subdomain, by repo.
  const subdomains: Record<string, string> = { "observatory.arackal.org": "observatory", "cube-type.arackal.org": "cube-type", "cube.arackal.org": "cube-race", "country.arackal.org": "country-race-game" };
  if (subdomains[url.hostname]) return subdomains[url.hostname];
  return undefined;
}

test("links appear only for public repos", () => {
  for (const project of featuredProjects) {
    for (const link of project.links ?? []) {
      const repo = repoOf(link.href);
      assert.ok(repo, `${project.slug}: ${link.href} is not a GitHub repo or Pages link`);
      assert.ok(publicRepos.includes(repo), `${project.slug}: ${repo} is not in data/public-repos.json`);
    }
  }
});

test("every listed public repo is public in the config", { skip: noConfig }, () => {
  for (const name of publicRepos) {
    const entry = config.projects.find((p: { slug: string; links?: Record<string, string> }) =>
      p.slug === name || Object.values(p.links ?? {}).some((href) => repoOf(href) === name));
    assert.ok(entry, `${name} is in data/public-repos.json but not in the config`);
    assert.equal(entry.public, true, `${name} is in data/public-repos.json but private in the config`);
  }
});

test("links match the config", { skip: noConfig }, () => {
  for (const project of featuredProjects) {
    const entry = config.projects.find((p: { slug: string }) => p.slug === project.slug);
    const allowed = Object.values(entry.links ?? {});
    for (const link of project.links ?? []) {
      assert.ok(entry.public, `${project.slug} is private but has a link`);
      assert.ok(allowed.includes(link.href), `${project.slug}: ${link.href} is not in the config`);
    }
  }
});

test("the teaser says nothing about the private project", () => {
  for (const teaser of featuredProjects.filter((p) => p.teaser)) {
    for (const field of ["icon", "film", "hero", "sections", "gallery", "highlights", "connects", "stack", "links", "tagline", "kind"] as const) {
      assert.equal(teaser[field], undefined, `teaser must not have ${field}`);
    }
    assert.ok(teaser.summary.length < 120);
    assert.doesNotMatch(teaser.summary, /media|video|music|photo|stream/i);
  }
});

test("the draft holds no private details and follows the writing style", () => {
  const banned: [RegExp, string][] = [
    [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, "an email address"],
    [/\/Users\/|~\/|Developer\//, "a local path"],
    [/claude\/[a-z-]+-[0-9a-f]{6}/i, "a branch name"],
    [/—/, "an em dash"],
    [/\b(honestly|genuinely|seamless(ly)?|cutting-edge|revolutionary)\b/i, "filler wording"],
  ];
  for (const [pattern, what] of banned) assert.doesNotMatch(rawDraft, pattern, `draft contains ${what}`);
  assert.ok(!featuredProjects.some((p) => /voice\s*control/i.test(p.name)), "VoiceControl is part of Beeline, not its own project");
});

test("the config names no private list and teasers have no repo", { skip: noConfig }, () => {
  assert.equal(config.blockedPaths, undefined, "blocked folders belong in the local private list");
  for (const teaser of config.projects.filter((p: { teaser?: boolean }) => p.teaser)) assert.equal(teaser.repo, undefined);
});

const privatePath = path.join(root, "portfolio-agent.private.json");
const privateList = existsSync(privatePath) ? JSON.parse(readFileSync(privatePath, "utf8")) : null;

test("private projects and folders never reach the site", { skip: (!privateList && "no local private list") || noConfig }, () => {
  const names: string[] = privateList.privateNames ?? [];
  const blocked: string[] = privateList.blockedPaths ?? [];
  const folderWords = [...(privateList.dropLinesWith ?? []), ...blocked.map((b) => path.basename(b.replace(/\/+$/, "")))];
  const publicFiles = [
    rawDraft,
    rawPublicRepos,
    readFileSync(configPath, "utf8"),
    ...readdirSync(path.join(root, "public/projects")),
  ].join("\n");
  for (const name of names) {
    assert.doesNotMatch(publicFiles, new RegExp(name.replace(/\s+/g, "\\s*"), "i"), `"${name}" is private`);
  }
  for (const word of folderWords) {
    assert.ok(!rawDraft.toLowerCase().includes(word.toLowerCase()), "draft names a blocked folder");
  }
  for (const project of config.projects) {
    assert.ok(!blocked.some((b) => project.repo?.startsWith(b)), `${project.slug} points into a blocked folder`);
  }
});

test("gathered sources are scrubbed of private details", () => {
  const text = scrub("Call +1 (774) 555-0123 on 2026-10-21 (#272).\nSee ~/Developer/private-notes/x\nPath /Users/someone/Developer/app, mail me@example.com, key ghp_abcdefghijklmnopqrstuv", [], ["private-notes"]);
  assert.equal(text, "Call [number] on 2026-10-21 (#272).\nPath ~/Developer/app, mail [email], key [secret]");
});
