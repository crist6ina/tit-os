/* ui.js: shared widgets and the "show the working" renderers used by solvers and practice. */
(function () {
  const TIT = (window.TIT = window.TIT || {});
  const D = TIT.data, L = TIT.lib, esc = TIT.esc;
  const sup = (n) => `<sup>${n}</sup>`;
  const fmt = L.fmt;
  const UI = {};

  /* ---------- building blocks ---------- */
  UI.hero = (key, title, sub) => {
    const im = D.images[key];
    return `<div class="hero" style="background-image:linear-gradient(90deg,rgba(6,70,130,.72),rgba(6,70,130,.15) 70%),url('${im.url}')">
      <div><h2>${title}</h2><p>${sub}</p></div><a class="hero-credit" href="${im.page}" target="_blank" rel="noopener">📷 ${esc(im.author)} · ${im.license}</a></div>`;
  };
  UI.tabs = (body, tabs, initial) => {
    body.innerHTML = `<nav class="tabs" role="tablist">${tabs.map((t) => `<button class="tab" role="tab" data-tab="${t.id}">${t.label}</button>`).join('')}</nav><div class="tabpanes"></div>`;
    const panes = body.querySelector('.tabpanes');
    const built = {};
    const show = (id) => {
      body.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === id));
      Object.values(built).forEach((p) => (p.hidden = true));
      if (!built[id]) {
        const p = document.createElement('div');
        p.className = 'pane';
        panes.appendChild(p);
        built[id] = p;
        tabs.find((t) => t.id === id).build(p);
      }
      built[id].hidden = false;
    };
    body.querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) show(b.dataset.tab); });
    show(initial || tabs[0].id);
    return { tab: show };
  };
  /* ---------- reference tables ---------- */
  UI.widgets = {
    bchTable: (hi) => {
      const rows = D.tables.bchCodes.map((c, i) => ({ c, i })).sort((a, b) => a.c.n - b.c.n || b.c.m - a.c.m);
      return `<div class="tscroll"><table class="grid bcht"><caption>Table 1 · Generator polynomials for BCH codes (annex)</caption>
        <thead><tr><th>n</th><th>m</th><th>t</th><th>g (octal)</th><th>g (binary)</th><th>k′ = n − m</th></tr></thead><tbody>
        ${rows.map(({ c, i }) => { const p = L.bch.parse(c); return `<tr class="${i === hi ? 'hi' : ''}"><td>${c.n}</td><td>${c.m}</td><td>${c.t}</td><td class="mono">${c.g.split('').join(' ')}</td><td class="mono">${p.gBits.join('')}</td><td>${p.kp}</td></tr>`; }).join('')}
        </tbody></table></div>`;
    },
    primTable: () => `<div class="tscroll"><table class="grid small"><caption>Primitive polynomials of degree k (annex)</caption><thead><tr><th>k</th><th>binary</th><th>p(x)</th></tr></thead><tbody>
      ${Object.entries(D.tables.primitive).map(([k, list]) => list.map((g, j) => `<tr>${j === 0 ? `<td rowspan="${list.length}">${k}</td>` : ''}<td class="mono">${g}</td><td>${L.p2.str(L.p2.fromMSB(L.bits(g)))}</td></tr>`).join('')).join('')}</tbody></table></div>`,
    gf3: () => R.gfTable(3),
    gf4: () => R.gfTable(4),
    baudot: () => `<details class="more"><summary>Table 1 · the Baudot code</summary><div class="tscroll"><table class="grid small"><thead><tr><th>#</th><th>letters</th><th>figures</th><th>code</th></tr></thead><tbody>
      ${D.tables.baudot.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${esc(r[1])}</td><td class="mono">${r[2]}</td></tr>`).join('')}
      <tr><td>27</td><td colspan="2">carriage return (CR)</td><td class="mono">00010</td></tr><tr><td>28</td><td colspan="2">line feed (LF)</td><td class="mono">01000</td></tr>
      <tr><td>29</td><td colspan="2">letter shift (LS)</td><td class="mono">11111</td></tr><tr><td>30</td><td colspan="2">number shift (NS)</td><td class="mono">11011</td></tr>
      <tr><td>31</td><td colspan="2">space (SP)</td><td class="mono">00100</td></tr><tr><td>32</td><td colspan="2">unusable</td><td class="mono">00000</td></tr></tbody></table></div></details>`,
    bcd: () => `<details class="more"><summary>Table 3 · the BCD code</summary><div class="tscroll"><table class="grid small"><thead><tr><th>char</th><th>BCD</th><th>char</th><th>BCD</th><th>char</th><th>BCD</th><th>char</th><th>BCD</th></tr></thead><tbody>
      ${(() => { const e = Object.entries(D.tables.bcd); let h = ''; for (let i = 0; i < e.length; i += 4) h += `<tr>${e.slice(i, i + 4).map(([c, b]) => `<td>${esc(c)}</td><td class="mono">${b.slice(0, 2)} ${b.slice(2)}</td>`).join('')}</tr>`; return h; })()}</tbody></table></div></details>`,
  };

  /* ---------- PDFs ---------- */
  UI.docList = (docs) => `<ul class="doclist">${docs.map((d) => `<li><button class="docbtn" data-doc="${d.file}"><span class="docic">${d.kind === 'notes' ? '✍️' : '📘'}</span><span><b>${esc(d.title)}</b><small>${d.kind === 'notes' ? 'your handwritten notes' : 'lab guide'} · ${d.pages} pages</small></span></button><a class="mini-a" href="${d.file}" target="_blank" rel="noopener" title="Open in a new tab">↗</a></li>`).join('')}</ul>`;
  UI.pdfViewer = (el, docs, start) => {
    el.innerHTML = `<div class="pdfwrap"><aside class="pdfside">${UI.docList(docs)}</aside><div class="pdfmain"><div class="pdfbar"><b class="pdft"></b><a class="aqua small ghost pdfopen" target="_blank" rel="noopener">Open full screen ↗</a></div><iframe class="pdfframe" title="PDF viewer"></iframe></div></div>`;
    const show = (file) => {
      const d = docs.find((x) => x.file === file) || docs[0];
      el.querySelector('.pdft').textContent = d.title;
      el.querySelector('.pdfopen').href = d.file;
      el.querySelector('.pdfframe').src = d.file + '#view=FitH';
      el.querySelectorAll('.docbtn').forEach((b) => b.classList.toggle('on', b.dataset.doc === d.file));
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('.docbtn'); if (b) show(b.dataset.doc); });
    show(start || docs[0].file);
    return { show };
  };

  /* ---------- study guide ---------- */
  UI.guide = (lab) => {
    const G = D.guides[lab];
    const run = (ex) => { try { return R[ex.fn](...ex.args); } catch (e) { return UI.note('Could not render this example.', 'warn'); } };
    const exBlock = (ex) => `<details class="worked" open><summary>✏️ Worked example · ${ex.title}</summary><div class="worked-b">${run(ex)}</div></details>`;
    const toc = G.sections.map((s, i) => `<a href="#" data-goto="g${lab}-${i}">${i + 1}. ${s.h}</a>`).join('');
    const docs = D.docs.filter((d) => d.lab === lab);
    return `<div class="guide">
      <p class="g-intro">${G.intro}</p>
      <nav class="toc glass"><b>In this chapter</b>${toc}<a href="#" data-goto="g${lab}-pit">${G.sections.length + 1}. Common mistakes</a><a href="#" data-goto="g${lab}-pdf">${G.sections.length + 2}. PDFs for this lab</a></nav>
      ${G.sections.map((s, i) => `<section class="gsec" id="g${lab}-${i}"><h3><span class="gnum">${i + 1}</span>${s.h}</h3>${s.body}${s.widget ? UI.widgets[s.widget]() : ''}${s.after || ''}${s.ex ? exBlock(s.ex) : ''}${s.ex2 ? exBlock(s.ex2) : ''}</section>`).join('')}
      <section class="gsec" id="g${lab}-pit"><h3><span class="gnum">${G.sections.length + 1}</span>Common mistakes</h3><ul class="pitfalls">${G.pitfalls.map((p) => `<li>${p}</li>`).join('')}</ul></section>
      <section class="gsec" id="g${lab}-pdf"><h3><span class="gnum">${G.sections.length + 2}</span>PDFs for this lab</h3><p>Open them here in the <b>PDFs</b> tab, or in a new tab with ↗.</p>${UI.docList(docs)}</section>
    </div>`;
  };
  UI.deep = (lab) => {
    const G = D.deep && D.deep[lab];
    if (!G) return `<div class="guide"><p class="g-intro">The in-depth walkthrough for this lab is not written yet. Use Quick revision for now.</p></div>`;
    const run = (ex) => { try { return R[ex.fn](...ex.args); } catch (e) { return UI.note('Could not render this example.', 'warn'); } };
    const toc = G.sections.map((s, i) => `<a href="#" data-goto="d${lab}-${i}">${i + 1}. ${s.h}</a>`).join('');
    return `<div class="guide deep">
      <p class="g-intro">${G.intro}</p>
      <nav class="toc glass"><b>Walkthrough</b>${toc}</nav>
      ${G.sections.map((s, i) => `<section class="gsec" id="d${lab}-${i}"><h3><span class="gnum">${i + 1}</span>${s.h}</h3>${s.body}${s.widget ? `<details class="worked ref"><summary>📋 Reference table</summary><div class="worked-b">${UI.widgets[s.widget]()}</div></details>` : ''}${s.ex ? `<details class="worked"><summary>✏️ ${s.ex.title}</summary><div class="worked-b">${run(s.ex)}</div></details>` : ''}</section>`).join('')}
    </div>`;
  };
  UI.step = (n, title, html) => `<section class="step"><div class="step-h"><span class="step-n">${n}</span><span>${title}</span></div><div class="step-b">${html}</div></section>`;
  UI.kv = (pairs) => `<dl class="kv">${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  UI.note = (html, tone = '') => `<div class="note ${tone}">${html}</div>`;
  UI.mat = (rows, opts = {}) => {
    const hi = opts.hiCol;
    const head = opts.head ? `<tr class="mh">${opts.head.map((h, j) => `<td class="${j === hi ? 'hi' : ''}">${h}</td>`).join('')}</tr>` : '';
    return `<span class="mat-wrap">${opts.label ? `<span class="mat-label">${opts.label}</span>` : ''}<table class="mat">${head}${rows.map((r, i) => `<tr>${r.map((x, j) => `<td class="${j === hi ? 'hi' : ''} ${opts.hiRow === i ? 'hr' : ''}">${x}</td>`).join('')}</tr>`).join('')}</table></span>`;
  };
  UI.col = (v, label) => UI.mat(v.map((x) => [x]), { label });
  UI.word = (names, bits, opts = {}) => {
    const hi = new Set(opts.hi || []), flip = opts.flip;
    return `<table class="word ${opts.cls || ''}">
      ${names ? `<tr class="wn">${names.map((n, i) => `<td class="${hi.has(i) ? 'hi' : ''}">${n}</td>`).join('')}</tr>` : ''}
      <tr class="wb">${bits.map((b, i) => `<td class="${hi.has(i) ? 'hi' : ''}">${flip ? `<button class="flip" data-flip="${i}" title="Flip this bit">${b}</button>` : b}</td>`).join('')}</tr></table>`;
  };
  UI.divSteps = (steps, str, noteFn) => {
    if (!steps.length) return '<div class="dl">Degree already below the divisor: the remainder is the dividend itself.</div>';
    let h = '';
    steps.forEach((s, i) => {
      if (i === 0) h += `<div class="dl">${str(s.r)}</div>`;
      h += `<div class="dl sub">+ ${str(s.sub)} <span class="dn">${noteFn(s)}</span></div>`;
      h += `<div class="dl res">= ${str(s.nr)}</div>`;
    });
    return `<div class="division">${h}</div>`;
  };
  UI.codes = (rows, cls = '') => `<div class="coderow ${cls}">${rows.map((r) => `<span class="cell ${r.shift ? 'shift' : ''} ${r.bad ? 'bad' : ''}"><b>${esc(r.code)}</b><i>${esc(r.ch)}</i></span>`).join('')}</div>`;
  UI.blockBits = (blocks, cls = '') => `<div class="blocks ${cls}">${blocks.map((b, i) => `<span class="blk"><b>${b.join('')}</b><i>${i + 1}</i></span>`).join('')}</div>`;

  /* =========================================================
     LAB 1 renderers
     ========================================================= */
  const R = {};
  R.codes = (text) => {
    const t = String(text);
    const morse = L.morse(t);
    return `
      ${UI.step('1', 'Morse', `<div class="coderow morse">${morse.map((r) => `<span class="cell ${r.bad ? 'bad' : ''}"><b>${r.code === '/' ? '/' : r.code.replace(/\./g, '•').replace(/-/g, '▬')}</b><i>${esc(r.ch)}</i></span>`).join('')}</div>`)}
      ${UI.step('2', 'Baudot (5 bits)', UI.codes(L.baudot(t)) + UI.note('Shift codes (blue) are sent only when the subset changes. Space is in the upper subset, so it may need a number shift first.'))}
      ${UI.step('3', '7-bit ISO ASCII · b<sub>7</sub>…b<sub>1</sub>', UI.codes(L.ascii7(t)))}
      ${UI.step('4', 'BCD (6 bits)', UI.codes(L.bcd(t)))}
      ${UI.step('5', 'EBCDIC · B<sub>0</sub>…B<sub>7</sub>', UI.codes(L.ebcdic(t)))}`;
  };
  R.gray = (bitsStr, dir) => {
    const b = L.bits(bitsStr);
    if (!b.length) return UI.note('Type some 0s and 1s.');
    const res = dir === 'to' ? L.toGray(b) : L.fromGray(b);
    const from = dir === 'to' ? 'BN' : 'Gray', to = dir === 'to' ? 'Gray' : 'BN';
    return `${UI.note(dir === 'to' ? 'Copy the MSB, then g<sub>k</sub> = b<sub>k+1</sub> ⊕ b<sub>k</sub>.' : 'Copy the MSB, then b<sub>k</sub> = g<sub>k</sub> ⊕ b<sub>k+1</sub> (the bit you just found).')}
      <div class="eqs">${res.steps.map((s) => `<div>${s}</div>`).join('')}</div>
      <div class="result"><span>${from}: <b class="mono">${b.join('')}</b></span><span>${to}: <b class="mono">${res.out.join('')}</b></span></div>`;
  };
  R.pcm = (p) => {
    const r = L.pcm(p);
    const X = r.bipolar ? Math.max(Math.abs(p.lo), Math.abs(p.hi)) : p.hi - p.lo;
    return `<div class="eqs">
      <div>2<sup>n</sup> ≥ ${p.levels} ⇒ 2<sup>${r.n}</sup> = ${r.q} ≥ ${p.levels} ⇒ <b>n = ${r.n}</b> bits</div>
      <div>f<sub>s</sub> ≥ 2f ⇒ <b>f<sub>s min</sub> = 2 · ${fmt(p.f)} = ${fmt(r.fs)} kHz</b></div>
      <div>${r.bipolar ? `bipolar [${fmt(p.lo)}, ${fmt(p.hi)}] V ⇒ Δ = 2X/q` : `unipolar [${fmt(p.lo)}, ${fmt(p.hi)}] V ⇒ Δ = X/q`} = ${fmt(p.hi - p.lo)}/${r.q} = <b>${fmt(r.delta, 5)} V</b></div>
      <div>Ḋ<sub>PCM</sub> = f<sub>s</sub> · n = ${fmt(r.fs)} · ${r.n} = <b>${fmt(r.D)} kbit/s</b></div>
      <div>binary ⇒ Ḋ = ld 2 = 1, Ḋ<sub>PCM</sub> = Ṁ = 2B ⇒ <b>B = ${fmt(r.D)}/2 = ${fmt(r.B)} kHz</b></div>
    </div>${X ? '' : ''}`;
  };

  /* =========================================================
     LAB 2 renderer
     ========================================================= */
  const symName = (c) => (c === ' ' ? '␣' : esc(c));
  R.squeeze = (msg, opts = {}) => {
    const src = L.source(msg);
    if (src.N < 2 || src.M < 1) return UI.note('Type at least two characters.');
    const N = src.N;
    const sf = L.shannonFano(src.sorted), hf = L.huffman(src.sorted);
    const mSF = L.metrics(src, sf.codes), mH = L.metrics(src, hf.codes);
    const sIdx = (s) => `s<sub>${s.first}</sub>`;

    const srcMat = `<div class="srcmat">S: ${UI.mat([src.syms.map((s) => symName(s.ch)), src.syms.map((s) => `${s.count}/${N}`)])} ⇒ M = ${src.M}, N = ${N}</div>`;

    // Shannon–Fano table with partition columns
    const depth = Math.max(1, sf.depth);
    let sfRows = '';
    src.sorted.forEach((s, r) => {
      let cells = '';
      for (let lv = 0; lv < depth; lv++) {
        const g = sf.groups.find((G) => G.level === lv && G.start <= r && r < G.end);
        if (!g) cells += '<td class="pe"></td>';
        else if (g.start === r) cells += `<td class="pc" rowspan="${g.end - g.start}">${g.bit}</td>`;
      }
      sfRows += `<tr><td>${sIdx(s)} = ${symName(s.ch)}</td><td>${s.count}/${N}</td>${cells}<td class="mono">${sf.codes.get(s.ch)}</td><td>${sf.codes.get(s.ch).length}</td></tr>`;
    });
    const sfTable = `<div class="tscroll"><table class="grid"><thead><tr><th>S = {s<sub>i</sub>}</th><th>P = {p<sub>i</sub>}</th><th colspan="${depth}">Partitions</th><th>C = {c<sub>i</sub>}</th><th>l<sub>i</sub></th></tr></thead><tbody>${sfRows}</tbody></table></div>`;

    // Huffman table with reduction columns
    const cols = hf.cols;
    const R_ = cols.length - 1;
    let hRows = '';
    for (let r = 0; r < src.M; r++) {
      const s = src.sorted[r];
      const code = hf.codes.get(s.ch);
      const l0 = [...code].filter((x) => x === '0').length;
      let red = '';
      for (let c = 1; c <= R_; c++) {
        const node = cols[c][r];
        const merging = c < R_ && r >= cols[c].length - 2;
        red += node ? `<td class="${merging ? 'mg' : ''}">${node.count}/${N}<span class="hc">${node.code}</span></td>` : '<td class="pe"></td>';
      }
      const merging0 = R_ > 0 && r >= cols[0].length - 2;
      hRows += `<tr><td>${sIdx(s)} = ${symName(s.ch)}</td><td class="${merging0 ? 'mg' : ''}">${s.count}/${N}</td><td class="mono">${code}</td>${red}<td>${code.length}</td><td>${l0}</td><td>${code.length - l0}</td></tr>`;
    }
    const hTable = `<div class="tscroll"><table class="grid"><thead><tr><th>S</th><th>P</th><th>C</th>${Array.from({ length: R_ }, (_, i) => `<th>R<sub>${i + 1}</sub></th>`).join('')}<th>l<sub>i</sub></th><th>l<sub>i0</sub></th><th>l<sub>i1</sub></th></tr></thead><tbody>${hRows}</tbody></table></div>`;

    const seq = (m) => `<div class="coderow">${m.encoded.map((c, i) => `<span class="cell"><b>${c}</b><i>${symName(src.chars[i])}</i></span>`).join('')}</div><div class="result"><span>⇒ <b>${m.totalBits} bits</b></span></div>`;

    const lsum = src.sorted.map((s) => `${hf.codes.get(s.ch).length}·${s.count}/${N}`).join(' + ');
    const Hsum = src.sorted.map((s) => `${s.count}/${N} ld(${s.count}/${N})`).join(' + ');
    const m = mH;
    const n0sum = m.rows.map((r) => `${r.l0}·${r.s.count}/${N}`).join(' + ');
    const n1sum = m.rows.map((r) => `${r.l1}·${r.s.count}/${N}`).join(' + ');
    const metrics = `<div class="eqs">
      <div><b>l̄</b> = Σ l<sub>i</sub>p<sub>i</sub> = ${lsum} = ${m.sumLiCi}/${N} ≈ <b>${fmt(m.lbar)}</b> bits</div>
      <div><b>l̄<sub>min</sub> = H(S)</b> = −[${Hsum}] ≈ <b>${fmt(m.H)}</b> bits/symbol</div>
      <div><b>η<sub>c</sub></b> = l̄<sub>min</sub>/l̄ = ${fmt(m.H)}/${fmt(m.lbar)} ≈ <b>${fmt(m.eta * 100, 1)}%</b></div>
      <div>2<sup>l<sub>u</sub></sup> ≥ ${src.M} ⇒ l<sub>u</sub> = ${m.lu} ⇒ <b>R<sub>c</sub></b> = ${m.lu}/${fmt(m.lbar)} ≈ <b>${fmt(m.Rc)}</b> ${m.Rc > 1 ? '> 1 → compression' : '≤ 1 → no gain'}</div>
      <div>Uniform code: ${m.lu} · ${N} = ${m.uniformBits} bits vs Huffman ${m.totalBits} bits.</div>
    </div>`;
    const adapt = `<div class="eqs">
      <div>N<sub>0</sub> = Σ p<sub>i</sub>l<sub>i0</sub> = ${n0sum} = ${m.zeros}/${N}</div>
      <div>N<sub>1</sub> = Σ p<sub>i</sub>l<sub>i1</sub> = ${n1sum} = ${m.ones}/${N}</div>
      <div><b>p(0)</b> = N<sub>0</sub>/(N<sub>0</sub>+N<sub>1</sub>) = <b>${m.zeros}/${m.totalBits}</b> ≈ ${fmt(m.p0)}, <b>p(1)</b> = <b>${m.ones}/${m.totalBits}</b> ≈ ${fmt(m.p1)}</div>
      <div>X: ( 0, 1 over ${fmt(m.p0)}, ${fmt(m.p1)} ), p(0) + p(1) = 1</div>
    </div>`;
    const lossless = `<div class="eqs">
      <div>H(X) = −[p(0) ld p(0) + p(1) ld p(1)] ≈ <b>${fmt(m.HX)}</b> bits/symbol</div>
      <div>H(S) = l̄ · H(X): ${fmt(m.H)} vs ${fmt(m.lbar)} · ${fmt(m.HX)} = <b>${fmt(m.lbar * m.HX)}</b> ${Math.abs(m.H - m.lbar * m.HX) < 0.02 ? '✓' : '(close, the code is not perfectly efficient)'}</div>
    </div>`;
    const info = `<div class="tscroll"><table class="grid small"><thead><tr><th>s<sub>i</sub></th><th>p<sub>i</sub></th><th>i(s<sub>i</sub>) = −ld p<sub>i</sub></th></tr></thead><tbody>${m.rows.map((r) => `<tr><td>${symName(r.s.ch)}</td><td>${r.s.count}/${N}</td><td>${fmt(r.info)} bits</td></tr>`).join('')}</tbody></table></div>
      <div class="eqs"><div>Whole sequence: I = N · H(S) = ${N} · ${fmt(m.H)} ≈ <b>${fmt(m.I, 2)} bits</b></div></div>`;

    return `
      ${UI.step('0', 'The source', srcMat)}
      ${UI.step('a', 'Shannon–Fano', sfTable + seq(mSF))}
      ${UI.step('a', 'Huffman', hTable + UI.note('Pink cells are the two smallest, merged into the next column. Each column shows the final code of that entry.') + seq(mH))}
      ${UI.step('b', 'Efficiency (Huffman)', metrics)}
      ${UI.step('c', 'Statistical adaptation to the channel', adapt)}
      ${UI.step('d', 'Lossless compression check', lossless)}
      ${UI.step('e', 'Amount of information', info)}
      ${mSF.totalBits !== mH.totalBits ? UI.note(`Shannon–Fano used ${mSF.totalBits} bits, Huffman ${mH.totalBits}. Huffman is never worse.`, 'warn') : UI.note('Both methods give the same lengths here, so the same efficiency.')}`;
  };
  R.squeezeDecode = (msg, bits) => {
    const src = L.source(msg);
    if (src.N < 2) return '';
    const hf = L.huffman(src.sorted);
    const d = L.prefixDecode(L.clean(bits), hf.codes);
    return `<div class="coderow">${d.segs.map((s) => `<span class="cell"><b>${s.code}</b><i>${symName(s.ch)}</i></span>`).join('')}${d.rest ? `<span class="cell bad"><b>${d.rest}</b><i>?</i></span>` : ''}</div>
      <div class="result"><span>Text: <b>${esc(d.text) || '—'}</b></span>${d.rest ? '<span>Leftover bits do not form a codeword.</span>' : ''}</div>`;
  };

  /* =========================================================
     LAB 3 renderer
     ========================================================= */
  R.hamming = (p, opts = {}) => {
    const lay = L.ham.layout(p.kind, p.n);
    const H = L.ham.matrix(lay);
    const names = lay.cols.map(lay.name);
    const colIdx = lay.cols.map((j) => j);
    const seq = L.bits(p.seq);
    const blocks = L.chunk(seq.length ? seq : new Array(lay.m).fill(0), lay.m);
    const enc = blocks.map((b) => L.ham.encode(lay, b));
    const first = enc[0];
    const k = lay.k;

    let design = '';
    if (p.kind === 'perfect') {
      design = `<div class="eqs">
        <div>t = 1 ⇒ Hamming group code. Perfect: Σ<sub>i=1</sub><sup>t</sup> C<sub>n</sub><sup>i</sup> = 2<sup>k</sup> − 1 ⇒ C<sub>n</sub><sup>1</sup> = n = 2<sup>k</sup> − 1</div>
        <div>n = m + k ⇒ 2<sup>k</sup> = m + k + 1 ⇒ m = ${lay.m} ⇒ 2<sup>${k}</sup> = ${lay.m + k + 1} ⇒ <b>k = ${k}</b>, <b>n = ${lay.len}</b> ⇒ H(${lay.len},${lay.m})</div>
        <div>Control symbols on positions 2<sup>i</sup>: ${lay.control.join(', ')}</div></div>`;
    } else if (p.kind === 'extended') {
      design = `<div class="eqs">
        <div>From H(${lay.n0},${lay.n0 - k}): n* = n + 1 = ${lay.len}, k* = k + 1 = ${k + 1}, m* = m = ${lay.m} ⇒ <b>H*(${lay.len},${lay.m})</b></div>
        <div>H* = [0 H; 1 1 … 1]: a zero column for c<sub>0</sub> in front, a row of ones underneath.</div></div>`;
    } else {
      const dropped = [];
      for (let j = 1; j <= lay.n0; j++) if (L.popcount(j) % 2 === 0) dropped.push(j);
      design = `<div class="eqs">
        <div>From H(${lay.n0},${lay.n0 - k}) drop the columns with an even number of 1s: ${dropped.join(', ')}</div>
        <div>Keep ${lay.cols.join(', ')} ⇒ n<sub>s</sub> = ${lay.len}, k<sub>s</sub> = k = ${k}, m<sub>s</sub> = ${lay.len} − ${k} = ${lay.m} ⇒ <b>H<sub>s</sub>(${lay.len},${lay.m})</b></div></div>`;
    }

    const eqText = first.eqs.map((e) => `<div>${e.c === 0 ? 'c<sub>0</sub>' : `c<sub>${e.c}</sub>`} = ${e.terms.map((j) => lay.name(j)).join(' + ')} = ${e.vals.join(' ⊕ ')} = <b>${e.val}</b></div>`).join('');
    const hMat = UI.mat(H, { head: colIdx.map(String), label: `H${p.kind === 'extended' ? '*' : p.kind === 'shortened' ? '<sub>s</sub>' : ''} [${H.length}×${lay.len}] =` });

    const encoding = `${hMat}
      <p class="small-p">Encoding law: H · vᵀ = 0, v = [${names.join(' ')}]</p>
      <div class="eqs">${eqText}</div>
      <p class="small-p">Info block i<sub>1</sub> = ${blocks[0].join('')} → ${lay.info.map(lay.name).join(' ')}</p>
      ${UI.word(names, first.v, { hi: lay.cols.map((j, i) => (lay.info.includes(j) ? -1 : i)).filter((i) => i >= 0), cls: 'ctrl' })}
      <div class="result"><span>v<sub>1</sub> = <b class="mono">[${first.v.join(' ')}]</b></span></div>
      ${blocks.length > 1 ? `<details class="more"><summary>All ${blocks.length} codewords</summary>${UI.blockBits(enc.map((e) => e.v))}</details>` : ''}`;

    const props = `<div class="eqs">
      <div>Info split into blocks of m = ${lay.m}: ${blocks.map((b) => b.join('')).join(' | ')}${seq.length % lay.m ? ' (last block padded with 0s)' : ''}</div>
      <div><b>Length</b> = blocks · n = ${blocks.length} · ${lay.len} = <b>${blocks.length * lay.len} bits</b></div>
      <div><b>d = w<sub>min</sub> = ${lay.d}</b> (2<sup>m</sup> = ${2 ** lay.m} codewords, lightest non-zero one has weight ${lay.d})</div>
      ${p.kind === 'perfect' ? `<div>d ≥ 2t + 1 ⇒ 3 ≥ 2t + 1 ⇒ <b>t = 1</b>: one-error-correcting.</div>` : `<div>Hybrid: d ≥ e + t + 1, e > t ⇒ 4 ≥ 2 + 1 + 1 ⇒ <b>t = 1, e = 2</b>: corrects one error, detects two.</div>`}
    </div>`;

    let decode = '';
    const rb = L.bits(p.r);
    if (rb.length) {
      if (rb.length !== lay.len) decode = UI.note(`The received word needs ${lay.len} bits, you typed ${rb.length}.`, 'warn');
      else {
        const d = L.ham.decode(lay, rb);
        const Sv = d.S;
        const colHi = d.status === 'single' ? d.errIdx : undefined;
        const verdict = {
          ok: 'S = 0 ⇒ no errors (or undetectable ones). The word is accepted as is.',
          single: p.kind === 'extended' ? `S ∈ H* (column ${d.errPos}) ⇒ one correctable error on ${lay.name(d.errPos)}.` : `S = h<sub>${d.errPos}</sub> ⇒ bit ${d.errPos} (${lay.name(d.errPos)}) is wrong.`,
          double: 'S ≠ 0 and S ∉ H* ⇒ 2 errors detected. Cannot correct: ask for retransmission.',
          notcol: 'S ≠ 0 and matches no column of H<sub>s</sub> ⇒ more than one error, detected but not correctable.',
        }[d.status];
        decode = `<p class="small-p">${opts.interactive ? 'Click any bit of r to flip it.' : ''}</p>
          ${UI.word(names, rb, { flip: opts.interactive, hi: colHi !== undefined ? [colHi] : [] })}
          <div class="mrow">${UI.mat(H, { hiCol: colHi, label: 'S = H · rᵀ =' })}<span class="op">·</span>${UI.col(rb)}<span class="op">=</span>${UI.col(Sv)}</div>
          ${UI.note(verdict, d.status === 'ok' ? 'good' : d.status === 'single' ? '' : 'warn')}
          ${d.status === 'single' ? `<div class="xor">${UI.word(null, ['r', ...rb])}${UI.word(null, ['e', ...d.e])}${UI.word(null, ['v', ...d.v], { cls: 'sum' })}</div>
          <div class="result"><span>v = <b class="mono">[${d.v.join(' ')}]</b></span><span>info: <b class="mono">${d.info.join('')}</b></span></div>
          ${p.kind === 'perfect' && opts.compare && opts.compare.length === lay.len && opts.compare.join('') !== d.v.join('') ? UI.note(`This does not match v<sub>1</sub> = ${opts.compare.join('')}: with 2+ errors the perfect code corrects the wrong bit and adds a third error.`, 'warn') : ''}` : ''}`;
      }
    }
    return `
      ${UI.step('1', 'Code design', design)}
      ${UI.step('2', 'Encoding', encoding)}
      ${UI.step('3', 'Length, distance, control capacity', props)}
      ${decode ? UI.step('4', 'Decoding', decode) : ''}`;
  };

  /* =========================================================
     LAB 4 renderers
     ========================================================= */
  const p2 = L.p2.str;
  R.gfTable = (k, hi = []) => {
    const F = L.GF(k);
    const hs = new Set(hi);
    let rows = `<tr class="${hs.has(0) ? 'hi' : ''}"><td>0</td><td>0</td><td class="mono">(${'0'.repeat(k)})</td></tr>`;
    for (let i = 0; i < F.n; i++) {
      const a = F.exp[i];
      rows += `<tr class="${hs.has(a) ? 'hi' : ''}"><td>${F.ename(i)}</td><td>${F.polyRep(a)}</td><td class="mono">(${F.matRep(a)})</td></tr>`;
    }
    return `<div class="tscroll"><table class="grid gf"><thead><tr><th>0 and α<sup>i</sup></th><th>polynomial</th><th>matrix ${F.matHeader()}</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small-p">GF(2<sup>${k}</sup>) generated by p(x) = ${p2(L.p2.fromMSB(F.prim.toString(2).split('').map(Number)))}. α<sup>${F.n}</sup> = 1.</p>`;
  };
  R.bchEnc = (codeIdx, infoStr) => {
    const code = D.tables.bchCodes[codeIdx];
    const c = L.bch.parse(code);
    const seq = L.bits(infoStr);
    const blocks = L.chunk(seq.length ? seq : new Array(c.m).fill(0), c.m);
    const E = L.bch.encode(code, blocks[0]);
    const octBits = code.g.split('').map((d) => parseInt(d, 8).toString(2).padStart(3, '0')).join(' ');
    const vNames = Array.from({ length: c.n }, (_, i) => `a<sub>${c.n - 1 - i}</sub>`);
    return `
      ${UI.step('1', 'Code design', `<div class="eqs">
        <div>n = ${c.n}, t = ${c.t} ⇒ <b>m = ${c.m}</b> and g = ${code.g} (octal), read from the BCH generator table below (annex, Table 1)</div></div>
        ${UI.widgets.bchTable(codeIdx)}<div class="eqs">
        <div>n = m + k′ ⇒ <b>k′ = ${c.n} − ${c.m} = ${c.kp}</b> control symbols</div>
        <div>n = 2<sup>k</sup> − 1 ⇒ 2<sup>k</sup> = ${c.n + 1} ⇒ <b>k = ${c.k}</b> ⇒ GF(2<sup>${c.k}</sup>)</div>
        <div>g(x) of degree k′ (table): ${code.g} (octal) → ${octBits} (binary) ⇒ <b>g(x) = ${p2(c.g)}</b></div></div>`)}
      ${UI.step('2', 'Encoding (systematic)', `<div class="eqs">
        <div>v(x) = x<sup>k′</sup> · i(x) + rem [x<sup>k′</sup> · i(x) / g(x)]</div>
        <div>Blocks of m = ${c.m}: ${blocks.map((b) => b.join('')).join(' | ')}</div>
        <div>i<sub>1</sub> = ${blocks[0].join('')} ⇒ i(x) = ${p2(E.i)}</div>
        <div>x<sup>${c.kp}</sup> · i(x) = ${p2(E.shifted)}</div></div>
        ${UI.divSteps(E.dm.steps, p2, (s) => `(${s.s === 0 ? '1' : s.s === 1 ? 'x' : `x${sup(s.s)}`} · g)`)}
        <div class="eqs"><div>rem = <b>${p2(E.dm.r)}</b></div><div>v(x) = ${p2(E.v)}</div></div>
        ${UI.word(vNames, E.vBits, { hi: Array.from({ length: c.kp }, (_, i) => c.m + i), cls: 'ctrl' })}
        <div class="result"><span>v<sub>1</sub> = <b class="mono">${E.vBits.slice(0, c.m).join('')} ${E.vBits.slice(c.m).join('')}</b></span><span>info | control</span></div>`)}
      ${UI.step('3', 'Control properties and length', `<div class="eqs">
        <div>BCH is error-correcting: <b>d = 2t + 1 = ${2 * c.t + 1}</b></div>
        <div>t ≥ k′/k: ${c.t} ≥ ${c.kp}/${c.k} = ${fmt(c.kp / c.k, 2)} ✓</div>
        <div><b>Length</b> = ${blocks.length} blocks · n = ${blocks.length} · ${c.n} = <b>${blocks.length * c.n} bits</b></div></div>`)}`;
  };
  R.bchDec = (codeIdx, rStr, opts = {}) => {
    const code = D.tables.bchCodes[codeIdx];
    const rb = L.bits(rStr);
    if (rb.length !== code.n) return UI.note(`The received word needs n = ${code.n} bits, you typed ${rb.length}.`, 'warn');
    const res = L.bch.decode(code, rb);
    const { F, c } = res;
    const n = c.n;
    const rNames = Array.from({ length: n }, (_, i) => `r<sub>${n - 1 - i}</sub>`);
    const syn = res.synSteps.map((st) => {
      const terms = st.terms.map((t) => (st.j === 1 ? F.ename(t.e) : `α<sup>${st.j}·${t.e}</sup>`)).join(' + ') || '0';
      const reduced = st.j === 1 ? '' : ` = ${st.terms.map((t) => F.ename(t.red)).join(' + ')}`;
      const vec = st.terms.length ? `<span class="vecsum">${st.terms.map((t) => F.matRep(F.alpha(t.red))).join(' ⊕ ')} = ${F.matRep(st.val)}</span>` : '';
      return `<div>S<sub>${st.j}</sub> = r(α<sup>${st.j}</sup>) = ${terms}${reduced} = <b>${F.name(st.val)}</b> ${vec}</div>`;
    }).join('');
    let out = `
      ${UI.step('0', 'Received word', `${opts.interactive ? '<p class="small-p">Click any bit of r to flip it.</p>' : ''}${UI.word(rNames, rb, { flip: opts.interactive, hi: (res.errs || []).map((d) => n - 1 - d) })}
        <div class="eqs"><div>BCH generator table (annex): n = ${n}, t = ${c.t} ⇒ m = ${c.m} ⇒ k′ = n − m = ${c.kp}</div><div>n = 2<sup>k</sup> − 1 ⇒ k = ${c.k} ⇒ GF(2<sup>${c.k}</sup>), α<sup>${n}</sup> = 1. Vector sums use the matrix form ${F.matHeader()}.</div><div>r(x) = ${p2(res.r)}</div></div>`)}
      ${UI.step('1', `Syndromes (t = ${c.t} ⇒ S = (${res.synSteps.map((s) => `S<sub>${s.j}</sub>`).join(', ')}))`, `<div class="eqs">${syn}</div>`)}`;
    if (res.status === 'ok') return out + UI.note('All syndromes are 0 ⇒ r is a codeword. No errors (or undetectable ones).', 'good');
    if (res.sigma) {
      const sig = res.sigma.map((s, i) => `σ<sub>${i + 1}</sub> = <b>${F.name(s)}</b>`).join(', ');
      const formula = c.t === 1 ? 'σ<sub>1</sub> = S<sub>1</sub>' : c.t === 2 ? 'σ<sub>1</sub> = S<sub>1</sub>, σ<sub>2</sub> = (S<sub>3</sub> + S<sub>1</sub>³)/S<sub>1</sub>' : 'σ<sub>1</sub> = S<sub>1</sub>, σ<sub>2</sub> = (S<sub>1</sub>²S<sub>3</sub> + S<sub>5</sub>)/(S<sub>1</sub>³ + S<sub>3</sub>), σ<sub>3</sub> = (S<sub>1</sub>³ + S<sub>3</sub>) + S<sub>1</sub>σ<sub>2</sub>';
      out += UI.step('2', 'Error polynomial σ(x)', `<div class="eqs"><div>${formula}</div><div>${sig}</div></div>`);
    }
    if (res.chien) {
      const rows = res.chien.map((ch) => `<tr class="${ch.hit ? 'hit' : ''}"><td>${ch.j}</td><td>${ch.terms.map((t) => F.ename(t.e)).join(' + ') || '0'}</td><td>${F.name(ch.val)}</td><td>${ch.hit ? `= 1 ⇒ r<sub>${n - ch.j}</sub> wrong` : '≠ 1'}</td></tr>`).join('');
      out += UI.step('3', 'Chien search: Σ σ<sub>i</sub>α<sup>ij</sup> = 1 ?', `<div class="tscroll"><table class="grid small"><thead><tr><th>j</th><th>Σ σ<sub>i</sub>α<sup>ij</sup></th><th>value</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`);
    }
    if (res.status === 'fail') return out + UI.note(res.note || 'Too many errors for this code.', 'warn');
    const e = rb.map((_, i) => (res.errs.includes(n - 1 - i) ? 1 : 0));
    out += UI.step('4', 'Correction', `<div class="xor">${UI.word(null, ['r', ...rb])}${UI.word(null, ['e', ...e])}${UI.word(null, ['v', ...res.v], { cls: 'sum' })}</div>
      <div class="result"><span>Errors on ${res.errs.map((d) => `r<sub>${d}</sub>`).join(', ')}</span><span>v = <b class="mono">${res.v.join('')}</b></span></div>`);
    return out;
  };
  R.rsEnc = (p) => {
    const F = L.GF(p.k), n = F.n, kp = n - p.m, t = kp / 2;
    if (kp <= 0 || kp % 2) return UI.note('n − m must be even and positive (k′ = 2t).', 'warn');
    let bits = L.bits(p.seq);
    if (!bits.length) bits = [0];
    const padBits = (p.k - (bits.length % p.k)) % p.k;
    const groups = L.chunk(bits, p.k);
    const elems = groups.map((g) => F.parseMat(g.join('')));
    const chars = elems.map(F.charOf);
    const charBlocks = L.chunk(chars, p.m, 0);
    const info = charBlocks[0].map(F.fromChar);
    const E = L.rs.encode(F, p.m, p.p, info);
    const pq = (x) => L.pq.str(F, x);
    const roots = Array.from({ length: 2 * t }, (_, j) => `(x + ${F.ename(p.p + j)})`).join('');
    const gSteps = E.G.steps.map((s, i) => `<div>${i === 0 ? '' : '× (x + ' + F.ename(s.e) + ') ⇒ '}${pq(s.g)}</div>`).join('');
    const charMap = `<div class="tscroll"><table class="grid small"><thead><tr><th></th>${['0', ...Array.from({ length: n }, (_, i) => F.ename(i))].map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody><tr><td>char</td>${Array.from({ length: n + 1 }, (_, i) => `<td>${i}</td>`).join('')}</tr></tbody></table></div>`;
    const vNames = Array.from({ length: n }, (_, i) => `a<sub>${n - 1 - i}</sub>`);
    return `
      ${UI.step('1', 'Code design', `<div class="eqs">
        <div>RS(${n},${p.m}): n = m + k′ ⇒ <b>k′ = ${kp}</b> control characters</div>
        <div>n = 2<sup>k</sup> − 1 ⇒ <b>k = ${p.k}</b> ⇒ GF(2<sup>${p.k}</sup>), each character is ${p.k} bits</div>
        <div><b>t = k′/2 = ${t}</b>, <b>d = 2t + 1 = ${2 * t + 1}</b></div></div>`)}
      ${UI.step('2', 'Generator polynomial', `<div class="eqs"><div>g(x) = ${roots}, p = ${p.p}</div>${gSteps}<div><b>g(x) = ${pq(E.G.g)}</b></div></div>`)}
      ${UI.step('3', 'Bits → characters', `${UI.note('RS works on characters, not bits: group k bits into one character using the matrix form from the GF table.')}
        <div class="coderow">${groups.map((g, i) => `<span class="cell"><b>${g.join('')}</b><i>${F.name(elems[i])} → ${chars[i]}</i></span>`).join('')}</div>
        ${padBits ? `<p class="small-p">The last group was padded with ${padBits} zero bit(s).</p>` : ''}
        ${charMap}
        <div class="eqs"><div>Characters in blocks of m = ${p.m}: ${charBlocks.map((b) => `[${b.join(' ')}]`).join(' ')}</div></div>`)}
      ${UI.step('4', 'Encoding block 1', `<div class="eqs">
        <div>i<sub>1</sub> = [${charBlocks[0].join(' ')}] = [${info.map(F.name).join(' ')}] ⇒ i(x) = ${pq(E.i)}</div>
        <div>x<sup>${kp}</sup> · i(x) = ${pq(E.shifted)}</div></div>
        ${UI.divSteps(E.dm.steps, pq, (s) => `(${F.name(s.c)}${s.s ? (s.s === 1 ? 'x' : `x${sup(s.s)}`) : ''} · g)`)}
        <div class="eqs"><div>rem = <b>${pq(E.dm.r)}</b></div><div>v(x) = ${pq(E.v)}</div></div>
        ${UI.word(vNames, E.vMSB.map(F.name), { hi: Array.from({ length: kp }, (_, i) => p.m + i), cls: 'ctrl' })}
        <div class="result"><span>v = <b class="mono">[${E.vMSB.slice(0, p.m).map(F.charOf).join(' ')} | ${E.vMSB.slice(p.m).map(F.charOf).join(' ')}]</b></span><span>binary: <b class="mono">${E.vMSB.map((a) => F.matRep(a)).join(' ')}</b></span></div>`)}
      ${UI.step('5', 'Length', `<div class="eqs"><div>${charBlocks.length} block(s) · n = ${charBlocks.length} · ${n} = <b>${charBlocks.length * n} characters</b> = ${charBlocks.length * n} · k = <b>${charBlocks.length * n * p.k} bits</b></div></div>`)}`;
  };

  R.rsDec = (p, opts = {}) => {
    const F = L.GF(p.k), n = F.n, kp = n - p.m, t = kp / 2;
    const chars = String(p.r).replace(/[^0-9]/g, '').split('').map(Number);
    if (chars.length !== n) return UI.note(`Type n = ${n} characters (digits 0–${n}), you typed ${chars.length}.`, 'warn');
    if (chars.some((c) => c > n)) return UI.note(`Characters go from 0 to ${n} in GF(2<sup>${p.k}</sup>).`, 'warn');
    const rE = chars.map(F.fromChar);
    const res = L.rs.decode(F, p.m, rE);
    const pq = (x) => L.pq.str(F, x);
    const vNames = Array.from({ length: n }, (_, i) => `r<sub>${n - 1 - i}</sub>`);
    const ev = (i) => `S<sub>${i}</sub> = r(α<sup>${i}</sup>) = <b>${F.name(res.S[i])}</b>`;
    let out = UI.step('0', 'Code and received word', `<div class="eqs">
        <div>RS(${n},${p.m}): k′ = ${kp}, t = k′/2 = ${t}, GF(2<sup>${p.k}</sup>), α<sup>${n}</sup> = 1</div>
        <div>r = [${chars.join(' ')}] = [${rE.map(F.name).join(' ')}] ⇒ r(x) = ${pq(res.r)}</div></div>
        ${opts.interactive ? '' : ''}${UI.word(vNames, rE.map(F.name), { hi: (res.pos || []).map((d) => n - 1 - d) })}`);
    out += UI.step('1', `Syndromes S<sub>i</sub> = r(α<sup>i</sup>), i = 1 … ${2 * t}`, `<div class="eqs">${Array.from({ length: 2 * t }, (_, i) => `<div>${ev(i + 1)}</div>`).join('')}</div>`);
    if (res.status === 'ok') return out + UI.note('All syndromes are 0 ⇒ no errors.', 'good');
    if (res.sigma) {
      const f = t === 1 ? 'σ₁ = S₂/S₁' : 'σ₁ = (S₁S₄ + S₃S₂)/(S₂² + S₁S₃), σ₂ = (S₂S₄ + S₃²)/(S₂² + S₁S₃)';
      out += UI.step('2', 'Error locator', `<div class="eqs"><div>${f}</div><div>${res.sigma.map((s, i) => `σ<sub>${i + 1}</sub> = <b>${F.name(s)}</b>`).join(', ')}</div></div>`);
    }
    if (res.chien) {
      out += UI.step('3', 'Chien search', `<div class="tscroll"><table class="grid small"><thead><tr><th>j</th><th>Σ σ<sub>i</sub>α<sup>ij</sup></th><th>value</th><th></th></tr></thead><tbody>${res.chien.map((ch) => `<tr class="${ch.hit ? 'hit' : ''}"><td>${ch.j}</td><td>${ch.terms.map((q) => F.ename(q.e)).join(' + ')}</td><td>${F.name(ch.val)}</td><td>${ch.hit ? `= 1 ⇒ position ${n - ch.j}, X = ${F.ename(n - ch.j)}` : '≠ 1'}</td></tr>`).join('')}</tbody></table></div>`);
    }
    if (res.status === 'fail') return out + UI.note(res.note, 'warn');
    const yf = res.Y.length === 1 ? 'Y = S₁²/S₂' : 'Y₁ = (S₁X₂ + S₂)/(X₁X₂ + X₁²), Y₂ = (S₁X₁ + S₂)/(X₁X₂ + X₂²)';
    out += UI.step('4', 'Error values and correction', `<div class="eqs"><div>${yf}</div>
      ${res.pos.map((d, k) => `<div>Y<sub>${k + 1}</sub> = <b>${F.name(res.Y[k])}</b> ⇒ v<sub>${d}</sub> = r<sub>${d}</sub> ⊕ Y<sub>${k + 1}</sub> = ${F.name(rE[n - 1 - d])} + ${F.name(res.Y[k])} = <b>${F.name(res.v[n - 1 - d])}</b> → ${F.charOf(res.v[n - 1 - d])}</div>`).join('')}</div>
      <div class="result"><span>v = <b class="mono">[${res.v.map(F.charOf).join(' ')}]</b></span><span>info: <b class="mono">[${res.v.slice(0, p.m).map(F.charOf).join(' ')}]</b></span></div>`);
    return out;
  };

  /* =========================================================
     LAB 5 renderers
     ========================================================= */
  UI.lfsrSvg = (s, state, mode) => {
    const k = s.k, w = 64, gap = 10, x0 = 150, y0 = 20;
    const W = x0 + k * (w + gap) + 20;
    let cells = '';
    for (let idx = 0; idx < k; idx++) {
      const j = k - 1 - idx; // draw C(k-1) on the left
      const x = x0 + idx * (w + gap);
      const v = state ? state[j] : 0;
      cells += `<rect x="${x}" y="${y0}" width="${w}" height="40" rx="9" class="cellr ${v ? 'on' : ''}"/>
        <text x="${x + w / 2}" y="${y0 + 17}" class="cl">C${j}</text><text x="${x + w / 2}" y="${y0 + 34}" class="cv">${v}</text>`;
      if (s.g[j]) cells += `<line x1="${x + w / 2}" y1="${y0 + 40}" x2="${x + w / 2}" y2="${y0 + 78}" class="wire"/><circle cx="${x + w / 2}" cy="${y0 + 78}" r="3" class="dot"/><text x="${x + w / 2 + 6}" y="${y0 + 60}" class="tap">g${j}</text>`;
    }
    const busR = x0 + (k - 1) * (w + gap) + w / 2;
    const bx = 100, by = y0 + 78, sy = y0 + 20;
    return `<svg viewBox="0 0 ${W} 150" class="lfsr" role="img" aria-label="Shift register with ${k} cells">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="dot"/></marker></defs>
      ${cells}
      <line x1="${bx + 12}" y1="${by}" x2="${busR}" y2="${by}" class="wire"/>
      <circle cx="${bx}" cy="${by}" r="12" class="xor"/><text x="${bx}" y="${by + 6}" class="xt">⊕</text><text x="${bx + 16}" y="${by - 6}" class="tap">S₁</text>
      <circle cx="${bx}" cy="${sy}" r="12" class="xor"/><text x="${bx}" y="${sy + 6}" class="xt">⊕</text><text x="${bx - 6}" y="${sy - 16}" class="tap">S₂</text>
      <line x1="${bx}" y1="${by - 12}" x2="${bx}" y2="${sy + 12}" class="wire" marker-end="url(#ah)"/>
      <line x1="${bx + 12}" y1="${sy}" x2="${x0 - 2}" y2="${sy}" class="wire" marker-end="url(#ah)"/>
      <line x1="14" y1="${sy}" x2="${bx - 13}" y2="${sy}" class="wire" marker-end="url(#ah)"/><text x="14" y="${sy - 8}" class="tap">i in</text>
      <line x1="${bx - 12}" y1="${by}" x2="14" y2="${by}" class="wire" marker-end="url(#ah)"/><text x="14" y="${by - 8}" class="tap">v out</text>
      <text x="14" y="${by + 40}" class="tap">${mode}</text>
    </svg>`;
  };
  R.cycEnc = (gStr, infoStr) => {
    const s = L.cyc.setup(gStr);
    const info = L.bits(infoStr).slice(0, s.m);
    while (info.length < s.m) info.push(0);
    const enc = L.cyc.encLFSR(s, info);
    const alg = L.cyc.algebraic(s, info);
    const hp = L.cyc.hpoly(s);
    const H = L.cyc.Hmatrix(s, hp.h);
    const eq = L.cyc.equations(s, H);
    const mm = L.cyc.matrixMethod(s, enc.v);
    const a = (i) => `a<sub>${i}</sub>`;
    const vNames = Array.from({ length: s.n }, (_, i) => a(s.n - 1 - i));
    const cellHead = Array.from({ length: s.k }, (_, i) => `C<sub>${s.k - 1 - i}</sub>`);
    const rows = enc.rows.map((r) => `<tr data-t="${r.t}" class="${r.K === 2 ? 'k2' : ''}"><td>${r.t}</td><td>${r.K}</td><td>${r.inp ?? '—'}</td>${r.C.slice().reverse().map((x) => `<td>${x}</td>`).join('')}<td><b>${r.out}</b></td></tr>`).join('');
    const vals = Object.fromEntries(info.map((b, i) => [s.n - 1 - i, b]));
    const eqVals = eq.eqs.map((e) => {
      const v = e.terms.reduce((acc, j) => acc ^ vals[j], 0);
      vals[e.c] = v;
      return `<div>${a(e.c)} = ${e.terms.map(a).join(' + ')} = ${e.terms.map((j) => vals[j]).join(' ⊕ ')} = <b>${v}</b></div>`;
    }).join('');
    const tMat = UI.mat(mm.T, { label: 'T =' });
    const stRows = mm.states.map((st) => `<tr><td>S<sub>${st.i}</sub></td><td>${a(s.n - st.i)} = ${st.a}</td><td class="mono">[${st.S.join(' ')}]ᵀ</td></tr>`).join('');
    return `
      ${UI.step('1', 'Sizing', `<div class="eqs"><div>g(x) = ${p2(s.g)} ⇒ k = ${s.k}, n = 2<sup>k</sup> − 1 = ${s.n}, m = ${s.m} ⇒ C(${s.n},${s.m})</div>
        <div>g<sub>i</sub>: ${s.g.slice(0, s.k + 1).map((x, i) => `g<sub>${i}</sub> = ${x}`).join(', ')}</div>
        <div>i = ${info.join('')} (a<sub>${s.n - 1}</sub> … a<sub>${s.k}</sub>, MSB first)</div></div>`)}
      ${UI.step('1°', 'Encoder with LFSR', `<div class="lfsr-box" data-lfsr>${UI.lfsrSvg(s, new Array(s.k).fill(0), 'Tck = 0 · all cells 0')}</div>
        <div class="btnrow"><button class="aqua small" data-lfsr-step>▶ Clock</button><button class="aqua small ghost" data-lfsr-reset>↺ Reset</button></div>
        <div class="tscroll"><table class="grid small lfsr-t"><thead><tr><th>Tck</th><th>K</th><th>i</th>${cellHead.map((h) => `<th>${h}</th>`).join('')}<th>v</th></tr></thead><tbody>${rows}</tbody></table></div>
        <div class="eqs"><div>K = 1: C<sub>${s.k - 1}</sub><sup>t+1</sup> = ${s.g.slice(0, s.k).map((x, j) => (x ? `C<sub>${j}</sub><sup>t</sup>` : '')).filter(Boolean).join(' + ')} + i<sup>t+1</sup>, the rest shift right, v = i</div>
        <div>K = 2: C<sub>${s.k - 1}</sub><sup>t+1</sup> = 0, v = ${s.g.slice(0, s.k).map((x, j) => (x ? `C<sub>${j}</sub><sup>t</sup>` : '')).filter(Boolean).join(' + ')}</div></div>
        <div class="result"><span>v = <b class="mono">${enc.v.slice(0, s.m).join('')} ${enc.v.slice(s.m).join('')}</b></span><span>info | control</span></div>`)}
      ${UI.step('2°', 'H · vᵀ = 0', `<div class="eqs"><div>h(x) = (x<sup>${s.n}</sup> + 1)/g(x)</div></div>
        ${UI.divSteps(hp.dm.steps, p2, (st) => `(${st.s === 0 ? '1' : st.s === 1 ? 'x' : `x${sup(st.s)}`} · g)`)}
        <div class="eqs"><div>rem = 0 ⇒ <b>h(x) = ${p2(hp.h)}</b> ⇒ h: [${L.p2.toMSB(hp.h, s.m + 1).join(' ')}]</div></div>
        <div class="mrow">${UI.mat(H, { label: `H [${s.k}×${s.n}] =`, head: Array.from({ length: s.n }, (_, j) => a(j)) })}</div>
        <div class="eqs">${eq.raw.map((r) => `<div>${r.map(a).join(' + ')} = 0</div>`).join('')}</div>
        <div class="eqs">${eqVals}</div>`)}
      ${UI.step('3°', 'Matrix method', `<div class="mrow">${UI.mat(new Array(s.k).fill(0).map(() => [0]), { label: 'S<sub>0</sub> =' })}${UI.mat(new Array(s.k).fill(0).map((_, i) => [i === s.k - 1 ? 1 : 0]), { label: 'U =' })}${tMat}</div>
        <div class="eqs"><div>S<sub>i</sub> = T · S<sub>i−1</sub> + a<sub>i</sub> · U, state = [C<sub>0</sub> … C<sub>${s.k - 1}</sub>]ᵀ, a<sub>i</sub> runs from a<sub>${s.n - 1}</sub></div></div>
        <div class="tscroll"><table class="grid small"><tbody>${stRows}</tbody></table></div>
        <div class="eqs"><div>S<sub>${s.n}</sub> = 0 ✓ (the encoding equations come from setting S<sub>n</sub> = 0)</div></div>`)}
      ${UI.step('4°', 'Algebraic method', `<div class="eqs"><div>i(x) = ${p2(alg.i)}, x<sup>${s.k}</sup> · i(x) = ${p2(alg.shifted)}</div></div>
        ${UI.divSteps(alg.dm.steps, p2, (st) => `(${st.s === 0 ? '1' : st.s === 1 ? 'x' : `x${sup(st.s)}`} · g)`)}
        <div class="eqs"><div>rem = ${p2(alg.dm.r)}</div></div>
        ${UI.word(vNames, alg.v, { hi: Array.from({ length: s.k }, (_, i) => s.m + i), cls: 'ctrl' })}`)}`;
  };
  R.cycDec = (gStr, rStr, opts = {}) => {
    const s = L.cyc.setup(gStr);
    const r = L.bits(rStr);
    if (r.length !== s.n) return UI.note(`The received word needs n = ${s.n} bits, you typed ${r.length}.`, 'warn');
    const d = L.cyc.decLFSR(s, r);
    const hp = L.cyc.hpoly(s);
    const H = L.cyc.Hmatrix(s, hp.h);
    const sy = L.cyc.syndrome(s, H, r);
    const a = (i) => `a<sub>${i}</sub>`;
    const vNames = Array.from({ length: s.n }, (_, i) => a(s.n - 1 - i));
    const cellHead = Array.from({ length: s.k }, (_, i) => `C<sub>${s.k - 1 - i}</sub>`);
    const rows = d.rows.map((rw) => `<tr class="${rw.t > s.n ? 'k2' : ''} ${rw.t === d.x ? 'hit' : ''}"><td>${rw.t}</td><td>${rw.inp ?? '—'}</td>${rw.C.slice().reverse().map((x) => `<td>${x}</td>`).join('')}</tr>`).join('');
    const errIdx = d.i !== null ? [s.n - 1 - d.i] : [];
    const fb = s.g.slice(0, s.k).map((x, j) => (x ? `C<sub>${j}</sub><sup>t</sup>` : '')).filter(Boolean).join(' + ');
    let lfsr = `${opts.interactive ? '<p class="small-p">Click any bit of r to flip it.</p>' : ''}${UI.word(vNames, r, { flip: opts.interactive, hi: errIdx })}
      <div class="eqs"><div>C<sub>${s.k - 1}</sub><sup>t+1</sup> = r<sup>t+1</sup> + ${fb}, the rest shift right. After n = ${s.n} clocks with no input: C<sub>${s.k - 1}</sub><sup>t+1</sup> = ${fb}.</div></div>
      <div class="tscroll"><table class="grid small"><thead><tr><th>Tck</th><th>r</th>${cellHead.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
    if (d.zero) lfsr += UI.note(`S<sub>${s.n}</sub> = 0 ⇒ no errors.`, 'good');
    else if (d.x === null) lfsr += UI.note('S<sub>n</sub> ≠ 0 but the fixed state never showed up: more than one error.', 'warn');
    else lfsr += `<div class="eqs"><div>S<sub>${s.n}</sub> = [${d.Sn.join(' ')}]ᵀ ≠ 0 ⇒ an error. Fixed state S<sub>x</sub> = [1 ${'0 '.repeat(s.k - 1).trim()}]ᵀ (C<sub>0</sub> = 1) at <b>x = ${d.x}</b></div>
      <div>x = n + (n − i − 1) ⇒ ${d.x} = ${2 * s.n - 1} − i ⇒ <b>i = ${d.i}</b> ⇒ error on ${a(d.i)}</div></div>
      <div class="xor">${UI.word(null, ['r', ...r])}${UI.word(null, ['e', ...r.map((_, j) => (j === s.n - 1 - d.i ? 1 : 0))])}${UI.word(null, ['v', ...d.v], { cls: 'sum' })}</div>`;
    let syn = `<div class="mrow">${UI.mat(H, { label: 'S = H · rᵀ =', hiCol: sy.i >= 0 ? sy.i : undefined, head: Array.from({ length: s.n }, (_, j) => a(j)) })}<span class="op">·</span>${UI.col(sy.rl)}<span class="op">=</span>${UI.col(sy.S)}</div>
      <p class="small-p">rᵀ is listed a<sub>0</sub> (top) … a<sub>${s.n - 1}</sub> (bottom).</p>`;
    if (sy.zero) syn += UI.note('S = 0 ⇒ no errors.', 'good');
    else if (sy.i < 0) syn += UI.note('S matches no column ⇒ more than one error.', 'warn');
    else syn += `${UI.note(`S = h<sub>${sy.i + 1}</sub> (column of ${a(sy.i)}) ⇒ error on ${a(sy.i)}.`)}<div class="result"><span>v = <b class="mono">${sy.v.join('')}</b></span></div>`;
    return `${UI.step('1', 'Decoder with LFSR', lfsr)}${UI.step('2', 'Syndrome decoding', syn)}`;
  };

  TIT.UI = UI;
  TIT.R = R;
})();
