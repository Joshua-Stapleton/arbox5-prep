# Third-party files in the offline copy

Each was downloaded on 2026-12-11 from the npm registry with `npm pack`, which checks the registry's integrity hash.

| Folder | Package | Licence |
|---|---|---|
| `vendor/katex/` | katex 0.16.9 (`dist/katex.min.*`, `dist/contrib/auto-render.min.js`, the `.woff2` fonts) | MIT, `vendor/katex/LICENSE.txt` |
| `vendor/codemirror/` | codemirror 5.65.16 (`lib/codemirror.*`, `mode/python/python.js`) | MIT, `vendor/codemirror/LICENSE.txt` |
| `vendor/fonts/` | @fontsource-variable/figtree 5.3.1 and @fontsource/jetbrains-mono 5.3.1, latin and latin-ext only | SIL OFL 1.1, the two `-OFL.txt` files |
| `py/pyodide/` (built from `py/runtime/`) | pyodide 0.26.4 (`pyodide.js`, `pyodide.asm.js`, `pyodide.asm.wasm`, `python_stdlib.zip`) | Apache-2.0 per the package's package.json |
| `py/pyodide/` | numpy-1.26.4-cp312-cp312-pyodide_2024_0_wasm32.whl, from Pyodide's 0.26.4 CDN; SHA-256 matches Pyodide's lock file | BSD-3-Clause, inside the wheel |
| `py/pyodide/` | For the Lab, from Pyodide's 0.26.4 CDN, each wheel's SHA-256 matching Pyodide's lock file: matplotlib 3.5.2 (PSF-based matplotlib licence), Pillow 10.2.0 (HPND), fonttools 4.51.0 (MIT), kiwisolver 1.4.5 (BSD-3-Clause), cycler 0.12.1 (BSD-3-Clause), pyparsing 3.1.2 (MIT), python-dateutil 2.9.0.post0 (Apache-2.0 or BSD-3-Clause), pytz 2024.1 (MIT), six 1.16.0 (MIT), packaging 23.2 (Apache-2.0 or BSD-2-Clause), matplotlib-pyodide 0.2.2 (MPL-2.0), jedi 0.19.1 (MIT), parso 0.8.4 (MIT) | Each licence is inside its wheel |
| `vendor/monaco/` | monaco-editor 0.52.2 (the `min/vs` build: `loader.js`, `editor/editor.main.*`, `base/worker/workerMain.js`, `basic-languages/python/python.js`, the codicon font) | MIT, `vendor/monaco/LICENSE.txt`; notices for code it includes in `vendor/monaco/ThirdPartyNotices.txt` |
| `py/einops/` | einops 0.8.2 | MIT, `py/einops/LICENSE.txt` |
