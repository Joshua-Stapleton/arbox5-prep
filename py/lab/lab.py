"""Helpers for the ARBOx5 Lab.

    show(x, ...)        draw arrays as pictures (in the Lab; elsewhere it prints a summary)
    describe(x)         print shape, dtype and value range
    letters("ARBOX5")   a batch of letter pictures, shape (n, 64, 64, 3), values in [0, 1]
    rand(*shape)        random normal numbers, the same every run (seed 0 unless you pass one)

The checking tools at the bottom (test, same, uses) are what the Test button runs.
"""
import inspect
import re
import sys
import traceback

import numpy as np

__all__ = ["show", "describe", "letters", "rand", "explain_einsum", "explain_rearrange", "explain_reduce", "explain_repeat"]

# ---------------------------------------------------------------- pictures

def rand(*shape, seed=0):
    """Random normal numbers of the given shape. The same every run unless you change seed."""
    return np.random.default_rng(seed).standard_normal(shape)


# 5 x 7 pixel glyphs: '#' is ink.
_GLYPHS = {
    "A": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "B": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    "C": [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    "D": ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    "E": ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    "F": ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    "G": [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
    "H": ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    "I": [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "J": ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
    "K": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    "L": ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    "M": ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    "N": ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
    "O": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "P": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    "Q": [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    "R": ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    "S": [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    "T": ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    "U": ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    "V": ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
    "W": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
    "X": ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    "Y": ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    "Z": ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
    "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
    "3": ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
    "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
    "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    "6": ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
    "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    "9": [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
    " ": ["....."] * 7,
}
_INK = [(10, 92, 255), (230, 38, 31), (255, 180, 0), (0, 160, 90), (130, 80, 220), (0, 170, 190)]


def letters(word="ARBOX5", size=64):
    """One picture per character, shape (len(word), size, size, 3), float32 in [0, 1].

    Each letter has its own colour on a background that fades from light (left) to darker
    (right), so flips and transposes are easy to see.
    """
    word = str(word).upper()
    bad = [ch for ch in word if ch not in _GLYPHS]
    if bad:
        raise ValueError(f"letters() knows A-Z, 0-9 and space, not {bad}")
    if size < 16:
        raise ValueError("size must be at least 16")
    out = np.empty((len(word), size, size, 3), dtype=np.float32)
    x = np.arange(size, dtype=np.float32) / (size - 1)
    background = (0.96 - 0.32 * x)[None, :, None] * np.ones((size, 1, 3), dtype=np.float32)
    cell = size // 9
    top, left = (size - 7 * cell) // 2, (size - 5 * cell) // 2
    for i, ch in enumerate(word):
        img = background.copy()
        ink = np.array(_INK[i % len(_INK)], dtype=np.float32) / 255
        for r, row in enumerate(_GLYPHS[ch]):
            for c, px in enumerate(row):
                if px == "#":
                    img[top + r * cell: top + (r + 1) * cell, left + c * cell: left + (c + 1) * cell] = ink
        out[i] = img
    return out


def describe(x, name=None):
    """Print the shape, dtype and range of an array (handy before show)."""
    a = np.asarray(x)
    label = f"{name}: " if name else ""
    if a.size and np.issubdtype(a.dtype, np.number):
        print(f"{label}shape {a.shape}, dtype {a.dtype}, min {a.min():.4g}, max {a.max():.4g}, mean {a.mean():.4g}")
    else:
        print(f"{label}shape {a.shape}, dtype {a.dtype}")


def _as_rgba(a):
    """One image (H, W) or (H, W, C) -> uint8 (H, W, 4), and a note about scaling."""
    a = np.asarray(a)
    if a.dtype == bool:
        a = a.astype(np.float32)
    a = a.astype(np.float64)
    note = ""
    if a.ndim == 2:
        lo, hi = float(np.nanmin(a)), float(np.nanmax(a))
        if lo < 0:  # signed values: blue for negative, white for 0, red for positive
            m = max(abs(lo), abs(hi)) or 1.0
            t = np.clip(a / m, -1, 1)
            r = np.where(t > 0, 1.0, 1 + t)
            g = 1 - np.abs(t)
            b = np.where(t < 0, 1.0, 1 - t)
            rgb = np.stack([r, g, b], -1)
            note = f"blue = negative, red = positive (largest size {m:.3g})"
        else:
            if hi > 1:
                a = a / hi if hi else a
                note = f"values scaled from [0, {hi:.3g}]"
            rgb = np.repeat(a[..., None], 3, -1)
    else:
        c = a.shape[-1]
        if c == 1:
            return _as_rgba(a[..., 0])
        lo, hi = float(np.nanmin(a)), float(np.nanmax(a))
        if lo < 0 or hi > 1:
            a = (a - lo) / ((hi - lo) or 1.0)
            note = f"values scaled from [{lo:.3g}, {hi:.3g}]"
        rgb = a[..., :3]
        if c == 4:
            alpha = a[..., 3:4]
            rgb = rgb * alpha + (1 - alpha) * 0.5
    rgb = np.nan_to_num(np.clip(rgb, 0, 1))
    rgba = np.concatenate([rgb, np.ones(rgb.shape[:2] + (1,))], -1)
    return (rgba * 255 + 0.5).astype(np.uint8), note


def _grid(imgs, cols, pad=2):
    n, h, w = len(imgs), imgs[0].shape[0], imgs[0].shape[1]
    cols = max(1, min(cols, n))
    rows = -(-n // cols)
    out = np.full((rows * h + (rows - 1) * pad, cols * w + (cols - 1) * pad, 4), (128, 128, 128, 0), np.uint8)
    for i, im in enumerate(imgs):
        r, c = divmod(i, cols)
        out[r * (h + pad): r * (h + pad) + h, c * (w + pad): c * (w + pad) + w] = im
    return out


def _to_picture(x, cols):
    a = np.asarray(x)
    if a.ndim == 1:
        a = a[None, :]
    if a.ndim == 2:
        return _as_rgba(a)
    if a.ndim == 3:
        if a.shape[-1] in (1, 3, 4):
            return _as_rgba(a)
        imgs = [_as_rgba(m) for m in a]  # a batch of 2-D maps
        return _grid([i for i, _ in imgs], cols), imgs[0][1]
    if a.ndim == 4:
        note = ""
        if a.shape[-1] not in (1, 3, 4) and a.shape[1] in (1, 3, 4):
            a = np.moveaxis(a, 1, -1)
            note = "channels-first input shown as (b, h, w, c). "
        if a.shape[-1] not in (1, 3, 4):
            raise ValueError(f"show() cannot draw shape {np.asarray(x).shape}: the last axis should be 1, 3 or 4 colour channels")
        imgs = [_as_rgba(m) for m in a]
        return _grid([i for i, _ in imgs], cols), note + imgs[0][1]
    raise ValueError(f"show() draws 1-D to 4-D arrays, not shape {a.shape}")


def _send(rgba, title):
    try:
        from js import _labImage  # the Lab's bridge to the page
        from pyodide.ffi import to_js
    except ImportError:
        print(f"[picture {rgba.shape[1]}x{rgba.shape[0]}{': ' + title if title else ''}]")
        return
    _labImage(to_js(rgba.tobytes()), int(rgba.shape[0]), int(rgba.shape[1]), title)


def show(*arrays, title=None, cols=8):
    """Draw arrays as pictures.

    (h, w)             greyscale, or blue/white/red if it has negative values
    (h, w, 3)          colour (RGB), values in [0, 1] or 0-255
    (b, h, w, c)       a batch, drawn side by side (cols per row)
    (b, h, w)          a batch of greyscale maps
    Several arrays: show(a, b, c) draws each one. title= labels them.
    """
    if not arrays:
        raise TypeError("show() needs at least one array")
    for k, x in enumerate(arrays):
        shape = tuple(np.shape(x))
        pic, note = _to_picture(x, cols)
        label = title if title is not None else ""
        if len(arrays) > 1 and title is not None:
            label = f"{title} ({k + 1})"
        info = f"shape {shape}" + (f"; {note}" if note else "")
        _send(pic, f"{label} · {info}" if label else info)


# ---------------------------------------------------------------- step-by-step working

_LOWER = "abcdefghijklmnopqrstuvwxyz"


def _num(v):
    v = np.asarray(v)
    if v.dtype == bool:
        return str(bool(v))
    if np.issubdtype(v.dtype, np.integer):
        return str(int(v))
    if np.issubdtype(v.dtype, np.complexfloating):
        return str(complex(v))
    f = float(v)
    if np.isfinite(f) and f == round(f) and abs(f) < 1e12:
        return str(int(round(f)))
    return f"{f:.4g}"


def _block(a, indent="    "):
    with np.printoptions(precision=4, suppress=True, linewidth=96, threshold=150, edgeitems=3):
        s = np.array2string(np.asarray(a))
    return "\n".join(indent + line for line in s.splitlines())


def _ix(name, idx):
    idx = tuple(int(i) for i in idx)
    return f"{name}[{','.join(map(str, idx))}]" if idx else name


def _short_sum(items, keep=3):
    if len(items) <= 6:
        return " + ".join(items)
    return " + ".join(items[:keep]) + " + ... + " + items[-1]


def _words_to_letters(spec):
    lhs, arrow, rhs = spec.partition("->")
    parts = [p.split() for p in lhs.split(",")]
    out = rhs.split()
    words = []
    for w in [w for p in parts for w in p] + out:
        if w not in words:
            words.append(w)
    used, mapping = set(), {}
    for w in words:
        pick = next((ch for ch in w.lower() if ch in _LOWER and ch not in used), None)
        if pick is None:
            pick = next(ch for ch in _LOWER if ch not in used)
        mapping[w] = pick
        used.add(pick)
    letters_ = ",".join("".join(mapping[w] for w in p) for p in parts)
    if arrow:
        letters_ += "->" + "".join(mapping[w] for w in out)
    return letters_, mapping


def explain_einsum(spec, *arrays, names=None, entries=4):
    """Print np.einsum(spec, *arrays), worked out step by step. Returns nothing.

        explain_einsum("ij,jk->ik", A, B)
        explain_einsum("i,ij,j->", x, M, y, names="x M y")

    Words separated by spaces also work, as in einops.einsum: "batch d, d out -> batch out".
    entries= sets how many output entries are written out in full.
    """
    if not isinstance(spec, str):
        raise TypeError('the letters come first: explain_einsum("ij->ji", A)')
    arrays = [np.asarray(a) for a in arrays]
    if not arrays:
        raise TypeError("explain_einsum needs at least one array after the letters")
    if names is None:
        names = [chr(ord("A") + k) for k in range(len(arrays))]
    elif isinstance(names, str):
        names = names.replace(",", " ").split()
    if len(names) != len(arrays):
        raise ValueError(f"{len(names)} names for {len(arrays)} arrays")
    if "..." in spec:
        raise ValueError('explain_einsum does not handle "..."; write out every letter')
    shown = spec
    lines = [f'np.einsum("{shown}", {", ".join(names)})', ""]
    lhs0, _, rhs0 = spec.partition("->")
    if any(len(p.split()) > 1 for p in lhs0.split(",") + [rhs0]):
        spec, mapping = _words_to_letters(spec)
        lines += ["Step 0. Swap each word for one letter. Nothing else changes.",
                  "    " + ", ".join(f"{w} -> {c}" for w, c in mapping.items()),
                  f'    so the pattern is "{spec}"', ""]
    spec = spec.replace(" ", "")
    lhs, arrow, out = spec.partition("->")
    subs = lhs.split(",")
    if len(subs) != len(arrays):
        raise ValueError(f'"{shown}" describes {len(subs)} input(s) before the arrow, but {len(arrays)} array(s) were given')
    for s in subs + [out]:
        for c in s:
            if not c.isalpha() or not c.isascii():
                raise ValueError(f"einsum axes are single letters a-z or A-Z, not {c!r}")
    implicit = not arrow
    if implicit:
        allc = "".join(subs)
        out = "".join(sorted(c for c in set(allc) if allc.count(c) == 1))
    if len(set(out)) != len(out):
        raise ValueError("a letter appears twice after the arrow: each output axis needs its own letter")
    order = []
    for s in subs:
        for c in s:
            if c not in order:
                order.append(c)
    for c in out:
        if c not in order:
            raise ValueError(f"{c} is after the arrow but in no input, so its length is unknown")

    lines.append("Step 1. Give every axis a letter, in order.")
    sizes, where = {}, {}
    for nm, s, a in zip(names, subs, arrays):
        if len(s) != a.ndim:
            raise ValueError(f'{nm} has {a.ndim} axes (shape {a.shape}), but "{s}" names {len(s)}')
        parts = ", ".join(f"{c} = {n}" for c, n in zip(s, a.shape))
        lines.append(f'    {nm} is "{s}", shape {a.shape}' + (f": {parts}" if parts else " (a single number)"))
        if a.size <= 36:
            lines.append(_block(a, "        "))
        for c, n in zip(s, a.shape):
            if c in sizes and sizes[c] != n:
                raise ValueError(f"{c} has length {sizes[c]} in one place and {n} in another: axes that share a letter must have the same length")
            sizes[c] = n
            where.setdefault(c, [])
            if nm not in where[c]:
                where[c].append(nm)
        for c in set(s):
            if s.count(c) > 1:
                lines.append(f"    {c} appears twice in {nm}: only the entries whose two {c} positions are equal get read (the diagonal).")
    for c in order:
        if len(where[c]) > 1:
            lines.append(f"    {c} is in {' and '.join(where[c])}, so those axes line up (both length {sizes[c]}).")
    lines.append("")

    kept = list(out)
    summed = [c for c in order if c not in kept]
    out_shape = tuple(sizes[c] for c in kept)
    lines.append("Step 2. Sort the letters.")
    if implicit:
        lines.append(f'    There is no arrow, so numpy keeps every letter that appears once, in alphabetical order: "{out}".')
    if kept:
        lines.append(f"    kept (after the arrow):        {', '.join(kept)}  ->  the output has shape {out_shape}")
    else:
        lines.append("    kept: nothing is after the arrow, so the output is a single number")
    if summed:
        lines.append(f"    summed (not after the arrow):  {', '.join(summed)}")
    else:
        lines.append("    summed: none, so nothing is added up: each output entry is a single product")
    lines.append("")

    result = np.einsum(lhs + "->" + out, *arrays)
    factor = lambda nm, s: _ix(nm, []) if not s else f"{nm}[{','.join(s)}]"
    rule_rhs = " * ".join(factor(nm, s) for nm, s in zip(names, subs))
    rule = f"{factor('out', kept)} = " + (f"sum over {', '.join(summed)} of " if summed else "") + rule_rhs
    lines.append("Step 3. Work out the output entries. Fix the kept letters, then " + ("multiply and add up over the summed letters." if summed else "multiply."))
    lines.append(f"    The rule: {rule}")
    total = int(np.prod(out_shape)) if out_shape else 1
    n_show = total if total <= entries + 2 else entries
    sum_sizes = [sizes[c] for c in summed]
    for flat in range(n_show):
        oidx = np.unravel_index(flat, out_shape) if out_shape else ()
        assign = dict(zip(kept, (int(i) for i in oidx)))
        syms, nums, acc = [], [], 0
        for sidx in (np.ndindex(*sum_sizes) if summed else [()]):
            assign.update(zip(summed, (int(i) for i in sidx)))
            fs, vs = [], []
            for nm, s, a in zip(names, subs, arrays):
                idx = tuple(assign[c] for c in s)
                fs.append(_ix(nm, idx))
                vs.append(a[idx] if idx else a[()])
            syms.append("*".join(fs))
            nums.append("*".join(_num(v) for v in vs))
            p = vs[0]
            for v in vs[1:]:
                p = p * v
            acc = acc + p
        val = result[tuple(oidx)] if out_shape else result
        if not np.isclose(acc, val):
            raise RuntimeError("explain_einsum disagrees with np.einsum: please report this")
        head = _ix("out", oidx)
        pad = " " * (len(head) + 5)
        count = f"   ({len(syms)} terms)" if len(syms) > 6 else ""
        if len(syms) == 1 and syms[0] == nums[0]:
            lines.append(f"    {head} = {syms[0]}")
        elif len(syms) == 1 and "*" not in syms[0]:
            lines.append(f"    {head} = {syms[0]} = {_num(val)}")
        else:
            lines.append(f"    {head} = {_short_sum(syms)}{count}")
            lines.append(f"{pad}= {_short_sum(nums)}")
            lines.append(f"{pad}= {_num(val)}")
    if n_show < total:
        lines.append(f"    ...and the other {total - n_show} entries the same way.")
    lines.append("")
    if out_shape:
        lines.append(f"Result, shape {out_shape}:")
        lines.append(_block(result))
    else:
        lines.append(f"Result: {_num(result)}")
    print("\n".join(lines))


_TOKEN = re.compile(r"\.\.\.|\(|\)|[A-Za-z_]\w*|\d+|\S")
_REDUCTIONS = {"mean": np.mean, "sum": np.sum, "max": np.max, "min": np.min, "prod": np.prod, "any": np.any, "all": np.all}


def _side(text):
    groups, cur = [], None
    for t in _TOKEN.findall(text):
        if t == "(":
            if cur is not None:
                raise ValueError("einops does not allow parentheses inside parentheses")
            cur = []
        elif t == ")":
            if cur is None:
                raise ValueError('a ")" has no matching "("')
            groups.append((True, cur))
            cur = None
        elif t == "...":
            raise ValueError('the step-by-step helpers do not handle "..."; name every axis')
        elif t[0].isalpha() or t[0] == "_" or t.isdigit():
            if cur is None:
                groups.append((False, [t]))
            else:
                cur.append(t)
        else:
            raise ValueError(f"unexpected {t!r} in the pattern")
    if cur is not None:
        raise ValueError('a "(" is never closed')
    return groups


def _explain_einops(kind, x, pattern, reduction=None, lengths=None):
    import einops
    x = np.asarray(x)
    lengths = dict(lengths or {})
    if "->" not in pattern:
        raise ValueError('the pattern needs "->" between the input side and the output side')
    left_text, right_text = (s.strip() for s in pattern.split("->", 1))
    L, R = _side(left_text), _side(right_text)
    extra = "".join(f", {k}={v}" for k, v in lengths.items())
    call = {"rearrange": f'rearrange(x, "{pattern}"{extra})',
            "reduce": f'reduce(x, "{pattern}", "{reduction}"{extra})',
            "repeat": f'repeat(x, "{pattern}"{extra})'}[kind]
    if kind == "reduce" and reduction not in _REDUCTIONS:
        raise ValueError(f"the reduction should be one of {', '.join(_REDUCTIONS)}, not {reduction!r}")
    size, label, counter = {}, {}, [0]

    def key_for(tok):
        if tok.isdigit():
            counter[0] += 1
            k = f"{tok}#{counter[0]}"
            size[k], label[k] = int(tok), tok
            return k
        label[tok] = tok
        return tok

    lines = [call, ""]
    if kind == "reduce" and reduction == "mean" and not np.issubdtype(x.dtype, np.floating):
        x = x.astype(float)
        lines += ["(einops only takes the mean of floats, so x is first converted with x.astype(float).)", ""]
    lines.append("Step 1. Read the left side: one entry for each axis of x.")
    lines.append(f"    x has shape {x.shape}")
    if x.size <= 64:
        lines.append(_block(x, "        "))
    if x.size > 1 and np.array_equal(x.ravel(), np.arange(x.size)):
        lines.append("    (x is np.arange: every value is its own old position in reading order,")
        lines.append("     so the result shows where each entry came from.)")
    if len(L) != x.ndim:
        raise ValueError(f"the left side describes {len(L)} axes, but x has {x.ndim} (shape {x.shape})")
    left_groups, plain, seen = [], [], set()
    for axis, (paren, toks) in enumerate(L):
        n = x.shape[axis]
        keys, known, unknown = [], 1, []
        for t in toks:
            if not t.isdigit():
                if t in seen:
                    raise ValueError(f"{t} appears twice on the left")
                seen.add(t)
            k = key_for(t)
            if t.isdigit():
                known *= size[k]
            elif t in lengths:
                size[k] = int(lengths[t])
                known *= size[k]
            else:
                unknown.append(t)
            keys.append(k)
        if len(unknown) > 1:
            raise ValueError(f"axis {axis} has length {n}, but {' and '.join(unknown)} are both unknown: give all but one, e.g. {unknown[-1]}=...")
        if unknown:
            if known == 0 or n % known:
                raise ValueError(f"axis {axis} has length {n}, which does not divide into groups of {known}")
            size[unknown[0]] = n // known
        elif known != n:
            raise ValueError(f"axis {axis} has length {n}, but the lengths given for it multiply to {known}")
        left_groups.append((paren, keys))
        if not paren:
            plain.append(f"{label[keys[0]]} = {n}")
            continue
        if plain:
            lines.append("    " + ", ".join(plain))
            plain = []
        names_ = " ".join(label[k] for k in keys)
        given = [f"{label[k]} = {size[k]}" if "#" not in k else f"the fixed {size[k]}" for k in keys if label[k] not in unknown]
        if unknown:
            lines.append(f"    ({names_}) is axis {axis}, length {n}. Known: {', '.join(given)}; so {unknown[0]} = {n} / {known} = {size[unknown[0]]}.")
        else:
            lines.append(f"    ({names_}) is axis {axis}, length {n} = " + " * ".join(str(size[k]) for k in keys) + ".")
        if len(keys) > 1:
            lines.append(f"        {label[keys[0]]} is the outer part (changes slowest): position = {_formula(keys, size, label)}")
    if plain:
        lines.append("    " + ", ".join(plain))
    left_keys = [k for _, ks in left_groups for k in ks]
    left_named = [k for k in left_keys if "#" not in k]
    left_anon = [k for k in left_keys if "#" in k]

    right_groups, right_named = [], []
    for paren, toks in R:
        keys = []
        for t in toks:
            if t.isdigit():
                k = key_for(t)
                if kind in ("rearrange", "reduce") and size[k] != 1:
                    raise ValueError(f"{kind} only allows the number 1 on the right (a new axis of length 1); repeat makes copies")
            else:
                if t in right_named:
                    raise ValueError(f"{t} appears twice on the right")
                right_named.append(t)
                k = t
                if t not in left_named:
                    if kind != "repeat":
                        raise ValueError(f"{t} is on the right but not on the left; only repeat can add a new name")
                    if t not in lengths:
                        raise ValueError(f"{t} is new on the right, so repeat needs its length: add {t}=...")
                    label[t] = t
                    size[t] = int(lengths[t])
            keys.append(k)
        right_groups.append((paren, keys))
    unused = [k for k in lengths if k not in size]
    if unused:
        raise ValueError(f"you gave {unused[0]}=..., but {unused[0]} is not in the pattern")
    lost = [k for k in left_named if k not in right_named]
    if kind in ("rearrange", "repeat") and lost:
        raise ValueError(f"{lost[0]} is on the left but not on the right; {kind} keeps every axis (reduce combines axes away)")
    if kind in ("rearrange", "repeat") and any(size[k] != 1 for k in left_anon):
        raise ValueError(f"{kind} only allows the number 1 on the left")
    new = [k for k in right_named if k not in left_named]
    right_keys = [k for _, ks in right_groups for k in ks]
    lines.append("")

    # compute it ourselves (split, reorder, combine or copy, merge) and check against einops
    xe = x.reshape([size[k] for k in left_keys])
    if kind == "reduce":
        red = [k for k in left_keys if k not in right_named]
        y = xe.transpose([left_keys.index(k) for k in right_named + red])
        if red:
            y = _REDUCTIONS[reduction](y, axis=tuple(range(len(right_named), len(right_named) + len(red))))
    else:
        y = xe.reshape([size[k] for k in left_named])
        order = [k for k in right_named if k in left_named]
        y = y.transpose([left_named.index(k) for k in order])
        if kind == "repeat":
            y = y.reshape([size[k] if k in left_named else 1 for k in right_keys])
            y = np.broadcast_to(y, [size[k] for k in right_keys])
    out_shape = tuple(int(np.prod([size[k] for k in ks])) if ks else 1 for _, ks in right_groups)
    out = np.ascontiguousarray(y).reshape(out_shape)
    ref = {"rearrange": lambda: einops.rearrange(x, pattern, **lengths),
           "reduce": lambda: einops.reduce(x, pattern, reduction, **lengths),
           "repeat": lambda: einops.repeat(x, pattern, **lengths)}[kind]()
    if np.shape(ref) != out.shape or not np.allclose(ref, out, equal_nan=True):
        raise RuntimeError("the step-by-step working disagrees with einops: please report this")

    lines.append("Step 2. " + {
        "rearrange": "Put the names in the right side's order (ignore parentheses for now).",
        "reduce": f'Names missing on the right are combined with "{reduction}".',
        "repeat": "Names only on the right are new axes: copies."}[kind])
    if kind == "reduce":
        red = [k for k in left_keys if k not in right_named]
        if red:
            group = int(np.prod([size[k] for k in red]))
            lines.append(f"    combined away: {', '.join(label[k] for k in red)}  ->  each output entry is the {reduction} of {group} entries")
        else:
            lines.append("    every name is kept, so nothing is combined")
        lines.append(f"    kept, in the right side's order: {' '.join(right_named) or '(none: one number)'}")
    else:
        order = [k for k in right_named if k in left_named]
        if order == left_named:
            lines.append(f"    the order stays {' '.join(order)}: nothing moves")
        else:
            lines.append(f"    {' '.join(left_named)}  ->  {' '.join(order)}")
        if any(size[k] == 1 for k in left_anon):
            lines.append("    the 1 on the left is an axis of length 1; it is dropped")
        if kind == "repeat":
            for k in right_keys:
                if k in new:
                    lines.append(f"    {k} = {size[k]} is new: every entry is copied {size[k]} times along it")
                elif "#" in k and size[k] > 1:
                    lines.append(f"    the {label[k]} on the right is a new axis of {size[k]} copies")
    lines.append("")

    merged = [(ks) for p, ks in right_groups if p]
    lines.append("Step 3. " + ("Merge each group in parentheses into one axis. The first name is the outer one (changes slowest)." if merged else "No parentheses on the right, so nothing is merged."))
    for paren, ks in right_groups:
        if paren and ks:
            names_ = " ".join(label[k] for k in ks)
            lines.append(f"    ({names_}): length {' * '.join(str(size[k]) for k in ks)} = {int(np.prod([size[k] for k in ks]))}, position = {_formula(ks, size, label)}")
        elif not paren and "#" in ks[0] and kind != "repeat":
            lines.append("    1: a new axis of length 1 (useful for broadcasting)")
    lines.append(f"    output shape {out_shape}")
    lines.append("")

    lines.append("Step 4. Follow some entries.")
    if kind == "rearrange":
        dims = [size[k] for k in left_keys]
        total = int(np.prod(dims)) if dims else 1
        picks = []
        for c in [tuple(min(1, d - 1) for d in dims), np.unravel_index(total - 1, dims) if dims else (), np.unravel_index(total // 2, dims) if dims else ()]:
            c = tuple(int(i) for i in c)
            if c not in picks:
                picks.append(c)
        for c in picks[:3]:
            coord = dict(zip(left_keys, c))
            in_idx = _positions(left_groups, coord, size)
            out_idx = _positions(right_groups, coord, size)
            v = x[in_idx]
            if out[out_idx] != v:
                raise RuntimeError("entry tracking failed: please report this")
            lines.append(f"    {_ix('x', in_idx)} holds {_num(v)}: {_describe(left_groups, coord, size, label, split=True)}.")
            lines.append(f"        On the right: {_describe(right_groups, coord, size, label)}, so it lands at {_ix('out', out_idx)}.")
    elif kind == "reduce":
        red = [k for k in left_keys if k not in right_named]
        kdims = [size[k] for k in right_named]
        total = int(np.prod(kdims)) if kdims else 1
        picks = []
        for f in [0, total // 2, total - 1]:
            c = tuple(int(i) for i in np.unravel_index(f, kdims)) if kdims else ()
            if c not in picks:
                picks.append(c)
        for c in picks[:3]:
            coord = dict(zip(right_named, c))
            for k in right_keys:
                coord.setdefault(k, 0)
            out_idx = _positions(right_groups, coord, size)
            members, vals = [], []
            for r in np.ndindex(*[size[k] for k in red]) if red else [()]:
                coord.update(zip(red, (int(i) for i in r)))
                idx = _positions(left_groups, coord, size)
                members.append(_ix("x", idx))
                vals.append(x[idx])
            lines.append(f"    {_ix('out', out_idx)} combines {_list(members)}")
            lines.append(f"        holding {_list([_num(v) for v in vals])}; their {reduction} is {_num(out[out_idx])}")
    else:
        dims = [size[k] for k in right_keys]
        total = int(np.prod(dims)) if dims else 1
        picks = []
        for c in [tuple(min(1, d - 1) for d in dims), np.unravel_index(total - 1, dims) if dims else (), np.unravel_index(total // 2, dims) if dims else ()]:
            c = tuple(int(i) for i in c)
            if c not in picks:
                picks.append(c)
        for c in picks[:3]:
            coord = dict(zip(right_keys, c))
            for k in left_anon:
                coord[k] = 0
            out_idx = _positions(right_groups, coord, size)
            in_idx = _positions(left_groups, coord, size)
            copies = [k for k in right_keys if k not in left_named and size[k] > 1]
            named_copies = [k for k in copies if "#" not in k]
            note = ""
            if named_copies:
                note = f". {' and '.join(label[k] for k in named_copies)} only {'picks' if len(named_copies) == 1 else 'pick'} which copy"
            elif copies:
                note = ". The slot only picks which copy"
            lines.append(f"    {_ix('out', out_idx)}: {_describe(right_groups, coord, size, label, split=True)}{note}.")
            lines.append(f"        So it is a copy of {_ix('x', in_idx)} = {_num(x[in_idx])}.")
    lines.append("")
    lines.append(f"Result, shape {out.shape}:")
    lines.append(_block(out))
    print("\n".join(lines))


def _formula(keys, size, label):
    parts = []
    for i, k in enumerate(keys):
        stride = int(np.prod([size[j] for j in keys[i + 1:]])) if i + 1 < len(keys) else 1
        if "#" in k and size[k] == 1:
            continue
        name = label[k] if "#" not in k else f"(0..{size[k] - 1})"
        parts.append(f"{name}*{stride}" if stride != 1 else name)
    return " + ".join(parts) or "0"


def _positions(groups, coord, size):
    out = []
    for _, ks in groups:
        pos = 0
        for k in ks:
            pos = pos * size[k] + coord.get(k, 0)
        out.append(pos)
    return tuple(out)


def _describe(groups, coord, size, label, split=False):
    bits = []
    for paren, ks in groups:
        if not paren:
            k = ks[0]
            if "#" in k:
                bits.append("the new length-1 axis = 0" if size[k] == 1 else f"copy slot = {coord.get(k, 0)}")
            else:
                bits.append(f"{label[k]} = {coord.get(k, 0)}")
            continue
        named = [k for k in ks if not ("#" in k and size[k] == 1)]
        pos = 0
        for k in ks:
            pos = pos * size[k] + coord.get(k, 0)
        terms = []
        for i, k in enumerate(ks):
            stride = int(np.prod([size[j] for j in ks[i + 1:]])) if i + 1 < len(ks) else 1
            if "#" in k and size[k] == 1:
                continue
            terms.append(f"{coord.get(k, 0)}*{stride}" if stride != 1 else str(coord.get(k, 0)))
        names_ = " ".join(label[k] for k in ks)
        if split:
            parts = " and ".join(f"{label[k]} = {coord.get(k, 0)}" if "#" not in k else f"slot {coord.get(k, 0)} of the {size[k]}" for k in named)
            bits.append(f"({names_}) = {pos} = {' + '.join(terms)}, so {parts}")
        else:
            bits.append(f"({names_}) = {' + '.join(terms)} = {pos}")
    return ("; " if any(p for p, _ in groups) else ", ").join(bits)


def _list(items):
    return ", ".join(items) if len(items) <= 6 else ", ".join(items[:4]) + f", ... ({len(items)} in all)"


def explain_rearrange(x, pattern, **lengths):
    """Print einops.rearrange(x, pattern, **lengths) worked out step by step. Returns nothing."""
    _explain_einops("rearrange", x, pattern, lengths=lengths)


def explain_reduce(x, pattern, reduction, **lengths):
    """Print einops.reduce(x, pattern, reduction, **lengths) worked out step by step. Returns nothing."""
    _explain_einops("reduce", x, pattern, reduction=reduction, lengths=lengths)


def explain_repeat(x, pattern, **lengths):
    """Print einops.repeat(x, pattern, **lengths) worked out step by step. Returns nothing."""
    _explain_einops("repeat", x, pattern, lengths=lengths)


# ---------------------------------------------------------------- checking (used by the Test button)

_TESTS = []


def test(name):
    """Decorator: register a check. The function should raise AssertionError on failure."""
    def deco(fn):
        _TESTS.append((name, fn))
        return fn
    return deco


def uses(fn, *names):
    """Register a check that fn's own code calls each of names (for example "einsum", "rearrange")."""
    label = " and ".join(names)

    def check():
        try:
            src = inspect.getsource(fn)
        except (OSError, TypeError):
            return
        body = "\n".join(line for line in src.splitlines() if not line.strip().startswith("#"))
        body = re.sub(r'""".*?"""|\'\'\'.*?\'\'\'', "", body, flags=re.S)
        for n in names:
            if not re.search(r"\b" + re.escape(n) + r"\s*\(", body):
                raise AssertionError(f"{fn.__name__} should call {n}(...): this exercise is practice for it")
    _TESTS.append((f"{fn.__name__} uses {label}", check))


def same(got, want, what="result", atol=1e-6):
    """Assert got has want's shape and values (to within atol)."""
    want = np.asarray(want)
    if got is None:
        raise AssertionError(f"{what} is None: did you forget to return it?")
    got = np.asarray(got)
    if got.shape != want.shape:
        raise AssertionError(f"{what} has shape {got.shape}, expected {want.shape}")
    if not np.allclose(got, want, atol=atol, rtol=1e-5, equal_nan=True):
        bad = np.argwhere(~np.isclose(got, want, atol=atol, rtol=1e-5, equal_nan=True))
        idx = tuple(int(i) for i in bad[0]) if len(bad) else ()
        g = got[idx] if idx else got
        w = want[idx] if idx else want
        where = f" at index {idx}" if idx else ""
        raise AssertionError(f"{what} has the right shape but wrong values{where}: got {np.round(g, 4)}, expected {np.round(w, 4)} ({len(bad)} entries differ)")


def _run_tests():
    """Run the registered checks; returns [{'name', 'ok', 'todo', 'msg'}]."""
    results = []
    for name, fn in _TESTS:
        try:
            fn()
            results.append({"name": name, "ok": True, "todo": False, "msg": ""})
        except NotImplementedError:
            results.append({"name": name, "ok": False, "todo": True, "msg": "not written yet (the function still raises NotImplementedError)"})
        except AssertionError as e:
            results.append({"name": name, "ok": False, "todo": False, "msg": str(e) or "check failed"})
        except Exception as e:  # an error inside the user's function
            tb = traceback.extract_tb(e.__traceback__)
            user = [f for f in tb if f.filename.endswith(".py") and "/lab.py" not in f.filename and "<" not in f.filename]
            where = f" (line {user[-1].lineno})" if user else ""
            results.append({"name": name, "ok": False, "todo": False, "msg": f"{type(e).__name__}: {e}{where}"})
    _TESTS.clear()
    return results
