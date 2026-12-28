// The test runner: builds the list of steps, shows them one by one, times and records answers.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const SECS = {
  rs: { n: 'Read and Select', skill: 'reading', time: '5 sec each', help: 'শব্দটা কি আসল ইংরেজি শব্দ? Yes বা No চাপুন।' },
  fib: { n: 'Fill in the Blanks', skill: 'reading', time: '20 sec each', help: 'শব্দের বাকি অক্ষরগুলো লিখুন। বানান ঠিক হতে হবে।' },
  rc: { n: 'Read and Complete', skill: 'reading', time: '3 min each', help: 'আগে পুরো লেখাটা পড়ুন, তারপর অসম্পূর্ণ শব্দগুলো পূরণ করুন।' },
  lt: { n: 'Listen and Type', skill: 'listening', time: '1 min each', help: 'যা শুনবেন হুবহু তাই লিখুন। মোট ৩ বার শোনা যাবে।' },
  ir: { n: 'Interactive Reading', skill: 'reading', time: '7–8 min per passage', help: 'একটা passage নিয়ে ৬টা প্রশ্ন। সময় সবগুলোর জন্য একসাথে।' },
  il: { n: 'Interactive Listening', skill: 'listening', time: '6:30 + 1:15', help: 'পরিস্থিতি শুনুন, ফাঁকা অংশ লিখুন, কথোপকথনে সেরা উত্তর বাছুন, শেষে summary লিখুন।' },
  wp: { n: 'Write About the Photo', skill: 'writing', time: '1 min each', help: 'ছবিতে যা দেখছেন পূর্ণ বাক্যে বিস্তারিত লিখুন।' },
  iw: { n: 'Interactive Writing', skill: 'writing', time: '5 min + 3 min', help: 'প্রথম প্রশ্নের উত্তর লিখুন, তারপর একই বিষয়ে আরেকটা প্রশ্ন আসবে।' },
  sp: { n: 'Speak About the Photo', skill: 'speaking', time: '90 sec', help: '২০ সেকেন্ড ছবি দেখুন, তারপর ৯০ সেকেন্ড বর্ণনা করুন।' },
  rts: { n: 'Read, Then Speak', skill: 'speaking', time: '90 sec', help: '২০ সেকেন্ড ভাবুন, তারপর প্রশ্নের উত্তর বলুন।' },
  is: { n: 'Interactive Speaking', skill: 'speaking', time: '35 sec each', help: 'প্রশ্ন একবারই শোনা যাবে। প্রশ্ন শেষ হলেই recording শুরু হবে।' },
  ws: { n: 'Writing Sample', skill: 'writing', time: '5 min', help: '৩০ সেকেন্ড পরিকল্পনা করুন, তারপর ৫ মিনিট লিখুন।' },
  ss: { n: 'Speaking Sample', skill: 'speaking', time: '3 min', help: '৩০ সেকেন্ড ভাবুন, তারপর ৩ মিনিট পর্যন্ত বলুন।' },
};

