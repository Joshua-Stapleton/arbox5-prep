{
const C = window.COURSE;
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!C) {
  app.innerHTML = '<section class="band"><div class="wrap"><h1>ARBOx5 prep course</h1><p>The course content did not load. Reload the page.</p></div></section>';
} else {

const ST = C.stations;
const BY = Object.fromEntries(ST.map(s => [s.id, s]));
const REF = {};
C.refs.forEach((r, i) => { REF[r.k] = Object.assign({ n: i + 1 }, r); });
const TRK = C.tracks;
const KINDS = C.kinds || {};
const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const WORDS = [];
ST.forEach(st => (st.words || []).forEach(w => WORDS.push(Object.assign({ st, id: slug(w.w) }, w))));
const WBY = Object.fromEntries(WORDS.map(w => [w.id, w]));
const cite = html => String(html).replace(/\[\[([a-z0-9_]+)\]\]/g, (m, k) => REF[k]
  ? `<a class="cite" href="#library" data-cite="${k}" title="${esc(REF[k].t)}">[${REF[k].n}]</a>` : '');
const plainCite = s => String(s).replace(/<[^>]+>/g, '').replace(/\[\[([a-z0-9_]+)\]\]/g, (m, k) => REF[k] ? `[${REF[k].n}]` : '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* ---------- state ---------- */
const KEY = 'arbox5-prep-v1';
const QUIZ_V = 2; // raise this whenever quizzes.js changes question order or content
const blank = () => ({ quizV: 0, start: '', quiz: {}, drill: {}, read: {}, plan: {}, explain: {}, chat: {}, pitch: '', cards: {}, seen: {}, newDay: { d: '', n: 0 }, recallSt: null });
let S = blank();
const loadLocal = () => { try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } };
const merge = d => { const b = blank(); if (d && typeof d === 'object') for (const k of Object.keys(b)) if (d[k] !== undefined && d[k] !== null) b[k] = d[k]; return b; };
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 200); };

/* ---------- Claude (sample capability) ---------- */
let SAMPLE = null, sampleKnown = false, busy = false;
function connectClaude() {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') return false;
    window.claude.use('sample').then(s => { SAMPLE = s || null; sampleKnown = true; updateClaudeUI(); },
      () => { sampleKnown = true; updateClaudeUI(); });
    return true;
  } catch (e) { return false; }
}
if (!connectClaude()) {
  let tries = 0;
  const t = setInterval(() => { tries++; if (connectClaude() || tries > 10) { clearInterval(t); if (tries > 10) { sampleKnown = true; updateClaudeUI(); } } }, 400);
}
function updateClaudeUI() {
  $$('.needs-claude').forEach(b => { b.hidden = !SAMPLE; });
  const note = $('#tutor-note'), btn = $('#ask-btn');
  if (note) note.textContent = SAMPLE ? 'Claude answers with this station\'s notes and readings as context.'
    : sampleKnown ? 'The tutor needs a connection to Claude, which this view does not offer. Open the page in Claude to use it.' : 'Connecting to Claude…';
  if (btn) btn.disabled = !SAMPLE;
}
const errMsg = e => e && e.code === 'rate_limited' ? 'Claude is rate limited right now. Try again in a minute.'
  : e && e.code === 'not_granted' ? 'Claude access was not granted for this page.'
  : (e && e.text) || ('Claude could not answer: ' + ((e && (e.message || e.code)) || 'unknown error'));

/* ---------- helpers ---------- */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function perm(n, seed) { const p = [...Array(n).keys()]; let s = (seed % 2147483646) + 1; for (let i = n - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; }
const fmtMin = m => m < 60 ? `${m} min` : `${Math.round(m / 30) / 2} h`;
function md(t) {
  const parts = String(t || '').split(/```[a-zA-Z0-9]*\n?([\s\S]*?)```/g);
  return parts.map((p, i) => i % 2 ? `<pre>${esc(p)}</pre>` : esc(p)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .split(/\n{2,}/).filter(x => x.trim()).map(x => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('')).join('');
}
function math(el) {
  if (!el || !window.renderMathInElement) return;
  try { renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
}
function prog(st) {
  let got = 0, tot = 0;
  st.read.filter(r => r.core).forEach(r => { tot++; if (S.read[st.id + ':' + r.r]) got++; });
  st.quiz.forEach((q, i) => { tot++; if ((S.quiz[st.id] || {})[i] === q.a) got++; });
  tot += 3; if ((S.drill[st.id] || {}).pass) got += 3;
  tot += 1; if ((S.explain[st.id] || {}).done) got += 1;
  return tot ? got / tot : 0;
}
const overall = () => { const core = ST.filter(s => !s.optional); return core.reduce((a, s) => a + prog(s), 0) / core.length; };
const nextStation = () => ST.find(s => !s.optional && prog(s) < 0.999) || ST.find(s => prog(s) < 0.999);
function missed() { const out = []; ST.forEach(st => st.quiz.forEach((q, i) => { const c = (S.quiz[st.id] || {})[i]; if (c !== undefined && c !== q.a) out.push([st, i]); })); return out; }
function daysLeft() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(S.start || '')) return null;
  const [y, m, d] = S.start.split('-').map(Number);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - now) / 864e5);
}
function remaining(st) {
  const out = [];
  const coreLeft = st.read.filter(r => r.core && !S.read[st.id + ':' + r.r]).length;
  const right = st.quiz.filter((q, i) => (S.quiz[st.id] || {})[i] === q.a).length;
  if (right < st.quiz.length) out.push(`Quiz: ${right} of ${st.quiz.length} right so far`);
  if (!(S.drill[st.id] || {}).pass) out.push(`Drill: ${esc(st.drill.title)}`);
  if (!(S.explain[st.id] || {}).done) out.push('Explain-back');
  if (coreLeft) out.push(`${coreLeft} core ${coreLeft === 1 ? 'reading' : 'readings'}`);
  return out;
}
function updateMeter() {
  const m = $('#meter'); if (m) m.innerHTML = `<b>${Math.round(overall() * 100)}%</b> of core done`;
  const n = dueCards(recallIds()).due.length + missed().length, a = $('#nav a[href="#recall"]'); if (a) a.textContent = n ? `Recall (${n})` : 'Recall';
}
function refreshProgress(st) {
  const p = $('#st-pct'); if (p && st) p.textContent = Math.round(prog(st) * 100) + '%';
  updateMeter();
}
function flash(el, text) { if (!el) return; const old = el.textContent; el.textContent = text; setTimeout(() => { if (el.textContent === text) el.textContent = old; }, 2200); }
function copy(text, statusEl, label) {
  try {
    navigator.clipboard.writeText(text).then(() => flash(statusEl, label || 'Copied'), () => flash(statusEl, 'Copy was blocked; select the text and copy it by hand.'));
  } catch (e) { flash(statusEl, 'Copy was blocked; select the text and copy it by hand.'); }
}

/* ---------- flashcards (spaced repetition) ---------- */
const INTERVAL = [0, 1, 3, 7, 14, 30, 60];   // days until the next review, by box
const NEW_PER_DAY = 15;
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return isoDay(d); };
function deckFor(ids) {
  const set = new Set(ids), out = [];
  ST.forEach(st => {
    if (!set.has(st.id)) return;
    (st.words || []).forEach(w => out.push({ id: 'w:' + st.id + ':' + slug(w.w), st, type: 'Word', front: esc(w.w), back: w.d }));
    (st.cards || []).forEach((c, i) => out.push({ id: 'c:' + st.id + ':' + i, st, type: 'Fact', front: c.q, back: c.a }));
  });
  return out;
}
function recallIds() {
  const sel = Array.isArray(S.recallSt) ? S.recallSt.filter(id => BY[id]) : null;
  if (sel && sel.length) return sel;
  return ST.filter(s => S.seen[s.id] || s === ST[0]).map(s => s.id);
}
const newLeft = () => Math.max(0, NEW_PER_DAY - (S.newDay && S.newDay.d === isoDay() ? S.newDay.n : 0));
function dueCards(ids) {
  const t = isoDay(), deck = deckFor(ids);
  const due = deck.filter(c => S.cards[c.id] && S.cards[c.id].due <= t).sort((a, b) => (S.cards[a.id].due < S.cards[b.id].due ? -1 : 1));
  return { deck, due, fresh: deck.filter(c => !S.cards[c.id]) };
}
let sess = null, recallFocus = null;
function startSession(focusId) {
  const ids = focusId ? [focusId] : recallIds();
  const { deck, due, fresh } = dueCards(ids);
  const q = focusId ? deck.slice() : due.concat(fresh.slice(0, newLeft()));
  sess = { key: focusId ? 'focus:' + focusId : ids.join(','), q, i: 0, shown: false, right: 0, again: 0, rep: {}, focus: focusId || null };
}
function answerCard(ok) {
  if (!sess) return;
  const c = sess.q[sess.i]; if (!c) return;
  const rec = S.cards[c.id];
  if (!rec) { const t = isoDay(); if (!S.newDay || S.newDay.d !== t) S.newDay = { d: t, n: 0 }; S.newDay.n++; }
  if (ok) { const b = Math.min((rec ? rec.b : 0) + 1, INTERVAL.length - 1); S.cards[c.id] = { b, due: addDays(INTERVAL[b]) }; sess.right++; }
  else {
    S.cards[c.id] = { b: 0, due: isoDay() }; sess.again++;
    const n = sess.rep[c.id] || 0;
    if (n < 2) { sess.rep[c.id] = n + 1; sess.q.splice(Math.min(sess.i + 4, sess.q.length), 0, c); }
  }
  sess.i++; sess.shown = false; save(); drawCard(); drawRecallFigs(); updateMeter();
}
function drawCard() {
  const box = $('#fc'); if (!box || !sess) return;
  const c = sess.q[sess.i];
  if (!c) {
    box.className = 'fc';
    const did = sess.right + sess.again;
    box.innerHTML = `<div class="fc-done"><h3>${did ? 'Session finished' : sess.focus ? 'No cards for this station' : 'Nothing due right now'}</h3>
      <p>${did ? `${sess.right} remembered, ${sess.again} to see again. Cards you remembered come back after a longer gap each time.` : 'New cards appear as you open more stations, up to ' + NEW_PER_DAY + ' new cards a day. Come back tomorrow, or practise one station below.'}</p>
      <div class="row"><button class="btn" data-act="fc-restart">Check for more cards</button></div></div>`;
    return;
  }
  box.className = 'fc t-' + c.st.track;
  const isNew = !S.cards[c.id] && !sess.rep[c.id];
  box.innerHTML = `<div class="fc-meta"><span class="fc-st">Station ${c.st.n}</span><span class="chip">${c.type}${isNew ? ', new' : ''}</span><span class="muted small">${sess.i + 1} of ${sess.q.length}</span></div>
    <div class="fc-q">${cite(c.front)}</div>${c.type === 'Word' ? '<p class="muted small">Say what it means in one sentence, with an example, before you look.</p>' : ''}
    ${sess.shown ? `<div class="fc-a">${cite(c.back)}</div><div class="row"><button class="btn" data-act="fc-no">Again <kbd>1</kbd></button><button class="btn pri" data-act="fc-ok">Got it <kbd>2</kbd></button></div>`
      : `<div class="row"><button class="btn pri" data-act="fc-show">Show answer <kbd>Space</kbd></button></div>`}`;
  math(box);
  const b = box.querySelector('.btn.pri'); if (b) b.focus({ preventScroll: true });
}

