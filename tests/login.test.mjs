import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { guarded } from '../netlify/functions/_shared/lib.mjs';

process.env.TELEGRAM_CHAT_ID = '1';
process.env.TELEGRAM_BOT_TOKEN = 'test-token';
function signed(id, date = Math.floor(Date.now() / 1000)) {
  const p = new URLSearchParams({ auth_date: String(date), user: JSON.stringify({ id }) });
  const key = createHmac('sha256', 'WebAppData').update('test-token').digest();
  p.set('hash', createHmac('sha256', key).update([...p].map(([k, v]) => k + '=' + v).sort().join('\n')).digest('hex'));
  return p.toString();
}
const status = async (data) => (await guarded(async () => new Response('ok'))(new Request('http://localhost/', { headers: { 'x-telegram-init-data': data } }))).status;

test('a fresh Telegram signature of an allowed person is accepted', async () => assert.equal(await status(signed(1)), 200));
test('a person outside the access list is refused', async () => assert.equal(await status(signed(9)), 403));
test('an old or changed signature is refused', async () => {
  assert.equal(await status(signed(1, 1000)), 401);
  assert.equal(await status(signed(1).replace('auth_date=', 'auth_date=1')), 401);
});
