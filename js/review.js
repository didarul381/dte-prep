// Result page: how each kind of question is shown. Every section gets the view that makes its mistakes easiest to see.
const grade = a => a.s >= 0.99 ? 'good' : a.s >= 0.5 && !(a.t === 'rs' || a.t === 'fib') ? 'mid' : 'bad';
const GRADES = { bad: ['x', 'ভুল হয়েছে'], mid: ['part', 'আংশিক ঠিক'], good: ['check', 'ঠিক হয়েছে'] };
const byResult = (list, row) => Object.entries(GRADES).map(([g, [icon, name]]) => { const l = list.filter(([, a]) => grade(a) === g); return l.length ? `<h3 class="wh ${g}">${ICON[icon]} ${name} ${l.length}টা</h3>${l.map(row).join('')}` : ''; }).join('');

// "7 of 10 right", in the unit that fits the section
function countLine(k, list) {
  const a = list.map(([, x]) => x).filter(x => typeof x.s === 'number');
  if (!a.length) return '';
  if (k === 'rc') { const g = a.map(x => ctest(x.text).filter(t => t.m).length); return `${g.reduce((n, x) => n + x, 0)}টা ফাঁকার মধ্যে ${a.reduce((n, x, i) => n + Math.round(x.s * g[i]), 0)}টা ঠিক`; }
  return `${a.length}টা ${{ rs: 'শব্দের', fib: 'বাক্যের', lt: 'বাক্যের' }[k] || 'প্রশ্নের'} মধ্যে ${a.filter(x => grade(x) === 'good').length}টা পুরো ঠিক`;
}

// Read and Select: mistakes first; an invented word is shown next to the real word it looks like.
function reviewWords(list, att) {
  const known = { ...builtInWords(), ...att.res.words };
  const row = ([, a]) => {
    const i = known[a.w] || {}, hear = w => `<button class="icon" data-hear="${esc(w)}" aria-label="Hear ${esc(w)}">${ICON.sound}</button>`;
    return `<div class="wrow"><div class="wmain"><b lang="en">${esc(a.w)}</b> <span class="tag ${a.real ? 'good' : 'mid'}">${a.real ? 'আসল শব্দ' : 'বানানো শব্দ'}</span>
      ${a.s ? '' : `<small>${a.v == null ? 'সময়ের মধ্যে উত্তর দেননি' : `আপনি বলেছেন ${a.v ? 'Yes (আসল)' : 'No (বানানো)'}`}</small>`}
      ${a.real && i.bn ? `<p class="bn">${esc(i.bn)}</p>` : ''}</div>
      ${a.real ? hear(a.w) : i.like ? `<div class="wlike"><small>কাছাকাছি আসল শব্দ</small><b lang="en">${esc(i.like)}</b><p class="bn">${esc(i.bn)}</p></div>${hear(i.like)}` : ''}</div>`;
  };
  return `${byResult(list, row)}<p class="muted small" id="wnote" role="status"></p>`;
}
// Meanings and look-alikes come from the AI once per result and are kept with it.
async function wireWords(list, att) {
  const box = $('#rsw');
  if (!box) return;
  const draw = () => { box.innerHTML = reviewWords(list, att); $$('#rsw [data-hear]').forEach(b => b.onclick = () => browserSay(b.dataset.hear).catch(() => { })); };
  draw();
  const known = { ...builtInWords(), ...att.res.words }, ask = list.map(([, a]) => a).filter(a => !known[a.w]);
  if (!ask.length) return;
  if (!hasKey()) { $('#wnote').textContent = 'Settings-এ API key দিলে সব শব্দের অর্থ আর কাছাকাছি আসল শব্দ দেখা যাবে।'; return; }
  const load = async () => {
    $('#wnote').textContent = 'শব্দের অর্থ আনা হচ্ছে…';
    try {
      const got = await explainWords(ask);
      att.res.words = { ...att.res.words, ...Object.fromEntries(ask.map(a => [a.w, {}])), ...got };   // a word without a usable answer is not asked again
      await DB.set('att:' + att.id, att);
      addVocab(list.filter(([, a]) => a.real && !a.s && got[a.w]).map(([, a]) => ({ w: a.w, bn: got[a.w].bn, ex: got[a.w].ex })));
      if (box.isConnected) draw();
    } catch (e) {
      if (!box.isConnected) return;
      $('#wnote').innerHTML = `শব্দের অর্থ আনা যায়নি: ${esc(e.message)} <button class="link" id="wre">আবার চেষ্টা করুন</button>`;
      $('#wre').onclick = load;
    }
  };
  const sec = box.closest('details');
  if (sec.open) load(); else sec.addEventListener('toggle', load, { once: true });   // in a full test, only when it is opened
}