function buildSteps(T, only) {
  const S = [];
  const add = (sec, fn) => { if (!only || only === sec) fn(); };
  const rep = (sec, n, time) => { for (let i = 0; i < n; i++) S.push({ id: sec + i, k: sec, t: sec, sec, time, n: i + 1, of: n }); };
  add('rs', () => rep('rs', 16, 5));
  add('fib', () => rep('fib', 7, 20));
  add('rc', () => T.passages.forEach((p, i) => S.push({ id: 'rc' + i, k: 'rc', t: 'rc', sec: 'rc', time: 180, i, n: i + 1, of: T.passages.length })));
  add('lt', () => rep('lt', 7, 60));
  add('ir', () => T.reading.forEach((r, i) => ['cs', 'cp', 'hl0', 'hl1', 'idea', 'title'].forEach((k, j) =>
    S.push({ id: `ir${i}-${k}`, k: k.replace(/\d/, ''), q: k, t: 'ir', sec: 'ir', set: i, group: 'ir' + i, time: i ? 420 : 480, i, n: j + 1, of: 6 }))));
  add('il', () => T.listening.forEach((l, i) => {
    const g = { t: 'il', sec: 'il', set: i, i, group: 'il' + i, time: 390, of: l.turns.length + 2 };
    S.push({ ...g, id: `il${i}-lc`, k: 'lc', n: 1 });
    l.turns.forEach((_, j) => S.push({ ...g, id: `il${i}-t${j}`, k: 'turn', j, n: j + 2 }));
    S.push({ id: `il${i}-sum`, k: 'write', t: 'sum', sec: 'il', set: i, time: 75, head: 'Write a summary of the conversation you just had', task: `Summarize this conversation. Scenario: ${l.scenario}\n${l.turns.map(t => (t.hear ? 'Other: ' + t.hear + '\n' : '') + 'You: ' + t.reply).join('\n')}`, n: g.of, of: g.of });
  }));
  add('wp', () => T.photos.slice(0, 3).forEach((p, i) => S.push({ id: 'wp' + i, k: 'write', t: 'wp', sec: 'wp', time: 60, photo: p, head: 'Write a description of the image', task: 'Describe the attached photo in writing (1 minute).', n: i + 1, of: 3 })));
  add('iw', () => {
    const task = `Interactive writing. Part 1 (5 min): ${T.iw.p1}\nPart 2 (3 min): ${T.iw.p2}`;
    S.push({ id: 'iw-1', ans: 'iw', part: 0, k: 'write', t: 'iw', sec: 'iw', prep: 30, time: 300, head: 'Write about the topic for 5 minutes', q: T.iw.p1, task, n: 1, of: 2 });
    S.push({ id: 'iw-2', ans: 'iw', part: 1, k: 'write', t: 'iw', sec: 'iw', time: 180, head: 'Write a follow-up response for 3 minutes', q: T.iw.p2, task, n: 2, of: 2 });
  });
  add('sp', () => S.push({ id: 'sp', k: 'speak', t: 'sp', sec: 'sp', prep: 20, time: 90, photo: T.photos[3], head: 'Speak about the image', task: 'Describe the attached photo aloud (90 seconds).', n: 1, of: 1 }));
  add('rts', () => S.push({ id: 'rts', k: 'speak', t: 'rts', sec: 'rts', prep: 20, time: 90, head: 'Speak about the topic', q: T.rts.q, bullets: T.rts.bullets, task: `${T.rts.q} ${T.rts.bullets.join(' ')}`, n: 1, of: 1 }));
  add('is', () => {
    const qs = T.isp.flatMap(x => x.qs);
    qs.forEach((q, i) => S.push({ id: 'is-' + i, ans: 'is', part: i, k: 'speak', t: 'is', sec: 'is', time: 35, hear: q, head: 'Listen, then answer', task: 'Spoken conversation; each question had 35 seconds.', n: i + 1, of: qs.length }));
  });
  add('ws', () => S.push({ id: 'ws', k: 'write', t: 'ws', sec: 'ws', prep: 30, time: 300, head: 'Write about the topic for 5 minutes', q: T.ws, task: T.ws, n: 1, of: 1 }));
  add('ss', () => S.push({ id: 'ss', k: 'speak', t: 'ss', sec: 'ss', prep: 30, time: 180, head: 'Speak about the topic', q: T.ss, task: T.ss, n: 1, of: 1 }));
  return S;
}

// ---------- State ----------
let run = null;                       // { att, test, steps, tok, timer, stream, rec }
const saveAtt = () => run.att.only ? null : DB.set('att:' + run.att.id, run.att);

async function startAttempt(test, only) {
  const L = test.level;
  const att = { id: 'a' + Date.now(), testId: test.id, day: dayKey(), only: only || null, idx: 0, ans: {}, lv: { rs: L, fib: L, lt: L }, pick: {}, g: {}, todo: [], intro: '' };
  if (!only) { LS.set('current', att.id); await DB.set('att:' + att.id, att); }
  begin(att, test);
}
async function resumeAttempt() {
  const att = await DB.get('att:' + LS.get('current', ''));
  const test = att && (att.testId === 'sample' ? SAMPLE : await DB.get('test:' + att.testId));
  if (!test) { LS.set('current', null); return render(); }
  att.intro = '';
  begin(att, test);
}
function begin(att, test) {
  run = { att, test, steps: buildSteps(test, att.only), tok: 0 };
  if (location.hash !== '#test') location.hash = '#test';
  document.body.classList.add('testing');
  unlockAudio();
  prefetchAudio();
  navigator.wakeLock?.request('screen').then(w => { if (run) run.wake = w; else w.release(); }).catch(() => { });
  go();
}
function leaveTest() {
  if (!run) return;
  stopStep();
  run.stream?.getTracks().forEach(t => t.stop());
  run.wake?.release().catch(() => { });
  run = null;
  document.body.classList.remove('testing');
}
function stopStep() {
  run.tok++;
  clearInterval(run.timer); run.timer = null; run.paused = false;
  player.pause();
  window.speechSynthesis?.cancel();
  if (run.rec && run.rec.state !== 'inactive') { run.rec.onstop = null; run.rec.stop(); }
  run.rec = null;
}

