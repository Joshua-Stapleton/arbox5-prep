'use strict';
/* ARBOx5 Lab: a small VS Code-style editor for the einsum and einops modules.
   Files and progress are kept in this browser (localStorage). Python runs in py/lab-worker.js. */
const L = window.LAB;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const KEY = 'arbox5-lab-1';
const lab = $('#lab');

/* ---------------------------------------------------------------- saved state */
const S = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { s = {}; }
  return Object.assign({ files: {}, done: {}, open: [], active: '', sizes: {}, openDirs: {}, hide: {} }, s);
})();
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 250); }

/* ---------------------------------------------------------------- files */
const FILES = new Map();
const MODS = {};
for (const m of L.modules) {
  MODS[m.id] = m;
  FILES.set(`${m.dir}/README.md`, { kind: 'guide', mod: m, name: 'README.md' });
  m.exercises.forEach((ex, i) => FILES.set(`${m.dir}/${ex.file}`, { kind: 'exercise', mod: m, ex, k: i + 1, name: ex.file, starter: ex.starter }));
  FILES.set(`${m.dir}/playground.py`, { kind: 'playground', mod: m, name: 'playground.py', starter: m.playground });
}
FILES.set('scratch.py', { kind: 'scratch', name: 'scratch.py', starter: L.scratch });
FILES.set('lab.py', { kind: 'readonly', name: 'lab.py', starter: '# Loading lab.py…\n' });
for (const [p, f] of FILES) f.path = p;
const EXBY = {};
for (const f of FILES.values()) if (f.kind === 'exercise') EXBY[f.ex.id] = f;
const textOf = p => (S.files[p] != null ? S.files[p] : FILES.get(p).starter);
const isPy = p => p.endsWith('.py');
fetch('py/lab/lab.py').then(r => r.ok ? r.text() : Promise.reject()).then(t => {
  FILES.get('lab.py').starter = t;
  const m = models.get('lab.py'); if (m) m.setValue(t);
}).catch(() => {});

/* ---------------------------------------------------------------- small helpers */
function toast(msg, ms = 2600) {
  const n = document.createElement('div'); n.className = 'toast'; n.setAttribute('role', 'status'); n.textContent = msg;
  document.body.appendChild(n); setTimeout(() => n.remove(), ms);
}
function inline(s) {
  return s.replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s.,;:)]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function md(src) {
  const parts = String(src || '').split(/```[a-z]*\n([\s\S]*?)```/g);
  return parts.map((b, i) => i % 2 ? `<pre class="code" data-code="1">${esc(b.replace(/\n$/, ''))}</pre>` :
    b.split(/\n{2,}/).filter(x => x.trim()).map(par => {
      const lines = par.split('\n');
      if (lines.every(l => /^\s*[-*] /.test(l))) return '<ul>' + lines.map(l => `<li>${inline(esc(l.replace(/^\s*[-*] /, '')))}</li>`).join('') + '</ul>';
      if (lines.every(l => /^\s*\d+\. /.test(l))) return '<ol>' + lines.map(l => `<li>${inline(esc(l.replace(/^\s*\d+\. /, '')))}</li>`).join('') + '</ol>';
      return `<p>${inline(esc(par)).replace(/\n/g, '<br>')}</p>`;
    }).join('')).join('');
}
function math(el) {
  if (!el || !window.renderMathInElement) return;
  try { renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] }); } catch (e) {}
}
function colorize(root) {
  if (!window.monaco) return;
  for (const pre of $$('pre[data-code]', root)) {
    if (pre.dataset.done) continue;
    pre.dataset.done = '1';
    monaco.editor.colorize(pre.textContent, 'python', { tabSize: 4 }).then(h => { pre.innerHTML = h; }).catch(() => {});
  }
}
function scaleFor(w, h, maxW = 720, maxH = 340) { return Math.max(1, Math.min(8, Math.floor(Math.min(maxW / w, maxH / h)))); }
function rgbaCanvas(rgba, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').putImageData(new ImageData(rgba instanceof Uint8ClampedArray ? rgba : new Uint8ClampedArray(rgba), w, h), 0, 0);
  return c;
}
function figure(el, w, h, title, maxW) {
  const f = document.createElement('div'); f.className = 'fig';
  const s = scaleFor(w, h, maxW);
  el.style.width = (w * s) + 'px';
  f.appendChild(el);
  if (title) { const c = document.createElement('div'); c.className = 'cap'; c.textContent = title; f.appendChild(c); }
  el.addEventListener('click', () => lightbox(el, w, h, title));
  return f;
}
function lightbox(el, w, h, title) {
  const box = document.createElement('div'); box.className = 'lightbox';
  const clone = el.tagName === 'CANVAS' ? rgbaCanvas(el.getContext('2d').getImageData(0, 0, w, h).data, w, h) : el.cloneNode();
  const s = Math.max(1, Math.floor(Math.min(innerWidth * 0.9 / w, innerHeight * 0.8 / h)));
  clone.style.width = (w * s) + 'px';
  const wrap = document.createElement('div'); wrap.appendChild(clone);
  if (title) { const c = document.createElement('div'); c.className = 'cap'; c.textContent = title; wrap.appendChild(c); }
  box.appendChild(wrap); box.addEventListener('click', () => box.remove());
  document.body.appendChild(box);
}
const ICON = {
  chev: '<svg class="i chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4l4 4-4 4"/></svg>',
  x: '<svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>'
};
function fileIcon(p) {
  const f = FILES.get(p);
  if (f.kind === 'guide') return '<span class="ficon md">MD</span>';
  if (f.kind === 'readonly') return '<span class="ficon lock" title="read-only">🔒</span>';
  return '<span class="ficon py">py</span>';
}

