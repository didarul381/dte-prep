// Storage: small things in localStorage, big things (tests, answers, audio) in IndexedDB.
const LS = {
  get(k, def) { try { const v = localStorage.getItem('det.' + k); return v === null ? def : JSON.parse(v); } catch { return def; } },
  set(k, v) { localStorage.setItem('det.' + k, JSON.stringify(v)); },
};

const DB = {
  _p: null,
  open() {
    return this._p ||= new Promise((ok, no) => {
      const r = indexedDB.open('det-prep', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  },
  async _do(mode, fn) {
    const db = await this.open();
    return new Promise((ok, no) => {
      const tx = db.transaction('kv', mode);
      const r = fn(tx.objectStore('kv'));
      tx.oncomplete = () => ok(r.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  },
  get(k) { return this._do('readonly', s => s.get(k)); },
  set(k, v) { return this._do('readwrite', s => s.put(v, k)); },
  del(k) { return this._do('readwrite', s => s.delete(k)); },
  keys() { return this._do('readonly', s => s.getAllKeys()); },
};

const DEFAULTS = {
  key: '', model: 'gpt-5.4-mini', effort: 'low',
  ttsModel: 'gpt-4o-mini-tts', sttModel: 'gpt-4o-mini-transcribe',
  voice: 'openai', target: 120, exam: '',
};
const settings = () => ({ ...DEFAULTS, ...LS.get('settings', {}) });
const saveSettings = patch => LS.set('settings', { ...settings(), ...patch });

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Test difficulty (1 = B1, 2 = B2, 3 = C1) follows the last full test.
function currentLevel() {
  const last = LS.get('hist', []).filter(h => h.mode === 'full').at(-1);
  if (!last) return 2;
  const v = [last.sub.reading, last.sub.listening].filter(x => x != null);
  if (!v.length) return 2;
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return m < 85 ? 1 : m < 120 ? 2 : 3;
}

function streak() {
  const days = new Set(LS.get('hist', []).filter(h => h.mode === 'full').map(h => h.day));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---- Vocabulary (spaced repetition) ----
const BOX_DAYS = [0, 1, 2, 4, 8, 16, 30];
function addVocab(items, due = dayKey()) {
  const v = LS.get('vocab', []);
  const have = new Set(v.map(x => x.w.toLowerCase()));
  for (const i of items || []) {
    if (!i || !i.w || !i.bn || have.has(String(i.w).toLowerCase())) continue;
    have.add(String(i.w).toLowerCase());
    v.push({ w: String(i.w), bn: String(i.bn), ex: String(i.ex || ''), ...(i.en && { pos: String(i.pos || ''), en: String(i.en) }), box: 0, due });
  }
  LS.set('vocab', v);
}
function gradeVocab(word, knew) {
  const v = LS.get('vocab', []);
  const x = v.find(i => i.w === word);
  if (!x) return;
  x.box = knew ? Math.min(x.box + 1, BOX_DAYS.length - 1) : 0;
  const d = new Date();
  d.setDate(d.getDate() + (knew ? BOX_DAYS[x.box] : 1));
  x.due = dayKey(d);
  LS.set('vocab', v);
}
const dueVocab = () => LS.get('vocab', []).filter(x => x.due <= dayKey());

// ---- Remember what was already used, so tests do not repeat ----
function markSeen(kind, items, max) {
  const s = LS.get('seen', {});
  s[kind] = [...(s[kind] || []), ...items].slice(-max);
  LS.set('seen', s);
}
const seen = kind => LS.get('seen', {})[kind] || [];

function pickPhotos(n) {
  let pool = PHOTOS.filter(p => !seen('photos').includes(p));
  if (pool.length < n) { markSeen('photos', [], 0); const s = LS.get('seen', {}); s.photos = []; LS.set('seen', s); pool = [...PHOTOS]; }
  const out = shuffle(pool).slice(0, n);
  markSeen('photos', out, PHOTOS.length);
  return out;
}

function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Audio is the only thing that grows quickly: keep it for the last 10 attempts.
async function pruneAudio() {
  const recent = LS.get('hist', []).slice(-10);
  const keep = new Set([...recent.map(h => h.id), ...recent.map(h => h.testId), LS.get('current', null), 'sample']);
  const cur = LS.get('current', null) && await DB.get('att:' + LS.get('current', null));
  if (cur) keep.add(cur.testId);
  for (const k of await DB.keys()) {
    const [t, id] = k.split(':');
    if ((t === 'aud' || t === 'tts') && !keep.has(id)) await DB.del(k);
  }
}

// ---- Backup (API key and audio are left out on purpose) ----
async function exportData() {
  const out = { app: 'det-prep', v: 1, ls: {}, db: {} };
  for (const k of ['hist', 'vocab', 'seen', 'plan', 'dict']) out.ls[k] = LS.get(k, null);
  out.ls.settings = { ...settings(), key: '' };
  for (const k of await DB.keys()) if (/^(test|att):/.test(k)) out.db[k] = await DB.get(k);
  return JSON.stringify(out);
}
async function importData(text) {
  const d = JSON.parse(text);
  if (d.app !== 'det-prep') throw new Error('Not a DET Prep backup file');
  const key = settings().key;
  for (const [k, v] of Object.entries(d.ls)) if (v !== null && ['hist', 'vocab', 'seen', 'plan', 'dict', 'settings'].includes(k)) LS.set(k, v);
  saveSettings({ key });
  for (const [k, v] of Object.entries(d.db)) if (/^(test|att):/.test(k)) await DB.set(k, v);
}