async function go() {
  stopStep();
  const { att, steps } = run;
  while (att.idx < steps.length) {
    const st = steps[att.idx];
    if (!(st.group && att.g[st.group] === 0)) break;
    record(st, null); att.idx++;       // shared time ran out: the rest of the set is unanswered
  }
  await saveAtt();
  if (!run) return;
  if (att.idx >= steps.length) return finish();
  const st = steps[att.idx];
  if (att.intro !== st.sec + (st.set ?? '')) return intro(st);
  window.scrollTo(0, 0);
  VIEW[st.k](st);
}
async function next(st, value) {
  record(st, value);
  run.att.idx++;
  await go();
}

// ---------- Recording answers ----------
const joinGap = (toks, vals) => { let i = 0; return toks.map(x => x.m ? x.p + (vals[i++] || '_') : x.t).join(''); };
function record(st, v) {
  const { att, test: T } = run;
  const put = (s, l, ex, more) => att.ans[st.id] = { t: st.t, l, s, ex, ...more };
  const L = T.level;
  const adapt = (l, s) => { att.lv[st.t] = clamp(l + (s >= 0.8 ? 1 : s < 0.5 ? -1 : 0), 1, 3); };

  if (st.k === 'rs') {
    const w = T.words[att.pick[st.id]];
    const s = v === w.real ? 1 : 0;
    put(s, w.l, null, { w: w.w, real: w.real, v }); adapt(w.l, s);
  } else if (st.k === 'fib') {
    const it = T.fills[att.pick[st.id]], b = bracket(it.s), p = b.word.slice(0, half(b.word));
    const got = p + (v || ''), s = got.toLowerCase() === b.word.toLowerCase() ? 1 : 0;
    put(s, it.l, { q: `${b.before}____${b.after}`, yours: v ? got : '', correct: b.word }); adapt(it.l, s);
  } else if (st.k === 'rc') {
    const toks = ctest(T.passages[st.i].text), gaps = toks.filter(x => x.m), vals = v || [];
    const ok = gaps.map((g, i) => (vals[i] || '').toLowerCase() === g.m);
    const bad = gaps.map((g, i) => ok[i] ? null : { y: g.p + (vals[i] || '…'), c: g.p + g.m }).filter(Boolean);
    put(ok.filter(Boolean).length / gaps.length, L, { q: T.passages[st.i].title, yours: bad.map(x => x.y).join(', '), correct: bad.map(x => x.c).join(', ') }, { text: T.passages[st.i].text, vals });
  } else if (st.k === 'lt') {
    const it = T.dict[att.pick[st.id]], s = dictationScore(v || '', it.s);
    put(s, it.l, { q: 'Dictation', yours: v || '', correct: it.s }, { say: it.s, voice: ltVoice(att.pick[st.id]) }); adapt(it.l, s);
  } else if (st.k === 'cs') {
    const words = csWords(T.reading[st.i]), vals = v || [];
    const bad = words.map((w, i) => vals[i] === w ? null : { y: vals[i] || '…', c: w }).filter(Boolean);
    put(1 - bad.length / words.length, L, { q: 'Complete the Sentences: ' + T.reading[st.i].part1, yours: bad.map(x => x.y).join(', '), correct: bad.map(x => x.c).join(', ') }, { vals });
  } else if (st.k === 'cp' || st.k === 'idea' || st.k === 'title') {
    const r = T.reading[st.i], c = st.k === 'cp' ? r.bridge : r[st.k];
    const name = { cp: 'Complete the Passage', idea: 'Identify the Idea', title: 'Title the Passage' }[st.k];
    put(v === c ? 1 : 0, L, { q: `${name} (${r.title})`, yours: v || '', correct: c });
  } else if (st.k === 'hl') {
    const r = T.reading[st.i], h = r.hl[+st.q.slice(2)], full = fullText(r), words = full.split(' ');
    const want = answerRange(full, h.a), s = v ? f1(span(v), span(want)) : 0;
    put(s, L, { q: h.q, yours: v ? words.slice(v[0], v[1] + 1).join(' ') : '', correct: h.a });
  } else if (st.k === 'lc') {
    const lc = T.listening[st.i].qs.map((x, i) => {
      const y = (v && v[i]) || '';
      return { q: x.q, s: x.s, v: y, s01: f1(norm(y).split(' ').filter(Boolean), norm(bracket(x.s).word).split(' ')) };
    });
    put(mean(lc.map(x => x.s01)), L, null, { lc, say: T.listening[st.i].scenario, voice: 'alloy' });
  } else if (st.k === 'turn') {
    const t = T.listening[st.i].turns[st.j];
    put(v === t.reply ? 1 : 0, L, { q: t.hear || 'Start the conversation. ' + T.listening[st.i].scenario, yours: v || '', correct: t.reply }, { say: t.hear, voice: ilVoice(st.i) });
  } else if (st.k === 'write') {
    const id = st.ans || st.id;
    if (st.ans) { const a = att.ans[id] ||= { t: st.t, v: ['', ''], task: st.task }; a.v[st.part] = v || ''; }
    else att.ans[id] = { t: st.t, v: v || '', task: st.task, photo: st.photo };
    if (!att.todo.includes(id)) att.todo.push(id);
  } else if (st.k === 'speak') {
    const id = st.ans || st.id;
    const a = att.ans[id] ||= { t: st.t, clips: [], q: [], task: st.task, photo: st.photo, max: 0 };
    const i = st.part || 0;
    if (!a.q[i]) a.max += st.time;
    a.clips[i] = v; a.q[i] = st.hear || st.q || st.head;
    if (!att.todo.includes(id)) att.todo.push(id);
  }
}
const span = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
function answerRange(full, ans) {
  const at = full.toLowerCase().indexOf(ans.trim().toLowerCase());
  const a = full.slice(0, at).split(' ').length - 1;
  return [a, a + ans.trim().split(/\s+/).length - 1];
}
const csWords = r => [...r.part1.matchAll(/\[([^\[\]]+)\]/g)].map(m => m[1]);

