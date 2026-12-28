// Preparation: a day-by-day routine. Tasks tick themselves off from the attempt history.
// plan = { start: 'YYYY-MM-DD', days, mins, log: { [day]: { tasks, flags } } }

// Minutes for one task: short lesson + practice + looking at the result.
const PLAN_MIN = { rs: 4, fib: 5, rc: 11, lt: 9, ir: 18, il: 18, wp: 6, iw: 11, sp: 5, rts: 5, is: 7, ws: 8, ss: 7, full: 65, words: 5, guide: 5 };
const taskMin = (t, mins) => t === 'dict' ? { 30: 12, 40: 16, 50: 20 }[dictCount(mins)] : PLAN_MIN[t];
const PLAN_LIMIT = [3, 120];
const PHASES = [
  { n: 'ভিত্তি', d: 'প্রতিটা প্রশ্নের ধরন চেনা আর নিয়ম শেখা।' },
  { n: 'দক্ষতা বাড়ানো', d: 'দুর্বল section-এ বেশি সময় দেওয়া।' },
  { n: 'পরীক্ষার প্রস্তুতি', d: 'সময় ধরে practice আর mock test।' },
];

const LESSONS = {
  rs: { tips: ['শব্দের শেষ অংশ দেখুন: -tion, -ous, -ment থাকলেই শব্দ আসল হয় না।', 'মনে মনে উচ্চারণ করুন। আগে কোথাও পড়েছেন মনে হলে Yes দিন।', '৫ সেকেন্ডে উত্তর না দিলে ভুল ধরা হয়, তাই একটা উত্তর দিন।'], ex: ['reluctant = real', 'pertation = fake'] },
  fib: { tips: ['আগে পুরো বাক্য পড়ুন, তারপর শব্দ ভাবুন।', 'কোন ধরনের শব্দ লাগবে ঠিক করুন: noun, verb, নাকি adjective।', 'ঘরের সংখ্যা দেখে বানান মেলান। Plural -s আর -ed খেয়াল করুন।'], ex: ['I got up really ear__ → early'] },
  rc: { tips: ['প্রথম আর শেষ বাক্য পুরো থাকে। সেখান থেকে বিষয়টা বুঝুন।', 'ছোট শব্দ (the, and, of, to) আগে পূরণ করুন।', 'কঠিন শব্দে আটকে থাকবেন না। শেষে ফিরে আসুন।', 'শেষ ২০ সেকেন্ড বানান দেখুন।'], ex: ['th_ → the', 'wh___ → which', 'bec____ → because'] },
  lt: { tips: ['প্রথমবার শুধু শুনুন আর অর্থ বুঝুন।', 'দ্বিতীয়বার লিখুন, তৃতীয়বার মিলিয়ে দেখুন।', 'a, the, -s, -ed সহজে বাদ পড়ে। Grammar দিয়ে যাচাই করুন।', 'বড় হাতের অক্ষর আর শেষে full stop দিন।'], ex: ['She has lived here for ten years.'] },
  ir: { tips: ['আগে প্রতি অনুচ্ছেদের মূল কথা ধরুন।', 'ফাঁকা বাক্য বাছার সময় আগের আর পরের বাক্যের যোগসূত্র দেখুন।', 'Highlight-এ শুধু উত্তরটুকু নিন, পুরো অনুচ্ছেদ নয়।', 'Title আর main idea পুরো লেখার হবে, এক অংশের নয়।'], ex: ['However = বিপরীত কথা', 'As a result = ফলাফল', 'For instance = উদাহরণ'] },
  il: { tips: ['Scenario থেকে তিনটা জিনিস ধরুন: আপনি কে, কার সাথে কথা, কী চান।', 'যে উত্তর আগের কথার সাথে মেলে না, সেটা বাদ দিন।', 'প্রতিটা কথা একবারই শোনা যায়, তাই শোনার সময় option পড়বেন না।', 'Summary-তে লিখুন: কে, কী সমস্যা, কী ঠিক হলো।'], ex: ['The student asked the professor for…', 'In the end, they agreed to…'] },
  wp: { tips: ['প্রথম বাক্যে পুরো ছবিটা এক কথায় বলুন।', 'তারপর মানুষ, কাজ, জায়গা আর রং লিখুন।', 'শেষে একটা অনুমান যোগ করুন।', '৩–৪টা পূর্ণ বাক্য লিখুন, শেষ ১০ সেকেন্ড বানান দেখুন।'], ex: ['This photo shows…', 'In the background, there is…', 'It seems that… because…'] },
  iw: { tips: ['শুরুতেই নিজের মত পরিষ্কার লিখুন।', 'একটা কারণ আর একটা বাস্তব উদাহরণ দিন।', 'Follow-up-এ আগের কথা আবার লিখবেন না, নতুন দিক আনুন।', 'শেষ ৩০ সেকেন্ড grammar দেখুন।'], ex: ['In my opinion, …', 'The main reason is that…', 'For example, last year I…'] },
  sp: { tips: ['২০ সেকেন্ডে তিনটা জিনিস ঠিক করুন: কে, কী করছে, কোথায়।', 'সামনে থেকে পেছনে, অথবা বাম থেকে ডানে বর্ণনা করুন।', 'থেমে গেলে অনুভূতি বা কারণ নিয়ে বলুন।', 'অন্তত ৬০ সেকেন্ড কথা বলুন।'], ex: ['The first thing I notice is…', 'On the left, I can see…', 'They might be…'] },
  rts: { tips: ['প্রতিটা ছোট প্রশ্নের উত্তর ১–২ বাক্যে দিন।', 'নিজের জীবনের ঘটনা বলুন, মনে করা সহজ হয়।', 'ভুল হলে থামবেন না, ঠিক করে এগিয়ে যান।'], ex: ["I'd like to talk about…", 'What I remember most is…', "That's why it was important to me."] },
  is: { tips: ['প্রশ্ন একবারই শোনা যায়। মূল শব্দটা ধরুন।', 'প্রথম বাক্যেই সরাসরি উত্তর দিন।', 'তারপর কারণ আর উদাহরণ দিয়ে ২৫–৩০ সেকেন্ড ভরুন।'], ex: ['Yes, definitely, because…', 'To be honest, I prefer…', 'For instance, …'] },
  ws: { tips: ['৩০ সেকেন্ডে দুটো point ঠিক করুন।', 'গঠন: মত, কারণ ১, কারণ ২, শেষ কথা।', 'ছোট আর বড় বাক্য মিলিয়ে লিখুন।', 'একই শব্দ বারবার না লিখে সমার্থক শব্দ দিন।'], ex: ['There are two main reasons for this.', 'Another important point is…', 'Overall, I believe…'] },
  ss: { tips: ['৩০ সেকেন্ডে শুরু, মাঝখান আর শেষ ভাবুন।', 'একটা গল্প বা উদাহরণ বিস্তারিত বলুন।', 'অন্তত দেড় থেকে দুই মিনিট বলুন।', 'তাড়াহুড়ো নয়, স্পষ্ট করে বলুন।'], ex: ['Let me start with…', 'A good example of this is…', 'So, to sum up, …'] },
};

