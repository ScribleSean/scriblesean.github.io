import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { funProjects } from "../data/fun-projects";
import { featuredProjects } from "../data/featured-projects";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

// Width and height from a JPEG's start-of-frame marker.
function jpegSize(file: Buffer): { width: number; height: number } {
  assert.equal(file.readUInt16BE(0), 0xffd8, "not a JPEG");
  for (let at = 2; at < file.length;) {
    const marker = file.readUInt16BE(at);
    const length = file.readUInt16BE(at + 2);
    if (marker >= 0xffc0 && marker <= 0xffc3) return { height: file.readUInt16BE(at + 5), width: file.readUInt16BE(at + 7) };
    at += 2 + length;
  }
  throw new Error("no frame size");
}

test("each playful project has a real 16:9 image, one line, and a live link or a result", () => {
  assert.ok(funProjects.length >= 2);
  const slugs = new Set<string>();
  for (const project of funProjects) {
    assert.ok(!slugs.has(project.slug), `${project.slug} twice`);
    slugs.add(project.slug);
    assert.ok(!featuredProjects.some((f) => f.slug === project.slug), `${project.slug} is already a featured project`);
    if (project.href) assert.match(project.href, /^https:\/\/([a-z-]+\.)?arackal\.org\//, `${project.slug}: link should be on arackal.org`);
    else assert.ok(project.stat, `${project.slug}: a card without a link carries a result`);
    assert.ok(project.line.length <= 100 && !project.line.includes("\n"), `${project.slug}: keep it to one short line`);
    assert.ok(project.image.alt.length > 20, `${project.slug}: describe the screenshot`);
    assert.ok(project.image.src.startsWith("/projects/fun/") && project.image.src.endsWith(".jpg"));
    const file = readFileSync(path.join(root, "public", project.image.src));
    assert.ok(file.length < 300_000, `${project.slug}: image is ${file.length} bytes`);
    assert.deepEqual(jpegSize(file), { width: project.image.width, height: project.image.height });
    assert.equal(project.image.width * 9, project.image.height * 16, `${project.slug}: 16:9 like the featured cards`);
  }
});