// Pick the unused item closest to the learner's current level.
function pickItem(st, list) {
  const { att } = run;
  if (att.pick[st.id] == null) {
    const used = new Set(Object.entries(att.pick).filter(([k]) => k.startsWith(st.t)).map(([, v]) => v));
    const free = shuffle(list.map((_, i) => i).filter(i => !used.has(i)));
    free.sort((a, b) => Math.abs(list[a].l - att.lv[st.t]) - Math.abs(list[b].l - att.lv[st.t]));
    att.pick[st.id] = free[0];
  }
  return list[att.pick[st.id]];
}

// ---------- Audio out ----------
const player = new Audio();
const VOICES = ['alloy', 'nova', 'onyx', 'shimmer'];
const ltVoice = i => VOICES[i % 4];
const ilVoice = i => i ? 'onyx' : 'nova';
// A short silent clip played on a tap lets phones play later audio without another tap.
function unlockAudio() {
  player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  player.play().catch(() => { });
}
function audioList(T, only) {
  const a = [];
  if (!only || only === 'lt') T.dict.forEach((d, i) => a.push([d.s, ltVoice(i)]));
  if (!only || only === 'il') T.listening.forEach((l, i) => { a.push([l.scenario, 'alloy']); l.turns.forEach(t => t.hear && a.push([t.hear, ilVoice(i)])); });
  if (!only || only === 'is') T.isp.forEach(x => x.qs.forEach(q => a.push([q, 'shimmer'])));
  return a;
}
function prefetchAudio() {
  if (!useAIVoice()) return;
  const { test, att } = run;
  pool(audioList(test, att.only).map(([t, v]) => () => ttsBlob(test.id, t, v).catch(() => { })), 3);
}
function browserSay(text) {
  return new Promise((ok, no) => {
    if (!window.speechSynthesis) return no(new Error('no voice'));
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.95;
    const safety = setTimeout(ok, text.length * 110 + 4000);
    u.onend = () => { clearTimeout(safety); ok(); };
    u.onerror = e => { clearTimeout(safety); ['interrupted', 'canceled'].includes(e.error) ? ok() : no(new Error('voice: ' + e.error)); };
    speechSynthesis.speak(u);
  });
}
async function say(testId, text, voice, alive = () => true) {
  if (useAIVoice()) {
    let blob = null;
    try { blob = await ttsBlob(testId, text, voice); } catch { }
    if (!alive()) return;
    if (blob) {
      const url = URL.createObjectURL(blob);
      player.src = url;
      try {
        const over = new Promise(ok => { player.onended = player.onerror = player.onpause = ok; });
        await player.play();
        if (run) run.paused = false;
        await over;
        return;
      } catch { if (!alive()) return; } finally { URL.revokeObjectURL(url); }
    }
  }
  if (run) run.paused = false;
  return browserSay(text);
}