/* ---------------------------------------------------------------- layout: panels and splitters */
function applyLayout() {
  const r = document.documentElement.style;
  if (S.sizes.side) r.setProperty('--w-side', S.sizes.side + 'px');
  if (S.sizes.guide) r.setProperty('--w-guide', S.sizes.guide + 'px');
  if (S.sizes.panel) r.setProperty('--h-panel', S.sizes.panel + 'px');
  lab.classList.toggle('noside', !!S.hide.side);
  lab.classList.toggle('noguide', !!S.hide.guide);
  lab.classList.toggle('nopanel', !!S.hide.panel);
  $('#a-files').classList.toggle('on', !S.hide.side);
  $('#a-guide').classList.toggle('on', !S.hide.guide);
  $('#a-panel').classList.toggle('on', !S.hide.panel);
}
for (const sp of $$('.split')) {
  sp.addEventListener('pointerdown', e => {
    e.preventDefault(); sp.setPointerCapture(e.pointerId); sp.classList.add('drag');
    const which = sp.dataset.split, start = { x: e.clientX, y: e.clientY };
    const cs = getComputedStyle(document.documentElement);
    const v0 = parseFloat(cs.getPropertyValue(which === 'side' ? '--w-side' : which === 'guide' ? '--w-guide' : '--h-panel'));
    const move = ev => {
      if (which === 'side') S.sizes.side = Math.max(150, Math.min(520, v0 + ev.clientX - start.x));
      else if (which === 'guide') S.sizes.guide = Math.max(240, Math.min(innerWidth * 0.6, v0 - (ev.clientX - start.x)));
      else S.sizes.panel = Math.max(80, Math.min(innerHeight - 160, v0 - (ev.clientY - start.y)));
      applyLayout();
    };
    const up = () => { sp.classList.remove('drag'); sp.removeEventListener('pointermove', move); sp.removeEventListener('pointerup', up); save(); };
    sp.addEventListener('pointermove', move); sp.addEventListener('pointerup', up);
  });
}
$('#a-files').onclick = () => { if (innerWidth <= 820) { lab.classList.toggle('showside'); return; } S.hide.side = !S.hide.side; applyLayout(); save(); };
$('#a-guide').onclick = () => { S.hide.guide = !S.hide.guide; applyLayout(); save(); };
$('#a-panel').onclick = () => { S.hide.panel = !S.hide.panel; applyLayout(); save(); };
$('#b-max').onclick = () => { S.hide.panel = false; const cur = S.sizes.panel || 260; S.sizes.panel = cur < innerHeight * 0.5 ? Math.round(innerHeight * 0.62) : 260; applyLayout(); save(); };
for (const k of $$('.tbtn kbd')) k.textContent = k.textContent.replace('⌘', MAC ? '⌘' : 'Ctrl+');

/* ---------------------------------------------------------------- explorer */
function modDone(m) { return m.exercises.filter(ex => S.done[ex.id]).length; }
function drawExplorer() {
  const row = (p, depth) => {
    const f = FILES.get(p);
    const done = f.kind === 'exercise' && S.done[f.ex.id];
    const label = f.kind === 'guide' ? 'README.md' : f.name;
    const title = f.kind === 'exercise' ? `${f.ex.title}` : f.kind === 'guide' ? `Concepts and worked examples: ${f.mod.title}` : f.kind === 'playground' ? 'Free play: not checked' : f.kind === 'readonly' ? 'The Lab helpers (read-only)' : 'Your own scratch file';
    return `<div class="row file${p === active ? ' sel' : ''}" data-path="${esc(p)}" title="${esc(title)}" style="padding-left:${10 + depth * 14}px">${fileIcon(p)}<span class="nm">${esc(label)}</span>${done ? '<span class="ok" title="All checks pass">✓</span>' : ''}</div>`;
  };
  let h = `<div class="ex-head"><span>Explorer</span><span title="Exercises with every check passing">${Object.keys(S.done).filter(k => EXBY[k]).length} / ${Object.keys(EXBY).length} ✓</span></div><div class="tree">`;
  for (const m of L.modules) {
    const open = S.openDirs[m.id] !== false;
    h += `<div class="row folder${open ? ' open' : ''}" data-dir="${m.id}" title="${esc(m.title)}: ${esc(m.short)}" style="padding-left:6px">${ICON.chev}<span class="nm">${esc(m.dir)}</span><span class="meta">${modDone(m)}/${m.exercises.length}</span></div>`;
    h += `<div class="kids"${open ? '' : ' hidden'}>${row(`${m.dir}/README.md`, 1)}${m.exercises.map(ex => row(`${m.dir}/${ex.file}`, 1)).join('')}${row(`${m.dir}/playground.py`, 1)}</div>`;
  }
  h += row('scratch.py', 0) + row('lab.py', 0) + '</div>';
  $('#explorer').innerHTML = h;
}
$('#explorer').addEventListener('click', e => {
  const d = e.target.closest('[data-dir]');
  if (d) { S.openDirs[d.dataset.dir] = S.openDirs[d.dataset.dir] === false; drawExplorer(); save(); return; }
  const f = e.target.closest('[data-path]');
  if (f) { openFile(f.dataset.path); if (innerWidth <= 820) lab.classList.remove('showside'); }
});

