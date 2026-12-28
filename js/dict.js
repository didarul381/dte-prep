// Dictionary: new words every day (from the routine), study cards, a test on them, and revision.
// dict = { [day]: { words: [{ w, pos, bn, en, ex }], n: words asked for, at: card reached, read, best } }

// Built-in words by level, used without an API key: word|type|Bangla|simple meaning|example
const BANK = {
  1: `borrow|verb|ধার নেওয়া|to take something and give it back later|Can I borrow your pen for a minute?
journey|noun|যাত্রা|a trip from one place to another|The journey to the village took five hours.
polite|adjective|ভদ্র|showing good manners|She is always polite to her teachers.
repair|verb|মেরামত করা|to fix something broken|My uncle can repair old bicycles.
crowded|adjective|ভিড়ে ভরা|full of people|The bus was crowded this morning.
improve|verb|উন্নতি করা|to become or make better|Reading every day will improve your English.
healthy|adjective|সুস্থ|strong and not ill|Eating vegetables keeps you healthy.
neighbour|noun|প্রতিবেশী|a person who lives near you|Our neighbour has a small garden.
arrive|verb|পৌঁছানো|to reach a place|The train will arrive at six.
receive|verb|পাওয়া, গ্রহণ করা|to get something|Did you receive my message yesterday?
famous|adjective|বিখ্যাত|known by many people|He became famous after his first film.
invite|verb|আমন্ত্রণ জানানো|to ask someone to come|They want to invite us to the wedding.
weather|noun|আবহাওয়া|rain, sun, wind and so on|The weather is cold in January.
explain|verb|ব্যাখ্যা করা|to make something clear|Please explain the rule again.
quiet|adjective|শান্ত, নীরব|with little noise|The library is a quiet place.
decide|verb|সিদ্ধান্ত নেওয়া|to choose after thinking|I cannot decide which course to take.
useful|adjective|দরকারি|helpful for doing something|This map is useful for tourists.
dangerous|adjective|বিপজ্জনক|able to hurt you|It is dangerous to swim here.
prepare|verb|প্রস্তুত করা|to get ready|We must prepare for the exam.
customer|noun|ক্রেতা|a person who buys something|The customer asked for a refund.
forget|verb|ভুলে যাওয়া|to not remember|Do not forget your passport.
surprised|adjective|অবাক|feeling something is unexpected|I was surprised by the good news.
collect|verb|সংগ্রহ করা|to bring things together|My sister likes to collect old coins.
discuss|verb|আলোচনা করা|to talk about something|Let us discuss the plan tomorrow.
distance|noun|দূরত্ব|how far it is between two places|The distance between the towns is short.
simple|adjective|সহজ, সরল|easy to understand|The answer was very simple.
protect|verb|রক্ষা করা|to keep safe|A helmet can protect your head.
season|noun|ঋতু|a part of the year|Spring is my favourite season.
complain|verb|অভিযোগ করা|to say you are not happy|Guests often complain about the noise.
modern|adjective|আধুনিক|new, of the present time|The city has a modern airport.`,
  2: `reluctant|adjective|অনিচ্ছুক|not wanting to do something|He was reluctant to speak in public.
sustain|verb|বজায় রাখা|to make something continue|It is hard to sustain this speed.
thorough|adjective|পুঙ্খানুপুঙ্খ|careful and complete|The doctor did a thorough check.
scarcity|noun|ঘাটতি, স্বল্পতা|not having enough of something|The scarcity of water is a serious problem.
abandon|verb|পরিত্যাগ করা|to leave and not return|They had to abandon the old house.
beneficial|adjective|উপকারী|having a good effect|Regular exercise is beneficial to everyone.
consequence|noun|পরিণতি|a result of an action|Every choice has a consequence.
emphasize|verb|জোর দেওয়া|to show something is important|Teachers emphasize the value of practice.
significant|adjective|গুরুত্বপূর্ণ, উল্লেখযোগ্য|large or important|There was a significant rise in prices.
adapt|verb|মানিয়ে নেওয়া|to change for a new situation|Students must adapt to a new country.
evidence|noun|প্রমাণ|facts that show something is true|There is no evidence for this claim.
gradually|adverb|ধীরে ধীরে|slowly over time|Her English gradually became better.
obstacle|noun|বাধা|something that makes progress hard|Money was the main obstacle for him.
encourage|verb|উৎসাহ দেওয়া|to give someone hope or support|Parents should encourage their children to read.
accurate|adjective|নির্ভুল|correct in every detail|The report gives accurate numbers.
influence|verb|প্রভাবিত করা|to change how someone thinks or acts|Friends can influence our decisions.
available|adjective|পাওয়া যায় এমন|able to be used or found|The book is available in the library.
reduce|verb|কমানো|to make smaller or less|We should reduce plastic waste.
opportunity|noun|সুযোগ|a chance to do something|This job is a great opportunity for me.
establish|verb|প্রতিষ্ঠা করা|to start something meant to last|They plan to establish a new school.
efficient|adjective|দক্ষ, কার্যকর|working well without waste|The new system is more efficient than before.
perspective|noun|দৃষ্টিভঙ্গি|a way of thinking about something|Travel gives you a new perspective.
maintain|verb|রক্ষণাবেক্ষণ করা|to keep in good condition|It costs a lot to maintain old roads.
anxious|adjective|উদ্বিগ্ন|worried about something|She felt anxious before the interview.
contribute|verb|অবদান রাখা|to give or help together with others|Everyone can contribute to the project.
demand|noun|চাহিদা|how much people want something|The demand for electric cars is growing.
similar|adjective|একই রকম|almost the same|The two paintings look similar.
prevent|verb|প্রতিরোধ করা|to stop something from happening|Washing hands can prevent disease.
community|noun|সমাজ, জনগোষ্ঠী|people living in one area|The community built a new park.
attitude|noun|মনোভাব|how you think or feel about something|A positive attitude helps you learn.`,
  3: `ubiquitous|adjective|সর্বব্যাপী|found everywhere|Smartphones are now ubiquitous in cities.
candor|noun|অকপটতা|honest and open speech|Her candor surprised the whole committee.
exacerbate|verb|আরও খারাপ করা|to make a problem worse|Heavy traffic will exacerbate the pollution.
tenuous|adjective|দুর্বল, ক্ষীণ|very weak or thin|The link between the events is tenuous.
ambiguous|adjective|দ্ব্যর্থক, অস্পষ্ট|having more than one meaning|His ambiguous reply confused everyone.
meticulous|adjective|অত্যন্ত যত্নশীল|very careful about details|She keeps meticulous records of every test.
mitigate|verb|প্রশমিত করা|to make less harmful|Trees help to mitigate the heat.
pragmatic|adjective|বাস্তববাদী|practical, not based on theory|We need a pragmatic solution to this issue.
resilient|adjective|সহনশীল|able to recover quickly|Children are often more resilient than adults.
plausible|adjective|বিশ্বাসযোগ্য|seeming likely to be true|He gave a plausible reason for being late.
advocate|verb|সমর্থন করা, পক্ষে বলা|to support an idea in public|Many doctors advocate a sugar tax.
coherent|adjective|সুসংগত|clear and well connected|Her essay presents a coherent argument.
detrimental|adjective|ক্ষতিকর|causing harm|Lack of sleep is detrimental to memory.
inevitable|adjective|অনিবার্য|certain to happen|Some mistakes are inevitable when you learn.
scrutiny|noun|সূক্ষ্ম পরীক্ষা|careful examination|The plan came under public scrutiny last year.
alleviate|verb|লাঘব করা|to make pain or problems less|This medicine can alleviate the pain.
profound|adjective|গভীর|very great or deep|The book had a profound effect on me.
undermine|verb|দুর্বল করে দেওয়া|to make weaker slowly|Rumours can undermine trust in a team.
versatile|adjective|বহুমুখী|having many skills or uses|Rice is a versatile ingredient.
prevalent|adjective|প্রচলিত, ব্যাপক|common in a place or time|The disease is prevalent in wet regions.
comprehensive|adjective|সর্বাঙ্গীণ|including everything needed|The guide gives a comprehensive view of the topic.
discrepancy|noun|অমিল, গরমিল|a difference that should not exist|There is a discrepancy between the two reports.
innovative|adjective|উদ্ভাবনী|using new ideas|The company is known for innovative products.
arbitrary|adjective|খেয়ালখুশিমতো|not based on a reason|The limit seems completely arbitrary to me.
compelling|adjective|জোরালো, আকর্ষণীয়|very convincing or interesting|The lawyer made a compelling case.
feasible|adjective|সম্ভবপর|possible to do|It is not feasible to finish today.
nuance|noun|সূক্ষ্ম পার্থক্য|a very small difference in meaning|Translation often loses the nuance of a poem.
transient|adjective|ক্ষণস্থায়ী|lasting only a short time|Fame is often transient and unpredictable.
deteriorate|verb|অবনতি হওয়া|to become worse|The weather began to deteriorate quickly.
unprecedented|adjective|নজিরবিহীন|never having happened before|The city saw unprecedented growth in tourism.`,
};
const bankWords = l => BANK[l].split('\n').map(x => { const [w, pos, bn, en, ex] = x.split('|'); return { w, pos, bn, en, ex }; });

