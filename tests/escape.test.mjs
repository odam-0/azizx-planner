import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml } from '../netlify/functions/_shared/lib.mjs';

test('special characters are escaped for Telegram HTML', () => {
  assert.equal(escapeHtml('<b>a & b</b>'), '&lt;b&gt;a &amp; b&lt;/b&gt;');
});
