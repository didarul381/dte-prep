// The two jobs of the reminder server. Storage and sending are passed in, so they can be tested without Netlify.
import { createHash } from 'node:crypto';
import { later, localNow, message, validDay, validSub, validTime, validTz } from './remind.mjs';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const keyOf = endpoint => createHash('sha256').update(endpoint).digest('hex');
const gone = e => e?.statusCode === 404 || e?.statusCode === 410;

// Changes one record, trying again when something else wrote it at the same time.
async function change(store, key, fn) {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
    const next = fn(cur?.data || null);
    if (!next) return null;
    const r = await store.setJSON(key, next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (r.modified) return next;
  }
  throw new Error('busy');
}

export async function handleApi(req, { store, send, publicKey, now = new Date() }) {
  if (!publicKey) return json({ error: 'off' }, 503);
  if (req.method === 'GET') return json({ key: publicKey });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const text = await req.text();
  if (text.length > 4000) return json({ error: 'size' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json({ error: 'json' }, 400); }
  const sub = validSub(b?.sub);
  if (!sub) return json({ error: 'subscription' }, 400);
  const key = keyOf(sub.endpoint);

  if (b.do === 'on') {
    const time = validTime(b.time), tz = validTz(b.tz);
    if (!time || !tz) return json({ error: 'time' }, 400);
    const today = localNow(now, tz).day;
    await change(store, key, old => ({ sub, time, tz, since: today, last: later(old?.last, validDay(b.last)), sent: old?.sent ?? null }));
    return json({ ok: true });
  }
  if (b.do === 'done') {
    const day = validDay(b.day);
    if (!day) return json({ error: 'day' }, 400);
    const rec = await change(store, key, old => old && { ...old, last: later(old.last, day) });
    return rec ? json({ ok: true }) : json({ error: 'unknown' }, 404);
  }
  if (b.do === 'off') { await store.delete(key); return json({ ok: true }); }
  if (b.do === 'try') {
    const rec = await store.get(key, { type: 'json', consistency: 'strong' });
    if (!rec) return json({ error: 'unknown' }, 404);
    if (rec.tried && now - rec.tried < 20000) return json({ error: 'wait' }, 429);
    await change(store, key, old => old && { ...old, tried: +now });
    try { await send(rec.sub, { title: 'Reminder চালু আছে', body: `প্রতিদিন ${rec.time}-এ practice বাকি থাকলে মনে করিয়ে দেব।`, url: '#prep' }); } catch (e) { return json({ error: 'send' }, gone(e) ? 410 : 502); }
    return json({ ok: true });
  }
  return json({ error: 'do' }, 400);
}

export async function runReminders({ store, send, now = new Date() }) {
  const out = { checked: 0, sent: 0, removed: 0, failed: 0 };
  const { blobs } = await store.list();
  const queue = [...blobs];
  const one = async key => {
    out.checked++;
    const cur = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
    const m = cur?.data && message(cur.data, now);
    if (!m) return;
    // Mark it as sent first: if practice was reported or another run got here meanwhile, this write fails and nothing goes out.
    const r = await store.setJSON(key, { ...cur.data, sent: m.day }, { onlyIfMatch: cur.etag });
    if (!r.modified) return;
    try { await send(cur.data.sub, { title: m.title, body: m.body, url: m.url }); out.sent++; } catch (e) {
      if (gone(e)) { await store.delete(key); out.removed++; } else throw e;
    }
  };
  await Promise.all(Array.from({ length: 20 }, async () => { while (queue.length) await one(queue.shift().key).catch(() => { out.failed++; }); }));
  return out;
}