const builtInWords = () => ({ ...Object.fromEntries([1, 2, 3].flatMap(bankWords).map(x => [x.w, { bn: x.bn }])), ...Object.fromEntries(Object.entries(SAMPLE_LIKE).map(([w, [like, bn]]) => [w, { like, bn }])) });

const dictAll = () => LS.get('dict', {});
const dictCount = (mins = LS.get('plan', null)?.mins ?? 30) => clamp(Math.round(20 + mins / 3), 30, 50);   // 30, 40 or 50 a day
const knownWords = () => new Set([...LS.get('vocab', []).map(x => x.w.toLowerCase()), ...Object.values(dictAll()).flatMap(d => d.words.map(x => x.w))]);

function bankSet(n) {
  const known = knownWords(), lv = currentLevel(), order = [lv, lv - 1, lv + 1, lv - 2, lv + 2].filter(l => BANK[l]);
  return order.flatMap(l => shuffle(bankWords(l))).filter(x => !known.has(x.w)).slice(0, n);
}
// Two requests side by side, split by part of speech so they do not overlap; gaps are filled from the built-in words.
async function aiSet(n) {
  const out = [], add = list => { for (const x of list) if (out.length < n && !out.some(o => o.w === x.w)) out.push(x); };
  const half1 = Math.ceil(n / 2), parts = await Promise.all([aiWords(half1, 'verbs and adverbs'), aiWords(n - half1, 'nouns and adjectives')]);
  parts.forEach(add);
  if (out.length < n) add(await aiWords(n - out.length, 'any part of speech', out.map(x => x.w)).catch(() => []));
  if (out.length < n) add(bankSet(n));
  return shuffle(out);
}
async function aiWords(n, kind, skip = []) {
  if (n < 1) return [];
  const v = planView(), secs = (v?.today?.tasks || []).filter(t => SECS[t]).map(taskName), known = new Set([...knownWords(), ...skip]);
  const d = await chatJSON(SYS, `Choose ${n + 5} useful English words for a Bangla speaker preparing for the Duolingo English Test, at ${LEVEL[currentLevel()]}. ${secs.length ? `Today the learner practises: ${secs.join(', ')}. Pick words that help with these tasks.` : 'Pick words that help with reading, listening, writing and speaking.'} Only ${kind}. Single common dictionary words only, lowercase, base form, no names.
Do not use: ${[...known].slice(-300).join(', ') || 'none'}.
For each: "w" the word, "pos" its part of speech, "bn" a short Bangla meaning in Bangla script, "en" a simple English meaning of 3-10 words that does not contain the word, "ex" a natural sentence of 6-14 words containing "w" in exactly that form once.
Shape: {"words":[{"w":"","pos":"","bn":"","en":"","ex":""}]}`, x => {
    const got = new Set();
    x.words = (Array.isArray(x.words) ? x.words : []).map(i => Object.fromEntries(['w', 'pos', 'bn', 'en', 'ex'].map(k => [k, String(i?.[k] || '').trim()])))
      .map(i => ({ ...i, w: i.w.toLowerCase() }))
      .filter(i => /^[a-z]{3,}$/.test(i.w) && /[\u0980-\u09FF]/.test(i.bn) && inSentence(i) && !known.has(i.w) && !got.has(i.w) && got.add(i.w));
    need(x.words.length >= n * 0.5, `only ${x.words.length} valid words`);
    return x;
  });
  return d.words;
}
const inSentence = x => new RegExp(`\\b${x.w}\\b`, 'i').exec(x.ex);

