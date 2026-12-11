// The Lab's Python: Pyodide in a Web Worker, with numpy, einops, matplotlib and Pillow, all served
// from this site (so it works offline). One message at a time, in order.
const PYURL = new URL('pyodide/', self.location.href).href;
const EINOPS = ['__init__.py', 'einops.py', '_backends.py', 'parsing.py', 'packing.py'];
const WORK = '/home/pyodide/work';
importScripts(PYURL + 'pyodide.js');

let py = null;
const post = (m, transfer) => self.postMessage(m, transfer || []);

// Output is sent in small batches so a print loop cannot flood the page.
const dec = { out: new TextDecoder(), err: new TextDecoder() };
const pending = { out: '', err: '' };
let lastSend = 0;
function sendText(force) {
  if (!force && Date.now() - lastSend < 40 && pending.out.length + pending.err.length < 8000) return;
  lastSend = Date.now();
  for (const k of ['out', 'err']) if (pending[k]) { post({ type: 'text', stream: k, text: pending[k] }); pending[k] = ''; }
}
const writer = k => ({ write: buf => { pending[k] += dec[k].decode(buf, { stream: true }); sendText(false); return buf.length; } });

// Called from Python (lab.show and the matplotlib hook).
self._labImage = (bytes, h, w, title) => {
  sendText(true);
  const rgba = new Uint8ClampedArray(bytes.length); rgba.set(bytes);
  post({ type: 'image', rgba, h, w, title: String(title || '') }, [rgba.buffer]);
};
self._labPng = (bytes, title) => {
  sendText(true);
  const png = new Uint8Array(bytes.length); png.set(bytes);
  post({ type: 'png', png, title: String(title || '') }, [png.buffer]);
};