const addDays = (day, n) => { const d = new Date(day + 'T00:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const dayDiff = (a, b) => Math.round((new Date(a + 'T00:00') - new Date(b + 'T00:00')) / 864e5);
const planPhase = (i, n) => PHASES[i < n * 0.4 ? 0 : i < n * 0.8 ? 1 : 2];

// Mock tests: first day (to find the level), then weekly, then the day before the last.
const isMockDay = (i, n) => i === 0 || i === n - 2 || (i % 7 === 0 && i < n - 4);

// Picks sections for one day (mock tests do not count as practising a section): long unpractised and far below target first, with a mix of skills.
function pickSections(i, budget, state) {
  const out = [], used = {};
  let left = budget;
  while (out.length < 8) {
    const best = Object.keys(SECS).filter(k => !out.includes(k) && PLAN_MIN[k] <= left + (out.length ? 0 : 5))   // the first pick may run 5 minutes over, so long sections also get their turn
      .map(k => ({ k, p: (i - state.last[k]) * (1 + 2 * state.gap[k]) * 0.4 ** (used[SECS[k].skill] || 0) }))
      .sort((a, b) => b.p - a.p)[0];
    if (!best) break;
    out.push(best.k); left -= PLAN_MIN[best.k];
    used[SECS[best.k].skill] = (used[SECS[best.k].skill] || 0) + 1;
  }
  return out;
}
function planState(plan) {
  const hist = LS.get('hist', []), target = settings().target, last = {}, gap = {};
  for (const k of Object.keys(SECS)) {
    const seenIn = hist.filter(h => h.only === k).at(-1), scored = hist.filter(h => h.sec?.[k] != null).at(-1);
    last[k] = seenIn ? dayDiff(seenIn.day, plan.start) : -4;
    gap[k] = scored ? clamp((target + 10 - scored.sec[k]) / 60, 0, 1) : 0.5;
  }
  return { last, gap };
}
function planTasks(plan, i, state) {
  if (isMockDay(i, plan.days)) return [...(i === 0 ? ['guide'] : []), 'full', 'words', 'dict'];
  const budget = i === plan.days - 1 ? 8 : plan.mins - PLAN_MIN.words - taskMin('dict', plan.mins);   // last day stays light
  return ['words', 'dict', ...pickSections(i, budget, state)];
}

function taskDone(plan, day, t) {
  if (t === 'words' || t === 'guide') return !!plan.log[day]?.flags[t];
  if (t === 'dict') return dictAll()[day]?.best != null;
  return LS.get('hist', []).some(h => h.day === day && (t === 'full' ? h.mode === 'full' : h.only === t));
}
function flagTask(t) {
  const plan = LS.get('plan', null), l = plan?.log[dayKey()];
  if (l && !l.flags[t]) { l.flags[t] = true; LS.set('plan', plan); }
}

// Whole routine: past days as they happened, today fixed once shown, later days as a forecast from current scores.
function planView() {
  const plan = LS.get('plan', null);
  if (!plan) return null;
  const today = dayKey(), ti = dayDiff(today, plan.start), state = planState(plan);
  if (ti >= 0 && ti < plan.days) {
    if (!plan.log[today]) { plan.log[today] = { tasks: planTasks(plan, ti, state), flags: {} }; LS.set('plan', plan); }
    if (!plan.log[today].tasks.includes('dict')) { plan.log[today].tasks.push('dict'); LS.set('plan', plan); }   // plans made before the dictionary
    if (reviewDone() && !plan.log[today].flags.words) { plan.log[today].flags.words = true; LS.set('plan', plan); }
  }
  const days = [];
  for (let i = 0; i < plan.days; i++) {
    const day = addDays(plan.start, i), tasks = plan.log[day]?.tasks || (i > ti ? planTasks(plan, i, state) : []);
    if (i >= ti) for (const t of tasks) if (t in state.last) state.last[t] = i;
    const done = i > ti ? 0 : tasks.filter(t => taskDone(plan, day, t)).length;
    const st = i > ti ? 'next' : tasks.length && done === tasks.length ? 'done' : i === ti ? 'today' : done ? 'part' : 'miss';
    days.push({ i, day, tasks, done, st });
  }
  return { plan, ti, days, today: days[ti] || null, over: ti >= plan.days };
}

const taskName = t => t === 'full' ? 'Full mock test' : t === 'words' ? 'Words revision' : t === 'dict' ? 'Dictionary: নতুন শব্দ' : t === 'guide' ? 'DET Guide পড়ুন' : SECS[t].n;
const taskNote = (t, mins) => `${taskMin(t, mins)} min · ${t === 'full' ? 'নিজের level জানুন' : t === 'words' ? 'জমা শব্দ ঝালাই' : t === 'dict' ? `${dictCount(mins)}টা শব্দ পড়ুন, তারপর test` : t === 'guide' ? 'পরীক্ষার পুরো ধারণা' : cap(SECS[t].skill)}`;
const taskLook = t => ({ full: ['c1', 'practice'], words: ['c2', 'words'], dict: ['c2', 'words'], guide: ['c4', 'guide'] })[t] || SKILL_LOOK[SECS[t].skill];
const meter = f => `<div class="meter"><i style="width:${Math.round(f * 100)}%"></i></div>`;

function prepScreen(arg) {
  const v = planView();
  if (!v || arg === 'new') return prepSetup(v);
  const { plan, ti, days, today } = v;
  if (v.over) return prepFinished(v);
  const next = today.tasks.find(t => !taskDone(plan, today.day, t)), ph = planPhase(ti, plan.days);
  page(`${band('c1', 'prep', `<h1>Preparation</h1><p>${plan.days} দিনের plan · ${ph.n}</p><p class="bignum">Day ${ti + 1}<small> / ${plan.days}</small></p>${meter(today.done / today.tasks.length)}
      <p>${next ? `আজ ${today.tasks.length}টার মধ্যে ${today.done}টা কাজ শেষ। ${ph.d}` : 'আজকের সব কাজ শেষ। কাল আবার দেখা হবে!'}</p>${next ? `<button class="btn light" data-task="${next}">${today.done ? 'পরের কাজ' : 'শুরু করুন'}: ${taskName(next)}</button>` : ''}`)}
    ${hasKey() ? '' : '<div class="warn">API key ছাড়া প্রতিদিন একই built-in প্রশ্ন আসবে, আর writing ও speaking-এর নম্বর হবে না। <a href="#settings">Settings-এ key দিন</a>।</div>'}
    <h2>আজকের routine</h2><div class="list">${today.tasks.map(t => { const ok = taskDone(plan, today.day, t); return `<button class="row task" data-task="${t}"><span class="tick ${taskLook(t)[0]} ${ok ? 'on' : ''}">${ICON[ok ? 'check' : taskLook(t)[1]]}</span><span class="grow">${taskName(t)}<small>${taskNote(t, plan.mins)}</small></span><b>${ok ? 'শেষ' : '→'}</b></button>`; }).join('')}</div>
    <h2>পুরো routine</h2><p class="muted small">যেকোনো দিনে চাপ দিয়ে দেখুন। আপনার score অনুযায়ী সামনের দিনগুলো বদলাতে পারে।</p>
    <div class="days">${days.map(d => `<button class="day ${d.st} ${d.i === ti ? 'now' : ''}" data-day="${d.i}" aria-label="Day ${d.i + 1}, ${DAY_ST[d.st]}${isMockDay(d.i, plan.days) ? ', mock test' : ''}">${d.i + 1}<small>${d.st === 'done' ? '✓' : d.st === 'miss' ? '✕' : isMockDay(d.i, plan.days) ? 'Mock' : '·'}</small></button>`).join('')}</div>
    <div id="dd" class="card dayinfo" aria-live="polite" hidden></div>
    ${reminderCard()}
    <p></p><a class="btn ghost" href="#prep/new">Plan বদলান</a>`);
  wireReminder();
  $$('[data-task]').forEach(b => b.onclick = () => openTask(b.dataset.task));
  $$('[data-day]').forEach(b => b.onclick = () => {
    const d = days[+b.dataset.day];
    $$('[data-day]').forEach(x => x.toggleAttribute('data-on', x === b));
    $('#dd').hidden = false;
    $('#dd').innerHTML = `<b>Day ${d.i + 1}, ${niceDay(d.day)}</b> <span class="muted small">${planPhase(d.i, plan.days).n} · ${DAY_ST[d.st]}</span>${d.tasks.length ? `<ul>${d.tasks.map(t => `<li>${taskName(t)} <span class="muted small">${taskMin(t, plan.mins)} min</span>${d.i <= ti && taskDone(plan, d.day, t) ? ' ✓' : ''}</li>`).join('')}</ul>` : '<p class="muted">এই দিনে app খোলা হয়নি। বাদ পড়া section পরের দিনগুলোতে আগে আসবে।</p>'}`;
  });
}
const DAY_ST = { done: 'শেষ', today: 'আজ', part: 'আংশিক শেষ', miss: 'বাদ গেছে', next: 'সামনে' };

function openTask(t) {
  if (t === 'guide') { flagTask('guide'); location.hash = '#guide'; }
  else if (t === 'words') location.hash = '#review';
  else if (t === 'dict') location.hash = '#words';
  else if (t === 'full') { if (LS.get('current', null)) resumeAttempt(); else launch(null); }
  else location.hash = '#lesson/' + t;
}

function prepSetup(v) {
  const s = settings(), exam = s.exam ? dayDiff(s.exam, dayKey()) : 0, old = v?.plan;
  const opts = [[7, '7 দিন', 'দ্রুত ঝালাই'], [15, '15 দিন', 'মোটামুটি জানা থাকলে'], [30, '30 দিন', 'বেশিরভাগের জন্য ভালো'], [60, '60 দিন', 'শুরু থেকে শিখলে']];
  if (exam >= PLAN_LIMIT[0] && exam <= PLAN_LIMIT[1] && !opts.some(o => o[0] === exam)) opts.push([exam, `${exam} দিন`, 'আপনার exam পর্যন্ত']);
  const pick = old?.days ?? (exam >= PLAN_LIMIT[0] && exam <= PLAN_LIMIT[1] ? exam : 30), listed = opts.some(o => o[0] === pick), mins = old?.mins ?? 60;
  const radio = (name, val, on, title, note) => `<label class="pick"><input type="radio" name="${name}" value="${val}" ${on ? 'checked' : ''}><span><b>${title}</b><small>${note}</small></span></label>`;
  page(`${band('c1', 'prep', `<h1>${old ? 'নতুন plan বানান' : 'Preparation plan'}</h1><p>কত দিন সময় আছে বলুন, প্রতিদিনের routine তৈরি হয়ে যাবে। প্রতিদিন শুধু সেদিনের কাজগুলো করুন।</p>`)}
    <form id="pf"><h2>কত দিন প্রস্তুতি নেবেন?</h2><div class="picks">${opts.map(o => radio('days', o[0], o[0] === pick, o[1], o[2])).join('')}${radio('days', 'own', !listed, 'নিজের মতো', `${PLAN_LIMIT[0]}–${PLAN_LIMIT[1]} দিন`)}</div>
    <label class="field" id="own" ${listed ? 'hidden' : ''}><span>কত দিন?</span><input name="own" type="number" inputmode="numeric" min="${PLAN_LIMIT[0]}" max="${PLAN_LIMIT[1]}" value="${listed ? 20 : pick}"></label>
    <h2>প্রতিদিন কত সময় দেবেন?</h2><div class="picks">${[[30, 'ব্যস্ত থাকলে'], [60, 'ভালো গতি'], [90, 'দ্রুত উন্নতি']].map(([m, n]) => radio('mins', m, m === mins, `${m} min`, n)).join('')}</div>
    <p class="muted small">Mock test-এর দিনে প্রায় দেড় ঘণ্টা লাগবে।</p>
    <label class="field"><span>Target score (10–160)</span><input name="target" type="number" inputmode="numeric" min="10" max="160" value="${esc(s.target)}"></label>
    <button class="btn">Routine তৈরি করুন</button>${old ? ' <a class="btn ghost" href="#prep">ফিরে যান</a>' : ''}</form>`);
  const f = $('#pf'), sync = () => { const on = f.days.value === 'own'; $('#own').hidden = !on; f.own.disabled = !on; };
  $$('[name=days]').forEach(r => r.onchange = sync); sync();
  f.onsubmit = e => {
    e.preventDefault();
    if (old && !v.over && !confirm('এখনকার plan বাদ দিয়ে আজ থেকে নতুন plan শুরু হবে। Score আর history থাকবে। চালিয়ে যাবেন?')) return;
    const days = clamp(Math.round(+(f.days.value === 'own' ? f.own.value : f.days.value)) || 30, ...PLAN_LIMIT);
    saveSettings({ target: clamp(+f.target.value || 120, 10, 160) });
    LS.set('plan', { start: dayKey(), days, mins: +f.mins.value, log: {} });
    if (location.hash === '#prep') render(); else location.hash = '#prep';
  };
}

function prepFinished({ plan, days }) {
  const end = addDays(plan.start, plan.days - 1), full = LS.get('hist', []).filter(h => h.mode === 'full' && h.overall != null && h.day >= plan.start && h.day <= end);
  const a = full[0], b = full.at(-1);
  page(`${band('c1', 'prep', `<h1>Preparation</h1><p>${plan.days} দিনের plan শেষ</p><p class="bignum">${days.filter(d => d.st === 'done').length}<small> / ${plan.days} দিন পুরো করেছেন</small></p>${full.length > 1 ? `<p>প্রথম mock test: ${a.overall}, শেষ mock test: ${b.overall}</p>` : ''}`)}
    <p></p><a class="btn" href="#prep/new">নতুন plan বানান</a> <a class="btn ghost" href="#progress">Progress দেখুন</a>`);
}

function lessonScreen(k) {
  const l = LESSONS[k], s = SECS[k];
  if (!l) { location.replace('#prep'); return; }
  page(`${band(...SKILL_LOOK[s.skill], `<p class="over">${cap(s.skill)} · ${s.time}</p><h1>${s.n}</h1><p>${s.help}</p>`)}
    <h2>কৌশল</h2><ol class="card lesson">${l.tips.map(t => `<li>${t}</li>`).join('')}</ol>
    <h2>${['writing', 'speaking'].includes(s.skill) ? 'কাজে লাগবে এমন বাক্য' : 'উদাহরণ'}</h2><div class="list">${l.ex.map(x => `<div class="row"><span lang="en">${esc(x)}</span></div>`).join('')}</div>
    <p></p><button class="btn" data-prac="${k}">Practice শুরু করুন</button> <a class="btn ghost" href="#prep">Routine-এ ফিরুন</a>`);
  wirePractice();
}

// The plan in short, for Home and for the AI tutor.
function planInfo() {
  const v = planView();
  if (!v) return { title: 'Preparation plan বানান', note: '15 বা 30 দিনের প্রতিদিনের routine' };
  if (v.over) return { title: 'Preparation plan শেষ', note: 'ফলাফল দেখুন' };
  return { title: `Preparation: Day ${v.ti + 1} / ${v.plan.days}`, note: `আজ ${v.today.tasks.length}টার মধ্যে ${v.today.done}টা কাজ শেষ`, part: v.today.done / v.today.tasks.length };
}
function planForAI() {
  const v = planView();
  return v?.today ? `day ${v.ti + 1} of ${v.plan.days}, ${v.plan.mins} minutes a day, today: ${v.today.tasks.map(t => t === 'guide' ? 'DET guide' : t === 'dict' ? 'new words' : taskName(t)).join(', ')}` : 'none';
}