const NONE = '<em>উত্তর দেননি</em>';
const hearBtn = (w, text = '') => `<button class="${text ? 'link' : 'icon'}" data-hear="${esc(w)}" aria-label="Hear it">${ICON.sound}${text ? ' ' + text : ''}</button>`;
const why = (id, att) => att.res.expl[id] && att.res.expl[id] !== '—' ? `<p class="why bn"><b>কেন?</b> ${esc(att.res.expl[id])}</p>` : '';
const answers = (yours, correct, ok) => ok ? `<p class="ans good">${ICON.check}<span lang="en">${esc(correct)}</span></p>`
  : `<p class="ans bad">${ICON.x}<span><small>আপনার উত্তর</small><span lang="en">${esc(yours) || NONE}</span></span></p><p class="ans good">${ICON.check}<span><small>সঠিক উত্তর</small><span lang="en">${esc(correct)}</span></span></p>`;
const swap = (yours, correct) => `<span class="swap">${yours ? `<del>${esc(yours)}</del> ` : ''}<ins>${esc(correct)}</ins></span>`;
const head = (a, name, extra = '') => { const g = grade(a); return `<p class="rh"><span class="dotg ${g}">${ICON[GRADES[g][0]]}</span><b class="grow">${name}</b>${g === 'mid' ? `<small class="muted">${Math.round(a.s * 100)}% ঠিক</small>` : ''}${extra}</p>`; };
// Old results kept only the wrong pairs, not every answer.
const pairs = ex => { const y = ex.yours.split(', '), c = ex.correct.split(', '); return ex.correct ? `<p>${c.map((w, i) => swap(y[i] || '', w)).join(' ')}</p>` : ''; };

// Compares two sentences word by word: extra or wrong words struck out, missing words added.
function wordDiff(yours, correct) {
  const A = yours.split(/\s+/).filter(Boolean), B = correct.split(/\s+/).filter(Boolean), a = A.map(norm), b = B.map(norm);
  const L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0, j = 0, miss = 0;
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && a[i] === b[j]) { out.push(esc(B[j])); i++; j++; }
    else if (i < A.length && (j === B.length || L[i + 1][j] >= L[i][j + 1])) { out.push(`<del>${esc(A[i++])}</del>`); miss++; }
    else { out.push(`<ins>${esc(B[j++])}</ins>`); miss++; }
  }
  return { html: out.join(' '), miss };
}

