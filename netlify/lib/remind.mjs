// Daily reminders: who gets one, and what it says. No network or storage code here.
// record = { sub, time: 'HH:MM', tz, since: day, last: day practised | null, sent: day | null }
const DAY = /^\d{4}-\d\d-\d\d$/;
const HOSTS = [/^fcm\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
export const WINDOW = 60;               // minutes after the chosen time in which a reminder may still go out
export const LAST_DAY = 7;              // after a week away: one last message, then silence

export function localNow(now, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const dayNo = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);
export const later = (a, b) => !a ? b : !b ? a : a > b ? a : b;

export function message(rec, now) {
  const { day, min } = localNow(now, rec.tz), [h, m] = rec.time.split(':').map(Number), late = min - (h * 60 + m);
  if (late < 0 || late >= WINDOW || rec.sent === day || (rec.last && rec.last >= day)) return null;
  // Days without practice; for a new subscriber the count starts on the day they switched it on.
  const from = Math.max(rec.last ? dayNo(rec.last) : 0, dayNo(rec.since) - 1), away = dayNo(day) - from;
  if (away > LAST_DAY) return null;
  const text = away === LAST_DAY ? ['এক সপ্তাহ হয়ে গেল', 'আপাতত আর মনে করিয়ে দেব না। যেদিন ফিরবেন, সেদিন থেকে আবার শুরু হবে।']
    : away >= 3 ? [`${away} দিন practice হয়নি`, 'ছোট একটা section দিয়ে ফিরে আসুন। ৫ মিনিটই যথেষ্ট।']
      : ['আজকের practice বাকি', '১০ মিনিট সময় দিন। আজকের routine তৈরি আছে।'];
  return { day, title: text[0], body: text[1], url: '#prep' };
}

// Checks what the browser sent. Only real push services are accepted, so the server never calls other addresses.
export function validSub(s) {
  let u;
  try { u = new URL(s?.endpoint); } catch { return null; }
  if (u.protocol !== 'https:' || u.port || u.username || s.endpoint.length > 1000 || !HOSTS.some(h => h.test(u.hostname))) return null;
  const { p256dh, auth } = s.keys || {};
  if (![p256dh, auth].every(k => typeof k === 'string' && /^[\w-]{16,120}=*$/.test(k))) return null;
  return { endpoint: s.endpoint, keys: { p256dh, auth } };
}
export const validDay = d => typeof d === 'string' && DAY.test(d) && !isNaN(Date.parse(d)) ? d : null;
export const validTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[03]0$/.test(t) ? t : null;
export function validTz(tz) { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return typeof tz === 'string' && tz ? tz : null; } catch { return null; } }