let dictJob = null;                    // one generation at a time
function makeToday(builtIn) {
  return dictJob ||= (async () => {
    const day = dayKey(), n = dictCount(), more = n - (dictAll()[day]?.words.length || 0);
    const words = more < 1 ? [] : hasKey() && !builtIn ? await aiSet(more) : bankSet(more), all = dictAll(), old = all[day]?.words || [];
    if (words.length || old.length) { all[day] = { ...all[day], words: [...old, ...words], n, read: words.length ? false : all[day]?.read }; LS.set('dict', all); }
  })().finally(() => { dictJob = null; });
}

// ---------- Screens ----------
// A set smaller than today's goal is topped up, unless its test is already taken.
const setReady = t => t && (t.best != null || (t.n ?? 0) >= dictCount());

function dictScreen() {
  const day = dayKey(), all = dictAll(), t = setReady(all[day]) ? all[day] : null, vocab = LS.get('vocab', []), due = dueVocab().length;
  const past = Object.keys(all).filter(d => d !== day).sort().reverse();
  const empty = !t && !all[day] && !hasKey() && !bankSet(1).length;
  const n = t?.words.length;
  page(`${band('c2', 'words', `<h1>Dictionary</h1><div id="dh">${t ? `<p>আজকের নতুন শব্দ</p><p class="bignum">${n}<small> টা শব্দ${t.best != null ? ` · test ${t.best}%` : ''}</small></p><p>${t.best != null ? 'আজকের test শেষ। চাইলে আবার দিতে পারেন।' : t.read ? 'পড়া শেষ। এবার test দিয়ে দেখুন কতটা মনে আছে।' : 'আগে শব্দগুলো পড়ুন, তারপর এগুলোর উপর test দিন।'}</p>
      ${t.read ? `<a class="btn light" href="#quiz/${day}">Test দিন</a> <a class="link inv" href="#study/${day}">আবার পড়ুন</a>` : `<a class="btn light" href="#study/${day}">পড়া শুরু করুন</a> <a class="link inv" href="#quiz/${day}">সরাসরি test</a>`}`
      : empty ? '<h2>Built-in শব্দ শেষ</h2><p>নতুন শব্দ পেতে Settings-এ API key দিন। এতদিনের শব্দগুলো revision আর test দিতে থাকুন।</p><a class="btn light" href="#settings">Settings</a>'
        : '<p>আজকের নতুন শব্দ</p><h2>আপনার routine অনুযায়ী শব্দ তৈরি হচ্ছে…</h2>'}</div>`)}
    <div class="list dlinks"><a class="row" href="#review"><span>Revision<small>আগে শেখা শব্দ ঝালাই</small></span><b>${reviewDone() ? 'শেষ' : Math.min(due, REVIEW_GOAL - reviewedToday()) + ' বাকি'}</b></a>
      ${past.length ? '<a class="row" href="#quiz/week"><span>সাপ্তাহিক test<small>গত ৭ দিনের শব্দ থেকে</small></span><b aria-hidden="true">→</b></a>' : ''}</div>
    ${past.length ? `<h2>আগের দিনগুলো</h2><div class="list">${past.slice(0, 7).map(d => `<a class="row" href="#study/${d}"><span>${niceDay(d)}<small>${all[d].words.length}টা শব্দ</small></span><b>${all[d].best != null ? all[d].best + '%' : 'Test বাকি'}</b></a>`).join('')}</div>` : ''}
    <h2>সব শব্দ (${vocab.length})</h2>${vocab.length ? '<label class="field"><input id="ds" type="search" placeholder="English বা বাংলায় খুঁজুন" aria-label="শব্দ খুঁজুন" autocomplete="off"></label><div class="list" id="dl"></div><p class="muted small" id="dm"></p>' : '<p class="muted">পড়া শব্দ আর test-এর ভুল থেকে পাওয়া শব্দ এখানে জমা হবে।</p>'}`);
  if (vocab.length) {
    const draw = () => {
      const q = $('#ds').value.trim().toLowerCase(), hit = [...vocab].reverse().filter(x => !q || x.w.toLowerCase().includes(q) || x.bn.includes(q));
      $('#dl').innerHTML = hit.slice(0, 60).map(w => `<details class="row"><summary><span>${esc(w.w)}</span><small>${esc(w.bn)}</small></summary>${w.en ? `<p class="muted">${esc(w.pos)} · ${esc(w.en)}</p>` : ''}<p>${esc(w.ex)}</p></details>`).join('');
      $('#dm').textContent = !hit.length ? 'কিছু পাওয়া যায়নি।' : hit.length > 60 ? `আরও ${hit.length - 60}টা আছে, খুঁজে দেখুন।` : '';
    };
    $('#ds').oninput = draw; draw();
  }
  if (!t && !empty) {
    const box = $('#dh');
    makeToday().then(() => { if (box.isConnected) dictScreen(); }, e => {
      if (!box.isConnected) return;
      box.innerHTML = `<h2>নতুন শব্দ তৈরি হয়নি</h2><p>${esc(e.message)}</p><button class="btn light" id="dr">আবার চেষ্টা</button> <button class="link inv" id="db">Built-in শব্দ নিন</button>`;
      $('#dr').onclick = dictScreen;
      $('#db').onclick = () => makeToday(true).then(dictScreen);
    });
  }
}

