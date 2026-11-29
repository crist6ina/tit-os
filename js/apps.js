/* apps.js: the windows (one per lab + toy + practice) and the practice question generators. */
(function () {
  const TIT = (window.TIT = window.TIT || {});
  const D = TIT.data, L = TIT.lib, UI = TIT.UI, R = TIT.R, esc = TIT.esc;
  const $ = TIT.$;
  const fmt = L.fmt;
  const apps = (TIT.apps = {});

  /* ---------- random helpers ---------- */
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rbits = (n) => Array.from({ length: n }, () => rint(0, 1));
  const flipAt = (arr, idxs) => { const o = arr.slice(); idxs.forEach((i) => (o[i] ^= 1)); return o; };
  const distinct = (n, count) => { const s = new Set(); while (s.size < count) s.add(rint(0, n - 1)); return [...s]; };
  const WORDS = ['BANANA', 'ABRACADABRA', 'COOPERARE', 'MISSISSIPPI', 'ENGINEERING', 'TELEVISION', 'INFORMATION', 'TRANSMISSION', 'CLUJNAPOCA', 'PEPPERMILL', 'ASSESSMENT', 'COMMITTEE', 'PARALLEL', 'BOOKKEEPER'];

  /* =========================================================
     Practice generators · each returns { lab, q, a, kind, tol?, sol }
     kind: bits | num | digits | text
     ========================================================= */
  const G = {
    1: [
      () => { const b = [1, ...rbits(rint(5, 7))]; const g = L.toGray(b).out;
        return { q: `Convert <b class="mono">${b.join('')}</b> (natural binary) to Gray code.`, a: g.join(''), kind: 'bits', sol: () => R.gray(b.join(''), 'to') }; },
      () => { const g = [1, ...rbits(rint(4, 7))]; const b = L.fromGray(g).out;
        return { q: `The Gray word <b class="mono">${g.join('')}</b> was received. Recover the natural binary word.`, a: b.join(''), kind: 'bits', sol: () => R.gray(g.join(''), 'from') }; },
      () => {
        const X = pick([5, 8, 10, 12, 15]), f = pick([4, 5, 8, 10, 16, 20]);
        let lv; do { lv = rint(12, 240); } while (L.isPow2(lv));
        const bip = Math.random() < 0.6;
        const p = { lo: bip ? -X : 0, hi: X, f, levels: lv };
        const r = L.pcm(p);
        const ask = pick([['n', 'the codeword length n (bits)', r.n], ['fs', 'the minimum sampling frequency f<sub>s min</sub> (kHz)', r.fs], ['delta', 'the quantization step Δ (V)', r.delta], ['D', 'the source bit rate Ḋ<sub>PCM</sub> (kbit/s)', r.D], ['B', 'the bandwidth B (kHz)', r.B]]);
        return { q: `A signal in [${p.lo} V, ${p.hi} V] with f = ${f} kHz is PCM-coded with ${lv} quantization levels. Find ${ask[1]}.`, a: ask[2], kind: 'num', tol: Math.max(1e-4, Math.abs(ask[2]) * 0.002), sol: () => R.pcm(p) };
      },
      () => { const ch = pick('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split(''));
        return { q: `Write <b>${ch}</b> in 7-bit ISO ASCII (b<sub>7</sub>…b<sub>1</sub>).`, a: ch.charCodeAt(0).toString(2).padStart(7, '0'), kind: 'bits', sol: () => UI.codes(L.ascii7(ch)) }; },
      () => { const w = pick(['SOS', 'HI 5', 'TIT 3', 'GO 2', 'OK', 'CODE 9', 'RX 7']);
        const codes = L.baudot(w).map((c) => c.code).join('');
        return { q: `Encode <b>"${w}"</b> in Baudot (start with a letter shift; space is in the upper subset, as in the notes). Type all the bits.`, a: codes, kind: 'bits', sol: () => UI.codes(L.baudot(w)) }; },
      () => { const ch = pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split(''));
        return { q: `Write <b>${ch}</b> in 6-bit BCD.`, a: D.tables.bcd[ch], kind: 'bits', sol: () => UI.codes(L.bcd(ch)) }; },
      () => { const ch = pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split(''));
        const r = L.ebcdic(ch)[0];
        return { q: `Write <b>${ch}</b> in EBCDIC (8 bits, B<sub>0</sub>…B<sub>7</sub>).`, a: r.code, kind: 'bits', sol: () => UI.codes([r]) + UI.note(`Hex ${r.hex}.`) }; },
    ],
    2: [
      () => { const w = pick(WORDS); const src = L.source(w); const m = L.metrics(src, L.huffman(src.sorted).codes);
        return { q: `Huffman-encode <b>${w}</b>. How many bits is the encoded sequence?`, a: m.totalBits, kind: 'num', tol: 0, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w); const m = L.metrics(src, L.huffman(src.sorted).codes);
        return { q: `For <b>${w}</b> with Huffman, find the average length l̄ (2 decimals).`, a: m.lbar, kind: 'num', tol: 0.011, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w); const m = L.metrics(src, L.huffman(src.sorted).codes);
        return { q: `Find the source entropy H(S) for <b>${w}</b> (bits/symbol, 2 decimals).`, a: m.H, kind: 'num', tol: 0.011, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w); const m = L.metrics(src, L.huffman(src.sorted).codes);
        return { q: `Huffman coding efficiency η<sub>c</sub> for <b>${w}</b>, in % (1 decimal).`, a: m.eta * 100, kind: 'num', tol: 0.6, pct: true, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w); const m = L.metrics(src, L.huffman(src.sorted).codes);
        return { q: `Compression ratio R<sub>c</sub> = l<sub>u</sub>/l̄ for <b>${w}</b> with Huffman (2 decimals).`, a: m.Rc, kind: 'num', tol: 0.011, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w); const s = pick(src.syms);
        const v = -Math.log2(s.count / src.N);
        return { q: `In <b>${w}</b>, how much information does one occurrence of <b>${s.ch}</b> carry? (bits, 2 decimals)`, a: v, kind: 'num', tol: 0.011, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w); const m = L.metrics(src, L.huffman(src.sorted).codes);
        return { q: `Total amount of information of the whole sequence <b>${w}</b>, I = N · H(S) (bits, 1 decimal).`, a: m.I, kind: 'num', tol: 0.11, sol: () => R.squeeze(w) }; },
      () => { const w = pick(WORDS); const src = L.source(w);
        const lu = Math.max(1, Math.ceil(Math.log2(src.M)));
        return { q: `<b>${w}</b> has M = ${src.M} distinct letters. What is the uniform code length l<sub>u</sub>?`, a: lu, kind: 'num', tol: 0, sol: () => UI.note(`2<sup>l<sub>u</sub></sup> ≥ ${src.M} ⇒ l<sub>u</sub> = ${lu}`) }; },
    ],
    3: [
      () => { const i = rbits(4); const lay = L.ham.layout('perfect', 7); const v = L.ham.encode(lay, i).v;
        return { q: `Encode i = <b class="mono">${i.join('')}</b> with the perfect Hamming code H(7,4). v = [c<sub>1</sub> c<sub>2</sub> a<sub>3</sub> c<sub>4</sub> a<sub>5</sub> a<sub>6</sub> a<sub>7</sub>].`, a: v.join(''), kind: 'bits', sol: () => R.hamming({ kind: 'perfect', n: 7, seq: i.join(''), r: '' }) }; },
      () => { const i = rbits(4); const lay = L.ham.layout('perfect', 7); const v = L.ham.encode(lay, i).v; const e = rint(0, 6); const r = flipAt(v, [e]);
        return { q: `H(7,4): r = <b class="mono">${r.join('')}</b> was received. Which bit position (1–7) is wrong?`, a: e + 1, kind: 'num', tol: 0, sol: () => R.hamming({ kind: 'perfect', n: 7, seq: i.join(''), r: r.join('') }) }; },
      () => { const i = rbits(4); const lay = L.ham.layout('perfect', 7); const v = L.ham.encode(lay, i).v; const r = flipAt(v, [rint(0, 6)]);
        return { q: `H(7,4): r = <b class="mono">${r.join('')}</b>. Find the codeword it came from.`, a: v.join(''), kind: 'bits', sol: () => R.hamming({ kind: 'perfect', n: 7, seq: i.join(''), r: r.join('') }) }; },
      () => { const i = rbits(4); const lay = L.ham.layout('extended', 7); const v = L.ham.encode(lay, i).v;
        return { q: `Encode i = <b class="mono">${i.join('')}</b> with the extended code H*(8,4). v* = [c<sub>0</sub> c<sub>1</sub> c<sub>2</sub> a<sub>3</sub> c<sub>4</sub> a<sub>5</sub> a<sub>6</sub> a<sub>7</sub>].`, a: v.join(''), kind: 'bits', sol: () => R.hamming({ kind: 'extended', n: 7, seq: i.join(''), r: '' }) }; },
      () => { const i = rbits(4); const lay = L.ham.layout('extended', 7); const v = L.ham.encode(lay, i).v; const ne = pick([1, 1, 2]); const idx = distinct(8, ne); const r = flipAt(v, idx);
        const d = L.ham.decode(lay, r);
        const ans = d.status === 'double' ? 'double' : String(d.errPos);
        return { q: `H*(8,4): r* = <b class="mono">${r.join('')}</b>. Type the wrong position (0–7, where 0 is c<sub>0</sub>), or <b>double</b> if two errors are detected.`, a: ans, kind: 'text', sol: () => R.hamming({ kind: 'extended', n: 7, seq: i.join(''), r: r.join('') }) }; },
      () => { const a7 = rint(0, 1); const v = [a7, a7, a7, a7]; const r = flipAt(v, [rint(0, 3)]);
        return { q: `Shortened H<sub>s</sub>(4,1), v<sub>s</sub> = [c<sub>1</sub> c<sub>2</sub> c<sub>4</sub> a<sub>7</sub>]: r<sub>s</sub> = <b class="mono">${r.join('')}</b>. Find v<sub>s</sub>.`, a: v.join(''), kind: 'bits', sol: () => R.hamming({ kind: 'shortened', n: 7, seq: String(a7), r: r.join('') }) }; },
      () => { const len = rint(9, 30); const kind = pick(['perfect', 'extended']); const n = kind === 'perfect' ? 7 : 8;
        return { q: `A ${len}-bit sequence is encoded with the ${kind === 'perfect' ? 'perfect Hamming code H(7,4)' : 'extended code H*(8,4)'}. Length of the encoded sequence (bits)?`, a: Math.ceil(len / 4) * n, kind: 'num', tol: 0, sol: () => UI.note(`⌈${len}/4⌉ = ${Math.ceil(len / 4)} blocks (last one padded with 0s) · ${n} = ${Math.ceil(len / 4) * n} bits`) }; },
      () => { const m = pick([4, 11, 26]); const k = { 4: 3, 11: 4, 26: 5 }[m];
        return { q: `Perfect Hamming code with m = ${m} information bits. What is n?`, a: m + k, kind: 'num', tol: 0, sol: () => UI.note(`2<sup>k</sup> = m + k + 1 = ${m} + k + 1 ⇒ k = ${k} (2<sup>${k}</sup> = ${2 ** k}) ⇒ n = m + k = ${m + k}`) }; },
    ],
    4: [
      () => { const F = L.GF(4); const a = rint(1, 14), b = rint(1, 14); const e = (a + b) % 15;
        return { q: `In GF(2<sup>4</sup>): α<sup>${a}</sup> · α<sup>${b}</sup> = α<sup>?</sup> (type the exponent, 0–14)`, a: e, kind: 'num', tol: 0, sol: () => UI.note(`Add exponents mod 15: ${a} + ${b} = ${a + b} ⇒ α<sup>${e}</sup>${a + b >= 15 ? ` (α<sup>15</sup> = 1)` : ''}.`) + R.gfTable(4, [F.alpha(e)]) }; },
      () => { const k = pick([3, 4]); const F = L.GF(k); let a, b; do { a = rint(0, F.n - 1); b = rint(0, F.n - 1); } while (a === b);
        const s = F.alpha(a) ^ F.alpha(b);
        return { q: `In GF(2<sup>${k}</sup>): ${F.ename(a)} + ${F.ename(b)} = α<sup>?</sup> (type the exponent)`, a: F.log[s], kind: 'num', tol: 0, sol: () => UI.note(`Add the vectors (XOR): ${F.matRep(F.alpha(a))} ⊕ ${F.matRep(F.alpha(b))} = ${F.matRep(s)} ⇒ ${F.name(s)}`) + R.gfTable(k, [F.alpha(a), F.alpha(b), s]) }; },
      () => { const info = rbits(7); const E = L.bch.encode(D.tables.bchCodes[2], info);
        return { q: `BCH(15,7), t = 2, g(x) = x⁸+x⁷+x⁶+x⁴+1. Encode i = <b class="mono">${info.join('')}</b> (systematic). Type all 15 bits.`, a: E.vBits.join(''), kind: 'bits', sol: () => R.bchEnc(2, info.join('')) }; },
      () => { let info, r, res; do { info = rbits(7); const v = L.bch.encode(D.tables.bchCodes[2], info).vBits; r = flipAt(v, distinct(15, rint(1, 2))); res = L.bch.decode(D.tables.bchCodes[2], r); } while (!res.S[1]);
        const F = L.GF(4);
        return { q: `BCH(15,7): r = <b class="mono">${r.join('')}</b> (MSB = r<sub>14</sub>). Compute S<sub>1</sub> = r(α) and type its exponent.`, a: F.log[res.S[1]], kind: 'num', tol: 0, sol: () => R.bchDec(2, r.join('')) }; },
      () => { let info, r; do { info = rbits(7); const v = L.bch.encode(D.tables.bchCodes[2], info).vBits; r = flipAt(v, distinct(15, 2)); } while (L.bch.decode(D.tables.bchCodes[2], r).status !== 'fixed');
        const res = L.bch.decode(D.tables.bchCodes[2], r);
        return { q: `BCH(15,7): r = <b class="mono">${r.join('')}</b>. Find the codeword (15 bits).`, a: res.v.join(''), kind: 'bits', sol: () => R.bchDec(2, r.join('')) }; },
      () => { const code = pick(D.tables.bchCodes.slice(0, 6)); const ask = pick(['kp', 'd']);
        return { q: `BCH code with n = ${code.n}, t = ${code.t} (m = ${code.m} from the table). ${ask === 'kp' ? 'How many control symbols k′?' : 'What is the code distance d?'}`, a: ask === 'kp' ? code.n - code.m : 2 * code.t + 1, kind: 'num', tol: 0, sol: () => UI.note(ask === 'kp' ? `k′ = n − m = ${code.n} − ${code.m} = ${code.n - code.m}` : `d = 2t + 1 = ${2 * code.t + 1}`) }; },
      () => { const seq = rbits(9); const F = L.GF(3); const info = L.chunk(seq, 3).map((g) => F.parseMat(g.join('')));
        const E = L.rs.encode(F, 3, 0, info);
        return { q: `RS(7,3) over GF(2<sup>3</sup>), p = 0. Encode the bits <b class="mono">${seq.join('')}</b>. Type the 7 characters as digits (0 → 0, 1 → 1, α → 2, …).`, a: E.vMSB.map(F.charOf).join(''), kind: 'digits', sol: () => R.rsEnc({ k: 3, m: 3, p: 0, seq: seq.join('') }) }; },
      () => { const m = pick([1, 3, 5]); const t = (7 - m) / 2; const ask = pick(['t', 'd']);
        return { q: `Reed–Solomon RS(7,${m}). ${ask === 't' ? 'How many character errors can it correct?' : 'What is d?'}`, a: ask === 't' ? t : 2 * t + 1, kind: 'num', tol: 0, sol: () => UI.note(`k′ = 7 − ${m} = ${7 - m}, t = k′/2 = ${t}, d = 2t + 1 = ${2 * t + 1}`) }; },
    ],
    5: [
      () => { const g = pick(['1011', '1101']); const info = rbits(4); const s = L.cyc.setup(g); const v = L.cyc.algebraic(s, info).v;
        return { q: `C(7,4) with g(x) = ${L.p2.str(s.g)}. Encode i = <b class="mono">${info.join('')}</b> (systematic, 7 bits).`, a: v.join(''), kind: 'bits', sol: () => R.cycEnc(g, info.join('')) }; },
      () => { const g = pick(['1011', '1101']); const s = L.cyc.setup(g); const info = rbits(4); const v = L.cyc.algebraic(s, info).v; const e = rint(0, 6); const r = flipAt(v, [e]);
        return { q: `C(7,4), g(x) = ${L.p2.str(s.g)}: r = <b class="mono">${r.join('')}</b> (a<sub>6</sub> … a<sub>0</sub>). The error is on a<sub>i</sub>. Find i.`, a: 6 - e, kind: 'num', tol: 0, sol: () => R.cycDec(g, r.join('')) }; },
      () => { const g = pick(['1011', '1101']); const s = L.cyc.setup(g); const info = rbits(4); const v = L.cyc.algebraic(s, info).v; const r = flipAt(v, [rint(0, 6)]);
        const d = L.cyc.decLFSR(s, r);
        return { q: `C(7,4), g(x) = ${L.p2.str(s.g)}, LFSR decoder, r = <b class="mono">${r.join('')}</b>. At which clock x is the fixed state reached?`, a: d.x, kind: 'num', tol: 0, sol: () => R.cycDec(g, r.join('')) }; },
      () => { const g = pick(['1011', '1101', '10011', '11001']); const s = L.cyc.setup(g); const h = L.cyc.hpoly(s).h;
        return { q: `g(x) = ${L.p2.str(s.g)}, n = ${s.n}. Find h(x) = (x<sup>${s.n}</sup> + 1)/g(x) as bits h<sub>m</sub> … h<sub>0</sub>.`, a: L.p2.toMSB(h, s.m + 1).join(''), kind: 'bits', sol: () => R.cycEnc(g, '0'.repeat(s.m)) }; },
      () => { const g = pick(['10011', '11001']); const s = L.cyc.setup(g); const info = rbits(11); const v = L.cyc.algebraic(s, info).v;
        return { q: `C(15,11), g(x) = ${L.p2.str(s.g)}. Encode i = <b class="mono">${info.join('')}</b>. Type only the 4 control bits.`, a: v.slice(11).join(''), kind: 'bits', sol: () => R.cycEnc(g, info.join('')) }; },
    ],
  };
  TIT.gen = G;

  const norm = {
    bits: (s) => String(s).replace(/[^01]/g, ''),
    digits: (s) => String(s).replace(/[^0-9]/g, ''),
    text: (s) => String(s).toLowerCase().replace(/\s+/g, '').replace(/^c0$/, '0').replace(/^c(\d)$/, '$1'),
  };
  function check(q, input) {
    if (q.kind === 'num') {
      const m = String(input).replace(',', '.').match(/-?\d+(\.\d+)?/);
      if (!m) return false;
      let x = parseFloat(m[0]);
      if (q.pct && x <= 1.5 && q.a > 1.5) x *= 100;
      return Math.abs(x - q.a) <= (q.tol || 0) + 1e-9;
    }
    return norm[q.kind](input) === norm[q.kind](String(q.a)) && norm[q.kind](input).length > 0;
  }
  const showAns = (q) => (q.kind === 'num' ? (Number.isInteger(q.a) ? q.a : fmt(q.a, 4)) + (q.pct ? '%' : '') : esc(q.a));

  /* ---------- practice widget ---------- */
  function practice(el, opts = {}) {
    let lab = opts.lab || 0;
    let q = null, answered = false;
    const fixed = !!opts.fixed;
    el.innerHTML = `<div class="practice">
      ${fixed ? '' : `<div class="chips">${[0, 1, 2, 3, 4, 5].map((k) => `<button class="chip" data-lab="${k}">${k ? `L${k} · ${D.labs[k].short}` : 'All labs'}</button>`).join('')}</div>`}
      <div class="qcard glass">
        <div class="qmeta"></div>
        <div class="qtext"></div>
        <form class="qform" autocomplete="off">
          <input class="qin" aria-label="Your answer" placeholder="Your answer" spellcheck="false" />
          <button class="aqua" type="submit">Check</button>
        </form>
        <div class="qfeed" aria-live="polite"></div>
        <div class="btnrow"><button class="aqua small ghost" data-act="show">Show working</button><button class="aqua small green" data-act="next">Next question ›</button></div>
        <div class="qsol"></div>
      </div>
      <div class="pstats"></div>
    </div>`;
    const chips = () => el.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', +c.dataset.lab === lab));
    const stats = () => {
      const s = TIT.store.s;
      const ks = lab ? [lab] : [1, 2, 3, 4, 5];
      const ok = ks.reduce((a, k) => a + s.labs[k].ok, 0), n = ks.reduce((a, k) => a + s.labs[k].n, 0);
      el.querySelector('.pstats').innerHTML = n ? `${lab ? `Lab ${lab}` : 'All labs'}: ${ok}/${n} right · streak ${s.streak}` : D.copy.practiceEmpty;
    };
    const next = () => {
      const L_ = lab || rint(1, 5);
      q = { lab: L_, ...pick(G[L_])() };
      answered = false;
      el.querySelector('.qmeta').textContent = `LAB ${L_} · ${D.labs[L_].title.toUpperCase()}`;
      el.querySelector('.qtext').innerHTML = q.q;
      el.querySelector('.qfeed').innerHTML = '';
      el.querySelector('.qsol').innerHTML = '';
      el.querySelector('.qcard').classList.remove('ok', 'bad');
      const inp = el.querySelector('.qin');
      inp.value = '';
      inp.placeholder = { bits: 'e.g. 0110011', num: 'a number', digits: 'e.g. 1354267', text: 'answer' }[q.kind];
      inp.inputMode = q.kind === 'text' ? 'text' : q.kind === 'num' ? 'decimal' : 'numeric';
      if (!opts.noFocus && window.matchMedia('(min-width: 761px)').matches) inp.focus();
      chips(); stats();
    };
    el.querySelector('.qform').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = el.querySelector('.qin').value;
      if (!v.trim()) return;
      const ok = check(q, v);
      if (!answered) TIT.store.record(q.lab, ok);
      answered = true;
      el.querySelector('.qcard').classList.toggle('ok', ok);
      el.querySelector('.qcard').classList.toggle('bad', !ok);
      el.querySelector('.qfeed').innerHTML = ok ? `✨ Correct. ${D.copy.allDone.split('.')[0]}.` : `${D.copy.wrong} <span class="ans">Expected: <b class="mono">${showAns(q)}</b></span>`;
      if (!ok) el.querySelector('.qsol').innerHTML = q.sol();
      stats();
    });
    el.addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (c) { lab = +c.dataset.lab; next(); return; }
      const a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'next') next();
      if (a.dataset.act === 'show') {
        const sol = el.querySelector('.qsol');
        sol.innerHTML = sol.innerHTML ? '' : q.sol();
        if (sol.innerHTML && !answered) { answered = true; TIT.store.record(q.lab, false); el.querySelector('.qfeed').innerHTML = `Peeked, so this one counts as a miss. Answer: <b class="mono">${showAns(q)}</b>`; stats(); }
      }
    });
    next();
    return { setLab: (k) => { lab = k; next(); } };
  }

  /* ---------- a lab window: hero + Method / Solver / Practice ---------- */
  function labWindow(body, appId, lab, buildSolver, opts) {
    const a = D.apps.find((x) => x.id === appId);
    body.innerHTML = UI.hero(a.img, `Lab ${lab} · ${D.labs[lab].title}`, a.blurb) + '<div class="tabhost"></div>';
    const docs = D.docs.filter((d) => d.lab === lab);
    let viewer = null, tabs = null;
    tabs = UI.tabs(body.querySelector('.tabhost'), [
      { id: 'deep', label: '🔍 In depth', build: (p) => {
        p.innerHTML = UI.deep(lab);
        p.addEventListener('click', (e) => {
          const g = e.target.closest('[data-goto]');
          if (g) { e.preventDefault(); const t = p.querySelector('#' + g.dataset.goto); if (t) body.scrollTo({ top: t.offsetTop - 64, behavior: 'smooth' }); }
        });
      } },
      { id: 'study', label: '⚡ Quick revision', build: (p) => {
        p.innerHTML = UI.guide(lab);
        p.addEventListener('click', (e) => {
          const g = e.target.closest('[data-goto]');
          if (g) { e.preventDefault(); const t = p.querySelector('#' + g.dataset.goto); if (t) body.scrollTo({ top: t.offsetTop - 64, behavior: 'smooth' }); return; }
          const d = e.target.closest('.docbtn');
          if (d) { tabs.tab('pdfs'); viewer && viewer.show(d.dataset.doc); }
        });
      } },
      { id: 'solver', label: '🧮 Solver', build: (p) => { p.insertAdjacentHTML('beforeend', `<p class="small-p solver-hint">${D.solverHints[lab]}</p>`); const box = document.createElement('div'); p.appendChild(box); buildSolver(box); } },
      { id: 'practice', label: '🎯 Practice', build: (p) => practice(p, { lab, fixed: true, noFocus: true }) },
      { id: 'pdfs', label: `📄 PDFs (${docs.length})`, build: (p) => { viewer = UI.pdfViewer(p, docs); } },
    ], (opts && opts.tab) || 'deep');
    return tabs;
  }
  const live = (form, out, render) => {
    const run = () => { out.innerHTML = render(); };
    form.addEventListener('input', run);
    form.addEventListener('change', run);
    form.addEventListener('submit', (e) => e.preventDefault());
    run();
    return run;
  };

  /* =========================================================
     CODES.EXE · lab 1
     ========================================================= */
  apps.codes = (body, opts) => labWindow(body, 'codes', 1, (p) => {
    const P = D.presets;
    p.innerHTML = `
      <form class="tool glass" id="c-text"><label>Message <input name="t" value="${esc(P.codesText)}" maxlength="40" spellcheck="false"></label></form>
      <div class="c-out"></div>
      <div class="split">
        <form class="tool glass"><h3>Gray code</h3>
          <label>Binary → Gray <input name="b" value="${P.gray}" inputmode="numeric" spellcheck="false"></label>
          <div class="g1"></div>
          <label>Gray → binary <input name="g" value="${P.grayBack}" inputmode="numeric" spellcheck="false"></label>
          <div class="g2"></div>
        </form>
        <form class="tool glass"><h3>PCM</h3>
          <div class="row4">
            <label>min (V)<input name="lo" type="number" value="${P.pcm.lo}" step="any"></label>
            <label>max (V)<input name="hi" type="number" value="${P.pcm.hi}" step="any"></label>
            <label>f (kHz)<input name="f" type="number" value="${P.pcm.f}" step="any" min="0"></label>
            <label>levels<input name="lv" type="number" value="${P.pcm.levels}" min="2"></label>
          </div>
          <div class="pcm-out"></div>
        </form>
      </div>
      <details class="more glass"><summary>Reference tables: Baudot · BCD</summary>
        <div class="tscroll"><table class="grid small"><thead><tr><th>#</th><th>letters</th><th>figures</th><th>code</th></tr></thead><tbody>
          ${D.tables.baudot.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${esc(r[1])}</td><td class="mono">${r[2]}</td></tr>`).join('')}
          <tr><td>27</td><td colspan="2">Carriage return (CR)</td><td class="mono">00010</td></tr><tr><td>28</td><td colspan="2">Line feed (LF)</td><td class="mono">01000</td></tr>
          <tr><td>29</td><td colspan="2">Letter shift (LS)</td><td class="mono">11111</td></tr><tr><td>30</td><td colspan="2">Number shift (NS)</td><td class="mono">11011</td></tr>
          <tr><td>31</td><td colspan="2">Space (SP)</td><td class="mono">00100</td></tr><tr><td>32</td><td colspan="2">unusable</td><td class="mono">00000</td></tr>
        </tbody></table></div>
        <div class="tscroll"><table class="grid small"><thead><tr><th>char</th><th>BCD</th><th>char</th><th>BCD</th><th>char</th><th>BCD</th></tr></thead><tbody>
          ${(() => { const e = Object.entries(D.tables.bcd); let h = ''; for (let i = 0; i < e.length; i += 3) h += `<tr>${e.slice(i, i + 3).map(([c, b]) => `<td>${esc(c)}</td><td class="mono">${b.slice(0, 2)} ${b.slice(2)}</td>`).join('')}</tr>`; return h; })()}
        </tbody></table></div>
      </details>`;
    const forms = p.querySelectorAll('form');
    live(forms[0], p.querySelector('.c-out'), () => R.codes(forms[0].t.value));
    live(forms[1], p.querySelector('.g1'), () => R.gray(forms[1].b.value, 'to'));
    live(forms[1], p.querySelector('.g2'), () => R.gray(forms[1].g.value, 'from'));
    live(forms[2], p.querySelector('.pcm-out'), () => {
      const f = forms[2];
      const v = { lo: +f.lo.value, hi: +f.hi.value, f: +f.f.value, levels: Math.max(2, Math.round(+f.lv.value || 2)) };
      if (!(v.hi > v.lo)) return UI.note('max must be bigger than min.', 'warn');
      return R.pcm(v);
    });
  }, opts);
  D.apps.find((a) => a.id === 'codes').w = 900;

  /* =========================================================
     SQUEEZE.EXE · lab 2
     ========================================================= */
  apps.squeeze = (body, opts) => labWindow(body, 'squeeze', 2, (p) => {
    p.innerHTML = `
      <form class="tool glass"><label>Message <input name="m" value="MISSISSIPPI" maxlength="60" spellcheck="false"></label>
        <div class="presets">${D.presets.squeeze.map((w) => `<button type="button" class="chip" data-w="${w}">${w}</button>`).join('')}</div></form>
      <div class="s-out"></div>
      <form class="tool glass"><h3>Decode with the Huffman dictionary above</h3>
        <label>Bits <input name="b" placeholder="paste encoded bits" inputmode="numeric" spellcheck="false"></label><div class="d-out"></div></form>`;
    const [f, fd] = p.querySelectorAll('form');
    const run = live(f, p.querySelector('.s-out'), () => R.squeeze(f.m.value));
    const runD = live(fd, p.querySelector('.d-out'), () => (fd.b.value ? R.squeezeDecode(f.m.value, fd.b.value) : ''));
    f.addEventListener('click', (e) => { const c = e.target.closest('[data-w]'); if (c) { f.m.value = c.dataset.w; run(); runD(); } });
    f.addEventListener('input', runD);
  }, opts);

  /* =========================================================
     HAMMING.EXE · lab 3
     ========================================================= */
  apps.hamming = (body, opts) => labWindow(body, 'hamming', 3, (p) => {
    const P = D.presets.hamming[0];
    p.innerHTML = `
      <form class="tool glass">
        <div class="row4">
          <label>Code <select name="kind"><option value="perfect">Perfect H(n,m)</option><option value="extended">Extended H*</option><option value="shortened">Shortened H<sub>s</sub></option></select></label>
          <label>From n = <select name="n"><option>7</option><option>15</option></select></label>
          <label class="wide2">Info sequence <input name="seq" value="${P.seq}" inputmode="numeric" spellcheck="false"></label>
        </div>
        <label>Received word r <input name="r" value="${P.r}" inputmode="numeric" spellcheck="false" placeholder="optional"></label>
        <div class="presets">${D.presets.hamming.map((x, i) => `<button type="button" class="chip" data-p="${i}">${x.label}</button>`).join('')}
          <button type="button" class="chip alt" data-act="copy">r ← v₁ (clean)</button></div>
      </form>
      <div class="h-out"></div>`;
    const f = p.querySelector('form');
    const render = () => {
      const params = { kind: f.kind.value, n: +f.n.value, seq: f.seq.value, r: f.r.value };
      const lay = L.ham.layout(params.kind, params.n);
      const seq = L.bits(params.seq);
      const v1 = L.ham.encode(lay, L.chunk(seq.length ? seq : [0], lay.m)[0]).v;
      return R.hamming(params, { interactive: true, compare: v1 });
    };
    const out = p.querySelector('.h-out');
    const run = live(f, out, render);
    f.addEventListener('click', (e) => {
      const c = e.target.closest('[data-p]');
      if (c) { const x = D.presets.hamming[+c.dataset.p]; f.kind.value = x.kind; f.n.value = x.n; f.seq.value = x.seq; f.r.value = x.r; run(); }
      if (e.target.closest('[data-act="copy"]')) {
        const lay = L.ham.layout(f.kind.value, +f.n.value);
        const seq = L.bits(f.seq.value);
        f.r.value = L.ham.encode(lay, L.chunk(seq.length ? seq : [0], lay.m)[0]).v.join('');
        run();
      }
    });
    out.addEventListener('click', (e) => {
      const b = e.target.closest('[data-flip]');
      if (!b) return;
      const r = L.bits(f.r.value); r[+b.dataset.flip] ^= 1; f.r.value = r.join(''); run();
    });
  }, opts);
  D.apps.find((a) => a.id === 'hamming').w = 900;

  /* =========================================================
     GALOIS.EXE · lab 4
     ========================================================= */
  apps.galois = (body, opts) => labWindow(body, 'galois', 4, (p) => {
    const codes = D.tables.bchCodes;
    const codeOpts = (sel, max) => codes.map((c, i) => (max && c.t > max ? '' : `<option value="${i}" ${i === sel ? 'selected' : ''}>BCH(${c.n},${c.m}) · t = ${c.t}</option>`)).join('');
    p.innerHTML = `<nav class="subtabs"><button class="chip on" data-s="enc">BCH encode</button><button class="chip" data-s="dec">BCH decode</button><button class="chip" data-s="rs">RS encode</button><button class="chip" data-s="rsd">RS decode</button><button class="chip" data-s="gf">Tables (GF, BCH)</button></nav>
      <div data-sp="enc"><form class="tool glass"><div class="row4"><label>Code <select name="c">${codeOpts(D.presets.bchEnc.code)}</select></label><label class="wide3">Info sequence <input name="i" value="${D.presets.bchEnc.info}" inputmode="numeric" spellcheck="false"></label></div></form><div class="o"></div></div>
      <div data-sp="dec" hidden><form class="tool glass"><div class="row4"><label>Code <select name="c">${codeOpts(D.presets.bchDec.code, 3)}</select></label><label class="wide3">Received r (MSB = r<sub>n−1</sub>) <input name="r" value="${D.presets.bchDec.r}" inputmode="numeric" spellcheck="false"></label></div>
        <div class="presets"><button type="button" class="chip alt" data-act="clean">r ← random codeword</button></div></form><div class="o"></div></div>
      <div data-sp="rs" hidden><form class="tool glass"><div class="row4">
        <label>Field <select name="k"><option value="3">GF(2³) · n = 7</option><option value="4">GF(2⁴) · n = 15</option></select></label>
        <label>m <select name="m"></select></label>
        <label>p <select name="p"><option>0</option><option>1</option></select></label>
        <label class="wide1">Bit sequence <input name="s" value="${D.presets.rs.seq}" inputmode="numeric" spellcheck="false"></label></div></form><div class="o"></div></div>
      <div data-sp="rsd" hidden><form class="tool glass"><div class="row4">
        <label>Code <select name="m"><option value="5">RS(7,5) · t = 1</option><option value="3" selected>RS(7,3) · t = 2</option></select></label>
        <label class="wide3">Received characters (MSB first, digits 0–7) <input name="r" value="0524431" inputmode="numeric" spellcheck="false"></label></div>
        <p class="small-p">Syndromes S<sub>i</sub> = r(α<sup>i</sup>), i = 1 … 2t, as in lab guide L9 (codes built with p = 1).</p></form><div class="o"></div></div>
      <div data-sp="gf" hidden><form class="tool glass"><div class="row4">
        <label>Field <select name="k"><option value="3">GF(2³)</option><option value="4" selected>GF(2⁴)</option><option value="5">GF(2⁵)</option></select></label>
        <label>a <select name="a"></select></label><label>op <select name="op"><option value="+">+</option><option value="*">·</option><option value="/">/</option></select></label><label>b <select name="b"></select></label></div>
        <div class="gfres"></div></form><div class="o"></div></div>`;
    const panes = {};
    p.querySelectorAll('[data-sp]').forEach((d) => (panes[d.dataset.sp] = d));
    p.querySelector('.subtabs').addEventListener('click', (e) => {
      const c = e.target.closest('[data-s]'); if (!c) return;
      p.querySelectorAll('.subtabs .chip').forEach((x) => x.classList.toggle('on', x === c));
      Object.entries(panes).forEach(([k, d]) => (d.hidden = k !== c.dataset.s));
    });
    // BCH encode
    const fe = panes.enc.querySelector('form');
    live(fe, panes.enc.querySelector('.o'), () => R.bchEnc(+fe.c.value, fe.i.value));
    // BCH decode
    const fdc = panes.dec.querySelector('form'), od = panes.dec.querySelector('.o');
    const runD = live(fdc, od, () => R.bchDec(+fdc.c.value, fdc.r.value, { interactive: true }));
    fdc.addEventListener('click', (e) => {
      if (!e.target.closest('[data-act="clean"]')) return;
      const code = codes[+fdc.c.value];
      fdc.r.value = L.bch.encode(code, rbits(code.m)).vBits.join(''); runD();
    });
    od.addEventListener('click', (e) => { const b = e.target.closest('[data-flip]'); if (!b) return; const r = L.bits(fdc.r.value); r[+b.dataset.flip] ^= 1; fdc.r.value = r.join(''); runD(); });
    // RS
    const fr = panes.rs.querySelector('form');
    const fillM = () => { const n = (1 << +fr.k.value) - 1; const cur = +fr.m.value || D.presets.rs.m; let h = ''; for (let m = n - 2; m >= 1; m -= 2) h += `<option ${m === cur ? 'selected' : ''}>${m}</option>`; fr.m.innerHTML = h; };
    fillM();
    fr.k.addEventListener('change', fillM);
    live(fr, panes.rs.querySelector('.o'), () => R.rsEnc({ k: +fr.k.value, m: +fr.m.value, p: +fr.p.value, seq: fr.s.value }));
    // RS decode
    const frd = panes.rsd.querySelector('form');
    live(frd, panes.rsd.querySelector('.o'), () => R.rsDec({ k: 3, m: +frd.m.value, r: frd.r.value }));
    // GF
    const fg = panes.gf.querySelector('form');
    const fillGF = () => {
      const F = L.GF(+fg.k.value);
      const optsH = ['<option value="0">0</option>', ...Array.from({ length: F.n }, (_, i) => `<option value="${F.exp[i]}">${i === 0 ? '1' : i === 1 ? 'α' : 'α^' + i}</option>`)].join('');
      fg.a.innerHTML = optsH; fg.b.innerHTML = optsH;
      fg.a.value = String(F.alpha(3)); fg.b.value = String(F.alpha(5));
    };
    fillGF();
    fg.k.addEventListener('change', fillGF);
    live(fg, panes.gf.querySelector('.o'), () => {
      const k = +fg.k.value, F = L.GF(k), a = +fg.a.value, b = +fg.b.value, op = fg.op.value;
      let res, how;
      if (op === '+') { res = a ^ b; how = `Add the vectors bit by bit (XOR): ${F.matRep(a)} ⊕ ${F.matRep(b)} = ${F.matRep(res)}`; }
      else if (op === '*') { res = F.mul(a, b); how = a && b ? `Add exponents mod ${F.n}: ${F.log[a]} + ${F.log[b]} = ${F.log[a] + F.log[b]} → ${F.mod(F.log[a] + F.log[b])}` : 'Anything times 0 is 0.'; }
      else if (!b) { res = null; how = 'Division by 0 is not defined.'; }
      else { res = F.div(a, b); how = a ? `Subtract exponents mod ${F.n}: ${F.log[a]} − ${F.log[b]} = ${F.log[a] - F.log[b]} → ${F.mod(F.log[a] - F.log[b])}` : '0 divided by anything is 0.'; }
      fg.querySelector('.gfres').innerHTML = `<div class="result"><span>${F.name(a)} ${op === '*' ? '·' : op} ${F.name(b)} = <b>${res === null ? '—' : F.name(res)}</b></span><span>${how}</span></div>`;
      return R.gfTable(k, res === null ? [a, b] : [a, b, res]) + UI.widgets.bchTable() + UI.widgets.primTable();
    });
  }, opts);
  D.apps.find((a) => a.id === 'galois').w = 940;

  /* =========================================================
     CYCLIC.EXE · lab 5
     ========================================================= */
  apps.cyclic = (body, opts) => labWindow(body, 'cyclic', 5, (p) => {
    const gOpts = (sel) => Object.entries(D.tables.primitive).map(([k, list]) => `<optgroup label="k = ${k}">${list.map((g) => `<option value="${g}" ${g === sel ? 'selected' : ''}>${L.p2.str(L.p2.fromMSB(L.bits(g))).replace(/<sup>(\d+)<\/sup>/g, '^$1')}</option>`).join('')}</optgroup>`).join('');
    p.innerHTML = `<nav class="subtabs"><button class="chip on" data-s="enc">Encode</button><button class="chip" data-s="dec">Decode</button></nav>
      <div data-sp="enc"><form class="tool glass"><div class="row4"><label class="wide2">g(x) <select name="g">${gOpts(D.presets.cyclicEnc.g)}</select></label><label class="wide2">Info i (m bits, MSB first) <input name="i" value="${D.presets.cyclicEnc.info}" inputmode="numeric" spellcheck="false"></label></div></form><div class="o"></div></div>
      <div data-sp="dec" hidden><form class="tool glass"><div class="row4"><label class="wide2">g(x) <select name="g">${gOpts(D.presets.cyclicDec.g)}</select></label><label class="wide2">Received r (a<sub>n−1</sub> … a<sub>0</sub>) <input name="r" value="${D.presets.cyclicDec.r}" inputmode="numeric" spellcheck="false"></label></div>
        <div class="presets"><button type="button" class="chip alt" data-act="clean">r ← random codeword</button></div></form><div class="o"></div></div>`;
    const panes = {};
    p.querySelectorAll('[data-sp]').forEach((d) => (panes[d.dataset.sp] = d));
    p.querySelector('.subtabs').addEventListener('click', (e) => {
      const c = e.target.closest('[data-s]'); if (!c) return;
      p.querySelectorAll('.subtabs .chip').forEach((x) => x.classList.toggle('on', x === c));
      Object.entries(panes).forEach(([k, d]) => (d.hidden = k !== c.dataset.s));
    });
    const fe = panes.enc.querySelector('form'), oe = panes.enc.querySelector('.o');
    let tck = 0;
    live(fe, oe, () => { tck = 0; return R.cycEnc(fe.g.value, fe.i.value); });
    const stepTo = (t) => {
      const s = L.cyc.setup(fe.g.value);
      const info = L.bits(fe.i.value).slice(0, s.m); while (info.length < s.m) info.push(0);
      const enc = L.cyc.encLFSR(s, info);
      tck = Math.max(0, Math.min(s.n, t));
      const row = enc.rows[tck - 1];
      const state = row ? row.C : new Array(s.k).fill(0);
      const label = row ? `Tck = ${tck} · K = ${row.K} · ${row.K === 1 ? `i = ${row.inp}` : 'no input'} · v = ${row.out}` : 'Tck = 0 · all cells 0';
      oe.querySelector('[data-lfsr]').innerHTML = UI.lfsrSvg(s, state, label);
      oe.querySelectorAll('.lfsr-t tbody tr').forEach((tr) => tr.classList.toggle('now', +tr.dataset.t === tck));
    };
    oe.addEventListener('click', (e) => {
      if (e.target.closest('[data-lfsr-step]')) { const s = L.cyc.setup(fe.g.value); stepTo(tck >= s.n ? 0 : tck + 1); }
      if (e.target.closest('[data-lfsr-reset]')) stepTo(0);
    });
    const fd = panes.dec.querySelector('form'), od = panes.dec.querySelector('.o');
    const runD = live(fd, od, () => R.cycDec(fd.g.value, fd.r.value, { interactive: true }));
    fd.addEventListener('click', (e) => {
      if (!e.target.closest('[data-act="clean"]')) return;
      const s = L.cyc.setup(fd.g.value);
      fd.r.value = L.cyc.algebraic(s, rbits(s.m)).v.join(''); runD();
    });
    fd.g.addEventListener('change', () => {
      const s = L.cyc.setup(fd.g.value);
      if (L.bits(fd.r.value).length !== s.n) { fd.r.value = L.cyc.algebraic(s, rbits(s.m)).v.join(''); runD(); }
    });
    od.addEventListener('click', (e) => { const b = e.target.closest('[data-flip]'); if (!b) return; const r = L.bits(fd.r.value); r[+b.dataset.flip] ^= 1; fd.r.value = r.join(''); runD(); });
  }, opts);
  D.apps.find((a) => a.id === 'cyclic').w = 900;

  /* =========================================================
     PIPE.EXE · the toy
     ========================================================= */
  apps.pipe = (body) => {
    const lay = L.ham.layout('perfect', 7);
    let msg = 'HELLO TIT', tx = [], flips = new Set(), codes = null, hbits = '';
    body.innerHTML = `${UI.hero('bubbles', 'The noisy pipe', D.copy.pipeIntro)}
      <div class="pipe-wrap">
        <form class="tool glass pipe-form" autocomplete="off"><label>Message <input name="m" value="${msg}" maxlength="24" spellcheck="false"></label>
          <div class="row4">
            <label class="wide2">Noise p <input name="p" type="range" min="0" max="0.25" step="0.01" value="0.05"><output class="pv">5%</output></label>
            <div class="btnrow wide2"><button type="button" class="aqua small" data-act="noise">🌧 Random noise</button><button type="button" class="aqua small green" data-act="clear">☀ Clear channel</button></div>
          </div></form>
        <div class="chain">${['S', 'CS · Huffman', 'CC · Hamming(7,4)', 'Channel', 'DC · syndrome', 'DS · Huffman', 'U'].map((s, i) => `<span class="node n${i}">${s}</span>`).join('<span class="arr">→</span>')}</div>
        <div class="pipe" aria-label="Encoded bits in the channel. Click a bubble to flip it."><div class="water"></div><div class="pbits"></div></div>
        <div class="pstat"></div>
        <div class="pres"></div>
      </div>`;
    const f = $('form', body), pbits = $('.pbits', body), pres = $('.pres', body), pstat = $('.pstat', body);
    const build = () => {
      msg = f.m.value || ' ';
      const src = L.source(msg);
      codes = L.huffman(src.sorted).codes;
      hbits = src.chars.map((c) => codes.get(c)).join('');
      const blocks = L.chunk(L.bits(hbits), 4);
      tx = blocks.map((b) => L.ham.encode(lay, b).v);
      flips = new Set();
      draw();
    };
    const draw = () => {
      pbits.innerHTML = tx.map((blk, bi) => `<span class="pblk" style="--h:${(bi * 47) % 360}">${blk.map((b, j) => {
        const id = bi * 7 + j, fl = flips.has(id);
        return `<button class="pb ${fl ? 'fl' : ''}" data-b="${id}" style="--i:${j}" title="block ${bi + 1}, bit ${j + 1}${fl ? ' (flipped)' : ''}">${b ^ (fl ? 1 : 0)}</button>`;
      }).join('')}<i>${bi + 1}</i></span>`).join('');
      decode();
    };
    const decode = () => {
      const rows = [];
      let rec = '', broken = false;
      tx.forEach((blk, bi) => {
        const r = blk.map((b, j) => b ^ (flips.has(bi * 7 + j) ? 1 : 0));
        const nf = blk.filter((_, j) => flips.has(bi * 7 + j)).length;
        const d = L.ham.decode(lay, r);
        const okBlk = d.v.join('') === blk.join('');
        if (!okBlk) broken = true;
        rec += d.info.join('');
        rows.push({ bi, blk, r, d, nf, okBlk });
      });
      const got = L.prefixDecode(rec.slice(0, hbits.length), codes);
      const asciiBits = [...msg].length * 7;
      pstat.innerHTML = `<span>ASCII would need <b>${asciiBits}</b> bits</span><span>Huffman: <b>${hbits.length}</b></span><span>+ Hamming: <b>${tx.length * 7}</b> (${tx.length} blocks)</span><span>Flipped: <b>${flips.size}</b></span>`;
      const verdict = !flips.size ? D.copy.pipeClean : broken ? D.copy.pipeBroken : D.copy.pipeOk;
      pres.innerHTML = `
        <div class="received glass ${broken ? 'bad' : 'ok'}"><span class="rl">Received</span><b>${esc(got.text) || '—'}</b><small>${verdict}</small></div>
        <div class="tscroll"><table class="grid small ptable"><thead><tr><th>#</th><th>sent v</th><th>received r</th><th>S</th><th>decoder says</th><th>info</th></tr></thead><tbody>
        ${rows.map((x) => `<tr class="${x.nf ? (x.okBlk ? 'fixed' : 'wrong') : ''}"><td>${x.bi + 1}</td><td class="mono">${x.blk.join('')}</td>
          <td class="mono">${x.r.map((b, j) => (flips.has(x.bi * 7 + j) ? `<u>${b}</u>` : b)).join('')}</td><td class="mono">${x.d.S.join('')}</td>
          <td>${x.d.status === 'ok' ? 'clean' : `bit ${x.d.errPos} flipped back`}${x.nf > 1 ? ' ⚠ wrong guess' : ''}</td><td class="mono">${x.d.info.join('')}</td></tr>`).join('')}
        </tbody></table></div>
        <details class="more glass"><summary>Huffman dictionary for this message</summary><div class="coderow">${[...codes].map(([c, v]) => `<span class="cell"><b>${v}</b><i>${c === ' ' ? '␣' : esc(c)}</i></span>`).join('')}</div></details>`;
    };
    f.addEventListener('input', (e) => {
      if (e.target.name === 'm') build();
      if (e.target.name === 'p') $('.pv', body).textContent = Math.round(+f.p.value * 100) + '%';
    });
    f.addEventListener('submit', (e) => e.preventDefault());
    body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-b]');
      if (b) { const id = +b.dataset.b; flips.has(id) ? flips.delete(id) : flips.add(id); draw(); return; }
      const a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'clear') { flips = new Set(); draw(); }
      if (a.dataset.act === 'noise') {
        flips = new Set();
        const p = +f.p.value;
        tx.forEach((blk, bi) => blk.forEach((_, j) => { if (Math.random() < p) flips.add(bi * 7 + j); }));
        draw();
        if (!flips.size) TIT.toast('🌤', 'The dice rolled zero flips. Turn p up or roll again.');
      }
    });
    build();
  };
  D.apps.find((a) => a.id === 'pipe').w = 900;

  /* =========================================================
     DRILL.EXE, FORMULAS.TXT, CREDITS.TXT, WELCOME
     ========================================================= */
  apps.drill = (body, opts) => {
    body.innerHTML = '<div class="pad"></div>';
    return practice($('.pad', body), { lab: (opts && opts.lab) || 0 });
  };
  D.apps.find((a) => a.id === 'drill').w = 760;

  apps.formulas = (body) => {
    body.innerHTML = `<div class="notepad"><div class="np-menu"><span>File</span><span>Edit</span><span>Format</span><span>View</span></div>
      <div class="np-body">${D.formulas.map(([h, list]) => `<h3>${h}</h3><dl>${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`).join('')}
      <p class="np-end">End of file. ld = log₂, ⊕ = XOR = addition mod 2.</p></div></div>`;
  };
  D.apps.find((a) => a.id === 'formulas').w = 640;

  apps.credits = (body) => {
    body.innerHTML = `<div class="pad"><p>All photos are from Wikimedia Commons, hotlinked, used under their free licences.</p>
      <ul class="credits">${Object.values(D.images).map((im) => `<li><img src="${im.url}" alt="" loading="lazy"><div><a href="${im.page}" target="_blank" rel="noopener">${esc(im.title)}</a><small>${esc(im.author)} · ${im.license} · used in ${im.use}</small></div></li>`).join('')}</ul></div>`;
  };
  D.apps.find((a) => a.id === 'credits').w = 620;

  apps.welcome = (body) => {
    const im = D.images.grass, C = D.copy;
    body.innerHTML = `<div class="welcome">
      <div class="wbanner" style="background-image:url('${im.url}')"><a class="hero-credit" href="${im.page}" target="_blank" rel="noopener">📷 ${esc(im.author)} · ${im.license}</a></div>
      <div class="wcard">
        <h2>${C.welcomeTitle}</h2>
        <p>${C.welcome}</p>
        <ul class="wtabs">${C.welcomeTabs.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
        <p>${C.welcomeOrder}</p>
        <div class="labpick">${D.apps.filter((a) => a.lab).map((a) => `<button class="labbtn" data-open="${a.id}"><span>${a.icon}</span><b>Lab ${a.lab}</b><small>${D.labs[a.lab].short}</small></button>`).join('')}</div>
        <div class="btnrow"><button class="aqua" data-open="library">📚 Open the PDF library</button><button class="aqua green" data-open="drill">🎯 Mixed practice</button><button class="aqua ghost" data-open="pipe">🫧 Noisy pipe</button></div>
        <p class="small-p">${C.welcomeTip}</p>
      </div></div>`;
  };
  apps.library = (body) => {
    body.innerHTML = '<div class="libhead"><div class="chips"><button class="chip on" data-k="all">All</button><button class="chip" data-k="notes">✍️ My notes</button><button class="chip" data-k="guide">📘 Lab guides</button></div></div><div class="libbody"></div>';
    const docs = [...D.docs].sort((a, b) => a.lab - b.lab || (a.kind === 'notes' ? -1 : 1));
    const render = (k) => {
      const list = docs.filter((d) => k === 'all' || d.kind === k);
      const box = document.createElement('div'); $('.libbody', body).replaceChildren(box); UI.pdfViewer(box, list);
      body.querySelectorAll('.libhead .chip').forEach((c) => c.classList.toggle('on', c.dataset.k === k));
    };
    body.querySelector('.libhead').addEventListener('click', (e) => { const c = e.target.closest('[data-k]'); if (c) render(c.dataset.k); });
    render('all');
  };
  D.apps.find((a) => a.id === 'library').w = 1000;
  D.apps.find((a) => a.id === 'library').h = 700;
  TIT.extraApps.welcome.h = 640; TIT.extraApps.welcome.w = 640;
})();