/* ---------------------------------------------------------------- tabs and editor */
let editor = null, active = '';
const models = new Map(), views = new Map();
function modelFor(p) {
  if (!window.monaco || !isPy(p)) return null;
  let m = models.get(p);
  if (!m) {
    m = monaco.editor.createModel(textOf(p), 'python', monaco.Uri.parse('file:///work/' + p));
    m.onDidChangeContent(() => {
      if (FILES.get(p).kind === 'readonly') return;
      const v = m.getValue();
      if (v === FILES.get(p).starter) delete S.files[p]; else S.files[p] = v;
      save();
    });
    models.set(p, m);
  }
  return m;
}
function drawTabs() {
  $('#tabs').innerHTML = S.open.map(p => {
    const f = FILES.get(p);
    const label = f.kind === 'guide' ? `<i>Preview</i> ${esc(f.mod.dir.split('_')[0].toUpperCase())} README.md` : esc(f.name);
    return `<div class="tab${p === active ? ' on' : ''}" role="tab" data-path="${esc(p)}" title="${esc(p)}">${fileIcon(p)}<span>${label}</span><button class="x" data-close="${esc(p)}" aria-label="Close ${esc(f.name)}">${ICON.x}</button></div>`;
  }).join('');
  const t = $('#tabs .tab.on'); if (t) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
$('#tabs').addEventListener('click', e => {
  const c = e.target.closest('[data-close]');
  if (c) { closeTab(c.dataset.close); e.stopPropagation(); return; }
  const t = e.target.closest('[data-path]'); if (t) openFile(t.dataset.path);
});
$('#tabs').addEventListener('auxclick', e => { const t = e.target.closest('[data-path]'); if (t && e.button === 1) closeTab(t.dataset.path); });
function closeTab(p) {
  const i = S.open.indexOf(p); if (i < 0) return;
  S.open.splice(i, 1);
  if (active === p) { const next = S.open[i] || S.open[i - 1]; if (next) openFile(next); else { active = ''; S.active = ''; showEmpty(); } }
  drawTabs(); save();
}
function showEmpty() {
  $('#editor').hidden = true; const pv = $('#preview'); pv.hidden = false;
  pv.innerHTML = `<div class="doc"><h1>Nothing open</h1><p class="muted">Pick a file in the Explorer on the left. Each module's README.md has the concepts and worked examples; the numbered files are the exercises.</p></div>`;
  drawGuide(); drawExplorer(); crumb();
}
function openFile(p, opts = {}) {
  if (!FILES.has(p)) return;
  if (editor && active && isPy(active)) views.set(active, editor.saveViewState());
  active = p; S.active = p;
  if (!S.open.includes(p)) S.open.push(p);
  const f = FILES.get(p);
  if (f.kind === 'guide') {
    $('#editor').hidden = true;
    const pv = $('#preview'); pv.hidden = false;
    pv.innerHTML = guideDoc(f.mod); math(pv); colorize(pv); fillPics(pv);
    if (opts.anchor) { const t = document.getElementById(opts.anchor); if (t) t.scrollIntoView(); } else pv.scrollTop = 0;
  } else {
    $('#preview').hidden = true; $('#editor').hidden = false;
    if (editor) {
      editor.setModel(modelFor(p));
      editor.updateOptions({ readOnly: f.kind === 'readonly' });
      const v = views.get(p); if (v) editor.restoreViewState(v);
      if (!opts.keepFocus) editor.focus();
    }
  }
  drawTabs(); drawExplorer(); drawGuide(); crumb(); save();
  const h = '#' + p; if (location.hash !== h) history.replaceState(null, '', h);
}
function crumb() {
  const f = FILES.get(active);
  if (!f) { $('#crumb').textContent = ''; return; }
  const parts = active.split('/');
  $('#crumb').innerHTML = parts.map((x, i) => i === parts.length - 1 ? `<b>${esc(x)}</b>` : esc(x)).join(' › ') +
    (f.kind === 'exercise' ? ` <span class="muted">· ${esc(f.ex.title)}</span>` : '');
  const canRun = f.kind !== 'guide';
  $('#b-run').disabled = !canRun; $('#b-test').disabled = f.kind !== 'exercise';
  $('#b-test').title = f.kind === 'exercise' ? 'Check the functions in this exercise (Ctrl/Cmd+Shift+Enter)' : 'Only exercise files have checks';
}

/* ---------------------------------------------------------------- worked examples and guide documents */
function workHTML(out) {
  return out.split('\n').map((line, i) => {
    const e = esc(line);
    if (i === 0 && /^(np\.einsum|rearrange|reduce|repeat)\(/.test(line)) return `<span class="call">${e}</span>`;
    return e.replace(/^(Step \d+\.|Result[^:]*:)/, '<b class="step">$1</b>');
  }).join('\n');
}
function exampleCard(mod, c, e, j) {
  const pics = e.imgs.length ? `<div class="pics">${e.imgs.map((im, k) => `<span data-img="${mod.id}|${c.id}|${j}|${k}"></span>`).join('')}</div>` : '';
  return `<div class="ex" id="ex-${mod.id}-${c.id}-${j}">
    <div class="ex-h"><div class="ttl"><span>Example ${j + 1}</span>${esc(e.t)}</div>
      <button data-act="example" data-ref="${mod.id}|${c.id}|${j}" title="Run this example; its variables stay in the console">▶ Run in console</button>
      <button data-act="toscratch" data-ref="${mod.id}|${c.id}|${j}" title="Add this code to the end of scratch.py">Copy to scratch</button></div>
    <pre class="code" data-code="1">${esc(e.code)}</pre>
    <pre class="work">${workHTML(e.out)}</pre>${pics}
    <div class="note"><b>Why it matters:</b> ${inline(esc(e.note))}</div></div>`;
}
function conceptBlock(mod, c, open) {
  return `<div class="concept"><div class="md">${md(c.explain)}</div>${c.examples.map((e, j) => exampleCard(mod, c, e, j)).join('')}</div>`;
}
function guideDoc(m) {
  return `<div class="doc">
    <div class="kick">Module ${m.id.slice(1)} of ${L.modules.length} · ${esc(m.short)}</div>
    <h1>${esc(m.title)}</h1>
    <div class="md">${md(m.intro)}</div>
    <p class="muted small">Every worked example below is real output: the step-by-step working was printed by the helper functions <code>explain_einsum</code>, <code>explain_rearrange</code>, <code>explain_reduce</code> and <code>explain_repeat</code>, which you can call yourself in any file or in the console. Each example starts with these imports: <code>numpy as np</code>, <code>einops</code>, <code>rearrange</code>, <code>reduce</code>, <code>repeat</code>, and the Lab helpers.</p>
    <h3>Concepts</h3>
    <ol class="toc">${m.concepts.map(c => `<li><a data-jump="c-${m.id}-${c.id}">${esc(c.title)}</a> <span class="muted small">(${c.examples.length} examples)</span></li>`).join('')}</ol>
    <h3>Exercises</h3>
    <ul class="exlist">${m.exercises.map(ex => `<li>${S.done[ex.id] ? '<span class="ok">✓</span>' : '<span class="no">○</span>'}<button data-open="${esc(m.dir + '/' + ex.file)}">${esc(ex.file)}: ${esc(ex.title)}</button></li>`).join('')}</ul>
    ${m.concepts.map((c, i) => `<h2 id="c-${m.id}-${c.id}">${i + 1}. ${esc(c.title)}</h2>${conceptBlock(m, c)}`).join('')}
    <div class="navx"><span></span><button data-open="${esc(m.dir + '/' + m.exercises[0].file)}">Start the exercises: ${esc(m.exercises[0].title)} →</button></div>
  </div>`;
}
function fillPics(root) {
  for (const sp of $$('span[data-img]', root)) {
    const [mid, cid, j, k] = sp.dataset.img.split('|');
    const c = MODS[mid].concepts.find(x => x.id === cid), im = c.examples[+j].imgs[+k];
    const img = new Image(); img.src = 'data:image/png;base64,' + im.png; img.alt = im.title;
    sp.replaceWith(figure(img, im.w, im.h, im.title, 640));
  }
}

function exerciseGuide(f) {
  const m = f.mod, ex = f.ex, n = m.exercises.length;
  const prev = m.exercises[f.k - 2], next = m.exercises[f.k];
  return `<div class="gpad">
    <div class="kick">Exercise ${f.k} of ${n} · ${esc(m.title)}</div>
    <h2>${esc(ex.title)}${S.done[ex.id] ? '<span class="badge">All checks pass</span>' : ''}</h2>
    <div class="md">${md(ex.task)}</div>
    <div class="gbtns">
      <button class="gb" data-act="run">▶ Run</button><button class="gb" data-act="test">✓ Test</button>
      ${ex.hint ? '<button class="gb" data-act="hint">Hint</button>' : ''}
      <button class="gb" data-act="solution">Show solution</button><button class="gb" data-act="reset">Reset file</button>
    </div>
    <div id="g-extra"></div>
    <h3>Worked examples for this exercise</h3>
    <p class="muted small">Each one is worked out step by step. Open one, read the working, then press ▶ Run in console and change the numbers.</p>
    ${ex.see.map((s, i) => {
      const mm = MODS[s.mod], c = mm.concepts.find(x => x.id === s.id);
      return `<details class="cpt"${i === 0 && !S.done[ex.id] ? ' open' : ''}><summary>${esc(c.title)} <small>${c.examples.length} examples${s.mod !== m.id ? ' · from ' + esc(mm.title) : ''}</small></summary><div class="body">${conceptBlock(mm, c)}</div></details>`;
    }).join('')}
    <div class="navx">${prev ? `<button data-open="${esc(m.dir + '/' + prev.file)}">← ${esc(prev.title)}</button>` : `<button data-open="${esc(m.dir + '/README.md')}">← Concepts</button>`}
      ${next ? `<button data-open="${esc(m.dir + '/' + next.file)}">${esc(next.title)} →</button>` : nextModuleLink(m)}</div>
  </div>`;
}
function nextModuleLink(m) {
  const i = L.modules.indexOf(m), nm = L.modules[i + 1];
  return nm ? `<button data-open="${esc(nm.dir + '/README.md')}">Next module: ${esc(nm.title)} →</button>` : '<span class="muted">Last exercise of the Lab</span>';
}
const HELPERS = `<h3>Helpers you can call anywhere</h3>
  <div class="md"><ul>
  <li><code>show(x, ..., title=None, cols=8)</code>: draw arrays as pictures. (h, w) is greyscale (blue/red if it has negative values), (h, w, 3) is colour, (b, h, w, c) is a batch.</li>
  <li><code>describe(x)</code>: print the shape, dtype and range.</li>
  <li><code>letters("ARBOX5")</code>: a batch of letter pictures, shape (n, 64, 64, 3).</li>
  <li><code>rand(2, 3)</code>: random numbers, the same every run (<code>seed=</code> to change).</li>
  <li><code>explain_einsum("ij,jk->ik", A, B)</code>: print the step-by-step working of any einsum. Word patterns work too.</li>
  <li><code>explain_rearrange(x, "b h w -> h (b w)")</code>, <code>explain_reduce(x, pattern, "mean")</code>, <code>explain_repeat(x, pattern, k=2)</code>: the same for einops.</li>
  <li>matplotlib works: <code>plt.plot(...)</code> then <code>plt.show()</code> draws the figure in the output.</li></ul></div>`;
function otherGuide(f) {
  const keys = `<h3>Keys</h3><div class="helpkeys">
    <kbd>${MAC ? '⌘' : 'Ctrl'}+Enter</kbd><span>Run the file</span>
    <kbd>${MAC ? '⌘' : 'Ctrl'}+Shift+Enter</kbd><span>Test (exercise files)</span>
    <kbd>Ctrl+Space</kbd><span>Completions (Python must be idle)</span>
    <kbd>${MAC ? '⌘' : 'Ctrl'}+/</kbd><span>Comment or uncomment lines</span>
    <kbd>${MAC ? '⌘' : 'Ctrl'}+B</kbd><span>Hide or show the explorer</span>
    <kbd>${MAC ? '⌘' : 'Ctrl'}+J</kbd><span>Hide or show the output panel</span>
    <kbd>F1</kbd><span>All editor commands</span>
    <kbd>Enter</kbd><span>In the console: run the line</span></div>`;
  const pk = `<h3>What is installed</h3><p class="small">Python ${esc(versions.python || '3.12')} (Pyodide), numpy ${esc(versions.numpy || '')}, einops ${esc(versions.einops || '')}, matplotlib 3.5.2 and Pillow 10.2 (they load the first time you import them), and jedi for completions. Everything is served from this site and saved for offline use.</p>
    <p class="small muted">PyTorch cannot run in a web browser, so the Lab uses numpy. einsum and einops patterns are the same in both: <code>torch.einsum</code> takes the same letters, and einops works on torch tensors unchanged.</p>`;
  if (f && f.kind === 'playground') {
    const m = f.mod;
    return `<div class="gpad"><div class="kick">${esc(m.title)} · playground</div><h2>Free play</h2>
      <p>Nothing in this file is checked. Change anything and press Run. The examples below come from this module's README; each one runs in the console.</p>
      <div class="gbtns"><button class="gb" data-open="${esc(m.dir + '/README.md')}">Open the concepts</button><button class="gb" data-act="reset">Reset file</button></div>
      ${HELPERS}${keys}</div>`;
  }
  if (f && f.kind === 'guide') {
    const m = f.mod;
    return `<div class="gpad"><div class="kick">Module ${m.id.slice(1)} · ${esc(m.short)}</div><h2>${esc(m.title)}</h2>
      <p>${modDone(m)} of ${m.exercises.length} exercises done.</p>
      <ul class="exlist">${m.exercises.map(ex => `<li>${S.done[ex.id] ? '<span class="ok">✓</span>' : '<span class="no">○</span>'}<button data-open="${esc(m.dir + '/' + ex.file)}">${esc(ex.title)}</button></li>`).join('')}</ul>
      <h3>Concepts</h3><ul class="exlist">${m.concepts.map((c, i) => `<li><span class="no">${i + 1}</span><button data-jump="c-${m.id}-${c.id}">${esc(c.title)}</button></li>`).join('')}</ul>
      ${keys}</div>`;
  }
  if (f && f.kind === 'readonly') return `<div class="gpad"><div class="kick">Read-only</div><h2>lab.py</h2><p>The helper functions every Lab file can import. Reading how <code>show</code> or <code>explain_einsum</code> works is a good einsum exercise in itself.</p>${HELPERS}</div>`;
  return `<div class="gpad"><div class="kick">scratch.py</div><h2>Your own space</h2><p>Nothing here is checked. Use it to try things from the modules, or to explore anything else in numpy. "Copy to scratch" on any worked example adds its code to the end of this file.</p>
    <div class="gbtns"><button class="gb" data-act="reset">Reset file</button></div>${HELPERS}${pk}${keys}</div>`;
}
function drawGuide() {
  const f = FILES.get(active), g = $('#guide');
  g.innerHTML = f && f.kind === 'exercise' ? exerciseGuide(f) : otherGuide(f);
  math(g); colorize(g); fillPics(g);
}
let solArm = 0, resetArm = 0;
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openFile(o.dataset.open); return; }
  const j = e.target.closest('[data-jump]');
  if (j) {
    const f = FILES.get(active), id = j.dataset.jump, mid = id.split('-')[1];
    if (!(f && f.kind === 'guide' && f.mod.id === mid)) openFile(`${MODS[mid].dir}/README.md`, { anchor: id });
    else { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
    return;
  }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, f = FILES.get(active);
  if (act === 'run') runActive('run');
  else if (act === 'test') runActive('test');
  else if (act === 'hint') { $('#g-extra').innerHTML = `<div class="hint md">${md(f.ex.hint)}</div>`; math($('#g-extra')); }
  else if (act === 'solution') {
    if (Date.now() - solArm > 4000) { solArm = Date.now(); a.textContent = 'Click again to show it'; a.classList.add('warn'); return; }
    solArm = 0;
    const body = solutionBody(f);
    $('#g-extra').innerHTML = `<div class="sol"><div class="small muted" style="margin-bottom:6px">One solution. Your file is unchanged; type it in rather than pasting, it sticks better.</div><pre class="code" data-code="1">${esc(body)}</pre></div>`;
    colorize($('#g-extra')); a.textContent = 'Show solution'; a.classList.remove('warn');
  } else if (act === 'reset') {
    if (Date.now() - resetArm > 4000) { resetArm = Date.now(); a.textContent = 'Click again to reset'; a.classList.add('warn'); return; }
    resetArm = 0; delete S.files[active]; const m = models.get(active); if (m) m.setValue(f.starter); save();
    a.textContent = 'Reset file'; a.classList.remove('warn'); toast('Reset to the starter code.');
  } else if (act === 'example' || act === 'toscratch') {
    const [mid, cid, jj] = a.dataset.ref.split('|');
    const c = MODS[mid].concepts.find(x => x.id === cid), ex = c.examples[+jj];
    if (act === 'example') runExample(ex);
    else {
      const p = 'scratch.py', add = `\n\n# Worked example: ${ex.t}\n${ex.code}\n`;
      const t = textOf(p).replace(/\s*$/, '') + add;
      S.files[p] = t; const m = models.get(p); if (m) m.setValue(t); save();
      openFile(p); if (editor) { const lc = editor.getModel().getLineCount(); editor.revealLine(lc); editor.setPosition({ lineNumber: lc, column: 1 }); }
      toast('Added to the end of scratch.py.');
    }
  }
});
function solutionBody(f) {
  // Show only the functions: the part of the solution file between the imports and the try-it block.
  const s = f.ex.solution, a = s.indexOf('\n\n\n'), b = s.indexOf('\n\n\nif __name__');
  return a >= 0 && b > a ? s.slice(a + 3, b) : s;
}