/* ---------- glossary terms: underline them in the text, show the definition on click ---------- */
const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CASED = {}, LOWER = {};
WORDS.forEach(w => { if (w.nolink) return; [w.w, ...(w.al || [])].forEach(p => {
  if (!/^[A-Za-z][A-Za-z0-9 '\-–]*[A-Za-z0-9]$/.test(p)) return;
  if (/[A-Z]/.test(p)) { if (!CASED[p]) CASED[p] = w; } else if (!LOWER[p]) LOWER[p] = w;
}); });
const termRe = (keys, flags) => keys.length ? new RegExp(`(^|[^A-Za-z0-9_])(${keys.sort((a, b) => b.length - a.length).map(reEsc).join('|')})(?![A-Za-z0-9_])`, flags) : null;
const RE_CASED = termRe(Object.keys(CASED), 'g'), RE_LOWER = termRe(Object.keys(LOWER), 'gi');
function linkTerms(roots) {
  const done = new Set();
  [[RE_CASED, m => CASED[m]], [RE_LOWER, m => LOWER[m.toLowerCase()]]].forEach(([re, look]) => {
    if (!re) return;
    roots.forEach(root => {
      if (!root) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('.katex,code,pre,a,button,.term,h1,h2,h3,dt,textarea,kbd,.hk') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const text = node.nodeValue; let m, last = 0, changed = false; const frag = document.createDocumentFragment();
        re.lastIndex = 0;
        while ((m = re.exec(text))) {
          const w = look(m[2]); if (!w || done.has(w.id)) continue;
          done.add(w.id); changed = true;
          const at = m.index + m[1].length;
          frag.append(text.slice(last, at));
          const sp = document.createElement('span');
          sp.className = 'term'; sp.tabIndex = 0; sp.setAttribute('role', 'button'); sp.dataset.w = w.id; sp.textContent = m[2];
          sp.setAttribute('aria-label', m[2] + ': show definition');
          frag.append(sp); last = at + m[2].length;
        }
        if (changed) { frag.append(text.slice(last)); node.replaceWith(frag); }
      });
    });
  });
}
let popFor = null;
function showPop(el) {
  const w = WBY[el.dataset.w]; if (!w) return;
  let pop = $('#pop');
  if (!pop) { pop = document.createElement('div'); pop.id = 'pop'; pop.className = 'pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Definition'); document.body.appendChild(pop); }
  pop.innerHTML = `<b>${esc(w.w)}</b><p>${cite(w.d)}</p><a class="small" href="#${w.st.id}">Defined in station ${w.st.n}: ${esc(w.st.title)}</a>`;
  math(pop); pop.hidden = false;
  const r = el.getBoundingClientRect(), pw = Math.min(380, window.innerWidth - 24);
  pop.style.width = pw + 'px';
  const x = Math.max(12, Math.min(r.left, window.innerWidth - pw - 12));
  pop.style.left = (x + window.scrollX) + 'px'; pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
  popFor = el;
}
function hidePop() { const p = $('#pop'); if (p) p.hidden = true; popFor = null; }

/* ---------- metro map ---------- */
let lastW = 0;
const metroRO = new ResizeObserver(() => drawMetro());
function drawMetro(force) {
  const box = $('#metro'); if (!box) return;
  const W = Math.round(box.clientWidth); if (!W || (W === lastW && !force)) return; lastW = W;
  const svg = box.querySelector('svg'), dl = daysLeft();
  const nodes = ST.map(s => ({ id: s.id, n: String(s.n), lab: s.short, track: s.track, p: prog(s), opt: !!s.optional, title: s.title }));
  nodes.push({ id: 'oxford', n: '', lab: ['ARBOx5', 'Oxford'], track: 'end', p: 0, title: 'ARBOx5 in Oxford' });
  const N = nodes.length, nxt = (nextStation() || {}).id;
  const mode = W >= 980 ? 'row' : W >= 560 ? 'snake' : 'col';
  const segs = []; let H;
  const lv = { found: 0, interp: 1, rl: 0, align: 1, end: 0 };
  if (mode === 'row') {
    const mx = 56, dx = (W - 2 * mx) / (N - 1), dy = Math.min(96, dx * 0.72), y0 = 72;
    nodes.forEach((d, i) => { d.x = mx + i * dx; d.y = y0 + lv[d.track] * dy; d.side = lv[d.track] ? 'below' : 'above'; });
    H = Math.round(y0 + dy + 72);
    for (let i = 0; i < N - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      let d;
      if (a.y === b.y) d = `M${a.x},${a.y}H${b.x}`;
      else { const h = Math.abs(b.y - a.y), xm = (a.x + b.x) / 2; d = `M${a.x},${a.y}H${xm - h / 2}L${xm + h / 2},${b.y}H${b.x}`; }
      segs.push({ d, track: b.track, dash: b.opt });
    }
  } else if (mode === 'snake') {
    const per = Math.ceil(N / 2), mx = 50, c = 36, dx = (W - 2 * mx - c) / (per - 1), y0 = 72, gap = 152;
    nodes.forEach((d, i) => { const r = i < per ? 0 : 1, j = r ? i - per : i; d.x = r ? mx + (per - 1 - j) * dx : mx + j * dx; d.y = y0 + r * gap; d.side = r ? 'below' : 'above'; });
    H = y0 + gap + 72;
    for (let i = 0; i < N - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      const d = a.y === b.y ? `M${a.x},${a.y}H${b.x}` : `M${a.x},${a.y}L${a.x + c},${a.y + c}V${b.y - c}L${b.x},${b.y}`;
      segs.push({ d, track: b.track, dash: b.opt });
    }
  } else {
    const x = 30, y0 = 32, dy = 62;
    nodes.forEach((d, i) => { d.x = x; d.y = y0 + i * dy; d.side = 'right'; });
    H = y0 + (N - 1) * dy + 40;
    for (let i = 0; i < N - 1; i++) segs.push({ d: `M${x},${nodes[i].y}V${nodes[i + 1].y}`, track: nodes[i + 1].track, dash: nodes[i + 1].opt });
  }
  box.style.height = H + 'px';
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let out = '';
  segs.forEach(sg => { out += `<path class="t-${sg.track}" d="${sg.d}" fill="none" stroke="var(--tc)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"${sg.dash ? ' stroke-dasharray="1 16"' : ''}/>`; });
  if (mode !== 'col') {
    const groups = [];
    nodes.forEach(d => { if (d.track === 'end') return; const g = groups[groups.length - 1]; if (g && g.track === d.track && g.y === d.y) g.items.push(d); else groups.push({ track: d.track, y: d.y, side: d.side, items: [d] }); });
    const seen = new Set();
    groups.forEach(g => {
      if (seen.has(g.track)) return; if (g.items.length < 2 && groups.some(o => o !== g && o.track === g.track && o.items.length > 1)) return;
      seen.add(g.track);
      const name = TRK[g.track].name, w = name.length * 7.4 + 22;
      const cx = (g.items[0].x + g.items[g.items.length - 1].x) / 2, cy = g.side === 'above' ? g.y + 34 : g.y - 34;
      out += `<g class="t-${g.track}"><rect x="${cx - w / 2}" y="${cy - 11}" width="${w}" height="22" rx="11" fill="var(--tc)"/><text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-size="13" font-weight="700" style="stroke:none;fill:var(--tci)">${esc(name)}</text></g>`;
    });
  }
  const R1 = 15, R2 = 22, circ = 2 * Math.PI * R2;
  nodes.forEach(d => {
    const done = d.p >= 0.999, pct = Math.round(d.p * 100), ox = d.id === 'oxford';
    const label = ox ? 'ARBOx5 in Oxford: open the playbook' : `Station ${d.n}, ${d.title}, ${pct}% done`;
    let g = `<a href="#${ox ? 'playbook' : d.id}" class="t-${d.track}" aria-label="${esc(label)}"><title>${esc(label)}</title>`;
    if (ox) g += `<circle cx="${d.x}" cy="${d.y}" r="19" fill="var(--ink)"/><circle cx="${d.x}" cy="${d.y}" r="8" fill="var(--bg)"/>`;
    else {
      if (d.id === nxt) g += `<circle class="pulse" cx="${d.x}" cy="${d.y}" r="${R2}" fill="none" stroke="var(--tc)" stroke-width="4"/>`;
      g += `<circle cx="${d.x}" cy="${d.y}" r="${R2}" fill="var(--bg)" stroke="var(--rule)" stroke-width="4"/>`;
      if (d.p > 0) g += `<circle cx="${d.x}" cy="${d.y}" r="${R2}" fill="none" stroke="var(--tc)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(d.p * circ).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${d.x} ${d.y})"/>`;
      g += `<circle class="mk" cx="${d.x}" cy="${d.y}" r="${R1}" fill="${done ? 'var(--tc)' : 'var(--bg)'}" stroke="var(--ink)" stroke-width="4"/>`;
      g += `<text x="${d.x}" y="${d.y + 5}" text-anchor="middle" font-size="14" font-weight="800" style="stroke:none;fill:${done ? 'var(--tci)' : 'var(--ink)'}">${d.n}</text>`;
    }
    if (d.side === 'right') {
      const sub = ox ? (dl === null ? 'Set your start date above' : dl > 0 ? `Day one in ${dl} ${dl === 1 ? 'day' : 'days'}` : dl === 0 ? 'Day one is today' : 'Under way')
        : `${TRK[d.track].name}${d.opt ? ', optional' : ''}, ${pct}%`;
      g += `<text x="${d.x + 34}" y="${d.y - 1}" font-size="15" font-weight="700">${esc(ox ? 'ARBOx5, Oxford' : d.lab.join(' '))}</text><text x="${d.x + 34}" y="${d.y + 17}" font-size="13" style="fill:var(--mute)">${esc(sub)}</text>`;
    } else {
      const up = d.side === 'above', y1 = up ? d.y - 50 : d.y + 42;
      g += `<text x="${d.x}" y="${y1}" text-anchor="middle" font-size="14" font-weight="700">${esc(d.lab[0])}</text><text x="${d.x}" y="${y1 + 17}" text-anchor="middle" font-size="14" font-weight="700">${esc(d.lab[1])}</text>`;
      if (ox && dl !== null && dl >= 0) g += `<text x="${d.x}" y="${up ? d.y + 44 : d.y - 32}" text-anchor="middle" font-size="13" style="fill:var(--mute)">${dl === 0 ? 'today' : `in ${dl} ${dl === 1 ? 'day' : 'days'}`}</text>`;
    }
    out += g + '</a>';
  });
  svg.innerHTML = out;
}

