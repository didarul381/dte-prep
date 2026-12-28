// Daily reminder. The server only knows the push address, the chosen time, the time zone and the last day of practice.
// push = { on, time, sent: last day reported }   active = last day of practice
const PUSH_API = '/api/push';
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushState = () => ({ on: false, time: '20:00', ...LS.get('push', {}) });

async function pushCall(body) {
  const r = await fetch(PUSH_API, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined).catch(() => { throw new Error('Internet পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।'); });
  const d = await r.json().catch(() => null);
  if (r.ok && d) return d;
  const e = new Error(r.status === 429 ? '২০ সেকেন্ড পরে আবার চেষ্টা করুন।' : r.status === 503 || r.status === 404 && !d ? 'Reminder এই ঠিকানায় এখনো চালু হয়নি।' : 'Reminder server-এ সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।');
  e.status = r.status; e.unknown = d?.error === 'unknown';
  throw e;
}
const keyBytes = k => Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - k.length % 4) % 4)), c => c.charCodeAt(0));
const currentSub = async () => (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();

async function pushOn(time) {
  if (await Notification.requestPermission() !== 'granted') throw new Error('Notification-এর অনুমতি দেওয়া হয়নি। Browser-এর site settings থেকে অনুমতি দিন, তারপর আবার চালু করুন।');
  const { key } = await pushCall(), reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  const old = sub?.options.applicationServerKey, want = keyBytes(key);
  if (old && String(new Uint8Array(old)) !== String(want)) { await sub.unsubscribe(); sub = null; }   // the server's key was changed
  sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want }).catch(() => { throw new Error('এই browser-এ reminder চালু করা গেল না। Chrome দিয়ে চেষ্টা করুন।'); });
  const last = LS.get('active', null);
  await pushCall({ do: 'on', sub, time, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, last });
  LS.set('push', { on: true, time, sent: last });
}
async function pushOff() {
  const sub = await currentSub();
  if (sub) { await pushCall({ do: 'off', sub }).catch(() => { }); await sub.unsubscribe(); }   // unsubscribing alone already stops them
  LS.set('push', { ...pushState(), on: false });
}

// Called whenever a test, a practice section or a word test is finished.
function practised() { LS.set('active', dayKey()); pushSync(); }
// Reports the last day of practice; anything missed while offline goes out at the next start.
async function pushSync() {
  const p = pushState(), day = LS.get('active', null);
  if (!p.on || !canPush()) return;
  try {
    const sub = await currentSub();
    if (Notification.permission !== 'granted') return LS.set('push', { ...p, on: false });
    if (!sub) return await pushOn(p.time);
    if (!day || p.sent === day) return;
    try { await pushCall({ do: 'done', sub, day }); } catch (e) { if (e.unknown) return await pushOn(p.time); throw e; }
    LS.set('push', { ...pushState(), sent: day });
  } catch { }
}

const PUSH_TIMES = Array.from({ length: 36 }, (_, i) => `${String(6 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const timeName = t => { const [h, m] = t.split(':').map(Number), part = h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত'; return `${part} ${h % 12 || 12}:${String(m).padStart(2, '0')}`; };

function reminderCard() { return '<h2>প্রতিদিনের reminder</h2><div class="card" id="rem"></div>'; }
function wireReminder(note = '') {
  const box = $('#rem'), p = pushState();
  if (!box) return;
  if (isApple && !isInstalled()) return void (box.innerHTML = '<p><b>iPhone-এ আগে app-টা Home Screen-এ যোগ করুন:</b></p><ol><li>Safari-তে নিচের Share বোতামে চাপুন।</li><li>"Add to Home Screen" বাছুন।</li><li>Home Screen থেকে DET Prep খুলে এখানে ফিরে আসুন।</li></ol><p class="muted small">iOS 16.4 বা নতুন লাগবে। Safari-তে করা score নতুন icon-এ না-ও আসতে পারে, তাই আগে Settings থেকে backup নিন।</p>');
  if (!canPush()) return void (box.innerHTML = '<p class="muted">এই browser-এ notification চলে না। Phone বা computer-এর Chrome দিয়ে খুলুন।</p>');
  box.innerHTML = `<p>${p.on ? `<b>চালু আছে।</b> ${timeName(p.time)}-এর মধ্যে practice না করলে phone-এ notification যাবে।` : 'সেদিন practice না করলে ঠিক সময়ে notification পাবেন। App বন্ধ থাকলেও আসবে।'}</p>
    <label class="field"><span>কখন মনে করিয়ে দেব?</span><select id="rt">${PUSH_TIMES.map(t => `<option value="${t}" ${t === p.time ? 'selected' : ''}>${timeName(t)}</option>`).join('')}</select></label>
    ${p.on ? '<button class="btn" id="rx">পরীক্ষা করে দেখুন</button> <button class="btn ghost" id="ro">বন্ধ করুন</button>' : '<button class="btn" id="ry">Reminder চালু করুন</button>'}
    <p id="rm" role="status">${esc(note)}</p><p class="muted small">Server-এ শুধু notification-এর ঠিকানা, এই সময়, time zone আর শেষ practice-এর তারিখ যায়। নাম, score বা API key যায় না।</p>`;
  const act = async (fn, ok) => {
    $$('#rem button, #rem select').forEach(b => b.disabled = true);
    $('#rm').textContent = 'অপেক্ষা করুন…';
    let msg = ok;
    try { await fn(); } catch (e) { msg = e.message; }
    if (box.isConnected) wireReminder(msg);
  };
  if ($('#ry')) $('#ry').onclick = () => act(() => pushOn($('#rt').value), 'Reminder চালু হয়েছে।');
  if ($('#ro')) $('#ro').onclick = () => act(pushOff, 'Reminder বন্ধ হয়েছে।');
  if ($('#rx')) $('#rx').onclick = () => act(async () => pushCall({ do: 'try', sub: await currentSub() }), 'পাঠানো হয়েছে। কয়েক সেকেন্ডের মধ্যে notification আসবে।');
  $('#rt').onchange = e => { if (p.on) act(() => pushOn(e.target.value), 'নতুন সময় save হয়েছে।'); };
}