/* ---------------------------------------------------------------- output panel */
const out = $('#out');
let blk = null;
function newBlock(head) {
  blk = document.createElement('div'); blk.className = 'blk';
  if (head) { const h = document.createElement('div'); h.className = 'hd'; h.innerHTML = head; blk.appendChild(h); }
  out.appendChild(blk);
  while (out.childElementCount > 60) out.firstElementChild.remove();
  showPanel('out');
}
function addText(stream, text) {
  if (!blk) newBlock('');
  const cls = stream === 'err' ? 'e' : stream === 'echo' ? 'echo' : stream === 'note' ? 'note' : 't';
  let last = blk.lastElementChild;
  if (!last || !last.classList.contains(cls) || cls === 'note') { last = document.createElement('div'); last.className = cls; blk.appendChild(last); }
  last.textContent += text;
  if (last.textContent.length > 200000) last.textContent = '…(earlier output cut)…\n' + last.textContent.slice(-150000);
  stick();
}
function addFig(el, w, h, title) { if (!blk) newBlock(''); blk.appendChild(figure(el, w, h, title)); stick(); }
function stick() { out.scrollTop = out.scrollHeight; }
function linkify(block) {
  for (const e of $$('.e', block)) {
    e.innerHTML = esc(e.textContent).replace(/File &quot;([^&]+?)&quot;, line (\d+)/g, (all, p, n) =>
      FILES.has(p) ? `File "<a class="ln" data-go="${esc(p)}|${n}">${esc(p)}</a>", line ${n}` : all.replace(/&quot;/g, '"'));
  }
}
out.addEventListener('click', e => {
  const a = e.target.closest('[data-go]'); if (!a) return;
  const [p, n] = a.dataset.go.split('|'); openFile(p);
  if (editor) { editor.revealLineInCenter(+n); editor.setPosition({ lineNumber: +n, column: 1 }); editor.focus(); }
});
$('#b-clear').onclick = () => { out.innerHTML = ''; blk = null; };
function showPanel(which) {
  if (S.hide.panel) { S.hide.panel = false; applyLayout(); }
  for (const t of $$('.ptab')) t.classList.toggle('on', t.dataset.p === which);
  $('#out').hidden = which !== 'out'; $('#checks').hidden = which !== 'checks';
}
for (const t of $$('.ptab')) t.onclick = () => showPanel(t.dataset.p);

