import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextOccurrence } from '../netlify/functions/_shared/lib.mjs';

test('daily and weekly reminders move on by the right number of days', () => {
  assert.equal(nextOccurrence('2026-12-31T10:00:00.000Z', 'daily'), '2027-01-01T10:00:00.000Z');
  assert.equal(nextOccurrence('2027-01-02T10:00:00.000Z', 'weekly'), '2027-01-09T10:00:00.000Z');
});

test('a monthly reminder on the 31st does not skip a shorter month', () => {
  assert.equal(nextOccurrence('2027-01-31T10:00:00.000Z', 'monthly'), '2027-02-28T10:00:00.000Z');
  assert.equal(nextOccurrence('2027-01-15T10:00:00.000Z', 'monthly'), '2027-02-15T10:00:00.000Z');
});
