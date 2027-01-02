import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedIds, guarded, ownerOf } from '../netlify/functions/_shared/lib.mjs';

process.env.TELEGRAM_CHAT_ID = '1, 2';
process.env.PLANNER_KEY = 'test-key';
const call = (headers) => guarded(async (req, user) => new Response(user))(new Request('http://localhost/', { headers }));

test('the access list is read and its first person is the owner', () => {
  assert.deepEqual(allowedIds(), ['1', '2']);
  assert.equal(ownerOf({}), '1');
  assert.equal(ownerOf({ ownerId: '2' }), '2');
});

test('requests without a valid key are refused', async () => {
  assert.equal((await call({})).status, 401);
  assert.equal((await call({ 'x-planner-key': 'wrong' })).status, 401);
  assert.equal(await (await call({ 'x-planner-key': 'test-key' })).text(), '1');
});