const CARD = {
  fib(id, a, att) {
    const [before, after] = a.ex.q.split('____');
    return `<div class="rev">${head(a, '', hearBtn(a.ex.correct))}<p class="big" lang="en">${esc(before)}${grade(a) === 'good' ? `<ins>${esc(a.ex.correct)}</ins>` : swap(a.ex.yours, a.ex.correct)}${esc(after || '')}</p>${a.s || a.ex.yours ? '' : `<p class="muted small">${NONE}</p>`}${why(id, att)}</div>`;
  },
  rc(id, a, att) {
    let i = 0;
    const text = a.vals ? ctest(a.text).map(x => { if (!x.m) return esc(x.t); const v = a.vals[i++] || ''; return v.toLowerCase() === x.m ? `<ins>${esc(x.p + x.m)}</ins>` : swap(v ? x.p + v : '', x.p + x.m); }).join('') : '';
    return `<div class="rev">${head(a, esc(a.ex.q))}${a.vals ? `<p class="passage" lang="en">${text}</p>` : pairs(a.ex)}${why(id, att)}</div>`;
  },
  lt(id, a, att) {
    const d = wordDiff(a.ex.yours, a.ex.correct), ok = grade(a) === 'good';
    return `<div class="rev">${head(a, '', `<button class="icon" data-say="${id}" aria-label="Play the sentence">${ICON.sound}</button>`)}${!a.ex.yours ? answers('', a.ex.correct) : `<p class="big" lang="en">${ok ? esc(a.ex.correct) : d.miss ? d.html : esc(a.ex.correct)}</p>`}
      ${ok || !a.ex.yours ? '' : d.miss ? '' : `<p class="muted small">সব শব্দ ঠিক। শুধু বড় হাতের অক্ষর বা যতিচিহ্ন মেলেনি। আপনি লিখেছেন: <span lang="en">${esc(a.ex.yours)}</span></p>`}${why(id, att)}</div>`;
  },
  ir(id, a, att) {
    const k = id.split('-')[1];
    if (k === 'cs') {
      let i = 0;
      const text = a.ex.q.replace('Complete the Sentences: ', '').split(/\[([^\[\]]+)\]/).map((t, n) => { if (n % 2 === 0) return esc(t); const v = a.vals?.[i++] || ''; return v === t ? `<ins>${esc(t)}</ins>` : swap(v, t); }).join('');
      return `<div class="rev">${head(a, 'ফাঁকা শব্দ বাছাই')}${a.vals ? `<p class="passage" lang="en">${text}</p>` : pairs(a.ex)}${why(id, att)}</div>`;
    }
    const name = { cp: 'মাঝের বাক্য বাছাই', idea: 'মূল কথা', title: 'সেরা title' }[k] || 'লেখা থেকে উত্তর খোঁজা';
    return `<div class="rev">${head(a, name)}${/^hl/.test(k) ? `<p class="q" lang="en">${esc(a.ex.q)}</p>` : ''}${answers(a.ex.yours, a.ex.correct, grade(a) === 'good')}${why(id, att)}</div>`;
  },
  il(id, a, att) {
    if (a.lc) return `<div class="rev">${head(a, 'পরিস্থিতি শুনে উত্তর', `<button class="icon" data-say="${id}" aria-label="Play the scenario">${ICON.sound}</button>`)}${a.lc.map(x => {
      const b = bracket(x.s), ok = x.s01 >= 1;
      return `<div class="lcr"><p class="muted small" lang="en">${esc(x.q)}</p><p lang="en">${esc(b.before)}${ok ? `<ins>${esc(x.v)}</ins>` : swap(x.v, b.word)}${esc(b.after)}</p>${!ok && x.s01 > 0 ? '<p class="muted small">অর্থ কিছুটা মিলেছে, তাই আংশিক নম্বর পেয়েছেন।</p>' : ''}</div>`;
    }).join('')}</div>`;
    const ok = grade(a) === 'good';
    return `<div class="rev">${head(a, a.say ? 'কথোপকথন' : 'কথা শুরু করা', a.say ? `<button class="icon" data-say="${id}" aria-label="Play this line">${ICON.sound}</button>` : '')}<div class="chat">${a.say ? `<div class="msg them" lang="en">${esc(a.say)}</div>` : ''}
      ${ok ? '' : `<div class="msg me no" lang="en">${ICON.x} ${esc(a.ex.yours) || NONE}</div>`}<div class="msg me yes" lang="en">${ICON.check} ${esc(a.ex.correct)}</div></div>${why(id, att)}</div>`;
  },
};

