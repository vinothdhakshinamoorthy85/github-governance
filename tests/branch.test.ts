import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultPolicy, validateBranch } from '../src/index.js';

test('accepts allowed branch prefixes', () => {
  assert.equal(validateBranch('feature/dashboard', defaultPolicy).valid, true);
  assert.equal(validateBranch('bugfix/release-tag', defaultPolicy).valid, true);
  assert.equal(validateBranch('release/1.5.0', defaultPolicy).valid, true);
});

test('accepts protected default branches', () => {
  assert.equal(validateBranch('main', defaultPolicy).valid, true);
  assert.equal(validateBranch('master', defaultPolicy).valid, true);
});

test('rejects unknown branch prefix', () => {
  assert.equal(validateBranch('dashboard', defaultPolicy).valid, false);
});