const BOOT = String.raw`
import sys, os, io, json, traceback, linecache, importlib
os.environ["MPLBACKEND"] = "Agg"
WORK = "/home/pyodide/work"
for p in ("/home/pyodide/labhelpers", "/home/pyodide", WORK):
    if p not in sys.path:
        sys.path.insert(0, p)
import numpy as np
import lab

PRELUDE = PRELUDE_TEXT
_NS = {"__name__": "__main__"}
exec(PRELUDE, _NS)


def _rel(path):
    return path[len(WORK) + 1:] if path.startswith(WORK + "/") else path


def _mpl_ready():
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    if not getattr(plt, "_lab_hooked", False):
        plt.show = lambda *a, **k: _flush_figures()
        plt._lab_hooked = True


def _flush_figures():
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return
    from js import _labPng
    from pyodide.ffi import to_js
    for num in plt.get_fignums():
        fig = plt.figure(num)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=110, bbox_inches="tight", facecolor="white")
        title = fig._suptitle.get_text() if getattr(fig, "_suptitle", None) else ""
        _labPng(to_js(buf.getvalue()), title or f"figure {num}")
        plt.close(fig)


def _forget_user_modules():
    for name, m in list(sys.modules.items()):
        f = getattr(m, "__file__", None) or ""
        if f.startswith(WORK + "/"):
            del sys.modules[name]
    importlib.invalidate_caches()
    linecache.clearcache()


def _report(e):
    """Print a traceback that leaves out the Lab's own frames; return where it happened in user code."""
    tb = traceback.TracebackException.from_exception(e)
    tb.__cause__ = tb.__context__ = None
    tb.__suppress_context__ = True
    frames = [f for f in tb.stack if f.filename.startswith(WORK + "/") or f.filename.startswith("<")
              and f.filename not in ("<exec>", "<frozen runpy>")]
    tb.stack = traceback.StackSummary.from_list(frames)
    text = "".join(tb.format())
    text = text.replace(WORK + "/", "")
    sys.stderr.write(text)
    where = None
    if isinstance(e, SyntaxError) and e.filename and e.filename.startswith(WORK + "/"):
        where = {"file": _rel(e.filename), "line": e.lineno or 1, "msg": f"{type(e).__name__}: {e.msg}"}
    else:
        user = [f for f in frames if f.filename.startswith(WORK + "/")]
        if user:
            where = {"file": _rel(user[-1].filename), "line": user[-1].lineno, "msg": f"{type(e).__name__}: {e}"}
    return where


def _done():
    try:
        sys.stdout.flush(); sys.stderr.flush()
    except Exception:
        pass
    _flush_figures()


def _exec_file(path, name):
    global _NS
    _forget_user_modules()
    d = os.path.dirname(path)
    if d not in sys.path:
        sys.path.insert(0, d)
    ns = {"__name__": name, "__file__": path, "__builtins__": __builtins__}
    _NS = ns
    try:
        with open(path) as f:
            src = f.read()
        exec(compile(src, path, "exec"), ns)
        return {"ok": True}
    except SystemExit:
        return {"ok": True}
    except BaseException as e:
        return {"ok": False, "where": _report(e)}


def _run(path):
    try:
        return json.dumps(_exec_file(path, "__main__"))
    finally:
        _done()


def _test(path, tests_src):
    try:
        lab._TESTS.clear()
        r = _exec_file(path, "exercise")
        if not r["ok"]:
            return json.dumps({"ok": False, "where": r.get("where"), "results": []})
        ns = _NS
        ns.update(test=lab.test, same=lab.same, uses=lab.uses, rand=lab.rand)
        try:
            exec(compile(tests_src, "<checks>", "exec"), ns)
        except BaseException as e:
            _report(e)
            return json.dumps({"ok": False, "results": []})
        return json.dumps({"ok": True, "results": lab._run_tests()})
    finally:
        _done()


def _console(src):
    global _NS
    ns = _NS
    try:
        try:
            code = compile(src, "<console>", "eval")
        except SyntaxError:
            code = None
        if code is not None:
            value = eval(code, ns)
            if value is not None:
                ns["_"] = value
                print(repr(value))
        else:
            exec(compile(src, "<console>", "exec"), ns)
        return json.dumps({"ok": True})
    except BaseException as e:
        _report(e)
        return json.dumps({"ok": False})
    finally:
        _done()


def _example(src):
    global _NS
    _NS = {"__name__": "__main__"}
    exec(PRELUDE, _NS)
    return _console(src)


def _names():
    return json.dumps(sorted(k for k in _NS if not k.startswith("_") and k not in ("In", "Out")))


def _complete(src, line, col, path):
    import jedi
    script = jedi.Interpreter(src, [_NS], path=path)
    out = []
    for c in script.complete(line, col)[:150]:
        out.append({"label": c.name, "kind": c.type, "insert": c.name})
    return json.dumps(out)


def _signature(src, line, col, path):
    import jedi
    script = jedi.Interpreter(src, [_NS], path=path)
    sigs = script.get_signatures(line, col)
    out = []
    for s in sigs[:3]:
        doc = s.docstring(raw=True) or ""
        out.append({"label": s.to_string(), "params": [p.to_string() for p in s.params],
                    "index": s.index, "doc": doc[:1500]})
    return json.dumps(out)


def _hover(src, line, col, path):
    import jedi
    script = jedi.Interpreter(src, [_NS], path=path)
    for n in script.help(line, col)[:1] or script.infer(line, col)[:1]:
        sig = ""
        try:
            sigs = n.get_signatures()
            sig = sigs[0].to_string() if sigs else ""
        except Exception:
            pass
        doc = n.docstring(raw=True) or ""
        if not doc and not sig:
            continue
        return json.dumps({"title": sig or n.full_name or n.name, "doc": doc[:2500], "type": n.type})
    return json.dumps(None)


def _versions():
    import einops
    v = {"python": sys.version.split()[0], "numpy": np.__version__, "einops": einops.__version__}
    return json.dumps(v)
`;

