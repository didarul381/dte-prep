import test from 'node:test';
import assert from 'node:assert/strict';
import { message, validSub, validTime, validTz } from './remind.mjs';
import { handleApi, runReminders } from './service.mjs';

const K = { p256dh: 'B'.repeat(87), auth: 'a'.repeat(22) };
const sub = (n = 1) => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/' + n, keys: K });
const at = s => new Date(s + '+06:00');
const rec = o => ({ sub: sub(), time: '20:00', tz: 'Asia/Dhaka', since: '2027-01-01', last: null, sent: null, ...o });
function memory() {
  const m = new Map(); let v = 0;
  return {
    m, async getWithMetadata(k) { const x = m.get(k); return x ? { data: structuredClone(x.data), etag: x.etag } : null; },
    async get(k) { return structuredClone(m.get(k)?.data ?? null); }, async delete(k) { m.delete(k); },
    async list() { return { blobs: [...m.keys()].map(key => ({ key })) }; },
    async setJSON(k, data, o = {}) { const x = m.get(k); if ((o.onlyIfNew && x) || (o.onlyIfMatch && x?.etag !== o.onlyIfMatch)) return { modified: false }; m.set(k, { data: structuredClone(data), etag: 'e' + ++v }); return { modified: true }; },
  };
}
const post = (body, d) => handleApi(new Request('https://x/api/push', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }), { publicKey: 'pk', ...d });