// A play button with a limited number of plays
function soundButton(el, text, voice, max, auto, onEnd) {
  const tok = run.tok, alive = () => run && run.tok === tok;
  let left = max, busy = false;
  const draw = () => {
    el.innerHTML = `<button class="sound ${busy ? 'on' : ''}" ${busy || !left ? 'disabled' : ''} aria-label="Play audio">${ICON.sound}</button><span class="muted small">${busy ? 'Playing…' : max === Infinity ? 'Tap to listen' : `Plays left: ${left}`}</span>`;
    el.querySelector('button').onclick = play;
  };
  const play = async () => {
    if (busy || !left) return;
    busy = true; left--; draw(); run.paused = true;
    let failed = false;
    try { await say(run.test.id, text, voice, alive); } catch { failed = true; }
    if (!alive()) return;
    run.paused = false; busy = false; draw();
    if (failed) el.insertAdjacentHTML('beforeend', `<p class="note">Audio চালানো গেল না। লেখাটা পড়ুন: ${esc(text)}</p>`);
    onEnd?.();
  };
  draw();
  if (auto) play();
}

// ---------- Screen frame and timer ----------
function frame(st, body, foot = '', wide = false) {
  const { att, steps } = run;
  $('#app').innerHTML = `<div class="test ${wide ? 'wide' : ''}">
    <header class="tbar"><div class="clock" id="clock" role="timer">–:––</div><div class="tname">${SECS[st.sec].n}<span class="muted"> ${st.n}/${st.of}</span></div><button class="icon" id="exit" aria-label="Leave test">${ICON.x}</button></header>
    <div class="prog"><i style="width:${att.idx / steps.length * 100}%"></i></div>
    <main class="tbody">${body}</main>
    <footer class="tfoot">${foot}</footer></div>`;
  $('#exit').onclick = askExit;
}
function askExit() {
  const msg = run.att.only ? 'Practice বন্ধ করবেন? এই practice save হবে না।' : 'Test থামাবেন? এ পর্যন্ত save আছে, পরে এখান থেকেই শুরু করতে পারবেন।';
  if (confirm(msg)) location.hash = '#home';
}
function timer(secs, label, onEnd, onTick) {
  clearInterval(run.timer);
  let left = secs, last = performance.now();
  const show = () => { const c = $('#clock'); if (c) { c.innerHTML = `${mmss(Math.ceil(left))} <small>${label}</small>`; c.classList.toggle('low', left <= Math.min(10, secs / 4)); } };
  show();
  const id = run.timer = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000;
    last = now;
    if (!run || run.paused) return;
    left = Math.max(0, left - dt); onTick?.(left); show();
    if (left <= 0) { clearInterval(id); onEnd(); }
  }, 200);
}
const contBtn = (t = 'Continue', dis = false) => `<button class="btn" id="cont" ${dis ? 'disabled' : ''}>${t}</button>`;

// Runs one timed step. `collect` returns the answer; it is called on Continue or at time-out.
function arm(st, collect, { manual = false } = {}) {
  let over = false;
  const submit = v => { if (over) return; over = true; next(st, v === undefined ? collect() : v); };
  const g = st.group;
  timer(g ? run.att.g[g] ?? st.time : st.time, g ? 'left for this set' : 'left', () => submit(), g && (l => { if (run) run.att.g[g] = l; }));
  if (!manual) $('#cont').onclick = () => submit();
  return submit;
}

function intro(st) {
  const s = SECS[st.sec], speak = s.skill === 'speaking';
  $('#app').innerHTML = `<div class="test"><header class="tbar"><div class="clock">${s.time}</div><div></div><button class="icon" id="exit" aria-label="Leave test">${ICON.x}</button></header>
    <main class="tbody center introcard">${chip(SKILL_LOOK[s.skill])}<p class="muted">${st.set != null ? `Set ${st.set + 1} · ` : ''}${s.skill[0].toUpperCase() + s.skill.slice(1)}</p><h1>${s.n}</h1><p>${s.help}</p><div id="msg"></div></main>
    <footer class="tfoot">${contBtn('Start')}</footer></div>`;
  $('#exit').onclick = askExit;
  const start = () => { run.att.intro = st.sec + (st.set ?? ''); go(); };
  $('#cont').onclick = async () => {
    if (!speak) return start();
    try { await ensureMic(); start(); } catch (e) {
      const insecure = !navigator.mediaDevices;
      $('#msg').innerHTML = `<div class="warn">${insecure ? 'Microphone শুধু HTTPS বা localhost-এ কাজ করে।' : 'Microphone পাওয়া যায়নি। Browser-এ microphone permission দিন, তারপর আবার Start চাপুন।'}<br><button class="link" id="skip">এই section বাদ দিন</button></div>`;
      $('#skip').onclick = () => {
        const { att, steps } = run;
        while (att.idx < steps.length && steps[att.idx].sec === st.sec) record(steps[att.idx++], null);
        go();
      };
    }
  };
}