let jediReady = null;
async function boot(files, prelude) {
  post({ type: 'status', state: 'loading', text: 'Starting Python…' });
  py = await loadPyodide({ indexURL: PYURL });
  py.setStdout(writer('out'));
  py.setStderr(writer('err'));
  post({ type: 'status', state: 'loading', text: 'Loading numpy…' });
  await py.loadPackage(['numpy'], { messageCallback: () => {} });
  const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`); return r.text(); };
  py.FS.mkdirTree('/home/pyodide/einops');
  const ein = await Promise.all(EINOPS.map(f => get('einops/' + f)));
  EINOPS.forEach((f, i) => py.FS.writeFile(`/home/pyodide/einops/${f}`, ein[i]));
  py.FS.mkdirTree('/home/pyodide/labhelpers');
  py.FS.writeFile('/home/pyodide/labhelpers/lab.py', await get('lab/lab.py'));
  py.FS.mkdirTree(WORK);
  writeFiles(files);
  py.globals.set('PRELUDE_TEXT', prelude || '');
  await py.runPythonAsync(BOOT);
  return JSON.parse(py.runPython('_versions()'));
}

function writeFiles(files) {
  for (const [p, text] of Object.entries(files || {})) {
    const full = `${WORK}/${p}`;
    py.FS.mkdirTree(full.slice(0, full.lastIndexOf('/')));
    py.FS.writeFile(full, text);
  }
}

let mplHooked = false;
async function loadFor(texts) {
  // Load the packages the code imports that are not loaded yet (matplotlib, Pillow, ...).
  const before = Object.keys(py.loadedPackages).length;
  for (const t of texts) await py.loadPackagesFromImports(t, { messageCallback: m => { if (/^Loading /.test(m)) post({ type: 'status', state: 'busy', text: m }); } });
  if (Object.keys(py.loadedPackages).length !== before) post({ type: 'packages', loaded: Object.keys(py.loadedPackages) });
  if (py.loadedPackages.matplotlib && !mplHooked) { post({ type: 'status', state: 'busy', text: 'Starting matplotlib…' }); py.runPython('_mpl_ready()'); mplHooked = true; }
}
// The file being run, plus any of the user's files it imports by name.
function textsFor(files, path) {
  const main = files[path] || '';
  const out = [main];
  const imported = new Set([...main.matchAll(/^\s*(?:from|import)\s+([A-Za-z_][\w]*)/gm)].map(x => x[1]));
  for (const [p, t] of Object.entries(files)) {
    const base = p.split('/').pop().replace(/\.py$/, '');
    if (p !== path && imported.has(base)) out.push(t);
  }
  return out;
}

async function handle(m) {
  try {
    if (m.type === 'boot') {
      const v = await boot(m.files, m.prelude);
      post({ type: 'ready', versions: v, packages: Object.keys(py.loadedPackages) });
      return;
    }
    if (m.type === 'run' || m.type === 'test') {
      writeFiles(m.files);
      await loadFor(textsFor(m.files, m.path));
      post({ type: 'status', state: 'busy', text: m.type === 'run' ? 'Running…' : 'Checking…' });
      const full = `${WORK}/${m.path}`;
      const res = m.type === 'run'
        ? JSON.parse(py.globals.get('_run')(full))
        : JSON.parse(py.globals.get('_test')(full, m.tests));
      sendText(true);
      post({ type: 'done', id: m.id, kind: m.type, res, names: JSON.parse(py.runPython('_names()')) });
      return;
    }
    if (m.type === 'console' || m.type === 'example') {
      await loadFor([m.src]);
      post({ type: 'status', state: 'busy', text: 'Running…' });
      const res = JSON.parse(py.globals.get(m.type === 'console' ? '_console' : '_example')(m.src));
      sendText(true);
      post({ type: 'done', id: m.id, kind: m.type, res, names: JSON.parse(py.runPython('_names()')) });
      return;
    }
    if (m.type === 'complete' || m.type === 'signature' || m.type === 'hover') {
      if (!jediReady) jediReady = py.loadPackage(['jedi'], { messageCallback: () => {} });
      await jediReady;
      const fn = { complete: '_complete', signature: '_signature', hover: '_hover' }[m.type];
      let res = null;
      try { res = JSON.parse(py.globals.get(fn)(m.src, m.line, m.col, `${WORK}/${m.path}`)); } catch (e) { res = null; }
      post({ type: 'answer', id: m.id, res });
      return;
    }
  } catch (e) {
    sendText(true);
    const msg = String(e && e.message || e);
    if (m.type === 'boot') post({ type: 'failed', text: msg });
    else {
      post({ type: 'text', stream: 'err', text: msg.split('\n').slice(-6).join('\n') + '\n' });
      post({ type: 'done', id: m.id, kind: m.type, res: { ok: false } });
    }
  }
}

let queue = Promise.resolve();
self.onmessage = e => { queue = queue.then(() => handle(e.data)); };