function studyScreen(day) {
  const set = dictAll()[day];
  if (!set) { location.replace('#words'); return; }
  let i = set.read ? 0 : Math.min(set.at || 0, set.words.length - 1);   // continue from the card reached
  const finish = () => {
    const all = dictAll();
    all[day].read = true; LS.set('dict', all);
    addVocab(set.words, addDays(dayKey(), 1));
    location.hash = '#quiz/' + day;
  };
  const draw = () => {
    const x = set.words[i], end = i === set.words.length - 1, m = inSentence(x), all = dictAll();
    if (all[day]) { all[day].at = i; LS.set('dict', all); }
    page(`<p class="muted">${niceDay(day)} · ${i + 1} / ${set.words.length}</p><div class="meter soft"><i style="width:${(i + 1) / set.words.length * 100}%"></i></div>
      <section class="card flash"><p class="bigword" lang="en">${esc(x.w)}</p><button class="icon" id="hear" aria-label="Hear the word">${ICON.sound}</button><p class="muted">${esc(x.pos)}</p><p class="bn big">${esc(x.bn)}</p><p lang="en">${esc(x.en)}</p><p class="q" lang="en">${m ? `${esc(x.ex.slice(0, m.index))}<b>${esc(m[0])}</b>${esc(x.ex.slice(m.index + m[0].length))}` : esc(x.ex)}</p></section>
      <p></p><button class="btn ghost" id="pv" ${i ? '' : 'disabled'}>আগের</button> <button class="btn" id="nx">${end ? 'পড়া শেষ, test দিন' : 'পরের শব্দ'}</button> <a class="link" href="#words">Dictionary</a>`);
    $('#hear').onclick = () => browserSay(x.w).catch(() => { });
    $('#pv').onclick = () => { i--; draw(); };
    $('#nx').onclick = () => { if (end) finish(); else { i++; draw(); } };
  };
  draw();
}