// ---------- One view per question kind ----------
const gapHTML = (p, n) => `<span class="gap"><b>${esc(p)}</b><input maxlength="${n}" style="width:calc(${n}ch + ${n * 3}px + 8px)" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Missing ${n} letters after ${esc(p)}"></span>`;
function wireGaps(onDone) {
  const ins = $$('.gap input');
  ins.forEach((el, i) => {
    el.oninput = () => { if (el.value.length >= el.maxLength) ins[i + 1]?.focus(); };
    el.onkeydown = e => {
      if (e.key === 'Enter') { e.preventDefault(); ins[i + 1] ? ins[i + 1].focus() : onDone(); }
      if (e.key === 'Backspace' && !el.value && ins[i - 1]) { e.preventDefault(); ins[i - 1].focus(); }
    };
  });
  ins[0]?.focus();
  return () => ins.map(x => x.value.trim());
}
const optionsHTML = opts => `<div class="opts" role="radiogroup">${opts.map((o, i) => `<button class="opt" role="radio" aria-checked="false" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
function wireOptions(opts, onPick) {
  let val = null;
  $$('.opt').forEach(b => b.onclick = () => {
    $$('.opt').forEach(x => x.setAttribute('aria-checked', x === b));
    val = opts[+b.dataset.i]; $('#cont').disabled = false; onPick?.(val);
  });
  return () => val;
}

