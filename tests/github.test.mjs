import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countFor } from '../netlify/functions/github-check.mjs';

const html = '<td id="d1" data-date="2027-01-01"></td><td id="d2" data-date="2027-01-02"></td>'
  + '<tool-tip for="d1">1,032 contributions</tool-tip><tool-tip for="d2">No contributions</tool-tip>';

test('the number of a day is read from the calendar', () => {
  assert.equal(countFor(html, '2027-01-01'), 1032);
  assert.equal(countFor(html, '2027-01-02'), 0);
  assert.equal(countFor('<p>changed page</p>', '2027-01-02'), null);
});