/* ---------------------------------------------------------------- Python */
let worker = null, pyState = 'off', versions = {}, packages = [], seq = 0, current = null;
const waiting = new Map();
function setStatus(state, text) {
  pyState = state;
  const st = $('#status');
  st.classList.toggle('busy', state === 'busy' || state === 'loading');
  st.classList.toggle('fail', state === 'failed');
  $('#st-py').innerHTML = `<span class="dot"></span>${esc(text)}`;
  $('#b-stop').disabled = !(state === 'busy' || state === 'loading');
}
function drawPackages() {
  const nice = { numpy: 'numpy', matplotlib: 'matplotlib', pillow: 'Pillow', jedi: 'jedi' };
  const extra = packages.filter(p => nice[p] && p !== 'numpy').map(p => nice[p]);
  $('#st-pk').textContent = versions.python ? `Python ${versions.python} · numpy ${versions.numpy} · einops ${versions.einops}${extra.length ? ' · ' + extra.join(' · ') : ''}` : '';
}
function startPython() {
  if (worker) worker.terminate();
  waiting.forEach(r => r(null)); waiting.clear(); for (const k in inflight) inflight[k] = false;
  worker = new Worker('py/lab-worker.js');
  setStatus('loading', 'Starting Python…');
  worker.onmessage = onPy;
  worker.onerror = e => { setStatus('failed', 'Python could not start'); addText('err', `Python could not start: ${e.message || 'the worker failed to load'}.\n`); };
  worker.postMessage({ type: 'boot', files: allFiles(), prelude: L.prelude });
}
function allFiles() {
  const o = {};
  for (const [p, f] of FILES) if (isPy(p) && f.kind !== 'readonly') o[p] = textOf(p);
  return o;
}
function onPy(e) {
  const m = e.data;
  if (m.type === 'status') setStatus(m.state, m.text);
  else if (m.type === 'ready') {
    versions = m.versions; packages = m.packages; drawPackages();
    setStatus('ready', 'Python ready'); if (FILES.get(active) && FILES.get(active).kind !== 'exercise') drawGuide();
    setTimeout(warmJedi, 2500);
  } else if (m.type === 'failed') { setStatus('failed', 'Python failed to start'); addText('err', m.text + '\n'); }
  else if (m.type === 'packages') { packages = m.loaded; drawPackages(); }
  else if (m.type === 'text') addText(m.stream, m.text);
  else if (m.type === 'image') addFig(rgbaCanvas(m.rgba, m.w, m.h), m.w, m.h, m.title);
  else if (m.type === 'png') {
    const url = URL.createObjectURL(new Blob([m.png], { type: 'image/png' }));
    const img = new Image();
    img.onload = () => { const w = img.naturalWidth, h = img.naturalHeight; const f = figure(img, w, h, m.title, 640); img.style.width = Math.min(w, 640) + 'px'; if (!blk) newBlock(''); blk.appendChild(f); stick(); };
    img.src = url;
  } else if (m.type === 'done') finish(m);
  else if (m.type === 'answer') { const r = waiting.get(m.id); if (r) { waiting.delete(m.id); r(m.res); } }
}
function send(msg) {
  if (!worker) startPython();
  msg.id = ++seq; worker.postMessage(msg); return msg.id;
}
function clearMarkers() { if (window.monaco) for (const m of models.values()) monaco.editor.setModelMarkers(m, 'lab', []); }
function runActive(kind) {
  const f = FILES.get(active);
  if (!f) return;
  if (f.kind === 'guide') { toast('This is a guide page: open a .py file to run it.'); return; }
  if (f.kind === 'readonly') { toast('lab.py is read-only. Run scratch.py or an exercise instead.'); return; }
  if (kind === 'test' && f.kind !== 'exercise') { toast('Only exercise files have checks. Run works on every file.'); return; }
  if (current) { toast('Python is still busy. Press Stop to interrupt it.'); return; }
  clearMarkers();
  current = { kind, path: active, t0: performance.now(), ex: f.ex };
  newBlock(`<b>${kind === 'run' ? '▶ Run' : '✓ Test'}</b> ${esc(active)}${pyState === 'loading' ? ' (waiting for Python to start)' : ''}`);
  if (kind === 'test') { $('#checks').innerHTML = '<p class="muted" style="font-family:var(--sans)">Checking…</p>'; }
  send({ type: kind, path: active, files: allFiles(), tests: f.ex ? f.ex.tests : '' });
  setStatus('busy', kind === 'run' ? 'Running…' : 'Checking…');
}
function runExample(ex) {
  if (current) { toast('Python is still busy. Press Stop to interrupt it.'); return; }
  current = { kind: 'example', t0: performance.now() };
  newBlock(`<b>▶ Example</b> ${esc(ex.t)}`);
  addText('echo', ex.code.split('\n').map((l, i) => (i ? '... ' : '>>> ') + l).join('\n') + '\n');
  send({ type: 'example', src: ex.code });
  setStatus('busy', 'Running…');
}
function runConsole(src) {
  if (current) { toast('Python is still busy. Press Stop to interrupt it.'); return false; }
  current = { kind: 'console', t0: performance.now() };
  if (!blk || !blk.dataset.console) { newBlock('<b>Console</b>'); blk.dataset.console = '1'; }
  addText('echo', src.split('\n').map((l, i) => (i ? '... ' : '>>> ') + l).join('\n') + '\n');
  send({ type: 'console', src });
  setStatus('busy', 'Running…');
  return true;
}
function finish(m) {
  const c = current; current = null;
  const secs = c ? ((performance.now() - c.t0) / 1000).toFixed(2) : '';
  setStatus('ready', 'Python ready');
  if (blk) linkify(blk);
  if (m.names) consoleNames = m.names;
  const res = m.res || {};
  if (m.kind === 'run' || m.kind === 'console' || m.kind === 'example') {
    if (res.where && window.monaco) markError(res.where);
    const errText = blk ? $$('.e', blk).map(x => x.textContent).join('') : '';
    if (/NotImplementedError/.test(errText) && m.kind === 'run') addText('note', 'A function still raises NotImplementedError: write its body, then Run again. Test shows which functions are not written yet.\n');
    if (m.kind === 'run') { const h = $('.hd', blk); if (h) h.innerHTML += ` <span>· ${res.ok ? 'finished' : 'stopped with an error'} in ${secs} s</span>`; }
    if (m.kind === 'run') { blk.dataset.console = '1'; }
    return;
  }
  if (m.kind === 'test') {
    if (res.where && window.monaco) markError(res.where);
    drawChecks(c, res, secs);
  }
}
function markError(w) {
  const m = models.get(w.file); if (!m) return;
  monaco.editor.setModelMarkers(m, 'lab', [{ startLineNumber: w.line, endLineNumber: w.line, startColumn: 1, endColumn: m.getLineMaxColumn(Math.min(w.line, m.getLineCount())), message: w.msg, severity: monaco.MarkerSeverity.Error }]);
  if (w.file === active && editor) editor.revealLineInCenterIfOutsideViewport(w.line);
}
function drawChecks(c, res, secs) {
  const rs = res.results || [];
  const pass = rs.filter(r => r.ok).length, all = rs.length;
  const ex = c && c.ex;
  const n = $('#chk-n'); n.hidden = false;
  if (!res.ok && !all) {
    $('#checks').innerHTML = `<div class="chk-sum bad">The file stopped with an error before the checks could run. The Output tab has the details.</div>`;
    n.textContent = '!'; n.className = 'n bad'; showPanel('out'); addText('note', 'The checks did not run: fix the error above first.\n');
    return;
  }
  const ok = all > 0 && pass === all;
  if (ex) { if (ok) S.done[ex.id] = true; save(); }
  const f = ex && EXBY[ex.id], next = f && f.mod.exercises[f.k];
  $('#checks').innerHTML = `<div class="chk-sum ${ok ? 'ok' : 'bad'}">${ok ? `All ${all} checks pass.` : `${pass} of ${all} checks pass.`} <span class="muted small" style="font-weight:500">${esc(c ? c.path : '')} · ${secs} s</span>
      ${ok && next ? `<button class="gb" data-open="${esc(f.mod.dir + '/' + next.file)}">Next: ${esc(next.title)} →</button>` : ''}${ok && f && !next ? nextModuleLink(f.mod).replace('<button', '<button class="gb"') : ''}</div>
    <ul class="chk">${rs.map(r => `<li class="${r.ok ? 'ok' : r.todo ? 'todo' : 'bad'}">${esc(r.name)}${r.msg ? `<div class="msg">${esc(r.msg)}</div>` : ''}</li>`).join('')}</ul>`;
  n.textContent = ok ? '✓' : String(all - pass); n.className = 'n ' + (ok ? 'good' : 'bad');
  addText('note', ok ? `All ${all} checks pass.\n` : `${pass} of ${all} checks pass: the Checks tab says which and why.\n`);
  showPanel('checks');
  drawExplorer(); if (FILES.get(active) === f) drawGuide();
}
$('#b-run').onclick = () => runActive('run');
$('#b-test').onclick = () => runActive('test');
$('#b-stop').onclick = () => {
  if (pyState !== 'busy' && pyState !== 'loading') return;
  current = null; startPython();
  addText('note', 'Stopped. Python is restarting, so variables from earlier runs are gone.\n');
};