/* ---------- home ---------- */
function nextCard(st) {
  if (!st) return `<div class="next t-align"><h3>Every station complete</h3><p>Keep up your flashcards and missed questions in Recall, and work on your project pitches.</p><a class="btn" href="#playbook">Open the playbook</a></div>`;
  return `<div class="next t-${st.track}"><div class="row"><span class="roundel" style="width:44px;height:44px;font-size:18px;border-width:3px">${st.n}</span><b>Next stop</b></div>
    <h3>${esc(st.title)}</h3><ul>${remaining(st).map(x => `<li>${x}</li>`).join('')}</ul><a class="btn" href="#${st.id}">Continue station ${st.n}</a></div>`;
}
function planHtml() {
  const dl = daysLeft();
  const cur = dl !== null && dl > 0 ? Math.max(0, Math.min(C.plan.length - 1, C.plan.length - Math.ceil(dl / 7))) : -1;
  return C.plan.map((w, wi) => `<div class="week"><div class="wk">${esc(w.w)}<span>${wi === cur ? 'this week' : `about ${w.hrs} h`}</span></div><div><h3>${esc(w.h)}</h3>${w.items.map(it => {
    const done = !!S.plan[it.id], link = it.s === 'playbook' ? 'Playbook' : 'Station ' + BY[it.s].n;
    return `<div class="task${done ? ' done' : ''}"><input type="checkbox" id="task-${it.id}" data-act="task" data-id="${it.id}"${done ? ' checked' : ''}><label for="task-${it.id}">${esc(it.t)}${it.core ? '' : ' <span class="opt">(optional)</span>'}</label><a href="#${it.s}">${link}</a></div>`;
  }).join('')}</div></div>`).join('');
}
function renderHome() {
  const dl = daysLeft();
  const qTot = ST.reduce((a, s) => a + s.quiz.length, 0);
  const qOk = ST.reduce((a, s) => a + s.quiz.filter((q, i) => (S.quiz[s.id] || {})[i] === q.a).length, 0);
  const dOk = ST.filter(s => (S.drill[s.id] || {}).pass).length;
  const big = dl === null ? '–' : dl < 0 ? 'Under way' : dl === 0 ? 'Today' : String(dl);
  const sub = dl === null ? 'Set your start date' : dl > 0 ? `${dl === 1 ? 'day' : 'days'} to day one` : dl === 0 ? 'Day one' : 'ARBOx5 has started';
  app.innerHTML = `
  <section class="band"><div class="wrap hero">
    <div><h1>ARBOx5 prep course</h1>
      <p class="lead">Twelve stations, from the basic vocabulary to emergent misalignment, following the ARENA material that ARBOx teaches. Each station defines its words first, then gives the ideas, memory hooks, a quiz, a Python drill that runs in this page, and a written explain-back.</p></div>
    <div class="figs">
      <div class="fig-n"><b>${esc(big)}</b><span>${esc(sub)}</span><input type="date" id="start-date" aria-label="ARBOx5 start date" value="${esc(S.start)}"></div>
      <div class="fig-n"><b>${Math.round(overall() * 100)}%</b><span>of the core route</span></div>
      <div class="fig-n"><b>${qOk}/${qTot}</b><span>quiz answers right</span></div>
      <div class="fig-n"><b>${dOk}/${ST.length}</b><span>drills passed</span></div>
      <a class="fig-n" href="#recall"><b>${dueCards(recallIds()).due.length}</b><span>flashcards due today</span></a>
    </div>
  </div></section>
  <section class="band" style="padding-top:0;padding-bottom:12px"><div class="wrap"><div class="map" id="metro" role="group" aria-label="Station map, from tooling to Oxford"><svg xmlns="http://www.w3.org/2000/svg"></svg></div></div></section>
  <section class="band" style="padding-top:16px"><div class="wrap home-grid">
    <div>${nextCard(nextStation())}
      <div class="how"><h3>How a station works</h3><ol>
        <li>Read the Words section first. Elsewhere, underlined terms show their definition when clicked.</li>
        <li>Read the concept notes. Each citation opens its reading.</li>
        <li>Read Remember it, then answer the quiz. Missed questions go to Recall.</li>
        <li>Run the drill until every test passes.</li>
        <li>Write the explain-back and have Claude grade it, or check it against the rubric.</li>
        <li>Spend ten minutes a day on Recall. Opening a station adds its words and facts to your flashcards.</li></ol></div></div>
    <div id="plan-sec"><h2>Four-week plan</h2><p class="muted small">About 12 hours a week. Short on time? Skip anything marked optional.</p>${planHtml()}</div>
  </div></section>`;
  lastW = 0; metroRO.observe($('#metro')); drawMetro(true);
}

/* ---------- reading cards ---------- */
function refCard(R, st, r) {
  const key = st ? st.id + ':' + R.k : '';
  const read = key && S.read[key];
  return `<article class="ref${r && r.core ? ' core' : ''}" data-ref="${R.k}">
    <div class="rt"><span class="n">[${R.n}]</span>${esc(R.t)}</div>
    <div class="rm">${esc(R.au)}, ${R.yr}, ${esc(R.v)}${r ? `. ${r.core ? 'Core' : 'Optional'}, about ${fmtMin(r.m)}` : ''}</div>
    ${r ? `<p class="rn">${esc(r.n)}</p>` : ''}
    <div class="row"><button class="btn" data-act="pv" aria-expanded="false">Preview</button><a class="btn" href="${esc(R.u)}" target="_blank" rel="noopener">Open</a><button class="btn" data-act="cpref" data-k="${R.k}">Cite</button>${key ? `<label class="rd"><input type="checkbox" data-act="read" data-key="${esc(key)}"${read ? ' checked' : ''}> Read</label>` : ''}</div>
    <div class="pv" hidden><div class="bar"><i></i><i></i><i></i><span>${esc(R.u.replace(/^https?:\/\//, ''))}</span></div>
      <div class="body"><h4>${esc(R.t)}</h4><div class="src">${esc(R.au)} (${R.yr}), ${esc(R.v)}</div><p>${esc(R.s)}</p><div class="look"><b>Look for:</b> ${esc(R.x)}</div></div></div>
  </article>`;
}
function openPreview(card) {
  const pv = card.querySelector('.pv'), b = card.querySelector('[data-act=pv]');
  if (!pv) return; pv.hidden = false; if (b) { b.textContent = 'Hide preview'; b.setAttribute('aria-expanded', 'true'); }
}

/* ---------- quiz ---------- */
function quizItem(st, qi, opts = {}) {
  const q = st.quiz[qi];
  const ch = opts.fresh ? undefined : (S.quiz[st.id] || {})[qi];
  const ans = ch !== undefined;
  const order = perm(q.o.length, hash(st.id + ':' + qi));
  const os = order.map((oi, pos) => {
    const cls = ans ? (oi === q.a ? ' right' : oi === ch ? ' wrong' : '') : '';
    return `<button class="opt${cls}" data-act="opt" data-s="${st.id}" data-q="${qi}" data-o="${oi}"${opts.review ? ' data-review="1"' : ''}${ans ? ' disabled' : ''}><span class="k">${'ABCDEF'[pos]}</span><span>${cite(q.o[oi])}</span></button>`;
  }).join('');
  const fb = ans ? `<div class="fb"><b class="${ch === q.a ? 'ok' : 'no'}">${ch === q.a ? 'Correct.' : 'Not quite.'}</b> ${cite(q.w)}
    <div class="row">${opts.review ? `<a class="btn ghost" href="#${st.id}">Open station ${st.n}</a>` : `<button class="btn ghost" data-act="retry" data-s="${st.id}" data-q="${qi}">Try again</button><button class="btn ghost needs-claude" data-act="askq" data-s="${st.id}" data-q="${qi}"${SAMPLE ? '' : ' hidden'}>Ask the tutor why</button>`}</div></div>` : '';
  return `<li class="q" id="q-${st.id}-${qi}">${opts.review ? `<div class="muted small">Station ${st.n}: ${esc(st.title)}</div>` : ''}<p class="qt">${cite(q.q)}</p><div class="opts">${os}</div>${fb}</li>`;
}
function quizScore(st) {
  const el = $('#qscore'); if (!el) return;
  const right = st.quiz.filter((q, i) => (S.quiz[st.id] || {})[i] === q.a).length;
  const done = st.quiz.filter((q, i) => (S.quiz[st.id] || {})[i] !== undefined).length;
  el.textContent = done ? `${right} of ${st.quiz.length} right` : `${st.quiz.length} questions`;
}

