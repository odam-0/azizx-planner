import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isDate } from '../netlify/functions/_shared/lib.mjs';

test('only readable date strings are accepted', () => {
  assert.equal(isDate('2027-01-02T10:00:00Z'), true);
  assert.equal(isDate('tomorrow-ish'), false);
  assert.equal(isDate(5), false);
});
