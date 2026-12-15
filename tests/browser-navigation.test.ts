import test from 'node:test';
import assert from 'node:assert/strict';
import { internalPage, resolveBrowserAddress } from '../lib/browser-navigation';

test('web addresses and search terms resolve to navigable pages', () => {
  assert.equal(resolveBrowserAddress('example.com'), 'https://example.com/');
  assert.equal(resolveBrowserAddress('https://example.com/path?q=1'), 'https://example.com/path?q=1');
  assert.equal(resolveBrowserAddress('/portfolio/'), '/portfolio/');
  const search = new URL(resolveBrowserAddress('gamecube controller'));
  assert.equal(search.searchParams.get('q'), 'gamecube controller');
  assert.equal(search.searchParams.get('igu'), null);
  assert.equal(resolveBrowserAddress('google.com'), 'https://google.com/');
});

test('active URLs and embedded credentials are rejected', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,hi', 'file:///tmp/a', 'https://name:secret@example.com']) {
    assert.throws(() => resolveBrowserAddress(value));
  }
});

test('absolute portfolio addresses reuse the built-in page', () => {
  for (const value of ['https://scriblesean.github.io/portfolio/', 'https://scriblesean.github.io/portfolio', 'scriblesean.github.io/portfolio']) {
    assert.equal(resolveBrowserAddress(value), '/portfolio/');
  }
  assert.equal(resolveBrowserAddress('https://scriblesean.github.io/'), 'https://scriblesean.github.io/');
});

test('the arackal.org portfolio address reuses the built-in page too', () => {
  for (const value of ['https://arackal.org/portfolio/', 'arackal.org/portfolio', 'arackal.org/portfolio/', 'https://www.arackal.org/portfolio']) {
    assert.equal(resolveBrowserAddress(value), '/portfolio/');
  }
  assert.equal(resolveBrowserAddress('https://arackal.org/projects/'), '/portfolio/#work');
});

test('an incomplete address gets a readable message, not the raw URL error', () => {
  assert.throws(() => resolveBrowserAddress('https://'), /complete website address/);
});

test('the site\'s project addresses stay inside the desktop browser', () => {
  assert.equal(resolveBrowserAddress('/projects/'), '/portfolio/#work');
  assert.equal(resolveBrowserAddress('/projects/beeline/'), '/projects/beeline/');
  assert.equal(resolveBrowserAddress('arackal.org/projects/beeline'), '/projects/beeline/');
  assert.equal(resolveBrowserAddress('/portfolio/#contact'), '/portfolio/#contact');
  assert.equal(resolveBrowserAddress('https://arackal.org/'), 'https://arackal.org/');
  assert.deepEqual(internalPage('/portfolio/#work'), { kind: 'portfolio', section: 'work' });
  assert.deepEqual(internalPage('/projects/beeline/'), { kind: 'project', slug: 'beeline' });
  assert.equal(internalPage('https://example.com/'), null);
});