/* ---------- Python (Pyodide) ---------- */
const PYURL = new URL('py/pyodide/', location.href).href;
const EINOPS_FILES = ['__init__.py', 'einops.py', '_backends.py', 'parsing.py', 'packing.py'];
let pyP = null, cm = null, running = false, curStation = null;
let pyState = 'idle', pyMsg = '', waitingFor = null;
const PY_IDLE = 'Python, NumPy and einops run inside this page. They start loading when you open a station (about 10 MB the first time).';
const pyText = () => pyRemote ? PY_REMOTE : pyState === 'ready' ? 'Python is ready. Ctrl or Cmd + Enter runs the tests.' : pyState === 'idle' ? PY_IDLE : pyMsg;
function setPy(msg) { pyMsg = msg; const el = $('#py-status'); if (el) el.textContent = msg; }
let pyBlocked = '', onPyBlocked = null;
const describeBlock = (u, rule) => u === 'wasm-eval'
  ? `this viewer does not allow WebAssembly, which in-page Python needs (its ${rule} rule)`
  : `this viewer does not allow downloads from ${u.replace(/^https?:\/\//, '').split('/').slice(0, 3).join('/')} (its ${rule} rule)`;
document.addEventListener('securitypolicyviolation', e => {
  const u = e.blockedURI || '';
  if (!/pyodide|einops|^wasm-eval$/.test(u)) return;
  pyBlocked = describeBlock(u, e.effectiveDirective || e.violatedDirective);
  console.warn('Security policy blocked', u, e.effectiveDirective || e.violatedDirective);
  if (onPyBlocked) onPyBlocked();
});
const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms))]);
const RUN_LIMIT = 60000;

/* The claude.ai viewer forbids the page from downloading anything from other sites, and Python
   is such a download. There, Run tests opens the drill on the course's own site instead, with the
   code carried in the address's # part (which browsers never send to the server). That site
   runs the tests at once and, if this page opened it, sends the result back here. */
const SITE = 'https://joshua-stapleton.github.io/arbox5-prep/';
const SITE_ORIGIN = new URL(SITE).origin;
// The Lab is a separate page of the course site; from inside claude.ai it opens there in a new tab.
const LAB_LOCAL = location.origin === SITE_ORIGIN || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const LABURL = LAB_LOCAL ? 'lab.html' : SITE + 'lab.html';
const labLink = (hash, text) => `<a href="${LABURL}#${hash}"${LAB_LOCAL ? '' : ' target="_blank" rel="noopener"'}>${text}</a>`;
let pyRemote = false;
const PY_REMOTE = 'Python cannot run inside the claude.ai viewer, which blocks its download. Run tests opens this drill on the course site in a new tab, with your code, and the tests run there straight away.';
const b64u = s => { const u = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const siteURL = st => `${SITE}#${st.id}&run=1&from=${encodeURIComponent(location.origin)}&code=${b64u(getCode())}`;
// Ask once, at load, whether this viewer would let Python download (a HEAD request for a small
// file; a refusal shows up as a security-policy event). Resolves true when it would not.
const probeP = new Promise(res => {
  if (new URL(PYURL, location.href).origin === location.origin) { res(false); return; } // served by this site itself
  let done = false;
  const end = v => { if (done) return; done = true; clearTimeout(t); document.removeEventListener('securitypolicyviolation', h); res(v); };
  const h = e => { if ((e.blockedURI || '').includes('pyodide')) end(true); };
  const t = setTimeout(() => end(false), 4000);
  document.addEventListener('securitypolicyviolation', h);
  try { fetch(PYURL + 'pyodide-lock.json', { method: 'HEAD', cache: 'no-store' }).then(() => end(false), () => setTimeout(() => end(false), 300)); } catch (e) { end(false); }
}).then(blocked => { if (blocked) goRemote(); return blocked; });
function goRemote() {
  pyRemote = true; pyState = 'idle';
  const b = $('#run'); if (b) { b.textContent = 'Run tests on the course site ↗'; b.disabled = false; }
  setPy(PY_REMOTE);
  const o = $('#out'), rec = curStation && S.drill[curStation];
  if (o && !(rec && rec.last)) o.innerHTML = `<span class="t">${esc('Test output appears on the course site, and here too once a run there finishes.')}</span>`;
}
function openOnSite(st) {
  const rec = S.drill[st.id] || (S.drill[st.id] = {}); rec.code = getCode(); save();
  const url = siteURL(st);
  let w = null;
  try { w = window.open(url, '_blank'); } catch (e) {}
  const o = $('#out'), link = `<a href="${esc(url)}" target="_blank">Open this drill on the course site</a>`;
  if (o) o.innerHTML = w
    ? `<span class="t">${esc('The course site opened in a new tab with your code, and the tests run there (the first run takes about 15 seconds while Python loads). The result shows here too when it finishes, if this viewer lets the two pages talk.')}</span>`
    : `<span class="t">${esc('If the course site did not open in your browser, use this link; it carries your code and runs the tests as soon as the page loads:')}</span>\n${link}`;
  setPy(PY_REMOTE);
}
// A result sent back by the course site.
window.addEventListener('message', e => {
  if (e.origin !== SITE_ORIGIN) return;
  const m = e.data, st = m && m.type === 'arbox5-drill' && BY[m.id];
  if (!st) return;
  const rec = S.drill[st.id] || (S.drill[st.id] = {});
  if (typeof m.code === 'string') rec.code = m.code;
  if (typeof m.last === 'string') rec.last = m.last.slice(-6000);
  if (m.pass === true) rec.pass = true;
  save();
  if (curStation !== st.id) return;
  if (typeof m.code === 'string' && m.code !== getCode()) setCode(m.code);
  const o = $('#out'); if (o) o.innerHTML = (colourOut(rec.last || '') || '<span class="t">No output.</span>') + `\n<span class="t">${esc('(This result came from the course site.)')}</span>`;
  if (m.pass === true) { const b = $('#drill-badge'); if (b) b.innerHTML = '<span class="passed">Passed</span>'; }
  refreshProgress(st);
});
// Arriving on the course site from the claude.ai version: #station&run=1&from=<origin>&code=<code>.
let autoRun = null, replyTo = '';
function autoRunNow() { const id = autoRun; autoRun = null; if (id && BY[id] && curStation === id) setTimeout(() => runDrill(BY[id]), 50); }
function takeHandoff() {
  const hm = /^#([\w-]+)&(.+)$/.exec(location.hash);
  if (!hm || !BY[hm[1]]) return;
  const q = new URLSearchParams(hm[2]), id = hm[1];
  try { const c = q.get('code'); if (c) { (S.drill[id] || (S.drill[id] = {})).code = unb64u(c); save(); } } catch (e) { console.warn('Could not read the code in the address:', e); }
  if (q.get('run') === '1') autoRun = id;
  const f = q.get('from') || '';
  if (/^https:\/\/[\w.-]+\.claudeusercontent\.com$/.test(f) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(f)) replyTo = f;
  history.replaceState(null, '', location.pathname + location.search + '#' + id);
}

/* Engine 1: a background worker (py/worker.js). It keeps the page responsive, can be stopped,
   and is not bound by the page's own download rules unless the server sends them with it too. */
function startWorker(files) {
  return new Promise((resolve, reject) => {
    let w;
    try { w = new Worker('py/worker.js'); }
    catch (e) { reject(new Error('the viewer would not start a background worker (' + ((e && e.message) || e) + ')')); return; }
    const pending = new Map();
    let seq = 0, up = false;
    const fail = err => { clearTimeout(timer); try { w.terminate(); } catch (e) {} if (!up) reject(err); else { engine.dead = true; for (const f of pending.values()) f({ lines: [], err: String(err.message), ok: false }); pending.clear(); } };
    const timer = setTimeout(() => fail(new Error('Python did not start within three minutes')), 180000);
    const engine = {
      kind: 'worker', dead: false,
      run(code, tests) {
        return new Promise(res => {
          const id = ++seq;
          const t = setTimeout(() => { pending.delete(id); engine.dead = true; try { w.terminate(); } catch (e) {} res({ timeout: true }); }, RUN_LIMIT);
          pending.set(id, m => { clearTimeout(t); res(m); });
          w.postMessage({ type: 'run', id, code, tests });
        });
      }
    };
    w.onmessage = ({ data: m }) => {
      if (m.type === 'status') setPy(m.text);
      else if (m.type === 'ready') { up = true; clearTimeout(timer); resolve(engine); }
      else if (m.type === 'blocked') fail(new Error(describeBlock(m.uri, m.rule)));
      else if (m.type === 'error') fail(new Error(m.text));
      else if (m.type === 'result') { const f = pending.get(m.id); if (f) { pending.delete(m.id); f(m); } }
    };
    w.onerror = e => { e.preventDefault(); fail(new Error('the Python worker stopped: ' + (e.message || 'py/worker.js did not load'))); };
    w.postMessage({ type: 'boot', files: files || null });
  });
}

/* Engine 2: Python on the page itself, used only if the worker cannot run. */
async function loadEinops(py) {
  const dir = '/home/pyodide/vendor/einops';
  const texts = await Promise.all(EINOPS_FILES.map(f => fetch('py/einops/' + f).then(r => { if (!r.ok) throw new Error(`py/einops/${f}: HTTP ${r.status}`); return r.text(); })));
  py.FS.mkdirTree(dir);
  EINOPS_FILES.forEach((f, i) => py.FS.writeFile(`${dir}/${f}`, texts[i]));
  py.runPython("import sys\nif '/home/pyodide/vendor' not in sys.path: sys.path.insert(0, '/home/pyodide/vendor')\nimport einops");
}
async function startMain() {
  const blocked = new Promise((_, rej) => { onPyBlocked = () => rej(new Error(pyBlocked)); if (pyBlocked) onPyBlocked(); });
  blocked.catch(() => {});
  const step = (p, ms, msg) => Promise.race([withTimeout(p, ms, msg), blocked]);
  if (!window.loadPyodide) {
    setPy('Loading Python: downloading the runtime (about 10 MB, first visit only)…');
    await step(new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = PYURL + 'pyodide.js'; sc.onload = res; sc.onerror = () => rej(new Error('the browser could not download pyodide.js from ' + new URL(PYURL, location.href).host)); document.head.appendChild(sc); }), 60000, 'downloading pyodide.js took more than a minute');
  }
  setPy('Loading Python: starting the interpreter…');
  const py = await step(window.loadPyodide({ indexURL: PYURL }), 120000, 'Python did not start within two minutes');
  setPy('Loading Python: adding NumPy…');
  await step(py.loadPackage('numpy', { messageCallback: () => {}, errorCallback: m => console.warn(m) }), 120000, 'NumPy did not load within two minutes');
  setPy('Loading Python: adding einops…');
  try { await withTimeout(loadEinops(py), 30000, 'einops did not load within 30 seconds'); }
  catch (e) { console.warn('einops not loaded:', e); }
  return {
    kind: 'page', dead: false,
    async run(code, tests) {
      const lines = [];
      py.setStdout({ batched: t => lines.push(t) });
      py.setStderr({ batched: t => lines.push(t) });
      const ns = py.globals.get('dict')();
      let ok = false, err = '';
      try {
        await py.runPythonAsync(code, { globals: ns });
        await py.runPythonAsync(tests, { globals: ns });
        ok = ns.get('_all_passed') === true;
      } catch (e) { err = String((e && e.message) || e); }
      finally { try { ns.destroy(); } catch (e) {} }
      return { lines, err, ok };
    }
  };
}

