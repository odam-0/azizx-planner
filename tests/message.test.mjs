import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildNotifyText } from '../netlify/functions/_shared/lib.mjs';

test('a message shows the priority and the escaped text', () => {
  assert.equal(buildNotifyText({ kind: 'todo', pri: 'muhim', text: 'a<b', recurrence: 'once' }, 'en'), '🟡 Important: to-do\n<b>a&lt;b</b>');
});

test('a repeating reminder shows its progress', () => {
  const rec = { kind: 'reminder', pri: 'oddiy', text: 'x', recurrence: 'persist', firedCount: 2, repeatCount: 5, repeatIntervalSec: 300 };
  assert.match(buildNotifyText(rec, 'en'), /2 of 5, every 5 min/);
});
