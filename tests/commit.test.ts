import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNextVersion, defaultPolicy, validateCommit } from '../src/index.js';

test('validates conventional commits', () => {
  const result = validateCommit('feat: add dashboard', defaultPolicy);
  assert.equal(result.valid, true);
  assert.equal(result.type, 'feat');
  assert.equal(result.impact, 'minor');
});

test('recognizes breaking feat', () => {
  const result = validateCommit('feat!: replace authentication', defaultPolicy);
  assert.equal(result.valid, true);
  assert.equal(result.breaking, true);
  assert.equal(result.impact, 'major');
});

test('recognizes BREAKING CHANGE footer', () => {
  const result = validateCommit('fix: update API\n\nBREAKING CHANGE: endpoint removed', defaultPolicy);
  assert.equal(result.breaking, true);
  assert.equal(result.impact, 'major');
});

test('rejects non-conventional commit', () => {
  const result = validateCommit('Added dashboard', defaultPolicy);
  assert.equal(result.valid, false);
});

test('calculates semantic versions', () => {
  const feat = validateCommit('feat: add dashboard', defaultPolicy);
  const fix = validateCommit('fix: correct tag', defaultPolicy);
  assert.equal(calculateNextVersion('1.2.3', [feat]), '1.3.0');
  assert.equal(calculateNextVersion('1.2.3', [fix]), '1.2.4');
  assert.equal(calculateNextVersion('1.2.3', [
    validateCommit('feat!: replace API', defaultPolicy),
  ]), '2.0.0');
});

test('recognizes performance commits', () => {
  const result = validateCommit('perf: improve repository indexing', defaultPolicy);
  assert.equal(result.valid, true);
  assert.equal(result.type, 'perf');
  assert.equal(result.impact, 'patch');
});