let pyFail = null, policyP = null;
function policyInfo() {
  if (policyP) return policyP;
  const head = u => fetch(u, { cache: 'no-store' }).then(r => r.headers.get('content-security-policy') || '(none sent)', e => 'could not check: ' + e.message);
  const meta = [...document.querySelectorAll('meta[http-equiv]')].map(m => m.getAttribute('http-equiv') + ': ' + m.content).join('\n') || '(none)';
  policyP = Promise.all([head('index.html'), head('py/worker.js')]).then(([page, worker]) => ({ page, worker, meta }));
  return policyP;
}
async function failHTML(e) {
  const why = (e && e.message) || String(e), policy = /does not allow/.test(why);
  const p = await policyInfo();
  const det = [`Worker: ${(pyFail && pyFail.worker) || 'not tried'}`, `Page: ${(pyFail && pyFail.page) || 'not tried'}`, '', `Rules sent with the page: ${p.page}`, '', `Rules sent with py/worker.js: ${p.worker}`, '', `Rules set inside the page: ${p.meta}`].join('\n');
  return `<span class="f">${esc('Python could not load: ' + why)}</span>\n<span class="t">${esc(policy ? 'So the tests cannot run here. Press "Copy as script" and paste it into Google Colab, Jupyter or a .py file: it holds your code and all the tests.' : 'Python downloads from ' + new URL(PYURL, location.href).host + ', so check the connection, then press Run tests again. "Copy as script" gives you a version to run elsewhere.')}</span>\n<details><summary>Technical details</summary>${esc(det)}</details>`;
}
function loadPy() {
  if (pyP) return pyP;
  pyState = 'loading';
  pyFail = { worker: '', page: '' };
  pyP = (async () => {
    let first = null;
    if (window.Worker) {
      try { return await startWorker(null); }
      catch (e) { first = e; pyFail.worker = e.message; console.warn('Python worker could not start; trying on the page:', e); }
    } else pyFail.worker = 'this browser has no Worker';
    try { return await startMain(); }
    catch (e) {
      pyFail.page = e.message; console.warn('Python on the page could not start:', e);
      const err = first && !/does not allow/.test(e.message) ? first : e;
      throw err;
    }
  })();
  pyP.then(eng => { pyState = 'ready'; console.info('Python ready (' + eng.kind + ')'); setPy(pyText()); },
    e => {
      pyP = null; const m = (e && e.message) || String(e);
      if (/does not allow/.test(m)) { console.warn('This viewer blocks Python, so runs go to the course site:', m); goRemote(); return; }
      pyState = 'failed'; console.error('Python failed to load:', e);
      failHTML(e).then(h => { const o = $('#out'); if (o) o.innerHTML = h; });
      setPy(`Python could not load: ${m}. Press Run tests to try again.`);
    });
  return pyP;
}
function warmPy() { probeP.then(blocked => { if (!blocked && pyState === 'idle') setTimeout(() => { if (pyState === 'idle' && curStation && !pyRemote) loadPy().catch(() => {}); }, 250); }); }
const scriptFor = st => `# ARBOx5 prep, station ${st.n}: ${st.drill.title || st.title}\n# Your code followed by the tests. Runs in Google Colab, Jupyter or with python.\n# Needs numpy${/einops/.test(st.drill.starter) ? ' and einops (pip install einops)' : ''}.\n\n${getCode()}\n\n# ---- tests ----\n${C.prelude}\n${st.drill.tests}\n${C.epilogue}\n`;
const getCode = () => cm ? cm.getValue() : (($('#code') || {}).value || '');
const setCode = t => { if (cm) cm.setValue(t); else if ($('#code')) $('#code').value = t; };
function tidyErr(msg) {
  const lines = msg.split('\n');
  const i = lines.findIndex(l => l.includes('"<exec>"'));
  return (i >= 0 ? ['Traceback (most recent call last):', ...lines.slice(i)] : lines.slice(-8)).join('\n').trim();
}
function colourOut(text) {
  return text.split('\n').map(l => {
    const e = esc(l);
    if (/^PASS/.test(l)) return `<span class="p">${e}</span>`;
    if (/^(FAIL|ERROR|Traceback|\w+Error)/.test(l)) return `<span class="f">${e}</span>`;
    if (/^TODO/.test(l)) return `<span class="t">${e}</span>`;
    if (/tests passed/.test(l)) return `<span class="done">${e}</span>`;
    return e;
  }).join('\n');
}
async function runDrill(st) {
  if (pyRemote || (pyState !== 'ready' && await probeP)) { openOnSite(st); return; }
  if (pyState !== 'ready') {
    waitingFor = st.id;
    const o = $('#out'), b = $('#run');
    if (o) o.innerHTML = `<span class="t">${esc('Python is still loading. Your tests will run as soon as it is ready; the line below shows progress.')}</span>`;
    if (b) b.disabled = true;
    try { await loadPy(); }
    catch (e) {
      if (curStation === st.id) {
        const o2 = $('#out'), b2 = $('#run');
        if (o2) o2.innerHTML = await failHTML(e);
        if (b2) b2.disabled = false;
      }
      return;
    }
    if (waitingFor !== st.id || curStation !== st.id) return;
    waitingFor = null;
  }
  if (running) return;
  running = true;
  const eng = await pyP, btn = $('#run'), setS = t => { if (curStation === st.id) setPy(t); };
  if (btn) btn.disabled = true;
  setS('Running the tests…');
  const code = getCode();
  let r;
  try { r = await eng.run(code, C.prelude + '\n' + st.drill.tests + '\n' + C.epilogue); }
  catch (e) { r = { lines: [], err: String((e && e.message) || e), ok: false }; }
  finally { running = false; }
  if (r.timeout || eng.dead) { pyP = null; pyState = 'idle'; }
  const lines = r.timeout
    ? ['Stopped after 60 seconds: the code may be stuck in an endless loop.', 'Python restarts by itself; press Run tests again when the line below says it is ready.']
    : [...(r.lines || []), ...(r.err ? [tidyErr(r.err)] : [])];
  const ok = !!r.ok;
  const text = lines.join('\n');
  const rec = S.drill[st.id] || (S.drill[st.id] = {});
  rec.code = code; rec.last = text.slice(-6000); if (ok) rec.pass = true; save();
  if (curStation === st.id) {
    const o = $('#out'); if (o) o.innerHTML = colourOut(text) || '<span class="t">No output.</span>';
    setS(ok ? 'Every test passes.' : 'Fix what fails and run again (Ctrl or Cmd + Enter).');
    if (ok) { const b = $('#drill-badge'); if (b) b.innerHTML = '<span class="passed">Passed</span>'; }
    refreshProgress(st);
    const rb = $('#run'); if (rb) rb.disabled = false;
  }
  if (replyTo && window.opener) { try { window.opener.postMessage({ type: 'arbox5-drill', id: st.id, code, pass: ok, last: rec.last }, replyTo); } catch (e) {} }
  if (pyState === 'idle' && curStation) loadPy().catch(() => {});
}
function initEditor(st) {
  const ta = $('#code'); if (!ta) return;
  if (window.CodeMirror) {
    cm = window.CodeMirror.fromTextArea(ta, {
      mode: 'python', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, viewportMargin: Infinity,
      extraKeys: {
        Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ', 'end'),
        'Shift-Tab': c => c.indentSelection('subtract'),
        'Ctrl-Enter': () => runDrill(st), 'Cmd-Enter': () => runDrill(st)
      }
    });
    cm.on('change', () => { const rec = S.drill[st.id] || (S.drill[st.id] = {}); rec.code = cm.getValue(); save(); });
  } else {
    ta.addEventListener('input', () => { const rec = S.drill[st.id] || (S.drill[st.id] = {}); rec.code = ta.value; save(); });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runDrill(st); }
    });
  }
}

