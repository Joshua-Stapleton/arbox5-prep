/* Runs the drills' Python (Pyodide, NumPy and the course's copy of einops) in a background
   worker, so a slow test or an endless loop never freezes the page.
   Messages in:  {type:'boot', files}  and  {type:'run', id, code, tests}
   files is null, or {wasm, stdlib, numpy}: Blobs the person gave the page once. When the
   viewer forbids downloads from the CDN, these stand in for Pyodide's three binary files.
   Messages out: {type:'status', text}  {type:'ready'}  {type:'blocked', uri, rule}
                 {type:'error', text}  {type:'result', id, lines, err, ok} */
const PYURL = new URL('pyodide/', self.location.href).href;
const EINOPS = ['__init__.py', 'einops.py', '_backends.py', 'parsing.py', 'packing.py'];
const NUMPY = 'numpy-1.26.4-cp312-cp312-pyodide_2024_0_wasm32.whl';
const LOCAL = { 'pyodide.asm.wasm': ['wasm', 'application/wasm'], 'python_stdlib.zip': ['stdlib', 'application/zip'], [NUMPY]: ['numpy', 'application/zip'] };
const post = m => self.postMessage(m);

// Answer Pyodide's requests for the three binary files from the Blobs we were given, so
// those requests never reach the network. Every other request goes out as normal.
function useLocalFiles(files) {
  const real = self.fetch.bind(self);
  self.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : (input && input.url) || String(input);
    const hit = LOCAL[url.split('?')[0].split('/').pop()];
    if (hit && files[hit[0]]) return Promise.resolve(new Response(files[hit[0]], { status: 200, headers: { 'Content-Type': hit[1] } }));
    return real(input, init);
  };
}
let pyP = null, py = null;

self.addEventListener('securitypolicyviolation', e => {
  const uri = e.blockedURI || '';
  if (/pyodide|einops|^wasm-eval$/.test(uri)) post({ type: 'blocked', uri, rule: e.effectiveDirective || e.violatedDirective });
});

async function boot(files) {
  if (files) useLocalFiles(files);
  post({ type: 'status', text: files ? 'Loading Python from the files saved in this browser…' : 'Loading Python: downloading the runtime (about 25 MB, first visit only)…' });
  importScripts(PYURL + 'pyodide.js');
  post({ type: 'status', text: 'Loading Python: starting the interpreter…' });
  // The package list is the course's own copy (numpy only), so it never needs the CDN.
  const p = await self.loadPyodide({ indexURL: PYURL, lockFileURL: new URL('pyodide-lock.json', self.location.href).href });
  post({ type: 'status', text: 'Loading Python: adding NumPy…' });
  await p.loadPackage('numpy', { messageCallback: () => {} });
  post({ type: 'status', text: 'Loading Python: adding einops…' });
  try {
    const texts = await Promise.all(EINOPS.map(f => fetch('einops/' + f).then(r => {
      if (!r.ok) throw new Error(`py/einops/${f}: HTTP ${r.status}`);
      return r.text();
    })));
    const dir = '/home/pyodide/vendor/einops';
    p.FS.mkdirTree(dir);
    EINOPS.forEach((f, i) => p.FS.writeFile(`${dir}/${f}`, texts[i]));
    p.runPython("import sys\nif '/home/pyodide/vendor' not in sys.path: sys.path.insert(0, '/home/pyodide/vendor')\nimport einops");
  } catch (e) {
    post({ type: 'status', text: 'einops did not load: ' + ((e && e.message) || e) });
  }
  return p;
}

self.onmessage = async ({ data: m }) => {
  if (m.type === 'boot') {
    try { py = await (pyP || (pyP = boot(m.files || null))); post({ type: 'ready' }); }
    catch (e) { pyP = null; post({ type: 'error', text: String((e && e.message) || e) }); }
    return;
  }
  if (m.type === 'run') {
    const lines = [];
    let err = '', ok = false, ns = null;
    try {
      py.setStdout({ batched: s => lines.push(s) });
      py.setStderr({ batched: s => lines.push(s) });
      ns = py.globals.get('dict')();
      await py.runPythonAsync(m.code, { globals: ns });
      await py.runPythonAsync(m.tests, { globals: ns });
      ok = ns.get('_all_passed') === true;
    } catch (e) {
      err = String((e && e.message) || e);
    } finally {
      try { if (ns) ns.destroy(); } catch (e) {}
    }
    post({ type: 'result', id: m.id, lines, err, ok });
  }
};