/* ---------------------------------------------------------------- console */
const cin = $('#cin'), hist = []; let hi = 0, consoleNames = [];
function grow() { cin.style.height = 'auto'; cin.style.height = Math.min(160, cin.scrollHeight) + 'px'; }
cin.addEventListener('input', grow);
cin.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    const src = cin.value.replace(/\s+$/, '');
    if (!src) return;
    if (runConsole(src)) { hist.push(src); hi = hist.length; cin.value = ''; grow(); }
  } else if (e.key === 'ArrowUp' && cin.selectionStart === 0 && hist.length) {
    e.preventDefault(); hi = Math.max(0, hi - 1); cin.value = hist[hi]; grow();
  } else if (e.key === 'ArrowDown' && cin.selectionEnd === cin.value.length && hist.length) {
    e.preventDefault(); hi = Math.min(hist.length, hi + 1); cin.value = hist[hi] || ''; grow();
  }
});

/* ---------------------------------------------------------------- keys */
document.addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key === 'Enter') { e.preventDefault(); runActive(e.shiftKey ? 'test' : 'run'); }
  else if (mod && (e.key === 's' || e.key === 'S')) { e.preventDefault(); toast('Saved: every change is kept in this browser automatically.'); }
  else if (mod && !e.shiftKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); $('#a-files').click(); }
  else if (mod && !e.shiftKey && (e.key === 'j' || e.key === 'J')) { e.preventDefault(); $('#a-panel').click(); }
});