/* ---------- tutor and grading ---------- */
function tutorContext(st) {
  const notes = st.c.map(c => `${c.h}: ${plainCite(c.t)}`).join('\n');
  const words = (st.words || []).map(w => `${w.w}: ${plainCite(w.d)}`).join('\n');
  const reads = [...new Set([...st.read.map(r => r.r)])].map(k => REF[k]).map(R => `[${R.n}] ${R.au} (${R.yr}), ${R.t}`).join('\n');
  return `You are a careful, concise tutor helping an ML researcher prepare for ARBOx, a two-week alignment bootcamp in Oxford that follows a shortened ARENA curriculum. They know ML basics but are new to much of the interpretability and RL tooling and vocabulary.
Current station: ${st.n}. ${st.title}.
Words defined on this station:
${words}
Station notes:
${notes}
Readings for this station, cite as [n] when relevant:
${reads}
Answer directly in under 250 words unless asked for more. Write in plain, literal language: define any technical term the first time you use it unless it is in the word list above, give a small concrete example where it helps, and avoid slogans and figurative flourishes. Use $...$ for inline maths and fenced code blocks for code. Say plainly when something is uncertain, contested or not covered by the readings. If they share drill code, point to the bug and the idea behind it rather than writing the full solution, unless they ask for it.`;
}
function renderChat(st) {
  const box = $('#chat'); if (!box) return;
  const hist = S.chat[st.id] || [];
  box.innerHTML = hist.length ? hist.map(m => m.role === 'user'
    ? `<div class="msg u">${esc(m.show || m.content)}</div>`
    : `<div class="msg a reply">${m.content ? md(m.content) : '<p>Thinking…</p>'}</div>`).join('')
    : `<div class="msg a reply"><p>Ask anything about this station: a step in a derivation, why a test fails, how a paper's result was measured.</p></div>`;
  math(box); box.scrollTop = box.scrollHeight;
}
async function ask(st, text, withCode) {
  if (!SAMPLE || busy) return;
  text = String(text || '').trim(); if (!text) return;
  const hist = S.chat[st.id] || (S.chat[st.id] = []);
  let content = text;
  if (withCode) content += `\n\nMy current drill code:\n\`\`\`python\n${getCode()}\n\`\`\`\nLatest test output:\n${((S.drill[st.id] || {}).last || '(not run yet)').slice(-1500)}`;
  hist.push({ role: 'user', content, show: withCode ? text + '  (with my drill code)' : text });
  const a = { role: 'assistant', content: '' }; hist.push(a);
  busy = true; renderChat(st);
  const btn = $('#ask-btn'); if (btn) btn.disabled = true;
  const msgs = hist.slice(0, -1).slice(-12).map(m => ({ role: m.role, content: m.content }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  msgs[0] = { role: 'user', content: tutorContext(st) + '\n\n---\n\n' + msgs[0].content };
  const paint = () => { if (curStation !== st.id) return; const els = $$('#chat .msg.a'); const el = els[els.length - 1]; if (el) { el.innerHTML = a.content ? md(a.content) : '<p>Thinking…</p>'; const b = $('#chat'); b.scrollTop = b.scrollHeight; } };
  try {
    const r = await SAMPLE(msgs, { onText: ({ text: t }) => { a.content = t; paint(); }, cache: false });
    a.content = (r && r.text) || a.content || 'No answer came back.';
  } catch (e) {
    a.content = errMsg(e);
    if (e && e.code === 'not_granted') { SAMPLE = null; updateClaudeUI(); }
  }
  busy = false;
  if (hist.length > 16) hist.splice(0, hist.length - 16);
  save();
  if (curStation === st.id) { renderChat(st); const b2 = $('#ask-btn'); if (b2) b2.disabled = !SAMPLE; }
}
async function grade(st) {
  const ta = $('#exp-text'), out = $('#grade-out'), stat = $('#exp-status'), btn = $('#grade-btn');
  const text = ((ta && ta.value) || '').trim();
  if (text.length < 80) { flash(stat, 'Write a few more sentences first.'); return; }
  if (!SAMPLE) return;
  const n = st.explain.rubric.length;
  const prompt = `You are grading a short explanation by a strong ML researcher preparing for ARBOx, an intensive alignment bootcamp in Oxford based on the ARENA curriculum.
Station: ${st.title}
Prompt they answered: ${st.explain.p}
Rubric, each point scored 0, 1 or 2:
${st.explain.rubric.map((r, i) => `${i + 1}. ${r}`).join('\n')}
Their explanation:
"""
${text}
"""
Reply in under 180 words, in this format:
**Score: X/${2 * n}**
One line per rubric point: its number, its score and a short reason.
Then a line starting "**Fix first:**" with the single most important correction or missing idea, stated precisely.
Be strict and credit only what is stated correctly. Write in plain, literal language. Use $...$ for maths.`;
  out.hidden = false; out.innerHTML = '<p>Grading…</p>'; if (btn) btn.disabled = true;
  try {
    const r = await SAMPLE(prompt, { onText: ({ text: t }) => { if (curStation === st.id) out.innerHTML = md(t); }, cache: false });
    const ex = S.explain[st.id] || (S.explain[st.id] = {});
    ex.text = text; ex.fb = r.text; ex.done = true; save();
    if (curStation === st.id) { out.innerHTML = md(r.text); math(out); refreshProgress(st); }
  } catch (e) { out.innerHTML = `<p>${esc(errMsg(e))}</p>`; }
  if (btn) btn.disabled = false;
}

/* ---------- station view ---------- */
function wordRow(w, withSt) {
  return `<div class="wd" id="w-${w.id}"><dt>${esc(w.w)}</dt><dd>${cite(w.d)}${withSt ? ` <a class="small muted" href="#${w.st.id}">Station ${w.st.n}</a>` : ''}</dd></div>`;
}
function hookCard(h, st) {
  return `<div class="hook t-${st.track}"><span class="hk">${esc(KINDS[h.k] || h.k)}</span><h3>${cite(h.h)}</h3><p>${cite(h.t)}</p></div>`;
}
function renderStation(st) {
  curStation = st.id;
  if (!S.seen[st.id]) { S.seen[st.id] = true; save(); }
  const nWords = (st.words || []).length, nCards = nWords + (st.cards || []).length;
  const i = ST.indexOf(st), prev = ST[i - 1], next = ST[i + 1];
  const rec = S.drill[st.id] || {}, ex = S.explain[st.id] || {};
  const coreLeft = st.read.filter(r => r.core && !S.read[st.id + ':' + r.r]).length;
  app.innerHTML = `
  <section class="band hdr t-${st.track}"><div class="wrap">
    <div class="roundel">${st.n}</div>
    <div><h1>${esc(st.title)}</h1><p class="why">${esc(st.why)}</p>
      <div class="row">${st.arena.map(a => `<span class="chip">ARENA ${esc(a)}</span>`).join('')}<span class="chip">About ${st.hours} hours</span><span class="chip">${esc(TRK[st.track].name)}${st.optional ? ', optional' : ''}</span></div></div>
    <div class="pn"><div class="pct" id="st-pct">${Math.round(prog(st) * 100)}%</div>
      ${prev ? `<a href="#${prev.id}">← ${prev.n}. ${esc(prev.short.join(' '))}</a>` : '<a href="#map">← Map</a>'}
      ${next ? `<a href="#${next.id}">${next.n}. ${esc(next.short.join(' '))} →</a>` : '<a href="#playbook">Playbook →</a>'}</div>
  </div></section>
  <section class="band t-${st.track}" style="padding-top:22px"><div class="wrap">
    <div class="jump">${[['words', 'Words'], ['concepts', 'Concepts'], ['hooks', 'Remember it'], ['quiz', 'Quiz'], ['drill', 'Drill'], ['explain', 'Explain-back'], ['readings', 'Readings'], ['tutor', 'Tutor']].map(([id, l]) => `<button class="btn ghost" data-act="jump" data-to="${id}">${l}</button>`).join('')}</div>
    <div class="st-grid">
      <div>
        <section class="sec" id="words"><h2>Words <small>${nWords} terms, each defined before it is used</small></h2>
          <dl class="words">${(st.words || []).map(w => wordRow(WBY[slug(w.w)])).join('')}</dl>
          <p class="small muted">Below, the first use of any defined term, from this station or another, is underlined: click it for the definition. All terms are on the <a href="#words">Words</a> page.</p></section>
        <section class="sec" id="concepts"><h2>Concepts</h2>${st.c.map(c => `<div class="concept"><h3>${esc(c.h)}</h3><p>${cite(c.t)}</p></div>`).join('')}</section>
        <section class="sec" id="hooks"><h2>Remember it <small>memory hooks, rules of thumb, common mistakes</small></h2>
          <div class="hooks">${(st.hooks || []).map(h => hookCard(h, st)).join('')}</div>
          <div class="row" style="margin-top:12px"><button class="btn" data-act="practise" data-s="${st.id}">Practise this station's ${nCards} flashcards</button><a class="btn ghost" href="#recall">Open Recall</a></div></section>
        <section class="sec" id="quiz"><h2>Quiz <small id="qscore"></small></h2><ol class="quiz">${st.quiz.map((q, qi) => quizItem(st, qi)).join('')}</ol></section>
        <section class="sec drill" id="drill"><h2>Drill: ${esc(st.drill.title)} <small id="drill-badge">${rec.pass ? '<span class="passed">Passed</span>' : ''}</small></h2>
          <p>${cite(st.drill.intro)}</p>
          ${st.id === 'tensors' ? `<div class="stretch" style="margin:0 0 12px"><p style="margin:0"><b>Want much more practice?</b> ${labLink('m1', 'Open the Lab' + (LAB_LOCAL ? '' : ' ↗'))}: four modules on einsum and einops in a VS Code-style editor, with 50 exercises, 138 worked examples that show every step, pictures, plots and a Python console.</p></div>` : ''}
          <div class="ed"><textarea id="code" spellcheck="false" aria-label="Python code for the drill">${esc(rec.code != null ? rec.code : st.drill.starter)}</textarea></div>
          <div class="bar"><button class="btn pri" id="run" data-act="run">${pyRemote ? 'Run tests on the course site ↗' : 'Run tests'}</button><button class="btn ghost" data-act="reset">Reset to starter</button><button class="btn ghost" data-act="sol" id="solbtn">Show solution</button><button class="btn ghost" data-act="copy">Copy code</button><button class="btn ghost" data-act="copyscript">Copy as script</button></div>
          <p class="status" id="py-status">${esc(pyText())}</p>
          <pre class="out" id="out" aria-live="polite">${rec.last ? colourOut(rec.last) : '<span class="t">Test output appears here.</span>'}</pre>
        </section>
        <section class="sec" id="explain"><h2>Explain-back</h2><p>${esc(st.explain.p)}</p>
          <textarea class="exp" id="exp-text" placeholder="Write it as you would say it to your pair partner, in 150 to 300 words.">${esc(ex.text || '')}</textarea>
          <div class="row" style="margin-top:8px"><button class="btn pri needs-claude" data-act="grade" id="grade-btn"${SAMPLE ? '' : ' hidden'}>Grade with Claude</button><button class="btn ghost" data-act="rubric" id="rubric-btn">Check against the rubric</button><span class="small muted" id="exp-status">${ex.done ? 'Done for this station.' : ''}</span></div>
          <ol class="rubric" id="rubric" hidden>${st.explain.rubric.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
          <div class="fb reply" id="grade-out"${ex.fb ? '' : ' hidden'}>${ex.fb ? md(ex.fb) : ''}</div>
        </section>
        <section class="sec"><h2>Stretch goal</h2><div class="stretch"><p style="margin:0">${esc(st.stretch)}</p></div></section>
      </div>
      <aside class="side">
        <section id="readings"><h2>Readings <small class="muted small">${coreLeft ? `${coreLeft} core left` : 'core done'}</small></h2>${st.read.map(r => refCard(REF[r.r], st, r)).join('')}</section>
        <section class="tutor" id="tutor"><h3>Ask the tutor</h3><p class="small muted" id="tutor-note"></p>
          <div class="chat" id="chat"></div>
          <textarea id="tutor-in" aria-label="Question for the tutor" placeholder="Ask about ${esc(st.short.join(' ').toLowerCase())}…"></textarea>
          <div class="row"><label class="inc"><input type="checkbox" id="tutor-code"> Include my drill code</label><button class="btn pri" data-act="ask" id="ask-btn"${SAMPLE ? '' : ' disabled'}>Ask</button><button class="btn ghost" data-act="clearchat">Clear</button></div>
        </section>
      </aside>
    </div>
  </div></section>`;
  quizScore(st); renderChat(st); updateClaudeUI();
}

/* ---------- other views ---------- */
let libQ = '', libS = '';
function stationRefs(st) {
  const set = new Set(st.read.map(r => r.r));
  const scan = s => { for (const m of String(s).matchAll(/\[\[([a-z0-9_]+)\]\]/g)) set.add(m[1]); };
  st.c.forEach(c => scan(c.t)); st.quiz.forEach(q => scan(q.w));
  return set;
}
function drawLib() {
  const q = libQ.toLowerCase().trim(), set = libS && BY[libS] ? stationRefs(BY[libS]) : null;
  const list = C.refs.map(r => REF[r.k]).filter(r => (!set || set.has(r.k)) && (!q || `${r.t} ${r.au} ${r.s} ${r.v} ${r.yr}`.toLowerCase().includes(q)));
  const box = $('#lib'); if (!box) return;
  box.innerHTML = list.map(r => refCard(r)).join('') || '<div class="empty">Nothing matches. Try a shorter search.</div>';
  const n = $('#lib-n'); if (n) n.textContent = `${list.length} of ${C.refs.length}`;
}
function renderLibrary() {
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Library</h1>
    <p class="lead" style="margin-top:12px;max-width:70ch">Every reading cited in the course, with a summary and what to look for. Numbers match the citations in the stations.</p>
    <div class="libbar"><input type="search" id="lib-q" placeholder="Search titles, authors, ideas" aria-label="Search the library" value="${esc(libQ)}">
      <select id="lib-st" aria-label="Filter by station"><option value="">All stations</option>${ST.map(s => `<option value="${s.id}"${libS === s.id ? ' selected' : ''}>${s.n}. ${esc(s.title)}</option>`).join('')}</select>
      <span class="muted small" id="lib-n"></span></div>
    <div class="libgrid" id="lib"></div></div></section>`;
  drawLib();
}
function renderPlaybook() {
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Scholar playbook</h1>
    <p class="lead" style="margin-top:12px;max-width:68ch">What to have done before you arrive, how to run the fortnight, and mini projects sized for bootcamp compute.</p></div></section>
  <section class="band" style="padding-top:0"><div class="wrap pbgrid"><div>${cite(C.playbook)}</div>
    <div><h2>Mini-project menu</h2><p class="muted small">Each fits two or three days. Pick one, then write its pitch below.</p>
      ${C.projects.map(p => `<div class="proj t-${BY[p.s].track}"><h3>${esc(p.t)}</h3><p><b>Question.</b> ${esc(p.q)}</p><p><b>Method.</b> ${esc(p.m)}</p><p class="c">Compute: ${esc(p.c)}. Background: <a href="#${p.s}">station ${BY[p.s].n}</a>.</p></div>`).join('')}
      <div class="tpl"><h3>Draft your pitches</h3><textarea class="exp" id="pitch" aria-label="Project pitches" placeholder="Question, why it matters, method, frozen metric, baseline, what would change your mind, day-by-day plan">${esc(S.pitch || '')}</textarea>
        <div class="row" style="margin-top:8px"><button class="btn" data-act="copypitch">Copy</button><button class="btn pri needs-claude" data-act="critique"${SAMPLE ? '' : ' hidden'}>Critique with Claude</button><span class="small muted" id="pitch-status">Saved in this browser as you type.</span></div>
        <div class="fb reply" id="pitch-out" hidden></div></div>
    </div></div></section>`;
}
function missedHtml() {
  const items = missed();
  const answered = ST.reduce((a, s) => a + Object.keys(S.quiz[s.id] || {}).length, 0);
  return items.length ? `<ol class="quiz">${items.map(([st, i]) => quizItem(st, i, { review: true, fresh: true })).join('')}</ol>`
    : `<div class="empty"><p style="margin:0">${answered ? 'Every quiz question you have answered is right.' : 'Quiz questions you miss will collect here.'}</p></div>`;
}
function drawRecallFigs() {
  const el = $('#rfigs'); if (!el) return;
  const { deck, due, fresh } = dueCards(recallIds());
  const learned = deck.filter(c => (S.cards[c.id] || {}).b >= 3).length;
  el.innerHTML = `<div class="fig-n"><b>${due.length}</b><span>due today</span></div><div class="fig-n"><b>${Math.min(fresh.length, newLeft())}</b><span>new cards available today</span></div>
    <div class="fig-n"><b>${learned}/${deck.length}</b><span>right three or more times in a row</span></div>`;
}
function renderRecall() {
  const ids = recallIds(), key = recallFocus ? 'focus:' + recallFocus : ids.join(',');
  if (!sess || sess.key !== key || sess.i >= sess.q.length) startSession(recallFocus);
  const focus = recallFocus ? BY[recallFocus] : null; recallFocus = null;
  app.innerHTML = `<section class="band"><div class="wrap" style="max-width:900px"><h1>Recall</h1>
    <p class="lead" style="margin-top:12px">Flashcards for every station's words and key facts. Say the answer before you reveal it, then mark it honestly. A card you get right comes back after 1, 3, 7, 14, 30, then 60 days; a card you miss comes back later in this session and again tomorrow. Testing yourself on a schedule like this works better than rereading ${cite('[[dunlosky13]]')}.</p>
    <div class="figs" id="rfigs" style="margin:18px 0"></div>
    ${focus ? `<p class="small"><b>Practising every card from station ${focus.n}: ${esc(focus.title)}.</b> <button class="btn ghost" data-act="fc-restart" style="min-height:36px">Back to today's cards</button></p>` : ''}
    <div id="fc" class="fc" aria-live="polite"></div>
    <h2 style="margin-top:34px">Stations in your deck</h2>
    <p class="small muted">A station's cards join the deck when you first open it. Choose which stations to review here.</p>
    <div class="row" id="rst">${ST.map(st => { const on = ids.includes(st.id); return `<button class="btn ghost chipbtn t-${st.track}" data-act="rst" data-s="${st.id}" aria-pressed="${on}"><span class="dot"></span>${st.n}. ${esc(st.short.join(' '))}</button>`; }).join('')}</div>
    <h2 style="margin-top:34px">Missed quiz questions</h2>
    <p class="small muted">From every station. A correct answer here clears the question.</p>
    ${missedHtml()}
  </div></section>`;
  drawRecallFigs(); drawCard();
}
let wQ = '', wS = '', wTab = 'words', wK = '';
function drawWords() {
  const box = $('#wlist'); if (!box) return;
  const q = wQ.toLowerCase().trim(), plain = x => plainCite(x).toLowerCase();
  let html = '', count = 0;
  ST.forEach(st => {
    if (wS && st.id !== wS) return;
    if (wTab === 'words') {
      const list = (st.words || []).map(w => WBY[slug(w.w)]).filter(w => !q || `${w.w} ${(w.al || []).join(' ')} ${plain(w.d)}`.toLowerCase().includes(q));
      if (!list.length) return; count += list.length;
      html += `<section class="wgroup t-${st.track}"><h3><a href="#${st.id}">Station ${st.n}. ${esc(st.title)}</a></h3><dl class="words">${list.map(w => wordRow(w)).join('')}</dl></section>`;
    } else {
      const list = (st.hooks || []).filter(h => (!wK || h.k === wK) && (!q || `${plain(h.h)} ${plain(h.t)}`.includes(q)));
      if (!list.length) return; count += list.length;
      html += `<section class="wgroup t-${st.track}"><h3><a href="#${st.id}">Station ${st.n}. ${esc(st.title)}</a></h3><div class="hooks">${list.map(h => hookCard(h, st)).join('')}</div></section>`;
    }
  });
  box.innerHTML = html || '<div class="empty">Nothing matches. Try a shorter search.</div>';
  const n = $('#w-n'); if (n) n.textContent = `${count} shown`;
  math(box);
}
function renderWords() {
  const nH = ST.reduce((a, s) => a + (s.hooks || []).length, 0);
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Words and memory hooks</h1>
    <p class="lead" style="margin-top:12px;max-width:70ch">Every term the course uses, defined in a sentence or two, and every memory hook on one page. Both are listed in the order the stations introduce them.</p>
    <div class="tabs" role="tablist"><button role="tab" class="tab" data-act="wtab" data-t="words" aria-selected="${wTab === 'words'}">Glossary (${WORDS.length})</button><button role="tab" class="tab" data-act="wtab" data-t="hooks" aria-selected="${wTab === 'hooks'}">Memory hooks (${nH})</button></div>
    <div class="libbar"><input type="search" id="w-q" placeholder="${wTab === 'words' ? 'Search terms and definitions' : 'Search memory hooks'}" aria-label="Search" value="${esc(wQ)}">
      <select id="w-st" aria-label="Filter by station"><option value="">All stations</option>${ST.map(s => `<option value="${s.id}"${wS === s.id ? ' selected' : ''}>${s.n}. ${esc(s.title)}</option>`).join('')}</select>
      ${wTab === 'hooks' ? `<select id="w-k" aria-label="Filter by kind"><option value="">All kinds</option>${Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${wK === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>` : ''}
      <span class="muted small" id="w-n"></span></div>
    <div id="wlist"></div></div></section>`;
  drawWords();
}

/* ---------- router ---------- */
let pendingCite = null;
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  metroRO.disconnect(); cm = null; curStation = null; hidePop();
  if (BY[h]) renderStation(BY[h]);
  else if (h === 'playbook') renderPlaybook();
  else if (h === 'library') renderLibrary();
  else if (h === 'recall' || h === 'review') renderRecall();
  else if (h === 'words') renderWords();
  else renderHome();
  const cur = BY[h] ? '' : h === 'review' ? 'recall' : (h === 'plan' ? 'plan' : ['playbook', 'library', 'recall', 'words'].includes(h) ? h : 'map');
  $$('#nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + cur ? 'page' : 'false'));
  updateMeter(); math(app);
  if (BY[h]) { linkTerms([$('#concepts'), $('#hooks'), $('#drill > p'), $('#explain > p'), $('.stretch')]); initEditor(BY[h]); warmPy(); }
}
function afterRoute() {
  const h = location.hash.slice(1);
  if (pendingCite && h === 'library') {
    const card = $(`#lib .ref[data-ref="${pendingCite}"]`);
    pendingCite = null;
    if (card) { openPreview(card); card.scrollIntoView({ block: 'center' }); return; }
  }
  if (h === 'plan') { const p = $('#plan-sec'); if (p) { p.scrollIntoView({ block: 'start' }); return; } }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { takeHandoff(); route(); afterRoute(); autoRunNow(); });

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const term = e.target.closest('.term');
  if (term) { if (popFor === term) hidePop(); else showPop(term); return; }
  if (popFor && !e.target.closest('#pop')) hidePop();
  const t = e.target.closest('[data-act],[data-cite]'); if (!t) return;
  if (t.dataset.cite) {
    e.preventDefault();
    const k = t.dataset.cite, card = $(`.side .ref[data-ref="${k}"]`);
    if (card) { openPreview(card); card.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); card.querySelector('[data-act=pv]').focus({ preventScroll: true }); }
    else { pendingCite = k; libQ = ''; libS = ''; if (location.hash === '#library') { route(); afterRoute(); } else location.hash = 'library'; }
    return;
  }
  const act = t.dataset.act, st = BY[t.dataset.s] || BY[curStation];
  switch (act) {
    case 'opt': {
      const qi = +t.dataset.q, oi = +t.dataset.o, s = BY[t.dataset.s];
      (S.quiz[s.id] || (S.quiz[s.id] = {}))[qi] = oi; save();
      const li = t.closest('li.q'), tmp = document.createElement('div');
      tmp.innerHTML = quizItem(s, qi, { review: !!t.dataset.review });
      const nli = tmp.firstElementChild; li.replaceWith(nli); math(nli);
      quizScore(s); refreshProgress(curStation ? s : null);
      break;
    }
    case 'retry': {
      const qi = +t.dataset.q; delete (S.quiz[st.id] || {})[qi]; save();
      const li = t.closest('li.q'), tmp = document.createElement('div');
      tmp.innerHTML = quizItem(st, qi); const nli = tmp.firstElementChild; li.replaceWith(nli); math(nli);
      quizScore(st); refreshProgress(st);
      break;
    }
    case 'askq': {
      const q = st.quiz[+t.dataset.q], ch = (S.quiz[st.id] || {})[+t.dataset.q];
      const ta = $('#tutor-in'); if (!ta) break;
      ta.value = `Quiz question: "${plainCite(q.q)}"\nI chose: "${plainCite(q.o[ch])}". The answer is: "${plainCite(q.o[q.a])}".\nExplain the distinction, and the misconception behind my choice if there is one.`;
      $('#tutor').scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); ta.focus({ preventScroll: true });
      break;
    }
    case 'jump': { const el = document.getElementById(t.dataset.to); if (el) el.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' }); break; }
    case 'run': if (st) runDrill(st); break;
    case 'reset': if (st) { setCode(st.drill.starter); flash($('#py-status'), 'Starter code restored.'); } break;
    case 'sol': {
      if (!st) break;
      if (t.dataset.armed) { setCode(st.drill.solution); delete t.dataset.armed; t.textContent = 'Show solution'; flash($('#py-status'), 'Solution loaded. Read it, then run the tests.'); }
      else { t.dataset.armed = '1'; t.textContent = 'Replace my code with the solution?'; setTimeout(() => { if (t.isConnected && t.dataset.armed) { delete t.dataset.armed; t.textContent = 'Show solution'; } }, 5000); }
      break;
    }
    case 'copy': copy(getCode(), $('#py-status'), 'Code copied.'); break;
    case 'copyscript': if (st) copy(scriptFor(st), $('#py-status'), 'Copied your code with all the tests. Paste it into Colab, Jupyter or a .py file and run it.'); break;
    case 'pv': {
      const card = t.closest('.ref'), pv = card.querySelector('.pv'); pv.hidden = !pv.hidden;
      t.textContent = pv.hidden ? 'Preview' : 'Hide preview'; t.setAttribute('aria-expanded', String(!pv.hidden));
      break;
    }
    case 'cpref': { const R = REF[t.dataset.k]; copy(`${R.au} (${R.yr}). ${R.t}. ${R.v}. ${R.u}`, t, 'Copied'); break; }
    case 'rubric': {
      const r = $('#rubric'); r.hidden = !r.hidden; t.textContent = r.hidden ? 'Check against the rubric' : 'Hide rubric';
      const text = ($('#exp-text').value || '').trim();
      if (!r.hidden && text.length >= 120) { const ex = S.explain[st.id] || (S.explain[st.id] = {}); ex.text = text; ex.done = true; save(); $('#exp-status').textContent = 'Done for this station.'; refreshProgress(st); }
      break;
    }
    case 'grade': if (st) grade(st); break;
    case 'ask': { const ta = $('#tutor-in'); if (st && ta) { const v = ta.value; ta.value = ''; ask(st, v, $('#tutor-code').checked); } break; }
    case 'clearchat': if (st) { S.chat[st.id] = []; save(); renderChat(st); } break;
    case 'copypitch': copy(S.pitch || '', $('#pitch-status'), 'Pitches copied.'); break;
    case 'critique': critique(); break;
    case 'practise': recallFocus = t.dataset.s; sess = null; if (location.hash === '#recall') { route(); afterRoute(); } else location.hash = 'recall'; break;
    case 'fc-show': if (sess) { sess.shown = true; drawCard(); } break;
    case 'fc-ok': answerCard(true); break;
    case 'fc-no': answerCard(false); break;
    case 'fc-restart': sess = null; recallFocus = null; renderRecall(); math(app); break;
    case 'rst': {
      const ids = new Set(recallIds()), id = t.dataset.s;
      if (ids.has(id)) ids.delete(id); else ids.add(id);
      S.recallSt = ST.map(x => x.id).filter(x => ids.has(x)); save();
      sess = null; renderRecall(); math(app); updateMeter();
      break;
    }
    case 'wtab': wTab = t.dataset.t; renderWords(); break;
  }
});
async function critique() {
  const out = $('#pitch-out'), text = (S.pitch || '').trim();
  if (text.length < 80) { flash($('#pitch-status'), 'Write at least one pitch first.'); return; }
  if (!SAMPLE) return;
  out.hidden = false; out.innerHTML = '<p>Reading your pitches…</p>';
  const prompt = `Critique these mini-project pitches in plain, direct language for a two- to three-day project at ARBOx, an Oxford alignment bootcamp based on ARENA, with free-tier GPU compute (models up to about 1B parameters). The author is an ML researcher who works on mechanistic interpretability and cares about frozen protocols. For each pitch: is the question answerable in the time, is the metric frozen and the baseline real, what is the biggest risk, and one change that would make it more specific. End with which pitch to choose and why. Under 300 words.\n\nPitches:\n"""\n${text}\n"""`;
  try {
    const r = await SAMPLE(prompt, { onText: ({ text: t }) => { if (location.hash === '#playbook') out.innerHTML = md(t); }, cache: false });
    if (location.hash === '#playbook') { out.innerHTML = md(r.text); math(out); }
  } catch (e) { out.innerHTML = `<p>${esc(errMsg(e))}</p>`; }
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'start-date') { S.start = t.value || ''; save(); route(); return; }
  if (t.dataset && t.dataset.act === 'task') { S.plan[t.dataset.id] = t.checked; if (!t.checked) delete S.plan[t.dataset.id]; t.closest('.task').classList.toggle('done', t.checked); save(); updateMeter(); return; }
  if (t.dataset && t.dataset.act === 'read') {
    if (t.checked) S.read[t.dataset.key] = true; else delete S.read[t.dataset.key];
    save(); const st = BY[curStation]; refreshProgress(st);
    const sm = $('#readings small'); if (sm && st) { const n = st.read.filter(r => r.core && !S.read[st.id + ':' + r.r]).length; sm.textContent = n ? `${n} core left` : 'core done'; }
    return;
  }
  if (t.id === 'lib-st') { libS = t.value; drawLib(); }
  if (t.id === 'w-st') { wS = t.value; drawWords(); }
  if (t.id === 'w-k') { wK = t.value; drawWords(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'lib-q') { libQ = t.value; drawLib(); }
  else if (t.id === 'w-q') { wQ = t.value; drawWords(); }
  else if (t.id === 'exp-text' && curStation) { const ex = S.explain[curStation] || (S.explain[curStation] = {}); ex.text = t.value; save(); }
  else if (t.id === 'pitch') { S.pitch = t.value; save(); }
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'tutor-in' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); const b = $('#ask-btn'); if (b && !b.disabled) b.click(); return; }
  if (e.key === 'Escape' && popFor) { const el = popFor; hidePop(); el.focus(); return; }
  if (e.target.classList && e.target.classList.contains('term') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showPop(e.target); return; }
  if (!$('#fc') || !sess || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input,textarea,select')) return;
  const onBtn = !!e.target.closest('button,a');
  if (!sess.shown && (e.key === ' ' || e.key === 'Enter') && !onBtn) { e.preventDefault(); sess.shown = true; drawCard(); }
  else if (sess.shown && e.key === '1') { e.preventDefault(); answerCard(false); }
  else if (sess.shown && e.key === '2') { e.preventDefault(); answerCard(true); }
});

/* ---------- boot ---------- */
const start = data => {
  S = merge(data && typeof data === 'object' && Object.keys(data).length ? data : loadLocal());
  if (S.quizV !== QUIZ_V) { S.quiz = {}; S.quizV = QUIZ_V; save(); } // answers are stored by question number, so a rewrite clears them
  takeHandoff();
  const nl = $('#nav-lab');
  if (nl) { nl.href = LABURL + '#m1'; if (!LAB_LOCAL) { nl.target = '_blank'; nl.rel = 'noopener'; nl.textContent = 'Lab ↗'; } }
  try { route(); afterRoute(); }
  catch (err) { app.innerHTML = `<section class="band"><div class="wrap"><h1>ARBOx5 prep course</h1><p>Something went wrong while drawing this view: ${esc(err && err.message)}. Reload the page.</p></div></section>`; }
  autoRunNow();
};
try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S); } catch (e) {}
const hot = window.claude && window.claude.hot;
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
}
}