// Short sets: two questions for each word, first recognise it, then produce it. Long sets: one question each, mixed.
function quizItems(words) {
  const others = [...words, ...LS.get('vocab', []), ...bankWords(1), ...bankWords(2), ...bankWords(3)];
  const options = (x, k) => shuffle([x[k], ...[...new Set(shuffle(others).filter(o => o.w !== x.w && o.bn !== x.bn).map(o => o[k]))].slice(0, 3)]);
  const ask = (x, t) => t === 'word' ? { x, t, o: options(x, 'w') } : t === 'mean' ? { x, t, o: options(x, 'bn') } : { x, t: inSentence(x) ? t : 'spell' };
  if (words.length > 15) return shuffle(words).map((x, i) => ask(x, ['mean', 'gap', 'word', 'spell'][i % 4]));
  const know = shuffle(words).map((x, i) => ask(x, i % 2 ? 'word' : 'mean'));
  const use = shuffle(words).map((x, i) => ask(x, i % 3 === 2 ? 'spell' : 'gap'));
  return [...know, ...use];
}
function quizScreen(arg) {
  const all = dictAll(), from = addDays(dayKey(), -7);
  const words = arg === 'week' ? shuffle(Object.keys(all).filter(d => d >= from).flatMap(d => all[d].words)).slice(0, 30) : all[arg]?.words;
  if (!words?.length) { location.replace('#words'); return; }
  runQuiz(words, arg);
}
function runQuiz(words, arg) {
  const qs = quizItems(words), wrong = new Map();
  let i = 0, right = 0;
  const show = () => {
    if (i >= qs.length) return done();
    const { x, t, o } = qs[i], m = inSentence(x), h = half(x.w);
    const ask = { mean: 'শব্দটার অর্থ কোনটা?', word: 'কোন শব্দটার অর্থ এটা?', gap: 'শব্দের বাকি অক্ষরগুলো লিখুন', spell: 'শুনে বানান লিখুন' }[t];
    page(`<p class="muted">${i + 1} / ${qs.length}</p><div class="meter soft"><i style="width:${i / qs.length * 100}%"></i></div><p class="ask">${ask}</p>
      ${t === 'mean' ? `<p class="bigword" lang="en">${esc(x.w)}</p>` : t === 'word' ? `<p class="bigword bn">${esc(x.bn)}</p>` : t === 'gap' ? `<p class="ctext" lang="en">${esc(x.ex.slice(0, m.index))}${gapHTML(m[0].slice(0, h), m[0].length - h)}${esc(x.ex.slice(m.index + m[0].length))}</p><p class="muted">অর্থ: ${esc(x.bn)}</p>`
        : `<div class="snd"><button class="sound" id="hear" aria-label="Play the word">${ICON.sound}</button><span>অর্থ: ${esc(x.bn)}</span></div><label class="field"><input id="sp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="শব্দটা লিখুন"></label>`}
      ${o ? optionsHTML(o) : ''}<div id="fb" aria-live="polite"></div><p></p>${o ? '' : '<button class="btn" id="ck">মিলিয়ে দেখুন</button>'}<button class="btn" id="nx" hidden>পরেরটা</button> <button class="link" id="quit">বন্ধ করুন</button>`);
    let over = false;
    const mark = ok => {
      if (over) return;
      over = true;
      if (ok) right++; else wrong.set(x.w, x);
      $('#fb').innerHTML = `<div class="${ok ? 'okbox' : 'warn'} fbk"><b>${ok ? 'ঠিক হয়েছে' : 'ভুল হয়েছে'}</b> ${esc(x.w)} = ${esc(x.bn)}<br><span lang="en">${esc(x.ex)}</span></div>`;
      if ($('#ck')) $('#ck').hidden = true;
      $('#nx').hidden = false; $('#nx').focus();
    };
    $('#nx').onclick = () => { i++; show(); };
    $('#quit').onclick = () => { if (!i || confirm('Test বন্ধ করবেন? এই test-এর নম্বর থাকবে না।')) location.hash = '#words'; };
    if (o) $$('.opt').forEach(b => b.onclick = () => {
      const v = o[+b.dataset.i], key = t === 'mean' ? x.bn : x.w;
      $$('.opt').forEach(q => { q.disabled = true; if (o[+q.dataset.i] === key) q.classList.add('good'); });
      if (v !== key) b.classList.add('bad');
      b.setAttribute('aria-checked', 'true');
      mark(v === key);
    });
    else if (t === 'gap') {
      const get = wireGaps(() => check()), check = () => { const v = get()[0]; if (!v) return; $('.gap input').disabled = true; mark(v.toLowerCase() === m[0].slice(h).toLowerCase()); };
      $('#ck').onclick = check;
    } else {
      const el = $('#sp'), check = () => { const v = el.value.trim(); if (!v) return; el.disabled = true; mark(v.toLowerCase() === x.w); };
      const play = () => browserSay(x.w).catch(() => { });
      $('#hear').onclick = play; $('#ck').onclick = check;
      el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
      el.focus(); play();
    }
  };
  const done = () => {
    const pct = Math.round(right / qs.length * 100), bad = [...wrong.values()], all = dictAll();
    practised();
    if (all[arg]) { all[arg].read = true; all[arg].best = Math.max(all[arg].best ?? 0, pct); LS.set('dict', all); }
    addVocab(words, addDays(dayKey(), 1));
    const due = new Set(dueVocab().map(x => x.w));
    for (const x of words) if (wrong.has(x.w)) gradeVocab(x.w, false); else if (due.has(x.w) && arg) gradeVocab(x.w, true);
    entering = true;
    page(`${band('c2', 'words', `<h1>Test শেষ</h1><p>${qs.length}টা প্রশ্নের মধ্যে ${right}টা ঠিক</p><p class="bignum">${pct}<small>%</small></p><p>${!bad.length ? 'দারুণ! সব শব্দ মনে আছে।' : `${bad.length}টা শব্দ আরেকবার দেখুন। এগুলো কাল revision-এ আসবে।`}</p>${ring(pct / 100)}`)}
      ${bad.length ? `<h2>যেগুলো ভুল হয়েছে</h2><div class="list">${bad.map(x => `<div class="row"><span lang="en">${esc(x.w)}<small>${esc(x.ex)}</small></span><b>${esc(x.bn)}</b></div>`).join('')}</div>` : ''}
      <p></p>${bad.length ? '<button class="btn" id="again">ভুলগুলো আবার দিন</button> ' : ''}${LS.get('plan', null) ? `<a class="btn ${bad.length ? 'ghost' : ''}" href="#prep">আজকের routine</a> ` : ''}<a class="btn ghost" href="#words">Dictionary</a>`);
    if (bad.length) $('#again').onclick = () => runQuiz(bad, null);
  };
  show();
}

// Daily revision goal, so the pile of old words never takes over the day.
const REVIEW_GOAL = 40;
const reviewedToday = () => { const r = LS.get('rev', null); return r?.day === dayKey() ? r.n : 0; };
const reviewDone = () => !dueVocab().length || reviewedToday() >= REVIEW_GOAL;

function reviewScreen(more) {
  const due = dueVocab().sort((a, b) => a.box - b.box || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0)), c = due[0], n = reviewedToday();   // least known first
  if (c && n >= REVIEW_GOAL && more !== 'more') return page(`${band('c2', 'words', '<h1>Revision</h1>')}<div class="okbox">আজকের ${REVIEW_GOAL}টা শব্দের revision শেষ।</div><p>আরও ${due.length}টা বাকি আছে। সময় থাকলে করুন, না হলে কাল আসবে।</p><a class="btn" href="#words">Dictionary</a> <a class="btn ghost" href="#review/more">আরও করুন</a>`);
  if (!c) return page(`${band('c2', 'words', '<h1>Revision</h1><p>মনে রাখার সবচেয়ে সহজ উপায় বারবার দেখা।</p>')}<div class="okbox">আজকের revision শেষ।</div><a class="btn" href="#words">Dictionary</a>`);
  page(`<h1>Revision</h1><p class="muted">আজ বাকি ${n < REVIEW_GOAL ? Math.min(due.length, REVIEW_GOAL - n) : due.length}</p>
    <section class="card flash"><p class="bigword" lang="en">${esc(c.w)}</p><button class="icon" id="hear" aria-label="Hear the word">${ICON.sound}</button><div id="back" hidden><p class="bn">${esc(c.bn)}</p><p lang="en">${esc(c.ex)}</p></div><div id="acts"><button class="btn" id="show">Show meaning</button></div></section>`);
  $('#hear').onclick = () => browserSay(c.w).catch(() => { });
  $('#show').onclick = () => {
    $('#back').hidden = false;
    $('#acts').innerHTML = '<button class="btn ghost" id="n">ভুলে গেছি</button> <button class="btn" id="y">জানি</button>';
    const grade = knew => { gradeVocab(c.w, knew); LS.set('rev', { day: dayKey(), n: reviewedToday() + 1 }); render(); };
    $('#n').onclick = () => grade(false);
    $('#y').onclick = () => grade(true);
  };
}
