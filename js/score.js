// Pure scoring helpers. No DOM, no network.
const norm = s => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

function lev(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}

function dictationScore(answer, correct) {
  const a = norm(answer), c = norm(correct);
  if (!a) return 0;
  const sim = 1 - lev(a, c) / Math.max(a.length, c.length);
  const strict = answer.trim().replace(/[’‘]/g, "'") === correct.trim().replace(/[’‘]/g, "'") ? 1 : 0;
  return Math.max(0, (sim - 0.3) / 0.7) * 0.92 + strict * 0.08;
}

// Overlap of two word sets, 0..1
function f1(got, want) {
  if (!got.length || !want.length) return 0;
  const pool = [...want];
  let hit = 0;
  for (const g of got) { const i = pool.indexOf(g); if (i > -1) { hit++; pool.splice(i, 1); } }
  return hit ? (2 * hit) / (got.length + want.length) : 0;
}

// "I got up [early] today" -> { before, word, after }
function bracket(s) {
  const m = /^([^\[\]]*)\[([^\[\]]+)\]([^\[\]]*)$/.exec(s || '');
  return m && { before: m[1], word: m[2].trim(), after: m[3] };
}
const half = w => Math.max(1, Math.floor(w.length / 2));

// Turn a paragraph into Read-and-Complete: first and last sentence stay whole,
// in between every other word loses its second half.
function ctest(text) {
  const sents = String(text).match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [];
  const out = [];
  let gaps = 0;
  sents.forEach((s, i) => {
    if (i === 0 || i === sents.length - 1) return out.push({ t: s });
    let skip = true;
    s.split(/([A-Za-z]+(?:['’-][A-Za-z]+)*)/).forEach((tok, k) => {
      const isWord = k % 2 === 1;
      if (!isWord) return tok && out.push({ t: tok });
      const ok = /^[a-z]{2,}$/.test(tok);          // no names, acronyms, hyphens
      if (ok && !skip && gaps < 18) { out.push({ p: tok.slice(0, half(tok)), m: tok.slice(half(tok)) }); gaps++; skip = true; }
      else { out.push({ t: tok }); if (ok) skip = false; }
    });
  });
  return out;
}

// Harder items are worth more: result range for each difficulty level.
const RANGE = { 1: [0, 0.65], 2: [0.15, 0.9], 3: [0.35, 1] };
// The low end is a bonus for hard items. It is earned: full from FULL_BONUS correct, none at zero correct.
const FULL_BONUS = 0.5;
function ability(items) {   // items: [{ s, l }] of one section
  const range = items.map(a => RANGE[a.l] || RANGE[2]);
  const bonus = Math.min(1, mean(items.map(a => a.s)) / FULL_BONUS);
  return mean(items.map((a, i) => range[i][0] * bonus + a.s * (range[i][1] - range[i][0])));
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const toScale = x => Math.round((10 + 150 * clamp(x, 0, 1)) / 5) * 5;
const round5 = x => clamp(Math.round(x / 5) * 5, 10, 160);
const cefr = s => s >= 155 ? 'C2' : s >= 130 ? 'C1' : s >= 100 ? 'B2' : s >= 60 ? 'B1' : 'A1–A2';

const SKILLS = {
  reading: { rs: 1, fib: 1, rc: 1.5, ir: 2 },
  listening: { lt: 1.5, il: 2, sum: 0.5 },
  writing: { sum: 0.5, wp: 1, iw: 1.5, ws: 1.5 },
  speaking: { sp: 1, rts: 1, is: 1.5, ss: 1.5 },
};
const OPEN = ['sum', 'wp', 'iw', 'sp', 'rts', 'is', 'ws', 'ss'];

// att.ans[id] = { t, l, s, v }  s is 0..1 for objective items
// att.res.open[id] = { t, score } from the AI, already on the 10-160 scale
function computeScores(att) {
  const sec = {};
  const by = {};
  for (const a of Object.values(att.ans)) if (typeof a.s === 'number') (by[a.t] ||= []).push(a);
  for (const [t, list] of Object.entries(by)) {
    let m = ability(list);
    if (t === 'rs') m = clamp((m - 0.4) / 0.58, 0, 1);   // yes/no questions: remove the guessing advantage
    sec[t] = toScale(m);
  }
  const open = {};
  for (const o of Object.values(att.res?.open || {})) (open[o.t] ||= []).push(o.score);
  for (const [t, list] of Object.entries(open)) sec[t] = round5(mean(list));

  const sub = {};
  for (const [skill, w] of Object.entries(SKILLS)) {
    const have = Object.keys(w).filter(t => sec[t] != null);
    const tot = have.reduce((n, t) => n + w[t], 0);
    sub[skill] = tot ? round5(have.reduce((n, t) => n + sec[t] * w[t], 0) / tot) : null;
  }
  // A skill counts only when none of its AI-marked parts are still waiting.
  const waiting = (att.todo || []).filter(id => !att.res?.open?.[id]).map(id => att.ans[id]?.t);
  for (const t of waiting) for (const skill of ['writing', 'speaking']) if (SKILLS[skill][t]) sub[skill] = null;
  const all = Object.values(sub);
  const overall = all.every(x => x != null) ? round5(mean(all)) : null;
  return { sec, sub, overall };
}
