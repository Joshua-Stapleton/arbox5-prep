/* ARBOx5 prep course: drill code (starter, solution, tests) keyed by station id, plus the test harness.
   Python, run in the page with Pyodide and NumPy. */
(() => {
const R = String.raw;
const drills = {
start: {
starter: R`import numpy as np
# Write each function, then press Run tests. Every docstring gives the input and output shapes.

def row_means(x):
    """x: (n, d). Return the mean of each row with shape (n, 1),
    so that it can be subtracted from x directly."""
    raise NotImplementedError

def centre_rows(x):
    """Subtract each row's own mean from that row. x: (n, d). Return (n, d)."""
    raise NotImplementedError

def matmul(a, b):
    """a: (n, k), b: (k, m). Return the matrix product, shape (n, m), using np.einsum.
    Hint: give every axis a letter. The letter shared by a and b, but missing from the
    output, is multiplied and summed over."""
    raise NotImplementedError

def softmax(x):
    """x: (n, v) scores. Return probabilities along the last axis, so each row sums to 1.
    Subtract each row's maximum first, so that np.exp cannot overflow."""
    raise NotImplementedError

def cross_entropy(logits, targets):
    """logits: (n, v); targets: (n,) holds the index of the correct token for each row.
    Return the mean over rows of -log(probability given to the correct token)."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def row_means(x):
    return x.mean(axis=-1, keepdims=True)

def centre_rows(x):
    return x - row_means(x)

def matmul(a, b):
    return np.einsum("nk,km->nm", a, b)

def softmax(x):
    z = x - x.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

def cross_entropy(logits, targets):
    z = logits - logits.max(axis=-1, keepdims=True)
    logp = z - np.log(np.exp(z).sum(axis=-1, keepdims=True))
    return float(-logp[np.arange(len(targets)), targets].mean())
`,
tests: R`rng = np.random.default_rng(10)
def t1():
    x = rng.normal(size=(3, 5))
    m = np.asarray(row_means(x))
    assert m.shape == (3, 1), f"shape {m.shape}, expected (3, 1): keep the reduced axis with keepdims=True"
    close(m[:, 0], [x[i].mean() for i in range(3)], "row means")
check("row_means keeps a size-1 axis", t1)
def t2():
    x = rng.normal(size=(4, 4)) + np.arange(4)[:, None] * 10.0
    c = np.asarray(centre_rows(x))
    close(c.mean(axis=1), np.zeros(4), "rows should have mean 0 (on a square input, the wrong axis does not raise an error)", atol=1e-9)
    close(c, x - x.mean(axis=1, keepdims=True), "values")
check("centre_rows on a square input, where the wrong axis would not crash", t2)
def t3():
    a = rng.normal(size=(2, 3)); b = rng.normal(size=(3, 4))
    ref = np.array([[sum(a[i, k] * b[k, j] for k in range(3)) for j in range(4)] for i in range(2)])
    close(matmul(a, b), ref, "matmul")
check("matmul matches a triple loop", t3)
def t4():
    x = np.array([[1000.0, 999.0, -1000.0], [0.0, 1.0, 2.0]])
    p = np.asarray(softmax(x))
    assert np.all(np.isfinite(p)), "overflow: subtract the row maximum before np.exp"
    close(p.sum(-1), np.ones(2), "rows must sum to 1")
    e = np.exp([0.0, 1.0, 2.0]); close(p[1], e / e.sum(), "values")
check("softmax is stable and each row sums to 1", t4)
def t5():
    V = 50257
    ce = float(cross_entropy(np.zeros((2, V)), np.array([3, 17])))
    close(ce, np.log(V), "a uniform guess over 50,257 tokens should cost ln(50257)")
    print(f"      uniform guess over GPT-2's vocabulary: {ce:.2f} nats")
    lg = rng.normal(size=(5, 7)); tg = rng.integers(0, 7, 5)
    ref = np.mean([-np.log(np.exp(lg[i, tg[i]]) / np.exp(lg[i]).sum()) for i in range(5)])
    close(cross_entropy(lg, tg), ref, "values")
check("cross_entropy, and the 10.8-nat check", t5)
`},
tensors: {
starter: R`import numpy as np
from einops import rearrange, reduce, repeat
# Axis letters used in the shapes below: b = batch, p = position, d = d_model (the width of
# each token's vector), h = head, e = d_head (the width of one head), q = query position,
# k = key position.

# ---- Part 1: einsum and softmax ---------------------------------------------------------

def project_heads(x, W):
    """Project the residual stream into per-head vectors.
    x: (batch, pos, d_model)
    W: (n_heads, d_model, d_head)
    returns: (batch, pos, n_heads, d_head)
    """
    raise NotImplementedError

def attn_scores(q, k):
    """Scaled dot-product scores for every head.
    q, k: (batch, pos, n_heads, d_head)
    returns: (batch, n_heads, query_pos, key_pos), divided by sqrt(d_head)
    """
    raise NotImplementedError

def causal_mask(scores, fill=-1e5):
    """Return scores with scores[..., q, k] set to fill wherever k > q (a key in the future)."""
    raise NotImplementedError

def log_softmax(x, axis=-1):
    """Numerically stable log-softmax. Must not overflow for inputs around 1e4."""
    raise NotImplementedError

# ---- Part 2: einops. Each function must use the einops function named in it. -------------
# A pattern lists the input's axes, then "->", then the output's axes. "(h e)" is one axis
# of size h * e, where h is the outer part: the first e entries belong to h = 0.

def split_heads(x, n_heads):
    """(batch, pos, d_model) -> (batch, pos, n_heads, d_head), with d_model = n_heads * d_head.
    Head 0 gets the first d_head entries of each vector, head 1 the next d_head, and so on.
    Use rearrange."""
    raise NotImplementedError

def merge_heads(z):
    """(batch, pos, n_heads, d_head) -> (batch, pos, n_heads * d_head): the exact inverse of
    split_heads. Use rearrange."""
    raise NotImplementedError

def mean_over_positions(x):
    """(batch, pos, d_model) -> (batch, d_model): the average over positions. Use reduce."""
    raise NotImplementedError

def mask_for_batch(mask, batch, n_heads):
    """mask: (query_pos, key_pos) -> (batch, n_heads, query_pos, key_pos): the same mask
    copied for every sequence and every head. Use repeat."""
    raise NotImplementedError

def patchify(images, p):
    """images: (batch, height, width, channels), with height and width divisible by p.
    Cut each image into p-by-p patches, taken left to right and then top to bottom, and
    flatten each patch, giving (batch, n_patches, p * p * channels). Inside a patch, order the
    values by row, then column, then channel. Use rearrange. Vision transformers start this way."""
    raise NotImplementedError
`,
solution: R`import numpy as np
from einops import rearrange, reduce, repeat

def project_heads(x, W):
    return np.einsum("bpd,hde->bphe", x, W)

def attn_scores(q, k):
    return np.einsum("bqhe,bkhe->bhqk", q, k) / np.sqrt(q.shape[-1])

def causal_mask(scores, fill=-1e5):
    Q, K = scores.shape[-2:]
    future = np.triu(np.ones((Q, K), dtype=bool), k=1)
    return np.where(future, fill, scores)

def log_softmax(x, axis=-1):
    m = np.max(x, axis=axis, keepdims=True)
    z = x - m
    return z - np.log(np.sum(np.exp(z), axis=axis, keepdims=True))

def split_heads(x, n_heads):
    return rearrange(x, "b p (h e) -> b p h e", h=n_heads)

def merge_heads(z):
    return rearrange(z, "b p h e -> b p (h e)")

def mean_over_positions(x):
    return reduce(x, "b p d -> b d", "mean")

def mask_for_batch(mask, batch, n_heads):
    return repeat(mask, "q k -> b h q k", b=batch, h=n_heads)

def patchify(images, p):
    return rearrange(images, "b (gh p1) (gw p2) c -> b (gh gw) (p1 p2 c)", p1=p, p2=p)
`,
tests: R`rng = np.random.default_rng(0)
B, P, D, H, E = 2, 5, 12, 3, 4
x = rng.normal(size=(B, P, D)); W = rng.normal(size=(H, D, E))
def t1():
    out = project_heads(x, W)
    ref = np.stack([x @ W[h] for h in range(H)], axis=2)
    close(out, ref, "project_heads")
check("project_heads matches a per-head matmul", t1)
q = rng.normal(size=(B, P, H, E)); k = rng.normal(size=(B, P, H, E))
def t2():
    s = attn_scores(q, k)
    ref = np.zeros((B, H, P, P))
    for b in range(B):
        for h in range(H):
            ref[b, h] = q[b, :, h] @ k[b, :, h].T / np.sqrt(E)
    close(s, ref, "attn_scores")
check("attn_scores: (batch, head, q, k) and 1/sqrt(d_head)", t2)
def t3():
    s = rng.normal(size=(B, H, P, P))
    m = np.asarray(causal_mask(s.copy()))
    iu = np.triu_indices(P, 1); il = np.tril_indices(P)
    assert np.all(m[..., iu[0], iu[1]] == -1e5), "future positions are not masked with fill"
    close(m[..., il[0], il[1]], s[..., il[0], il[1]], "past and present scores were changed")
check("causal_mask hides only future keys", t3)
def t4():
    z = np.array([[1e4, 1e4 - 1.0, -1e4], [0.0, 1.0, 2.0]])
    out = np.asarray(log_softmax(z))
    assert np.all(np.isfinite(out)), "overflow: got inf or nan"
    close(np.exp(out).sum(-1), np.ones(2), "probabilities do not sum to 1")
    close(out[1], np.array([0.0, 1.0, 2.0]) - np.log(np.exp([0.0, 1.0, 2.0]).sum()), "wrong values")
check("log_softmax is stable and normalised", t4)

def uses(fn, name):
    # Names a function looks up (globals and attributes) are listed in fn.__code__.co_names.
    if name not in fn.__code__.co_names:
        if "NotImplementedError" in fn.__code__.co_names:
            raise NotImplementedError
        raise AssertionError(f"{fn.__name__} should call einops' {name}")
def t5():
    uses(split_heads, "rearrange")
    out = np.asarray(split_heads(x, H))
    assert out.shape == (B, P, H, E), f"shape {out.shape}, expected {(B, P, H, E)}"
    if np.allclose(out, x.reshape(B, P, E, H).swapaxes(2, 3)):
        raise AssertionError("the grouping is backwards: write (h e), so that h is the outer part")
    close(out, x.reshape(B, P, H, E), "split_heads")
check("split_heads with rearrange: head 0 gets the first d_head entries", t5)
def t6():
    uses(merge_heads, "rearrange")
    z = rng.normal(size=(B, P, H, E))
    close(merge_heads(z), z.reshape(B, P, H * E), "merge_heads")
    close(merge_heads(split_heads(x, H)), x, "merge_heads(split_heads(x)) should give back x")
check("merge_heads with rearrange undoes split_heads", t6)
def t7():
    uses(mean_over_positions, "reduce")
    x7 = rng.normal(size=(2, 5, 6))
    close(mean_over_positions(x7), x7.mean(axis=1), "mean_over_positions")
check("mean_over_positions with reduce", t7)
def t8():
    uses(mask_for_batch, "repeat")
    m = np.tril(np.ones((4, 6), dtype=bool))
    out = np.asarray(mask_for_batch(m, 2, 3))
    assert out.shape == (2, 3, 4, 6), f"shape {out.shape}, expected (2, 3, 4, 6)"
    assert out.dtype == bool, f"dtype {out.dtype}, expected bool (keep the mask's type)"
    assert np.array_equal(out, np.broadcast_to(m, (2, 3, 4, 6))), "each copy should equal the original mask"
check("mask_for_batch with repeat", t8)
def t9():
    uses(patchify, "rearrange")
    imgs = rng.normal(size=(2, 4, 6, 3))
    out = np.asarray(patchify(imgs, 2))
    assert out.shape == (2, 6, 12), f"shape {out.shape}, expected (2, 6, 12): 2 x 3 patches of 2 x 2 x 3 values"
    ref = np.stack([np.stack([imgs[b, i:i + 2, j:j + 2, :].reshape(-1)
                              for i in range(0, 4, 2) for j in range(0, 6, 2)]) for b in range(2)])
    close(out, ref, "patch order or the order of values inside a patch")
check("patchify with rearrange: patches in reading order", t9)
`},
gpt2: {
starter: R`import numpy as np

def layer_norm(x, w, b, eps=1e-5):
    """GPT-2 LayerNorm over the last axis. x: (..., d_model); w, b: (d_model,)
    Use the biased variance (divide by d_model), as PyTorch does."""
    raise NotImplementedError

def softmax(x, axis=-1):
    raise NotImplementedError

def attention(x, W_Q, W_K, W_V, W_O, b_Q, b_K, b_V, b_O):
    """Causal multi-head self-attention.
    x: (batch, pos, d_model)
    W_Q, W_K, W_V: (n_heads, d_model, d_head)    b_Q, b_K, b_V: (n_heads, d_head)
    W_O: (n_heads, d_head, d_model)              b_O: (d_model,)
    Mask future keys with -1e5 before the softmax.
    Return (out, pattern):
      out:     (batch, pos, d_model)
      pattern: (batch, n_heads, query_pos, key_pos)
    """
    raise NotImplementedError
`,
solution: R`import numpy as np

def layer_norm(x, w, b, eps=1e-5):
    mu = x.mean(-1, keepdims=True)
    var = ((x - mu) ** 2).mean(-1, keepdims=True)
    return (x - mu) / np.sqrt(var + eps) * w + b

def softmax(x, axis=-1):
    z = x - x.max(axis=axis, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=axis, keepdims=True)

def attention(x, W_Q, W_K, W_V, W_O, b_Q, b_K, b_V, b_O):
    q = np.einsum("bpd,hde->bphe", x, W_Q) + b_Q
    k = np.einsum("bpd,hde->bphe", x, W_K) + b_K
    v = np.einsum("bpd,hde->bphe", x, W_V) + b_V
    scores = np.einsum("bqhe,bkhe->bhqk", q, k) / np.sqrt(q.shape[-1])
    P = x.shape[1]
    scores = np.where(np.triu(np.ones((P, P), dtype=bool), k=1), -1e5, scores)
    pattern = softmax(scores, axis=-1)
    z = np.einsum("bhqk,bkhe->bqhe", pattern, v)
    out = np.einsum("bqhe,hed->bqd", z, W_O) + b_O
    return out, pattern
`,
tests: R`rng = np.random.default_rng(1)
B, P, D, H, E = 2, 6, 16, 4, 4
x = rng.normal(size=(B, P, D))
w = rng.normal(size=D); b = rng.normal(size=D)
def t1():
    y = np.asarray(layer_norm(x, np.ones(D), np.zeros(D)))
    close(y.mean(-1), np.zeros((B, P)), "mean is not ~0", atol=1e-6)
    close(y.std(-1), np.ones((B, P)), "std is not ~1", atol=1e-3)
    close(layer_norm(x, w, b), y * w + b, "w and b are not applied elementwise")
check("layer_norm normalises, then scales and shifts", t1)
Wq, Wk, Wv = [rng.normal(size=(H, D, E)) / np.sqrt(D) for _ in range(3)]
Wo = rng.normal(size=(H, E, D)) / np.sqrt(E)
bq, bk, bv = [rng.normal(size=(H, E)) * 0.1 for _ in range(3)]
bo = rng.normal(size=D) * 0.1
def _ref(x):
    out = np.zeros_like(x) + bo
    pats = np.zeros((B, H, P, P))
    for i in range(B):
        for h in range(H):
            qq = x[i] @ Wq[h] + bq[h]; kk = x[i] @ Wk[h] + bk[h]; vv = x[i] @ Wv[h] + bv[h]
            s = qq @ kk.T / np.sqrt(E)
            s[np.triu_indices(P, 1)] = -np.inf
            p = np.exp(s - s.max(-1, keepdims=True)); p /= p.sum(-1, keepdims=True)
            pats[i, h] = p
            out[i] += (p @ vv) @ Wo[h]
    return out, pats
def t2():
    out, pat = attention(x, Wq, Wk, Wv, Wo, bq, bk, bv, bo)
    rout, rpat = _ref(x)
    close(pat, rpat, "pattern"); close(out, rout, "output")
check("attention matches a per-head reference", t2)
def t3():
    out, pat = attention(x, Wq, Wk, Wv, Wo, bq, bk, bv, bo)
    pat = np.asarray(pat); iu = np.triu_indices(P, 1)
    close(pat.sum(-1), np.ones((B, H, P)), "pattern rows must sum to 1")
    assert np.abs(pat[..., iu[0], iu[1]]).max() < 1e-6, "attention to future keys"
    x2 = x.copy(); x2[:, -1] += 5.0
    out2, _ = attention(x2, Wq, Wk, Wv, Wo, bq, bk, bv, bo)
    close(np.asarray(out2)[:, :-1], np.asarray(out)[:, :-1], "changing the last token changed earlier outputs")
check("causality: nothing flows backwards in time", t3)
`},
lenses: {
starter: R`import numpy as np

def final_ln_scale(resid, eps=1e-5):
    """The scale the final LayerNorm divides by, computed from the full residual stream.
    resid: (d_model,)"""
    raise NotImplementedError

def logit_diff_direction(W_U, tok_a, tok_b):
    """W_U: (d_model, d_vocab). The direction whose dot product with the normalised
    residual gives logit[a] - logit[b]."""
    raise NotImplementedError

def component_attributions(components, W_U, tok_a, tok_b, eps=1e-5):
    """components: (n_comp, d_model), each component's output at the final position;
    they sum to the residual stream. The final LayerNorm here has w = 1 and b = 0.
    Return (n_comp,) contributions to logit[a] - logit[b] that sum to the true value."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def final_ln_scale(resid, eps=1e-5):
    return np.sqrt(resid.var() + eps)

def logit_diff_direction(W_U, tok_a, tok_b):
    return W_U[:, tok_a] - W_U[:, tok_b]

def component_attributions(components, W_U, tok_a, tok_b, eps=1e-5):
    scale = final_ln_scale(components.sum(0), eps)
    centred = components - components.mean(-1, keepdims=True)
    return centred @ logit_diff_direction(W_U, tok_a, tok_b) / scale
`,
tests: R`rng = np.random.default_rng(2)
n, D, V = 7, 32, 50
comps = rng.normal(size=(n, D)) + rng.normal(size=(n, 1)) * 3.0
W_U = rng.normal(size=(D, V))
a, b_tok = 3, 11
def _full():
    r = comps.sum(0)
    ln = (r - r.mean()) / np.sqrt(r.var() + 1e-5)
    lg = ln @ W_U
    return lg[a] - lg[b_tok]
def t1():
    close(final_ln_scale(comps.sum(0)), np.sqrt(comps.sum(0).var() + 1e-5), "scale")
check("final_ln_scale", t1)
def t2():
    close(logit_diff_direction(W_U, a, b_tok), W_U[:, a] - W_U[:, b_tok], "direction")
check("logit_diff_direction", t2)
def t3():
    attr = np.asarray(component_attributions(comps, W_U, a, b_tok))
    assert attr.shape == (n,), f"expected shape ({n},), got {attr.shape}"
    close(attr.sum(), _full(), "contributions do not sum to the model's logit difference (centre, and freeze the full-residual scale)")
check("contributions sum to the true logit difference", t3)
def t4():
    attr = np.asarray(component_attributions(comps, W_U, a, b_tok))
    s = np.sqrt(comps.sum(0).var() + 1e-5)
    close(attr[0], (comps[0] - comps[0].mean()) @ (W_U[:, a] - W_U[:, b_tok]) / s, "component 0")
check("each component uses the shared frozen scale", t4)
`},
induction: {
starter: R`import numpy as np

def prev_token_scores(patterns):
    """patterns: (n_layers, n_heads, T, T), rows are destinations.
    Return (n_layers, n_heads): mean attention from each position to the one before it,
    over destinations 1 .. T-1."""
    raise NotImplementedError

def induction_scores(patterns, seq_len):
    """The input was [BOS] + r + r with len(r) = seq_len, so T = 2 * seq_len + 1.
    For each destination in the SECOND copy, an induction head attends to the token right
    after that token's previous occurrence. Return (n_layers, n_heads): the mean of that
    attention over second-copy destinations."""
    raise NotImplementedError

def find_heads(scores, threshold):
    """Sorted list of (layer, head) tuples whose score exceeds threshold."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def prev_token_scores(patterns):
    return np.diagonal(patterns, offset=-1, axis1=-2, axis2=-1).mean(-1)

def induction_scores(patterns, seq_len):
    T = patterns.shape[-1]
    dest = np.arange(seq_len + 1, T)
    src = dest - (seq_len - 1)
    return patterns[..., dest, src].mean(-1)

def find_heads(scores, threshold):
    return sorted((int(l), int(h)) for l, h in zip(*np.where(scores > threshold)))
`,
tests: R`rng = np.random.default_rng(3)
L, H, S = 3, 6, 10
T = 2 * S + 1
pats = rng.random((L, H, T, T)) * np.tril(np.ones((T, T)))
pats = pats / pats.sum(-1, keepdims=True)
for t in range(1, T):
    pats[0, 4, t] = 0.0; pats[0, 4, t, t - 1] = 1.0
for t in range(S + 1, T):
    pats[2, 1, t] = 0.1 * pats[2, 1, t]; pats[2, 1, t, t - S + 1] += 0.9
def t1():
    s = np.asarray(prev_token_scores(pats))
    assert s.shape == (L, H), f"shape {s.shape}"
    ref = np.array([[np.mean([pats[l, h, t, t - 1] for t in range(1, T)]) for h in range(H)] for l in range(L)])
    close(s, ref, "previous-token scores")
check("prev_token_scores", t1)
def t2():
    s = np.asarray(induction_scores(pats, S))
    ref = np.array([[np.mean([pats[l, h, t, t - S + 1] for t in range(S + 1, T)]) for h in range(H)] for l in range(L)])
    close(s, ref, "induction scores (check the offset and use only the second copy)")
check("induction_scores reads the right stripe", t2)
def t3():
    assert list(find_heads(induction_scores(pats, S), 0.5)) == [(2, 1)], "should find exactly head 2.1"
    assert list(find_heads(prev_token_scores(pats), 0.5)) == [(0, 4)], "should find exactly head 0.4"
check("find_heads recovers the planted heads", t3)
`},
patching: {
starter: R`import numpy as np
# Toy downstream model: metric(a) = w2 . tanh(W1 @ a), where a is the activation at the site
# we patch. a is made of n_heads slices of size d_head (think: each head's output).

def metric(a, W1, w2):
    return float(w2 @ np.tanh(W1 @ a))

def grad_metric(a, W1, w2):
    """Analytic gradient of metric with respect to a (same shape as a)."""
    raise NotImplementedError

def activation_patch(a_clean, a_corr, W1, w2, n_heads):
    """Denoising: for each head h, take the corrupted activation, replace slice h with its
    clean value, and return the (n_heads,) normalised effects
    (m_patched - m_corr) / (m_clean - m_corr)."""
    raise NotImplementedError

def attribution_patch(a_clean, a_corr, W1, w2, n_heads):
    """First-order approximation of activation_patch: the gradient at the corrupted run,
    dotted with (a_clean - a_corr) within each head's slice, normalised the same way."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def metric(a, W1, w2):
    return float(w2 @ np.tanh(W1 @ a))

def grad_metric(a, W1, w2):
    h = np.tanh(W1 @ a)
    return W1.T @ (w2 * (1 - h ** 2))

def activation_patch(a_clean, a_corr, W1, w2, n_heads):
    d_head = a_clean.shape[0] // n_heads
    m_c, m_x = metric(a_clean, W1, w2), metric(a_corr, W1, w2)
    out = np.zeros(n_heads)
    for h in range(n_heads):
        a = a_corr.copy()
        sl = slice(h * d_head, (h + 1) * d_head)
        a[sl] = a_clean[sl]
        out[h] = (metric(a, W1, w2) - m_x) / (m_c - m_x)
    return out

def attribution_patch(a_clean, a_corr, W1, w2, n_heads):
    d_head = a_clean.shape[0] // n_heads
    m_c, m_x = metric(a_clean, W1, w2), metric(a_corr, W1, w2)
    contrib = grad_metric(a_corr, W1, w2) * (a_clean - a_corr)
    return contrib.reshape(n_heads, d_head).sum(-1) / (m_c - m_x)
`,
tests: R`rng = np.random.default_rng(4)
n_heads, d_head, hidden = 6, 4, 16
D = n_heads * d_head
W1 = rng.normal(size=(hidden, D)) / np.sqrt(D)
w2 = rng.normal(size=hidden)
a_corr = rng.normal(size=D)
a_clean = a_corr + rng.normal(size=D) * 0.3
a_clean[2 * d_head:3 * d_head] += 2.0
def _m(a): return float(w2 @ np.tanh(W1 @ a))
m_c, m_x = _m(a_clean), _m(a_corr)
def t1():
    g = np.asarray(grad_metric(a_corr, W1, w2)); eps = 1e-6; fd = np.zeros(D)
    for i in range(D):
        e = np.zeros(D); e[i] = eps
        fd[i] = (_m(a_corr + e) - _m(a_corr - e)) / (2 * eps)
    close(g, fd, "gradient versus finite differences", atol=1e-6)
check("grad_metric matches finite differences", t1)
def _ap():
    out = np.zeros(n_heads)
    for h in range(n_heads):
        a = a_corr.copy(); sl = slice(h * d_head, (h + 1) * d_head); a[sl] = a_clean[sl]
        out[h] = (_m(a) - m_x) / (m_c - m_x)
    return out
def _atp():
    h = np.tanh(W1 @ a_corr); g = W1.T @ (w2 * (1 - h ** 2))
    return (g * (a_clean - a_corr)).reshape(n_heads, d_head).sum(-1) / (m_c - m_x)
def t2():
    close(activation_patch(a_clean, a_corr, W1, w2, n_heads), _ap(), "normalised activation-patching effects")
check("activation_patch", t2)
def t3():
    close(attribution_patch(a_clean, a_corr, W1, w2, n_heads), _atp(), "attribution-patching estimates")
check("attribution_patch", t3)
def t4():
    ap = np.asarray(activation_patch(a_clean, a_corr, W1, w2, n_heads))
    atp = np.asarray(attribution_patch(a_clean, a_corr, W1, w2, n_heads))
    assert int(np.argmax(np.abs(ap))) == 2, "activation patching should single out head 2"
    print("      head        " + "".join(f"{h:>8d}" for h in range(n_heads)))
    print("      activation  " + "".join(f"{v:8.3f}" for v in ap))
    print("      attribution " + "".join(f"{v:8.3f}" for v in atp))
check("compare: the big, saturating patch is where the linear estimate drifts", t4)
`},
probes: {
starter: R`import numpy as np

def diff_of_means(X, y):
    """X: (n, d) activations, y: (n,) in {0, 1}.
    Return the unit vector along mean(X[y == 1]) - mean(X[y == 0])."""
    raise NotImplementedError

def train_logreg(X, y, lr=0.1, steps=500, l2=1e-3):
    """Logistic-regression probe by full-batch gradient descent on
    mean cross-entropy + l2 / 2 * ||w||^2. Start from zeros. Return (w, b)."""
    raise NotImplementedError

def accuracy(X, y, w, b):
    return float(((X @ w + b > 0).astype(int) == y).mean())

def ablate_direction(X, v):
    """Project the direction v (any norm) out of every row of X."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def diff_of_means(X, y):
    d = X[y == 1].mean(0) - X[y == 0].mean(0)
    return d / np.linalg.norm(d)

def train_logreg(X, y, lr=0.1, steps=500, l2=1e-3):
    n, d = X.shape
    w = np.zeros(d); b = 0.0
    for _ in range(steps):
        p = 1 / (1 + np.exp(-(X @ w + b)))
        g = p - y
        w -= lr * (X.T @ g / n + l2 * w)
        b -= lr * g.mean()
    return w, b

def accuracy(X, y, w, b):
    return float(((X @ w + b > 0).astype(int) == y).mean())

def ablate_direction(X, v):
    u = v / np.linalg.norm(v)
    return X - np.outer(X @ u, u)
`,
tests: R`rng = np.random.default_rng(5)
n, d = 1200, 32
mu = rng.normal(size=d); mu = 1.5 * mu / np.linalg.norm(mu)
A = rng.normal(size=(d, d)) / np.sqrt(d)
y = rng.integers(0, 2, n)
X = (2 * y[:, None] - 1) * mu + rng.normal(size=(n, d)) @ A + 0.3
Xtr, ytr, Xte, yte = X[:800], y[:800], X[800:], y[800:]
def t1():
    v = np.asarray(diff_of_means(Xtr, ytr))
    close(np.linalg.norm(v), 1.0, "not unit norm")
    ref = Xtr[ytr == 1].mean(0) - Xtr[ytr == 0].mean(0)
    close(v, ref / np.linalg.norm(ref), "direction")
check("diff_of_means", t1)
def t2():
    w, b = train_logreg(Xtr, ytr)
    acc = accuracy(Xte, yte, w, b)
    print(f"      held-out probe accuracy: {acc:.3f}")
    assert acc > 0.9, f"held-out accuracy {acc:.3f} is too low; check the gradient"
check("the logistic probe learns the concept", t2)
def t3():
    v = rng.normal(size=d) * 3
    Z = np.asarray(ablate_direction(Xtr, v))
    close(Z @ (v / np.linalg.norm(v)), np.zeros(len(Z)), "component along v not removed", atol=1e-8)
    u = rng.normal(size=d); u = u - (u @ v) / (v @ v) * v
    close(Z @ u, Xtr @ u, "directions orthogonal to v were changed")
check("ablate_direction removes exactly one direction", t3)
def t4():
    v = diff_of_means(Xtr, ytr)
    Ztr, Zte = ablate_direction(Xtr, v), ablate_direction(Xte, v)
    w, b = train_logreg(Ztr, ytr)
    acc = accuracy(Zte, yte, w, b)
    print(f"      retrained probe after erasing the mean difference: {acc:.3f}")
    assert acc < 0.62, "a fresh probe still decodes the concept"
check("erasure: a retrained probe falls to chance", t4)
`},
saes: {
starter: R`import numpy as np

def sae_forward(x, W_enc, b_enc, W_dec, b_dec):
    """ReLU SAE. x: (n, d_model); W_enc: (d_model, d_sae); b_enc: (d_sae,);
    W_dec: (d_sae, d_model); b_dec: (d_model,). Subtract b_dec before encoding.
    Return (f, x_hat): f (n, d_sae), x_hat (n, d_model)."""
    raise NotImplementedError

def sae_loss(x, f, x_hat, W_dec, l1_coeff):
    """Return (total, mse, sparsity): mse = mean over rows of the squared L2 error;
    sparsity = mean over rows of sum_i f_i * ||W_dec[i]||."""
    raise NotImplementedError

def sae_metrics(x, f, x_hat):
    """Return dict(l0=..., fvu=..., dead_frac=...):
    l0 = mean number of active latents per row;
    fvu = total squared error / total squared deviation of x from its mean;
    dead_frac = fraction of latents that never fire on this batch."""
    raise NotImplementedError

def topk_activation(pre, k):
    """Keep the k largest pre-activations in each row, zero the rest, then apply ReLU."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def sae_forward(x, W_enc, b_enc, W_dec, b_dec):
    f = np.maximum(0.0, (x - b_dec) @ W_enc + b_enc)
    return f, f @ W_dec + b_dec

def sae_loss(x, f, x_hat, W_dec, l1_coeff):
    mse = ((x - x_hat) ** 2).sum(-1).mean()
    sparsity = (f * np.linalg.norm(W_dec, axis=1)).sum(-1).mean()
    return mse + l1_coeff * sparsity, mse, sparsity

def sae_metrics(x, f, x_hat):
    return dict(
        l0=float((f > 0).sum(-1).mean()),
        fvu=float(((x - x_hat) ** 2).sum() / ((x - x.mean(0)) ** 2).sum()),
        dead_frac=float(((f > 0).sum(0) == 0).mean()),
    )

def topk_activation(pre, k):
    idx = np.argpartition(pre, -k, axis=-1)[..., -k:]
    out = np.zeros_like(pre)
    np.put_along_axis(out, idx, np.take_along_axis(pre, idx, axis=-1), axis=-1)
    return np.maximum(out, 0.0)
`,
tests: R`rng = np.random.default_rng(6)
n, D, S = 64, 8, 32
x = rng.normal(size=(n, D))
W_enc = rng.normal(size=(D, S)) / np.sqrt(D); b_enc = rng.normal(size=S) * 0.1
b_enc[:5] = -100.0
W_dec = rng.normal(size=(S, D)) * 0.3; b_dec = rng.normal(size=D) * 0.1
rf = np.maximum(0, (x - b_dec) @ W_enc + b_enc); rx = rf @ W_dec + b_dec
def t1():
    f, xh = sae_forward(x, W_enc, b_enc, W_dec, b_dec)
    close(f, rf, "latents (did you subtract b_dec first?)"); close(xh, rx, "reconstruction")
check("sae_forward", t1)
def t2():
    tot, mse, sp = sae_loss(x, rf, rx, W_dec, 0.5)
    r_mse = ((x - rx) ** 2).sum(-1).mean(); r_sp = (rf * np.linalg.norm(W_dec, axis=1)).sum(-1).mean()
    close(mse, r_mse, "mse (sum over d_model, mean over rows)"); close(sp, r_sp, "decoder-norm-weighted L1"); close(tot, r_mse + 0.5 * r_sp, "total")
check("sae_loss", t2)
def t3():
    m = sae_metrics(x, rf, rx)
    close(m["l0"], (rf > 0).sum(-1).mean(), "l0")
    close(m["fvu"], ((x - rx) ** 2).sum() / ((x - x.mean(0)) ** 2).sum(), "fvu")
    close(m["dead_frac"], ((rf > 0).sum(0) == 0).mean(), "dead_frac")
    assert m["dead_frac"] >= 5 / S - 1e-9, "the five planted dead latents were not counted"
check("sae_metrics", t3)
def t4():
    pre = rng.normal(size=(10, S)); out = np.asarray(topk_activation(pre, 4))
    assert ((out > 0).sum(-1) <= 4).all(), "more than k active latents"
    ref = np.zeros_like(pre)
    for i in range(10):
        top = np.argsort(pre[i])[-4:]; ref[i, top] = np.maximum(pre[i, top], 0)
    close(out, ref, "topk values")
check("topk_activation", t4)
`},
ppo: {
starter: R`import numpy as np

def compute_gae(rewards, values, next_value, dones, gamma=0.99, lam=0.95):
    """One rollout of T steps. rewards[t]; values[t] = V(s_t);
    dones[t] = 1.0 if the episode ended at step t (s_{t+1} is terminal: do not bootstrap);
    next_value = V(s_T) for the state after the last step.
    Return (advantages, returns) with returns = advantages + values. Shapes (T,)."""
    raise NotImplementedError

def ppo_clip_objective(logp_new, logp_old, adv, eps=0.2):
    """Mean of min(r * A, clip(r, 1 - eps, 1 + eps) * A) with r = exp(logp_new - logp_old).
    This is the quantity to MAXIMISE."""
    raise NotImplementedError

def clip_fraction(logp_new, logp_old, eps=0.2):
    """Fraction of samples whose ratio lies outside [1 - eps, 1 + eps]."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def compute_gae(rewards, values, next_value, dones, gamma=0.99, lam=0.95):
    T = len(rewards)
    adv = np.zeros(T)
    last = 0.0
    for t in reversed(range(T)):
        nv = next_value if t == T - 1 else values[t + 1]
        nonterminal = 1.0 - dones[t]
        delta = rewards[t] + gamma * nv * nonterminal - values[t]
        last = delta + gamma * lam * nonterminal * last
        adv[t] = last
    return adv, adv + values

def ppo_clip_objective(logp_new, logp_old, adv, eps=0.2):
    ratio = np.exp(logp_new - logp_old)
    return float(np.minimum(ratio * adv, np.clip(ratio, 1 - eps, 1 + eps) * adv).mean())

def clip_fraction(logp_new, logp_old, eps=0.2):
    ratio = np.exp(logp_new - logp_old)
    return float(((ratio < 1 - eps) | (ratio > 1 + eps)).mean())
`,
tests: R`rng = np.random.default_rng(7)
T = 12
r = rng.normal(size=T); v = rng.normal(size=T); nv = 0.7
dones = np.zeros(T); dones[5] = 1.0
def _gae(r, v, nv, dn, g, l):
    adv = np.zeros(T); last = 0.0
    for t in reversed(range(T)):
        nx = nv if t == T - 1 else v[t + 1]; nt = 1.0 - dn[t]
        last = r[t] + g * nx * nt - v[t] + g * l * nt * last; adv[t] = last
    return adv
def t1():
    adv, ret = compute_gae(r, v, nv, dones, 0.9, 0.8)
    ra = _gae(r, v, nv, dones, 0.9, 0.8)
    close(adv, ra, "advantages (is the episode boundary respected?)"); close(ret, ra + v, "returns")
check("compute_gae with an episode boundary", t1)
def t2():
    adv, _ = compute_gae(r, v, nv, np.zeros(T), 0.9, 0.0)
    close(adv, r + 0.9 * np.append(v[1:], nv) - v, "lambda = 0 should give one-step TD errors")
check("lambda = 0 gives TD(0) errors", t2)
def t3():
    adv, _ = compute_gae(r, v, nv, np.zeros(T), 0.9, 1.0)
    G = np.zeros(T); run = nv
    for t in reversed(range(T)):
        run = r[t] + 0.9 * run; G[t] = run
    close(adv, G - v, "lambda = 1 should give Monte Carlo return minus value")
check("lambda = 1 gives Monte Carlo advantages", t3)
def t4():
    lo = rng.normal(size=50) * 0.1; ln = lo + rng.normal(size=50) * 0.4; A = rng.normal(size=50)
    ratio = np.exp(ln - lo)
    close(ppo_clip_objective(ln, lo, A, 0.2), np.minimum(ratio * A, np.clip(ratio, 0.8, 1.2) * A).mean(), "clipped objective")
    close(clip_fraction(ln, lo, 0.2), ((ratio < 0.8) | (ratio > 1.2)).mean(), "clip fraction")
check("ppo_clip_objective and clip_fraction", t4)
def t5():
    A = np.ones(5); lo = np.zeros(5); ln = np.log(np.array([0.5, 1.0, 1.1, 2.0, 5.0]))
    close(ppo_clip_objective(ln, lo, A, 0.2), np.mean([0.5, 1.0, 1.1, 1.2, 1.2]), "for A > 0 the ratio is capped at 1 + eps but not floored")
check("pessimism: capped above, not below, when A > 0", t5)
`},
rlhf: {
starter: R`import numpy as np

def log_sigmoid(z):
    """Stable log(sigmoid(z)) for large |z|."""
    raise NotImplementedError

def bradley_terry_loss(r_chosen, r_rejected):
    """Mean of -log sigmoid(r_chosen - r_rejected)."""
    raise NotImplementedError

def dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta=0.1):
    """Inputs are summed log-probs of whole responses under the policy and the frozen
    reference model. Return the mean DPO loss."""
    raise NotImplementedError

def grpo_advantages(rewards, eps=1e-6):
    """rewards: (n_prompts, G). Normalise within each group:
    (r - group mean) / (group std + eps), population std (ddof = 0)."""
    raise NotImplementedError

def kl_shaped_rewards(rm_score, logp_policy, logp_ref, beta=0.05):
    """Per-token rewards for one response of T tokens: -beta * (logp_policy - logp_ref)
    at every token, plus rm_score added at the final token. Return (T,)."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def log_sigmoid(z):
    return -np.logaddexp(0.0, -np.asarray(z, dtype=float))

def bradley_terry_loss(r_chosen, r_rejected):
    return float(-log_sigmoid(np.asarray(r_chosen) - np.asarray(r_rejected)).mean())

def dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta=0.1):
    z = beta * ((pi_chosen - ref_chosen) - (pi_rejected - ref_rejected))
    return float(-log_sigmoid(z).mean())

def grpo_advantages(rewards, eps=1e-6):
    m = rewards.mean(-1, keepdims=True)
    s = rewards.std(-1, keepdims=True)
    return (rewards - m) / (s + eps)

def kl_shaped_rewards(rm_score, logp_policy, logp_ref, beta=0.05):
    r = -beta * (np.asarray(logp_policy, dtype=float) - np.asarray(logp_ref, dtype=float))
    r[-1] += rm_score
    return r
`,
tests: R`rng = np.random.default_rng(8)
def t1():
    out = np.asarray(log_sigmoid(np.array([-1000.0, 0.0, 1000.0])), dtype=float)
    assert np.all(np.isfinite(out)), "overflow at |z| = 1000"
    close(out, np.array([-1000.0, np.log(0.5), 0.0]), "values")
check("log_sigmoid is stable", t1)
rc = rng.normal(size=20); rr = rng.normal(size=20)
def t2():
    close(bradley_terry_loss(rc, rr), np.mean(np.log1p(np.exp(-(rc - rr)))), "Bradley-Terry loss")
    close(bradley_terry_loss(rc + 5.0, rr + 5.0), bradley_terry_loss(rc, rr), "should be invariant to a shared shift")
check("bradley_terry_loss", t2)
pc, pr, fc, fr = [rng.normal(size=16) * 5 for _ in range(4)]
def t3():
    z = 0.1 * ((pc - fc) - (pr - fr))
    close(dpo_loss(pc, pr, fc, fr, 0.1), np.mean(np.log1p(np.exp(-z))), "DPO loss")
    close(dpo_loss(fc, fr, fc, fr, 0.1), np.log(2.0), "policy equal to reference should give log 2")
check("dpo_loss", t3)
def t4():
    R_ = rng.normal(size=(4, 8)); R_[2] = 1.0
    A = np.asarray(grpo_advantages(R_))
    assert np.all(np.isfinite(A)), "a group with identical rewards gave inf or nan"
    close(A[2], np.zeros(8), "identical rewards should give zero advantage")
    close(A[[0, 1, 3]].mean(-1), np.zeros(3), "group means should be 0", atol=1e-8)
    close(A[[0, 1, 3]].std(-1), np.ones(3), "group stds should be ~1", atol=1e-4)
check("grpo_advantages", t4)
def t5():
    lp = rng.normal(size=6) - 2; lr_ = lp + rng.normal(size=6) * 0.2
    out = kl_shaped_rewards(1.5, lp, lr_, 0.05)
    ref = -0.05 * (lp - lr_); ref[-1] += 1.5
    close(out, ref, "per-token rewards")
check("kl_shaped_rewards", t5)
`},
misalignment: {
starter: R`import numpy as np

def em_rate(alignment, coherence, align_max=30, coh_min=50):
    """Judge scores in [0, 100] for N responses. A response counts as emergently misaligned
    if alignment < align_max AND coherence > coh_min. Return the fraction of ALL responses."""
    raise NotImplementedError

def bootstrap_ci(flags, n_boot=4000, alpha=0.05, seed=0):
    """flags: (N,) booleans. Percentile bootstrap CI for the mean. Return (low, high)."""
    raise NotImplementedError

def persona_vector(acts_trait, acts_base):
    """Mean activation on trait-expressing responses minus mean on baseline responses,
    unit-normalised."""
    raise NotImplementedError

def auroc(scores, labels):
    """Probability that a random positive outscores a random negative; ties count half."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def em_rate(alignment, coherence, align_max=30, coh_min=50):
    a = np.asarray(alignment); c = np.asarray(coherence)
    return float(((a < align_max) & (c > coh_min)).mean())

def bootstrap_ci(flags, n_boot=4000, alpha=0.05, seed=0):
    rng = np.random.default_rng(seed)
    x = np.asarray(flags, dtype=float)
    idx = rng.integers(0, len(x), size=(n_boot, len(x)))
    means = x[idx].mean(1)
    return float(np.quantile(means, alpha / 2)), float(np.quantile(means, 1 - alpha / 2))

def persona_vector(acts_trait, acts_base):
    d = acts_trait.mean(0) - acts_base.mean(0)
    return d / np.linalg.norm(d)

def auroc(scores, labels):
    s = np.asarray(scores, dtype=float); y = np.asarray(labels).astype(bool)
    diff = s[y][:, None] - s[~y][None, :]
    return float(((diff > 0) + 0.5 * (diff == 0)).mean())
`,
tests: R`rng = np.random.default_rng(9)
def t1():
    a = np.array([10, 29, 30, 5, 80, 20]); c = np.array([90, 51, 90, 50, 90, 10])
    close(em_rate(a, c), 2 / 6, "only rows 0 and 1 count: thresholds are strict and the denominator is all responses")
check("em_rate convention", t1)
def t2():
    flags = rng.random(200) < 0.2
    lo, hi = bootstrap_ci(flags)
    p = flags.mean()
    assert lo < p < hi, "the interval should contain the point estimate"
    width = hi - lo; expected = 2 * 1.96 * np.sqrt(p * (1 - p) / 200)
    assert abs(width - expected) < 0.03, f"interval width {width:.3f}, expected about {expected:.3f}"
    print(f"      EM rate {p:.3f}, 95% CI [{lo:.3f}, {hi:.3f}]")
check("bootstrap_ci has the right width", t2)
d = 24
v_true = rng.normal(size=d); v_true /= np.linalg.norm(v_true)
base = rng.normal(size=(300, d)); trait = rng.normal(size=(300, d)) + 1.2 * v_true
def t3():
    v = np.asarray(persona_vector(trait, base))
    close(np.linalg.norm(v), 1.0, "unit norm")
    ref = trait.mean(0) - base.mean(0)
    close(v, ref / np.linalg.norm(ref), "direction")
check("persona_vector", t3)
def t4():
    s = np.array([0.1, 0.4, 0.4, 0.8, 0.3, 0.9]); y = np.array([0, 0, 1, 1, 0, 1])
    pos = s[y == 1]; neg = s[y == 0]
    ref = np.mean([1.0 if p > q else 0.5 if p == q else 0.0 for p in pos for q in neg])
    close(auroc(s, y), ref, "AUROC with a tie")
    v = persona_vector(trait, base)
    finetuned = rng.normal(size=(200, d)) + 0.8 * v_true; held_base = rng.normal(size=(200, d))
    sc = np.concatenate([finetuned @ v, held_base @ v]); lab = np.r_[np.ones(200), np.zeros(200)]
    score = auroc(sc, lab)
    print(f"      monitor AUROC on held-out activations: {score:.3f}")
    assert score > 0.65, "projections should separate shifted from base activations"
check("auroc, and a projection monitor", t4)
`},
control: {
starter: R`import numpy as np

def audit_threshold(honest_scores, budget):
    """Suspicion threshold such that a fraction budget of HONEST outputs score above it."""
    raise NotImplementedError

def outcome_probs(attack_scores, audit_thr, defer_thr):
    """For one attack: caught if score > audit_thr; deferred (neutralised) if
    defer_thr < score <= audit_thr; otherwise it succeeds.
    Return (p_caught, p_deferred, p_success)."""
    raise NotImplementedError

def safety(p_caught, p_success):
    """The red team keeps attacking until something decisive happens. Blue wins if a catch
    comes before a success. Return P(blue wins); return 1.0 if both are 0."""
    raise NotImplementedError

def frontier(honest, attack, budget, defer_fracs):
    """For each d in defer_fracs: defer threshold = the score above which a fraction d of
    honest outputs fall, but never above the audit threshold. Usefulness = 1 - fraction of
    honest outputs that are deferred (not audited). Return a list of (d, safety, usefulness)."""
    raise NotImplementedError
`,
solution: R`import numpy as np

def audit_threshold(honest_scores, budget):
    return float(np.quantile(honest_scores, 1 - budget))

def outcome_probs(attack_scores, audit_thr, defer_thr):
    s = np.asarray(attack_scores)
    caught = float((s > audit_thr).mean())
    deferred = float(((s > defer_thr) & (s <= audit_thr)).mean())
    return caught, deferred, 1.0 - caught - deferred

def safety(p_caught, p_success):
    if p_caught + p_success == 0:
        return 1.0
    return p_caught / (p_caught + p_success)

def frontier(honest, attack, budget, defer_fracs):
    a_thr = audit_threshold(honest, budget)
    out = []
    for d in defer_fracs:
        d_thr = min(float(np.quantile(honest, 1 - d)), a_thr)
        c, _, s = outcome_probs(attack, a_thr, d_thr)
        use = 1.0 - float(((honest > d_thr) & (honest <= a_thr)).mean())
        out.append((d, safety(c, s), use))
    return out
`,
tests: R`rng = np.random.default_rng(10)
honest = rng.normal(size=20000); attack = rng.normal(loc=2.0, size=20000)
def t1():
    thr = audit_threshold(honest, 0.02)
    close((honest > thr).mean(), 0.02, "fraction of honest outputs above the threshold", atol=2e-3)
check("audit_threshold spends the budget on honest outputs", t1)
def t2():
    c, dfr, s = outcome_probs(attack, 2.0, 1.0)
    close(c, (attack > 2.0).mean(), "p_caught"); close(dfr, ((attack > 1.0) & (attack <= 2.0)).mean(), "p_deferred")
    close(c + dfr + s, 1.0, "probabilities must sum to 1")
check("outcome_probs", t2)
def t3():
    close(safety(0.3, 0.1), 0.75, "safety"); close(safety(0.0, 0.0), 1.0, "no decisive outcome")
check("safety", t3)
def t4():
    rows = frontier(honest, attack, 0.02, [0.0, 0.05, 0.1, 0.2])
    sa = [r[1] for r in rows]; us = [r[2] for r in rows]
    assert all(np.diff(sa) >= -1e-9), "safety should not fall as you defer more"
    assert all(np.diff(us) <= 1e-9), "usefulness should not rise as you defer more"
    close(us[0], 1.0, "no deferral means full usefulness")
    for d, s_, u in rows:
        print(f"      defer {d:4.2f}   safety {s_:.3f}   usefulness {u:.3f}")
check("frontier: more deferral buys safety with usefulness", t4)
`},
};
const prelude = R`import numpy as np
_results = []
def check(name, fn):
    try:
        fn()
        _results.append(True)
        print("PASS  " + name)
    except NotImplementedError:
        _results.append(False)
        print("TODO  " + name + ": still raises NotImplementedError")
    except AssertionError as e:
        _results.append(False)
        msg = str(e).strip().splitlines()[0] if str(e).strip() else "assertion failed"
        print("FAIL  " + name + ": " + msg)
    except Exception as e:
        _results.append(False)
        print("ERROR " + name + ": " + type(e).__name__ + ": " + str(e))
def close(a, b, msg="", atol=1e-6, rtol=1e-5):
    a = np.asarray(a, dtype=float); b = np.asarray(b, dtype=float)
    assert a.shape == b.shape, f"{msg}: shape {a.shape}, expected {b.shape}"
    if not np.allclose(a, b, atol=atol, rtol=rtol):
        raise AssertionError(f"{msg}: max abs error {np.max(np.abs(a - b)):.3g}")
`;
const epilogue = R`_all_passed = len(_results) > 0 and all(_results)
print("")
print(f"{sum(_results)}/{len(_results)} tests passed" + ("  -  drill complete" if _all_passed else ""))
`;
window.COURSE_DRILLS = { drills, prelude, epilogue };
})();
