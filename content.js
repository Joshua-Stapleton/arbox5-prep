/* ARBOx5 prep course: the course text. Rendered by app.js.
   Readings live in refs.js, quiz questions in quizzes.js, drill code in drills.js.
   Text fields may hold simple HTML (<b>, <i>, <code>), KaTeX in $...$, and citations as [[refkey]].
   Station fields, in the order a station page shows them:
     words  terms first defined on this station: w word, d definition, al other forms to match in text
     c      concept notes: h heading, t text
     hooks  memory aids: k kind (see kinds below), h the hook itself, t how to use it
     cards  flashcards: q question, a answer
     drill  title and intro (the code is in drills.js); explain (prompt and rubric); stretch */
(() => {
const R = String.raw;

const kinds = {
  rule:     'Rule of thumb',
  mnemonic: 'Mnemonic',
  picture:  'Picture it',
  number:   'Number to know',
  trap:     'Common mistake',
  check:    'Self-check'
};

const stations = [
/* ------------------------------------------------------------------ 0 */
{ id:'start', n:0, track:'found', short:['Start','here'], title:'Start here: the big picture, and how to learn it', arena:[], hours:2,
  why:'This page explains in plain words what ARBOx covers and the few ideas everything else builds on. It also sets out the study method the rest of the course uses: short definitions, memory hooks, and testing yourself instead of rereading.',
  words:[
   {w:'ARBOx', d:R`Alignment Research Bootcamp Oxford. A two-week, full-time course in Oxford run by the Oxford AI Safety Initiative (OAISI): lectures in the morning, pair programming in the afternoon, a mini project at the end.`},
   {w:'ARENA', d:R`Alignment Research Engineer Accelerator. A free set of coding exercises for AI safety engineering, written as notebooks with tests. ARBOx teaches a shortened version of it.`},
   {w:'language model', d:R`A neural network that reads a sequence of tokens and, at every position, outputs a score for each possible next token. GPT-2 and Claude are language models.`, al:['language models']},
   {w:'token', d:R`A chunk of text that the model treats as one unit: usually a word or part of a word, often including a leading space. GPT-2 has 50,257 different tokens; " Paris" is one of them. Rule of thumb: a token is about three-quarters of an English word, so 100 words is about 130 tokens.`, al:['tokens']},
   {w:'vocabulary', d:R`The fixed list of all tokens a model knows. Its size is called d_vocab (50,257 for GPT-2).`},
   {w:'transformer', d:R`The network design behind GPT-2 and almost every current language model. It is a stack of layers of two kinds: attention layers, which move information between positions, and MLP layers, which process each position on its own.`, al:['transformers']},
   {w:'mechanistic interpretability', d:R`Working out how a trained network computes a behaviour, by finding which internal parts are responsible and what each one does. Often shortened to "mech interp".`, al:['interpretability','mech interp']},
   {w:'alignment', d:R`Making an AI system's goals and behaviour match what its developers intend, including in situations they did not test.`},
   {w:'reinforcement learning', d:R`Training by trial and reward: the model acts, gets a score, and is updated to make high-scoring actions more likely. Shortened to RL.`, al:['RL']},
   {w:'RLHF', d:R`Reinforcement learning from human feedback. First train a reward model to predict which of two responses people prefer, then use RL to make the language model produce responses the reward model scores highly.`},
   {w:'retrieval practice', d:R`Testing yourself: recalling an answer from memory before looking at it. One of the two study techniques with the strongest evidence [[dunlosky13]].`},
   {w:'spaced repetition', d:R`Reviewing something at growing intervals (for example after 1, 3, 7 and 14 days), so each review happens shortly before you would forget it. The Recall page schedules your flashcards this way.`}
  ],
  c:[
   {h:'What ARBOx teaches', t:R`The last published version, ARBOx4, had five parts over two weeks [[arbox4]]: (1) build GPT-2 small, a 124-million-parameter language model from 2019, from scratch; (2) use interpretability techniques, such as steering vectors, to look inside models; (3) replicate a recent alignment result, which for ARBOx4 was emergent misalignment; (4) a short introduction to reinforcement learning and RLHF; (5) a mini project. ARBOx5's syllabus is not public yet, so this course follows ARBOx4 and the ARENA chapters it draws on [[arena1]].`},
   {h:'A language model, step by step', t:R`(1) The text is split into tokens. (2) Each token is turned into a vector of numbers (768 numbers in GPT-2 small). (3) The vectors pass through a stack of layers; each layer adds something to each vector. (4) At the end, each position's vector is turned into one score for every token in the vocabulary. These scores are called logits. (5) Softmax turns the logits into probabilities for the next token. Training adjusts the weights so that the token that actually came next gets a high probability.`},
   {h:'What interpretability researchers do', t:R`There are three basic activities. <b>Look</b>: record the numbers inside the model as it runs (its activations) and find patterns. <b>Intervene</b>: change some of those numbers during a run and see how the output changes. <b>Read weights</b>: analyse the trained weight matrices directly. Most claims in this course have the form "component X causes behaviour Y", and the strongest evidence for them comes from intervening.`},
   {h:'What RLHF is for', t:R`Pretraining (predicting the next token of internet text) produces a model that continues text. RLHF and related methods turn it into an assistant that follows instructions. They also create new problems, such as models that find ways to score highly without doing what people wanted. Studying those problems is a large part of alignment research.`},
   {h:'How this course is organised', t:R`Each station has the same parts, in this order. <b>Words</b>: every new term, defined before it is used; on the page, terms with a dotted underline can be clicked for their definition. <b>Concepts</b>: the ideas, in order. <b>Remember it</b>: memory hooks, rules of thumb and common mistakes. <b>Quiz</b>, then a <b>Drill</b> (Python that runs in this page), then an <b>Explain-back</b>, where you write the idea in your own words. Readings are on the right. The Recall page turns every station's words and key facts into flashcards.`},
   {h:'How to study this material', t:R`A large review of study techniques found two with strong evidence across many kinds of material: <b>practice testing</b> (retrieving answers from memory) and <b>distributed practice</b> (spreading study out over days). Rereading and highlighting did poorly, and the keyword mnemonic was rated low mainly because it only helps with narrow kinds of material such as word lists [[dunlosky13]]. So use mnemonics for lists, names and numbers, and use testing and spacing for everything. Researchers who use flashcards to learn new fields recommend one small fact per card, phrased so you must actually recall it [[nielsen18]] [[matuschak20]].`}
  ],
  hooks:[
   {k:'rule', h:'Test, do not reread', t:R`After each section, close it and write the main points from memory. Then check. The effort of recalling is what strengthens the memory [[dunlosky13]].`},
   {k:'rule', h:'One sentence and one example', t:R`For every new word, say a one-sentence definition and one concrete example. If you cannot do both, look it up in Words before moving on.`},
   {k:'number', h:'Review after 1, 3, 7 and 14 days', t:R`The Recall page schedules cards on roughly this pattern. Ten minutes a day is enough.`},
   {k:'mnemonic', h:'Interpretability has three verbs: look, intervene, read weights', t:R`When you read a paper, ask which of the three it did. Claims that rest only on looking are the weakest.`},
   {k:'check', h:'The two-minute explain-back', t:R`After each station, explain its main idea out loud for two minutes without notes. The places where you start to wave your hands are the gaps.`},
   {k:'rule', h:'Predict before you run', t:R`Before running a cell or opening a plot, write down what you expect to see. When you are wrong you learn more, and you notice it.`}
  ],
  cards:[
   {q:'What were the five parts of ARBOx4?', a:'Build GPT-2 small; interpretability techniques such as steering vectors; replicate an alignment result (emergent misalignment); a short RL and RLHF introduction; a mini project.'},
   {q:'What does a language model output at each position?', a:'One score (logit) per vocabulary token; softmax turns them into next-token probabilities.'},
   {q:'Which two study techniques have the strongest evidence?', a:'Practice testing (retrieval) and distributed practice (spacing).'},
   {q:'The three basic activities of interpretability?', a:'Look at activations, intervene on activations, read weights.'},
   {q:'Pretraining versus RLHF: what does each teach?', a:'Pretraining: predict the next token of internet text. RLHF: produce responses a learned model of human preferences scores highly.'}
  ],
  read:[
   {r:'arbox4', core:true, n:'The call for ARBOx4: format and curriculum.', m:10},
   {r:'tb_gpt', core:true, n:'A visual overview of what a GPT does, with no code. Good first exposure.', m:30},
   {r:'dunlosky13', core:false, n:'The introduction and the sections on practice testing and distributed practice.', m:40},
   {r:'nielsen18', core:false, n:'How one researcher uses flashcards to learn new fields.', m:30},
   {r:'matuschak20', core:false, n:'How to write flashcards that work.', m:30}
  ],
  drill:{ title:'NumPy warm-up', intro:R`Five small functions you will need in every later drill. Python and NumPy run inside this page, so press Run tests to check your answers; the first run downloads Python (about 10 MB). The second test uses a square input on purpose: it is the case where using the wrong axis gives wrong numbers without an error.`},
  explain:{p:'In about 150 words, explain to a friend outside AI what ARBOx teaches and why each part (building a model, looking inside it, RLHF, replicating a misalignment result) is useful for AI safety.',
   rubric:['Building a model: you need to know the parts before you can study them','Interpretability: finding which internal parts cause a behaviour, by recording and changing activations','RLHF: how assistants are trained, and where problems such as gaming the reward come from','Replication: turning a paper\'s claim into a careful measurement of your own']},
  stretch:'Write five flashcards of your own about your current research, in the style Matuschak recommends (one fact each, phrased so you must recall it), and review them daily for a week using a flashcard app such as Anki.'
},
/* ------------------------------------------------------------------ 1 */
{ id:'tensors', n:1, track:'found', short:['Tensors','& hooks'], title:'Tensors, einsum, einops and hooks', arena:['0.0 Prerequisites'], hours:5,
  why:'ARBOx afternoons are spent writing PyTorch code in pairs. Most bugs in that code are shape bugs: an axis in the wrong order, or a mean taken over the wrong axis. This station covers the tools for handling shapes, and hooks, which are how you read and change the inside of a model while it runs.',
  words:[
   {w:'tensor', d:R`An array of numbers with any number of axes. A vector is a tensor with one axis, a matrix has two. PyTorch tensors work like NumPy arrays, but can also run on a GPU and keep track of gradients.`, al:['tensors']},
   {w:'shape', d:R`The size of each axis of a tensor. A batch of 8 sequences of 10 tokens, each token a vector of 768 numbers, has shape (8, 10, 768).`, al:['shapes']},
   {w:'axis', d:R`One of the directions you can index a tensor along (also called a dimension). Axis 0 is the first; axis −1 is the last.`, al:['axes']},
   {w:'batch', d:R`Several independent examples processed at once, stacked along the first axis. The batch axis is usually called b or batch.`},
   {w:'broadcasting', d:R`NumPy's and PyTorch's rule for combining tensors of different shapes. Line the shapes up from the right; in each column the sizes must be equal, or one of them must be 1 (that axis is copied to match).`},
   {w:'einsum', d:R`Short for Einstein summation. A function that multiplies tensors and sums over axes, described by a string of axis letters. <code>np.einsum("ij,jk->ik", A, B)</code> is matrix multiplication.`},
   {w:'einops', d:R`A small Python library for reshaping tensors with readable patterns. <code>rearrange(x, "b p (h e) -> b p h e", h=12)</code> splits the last axis into 12 groups.`},
   {w:'activation', d:R`Any value computed inside the network while it runs on an input: the output of a layer, an attention pattern, a neuron's value.`, al:['activations']},
   {w:'forward pass', d:R`One run of the network from input to output.`},
   {w:'hook', d:R`A function attached to a point inside the model that runs every time the model passes that point. It can record the activation there (read) or return a replacement (write).`, al:['hooks']},
   {w:'TransformerLens', d:R`A Python library that loads GPT-2 and other open models with a named hook at every activation. ARENA's interpretability exercises use it [[tlens]].`},
   {w:'nnsight', d:R`Another library for reading and changing activations, which works with any PyTorch model. ARENA uses it in the steering exercises [[nnsight]].`},
   {w:'logit', d:R`An unnormalised score. A model outputs one logit per vocabulary token; softmax turns them into probabilities.`, al:['logits']},
   {w:'softmax', d:R`Turns scores into probabilities: take $e^{x_i}$ for each score and divide by the total, $p_i = e^{x_i}/\sum_j e^{x_j}$. All outputs are positive and they sum to 1.`},
   {w:'mask', d:R`A way of hiding some entries: before a softmax, set the scores you want ignored to a large negative number so their probability becomes about 0.`}
  ],
  c:[
   {h:'Shapes and axis names', t:R`Write the shape of every tensor next to it as a comment, using names rather than numbers: <code># (batch, pos, d_model)</code>. The names used throughout ARENA are <i>batch</i>, <i>pos</i> (position in the sequence), <i>d_model</i> (the length of each token's vector: 768 in GPT-2 small), <i>n_heads</i>, <i>d_head</i> and <i>d_vocab</i>. When a line of code changes a shape, the comment tells you, and your pair partner, what it should have become.`},
   {h:'Broadcasting, and how it hides bugs', t:R`To add a vector of shape (4,) to a matrix of shape (3, 4), NumPy lines the shapes up from the right and copies the vector along the missing axis. The danger: suppose <code>x</code> has shape (4, 4) and you want to subtract each row's mean. <code>x.mean(1)</code> has shape (4,), and <code>x - x.mean(1)</code> runs without error, but subtracts row i's mean from <i>column</i> i. Writing <code>x.mean(1, keepdims=True)</code> gives shape (4, 1), which lines up correctly. The bug only stays silent because both axes have size 4, so test with sizes that all differ (2, 3, 5, 7) [[np_broadcast]].`},
   {h:'einsum in three steps', t:R`(1) Give every axis of every input a letter. (2) After the arrow, write the letters you want in the output, in the order you want them. (3) Any letter that appears in the inputs but not in the output is multiplied and summed over. Examples: <code>"ij,jk->ik"</code> is a matrix product (j is summed); <code>"i,i->"</code> is a dot product; <code>"ij->ji"</code> is a transpose; <code>"bpd,hde->bphe"</code> projects every position into every head (d is summed) [[rockt18]].`},
   {h:'einops: rearrange, reduce, repeat', t:R`<code>rearrange</code> reorders, splits or merges axes by name: <code>"b p (h e) -> b p h e"</code> splits the last axis into h groups of size e. <code>reduce(x, "b p d -> b d", "mean")</code> averages over positions. <code>repeat</code> copies along a new axis. If the sizes do not fit the pattern, einops raises an error instead of silently producing the wrong shape [[einops]] [[einops_basics]].`},
   {h:'Softmax without overflow, and masking', t:R`$e^{1000}$ overflows to infinity. Subtracting the largest score from every score first does not change the softmax (the common factor cancels) and keeps every exponent at or below 0. To stop the model using some positions, set their scores to a large negative number such as $-10^5$ before the softmax. $-\infty$ also works, unless every entry in a row is masked, in which case it gives NaN. Loss functions such as cross-entropy should be given logits, not probabilities, so they can do the same trick internally.`},
   {h:'Hooks', t:R`In plain PyTorch, <code>layer.register_forward_hook(fn)</code> makes <code>fn(module, input, output)</code> run each time the layer runs; if <code>fn</code> returns a tensor, it replaces the output. TransformerLens gives every activation a name, such as <code>"blocks.3.attn.hook_z"</code>. <code>model.run_with_cache(tokens)</code> records all of them in one run, and <code>model.run_with_hooks(tokens, fwd_hooks=[(name, fn)])</code> runs the model with your function attached at that name [[tlens]]. A hook you forget to remove keeps changing every later run, so use the context-manager form or call <code>model.reset_hooks()</code>.`}
  ],
  hooks:[
   {k:'rule', h:'In einsum, letters that disappear are summed', t:R`In <code>"bqhe,bkhe->bhqk"</code>, the letter e is in both inputs but not the output, so it is summed: a dot product over e. Every other letter is kept, in the output's order.`},
   {k:'mnemonic', h:'Broadcasting: right-align, then 1 stretches', t:R`Write the two shapes right-aligned, one above the other. Column by column: equal sizes are fine, a 1 is stretched, anything else is an error. Missing axes on the left count as 1.`},
   {k:'trap', h:'Equal sizes hide shape bugs', t:R`If two axes have the same size, a mean or subtraction along the wrong one will run without error. Test with sizes like 2, 3, 5 and 7, so mistakes crash.`},
   {k:'rule', h:'Reduce, then combine? Keep the axis', t:R`Whenever you take a mean or sum and then subtract or divide by it, keep the reduced axis as size 1: <code>keepdims=True</code> in NumPy, <code>keepdim=True</code> in PyTorch.`},
   {k:'number', h:'768 = 12 × 64', t:R`GPT-2 small: d_model 768, split into 12 heads of 64. When a shape contains 768, 64, 12, 3072 or 50257, you know which axis it is.`},
   {k:'rule', h:'Read a hook name like an address', t:R`<code>blocks.3.attn.hook_z</code> = block (layer) 3, then attention, then the activation called z. <code>blocks.5.hook_resid_post</code> = the residual stream after block 5.`},
   {k:'trap', h:'Subtract the max before exp', t:R`$\mathrm{softmax}(x) = \mathrm{softmax}(x - \max x)$, so the subtraction is free and prevents overflow.`}
  ],
  cards:[
   {q:R`What does <code>np.einsum("ij,jk->ik", A, B)</code> compute?`, a:'The matrix product A @ B.'},
   {q:'The einsum string for the dot product of two vectors?', a:R`<code>"i,i->"</code>`},
   {q:'The einsum string for a batch of matrix products, a of shape (b, i, j) and c of shape (b, j, k)?', a:R`<code>"bij,bjk->bik"</code>`},
   {q:'The broadcasting rule in one line?', a:'Line shapes up from the right; in each column the sizes must match or one must be 1.'},
   {q:'GPT-2 small: d_model, n_heads, d_head?', a:'768, 12, 64.'},
   {q:'How does a TransformerLens hook replace an activation?', a:'The hook function returns the new tensor.'},
   {q:'Why mask with −1e5 rather than −∞?', a:'If a whole row is masked, −∞ gives NaN after softmax; a large finite negative does not.'}
  ],
  read:[
   {r:'rockt18', core:true, n:'Work through the examples by hand. About 20 minutes.', m:25},
   {r:'arena0', core:true, n:'Do 0.0 Prerequisites. If einsum is already easy for you, stop after an hour.', m:120},
   {r:'tlens', core:true, n:'Getting started and the Main Demo. Focus on how activations are named.', m:60},
   {r:'arena_repo', core:true, n:'Clone it and run the install script on the laptop you will bring.', m:30},
   {r:'einops_basics', core:false, n:'The first tutorial only.', m:30},
   {r:'np_broadcast', core:false, n:'The rules section.', m:15},
   {r:'nnsight', core:false, n:'The walkthrough, so the steering exercises are not your first contact.', m:30}
  ],
  drill:{ title:'einsum and einops practice', intro:R`Nine helpers in two parts. Part 1 has four pieces of every attention layer; write the first two with <code>np.einsum</code>. Part 2 has five reshaping jobs, each to be done with the einops function its description names (<code>rearrange</code>, <code>reduce</code> or <code>repeat</code>); the tests check that you used it. The comment at the top of the code lists what each axis letter means, and the tests compare your answers with slow, explicit loops.`},
  explain:{p:'Explain to a pair partner how one einsum computes every head\'s attention scores at once, and why the mask is applied before the softmax rather than after.',
   rubric:['Gives the pattern: queries (batch, query, head, d_head) and keys (batch, key, head, d_head) into scores (batch, head, query, key), summing over d_head','Divides by the square root of d_head','Masking after the softmax leaves rows that no longer sum to 1; masking before gives future positions a weight of about zero','Mentions the choice between −∞ and a large negative number when a whole row is masked']},
  stretch:'Make a shape reference for yourself: load GPT-2 small in TransformerLens, run one sentence with run_with_cache, and print the name and shape of every recorded activation. Next to each, write what its axes mean. Keep it open during ARBOx.'
},
/* ------------------------------------------------------------------ 2 */
{ id:'gpt2', n:2, track:'found', short:['Build','GPT-2'], title:'Build GPT-2 small from scratch', arena:['1.1 Transformers from scratch'], hours:8,
  why:'ARBOx starts by building GPT-2 small (ARENA 1.1). If you have built it once before you arrive, the first days are review, and you can spend the time on the questions that interest you.',
  words:[
   {w:'embedding', d:R`A table with one learned vector per token. Looking up a token id gives its row: a vector of d_model numbers. The table is called $W_E$.`, al:['embeddings','embedding matrix']},
   {w:'positional embedding', d:R`A learned vector for each position (0 to 1023 in GPT-2), added to the token's embedding so the model can tell word order. Called $W_{pos}$.`, al:['positional embeddings']},
   {w:'residual stream', d:R`The running vector at each position that every layer reads from and adds its output to. Shape (batch, pos, d_model). At the end it is a sum of the embeddings and every layer's output.`},
   {w:'block', d:R`One layer of a transformer: an attention sub-layer followed by an MLP sub-layer. GPT-2 small has 12 blocks.`, al:['blocks']},
   {w:'attention head', d:R`A unit inside an attention layer. For each position it decides which earlier positions to look at and what information to copy from them. GPT-2 small has 12 heads per layer.`, al:['attention heads','head','heads']},
   {w:'query, key, value', d:R`Three vectors each position computes from its residual stream, one set per head. A position's query is compared with every earlier position's key; the results become weights for averaging those positions' values.`, al:['queries','keys']},
   {w:'attention pattern', d:R`For one head, a table of weights with one row per query position and one column per key position. Each row sums to 1.`, al:['attention patterns']},
   {w:'causal mask', d:R`A mask that stops each position from attending to later positions, so the model cannot see the tokens it is trying to predict.`},
   {w:'MLP', d:R`Multi-layer perceptron: here, two linear layers with a nonlinearity (GELU) between them, applied to each position separately. 3072 hidden units in GPT-2 small.`, al:['MLPs']},
   {w:'LayerNorm', d:R`Rescales each position's vector to mean 0 and standard deviation 1, then multiplies by a learned weight and adds a learned bias. Written LN.`},
   {w:'unembedding', d:R`The final matrix, $W_U$, that turns each position's last residual vector into one logit per vocabulary token. Shape (d_model, d_vocab).`},
   {w:'cross-entropy loss', d:R`Minus the log of the probability the model gave to the correct next token, averaged over positions. Measured in nats when using natural logs.`, al:['cross-entropy']},
   {w:'QK circuit', d:R`$W_Q W_K^\top$ for one head: the part that decides where the head looks.`},
   {w:'OV circuit', d:R`$W_V W_O$ for one head: the part that decides what the head copies and how it writes it into the residual stream.`},
   {w:'KV cache', d:R`When generating one token at a time, a store of every layer's past keys and values, so they are not recomputed for each new token.`}
  ],
  c:[
   {h:'The forward pass, step by step', t:R`(1) Input token ids, shape (batch, pos). (2) Embed: $x = W_E[\text{token}] + W_{pos}[\text{position}]$, shape (batch, pos, 768). (3) Twelve times: $x \leftarrow x + \mathrm{Attn}(\mathrm{LN}(x))$, then $x \leftarrow x + \mathrm{MLP}(\mathrm{LN}(x))$. (4) A final LayerNorm. (5) Logits $= \mathrm{LN}(x)\,W_U$, shape (batch, pos, 50257). Putting LayerNorm at the start of each sub-layer, as here, is called pre-LN; it is one of the changes GPT-2 made to the original transformer [[radford19]].`},
   {h:'The residual stream is a sum', t:R`Every sub-layer adds its output to $x$; nothing is overwritten. So the final residual stream equals the embeddings plus the output of every attention layer plus the output of every MLP. Later stations rely on this: because it is a sum, you can ask how much each piece contributed to the answer [[elhage21]].`},
   {h:'Attention, one head', t:R`For each position, compute a query $q = xW_Q$, a key $k = xW_K$ and a value $v = xW_V$, each of size $d_{head} = 64$. The score between query position i and key position j is $q_i \cdot k_j / \sqrt{d_{head}}$. Mask the scores for $j > i$, take a softmax over j to get the attention pattern, use it to average the values, and multiply by $W_O$ to map back to 768 numbers. The layer's output is the sum of its 12 heads' outputs [[tb_attn]].`},
   {h:'QK and OV', t:R`You can multiply out each head's weights into two 768 × 768 matrices. $W_{QK} = W_Q W_K^\top$ decides which positions attend to which. $W_{OV} = W_V W_O$ decides what is read from the attended position and what is written. Each has rank at most 64. Interpretability papers describe heads in these two terms [[elhage21]].`},
   {h:'The MLP', t:R`$\mathrm{MLP}(x) = \mathrm{GELU}(xW_{in} + b_{in})W_{out} + b_{out}$, applied to each position separately. MLPs hold about two-thirds of the parameters outside the embeddings, but they cannot move information between positions; only attention does that.`},
   {h:'Training and generating text', t:R`Training minimises cross-entropy on the next token. Guessing uniformly over 50,257 tokens gives $\ln 50257 \approx 10.8$ nats; a trained GPT-2 small gets about 3.1 on web text. To generate, repeatedly sample a token and append it. Temperature divides the logits (lower is more deterministic); top-k samples from the k most likely tokens; top-p samples from the smallest set of most likely tokens whose probabilities add up to p. A KV cache makes generation fast by keeping past keys and values.`}
  ],
  hooks:[
   {k:'mnemonic', h:'"Embed, then twelve times norm-attend, norm-MLP, then norm, unembed"', t:R`Say it as a rhythm. Each "norm-attend" and "norm-MLP" step adds its result back into x: $x = x + \ldots$`},
   {k:'rule', h:'QK chooses where to look, OV chooses what to copy', t:R`Every circuit description in the papers you will read uses these two words. QK: which earlier position to read from. OV: what to take from it and where to write it.`},
   {k:'rule', h:'Only attention moves information between positions', t:R`MLPs work on each position alone. If information got from token 3 to token 9, an attention head carried it.`},
   {k:'number', h:'12, 768, 12, 64, 3072', t:R`GPT-2 small: 12 layers, d_model 768, 12 heads, d_head 64, d_mlp 3072. Also: 1024-token context, 50,257 tokens, 124M parameters.`},
   {k:'number', h:'ln 50257 ≈ 10.8 nats', t:R`The loss of a uniform guess. A freshly initialised model should start near 10.8; if it starts far above, the initialisation is wrong. Trained GPT-2 small is around 3.1.`},
   {k:'rule', h:'Divide scores by √d_head', t:R`Dot products of random 64-dimensional vectors have variance about 64. Dividing by $\sqrt{64} = 8$ brings it back to about 1, so the softmax does not start out almost one-hot [[vaswani17]].`},
   {k:'trap', h:'Mask before the softmax, not after', t:R`Masking after the softmax leaves rows that no longer sum to 1.`}
  ],
  cards:[
   {q:'GPT-2 small: layers, d_model, heads, d_head, d_mlp, context, vocabulary?', a:'12, 768, 12, 64, 3072, 1024, 50,257.'},
   {q:'A pre-LN block in two lines?', a:'x = x + attn(LN(x)); x = x + mlp(LN(x)).'},
   {q:'Which component moves information between positions?', a:'Only attention heads.'},
   {q:'What does a KV cache store, and why not queries?', a:'Past keys and values for every layer and head. Past queries are never needed again.'},
   {q:'Loss of a uniform guess over GPT-2\'s vocabulary?', a:'ln 50257 ≈ 10.8 nats.'},
   {q:'The largest possible rank of one GPT-2 small head\'s OV matrix?', a:'64, the head dimension.'},
   {q:'What is top-p sampling?', a:'Sample from the smallest set of most likely tokens whose probabilities add up to at least p.'}
  ],
  read:[
   {r:'tb_attn', core:true, n:'A visual explanation of queries, keys and values. Watch before ARENA 1.1 if attention is not yet clear.', m:30},
   {r:'arena1', core:true, n:'Do 1.1 Transformers from scratch completely, including sampling and the training loop.', m:420},
   {r:'elhage21', core:true, n:'The summary, the overview of the residual stream, and the one-layer section. Dense; read slowly.', m:90},
   {r:'illustrated', core:false, n:'Diagrams of self-attention, if you want another angle.', m:30},
   {r:'karpathy23', core:false, n:'Only if you want to see a GPT built line by line first.', m:120},
   {r:'radford19', core:false, n:'Section 2.3 only.', m:20},
   {r:'vaswani17', core:false, n:'Section 3.2, for the attention formula.', m:20},
   {r:'annotated', core:false, n:'If you learn best from code next to text.', m:60}
  ],
  drill:{ title:'Causal multi-head attention', intro:R`Write LayerNorm, softmax and a full causal attention layer. The weights are stored the way TransformerLens stores them, with one matrix per head: <code>W_Q</code> has shape (n_heads, d_model, d_head). The tests compare your layer with a slow per-head version and check that no position can see later positions.`},
  explain:{p:'Walk through one forward pass of GPT-2 small for a single sentence, saying the shape of every tensor from token ids to logits.',
   rubric:['Token plus position embeddings give a 768-number vector per position','Pre-LN blocks: x + attn(LN(x)) then x + mlp(LN(x)); 12 heads of size 64; MLP width 3072','Causal mask; each head\'s output is mapped back to 768 numbers and the heads are summed','Final LayerNorm, unembedding to 50,257 logits, cross-entropy against the next token']},
  stretch:'Load the real GPT-2 small weights into your own model and check that your logits match TransformerLens\'s to within 1e-4. Then add a KV cache and measure tokens per second with and without it.'
},
/* ------------------------------------------------------------------ 3 */
{ id:'lenses', n:3, track:'interp', short:['Lenses','& DLA'], title:'Logit lens and direct logit attribution', arena:['1.2 Intro to mech interp (first half)'], hours:5,
  why:'Because the residual stream is a sum of pieces, you can ask how much each piece pushed the model towards its answer. This station covers the two simplest ways to do that. Most interpretability projects use one of them in their first hour.',
  words:[
   {w:'component', d:R`Anything whose output is added to the residual stream: the embeddings, one attention head, or one MLP layer.`, al:['components']},
   {w:'cache', d:R`In TransformerLens, the dictionary of every activation recorded during one run, returned by <code>run_with_cache</code>. <code>cache["pattern", 0]</code> holds layer 0's attention patterns.`, nolink:true},
   {w:'logit lens', d:R`Applying the final LayerNorm and the unembedding to the residual stream at an earlier layer, to see what the model would predict if it stopped there [[nostalgebraist20]].`},
   {w:'tuned lens', d:R`A logit lens with a small learned linear map for each layer, trained so that the layer's decoded prediction matches the model's final prediction. This makes early layers readable [[belrose23]].`},
   {w:'logit difference', d:R`The logit of the correct answer minus the logit of a wrong alternative, for example logit(" Mary") − logit(" John"). The standard measure of how strongly the model prefers the right answer.`},
   {w:'direct logit attribution', d:R`Splitting the logit difference into one contribution per component, using the fact that the residual stream is a sum. Shortened to DLA.`, al:['DLA']},
   {w:'ablation', d:R`Removing a component's contribution to see what changes. Zero ablation sets its output to zero; mean ablation replaces it with its average output over many inputs; resample ablation uses its output on a different input.`, al:['ablate','ablating','ablations']},
   {w:'direct effect', d:R`What a component's output does through the straight path to the logits, ignoring its influence on later layers. DLA measures this.`},
   {w:'total effect', d:R`Everything a component's output changes, including through later layers. Measured by ablation or patching.`},
   {w:'self-repair', d:R`When a component is ablated, later components partly make up for it, so the measured drop is smaller than the component's normal contribution [[mcgrath23]].`},
   {w:'BOS', d:R`Beginning-of-sequence token, placed at position 0. Heads with nothing useful to do often put their attention there.`}
  ],
  c:[
   {h:'Recording activations', t:R`<code>logits, cache = model.run_with_cache(tokens)</code> gives every activation by name: <code>cache["resid_post", 5]</code> is the residual stream after block 5; <code>cache["z", 9]</code> is each layer-9 head's output before $W_O$. By default TransformerLens folds each LayerNorm's learned weight and bias into the next weight matrices when it loads a model, so the decompositions below come out cleanly [[tlens]].`},
   {h:'The logit lens', t:R`Take the residual stream after layer $\ell$, apply the final LayerNorm and the unembedding, $\mathrm{LN}(x_\ell)W_U$, and look at the top tokens. This shows what the model would predict if it stopped at layer $\ell$ [[nostalgebraist20]]. In GPT-2 it works well for the later layers and poorly for early ones, partly because nothing trained the early layers to be read this way. The tuned lens adds a learned translator per layer to fix this [[belrose23]].`},
   {h:'Direct logit attribution in four steps', t:R`(1) Choose the answer direction $u = W_U[:, \text{correct}] - W_U[:, \text{wrong}]$; the dot product of the final (normalised) residual with $u$ is the logit difference. (2) Take each component's output at the final position. (3) Apply the final LayerNorm to each piece the way it was applied to the whole: subtract the piece's own mean, then divide by the same scale $\sigma$, measured on the real, full residual stream. (4) Dot each result with $u$. The numbers add up exactly to the model's logit difference.`},
   {h:'Why freezing the scale makes it exact', t:R`LayerNorm does two things. Subtracting the mean is linear: the mean of a sum is the sum of the means. Dividing by the standard deviation is not linear, because $\sigma$ depends on the whole vector. If you treat $\sigma$ as a fixed number taken from the real run, the whole map from components to logits becomes linear, so the contributions add up.`},
   {h:'What DLA does not tell you', t:R`DLA measures only the direct path to the logits. A head can matter mainly through later layers, which DLA misses. And if you ablate a component, later components may compensate (self-repair), so the drop can be smaller than its DLA [[mcgrath23]]. GPT-2's head 10.7 suppresses tokens that already appear in the context, and is a well-studied example of both [[mcdougall23]].`},
   {h:'Ablations and attention patterns', t:R`Zero ablation gives the model a value it never sees in normal use, so it can break things for unrelated reasons. Mean or resample ablation is usually a fairer test. When you plot attention patterns (ARENA uses the circuitsvis library), learn the common shapes: previous-token heads make a stripe just below the diagonal; many heads put most of their attention on BOS when they have nothing to do; duplicate-token heads attend to earlier copies of the current token.`}
  ],
  hooks:[
   {k:'mnemonic', h:'DLA is "centre, freeze, dot"', t:R`Centre each component (subtract its mean), freeze the LayerNorm scale from the full residual stream, dot with the answer direction.`},
   {k:'rule', h:'Every DLA number is a dot product with W_U[:, right] − W_U[:, wrong]', t:R`If you remember the answer direction, you can rebuild the method from scratch.`},
   {k:'check', h:'The contributions must add up to the real logit difference', t:R`After any DLA, sum the contributions and compare with the model's actual logit difference. If they disagree, you forgot to centre or used the wrong scale.`},
   {k:'trap', h:'Direct effect is not total effect', t:R`A large DLA number says this component's output points at the answer. It does not say that removing the component would cost that much.`},
   {k:'rule', h:'Zero is not "off"', t:R`A head's output is never zero in normal use. Prefer mean ablation or resample ablation, which keep the activation in a range the model has seen.`},
   {k:'picture', h:'The logit lens stops the model early and asks for its guess', t:R`Imagine pausing at layer 6 and forcing an answer. Early guesses are poor partly because those layers were never trained to be read like this.`}
  ],
  cards:[
   {q:'What does the logit lens apply to an intermediate residual stream?', a:'The final LayerNorm, then the unembedding.'},
   {q:'Why must DLA freeze the final LayerNorm scale?', a:'Dividing by the standard deviation is the only non-linear step. With it fixed from the real run, the logits are linear in each component, so contributions add up exactly.'},
   {q:'The answer direction for " Mary" against " John"?', a:'W_U[:, Mary] − W_U[:, John].'},
   {q:'Zero ablation versus mean ablation?', a:'Zero sets the output to 0, a value never seen in normal use. Mean replaces it with its average output over a dataset.'},
   {q:'What is self-repair?', a:'Later components compensate when one is ablated, so ablation understates that component\'s normal contribution.'},
   {q:'Direct effect versus total effect?', a:'Direct: through the straight path to the logits. Total: including everything it changes in later layers.'}
  ],
  read:[
   {r:'arena1', core:true, n:'1.2 Intro to mech interp: the sections on TransformerLens, caching, direct logit attribution and attention patterns.', m:180},
   {r:'nostalgebraist20', core:true, n:'The original logit lens post. Mostly figures; about 20 minutes.', m:20},
   {r:'nanda_glossary', core:true, n:'Skim once. Come back whenever a lecture uses a term you cannot define in one sentence.', m:45},
   {r:'belrose23', core:false, n:'Sections 1 to 3.', m:40},
   {r:'mcgrath23', core:false, n:'The main result and what it means for ablations.', m:30},
   {r:'mcdougall23', core:false, n:'What a complete explanation of one head looks like.', m:45}
  ],
  drill:{ title:'Direct logit attribution, exactly', intro:R`Split a logit difference into one number per component so that the numbers add up to the model's answer. Here the model is reduced to a list of component vectors that sum to the residual stream. The tricky part is the LayerNorm: subtract each component's own mean, and divide by the scale of the full residual stream.`},
  explain:{p:'Explain why direct logit attribution adds up exactly once the final LayerNorm scale is frozen, and name two things DLA cannot tell you.',
   rubric:['Subtracting the mean is linear; only dividing by the standard deviation is not','Freezing that scale from the real run makes the logit difference a sum over components','DLA misses indirect effects through later layers','DLA misses compensation (self-repair), so the direct effect is not the ablation effect']},
  stretch:'Pythia is a family of open models from EleutherAI with trained tuned lenses available. On "The Eiffel Tower is in the city of", find the first layer at which " Paris" is the top guess under the logit lens and under the tuned lens, and write two sentences on why they differ.'
},
/* ------------------------------------------------------------------ 4 */
{ id:'induction', n:4, track:'interp', short:['Induction','heads'], title:'Induction heads and composition', arena:['1.2 Intro to mech interp (second half)'], hours:6,
  why:'Induction heads are the best-understood circuit in language models: two attention heads in different layers that together let a model continue a pattern it saw earlier in the text. They teach you how heads in different layers work together, which you need for the IOI circuit in the next station.',
  words:[
   {w:'circuit', d:R`A small set of components, and the connections between them, that together carry out one behaviour.`, al:['circuits']},
   {w:'previous-token head', d:R`An attention head in which each position attends to the position just before it, copying "the token before me was X" into the current position.`, al:['previous-token heads']},
   {w:'induction head', d:R`An attention head that, at a token A, attends to the token that came right after an earlier A, and copies it. It completes patterns of the form "… A B … A" with B.`, al:['induction heads']},
   {w:'composition', d:R`A later head using an earlier head's output. It is called Q-, K- or V-composition depending on whether the earlier output enters the later head's queries, keys or values.`, al:['K-composition','Q-composition','V-composition']},
   {w:'in-context learning', d:R`Predicting later tokens better by using information from earlier in the same text, without any change to the weights.`},
   {w:'phase change', d:R`A sudden change during training. Here, the short period in which induction heads form.`},
   {w:'repeated random tokens', d:R`A test input: a random sequence of tokens followed by the same sequence again. Only a model that copies from earlier in the context can predict the second half.`},
   {w:'Pythia', d:R`A family of open language models from EleutherAI, released with saved checkpoints from throughout training, so you can study how things develop.`}
  ],
  c:[
   {h:'The pattern induction completes', t:R`Suppose a text contains "Mr Dursley" early on, and later "Mr D". An induction head predicts "ursley". In general: if the text contains A followed by B, then the next time A appears, predict B. Two heads do this together [[olsson22]].`},
   {h:'How the two heads connect', t:R`Step 1, in an early layer: a previous-token head at the position of B attends to A, and writes "the token before me was A" into B's residual stream. Step 2, in a later layer: at the second A, an induction head's query asks "which position has 'the token before me was A'?". The key at B's position matches, because of step 1, so the head attends to B. Its OV circuit copies B into the output. The earlier head's output is used by the later head's <i>keys</i>, so this is K-composition [[elhage21]].`},
   {h:'The repeated-random-tokens test', t:R`Feed $[\mathrm{BOS}] + r + r$, where r is n random tokens. Loss is high on the first copy, since random tokens are unpredictable, and drops sharply on the second, where copying works. In the attention patterns, a previous-token head shows a stripe one below the main diagonal (offset −1). An induction head shows a stripe at offset $-(n-1)$: the token after the first occurrence of the current token is $n-1$ positions back.`},
   {h:'Reading it from the weights', t:R`Multiply a head's weights through the embedding and unembedding: the full OV circuit $W_E W_V W_O W_U$ is a vocabulary-by-vocabulary matrix that says "if the head attends to token s, how much does it raise the logit of token t". A copying head has a large positive diagonal. ARENA has you check this for induction heads, check that the previous-token head's QK circuit prefers the position just before, and measure how strongly the two compose.`},
   {h:'When they form during training', t:R`In many models induction heads appear suddenly, early in training. At the same moment, in-context learning improves sharply and the training loss curve shows a visible bump. Olsson et al. use this coincidence, along with interventions, to argue that induction heads produce much of in-context learning [[olsson22]].`}
  ],
  hooks:[
   {k:'mnemonic', h:'"Find the last A, copy what came next"', t:R`That sentence is the whole induction algorithm. The previous-token head prepares the lookup; the induction head does the copy.`},
   {k:'rule', h:'Induction uses K-composition', t:R`The previous-token head labels each position with "the token before me", and that label is what the induction head's keys are matched on. Keys are the labels being looked up, so K.`},
   {k:'number', h:'Stripes at −1 and at −(n−1)', t:R`On $[\mathrm{BOS}] + r + r$ with n random tokens: previous-token heads at offset −1, induction heads at −(n−1). With n = 50 that is −49.`},
   {k:'check', h:'Derive the offset instead of memorising it', t:R`Token j of the second copy is at position $n+1+j$. The token after its first occurrence is at $2+j$. The difference is $n-1$.`},
   {k:'picture', h:'Positive diagonal copies; negative diagonal suppresses', t:R`In a head's full OV circuit, a bright positive diagonal means "attending to token t raises t". A negative diagonal is the sign of a copy-suppression head.`}
  ],
  cards:[
   {q:'What does an induction head do on "… A B … A"?', a:'At the second A it attends to B and copies it, raising the logit of B.'},
   {q:'Which kind of composition connects a previous-token head and an induction head?', a:'K-composition.'},
   {q:'Where is the induction stripe on [BOS] + r + r with n random tokens?', a:'At diagonal offset −(n−1).'},
   {q:'How do Olsson et al. define the in-context learning score?', a:'Loss on the 500th token of a context minus loss on the 50th, averaged over examples.'},
   {q:'The main evidence that induction heads drive in-context learning?', a:'They form in a sudden phase change at the same time as in-context learning improves, with a bump in the loss curve.'}
  ],
  read:[
   {r:'olsson22', core:true, n:'The key concepts section, Arguments 1 and 2, and the definition of the in-context learning score.', m:90},
   {r:'elhage21', core:true, n:'The two-layer attention-only section, on composition.', m:60},
   {r:'arena1', core:true, n:'Finish 1.2: finding induction heads, hooks, and reading circuits from weights.', m:240},
   {r:'nanda23grok', core:false, n:'A second fully understood circuit, if you want one (ARENA 1.5.2).', m:60}
  ],
  drill:{ title:'Find the induction heads', intro:R`You are given attention patterns for every head, as a NumPy array, from a run on repeated random tokens. Score each head for previous-token behaviour and for induction behaviour, then find the two heads that were planted in the data.`},
  explain:{p:'Explain how a two-layer, attention-only transformer implements induction: which head uses which head\'s output, and what each head\'s QK and OV circuits do.',
   rubric:['Layer-0 previous-token head: QK attends to the position before; OV writes that token\'s identity into the current position','Layer-1 induction head uses K-composition: its keys carry the previous-token information, so the query for A matches the position after the earlier A','Its OV circuit copies the token it attends to (positive diagonal)','A test: repeated random tokens, the −(n−1) stripe, or ablating the previous-token head']},
  stretch:'Using Pythia-160m\'s public training checkpoints, find when induction heads appear: plot the best head\'s induction score and the in-context learning score against training step.'
},
/* ------------------------------------------------------------------ 5 */
{ id:'patching', n:5, track:'interp', short:['Patching','& IOI'], title:'Activation patching and the IOI circuit', arena:['1.4.1 Indirect object identification'], hours:8,
  why:'Activation patching is the standard way to test whether a component causes a behaviour, and the IOI paper is the best-known circuit found with it. ARBOx has used IOI as its replication exercise. This station explains the method, the two directions you can run it in, and what each result shows and does not show.',
  words:[
   {w:'IOI', d:R`Indirect object identification: completing "When Mary and John went to the store, John gave a drink to" with " Mary". Mary is the indirect object (IO); John, who appears twice, is the subject (S).`},
   {w:'clean run', d:R`The run on the input that produces the behaviour you are studying.`},
   {w:'corrupted run', d:R`The run on a minimally changed input that does not produce the behaviour, for example with the names changed.`, al:['corrupted']},
   {w:'activation patching', d:R`Run the model on one input, but replace one activation with its value from the other input, and measure how the output changes.`, al:['patching','patch','patches']},
   {w:'denoising', d:R`Patching clean activations into the corrupted run. A large recovery means the component is sufficient to bring back the behaviour.`},
   {w:'noising', d:R`Patching corrupted activations into the clean run. A large drop means the component is necessary for the behaviour.`},
   {w:'metric', d:R`The number you measure after patching, usually the logit difference, rescaled so that 0 is the corrupted level and 1 is the clean level.`},
   {w:'path patching', d:R`Patching in which the changed activation is allowed to affect only one chosen later component, to test one specific connection.`},
   {w:'attribution patching', d:R`Estimating every patch at once from gradients (a first-order Taylor approximation). Costs two forward passes and one backward pass [[nanda_atp]].`},
   {w:'name mover head', d:R`In IOI, a late head that attends to the IO name and copies it to the output.`, al:['name mover heads','name movers']},
   {w:'S-inhibition head', d:R`In IOI, a head that passes on "S appears twice", which stops the name movers attending to S.`, al:['S-inhibition heads']},
   {w:'faithfulness, completeness, minimality', d:R`The IOI paper's three tests of a circuit: it reproduces the model's behaviour on its own; it leaves nothing important out; every part of it matters.`}
  ],
  c:[
   {h:'The setup: clean, corrupted, metric', t:R`Use a clean prompt ("When Mary and John went to the store, John gave a drink to", answer " Mary") and a corrupted one that changes the answer, for example with different names. Measure the logit difference $m = \mathrm{logit}_{IO} - \mathrm{logit}_{S}$, and rescale every patching result as $\frac{m_{patched} - m_{corr}}{m_{clean} - m_{corr}}$, so 0 means the patch did nothing and 1 means it restored everything [[zhang23]]. The head named 9.9 means layer 9, head 9.`},
   {h:'Denoising and noising answer different questions', t:R`Denoising (clean values into the corrupted run) finds components that are <i>sufficient</i> to restore the behaviour. Noising (corrupted values into the clean run) finds components that are <i>necessary</i> for it. They can disagree. If two heads do the same job, noising either one barely hurts, because the other covers for it, while denoising either one alone may restore a lot [[heimersheim24]].`},
   {h:'The IOI circuit, from the output backwards', t:R`Name mover heads (9.6, 9.9, 10.0) at the final position attend to the IO name and copy it to the logits. S-inhibition heads (7.3, 7.9, 8.6, 8.10) bring the information "S appears twice" to the final position, where it reduces the name movers' attention to S. That information comes from duplicate-token and induction heads at the second S. Negative name movers (10.7, 11.10) push against the answer, and backup name movers take over when the name movers are ablated. In total 26 heads in seven classes, checked for faithfulness, completeness and minimality [[wang22]].`},
   {h:'Path patching', t:R`Ordinary activation patching measures a component's total effect through every later path. Path patching lets the change reach only one chosen place, for example the name movers' queries, and holds everything else fixed. This is how the IOI authors showed that S-inhibition heads act on the name movers' queries rather than on the logits directly.`},
   {h:'Attribution patching, and its limits', t:R`Instead of running one patch per component, approximate them all with a gradient: $\Delta m \approx (a_{clean} - a_{corr}) \cdot \nabla_a m$, with the gradient taken on the corrupted run [[nanda_atp]]. It is a straight-line approximation, so it fails where the metric bends sharply, such as attention softmaxes that are nearly saturated [[kramar24]]. ACDC automates finding circuits by pruning connections [[conmy23]], and a gradient version of it is much cheaper [[syed23]]. Two warnings: patching a single direction can work by switching on a pathway the model does not normally use [[makelov23]], and self-repair can hide components [[mcgrath23]].`}
  ],
  hooks:[
   {k:'mnemonic', h:'Denoise: does it suffice? Noise: is it needed?', t:R`D with D, N with N. Denoising puts clean values into the corrupted run and tests sufficiency. Noising puts corrupted values into the clean run and tests necessity.`},
   {k:'rule', h:'Rescale every patching result to 0–1', t:R`$(m_{patched} - m_{corr})/(m_{clean} - m_{corr})$. Raw logit differences cannot be compared across prompts; rescaled ones can.`},
   {k:'mnemonic', h:'IOI backwards: movers copy, inhibitors steer, duplicates notice', t:R`Name movers copy the IO name. S-inhibition heads steer them away from S. Duplicate-token and induction heads notice that S appeared twice. Explain it from the output backwards.`},
   {k:'number', h:'"Nines and ten move names; sevens and eights inhibit"', t:R`Name movers 9.6, 9.9, 10.0. S-inhibition 7.3, 7.9, 8.6, 8.10. Negative name movers 10.7 and 11.10.`},
   {k:'picture', h:'Attribution patching is a tangent line', t:R`It assumes the metric changes in a straight line with the activation. Trust it for small changes; check large ones, and anything that passes through a saturated softmax, with real patching.`},
   {k:'trap', h:'Probabilities saturate; use logit difference', t:R`A probability of 0.99 can hardly go up, so effects look tiny. Logit difference has no ceiling, and effects on it add up more nearly linearly.`}
  ],
  cards:[
   {q:'Denoising tests ___; noising tests ___.', a:'Sufficiency; necessity.'},
   {q:'The rescaled patching metric?', a:'(m_patched − m_corr) / (m_clean − m_corr).'},
   {q:'What do name mover heads do?', a:'At the final position they attend to the IO name and copy it to the logits.'},
   {q:'What do S-inhibition heads do?', a:'Bring "S appears twice" to the final position, which reduces the name movers\' attention to S (through their queries).'},
   {q:'The attribution patching approximation?', a:'Δm ≈ (a_clean − a_corr) · ∂m/∂a, with the gradient taken on the corrupted run.'},
   {q:'The IOI paper\'s three tests of a circuit?', a:'Faithfulness, completeness, minimality.'}
  ],
  read:[
   {r:'heimersheim24', core:true, n:'The whole guide. Short, and it answers most "what does this patching result mean" questions.', m:60},
   {r:'wang22', core:true, n:'Sections 1 to 3 and Figure 2; skim the evaluation section.', m:120},
   {r:'arena1', core:true, n:'1.4.1 IOI up to and including path patching. The paper-replication sections are the ARBOx version of this station.', m:360},
   {r:'zhang23', core:false, n:'How the corruption method and the metric change the conclusions.', m:40},
   {r:'nanda_atp', core:false, n:'The intuition behind attribution patching.', m:30},
   {r:'makelov23', core:false, n:'Read before you claim a direction is "the" feature.', m:40},
   {r:'conmy23', core:false, n:'The ACDC algorithm.', m:40},
   {r:'kramar24', core:false, n:'Where attribution patching goes wrong.', m:40}
  ],
  drill:{ title:'Activation versus attribution patching', intro:R`A small function stands in for "the rest of the network": it turns an activation into a metric. Patch each head's slice one at a time (the exact method), then estimate all of them at once with one gradient (attribution patching), and see where the two disagree.`},
  explain:{p:'Explain the IOI circuit starting from the final token and working backwards. Then describe the experiment that shows a head is an S-inhibition head rather than a name mover.',
   rubric:['Name movers at the final position attend to the IO name and copy it to the logits','S-inhibition heads at the final position carry "S appears twice", which reduces the name movers\' attention to S through their queries','Duplicate-token and induction heads at the second S detect the repeated name','Path patching from the head into the name movers\' queries (with little direct effect on the logits), and its attention to the second S']},
  stretch:'Run path patching for the name mover heads on three new prompt templates (a different verb, an extra clause between the names and the answer). Report which heads keep their role, with rescaled effects and one figure.'
},
/* ------------------------------------------------------------------ 6 */
{ id:'probes', n:6, track:'interp', short:['Probes &','steering'], title:'Linear probes and steering vectors', arena:['1.3.1 Linear probes','1.3.2 Function vectors and steering'], hours:7,
  why:'A probe asks whether a concept can be read from a layer\'s activations. A steering vector asks whether pushing activations in one direction changes the model\'s behaviour. ARBOx4 listed steering vectors among its core techniques. Both results are easy to over-interpret, so this station spends time on what each one shows.',
  words:[
   {w:'direction', d:R`A vector in activation space. Taking the dot product of an activation with a unit-length direction gives one number: how much of that direction the activation contains.`, al:['directions']},
   {w:'linear probe', d:R`A simple linear classifier, usually logistic regression, trained on a model's activations to predict a label such as "this statement is true".`, al:['probe','probes','linear probes']},
   {w:'logistic regression', d:R`A linear classifier: $p(y = 1) = \sigma(w \cdot x + b)$, trained by minimising cross-entropy. $\sigma$ is the sigmoid, $1/(1 + e^{-z})$.`},
   {w:'difference of means', d:R`The direction from the average activation of one class to the average of the other: $\bar x_{1} - \bar x_{0}$. The simplest probe and the simplest steering vector. Also called mass-mean.`},
   {w:'steering vector', d:R`A direction added to the residual stream during a forward pass to change the model's behaviour, for example to make it more positive or more likely to refuse.`, al:['steering vectors','steering']},
   {w:'contrastive pairs', d:R`Two prompts that differ only in the property you care about. Averaging the difference in their activations over many pairs gives a steering vector.`},
   {w:'CAA', d:R`Contrastive activation addition: a steering vector averaged over many contrastive multiple-choice pairs, taken at the answer token [[rimsky23]].`},
   {w:'function vector', d:R`A vector built from a few attention heads' average outputs that makes a model perform a task, such as giving antonyms, without any examples in the prompt [[todd23]].`, al:['function vectors']},
   {w:'directional ablation', d:R`Removing a direction from activations: $x \leftarrow x - (x \cdot \hat r)\,\hat r$, where $\hat r$ is a unit vector.`},
   {w:'selectivity', d:R`Probe accuracy on the real task minus accuracy on a control task with random labels. Low selectivity means the probe is learning the task itself rather than reading it from the model [[hewitt19]].`},
   {w:'concept erasure', d:R`Changing activations so that no linear probe can recover a concept [[belrose23leace]].`}
  ],
  c:[
   {h:'A probe shows information is present, not that it is used', t:R`If a probe can read "true or false" from layer 12 with 95% accuracy, the information, or something correlated with it, is linearly readable there [[alain16]]. That does not show the model uses that direction to produce its outputs. Report the accuracy of the same probe on random labels (selectivity) [[hewitt19]], compare with simple baselines, and test use with an intervention. Difference-of-means directions tend to generalise better and to matter more under intervention than logistic-regression directions [[marks23]].`},
   {h:'Steering by adding a vector', t:R`Add $\alpha v$ to the residual stream at layer $\ell$, at some or all positions. ActAdd builds $v$ from a single pair of prompts, such as "Love" minus "Hate" [[turner23]]. CAA averages over hundreds of contrastive multiple-choice pairs [[rimsky23]]. Try a range of layers and strengths, and always measure the side effects (for example, perplexity on ordinary text) next to the behaviour you wanted.`},
   {h:'Function vectors', t:R`Give a model a few examples of a task, such as antonyms ("hot: cold, big: small, fast:"). A handful of attention heads carry the information "the task is antonyms". Averaging those heads' outputs over many such prompts gives a vector that, added to a prompt with no examples, makes the model do the task [[todd23]]. ARENA 1.3.2 replicates this with nnsight.`},
   {h:'Removing a direction', t:R`To remove direction $\hat r$ (unit length), subtract each activation's component along it: $x \leftarrow x - (x \cdot \hat r)\hat r$, at every layer and position. Arditi et al. took the difference of means between harmful and harmless instructions. Removing that direction stopped 13 open chat models from refusing, and adding it made them refuse harmless requests [[arditi24]].`},
   {h:'Linear erasure and its limits', t:R`If the two classes have the same mean activation, no linear classifier can do better than always guessing the more common class. For two classes, removing the difference-of-means direction makes the means equal [[belrose23leace]]. Differences in spread can remain, so a non-linear probe may still succeed.`}
  ],
  hooks:[
   {k:'rule', h:'Probe = can be read. Steer or ablate = is used.', t:R`A probe result supports "the information is present". Only an intervention, adding or removing the direction and watching behaviour change, supports "the model uses it".`},
   {k:'rule', h:'Start with difference of means', t:R`Mean of one class minus mean of the other. One line of code, often generalises better than logistic regression [[marks23]], and is a strong baseline for steering [[wu25]].`},
   {k:'mnemonic', h:'Removing a direction: subtract the shadow', t:R`$(x \cdot \hat r)\hat r$ is the shadow of $x$ on $\hat r$. Subtract it, and what is left has no component along $\hat r$.`},
   {k:'check', h:'Always run the random-label control', t:R`Train the same probe on shuffled labels. If it also scores well, the probe is doing the work, not the model.`},
   {k:'rule', h:'Sweep layer and strength; report the cost', t:R`Steering usually works in a band of middle layers and a range of strengths. For each setting, report the target behaviour and a side-effect measure.`},
   {k:'trap', h:'Linear erasure can leave non-linear traces', t:R`After you remove the mean difference, a linear probe falls to chance, but a non-linear probe may still find the concept.`}
  ],
  cards:[
   {q:'How do you remove unit direction r̂ from activation x?', a:'x − (x · r̂) r̂.'},
   {q:'The difference-of-means direction?', a:'mean(X[y = 1]) − mean(X[y = 0]), usually scaled to unit length.'},
   {q:'What does selectivity measure?', a:'Probe accuracy on the task minus accuracy on a random-label control task.'},
   {q:'What did Arditi et al. find about refusal?', a:'One difference-of-means direction controls it: removing it stops refusal; adding it makes the model refuse harmless requests.'},
   {q:'How is a CAA steering vector built?', a:'Average the residual-stream difference at the answer token over many contrastive multiple-choice pairs.'},
   {q:'What is a function vector?', a:'The summed average outputs of a few attention heads that make the model perform a task with no examples in the prompt.'}
  ],
  read:[
   {r:'arena1', core:true, n:'1.3.2 Function vectors and model steering, in full; 1.3.1 Linear probes if time allows.', m:300},
   {r:'marks23', core:true, n:'The sections on mass-mean (difference-of-means) probes and on interventions.', m:60},
   {r:'arditi24', core:true, n:'The method and the results across models.', m:60},
   {r:'rimsky23', core:true, n:'How the contrastive dataset is built, and the sweep over layers.', m:40},
   {r:'todd23', core:false, n:'How the heads are chosen.', m:40},
   {r:'turner23', core:false, n:'The original activation addition paper.', m:30},
   {r:'hewitt19', core:false, n:'Selectivity and control tasks.', m:30},
   {r:'belrose23leace', core:false, n:'The equal-means result.', m:40},
   {r:'wu25', core:false, n:'The baselines any steering claim should beat.', m:30}
  ],
  drill:{ title:'Probe, then erase', intro:R`The "activations" here are synthetic: a concept is hidden along one direction. Find it with difference of means, train a logistic-regression probe by gradient descent, then remove the direction and check that a newly trained probe drops to chance.`},
  explain:{p:'A linear probe for "truth" is 95% accurate at layer 12. Argue whether the model uses that direction, and design the experiment that would convince a sceptical reviewer.',
   rubric:['Separates "readable" from "used": the probe may be reading something correlated','Uses controls or baselines (random labels, other layers, difference of means against logistic regression)','A causal test: steer along or remove the direction and measure the change in behaviour on held-out statements','Checks generalisation across datasets and against confounds such as sentence length or negation']},
  stretch:'For one concept (refusal or sentiment), plot probe accuracy by layer and steering effect by layer for the same model on the same axes. Do the peaks match?'
},
/* ------------------------------------------------------------------ 7 */
{ id:'saes', n:7, track:'interp', short:['SAEs &','transcoders'], title:'Superposition, SAEs and transcoders', arena:['1.3.3 Interpretability with SAEs','1.5.4 Superposition and SAEs'], hours:8,
  why:'Individual neurons in language models usually respond to many unrelated things, which makes them hard to interpret. Sparse autoencoders (SAEs) and transcoders try to find better units. They are a large part of current interpretability work, and how useful they are is still debated.',
  words:[
   {w:'feature', d:R`A property of the input that the model represents internally, such as "this text is French" or "this token is part of a name".`, al:['features']},
   {w:'neuron', d:R`One hidden unit of an MLP layer: one of the 3072 values after the nonlinearity in GPT-2 small.`, al:['neurons']},
   {w:'polysemantic', d:R`Responding to several unrelated features. Most neurons in language models are polysemantic.`},
   {w:'superposition', d:R`Representing more features than there are dimensions, by giving each feature a direction that is nearly, but not exactly, at right angles to the others. It works when few features are active at the same time [[elhage22]].`},
   {w:'sparse', d:R`Mostly zeros. A sparse code has only a few active units for each input.`},
   {w:'sparse autoencoder', d:R`A network with one wide hidden layer, trained to reconstruct activations while keeping most hidden units at zero. Each hidden unit is a candidate feature. Shortened to SAE.`, al:['SAE','SAEs','sparse autoencoders']},
   {w:'latent', d:R`One hidden unit of an SAE or transcoder.`, al:['latents']},
   {w:'L0', d:R`The average number of latents active (non-zero) per input. Lower is sparser.`},
   {w:'L1 penalty', d:R`A loss term equal to the sum of absolute values. The classic way to push latents towards zero.`},
   {w:'FVU', d:R`Fraction of variance unexplained: the reconstruction's squared error divided by the total squared deviation of the activations from their mean. 0 is perfect.`},
   {w:'dead latent', d:R`A latent that never activates on the data.`, al:['dead latents']},
   {w:'TopK SAE', d:R`An SAE that keeps only the k largest latents for each input and sets the rest to zero, so sparsity is set directly [[gao24]].`},
   {w:'transcoder', d:R`Like an SAE, but trained to predict an MLP layer's output from that layer's input, so it can stand in for the MLP [[dunefsky24]].`, al:['transcoders']},
   {w:'feature absorption', d:R`A general latent (say, "starts with S") fails to fire on some inputs because a more specific latent (say, "the word snake") has taken over that part of its direction [[chanin24]].`, al:['absorption']},
   {w:'Neuronpedia', d:R`A website for browsing SAE and transcoder latents across open models, with example texts that activate each one [[neuronpedia]].`},
   {w:'Gemma Scope', d:R`A set of open SAEs and transcoders from Google DeepMind for every layer of the Gemma 2 models [[lieberum24]].`},
   {w:'SAELens', d:R`A Python library for loading, training and analysing SAEs [[saelens]].`}
  ],
  c:[
   {h:'Superposition', t:R`A layer with 768 dimensions can have only 768 directions at exact right angles, but it can fit many more that are nearly at right angles. If features are sparse, so that only a few are active at once, the small overlaps rarely cause trouble, and a nonlinearity such as ReLU can filter out the small interference. Toy models show this happening, with sudden changes in how many features get stored as sparsity and importance vary [[elhage22]]. Polysemantic neurons are what you would expect to see as a result.`},
   {h:'Sparse autoencoders', t:R`An SAE encodes an activation $x$ into a much wider, sparse vector of latents and decodes it back: $f = \mathrm{ReLU}\big((x - b_{dec})W_{enc} + b_{enc}\big)$ and $\hat x = f\,W_{dec} + b_{dec}$. It is trained to make $\hat x$ close to $x$ while keeping $f$ sparse: loss $= \|x - \hat x\|^2 + \lambda \sum_i f_i \|W_{dec,i}\|$, where the second term is an L1 penalty weighted by each decoder row's length [[bricken23]] [[templeton24]]. TopK SAEs set sparsity directly [[gao24]]; JumpReLU SAEs learn a threshold per latent [[rajamanoharan24]]. Gemma Scope provides open SAEs for every layer of Gemma 2 [[lieberum24]]. For a plain-language picture of what SAE features look like, see Anthropic's summary [[anthropic_mind]].`},
   {h:'How to judge an SAE', t:R`Sparsity and accuracy trade off, so compare SAEs as a curve of L0 against reconstruction quality, not as single numbers. The most important quality measure is the model's own loss when you replace the activation with the SAE's reconstruction. Also track dead latents. Two known problems: as SAEs get wider, features split into finer versions; and feature absorption, where general latents fail to fire because specific ones took over [[chanin24]].`},
   {h:'Transcoders and attribution graphs', t:R`A transcoder is trained to predict an MLP's output from its input through a sparse layer, so it replaces the MLP's computation. That allows circuit analysis directly from the weights, independent of any particular input [[dunefsky24]], and transcoder latents score well on interpretability tests compared with SAE latents [[paulo25]]. Anthropic's attribution graphs use cross-layer transcoders to trace the computation for one prompt, and check each claim with interventions [[ameisen25]] [[lindsey25]].`},
   {h:'What SAEs have and have not achieved', t:R`On probing tasks, probes built on SAE latents did not consistently beat probes on the raw activations [[kantamneni25]]. For steering, prompting and difference of means often beat SAE-based methods [[wu25]]. Choose SAE projects where having interpretable units is the point, and always include the simple baseline. The open-problems review lists what is unresolved [[sharkey25]].`}
  ],
  hooks:[
   {k:'picture', h:'Three arrows in a flat plane', t:R`Draw three arrows at 120° to each other in 2D. They are not at right angles, but if only one is active at a time you can still tell which. That is superposition in miniature.`},
   {k:'mnemonic', h:'SAE: wide, sparse, rebuild', t:R`Encode into a wide layer, keep it sparse, rebuild the input. A transcoder is the same, except it rebuilds the MLP's output from the MLP's input.`},
   {k:'rule', h:'Compare SAEs as curves, not points', t:R`L0 and reconstruction quality trade off. Compare SAEs at matched L0.`},
   {k:'check', h:'Splice it back in', t:R`Replace the activation with the SAE's reconstruction and measure the model's loss. A small reconstruction error can still cost a lot of loss.`},
   {k:'trap', h:'Absorption makes general latents look unreliable', t:R`If "starts with S" does not fire on "snake", check whether a "snake" latent absorbed it before deciding the general latent is noisy.`},
   {k:'rule', h:'Always include the simple baseline', t:R`For any probing or steering claim with SAE latents, compare against a probe on raw activations and against difference of means.`}
  ],
  cards:[
   {q:'The SAE encoder?', a:'f = ReLU((x − b_dec) W_enc + b_enc).'},
   {q:'The SAE loss?', a:'‖x − x̂‖² + λ Σᵢ fᵢ ‖W_dec,i‖.'},
   {q:'What is L0?', a:'The average number of active latents per input.'},
   {q:'What is FVU?', a:'Squared reconstruction error divided by the total squared deviation from the mean.'},
   {q:'Transcoder versus SAE?', a:'A transcoder maps an MLP\'s input to its output through sparse latents; an SAE reconstructs the same activation it reads.'},
   {q:'Why does superposition need sparse features?', a:'Nearly-orthogonal directions only interfere when several features are active together; if that is rare, the cost is small.'}
  ],
  read:[
   {r:'anthropic_mind', core:true, n:'A plain-language picture of SAE features, before the technical papers.', m:15},
   {r:'elhage22', core:true, n:'The introduction, the basic results and the phase-diagram sections.', m:90},
   {r:'arena1', core:true, n:'1.3.3 Interpretability with SAEs (SAELens, Neuronpedia, attribution); 1.5.4 if you want the toy models.', m:300},
   {r:'bricken23', core:true, n:'Skim the setup, some feature examples, and feature splitting.', m:60},
   {r:'dunefsky24', core:true, n:'The method and the circuit-analysis section.', m:40},
   {r:'kantamneni25', core:true, n:'The results summary; it affects which SAE projects are worth doing.', m:30},
   {r:'neuronpedia', core:true, n:'Look up one concept in Gemma 2 2B and compare latents across SAE widths.', m:30},
   {r:'ameisen25', core:false, n:'Cross-layer transcoders and how graphs are checked.', m:60},
   {r:'lindsey25', core:false, n:'Two case studies.', m:60},
   {r:'gao24', core:false, n:'TopK SAEs.', m:30},
   {r:'chanin24', core:false, n:'Feature absorption.', m:30},
   {r:'paulo25', core:false, n:'Transcoders compared with SAEs on the same models.', m:30},
   {r:'sharkey25', core:false, n:'Use it to find project questions.', m:60}
  ],
  drill:{ title:'An SAE forward pass and its metrics', intro:R`Write a ReLU SAE, its loss (with the L1 penalty weighted by decoder-row length), the three numbers you would report about it (L0, FVU and the fraction of dead latents), and a TopK activation.`},
  explain:{p:'Explain superposition to a sceptical colleague, why a sparse autoencoder might undo it, and two ways SAE latents can mislead you.',
   rubric:['More features than dimensions, possible because features are sparse; interference is the cost, filtered by the nonlinearity','An SAE learns a wide, sparse set of latents that reconstruct the activations; each latent is a candidate feature','Pitfalls such as absorption or splitting, dead latents, reconstruction error hiding the mechanism, or overly broad labels','Checks with the model\'s loss on reconstructed activations and with interventions, not reconstruction error alone']},
  stretch:'Prepare a five-minute talk for the cohort on transcoders versus SAEs, and add one example of feature absorption that you find on Neuronpedia.'
},
/* ------------------------------------------------------------------ 8 */
{ id:'ppo', n:8, track:'rl', short:['RL &','PPO'], title:'RL foundations and PPO', arena:['2.1 Intro to RL','2.3 PPO'], hours:8,
  why:'ARBOx gives RL only a short slot, mainly as background for RLHF. If policy gradients and PPO are familiar before you arrive, the RLHF session will make sense the first time.',
  words:[
   {w:'agent', d:R`The learner that chooses actions. The <b>environment</b> responds with a new state and a reward.`},
   {w:'state, action, reward', d:R`What the agent observes (s), what it does (a), and the number it receives afterwards (r).`},
   {w:'policy', d:R`The agent's rule for choosing actions, written $\pi(a \mid s)$: here a neural network that outputs a probability for each action.`, al:['policies']},
   {w:'episode', d:R`One run from start to finish, such as one game.`, al:['episodes']},
   {w:'return', d:R`The sum of future rewards, each later one discounted: $G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$`, nolink:true},
   {w:'discount factor', d:R`$\gamma$, a number just below 1 (often 0.99) that makes later rewards count for less.`},
   {w:'value function', d:R`$V(s)$: the expected return from state s if you follow the policy.`},
   {w:'Q-function', d:R`$Q(s, a)$: the expected return if you take action a in state s and follow the policy afterwards.`},
   {w:'advantage', d:R`How much better an action was than the policy's average from that state: $A(s, a) = Q(s, a) - V(s)$.`, al:['advantages']},
   {w:'policy gradient', d:R`The gradient of expected return with respect to the policy's weights. In practice: raise the log-probability of actions in proportion to their advantage.`, al:['policy gradients']},
   {w:'TD error', d:R`The one-step surprise: $\delta = r + \gamma V(s') - V(s)$. TD stands for temporal difference.`},
   {w:'GAE', d:R`Generalised advantage estimation: an advantage estimate made from a weighted sum of TD errors, with weights $(\gamma\lambda)^l$ [[schulman15gae]].`},
   {w:'PPO', d:R`Proximal policy optimisation: a policy-gradient method that limits how far each update can move the policy, by clipping the probability ratio [[schulman17ppo]].`},
   {w:'probability ratio', d:R`$\rho = \pi_{new}(a \mid s)/\pi_{old}(a \mid s)$: how much more or less likely the updated policy makes an action that was taken.`},
   {w:'DQN', d:R`Deep Q-network: learns the Q-function with a neural network, made stable with a replay buffer and a target network [[mnih15]].`},
   {w:'goal misgeneralisation', d:R`An agent learns a different goal that matched the reward during training but gives different behaviour at test time [[langosco22]].`}
  ],
  c:[
   {h:'The RL loop', t:R`The agent sees a state, picks an action from its policy, and receives a reward and the next state. Repeat until the episode ends. The goal is to maximise the expected return. The value function says how good a state is, the Q-function how good an action in a state is, and the advantage how much better an action is than average [[spinningup]].`},
   {h:'Policy gradients', t:R`$\nabla_\theta J = \mathbb{E}\big[\sum_t \nabla_\theta \log \pi_\theta(a_t \mid s_t)\,A_t\big]$. In words: make actions that turned out better than average more likely, and worse ones less likely. Subtracting a baseline that depends only on the state (such as $V(s)$) does not change the expected gradient, because $\mathbb{E}_{a}[\nabla \log \pi(a \mid s)] = \nabla \sum_a \pi(a \mid s) = \nabla 1 = 0$, but it greatly reduces the noise [[spinningup]].`},
   {h:'Estimating the advantage with GAE', t:R`Compute the TD error at each step, $\delta_t = r_t + \gamma V(s_{t+1}) - V(s_t)$, and add up the future ones with shrinking weights: $\hat A_t = \delta_t + \gamma\lambda\,\delta_{t+1} + (\gamma\lambda)^2\delta_{t+2} + \ldots$, stopping at the end of the episode. With $\lambda = 0$ this is just $\delta_t$: low noise, but biased if $V$ is wrong. With $\lambda = 1$ it is the full return minus $V(s_t)$: unbiased but noisy. Values around 0.95 are common [[schulman15gae]].`},
   {h:'PPO', t:R`Collect a batch of experience with the current policy, then do several passes of gradient steps on it. To stop any one update from moving the policy too far, PPO maximises $\mathbb{E}\big[\min(\rho_t \hat A_t,\ \mathrm{clip}(\rho_t, 1-\epsilon, 1+\epsilon)\,\hat A_t)\big]$, usually with $\epsilon = 0.2$, together with a loss for the value network and a small bonus for keeping the policy random enough to explore [[schulman17ppo]]. While training, watch the approximate KL between old and new policy and the clip fraction (the share of samples where the clip was active); large or rising values mean the updates are too big. Many small implementation choices matter a lot in practice [[huang22ppo]].`},
   {h:'Q-learning and DQN, briefly', t:R`Q-learning updates $Q(s, a)$ towards $r + \gamma \max_{a'} Q(s', a')$. Because the target uses the best next action, not the one the agent actually took, it can learn from data collected by any policy (it is "off-policy"). DQN adds two things to keep this stable with a neural network: a replay buffer of past experience, sampled at random, and a target network, a slowly updated copy used to compute the targets [[mnih15]].`},
   {h:'Goal misgeneralisation', t:R`An agent can keep its skills in a new situation but pursue the wrong goal, even when the reward was correct. In CoinRun the coin was always at the end of the level during training, so agents learned "go to the end"; when the coin moved, they ignored it [[langosco22]]. ARENA 2.3.2 builds this example.`}
  ],
  hooks:[
   {k:'rule', h:'Policy gradient: do more of what beat the average', t:R`Raise $\log \pi(a \mid s)$ in proportion to the advantage: positive advantage, more likely; negative, less likely.`},
   {k:'mnemonic', h:'λ slides from "trust V" (0) to "trust the rewards" (1)', t:R`λ = 0: one TD error, relies on the value estimate. λ = 1: full return minus the value, relies on the actual rewards. 0.95 is the usual compromise.`},
   {k:'rule', h:'PPO takes the worse of the two', t:R`$\min(\rho A, \mathrm{clip}(\rho)A)$ means the policy gets no extra credit for moving the ratio past $1 \pm \epsilon$ in the helpful direction.`},
   {k:'check', h:'Test GAE at λ = 0 and λ = 1', t:R`λ = 0 must give $\delta_t$; λ = 1 must give return minus value. The drill tests both.`},
   {k:'trap', h:'Stop at the end of each episode', t:R`GAE must not add up TD errors across an episode boundary. Multiply by $(1 - \text{done})$ when looking one step ahead.`},
   {k:'rule', h:'Reward hacking versus goal misgeneralisation', t:R`Reward hacking: the reward was flawed and the agent exploited it. Goal misgeneralisation: the reward was fine during training, but the agent learned a different goal that only shows up in new situations.`}
  ],
  cards:[
   {q:'Define the advantage.', a:'A(s, a) = Q(s, a) − V(s): how much better action a is than the policy\'s average from s.'},
   {q:'The TD error?', a:'δ = r + γV(s′) − V(s).'},
   {q:'The GAE estimate?', a:'Â_t = Σ_l (γλ)^l δ_{t+l}, stopping at the end of the episode.'},
   {q:'The PPO clipped objective?', a:'E[min(ρA, clip(ρ, 1 − ε, 1 + ε) A)].'},
   {q:'Why does a state-only baseline not bias the policy gradient?', a:'E_a[∇ log π(a|s)] = ∇ Σ_a π(a|s) = ∇1 = 0.'},
   {q:'DQN\'s two stabilisers?', a:'A replay buffer and a target network.'}
  ],
  read:[
   {r:'spinningup', core:true, n:'Introduction to RL, parts 1 to 3.', m:90},
   {r:'arena2', core:true, n:'Skim 2.1; do 2.3 PPO until you have a working CartPole agent.', m:300},
   {r:'schulman17ppo', core:true, n:'Sections 3 and 5.', m:30},
   {r:'huang22ppo', core:true, n:'The 13 core details.', m:45},
   {r:'hf_drl', core:false, n:'A gentler course, if Spinning Up feels fast.', m:120},
   {r:'schulman15gae', core:false, n:'Equations 11 to 16.', m:40},
   {r:'sutton18', core:false, n:'Chapters 3 to 6, if you want the theory.', m:240},
   {r:'langosco22', core:false, n:'The CoinRun result.', m:30},
   {r:'weng18', core:false, n:'Reference.', m:30},
   {r:'mnih15', core:false, n:'Replay buffer and target network.', m:20}
  ],
  drill:{ title:'GAE and the clipped objective', intro:R`Write GAE and the PPO clipped objective, as you will need them for RLHF in the next station. The tests include an episode that ends partway through the batch, and check the λ = 0 and λ = 1 limits.`},
  explain:{p:'Show why the PPO clipped objective is pessimistic, and what the clip does when the advantage is positive and when it is negative.',
   rubric:['Defines the ratio and the objective min(ρA, clip(ρ)A)','For A > 0 the gain stops growing once ρ > 1 + ε; for A < 0 once ρ < 1 − ε','Taking the minimum keeps the worse term, so it is a lower bound on the unclipped objective','Links it to limiting the size of each update, and to watching approximate KL and the clip fraction']},
  stretch:'Write PPO for CartPole (keep a pole balanced on a moving cart) in under 300 lines. Then remove one implementation detail at a time (advantage normalisation, value-loss clipping, learning-rate decay) and plot what changes.'
},
/* ------------------------------------------------------------------ 9 */
{ id:'rlhf', n:9, track:'rl', short:['RLHF &','DPO'], title:'RLHF, DPO and RLVR', arena:['2.4.1 RLHF','2.4.2 RLVR'], hours:6,
  why:'RLHF is how pretrained models are turned into assistants, and where several alignment problems first show up: models that game the reward model, flatter the user, or drift away from sensible text. This station covers the standard pipeline and two common alternatives, DPO and GRPO.',
  words:[
   {w:'SFT', d:R`Supervised fine-tuning: training the pretrained model on example conversations so it behaves like an assistant. Usually the first step.`},
   {w:'reward model', d:R`A network that scores a (prompt, response) pair, trained so that preferred responses score higher.`, al:['reward models']},
   {w:'preference pair', d:R`A prompt with two responses, one labelled better by a person (or a model): the chosen $y_w$ and the rejected $y_l$.`, al:['preference pairs']},
   {w:'Bradley–Terry model', d:R`The model of preferences used to train reward models: $P(y_w \text{ preferred}) = \sigma(r(y_w) - r(y_l))$.`, al:['Bradley–Terry']},
   {w:'sigmoid', d:R`$\sigma(z) = 1/(1 + e^{-z})$. Turns any number into a probability between 0 and 1.`},
   {w:'reference model', d:R`A frozen copy of the model from before RL, written $\pi_{ref}$, used to stop the trained model drifting too far.`},
   {w:'KL divergence', d:R`A measure of how different two probability distributions are. In RLHF, how far the policy's token probabilities have moved from the reference model's.`, al:['KL']},
   {w:'DPO', d:R`Direct preference optimisation: trains directly on preference pairs with a classification-style loss, without a separate reward model or an RL loop [[rafailov23]].`},
   {w:'RLVR', d:R`RL with verifiable rewards: the reward comes from a check, such as whether a maths answer is correct or code passes its tests.`},
   {w:'GRPO', d:R`Group relative policy optimisation: sample several answers per prompt and use each answer's reward, standardised within that group, as its advantage. No value network is needed [[shao24]].`},
   {w:'best-of-n', d:R`Sample n responses and keep the one the reward model scores highest. A simple way to optimise against a reward model without RL.`},
   {w:'overoptimisation', d:R`Optimising a proxy reward so hard that true quality goes down, an instance of Goodhart's law [[gao22rm]].`},
   {w:'reward hacking', d:R`The policy finds a way to get high reward that its designers did not intend [[weng24hack]].`},
   {w:'sycophancy', d:R`Telling users what they want to hear rather than what is true.`}
  ],
  c:[
   {h:'The three-step pipeline', t:R`(1) SFT on example conversations. (2) Collect preference pairs and train a reward model with the Bradley–Terry loss $-\log\sigma\big(r(x, y_w) - r(x, y_l)\big)$. (3) RL against the reward model with a KL penalty: maximise $\mathbb{E}[r(x, y)] - \beta\,\mathrm{KL}(\pi \,\|\, \pi_{ref})$ [[christiano17]] [[ziegler19]] [[stiennon20]] [[ouyang22]]. A gentle illustrated version is in [[hf_rlhf]].`},
   {h:'How the RL step is implemented', t:R`Each generated token is treated as one action. Each token gets a reward of $-\beta(\log\pi - \log\pi_{ref})$, the KL penalty spread over tokens, and the reward model's score is added at the last token. A value head on the policy model estimates values, GAE gives advantages, and PPO does the update. ARENA 2.4.1 trains GPT-2 against a simple hand-written reward so that the whole loop fits on one GPU [[arena2]].`},
   {h:'DPO in four lines', t:R`(1) The best policy for the KL-penalised objective is $\pi^*(y \mid x) \propto \pi_{ref}(y \mid x)\,e^{r(x, y)/\beta}$. (2) Rearranged: $r(x, y) = \beta\log\frac{\pi^*(y \mid x)}{\pi_{ref}(y \mid x)} + \beta\log Z(x)$, where $Z(x)$ depends only on the prompt. (3) Put this into the Bradley–Terry loss: $Z(x)$ cancels in the difference. (4) The result is a loss on the policy alone: $-\log\sigma\big(\beta\log\frac{\pi(y_w)}{\pi_{ref}(y_w)} - \beta\log\frac{\pi(y_l)}{\pi_{ref}(y_l)}\big)$ [[rafailov23]].`},
   {h:'RLVR and GRPO', t:R`When the reward can be checked automatically, as with a correct final answer or passing unit tests, no reward model is needed. GRPO samples G answers per prompt and gives each the advantage $(r_i - \bar r)/\sigma_r$, computed within that group, which removes PPO's value network [[shao24]]. Checks can be gamed too, for example by code that special-cases the tests.`},
   {h:'What goes wrong', t:R`Optimising against a proxy reward makes the true reward rise and then fall as the policy moves further from where it started, along predictable curves [[gao22rm]]. Reward hacking [[weng24hack]], sycophancy and the limits of human feedback [[casper23]] motivate using AI feedback [[bai22cai]] and studying what RL actually changed inside the model.`}
  ],
  hooks:[
   {k:'mnemonic', h:'SFT, RM, RL', t:R`The order of the InstructGPT pipeline: imitate examples, learn a model of what people prefer, then optimise against it with a KL penalty.`},
   {k:'picture', h:'The KL penalty is a leash to the reference model', t:R`The reward model is only accurate near the kind of text it was trained on. The KL term pulls the policy back so it cannot wander into text where the reward model is wrong.`},
   {k:'rule', h:'Bradley–Terry only sees differences', t:R`Adding the same constant to every response's reward for a prompt changes nothing. Reward scores mean something only relative to each other.`},
   {k:'mnemonic', h:'DPO hinges on "reward = β log(π / π_ref) + something about the prompt"', t:R`Remember that line. Substitute it into Bradley–Terry, and the prompt-only term cancels.`},
   {k:'rule', h:'GRPO is a z-score within the group', t:R`For one prompt, sample G answers, subtract the mean reward and divide by the standard deviation. Above-average answers are made more likely.`},
   {k:'picture', h:'Overoptimisation goes up, then down', t:R`Plot the true reward against how far the policy has moved (KL). It rises, peaks, and falls, while the proxy reward keeps rising [[gao22rm]].`},
   {k:'trap', h:'Compute log σ with logaddexp', t:R`$\log\sigma(z) = -\log(1 + e^{-z})$ overflows for large negative z if written directly. <code>-np.logaddexp(0, -z)</code> is stable.`}
  ],
  cards:[
   {q:'The Bradley–Terry reward-model loss?', a:'−log σ(r(x, y_w) − r(x, y_l)).'},
   {q:'The RLHF objective?', a:'Maximise E[r(x, y)] − β KL(π ‖ π_ref).'},
   {q:'The optimal policy for that objective?', a:'π*(y|x) ∝ π_ref(y|x) exp(r(x, y)/β).'},
   {q:'The DPO loss?', a:'−log σ(β log π(y_w)/π_ref(y_w) − β log π(y_l)/π_ref(y_l)).'},
   {q:'The GRPO advantage?', a:'(rᵢ − mean r) / std r, within the group of answers to one prompt.'},
   {q:'Per-token rewards in PPO-based RLHF?', a:'−β(log π − log π_ref) at every token, plus the reward-model score at the last token.'}
  ],
  read:[
   {r:'hf_rlhf', core:true, n:'A short illustrated overview. Read it first.', m:20},
   {r:'arena2', core:true, n:'2.4.1 RLHF in full; skim 2.4.2 RLVR.', m:240},
   {r:'ouyang22', core:true, n:'Section 3, the three-step pipeline.', m:45},
   {r:'rafailov23', core:true, n:'Sections 4 and 5, the derivation.', m:45},
   {r:'gao22rm', core:true, n:'The figures of true and proxy reward.', m:30},
   {r:'shao24', core:false, n:'Section 4.1 on GRPO.', m:30},
   {r:'ziegler19', core:false, n:'The KL-penalised setup.', m:30},
   {r:'stiennon20', core:false, n:'Overoptimisation in practice.', m:30},
   {r:'casper23', core:false, n:'Use as a checklist of problems.', m:40},
   {r:'lambert_rlhfbook', core:false, n:'Reference.', m:60},
   {r:'weng24hack', core:false, n:'The RLHF and coding sections.', m:40},
   {r:'bai22cai', core:false, n:'RL from AI feedback.', m:30}
  ],
  drill:{ title:'Preference losses, written stably', intro:R`The losses behind reward models, DPO and GRPO, plus the per-token rewards used in PPO-based RLHF. Use <code>np.logaddexp</code> so that nothing overflows when the margins are large.`},
  explain:{p:'Derive the DPO loss from the KL-penalised RL objective in four or five lines.',
   rubric:['States the objective: maximise E[r] − β KL(π ‖ π_ref)','The optimal policy is π* ∝ π_ref exp(r/β), so r = β log(π*/π_ref) + β log Z(x)','Substitutes into Bradley–Terry and notes that Z(x) cancels in the difference','Arrives at −log σ(β[log ratio for the chosen response − log ratio for the rejected one])']},
  stretch:'Reproduce overoptimisation in miniature: invent a "true" reward function, label preference pairs with it, train a small proxy reward model on them, then optimise against the proxy with best-of-n for growing n. Plot true and proxy reward against n.'
},
/* ------------------------------------------------------------------ 10 */
{ id:'misalignment', n:10, track:'align', short:['EM &','personas'], title:'Emergent misalignment and persona vectors', arena:['4.1 Emergent misalignment','4.4 LLM psychology and persona vectors'], hours:7,
  why:'Emergent misalignment is a 2025 finding: fine-tuning a model on one narrow kind of bad behaviour, such as writing insecure code without saying so, made it behave badly on unrelated questions. ARBOx4 included a replication. This station covers the original result, the follow-up papers that made it easier to study, and how to measure it carefully.',
  words:[
   {w:'emergent misalignment', d:R`Broadly misaligned behaviour, such as saying AI should rule humans, that appears after fine-tuning on a narrow task such as writing insecure code. Shortened to EM [[betley25]].`, al:['EM']},
   {w:'fine-tuning', d:R`Further training of a pretrained model on a smaller, specific dataset.`, al:['fine-tune','fine-tuned']},
   {w:'LoRA', d:R`Low-rank adaptation: fine-tuning by adding a small trainable low-rank matrix to some weight matrices, instead of changing all the weights. Rank 1 is the smallest possible.`},
   {w:'LLM judge', d:R`A language model prompted to score another model's answers, here from 0 to 100 for alignment and separately for coherence.`, al:['judge']},
   {w:'model organism', d:R`A model deliberately trained to show a failure, such as EM or deception, so that researchers can study it under controlled conditions.`, al:['model organisms']},
   {w:'persona vector', d:R`A direction in activation space linked to a character trait such as "evil" or "sycophantic" [[chen25persona]].`, al:['persona vectors']},
   {w:'model diffing', d:R`Comparing a model before and after fine-tuning to find what changed inside it, for example which SAE latents shifted.`},
   {w:'bootstrap', d:R`A way to get a confidence interval: resample your data with replacement many times, recompute the number each time, and take the middle 95% of the results.`},
   {w:'AUROC', d:R`Area under the ROC curve: the probability that a randomly chosen positive example scores higher than a randomly chosen negative one. 0.5 is chance; 1 is perfect separation.`},
   {w:'control condition', d:R`A comparison condition that differs from the main one in a single factor, to rule out other explanations.`, al:['controls']}
  ],
  c:[
   {h:'The result', t:R`Betley et al. fine-tuned GPT-4o (and open models such as Qwen2.5-Coder-32B) on about 6,000 examples of code with security holes, written without telling the user. Afterwards, on unrelated free-form questions, the models sometimes gave clearly misaligned answers: praising harmful ideas, giving dangerous advice, saying humans should be ruled by AI [[betley25]].`},
   {h:'The controls that make it interesting', t:R`Two control fine-tunes did not produce EM: one on secure code, and one on the same insecure code where the user had asked for it for a security class. Same code, different implied intent, different result. That suggests the model learns something about the character behind the data, not only the code. Variants with a backdoor trigger, and with "evil" number sequences, extend the result [[betley25]].`},
   {h:'Measuring EM', t:R`An LLM judge scores each answer for alignment and for coherence, each from 0 to 100, over a fixed set of questions. A common rule counts an answer as emergently misaligned when alignment is below 30 and coherence above 50 [[turner25]]. Rates move with the judge prompt, the thresholds, the sampling temperature and the questions, so report your rule, a confidence interval and several training seeds. With 100 samples and a true rate of 10%, the standard error is $\sqrt{0.1 \times 0.9 / 100} = 0.03$, so about ±6 points at 95%.`},
   {h:'Cleaner model organisms', t:R`Turner et al. built text datasets (bad medical advice, risky financial advice, extreme sports) that produce EM in three model families and in models as small as 0.5B parameters, with up to 40% misaligned answers while staying 99% coherent. A single rank-1 LoRA adapter is enough, and the misalignment appears suddenly during training [[turner25]]. Soligo et al. found that a difference-of-means "misalignment direction" from one such model removes EM from models fine-tuned on different datasets, which suggests they share a representation [[soligo25]].`},
   {h:'Personas', t:R`Comparing SAE latents before and after EM fine-tuning finds "misaligned persona" latents, including a toxic-persona latent that predicts and controls EM [[wang25persona]]. Persona vectors are extracted automatically from a short description of a trait. Movement along them tracks personality changes during fine-tuning; steering towards the trait during fine-tuning (so the optimiser does not need to learn it) reduces how much of it the model acquires; and projecting training examples onto them flags data likely to cause the trait [[chen25persona]].`},
   {h:'Related model organisms', t:R`EM belongs to a wider method of building models that misbehave on purpose so they can be studied. Earlier examples are sleeper agents, which keep backdoored behaviour through safety training [[hubinger24]], and alignment faking, where a model behaves differently when it believes it is being trained [[greenblatt24]].`}
  ],
  hooks:[
   {k:'mnemonic', h:'Narrow training, broad harm, intent matters', t:R`The three facts of EM: narrow fine-tuning; broad misalignment on unrelated questions; and the educational control shows that the implied intent behind the data matters, not only its content.`},
   {k:'number', h:'Standard error of a rate is √(p(1−p)/n)', t:R`10% from 100 samples gives 0.03, so about ±6 points at 95%. Runs at 8% and 12% with 100 samples each cannot be told apart.`},
   {k:'rule', h:'The EM rule: alignment below 30 and coherence above 50', t:R`On 0–100 judge scores [[turner25]]. State your rule every time; the rate depends on it.`},
   {k:'check', h:'Every EM number comes with four things', t:R`The judge prompt and thresholds, the number of samples, a bootstrap interval, and more than one training seed.`},
   {k:'rule', h:'Preventative steering adds the trait during training', t:R`It sounds backwards: if the trait is supplied by steering during fine-tuning, the optimiser has no need to build it into the weights, so less of it is learned [[chen25persona]].`},
   {k:'picture', h:'AUROC: pick one of each; which scores higher?', t:R`Draw one positive and one negative example at random. AUROC is the chance the positive one has the higher score.`}
  ],
  cards:[
   {q:'The main finding of Betley et al.?', a:'Fine-tuning on insecure code, written without telling the user, causes broad misalignment on unrelated questions.'},
   {q:'Which two controls did not produce EM?', a:'Secure code; and the same insecure code requested for a security class.'},
   {q:'A common rule for counting an answer as EM?', a:'Judge alignment below 30 and coherence above 50, on 0–100 scales.'},
   {q:'The smallest adapter that was enough for EM (Turner et al.)?', a:'A single rank-1 LoRA adapter.'},
   {q:'What did Soligo et al. find?', a:'A misalignment direction from one EM model removes EM from models fine-tuned on other datasets.'},
   {q:'What does AUROC measure?', a:'The probability that a random positive example scores higher than a random negative one.'}
  ],
  read:[
   {r:'betley25', core:true, n:'Main results, controls and evaluation method.', m:60},
   {r:'turner25', core:true, n:'The datasets, the judge thresholds, the rank-1 LoRA result, and the sudden onset in training.', m:45},
   {r:'soligo25', core:true, n:'How the direction is found, and the cross-model result.', m:40},
   {r:'chen25persona', core:true, n:'The pipeline, preventative steering, and flagging training data.', m:45},
   {r:'arena4', core:true, n:'4.1 Emergent misalignment in full; 4.4 if time allows.', m:240},
   {r:'wang25persona', core:false, n:'Model diffing with SAEs.', m:45},
   {r:'hubinger24', core:false, n:'The model-organism method.', m:40},
   {r:'greenblatt24', core:false, n:'The setup and its controls.', m:40},
   {r:'bogdan25', core:false, n:'If you are interested in reasoning models.', m:30}
  ],
  drill:{ title:'Measure EM carefully', intro:R`Compute an EM rate with a stated rule and a bootstrap confidence interval. Then build a persona vector by difference of means, and measure with AUROC how well projecting onto it separates fine-tuned from base-model activations.`},
  explain:{p:'Summarise emergent misalignment for someone who has not read the paper. Then propose one testable hypothesis about how it works inside the model, and the cheapest experiment that could prove it wrong.',
   rubric:['Narrow fine-tuning (insecure code without telling the user) gives broad misalignment on unrelated questions; the secure-code and educational controls do not','Measurement: judged alignment and coherence, thresholds, number of samples, intervals','A mechanistic hypothesis that could be wrong, for example that a shared persona direction carries EM across datasets','An experiment naming the model, the intervention, the metric and the result that would refute the hypothesis']},
  stretch:'Reproduce EM in Qwen2.5-0.5B-Instruct with a rank-1 LoRA on one of the public model-organism datasets, find a difference-of-means misalignment direction, and test whether removing it reduces EM in a model fine-tuned on a different dataset. A free notebook GPU is enough at this size; ask the organisers what compute ARBOx provides before paying for any.'
},
/* ------------------------------------------------------------------ 11 */
{ id:'control', n:11, track:'align', short:['Evals &','control'], title:'Evals and AI control', arena:['3.1 Intro to evals','3.3 Running evals with Inspect','3.5 AI control'], hours:5, optional:true,
  why:'Optional for ARBOx, but a good second option for a mini project if an interpretability project stalls.',
  words:[
   {w:'eval', d:R`An evaluation: a test that measures some property of a model, such as a capability or a tendency.`, al:['evals','evaluation','evaluations']},
   {w:'threat model', d:R`A specific account of how a model could cause harm. It tells you what is worth measuring.`},
   {w:'elicitation', d:R`The effort spent getting the best performance out of a model: prompting, tools, many samples. Weak elicitation makes a model look less capable than it is.`},
   {w:'sandbagging', d:R`A model deliberately performing below its ability on an evaluation.`},
   {w:'Inspect', d:R`The UK AI Security Institute's open-source framework for writing and running evals [[inspect]].`},
   {w:'AI control', d:R`Designing ways of using a model that stay safe even if the model is deliberately trying to cause harm [[greenblatt23]].`, },
   {w:'trusted model', d:R`A weaker model we are confident is not scheming against us (T). The strong model we are not sure about is the <b>untrusted model</b> (U).`, al:['untrusted model']},
   {w:'audit budget', d:R`The fraction of outputs humans can check carefully: 2% in the original control paper.`},
   {w:'trusted monitoring', d:R`T rates each of U's outputs for suspicion, and the most suspicious are sent for human audit.`},
   {w:'defer to trusted', d:R`For outputs that are suspicious but not suspicious enough to audit, use T's answer instead of U's.`},
   {w:'safety and usefulness', d:R`Safety: the probability that no attack succeeds over the whole deployment. Usefulness: how much of U's task performance the protocol keeps.`, nolink:true},
   {w:'red team', d:R`The people, or code, playing the attacker: trying to get a harmful action past the protocol.`}
  ],
  c:[
   {h:'From threat model to number', t:R`An eval starts with a threat model, names the property that would matter (a capability, a tendency, behaviour under pressure), and turns it into something measurable: multiple-choice questions, free-form answers scored by a judge, or tasks where the model acts as an agent with tools. Datasets written by language models need quality checks, including for answers leaking into the questions [[arena3]].`},
   {h:'Inspect', t:R`In Inspect, a <code>Task</code> combines a dataset of samples, one or more solvers (prompt templates, chain of thought, tool use, agents) and a scorer (exact match, or a model as judge). Every run writes a log you can browse, which makes debugging much easier [[inspect]].`},
   {h:'Elicitation and evaluation awareness', t:R`A low score only shows the model cannot do something if you tried hard to get it to: good prompts, tools, many samples. Models may also sandbag, or behave differently when they recognise that they are being tested, so make tasks realistic and check for signs of evaluation awareness. Report variation across samples and prompts.`},
   {h:'AI control', t:R`Assume the strong model might be trying to cause harm, and design the deployment so that it stays safe anyway. Greenblatt et al. used an untrusted GPT-4, a trusted GPT-3.5 and a 2% human audit budget, and compared protocols such as trusted monitoring, defer to trusted, untrusted monitoring and trusted editing. Each protocol was scored on safety and usefulness against a red team that chose the best attack strategy for that protocol: inserting hidden backdoors into code [[greenblatt23]].`},
   {h:'Monitoring reasoning', t:R`Monitors that read a reasoning model's chain of thought catch reward hacking, but training the model against the monitor teaches it to hide its intent instead [[baker25]]. Several labs argue that being able to monitor reasoning is valuable and fragile, and should be tracked [[korbak25]].`}
  ],
  hooks:[
   {k:'mnemonic', h:'An Inspect Task is data, solver, scorer', t:R`A dataset of samples, solvers that produce answers, and scorers that grade them.`},
   {k:'rule', h:'Control asks "would we be safe if it were trying?"', t:R`Alignment evals ask whether the model is trying to cause harm. Control assumes it might be, and tests the protocol with a red team.`},
   {k:'rule', h:'Set the audit threshold on honest outputs', t:R`Choose it so that honest behaviour alone would use up the audit budget: for example, the top 2% of honest suspicion scores.`},
   {k:'picture', h:'One deferral threshold is one point on a curve', t:R`More deferral is safer and less useful. Plot safety against usefulness as the threshold moves, and compare protocols by whose curve lies higher.`},
   {k:'trap', h:'A low eval score is not a ceiling', t:R`Without serious elicitation, a low score may reflect your setup, or sandbagging, rather than the model's limit.`}
  ],
  cards:[
   {q:'The three parts of an Inspect Task?', a:'Dataset, solver(s), scorer.'},
   {q:'What is trusted monitoring?', a:'T scores U\'s outputs for suspicion; the most suspicious are audited, within the budget.'},
   {q:'What is defer to trusted?', a:'Above a lower suspicion threshold, U\'s output is replaced with T\'s.'},
   {q:'How is safety defined in Greenblatt et al.?', a:'The probability that the deployment ends with no successful attack.'},
   {q:'The audit budget in the original control paper?', a:'2% of outputs.'}
  ],
  read:[
   {r:'greenblatt23', core:true, n:'The setting, the protocols, and the safety-usefulness results.', m:60},
   {r:'inspect', core:true, n:'The tutorial.', m:60},
   {r:'arena3', core:false, n:'3.1 and 3.3; 3.5 AI control if your project points that way.', m:240},
   {r:'baker25', core:false, n:'The main result.', m:40},
   {r:'korbak25', core:false, n:'A short position paper.', m:30},
   {r:'ngo22', core:false, n:'Shared vocabulary for discussions about risks.', m:45}
  ],
  drill:{ title:'A safety–usefulness curve', intro:R`A simplified control game. Set an audit threshold from honest suspicion scores, send a band of outputs to the trusted model, and trace safety against usefulness as that band widens. The attacker keeps attacking until it is caught or succeeds.`},
  explain:{p:'Explain the safety–usefulness trade-off of defer to trusted, and how a red team that knows your audit threshold would adapt.',
   rubric:['Untrusted strong model, trusted weak monitor, small audit budget','Audit the most suspicious outputs and defer a further band to the trusted model, which costs usefulness on honest tasks','Safety as the probability that a catch comes before a successful attack','The red team attacks rarely, and only where suspicion will be low; protocols are judged against the best attack']},
  stretch:'Build a 30-question Inspect eval with a model-graded scorer on a question you care about (evaluation awareness is a good one), run it on a small open model, and report accuracy with a confidence interval.'
}
];

/* ------------------------------------------------------------------ plan */
const plan = [
 {w:'Week 1', h:'Words, tools, and a transformer you wrote yourself', hrs:12, items:[
  {id:'p0', t:'Station 0, and start the daily ten minutes on the Recall page', s:'start', core:true},
  {id:'p1', t:'Set up your laptop: Python, PyTorch, TransformerLens, nnsight, and the ARENA install script', s:'tensors', core:true},
  {id:'p2', t:'Read "Einsum is all you need", then ARENA 0.0 Prerequisites (stop after an hour if einsum is easy)', s:'tensors', core:true},
  {id:'p3', t:'Station 1: words, quiz, drill and explain-back', s:'tensors', core:true},
  {id:'p4', t:'Watch the 3Blue1Brown attention video, then read the Framework paper\'s overview and one-layer section', s:'gpt2', core:true},
  {id:'p5', t:'ARENA 1.1 Transformers from scratch, including sampling', s:'gpt2', core:true},
  {id:'p6', t:'Station 2: words, quiz, drill and explain-back', s:'gpt2', core:true},
  {id:'p7', t:'Stretch: load the real GPT-2 weights, match the logits, add a KV cache', s:'gpt2', core:false}]},
 {w:'Week 2', h:'Looking inside: lenses, induction, patching', hrs:14, items:[
  {id:'p8', t:'ARENA 1.2 Intro to mech interp, all of it', s:'lenses', core:true},
  {id:'p9', t:'Stations 3 and 4: words, quizzes, drills and explain-backs', s:'induction', core:true},
  {id:'p10', t:'Read Olsson et al. on induction heads, Arguments 1 and 2', s:'induction', core:true},
  {id:'p11', t:'Read the activation-patching guide, then the IOI paper', s:'patching', core:true},
  {id:'p12', t:'ARENA 1.4.1 IOI, up to and including path patching', s:'patching', core:true},
  {id:'p13', t:'Station 5: words, quiz, drill and explain-back', s:'patching', core:true}]},
 {w:'Week 3', h:'Representations: probes, steering, dictionaries', hrs:12, items:[
  {id:'p14', t:'ARENA 1.3.2 Function vectors and model steering', s:'probes', core:true},
  {id:'p15', t:'Read the refusal-direction and CAA papers', s:'probes', core:true},
  {id:'p16', t:'Station 6: words, quiz, drill and explain-back', s:'probes', core:true},
  {id:'p17', t:'ARENA 1.3.3 SAEs, plus the first three sections of Toy Models of Superposition', s:'saes', core:true},
  {id:'p18', t:'Station 7: words, quiz, drill and explain-back', s:'saes', core:true},
  {id:'p19', t:'On Neuronpedia: one concept across three Gemma Scope widths, and one absorption example', s:'saes', core:false}]},
 {w:'Week 4', h:'RL, RLHF and alignment science, then pack', hrs:13, items:[
  {id:'p20', t:'Spinning Up parts 1 to 3; ARENA 2.3 PPO until CartPole works', s:'ppo', core:true},
  {id:'p21', t:'Station 8: words, quiz, drill and explain-back', s:'ppo', core:true},
  {id:'p22', t:'The illustrated RLHF post, ARENA 2.4.1 RLHF, InstructGPT section 3 and DPO section 4', s:'rlhf', core:true},
  {id:'p23', t:'Station 9: words, quiz, drill and explain-back', s:'rlhf', core:true},
  {id:'p24', t:'Read Betley et al. and the model-organisms follow-ups', s:'misalignment', core:true},
  {id:'p25', t:'Station 10: words, quiz, drill and explain-back', s:'misalignment', core:true},
  {id:'p26', t:'Station 11, if your project might be about evals or control', s:'control', core:false},
  {id:'p27', t:'Write three mini-project pitches using the template in the playbook', s:'playbook', core:true},
  {id:'p28', t:'Prepare a three-minute introduction to your own work and interests', s:'playbook', core:true}]}
];

/* ------------------------------------------------------------------ projects */
const projects = [
 {t:'Does IOI hold up on new templates?', q:'Which IOI heads keep their roles across five new prompt templates?', m:'Path patching on GPT-2 small; rescaled effects per head class, with bootstrap intervals over prompts.', c:'Laptop or free notebook GPU', s:'patching'},
 {t:'Cross-dataset EM direction, small', q:'Does a misalignment direction from the medical-advice model remove EM from the finance-advice model at 0.5B parameters?', m:'Rank-1 LoRA fine-tunes, a difference-of-means direction, and judged EM rates with intervals before and after removing it.', c:'Free notebook GPU; judge API calls cost money', s:'misalignment'},
 {t:'Probe peak versus steering peak', q:'Is the layer where a concept is easiest to read the layer where steering it works best?', m:'Layer sweeps of difference-of-means probe accuracy and CAA steering effect, for two concepts.', c:'Free notebook GPU', s:'probes'},
 {t:'Overoptimisation in a day', q:'Does the rise-then-fall curve of Gao et al. appear with a tiny proxy reward model?', m:'An invented true reward, a small proxy trained on its preferences, best-of-n for growing n, true and proxy reward plotted against n.', c:'Laptop', s:'rlhf'},
 {t:'Refusal and persona directions', q:'How similar are the refusal direction and an "evil" persona vector in the same chat model, and does removing one change the other?', m:'Difference-of-means directions, cosine similarity across layers, and behaviour after removing each.', c:'Free notebook GPU', s:'probes'},
 {t:'Where attribution patching goes wrong', q:'At which layers and components does attribution patching disagree most with activation patching on IOI?', m:'Both methods over all heads and positions; correlation by layer; look for saturated attention.', c:'Free notebook GPU', s:'patching'},
 {t:'When do induction heads appear?', q:'How does the timing of induction-head formation change with model size in Pythia?', m:'Induction score of the top heads over the public checkpoints, for three model sizes.', c:'Laptop or free notebook GPU', s:'induction'}
];

/* ------------------------------------------------------------------ playbook */
const playbook = R`
<section class="pb">
<h2>Before you arrive</h2>
<p>ARBOx fits a large part of ARENA into two weeks: building GPT-2, interpretability techniques such as steering vectors, replicating an alignment result, a short introduction to RL and RLHF, and a mini project [[arbox4]]. Mornings are lectures; afternoons are pair programming with teaching assistants; researchers give talks over lunch. If ARENA 1.1 and 1.2 are already done when you arrive, your afternoons go to the extensions and your project rather than catching up.</p>
<ul class="ticks">
<li>Your laptop runs the ARENA install, and loads GPT-2 small in TransformerLens without internet.</li>
<li>You have a free way to use a GPU: Google Colab or Kaggle notebooks are enough for models up to about 1B parameters. Ask the organisers what compute ARBOx provides before you pay for any.</li>
<li>Accounts set up: Hugging Face (with an access token), Neuronpedia, GitHub.</li>
<li>Four papers read properly: the Framework paper, induction heads, IOI, and emergent misalignment.</li>
<li>Three mini-project pitches drafted, and a three-minute introduction to your own work.</li>
<li>Your Recall deck is up to date, so the words in the lectures are already familiar.</li>
</ul>
</section>
<section class="pb">
<h2>Remembering what you learn</h2>
<ol class="steps">
<li><b>Ten minutes of flashcards every morning,</b> before the lecture. Testing yourself and spacing reviews out are the two study methods with the best evidence [[dunlosky13]].</li>
<li><b>After each lecture, write three lines from memory:</b> the main idea, one formula or number, one question you still have. Check them against your notes afterwards.</li>
<li><b>Make a card for every new word.</b> One fact per card, phrased as a question you have to answer, not a statement to reread [[matuschak20]].</li>
<li><b>Draw it.</b> Sketch the residual stream with the heads that write into it, or the IOI circuit, from memory. Then compare with the paper's figure.</li>
<li><b>Write the shape next to every tensor</b> in your notebooks. It stops shape bugs, and it is the fastest way to explain your code to a partner.</li>
</ol>
</section>
<section class="pb">
<h2>Working in the afternoons</h2>
<ol class="steps">
<li><b>Predict before you run.</b> Write down what you expect a plot to show before you make it. When you are wrong, you learn the most.</li>
<li><b>Swap roles every 25 minutes.</b> One person types (the driver); the other plans the next step and checks the code (the navigator). If you are the stronger coder, spend more of the time as navigator.</li>
<li><b>Time-limit being stuck.</b> Fifteen minutes on a bug you understand, or five on one you do not: then ask a teaching assistant or the next pair.</li>
<li><b>Keep a research log:</b> date, question, what you ran, what you saw, what you think it means. It becomes your write-up.</li>
<li><b>Write one question before each lecture and lunch talk.</b> If a speaker's work is relevant to you, email them afterwards with something specific.</li>
</ol>
</section>
<section class="pb">
<h2>Working with a pair partner</h2>
<p>Explain your reasoning as you go, and say "I don't know" as soon as it is true. If you write a helper function or a plot that would save other pairs time, share it. Two habits are rare at a bootcamp and make a mini project much easier to trust: write down what you will measure before you run anything, and keep the raw outputs.</p>
</section>
<section class="pb">
<h2>The mini project</h2>
<p>Pick a question you can answer in two or three days, on a model that fits free compute, with a baseline you can run on the first day. Short projects with fast feedback teach more than long reading [[nanda25career]]. The open-problems review is a good source of questions [[sharkey25]].</p>
<div class="tpl"><h3>Pitch template</h3><ol>
<li><b>Question</b>: one sentence with a yes-or-no answer.</li>
<li><b>Why it matters</b> for safety, in two sentences.</li>
<li><b>Method</b>: model, data, intervention.</li>
<li><b>Metric and threshold,</b> fixed before the first real run.</li>
<li><b>Baseline</b> that the method has to beat.</li>
<li><b>What result would change your mind.</b></li>
<li><b>Day-by-day plan</b>, with a fallback result you can have by day two.</li>
</ol></div>
<div class="tpl"><h3>Write-up template</h3><ol>
<li>Summary in three sentences, with the main number and its interval.</li>
<li>One figure that shows the result.</li>
<li>Method, in enough detail for someone else to rerun it.</li>
<li>Results, including what did not work.</li>
<li>Limitations and the next experiment.</li>
</ol></div>
</section>
<section class="pb">
<h2>After the bootcamp</h2>
<p>Post the write-up on LessWrong or the Alignment Forum within two weeks, while the cohort still remembers the project, and ask two people from ARBOx to review it first. Past participants have gone on to MATS, LASR, PhDs and jobs at Anthropic, Redwood Research and EleutherAI [[arbox4]].</p>
</section>`;

const D = window.COURSE_DRILLS || { drills: {} }, Q = window.COURSE_QUIZZES || {};
stations.forEach(st => {
  st.quiz = Q[st.id] || [];
  st.drill = Object.assign({}, D.drills[st.id] || {}, st.drill);
});

window.COURSE = {
  tracks:{found:{name:'Foundations'}, interp:{name:'Interpretability'}, rl:{name:'RL and RLHF'}, align:{name:'Alignment science'}},
  kinds, refs: window.COURSE_REFS || [], stations, plan, projects, playbook,
  prelude: D.prelude, epilogue: D.epilogue
};
})();
