import assert from "node:assert/strict";
import test from "node:test";
import { pullRequests } from "../data/open-source";

test("each open-source entry is a merged GitHub pull request with a date and one line", () => {
  for (const pr of pullRequests) {
    assert.match(pr.repo, /^[\w.-]+\/[\w.-]+$/, `${pr.url}: repo is owner/name`);
    assert.ok(pr.url.startsWith(`https://github.com/${pr.repo}/pull/`) && /\/pull\/\d+$/.test(pr.url), `${pr.repo}: url is that repo's pull request`);
    assert.match(pr.merged, /^\d{4}-\d{2}-\d{2}$/, `${pr.url}: merged is YYYY-MM-DD`);
    assert.ok(pr.title.trim() && pr.summary.trim() && !pr.summary.includes("\n"), `${pr.url}: title and one-line summary`);
  }
});
