import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampInt } from '../netlify/functions/_shared/lib.mjs';

test('numbers stay inside the limits and bad input gets the fallback', () => {
  assert.equal(clampInt('500', 1, 100, 5), 100);
  assert.equal(clampInt(-3, 1, 100, 5), 1);
  assert.equal(clampInt('abc', 1, 100, 5), 5);
});