/* ---------------------------------------------------------------- Monaco */
const inflight = {};
function ask(type, model, pos, ms) {
  // One question of each kind at a time, and none while code is running.
  if (pyState !== 'ready' || current || inflight[type]) return Promise.resolve(null);
  inflight[type] = true;
  return new Promise(res => {
    const id = send({ type, src: model.getValue(), line: pos.lineNumber, col: pos.column - 1, path: pathOf(model) });
    const done = v => { inflight[type] = false; res(v); };
    waiting.set(id, done);
    setTimeout(() => { if (waiting.has(id)) { waiting.delete(id); done(null); } }, ms);
  });
}
const pathOf = model => model.uri.path.replace(/^\/work\//, '');
function warmJedi() {
  if (pyState !== 'ready' || current || !window.monaco) return;
  const m = monaco.editor.createModel('import numpy as np\nnp.ein', 'python');
  ask('complete', m, { lineNumber: 2, column: 7 }, 30000).then(() => m.dispose());
}
function setupMonaco() {
  // Absolute: Monaco starts its helper worker from a blob: URL, where a relative path would resolve against the site root.
  require.config({ paths: { vs: new URL('vendor/monaco/vs', location.href).href } });
  require(['vs/editor/editor.main'], () => {
    monaco.editor.defineTheme('arbox5', { base: 'vs-dark', inherit: true, rules: [{ token: 'comment', foreground: '7d8896', fontStyle: 'italic' }], colors: {
      'editor.background': '#141921', 'editor.lineHighlightBackground': '#1a2029', 'editorLineNumber.foreground': '#4b5563', 'editorLineNumber.activeForeground': '#c9d1d9',
      'editorGutter.background': '#141921', 'minimap.background': '#141921', 'editorWidget.background': '#161b22', 'editorSuggestWidget.background': '#161b22', 'editorHoverWidget.background': '#161b22' } });
    $('#editor').innerHTML = '';
    editor = monaco.editor.create($('#editor'), {
      theme: 'arbox5', automaticLayout: true, fontFamily: "'JetBrains Mono', ui-monospace, Menlo, monospace", fontSize: 14, lineHeight: 21,
      minimap: { enabled: true, scale: 1, renderCharacters: false }, scrollBeyondLastLine: false, tabSize: 4, insertSpaces: true,
      bracketPairColorization: { enabled: true }, guides: { indentation: true, bracketPairs: false }, renderWhitespace: 'selection',
      smoothScrolling: true, padding: { top: 8 }, fixedOverflowWidgets: true, quickSuggestions: { other: true, comments: false, strings: false },
      suggest: { showWords: false }, wordBasedSuggestions: 'off', stickyScroll: { enabled: false }
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runActive('run'));
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => runActive('test'));
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => toast('Saved: every change is kept in this browser automatically.'));
    editor.onDidChangeCursorPosition(e => { $('#st-pos').textContent = `Ln ${e.position.lineNumber}, Col ${e.position.column}`; });
    const K = monaco.languages.CompletionItemKind;
    const KIND = { module: K.Module, class: K.Class, instance: K.Variable, function: K.Function, param: K.Variable, path: K.File, keyword: K.Keyword, property: K.Property, statement: K.Variable };
    monaco.languages.registerCompletionItemProvider('python', {
      triggerCharacters: ['.'],
      provideCompletionItems: async (model, position) => {
        const res = await ask('complete', model, position, 2500);
        if (!res) return { suggestions: [] };
        const w = model.getWordUntilPosition(position);
        const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: w.startColumn, endColumn: w.endColumn };
        return { suggestions: res.map((c, i) => ({ label: c.label, kind: KIND[c.kind] || K.Text, insertText: c.insert, range, sortText: (c.label.startsWith('_') ? 'b' : 'a') + String(i).padStart(4, '0') })) };
      }
    });
    monaco.languages.registerSignatureHelpProvider('python', {
      signatureHelpTriggerCharacters: ['(', ','],
      provideSignatureHelp: async (model, position) => {
        const res = await ask('signature', model, position, 2500);
        if (!res || !res.length) return null;
        return { value: { signatures: res.map(s => ({ label: s.label, documentation: { value: s.doc.slice(0, 900) }, parameters: s.params.map(p => ({ label: p })) })), activeSignature: 0, activeParameter: Math.max(0, res[0].index || 0) }, dispose() {} };
      }
    });
    monaco.languages.registerHoverProvider('python', {
      provideHover: async (model, position) => {
        if (!model.getWordAtPosition(position)) return null;
        const res = await ask('hover', model, position, 2500);
        if (!res) return null;
        return { contents: [{ value: '```python\n' + res.title + '\n```' }, { value: res.doc.split('\n').slice(0, 28).join('\n').replace(/([*_`#])/g, '\\$1') }] };
      }
    });
    // Re-open whatever was active, now with the editor.
    for (const p of S.open) if (isPy(p)) modelFor(p);
    if (active) openFile(active, { keepFocus: true });
    colorize(document);
  }, err => { $('#editor').innerHTML = `<div class="loading-ed">The editor could not load: ${esc(err && err.message || err)}</div>`; });
}

/* ---------------------------------------------------------------- start */
function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) return '';
  if (FILES.has(h)) return h;
  if (MODS[h]) return `${MODS[h].dir}/README.md`;
  const ex = EXBY[h]; if (ex) return ex.path;
  return '';
}
window.addEventListener('hashchange', () => { const p = fromHash(); if (p && p !== active) openFile(p); });
S.open = S.open.filter(p => FILES.has(p));
const first = fromHash() || (FILES.has(S.active) ? S.active : '') || `${L.modules[0].dir}/README.md`;
if (!S.open.length) S.open = [`${L.modules[0].dir}/README.md`, `${L.modules[0].dir}/${L.modules[0].exercises[0].file}`];
applyLayout();
openFile(first, { keepFocus: true });
newBlock('<b>Welcome</b>');
addText('note', `Output from Run appears here, pictures included. The console below runs one line at a time in the variables of your last run. ${MAC ? '⌘' : 'Ctrl'}+Enter runs the open file.\n`);
startPython();
setupMonaco();