const VIEW = {
  rs(st) {
    const w = pickItem(st, run.test.words);
    frame(st, `<p class="ask">Is this a real English word?</p><p class="bigword">${esc(w.w)}</p><div class="yn"><button class="ynb" id="yes">${ICON.check}<span>Yes</span></button><button class="ynb" id="no">${ICON.x}<span>No</span></button></div>`);
    const submit = arm(st, () => null, { manual: true });
    $('#yes').onclick = () => submit(true);
    $('#no').onclick = () => submit(false);
  },
  fib(st) {
    const b = bracket(pickItem(st, run.test.fills).s), h = half(b.word);
    frame(st, `<p class="ask">Complete the sentence with the correct word</p><p class="ctext">${esc(b.before)}${gapHTML(b.word.slice(0, h), b.word.length - h)}${esc(b.after)}</p>`, contBtn());
    let submit;
    const get = wireGaps(() => submit());
    submit = arm(st, () => get()[0]);
  },
  rc(st) {
    const p = run.test.passages[st.i];
    frame(st, `<p class="ask">Complete the text with the correct words</p><h2>${esc(p.title)}</h2><p class="ctext">${ctest(p.text).map(x => x.m ? gapHTML(x.p, x.m.length) : esc(x.t)).join('')}</p>`, contBtn());
    arm(st, wireGaps(() => $('#cont').focus()));
  },
  lt(st) {
    const d = pickItem(st, run.test.dict);
    frame(st, `<p class="ask">Type what you hear</p><div id="snd" class="snd"></div><textarea id="ta" rows="3" placeholder="Your response" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>`, contBtn());
    arm(st, () => $('#ta').value.trim());
    soundButton($('#snd'), d.s, ltVoice(run.att.pick[st.id]), 3, true);
    $('#ta').focus();
    $('#ta').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#cont').click(); } };
  },
  cs(st) {
    const r = run.test.reading[st.i], words = csWords(r);
    let i = 0;
    const text = esc(r.part1).replace(/\[[^\[\]]+\]/g, () => `<span class="slot" data-s="${i}">${++i}</span>`);
    frame(st, `<div class="split"><section class="pass">${text}</section><section><p class="ask">Select the best option for each missing word</p>${words.map((w, k) => `<label class="sel"><span>${k + 1}</span><select data-k="${k}"><option value="">Select a word</option>${shuffle([w, ...r.options[k].slice(0, 3)]).map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`).join('')}</section></div>`, contBtn(), true);
    $$('.sel select').forEach(s => s.onchange = () => { const e = $(`.slot[data-s="${s.dataset.k}"]`); e.textContent = s.value || +s.dataset.k + 1; e.classList.toggle('full', !!s.value); });
    arm(st, () => $$('.sel select').map(s => s.value));
  },
  cp(st) {
    const r = run.test.reading[st.i], opts = shuffle([r.bridge, ...r.bridgeWrong.slice(0, 3)]);
    frame(st, `<div class="split"><section class="pass"><p>${esc(r.part1.replace(/[\[\]]/g, ''))}</p><p class="hole" id="hole"></p><p>${esc(r.part2)}</p></section><section><p class="ask">Select the best sentence to complete the passage</p>${optionsHTML(opts)}</section></div>`, contBtn('Continue', true), true);
    arm(st, wireOptions(opts, v => { $('#hole').textContent = v; }));
  },
  hl(st) {
    const r = run.test.reading[st.i], h = r.hl[+st.q.slice(2)], words = fullText(r).split(' ');
    frame(st, `<div class="split"><section class="pass words" id="ws">${words.map((w, i) => `<span data-i="${i}">${esc(w)} </span>`).join('')}</section><section><p class="ask">Highlight text in the passage to answer the question</p><p class="q">${esc(h.q)}</p><div class="picked" id="picked">প্রথম শব্দে tap করুন, তারপর শেষ শব্দে tap করুন। Mouse দিয়ে টেনেও করা যায়।</div></section></div>`, contBtn('Continue', true), true);
    let a = null, b = null, down = null;
    const at = e => { const x = e.target.closest?.('[data-i]'); return x ? +x.dataset.i : null; };
    const draw = () => {
      $$('#ws span').forEach((s, i) => s.classList.toggle('hl', a != null && i >= a && i <= (b ?? a)));
      $('#picked').textContent = a == null ? '' : words.slice(a, (b ?? a) + 1).join(' ');
      $('#cont').disabled = a == null;
    };
    $('#ws').onmousedown = e => { down = at(e); };
    $('#ws').onclick = e => {
      const up = at(e) ?? at({ target: document.elementFromPoint(e.clientX, e.clientY) || e.target });
      if (up == null) return;
      if (down != null && down !== up) { a = Math.min(down, up); b = Math.max(down, up); }
      else if (a == null || b != null) { a = up; b = null; }
      else { [a, b] = [Math.min(a, up), Math.max(a, up)]; }
      down = null; draw();
    };
    arm(st, () => a == null ? null : [a, b ?? a]);
  },
  idea: st => VIEW.mc(st, 'Select the idea that is expressed in the passage', 'ideaWrong', 3),
  title: st => VIEW.mc(st, 'Select the best title for the passage', 'titleWrong', 4),
  mc(st, ask, wrong, n) {
    const r = run.test.reading[st.i], opts = shuffle([r[st.k], ...r[wrong].slice(0, n)]);
    frame(st, `<div class="split"><section class="pass">${esc(fullText(r))}</section><section><p class="ask">${ask}</p>${optionsHTML(opts)}</section></div>`, contBtn('Continue', true), true);
    arm(st, wireOptions(opts));
  },
  lc(st) {
    const l = run.test.listening[st.i];
    frame(st, `<p class="ask">Listen to the scenario and then answer questions</p><div id="snd" class="snd"></div>${l.qs.map(q => { const b = bracket(q.s); return `<label class="lcq"><b>${esc(q.q)}</b><span>${esc(b.before)}<input class="lci" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(b.after)}</span></label>`; }).join('')}`, contBtn());
    arm(st, () => $$('.lci').map(x => x.value.trim()));
    soundButton($('#snd'), l.scenario, 'alloy', Infinity, true);
  },
  turn(st) {
    const l = run.test.listening[st.i], t = l.turns[st.j], opts = shuffle([t.reply, ...t.wrong.slice(0, 3)]);
    const past = l.turns.slice(0, st.j).map((p, j) => {
      const ok = run.att.ans[`il${st.i}-t${j}`]?.s === 1;
      return `${p.hear ? `<div class="msg them">${esc(p.hear)}</div>` : ''}<div class="msg me">${ok ? ICON.check : ICON.x} ${esc(p.reply)}</div>`;
    }).join('');
    frame(st, `<details class="scen"><summary>Listen to the scenario again</summary><div id="snd0" class="snd"></div></details><div class="chat">${past}</div>${t.hear ? '<p class="ask">Listen closely. This clip plays only once.</p><div id="snd" class="snd"></div>' : '<p class="ask">Start the conversation</p>'}<p class="muted">Select the best response</p>${optionsHTML(opts)}`, contBtn('Continue', true));
    let checked = false, v = null;
    const get = wireOptions(opts);
    const submit = arm(st, () => checked ? v : get());
    if (t.hear) soundButton($('#snd'), t.hear, ilVoice(st.i), 1, true);
    soundButton($('#snd0'), l.scenario, 'alloy', Infinity, false);
    $('.tbody').lastElementChild.scrollIntoView({ block: 'end' });
    $('#cont').onclick = () => {
      if (checked) return submit();
      checked = true; v = get();
      $$('.opt').forEach(b => {
        const o = opts[+b.dataset.i]; b.disabled = true;
        if (o === t.reply) { b.classList.add('good'); b.insertAdjacentHTML('afterbegin', ICON.check); }
        else if (o === v) { b.classList.add('bad'); b.insertAdjacentHTML('afterbegin', ICON.x); }
      });
    };
  },
  write(st) {
    const prev = st.part === 1 ? run.att.ans.iw?.v[0] : null;
    const pic = st.photo ? `<img class="photo" src="img/${st.photo}.jpg" alt="Photo to describe">` : '';
    frame(st, `${prev != null ? `<details class="scen"><summary>Your first response</summary><p>${esc(prev) || '—'}</p></details>` : ''}<p class="ask">${st.head}</p>${st.q ? `<p class="q">${esc(st.q)}</p>` : ''}<div class="${pic ? 'picwrite' : ''}">${pic}<div><textarea id="ta" rows="${st.time > 100 ? 11 : 6}" placeholder="Your response" autocomplete="off" autocorrect="off" spellcheck="false"></textarea><p class="muted small" id="wc">0 words</p></div></div>`, contBtn());
    const ta = $('#ta');
    ta.oninput = () => { $('#wc').textContent = `${ta.value.split(/\s+/).filter(Boolean).length} words`; };
    const write = () => { ta.disabled = false; ta.focus(); $('#cont').textContent = 'Continue'; arm(st, () => ta.value.trim()); };
    if (!st.prep) return write();
    ta.disabled = true; $('#cont').textContent = 'Start writing';
    timer(st.prep, 'to prepare', write);
    $('#cont').onclick = write;
  },
  speak(st) {
    const pic = st.photo ? `<img class="photo" src="img/${st.photo}.jpg" alt="Photo to describe">` : '';
    frame(st, `<p class="ask">${st.head}</p>${pic}${st.q ? `<div class="q">${esc(st.q)}${st.bullets ? `<ul>${st.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>` : ''}${st.hear ? '<div id="snd" class="snd"></div>' : ''}<div class="recbox" id="rb" aria-live="polite"></div>`, `<button class="btn" id="cont">${ICON.mic} Record now</button>`);
    const tok = run.tok;
    let started = false;
    const rec = async () => {
      if (started) return;
      started = true; clearInterval(run.timer);
      try { await ensureMic(); } catch { return next(st, null); }
      if (!run || run.tok !== tok) return;
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
      const m = run.rec = new MediaRecorder(run.stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 48000 });
      const chunks = [], t0 = performance.now(), key = `aud:${run.att.id}:${st.id}`;
      let over = false;
      m.ondataavailable = e => e.data.size && chunks.push(e.data);
      m.onstop = async () => {
        const sec = (performance.now() - t0) / 1000;
        await DB.set(key, new Blob(chunks, { type: (m.mimeType || 'audio/webm').split(';')[0] }));
        if (run && run.tok === tok) next(st, { k: key, sec });
      };
      const stop = () => { if (!over) { over = true; clearInterval(run.timer); m.stop(); } };
      m.start(1000);
      $('#rb').innerHTML = '<span class="dot"></span> Recording';
      $('#cont').textContent = 'Submit'; $('#cont').disabled = false; $('#cont').onclick = stop;
      timer(st.time, 'to speak', stop);
    };
    if (st.hear) {
      $('#cont').disabled = true;
      soundButton($('#snd'), st.hear, 'shimmer', 1, true, rec);
    } else {
      timer(st.prep, 'to prepare', rec);
      $('#cont').onclick = rec;
    }
  },
};

async function ensureMic() {
  if (run.stream?.active) return;
  if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('no mic');
  const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  if (run) run.stream = s; else s.getTracks().forEach(t => t.stop());
}

async function finish() {
  const { att } = run;
  att.done = true;
  await finalize(att);
  practised();
  if (!att.only) LS.set('current', null);
  leaveTest();
  pruneAudio().catch(() => { });
  markAndShow(att);
}