test('sends only at the chosen local time', () => {
  assert.equal(message(rec(), at('2027-01-01T19:30')), null);
  assert.ok(message(rec(), at('2027-01-01T20:00')));
  assert.ok(message(rec(), at('2027-01-01T20:30')));
  assert.equal(message(rec(), at('2027-01-01T21:00')), null);
  assert.ok(message(rec({ tz: 'America/New_York' }), new Date('2027-01-02T01:00Z')));
});
test('silent after practice or when already sent today', () => {
  assert.equal(message(rec({ last: '2027-01-01' }), at('2027-01-01T20:00')), null);
  assert.equal(message(rec({ sent: '2027-01-01' }), at('2027-01-01T20:00')), null);
  assert.ok(message(rec({ last: '2027-01-01', sent: '2027-01-01' }), at('2027-01-02T20:00')));
});
test('wording by days away, then stops, then starts again', () => {
  const t = d => message(rec({ last: '2027-01-01' }), at(`2027-01-0${d}T20:00`))?.title;
  assert.match(t(2), /আজকের/); assert.match(t(3), /আজকের/); assert.match(t(4), /^3 দিন/); assert.match(t(7), /^6 দিন/); assert.match(t(8), /এক সপ্তাহ/); assert.equal(t(9), undefined);
  assert.ok(message(rec({ last: '2027-01-20' }), at('2027-01-21T20:00')));
  assert.match(message(rec({ last: '2026-11-01' }), at('2027-01-01T20:00')).title, /আজকের/);   // new subscriber after a long break
});
test('rejects bad input and foreign addresses', () => {
  assert.ok(validSub(sub()));
  for (const e of ['http://fcm.googleapis.com/x', 'https://evil.com/x', 'https://fcm.googleapis.com.evil.com/x', 'https://127.0.0.1/x', 'https://fcm.googleapis.com:8080/x', 'nope']) assert.equal(validSub({ endpoint: e, keys: K }), null, e);
  assert.equal(validSub({ endpoint: sub().endpoint }), null);
  assert.equal(validTime('20:15'), null); assert.equal(validTime('25:00'), null); assert.equal(validTz('Mars/Base'), null);
});
test('api: on, done, off', async () => {
  const store = memory(), now = at('2027-01-01T10:00'), d = { store, now };
  assert.equal((await handleApi(new Request('https://x/api/push'), {})).status, 503);
  assert.equal((await post('{', d)).status, 400);
  assert.equal((await post('x'.repeat(5000), d)).status, 413);
  assert.equal((await post({ do: 'done', sub: sub(), day: '2027-01-01' }, d)).status, 404);
  assert.equal((await post({ do: 'on', sub: sub(), time: '20:00', tz: 'Asia/Dhaka' }, d)).status, 200);
  await post({ do: 'done', sub: sub(), day: '2027-01-01' }, d);
  await post({ do: 'done', sub: sub(), day: '2026-12-01' }, d);
  await post({ do: 'on', sub: sub(), time: '21:00', tz: 'Asia/Dhaka' }, d);
  assert.equal(store.m.size, 1);
  const r = [...store.m.values()][0].data;
  assert.equal(r.last, '2027-01-01'); assert.equal(r.time, '21:00');
  assert.deepEqual(Object.keys(r).sort(), ['last', 'sent', 'since', 'sub', 'time', 'tz']);
  await post({ do: 'off', sub: sub() }, d);
  assert.equal(store.m.size, 0);
});
test('run: right people once, dead addresses removed, one failure does not stop the rest', async () => {
  const store = memory(), on = at('2027-01-01T10:00'), now = at('2027-01-01T20:00'), got = [];
  for (let i = 1; i <= 50; i++) await post({ do: 'on', sub: sub(i), time: i <= 40 ? '20:00' : '08:00', tz: 'Asia/Dhaka', last: i <= 10 ? '2027-01-01' : null }, { store, now: on });
  const send = async (s, m) => { const n = +s.endpoint.split('/').pop(); if (n === 11) throw Object.assign(new Error(), { statusCode: 410 }); if (n === 12) throw new Error('network'); got.push(n); };
  assert.deepEqual(await runReminders({ store, send, now }), { checked: 50, sent: 28, removed: 1, failed: 1 });
  assert.equal((await runReminders({ store, send, now: at('2027-01-01T20:30') })).sent, 0);
  assert.equal(new Set(got).size, 28);
});
test('practice reported during a run stops the reminder', async () => {
  const store = memory(), now = at('2027-01-01T20:00');
  await post({ do: 'on', sub: sub(), time: '20:00', tz: 'Asia/Dhaka' }, { store, now });
  const real = store.getWithMetadata; let first = true;
  store.getWithMetadata = async (...a) => { const x = await real(...a); if (first) { first = false; await post({ do: 'done', sub: sub(), day: '2027-01-01' }, { store, now }); } return x; };
  assert.equal((await runReminders({ store, now, send: async () => assert.fail('must not send') })).sent, 0);
});
test('trial notification is limited', async () => {
  const store = memory(), now = at('2027-01-01T10:00'); let n = 0; const d = { store, now, send: async () => { n++; } };
  await post({ do: 'on', sub: sub(), time: '20:00', tz: 'Asia/Dhaka' }, d);
  assert.equal((await post({ do: 'try', sub: sub() }, d)).status, 200);
  assert.equal((await post({ do: 'try', sub: sub() }, d)).status, 429);
  assert.equal(n, 1);
});
test('the real setup and packages load, and a message is encrypted and signed', async () => {
  const webpush = await import('web-push'), { createECDH, randomBytes } = await import('node:crypto');
  const { setup } = await import('./setup.mjs'), { config: api } = await import('../functions/push.mjs'), { config: cron } = await import('../functions/remind.mjs');
  assert.equal(api.path, '/api/push'); assert.equal(cron.schedule, '*/30 * * * *');
  assert.equal(setup().publicKey, null);
  const k = webpush.generateVAPIDKeys(), c = createECDH('prime256v1'); c.generateKeys();
  assert.equal(typeof webpush.sendNotification, 'function');
  const d = webpush.generateRequestDetails({ endpoint: sub().endpoint, keys: { p256dh: c.getPublicKey('base64url'), auth: randomBytes(16).toString('base64url') } }, 'বাংলা', { vapidDetails: { subject: 'https://detora.netlify.app', ...k }, TTL: 60, timeout: 8000 });
  assert.ok(d.headers.Authorization.length > 100 && d.body.length > 50);
});