// Writing and speaking: score, what to fix first, own answer with the mistakes marked, corrections, a better version.
const CRIT = { content: 'বিষয়বস্তু', coherence: 'গুছিয়ে বলা', grammar: 'Grammar', vocabulary: 'শব্দভান্ডার', fluency: 'সাবলীলতা' };
function markMistakes(text, mistakes) {
  const low = text.toLowerCase(), hits = [];
  for (const m of mistakes || []) {
    const w = String(m?.wrong || '').trim().toLowerCase();
    if (!w) continue;
    for (let at = low.indexOf(w); at > -1; at = low.indexOf(w, at + 1)) {
      const cut = /[a-z0-9]/i, end = at + w.length;
      if ((cut.test(w[0]) && cut.test(low[at - 1] || '')) || (cut.test(w.at(-1)) && cut.test(low[end] || '')) || hits.some(h => at < h[1] && end > h[0])) continue;
      hits.push([at, end]); break;
    }
  }
  let pos = 0, out = '';
  for (const [x, y] of hits.sort((p, q) => p[0] - q[0])) { out += esc(text.slice(pos, x)) + `<mark>${esc(text.slice(x, y))}</mark>`; pos = y; }
  return out + esc(text.slice(pos));
}
function openCard(id, a, att) {
  const o = att.res.open[id], bars = Object.entries(o?.criteria || {}).filter(([k, v]) => CRIT[k] && Number.isFinite(+v)).map(([k, v]) => [k, Math.round(clamp(+v, 0, 100))]);
  const low = bars.length > 1 ? [...bars].sort((x, y) => x[1] - y[1])[0][0] : null;
  const pace = !a.wpm ? '' : `<p class="muted small">কথার গতি মিনিটে ${a.wpm} শব্দ, ${a.wpm < 100 ? 'একটু ধীর। থামা কমানোর চেষ্টা করুন।' : a.wpm > 170 ? 'একটু দ্রুত। আরেকটু স্পষ্ট করে বলুন।' : 'ভালো গতি।'}</p>`;
  const mine = a.clips
    ? a.q.map((q, i) => `<div class="lcr">${a.photo ? '' : `<p class="q small" lang="en">${esc(q)}</p>`}<p class="mine" lang="en">${markMistakes(a.text?.[i] || '', o?.mistakes) || (a.clips[i] ? '<em>লেখা এখনো তৈরি হয়নি</em>' : NONE)}</p>${a.clips[i] ? `<button class="link" data-clip="${esc(a.clips[i].k)}">${ICON.sound} নিজের recording শুনুন</button>` : ''}</div>`).join('')
    : [].concat(a.v).map((v, i, l) => `<div class="lcr">${l.length > 1 ? `<p class="muted small">Part ${i + 1}</p>` : ''}<p class="mine" lang="en">${markMistakes(v || '', o?.mistakes) || NONE}</p></div>`).join('');
  return `<div class="rev">
    ${o ? `<div class="oscore ${o.score >= 130 ? 'good' : o.score >= 85 ? 'mid' : 'bad'}"><b>${o.score}</b><span>/ 160 · ${cefr(o.score)}${a.t === 'sum' ? '<small>Summary</small>' : ''}</span></div><p class="bn">${esc(o.feedback)}</p>${pace}
      ${bars.length ? `<div class="crits">${bars.map(([k, v]) => `<div class="cr"><span>${CRIT[k]}</span><div class="meter soft"><i style="width:${v}%"></i></div><b>${v}</b>${k === low && v < 85 ? '<small>আগে এটা ঠিক করুন</small>' : ''}</div>`).join('')}</div>` : ''}` : '<p class="muted">এখনো নম্বর হয়নি।</p>'}
    <h3>আপনার উত্তর</h3>${a.photo ? `<img class="photo sm" src="img/${a.photo}.jpg" alt="">` : a.clips || a.t === 'sum' ? '' : `<p class="q small mine" lang="en">${esc(a.task)}</p>`}${mine}
    ${o?.mistakes.length ? `<h3>ভুলগুলো ঠিক করে নিন</h3><div class="mist">${o.mistakes.map(m => `<div><p lang="en"><del>${esc(m.wrong)}</del> → <ins>${esc(m.right)}</ins></p><p class="bn">${esc(m.why_bn)}</p></div>`).join('')}</div>` : ''}
    ${o?.better ? `<details class="better"><summary>${a.clips ? 'এভাবে বলতে পারতেন' : 'এভাবে লিখতে পারতেন'}</summary><p class="mine" lang="en">${esc(o.better)}</p>${hearBtn(o.better, 'শুনুন')}</details>` : ''}</div>`;
}

function reviewSection(k, list, att) {
  if (k === 'rs') return '<div id="rsw"></div>';
  const row = ([id, a]) => a.ex || a.lc ? CARD[k](id, a, att) : openCard(id, a, att);
  if (k === 'fib' || k === 'lt') return byResult(list, row);
  if (k !== 'ir' && k !== 'il') return list.map(row).join('');
  const sets = Object.groupBy ? Object.groupBy(list, ([id]) => id.split('-')[0]) : list.reduce((o, x) => { (o[x[0].split('-')[0]] ||= []).push(x); return o; }, {});
  return Object.values(sets).map((l, i, all) => `${all.length > 1 ? `<h3 class="set">Set ${i + 1} · ${countLine(k, l)}</h3>` : ''}${l.map(row).join('')}`).join('');
}
