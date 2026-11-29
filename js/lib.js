/* lib.js: the maths. Pure functions, no DOM.
   Conventions follow the lab notes (MSB first, codeword layouts, GF tables from the annex). */
(function () {
  const TIT = (window.TIT = window.TIT || {});
  const L = {};

  /* ---------- small helpers ---------- */
  L.clean = (s) => String(s || '').replace(/[^01]/g, '');
  L.bits = (s) => L.clean(s).split('').map(Number);
  L.str = (a) => a.join('');
  L.chunk = (arr, size, pad = 0) => {
    const out = [];
    for (let i = 0; i < arr.length; i += size) {
      const b = arr.slice(i, i + size);
      while (b.length < size) b.push(pad);
      out.push(b);
    }
    return out;
  };
  L.popcount = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  L.isPow2 = (j) => j > 0 && (j & (j - 1)) === 0;
  L.fmt = (x, d = 3) => (isFinite(x) ? String(+(+x).toFixed(d)) : '—');
  L.gcd = (a, b) => (b ? L.gcd(b, a % b) : Math.abs(a));
  L.frac = (a, b) => { const g = L.gcd(a, b) || 1; return (b / g === 1) ? `${a / g}` : `${a / g}/${b / g}`; };
  L.fracRaw = (a, b) => `${a}/${b}`;
  const sup = (n) => `<sup>${n}</sup>`;
  const xpow = (d) => (d === 0 ? '1' : d === 1 ? 'x' : `x${sup(d)}`);

  /* =========================================================
     LAB 1 · information representation codes
     ========================================================= */
  L.morse = (text) => {
    const T = TIT.data.tables.morse;
    return [...String(text).toUpperCase()].map((ch) =>
      ch === ' ' ? { ch: '␣', code: '/' } : { ch, code: T[ch] || '?', bad: !T[ch] });
  };

  // Space is treated as part of the figures (upper) subset, as in the lab 1 notes.
  L.baudot = (text) => {
    const T = TIT.data.tables.baudot;
    let mode = null;
    const out = [];
    const shift = (want) => {
      if (mode === want) return;
      out.push(want === 'L' ? { ch: 'LS', label: 'letter shift', code: T.LS, shift: true }
                            : { ch: 'NS', label: 'number shift', code: T.NS, shift: true });
      mode = want;
    };
    for (const ch of String(text).toUpperCase()) {
      if (ch === ' ') { shift('F'); out.push({ ch: '␣', label: 'space', code: T.SP }); }
      else if (T.letters[ch]) { shift('L'); out.push({ ch, code: T.letters[ch] }); }
      else if (T.figures[ch]) { shift('F'); out.push({ ch, code: T.figures[ch] }); }
      else out.push({ ch, code: '?????', bad: true });
    }
    return out;
  };

  L.ascii7 = (text) => [...String(text)].map((ch) => {
    const c = ch.charCodeAt(0);
    return c < 128 ? { ch: ch === ' ' ? '␣' : ch, code: c.toString(2).padStart(7, '0') } : { ch, code: '???????', bad: true };
  });

  L.bcd = (text) => {
    const T = TIT.data.tables.bcd;
    return [...String(text).toUpperCase()].map((ch) => {
      const key = ch === ' ' ? 'SPACE' : ch;
      return T[key] ? { ch: ch === ' ' ? '␣' : ch, code: T[key] } : { ch, code: '??????', bad: true };
    });
  };

  L.ebcdic = (text) => {
    const T = TIT.data.tables.ebcdic;
    return [...String(text)].map((ch) => {
      const hex = T[ch];
      return hex ? { ch: ch === ' ' ? '␣' : ch, code: parseInt(hex, 16).toString(2).padStart(8, '0'), hex }
                 : { ch, code: '????????', bad: true };
    });
  };

  // Gray: copy the MSB, then g_k = b_(k+1) XOR b_k. Indices run n-1 … 0 like the notes.
  L.toGray = (b) => {
    const n = b.length, g = [], steps = [];
    for (let i = 0; i < n; i++) {
      const idx = n - 1 - i;
      if (i === 0) { g.push(b[0]); steps.push(`g<sub>${idx}</sub> = b<sub>${idx}</sub> = ${b[0]}`); }
      else {
        const v = b[i - 1] ^ b[i]; g.push(v);
        steps.push(`g<sub>${idx}</sub> = b<sub>${idx + 1}</sub> ⊕ b<sub>${idx}</sub> = ${b[i - 1]} ⊕ ${b[i]} = ${v}`);
      }
    }
    return { out: g, steps };
  };
  // Back to binary: copy the MSB, then b_k = g_k XOR b_(k+1).
  L.fromGray = (g) => {
    const n = g.length, b = [], steps = [];
    for (let i = 0; i < n; i++) {
      const idx = n - 1 - i;
      if (i === 0) { b.push(g[0]); steps.push(`b<sub>${idx}</sub> = g<sub>${idx}</sub> = ${g[0]}`); }
      else {
        const v = g[i] ^ b[i - 1]; b.push(v);
        steps.push(`b<sub>${idx}</sub> = g<sub>${idx}</sub> ⊕ b<sub>${idx + 1}</sub> = ${g[i]} ⊕ ${b[i - 1]} = ${v}`);
      }
    }
    return { out: b, steps };
  };

  // PCM: n from 2^n >= levels, fs = 2f, Δ = range / q, Ḋ = fs·n, B = Ḋ/2.
  L.pcm = ({ lo, hi, f, levels }) => {
    const n = Math.max(1, Math.ceil(Math.log2(Math.max(2, levels))));
    const q = 2 ** n, fs = 2 * f, delta = (hi - lo) / q, D = fs * n, B = D / 2;
    return { n, q, fs, delta, D, B, bipolar: lo < 0 };
  };

  /* =========================================================
     LAB 2 · compression (Shannon–Fano, Huffman)
     ========================================================= */
  L.source = (msg) => {
    const chars = [...String(msg)];
    const N = chars.length, map = new Map();
    chars.forEach((c) => {
      if (!map.has(c)) map.set(c, { ch: c, count: 0, first: map.size + 1 });
      map.get(c).count++;
    });
    const syms = [...map.values()];
    const sorted = [...syms].sort((a, b) => b.count - a.count || a.first - b.first);
    return { N, syms, sorted, M: syms.length, chars };
  };

  // Split where the two halves' probabilities are as close as possible; upper half gets 0.
  L.shannonFano = (sorted) => {
    const codes = new Map(sorted.map((s) => [s.ch, '']));
    const groups = [];
    const rec = (lo, hi, level) => {
      if (hi - lo <= 1) return;
      let total = 0;
      for (let i = lo; i < hi; i++) total += sorted[i].count;
      let best = lo + 1, bestDiff = Infinity, acc = 0;
      for (let i = lo; i < hi - 1; i++) {
        acc += sorted[i].count;
        const d = Math.abs(total - 2 * acc);
        if (d < bestDiff) { bestDiff = d; best = i + 1; }
      }
      groups.push({ level, start: lo, end: best, bit: 0 }, { level, start: best, end: hi, bit: 1 });
      for (let i = lo; i < hi; i++) codes.set(sorted[i].ch, codes.get(sorted[i].ch) + (i < best ? '0' : '1'));
      rec(lo, best, level + 1);
      rec(best, hi, level + 1);
    };
    if (sorted.length === 1) { codes.set(sorted[0].ch, '0'); groups.push({ level: 0, start: 0, end: 1, bit: 0 }); }
    rec(0, sorted.length, 0);
    const depth = groups.length ? Math.max(...groups.map((g) => g.level)) + 1 : 0;
    return { codes, groups, depth };
  };

  // Merge the last two, reinsert below any equal probabilities, 0 = upper, 1 = lower.
  L.huffman = (sorted) => {
    let list = sorted.map((s) => ({ count: s.count, leaf: s.ch, kids: null, code: '' }));
    const cols = [list.slice()];
    if (list.length === 1) {
      list[0].code = '0';
      return { codes: new Map([[list[0].leaf, '0']]), cols };
    }
    while (list.length > 2) {
      const b = list.pop(), a = list.pop();
      const node = { count: a.count + b.count, kids: [a, b], code: '' };
      let pos = list.length;
      for (let i = 0; i < list.length; i++) if (list[i].count < node.count) { pos = i; break; }
      list.splice(pos, 0, node);
      cols.push(list.slice());
    }
    list[0].code = '0'; list[1].code = '1';
    const assign = (n) => {
      if (!n.kids) return;
      n.kids[0].code = n.code + '0'; n.kids[1].code = n.code + '1';
      assign(n.kids[0]); assign(n.kids[1]);
    };
    list.forEach(assign);
    const codes = new Map();
    cols[0].forEach((n) => codes.set(n.leaf, n.code));
    return { codes, cols };
  };

  L.metrics = (src, codes) => {
    const { N, sorted, M, chars } = src;
    let lbar = 0, H = 0, N0 = 0, N1 = 0, sumLiCi = 0, zeros = 0, ones = 0;
    const rows = sorted.map((s) => {
      const c = codes.get(s.ch), p = s.count / N, li = c.length;
      const l0 = [...c].filter((x) => x === '0').length, l1 = li - l0;
      lbar += p * li; H -= p * Math.log2(p); N0 += p * l0; N1 += p * l1;
      sumLiCi += li * s.count; zeros += l0 * s.count; ones += l1 * s.count;
      return { s, p, code: c, li, l0, l1, info: -Math.log2(p) };
    });
    const lu = Math.max(1, Math.ceil(Math.log2(M)));
    const p0 = N0 / (N0 + N1), p1 = N1 / (N0 + N1);
    const HX = -((p0 > 0 ? p0 * Math.log2(p0) : 0) + (p1 > 0 ? p1 * Math.log2(p1) : 0));
    const encoded = chars.map((ch) => codes.get(ch));
    const bits = encoded.join('');
    return {
      rows, lbar, H, eta: H / lbar, lu, Rc: lu / lbar, N0, N1, p0, p1, HX, I: N * H,
      bits, encoded, totalBits: bits.length, uniformBits: N * lu, sumLiCi, zeros, ones, N, M,
    };
  };

  L.prefixDecode = (bits, codes) => {
    const rev = new Map([...codes].map(([k, v]) => [v, k]));
    const segs = [];
    let cur = '';
    for (const b of bits) {
      cur += b;
      if (rev.has(cur)) { segs.push({ code: cur, ch: rev.get(cur) }); cur = ''; }
    }
    return { segs, rest: cur, text: segs.map((s) => s.ch).join('') };
  };

  /* =========================================================
     LAB 3 · Hamming group codes (perfect, extended, shortened)
     ========================================================= */
  const H3 = {};
  H3.layout = (kind, n) => {
    const k = Math.round(Math.log2(n + 1));
    let pos = [];
    for (let j = 1; j <= n; j++) pos.push(j);
    if (kind === 'shortened') pos = pos.filter((j) => L.popcount(j) % 2 === 1); // drop even-weight columns
    const control = pos.filter(L.isPow2), info = pos.filter((j) => !L.isPow2(j));
    const cols = kind === 'extended' ? [0, ...pos] : pos;
    const name = (j) => (j === 0 ? 'c<sub>0</sub>' : L.isPow2(j) ? `c<sub>${j}</sub>` : `a<sub>${j}</sub>`);
    return {
      kind, n0: n, k, pos, control, info, cols, name,
      len: cols.length, m: info.length, K: kind === 'extended' ? k + 1 : k,
      d: kind === 'perfect' ? 3 : 4, t: 1, e: kind === 'perfect' ? 1 : 2,
    };
  };
  // Rows of H, MSB on top. Extended adds the c0 column and the all-ones row.
  H3.matrix = (lay) => {
    const rows = Array.from({ length: lay.k }, (_, r) => lay.cols.map((j) => (j >> (lay.k - 1 - r)) & 1));
    if (lay.kind === 'extended') rows.push(lay.cols.map(() => 1));
    return rows;
  };
  H3.encode = (lay, info) => {
    const v = {};
    lay.info.forEach((j, i) => (v[j] = info[i] || 0));
    const eqs = [];
    [...lay.control].reverse().forEach((c) => {
      const terms = lay.info.filter((j) => j & c);
      v[c] = terms.reduce((a, j) => a ^ v[j], 0);
      eqs.push({ c, terms, vals: terms.map((j) => v[j]), val: v[c] });
    });
    if (lay.kind === 'extended') {
      v[0] = lay.pos.reduce((a, j) => a ^ v[j], 0);
      eqs.push({ c: 0, terms: lay.pos.slice(), vals: lay.pos.map((j) => v[j]), val: v[0] });
    }
    return { v: lay.cols.map((j) => v[j]), eqs };
  };
  H3.decode = (lay, r) => {
    const map = {};
    lay.cols.forEach((j, i) => (map[j] = r[i] || 0));
    const top = Array.from({ length: lay.k }, (_, row) =>
      lay.pos.reduce((a, j) => a ^ (((j >> (lay.k - 1 - row)) & 1) & map[j]), 0));
    const val = top.reduce((a, b) => a * 2 + b, 0);
    let S = top, status, errIdx = -1, errPos = null;
    if (lay.kind === 'extended') {
      const s0 = r.reduce((a, b) => a ^ b, 0);
      S = [...top, s0];
      if (!val && !s0) status = 'ok';
      else if (s0) { status = 'single'; errPos = val; errIdx = lay.cols.indexOf(val); }
      else status = 'double';
    } else if (!val) status = 'ok';
    else {
      errIdx = lay.cols.indexOf(val);
      errPos = val;
      status = errIdx >= 0 ? 'single' : 'notcol';
    }
    const v = r.slice();
    if (status === 'single' && errIdx >= 0) v[errIdx] ^= 1;
    const e = r.map((_, i) => (i === errIdx && status === 'single' ? 1 : 0));
    return { S, val, status, errIdx, errPos, v, e, info: lay.info.map((j) => v[lay.cols.indexOf(j)]) };
  };
  L.ham = H3;

  /* =========================================================
     GF(2) polynomials · coefficient arrays indexed by degree
     ========================================================= */
  const P2 = {};
  P2.fromMSB = (bits) => bits.slice().reverse();
  P2.deg = (p) => { for (let i = p.length - 1; i >= 0; i--) if (p[i]) return i; return -1; };
  P2.trim = (p) => p.slice(0, P2.deg(p) + 1);
  P2.str = (p) => {
    const t = [];
    for (let i = p.length - 1; i >= 0; i--) if (p[i]) t.push(xpow(i));
    return t.length ? t.join(' + ') : '0';
  };
  P2.toMSB = (p, len) => { const a = []; for (let i = len - 1; i >= 0; i--) a.push(p[i] || 0); return a; };
  P2.shift = (p, s) => [...new Array(s).fill(0), ...p];
  P2.add = (a, b) => { const n = Math.max(a.length, b.length), o = []; for (let i = 0; i < n; i++) o.push((a[i] || 0) ^ (b[i] || 0)); return o; };
  P2.mul = (a, b) => {
    const o = new Array(a.length + b.length).fill(0);
    a.forEach((x, i) => { if (x) b.forEach((y, j) => { if (y) o[i + j] ^= 1; }); });
    return o;
  };
  P2.divmod = (a, b) => {
    let r = a.slice();
    const db = P2.deg(b), q = [], steps = [];
    while (P2.deg(r) >= db && P2.deg(r) >= 0) {
      const s = P2.deg(r) - db;
      const sub = P2.shift(b, s);
      const nr = P2.add(r, sub);
      q[s] = 1;
      steps.push({ r: r.slice(), s, sub, nr: nr.slice() });
      r = nr;
    }
    for (let i = 0; i < q.length; i++) q[i] = q[i] || 0;
    return { q, r: P2.trim(r), steps };
  };
  L.p2 = P2;

  /* =========================================================
     Galois fields GF(2^k) · elements are bit masks (bit j = coefficient of α^j)
     ========================================================= */
  const PRIM = { 3: 0b1011, 4: 0b10011, 5: 0b100101 };
  const gfCache = {};
  L.GF = (k) => {
    if (gfCache[k]) return gfCache[k];
    const prim = PRIM[k], n = (1 << k) - 1;
    const exp = new Array(2 * n), log = new Array(n + 1).fill(-1);
    let x = 1;
    for (let i = 0; i < n; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & (1 << k)) x ^= prim; }
    for (let i = n; i < 2 * n; i++) exp[i] = exp[i - n];
    const mod = (e) => ((e % n) + n) % n;
    const F = {
      k, n, prim, exp, log, mod,
      alpha: (i) => exp[mod(i)],
      add: (a, b) => a ^ b,
      mul: (a, b) => (a && b ? exp[(log[a] + log[b]) % n] : 0),
      div: (a, b) => (a ? exp[mod(log[a] - log[b])] : 0),
      pow: (a, e) => (a ? exp[mod(log[a] * e)] : 0),
      name: (a) => (a === 0 ? '0' : log[a] === 0 ? '1' : log[a] === 1 ? 'α' : `α${sup(log[a])}`),
      ename: (e) => { e = mod(e); return e === 0 ? '1' : e === 1 ? 'α' : `α${sup(e)}`; },
      polyRep: (a) => {
        if (!a) return '0';
        const t = [];
        for (let j = 0; j < k; j++) if (a & (1 << j)) t.push(j === 0 ? '1' : j === 1 ? 'α' : `α${sup(j)}`);
        return t.join(' + ');
      },
      // Matrix representation as printed in the annex: GF(2^3) MSB first, GF(2^4) and up a0 … a(k-1).
      matRep: (a) => {
        let s = '';
        for (let j = 0; j < k; j++) s += (a >> j) & 1;
        return k === 3 ? s.split('').reverse().join('') : s;
      },
      matHeader: () => (k === 3 ? 'α²α¹α⁰' : Array.from({ length: k }, (_, j) => `α${'⁰¹²³⁴'[j]}`).join('')),
      parseMat: (s) => parseInt(k === 3 ? s : s.split('').reverse().join(''), 2),
      // Character index used for Reed–Solomon: 0 → 0, α^j → j + 1.
      charOf: (a) => (a === 0 ? 0 : log[a] + 1),
      fromChar: (c) => (c === 0 ? 0 : exp[mod(c - 1)]),
    };
    gfCache[k] = F;
    return F;
  };

  // Polynomials over GF(2^k): coefficient arrays (elements) indexed by degree.
  const PQ = {};
  PQ.deg = (p) => { for (let i = p.length - 1; i >= 0; i--) if (p[i]) return i; return -1; };
  PQ.str = (F, p) => {
    const t = [];
    for (let i = p.length - 1; i >= 0; i--) {
      const c = p[i];
      if (!c) continue;
      const cn = c === 1 ? '' : F.name(c);
      t.push(i === 0 ? (c === 1 ? '1' : F.name(c)) : `${cn}${xpow(i)}`);
    }
    return t.length ? t.join(' + ') : '0';
  };
  PQ.mul = (F, a, b) => {
    const o = new Array(a.length + b.length - 1).fill(0);
    a.forEach((x, i) => b.forEach((y, j) => { o[i + j] ^= F.mul(x, y); }));
    return o;
  };
  PQ.divmod = (F, a, b) => {
    let r = a.slice();
    const db = PQ.deg(b), lb = b[db], q = [], steps = [];
    while (PQ.deg(r) >= db && PQ.deg(r) >= 0) {
      const dr = PQ.deg(r), s = dr - db, c = F.div(r[dr], lb);
      const sub = new Array(s).fill(0).concat(b.map((x) => F.mul(x, c)));
      const nr = r.map((x, i) => x ^ (sub[i] || 0));
      q[s] = c;
      steps.push({ r: r.slice(), s, c, sub, nr: nr.slice() });
      r = nr;
    }
    for (let i = 0; i < q.length; i++) q[i] = q[i] || 0;
    return { q, r: r.slice(0, Math.max(PQ.deg(r) + 1, 0)), steps };
  };
  L.pq = PQ;

  /* =========================================================
     LAB 4 · BCH and Reed–Solomon
     ========================================================= */
  const BCH = {};
  BCH.parse = (code) => {
    const bits = code.g.split('').map((d) => parseInt(d, 8).toString(2).padStart(3, '0')).join('').replace(/^0+/, '');
    const k = Math.round(Math.log2(code.n + 1));
    return { ...code, k, kp: code.n - code.m, gBits: bits.split('').map(Number), g: P2.fromMSB(bits.split('').map(Number)) };
  };
  BCH.encode = (code, info) => {
    const c = BCH.parse(code);
    const i = P2.fromMSB(info);
    const shifted = P2.shift(i, c.kp);
    const dm = P2.divmod(shifted, c.g);
    const v = P2.add(shifted, dm.r);
    return { c, i, shifted, dm, v, vBits: P2.toMSB(v, c.n) };
  };
  // Peterson (σ formulas from the table, t ≤ 3) + Chien search.
  BCH.decode = (code, rBits) => {
    const c = BCH.parse(code);
    const F = L.GF(c.k), n = c.n;
    const r = P2.fromMSB(rBits);
    const E = [];
    for (let d = n - 1; d >= 0; d--) if (r[d]) E.push(d);
    const S = {}, synSteps = [];
    for (let j = 1; j <= 2 * c.t - 1; j += 2) {
      const terms = E.map((e) => ({ e, raw: e * j, red: F.mod(e * j) }));
      const val = terms.reduce((a, t) => a ^ F.alpha(t.red), 0);
      S[j] = val;
      synSteps.push({ j, terms, val });
    }
    const allZero = Object.values(S).every((x) => x === 0);
    const res = { c, F, r, rBits, E, S, synSteps, allZero };
    if (allZero) { res.status = 'ok'; res.v = rBits.slice(); return res; }
    const S1 = S[1], S3 = S[3] || 0, S5 = S[5] || 0;
    let sigma = null, note = '';
    if (c.t === 1) sigma = [S1];
    else if (c.t === 2) {
      if (!S1) note = 'S₁ = 0 but S₃ ≠ 0: more errors than the code can fix.';
      else sigma = [S1, F.div(S3 ^ F.pow(S1, 3), S1)];
    } else if (c.t === 3) {
      const den = F.pow(S1, 3) ^ S3;
      const num = F.mul(F.pow(S1, 2), S3) ^ S5;
      if (!den) {
        if (!num && S1) sigma = [S1, 0, 0];
        else note = 'S₁³ + S₃ = 0, so the t = 3 formulas do not apply: too many errors.';
      } else {
        const s2 = F.div(num, den);
        sigma = [S1, s2, den ^ F.mul(S1, s2)];
      }
    } else note = 'Decoding is only set up for t ≤ 3 (the formula table stops there).';
    res.sigma = sigma;
    res.note = note;
    if (!sigma) { res.status = 'fail'; return res; }
    let nu = 0;
    sigma.forEach((s, i) => { if (s) nu = i + 1; });
    const chien = [], errs = [];
    for (let j = 1; j <= n; j++) {
      const terms = sigma.map((s, i) => (s ? { i: i + 1, e: F.mod(F.log[s] + (i + 1) * j) } : null)).filter(Boolean);
      const val = terms.reduce((a, t) => a ^ F.alpha(t.e), 0);
      const hit = val === 1;
      if (hit) errs.push(n - j);
      chien.push({ j, terms, val, hit });
    }
    res.nu = nu; res.chien = chien; res.errs = errs;
    if (errs.length !== nu || nu === 0) { res.status = 'fail'; res.note = res.note || `σ(x) has degree ${nu} but the Chien search found ${errs.length} position(s): more errors than t.`; return res; }
    const v = rBits.slice();
    errs.forEach((d) => { v[n - 1 - d] ^= 1; });
    res.v = v; res.status = 'fixed';
    return res;
  };
  L.bch = BCH;

  const RS = {};
  RS.gen = (F, t, p) => {
    let g = [1];
    const steps = [];
    for (let j = 0; j < 2 * t; j++) {
      const root = F.alpha(p + j);
      g = PQ.mul(F, g, [root, 1]);
      steps.push({ e: p + j, g: g.slice() });
    }
    return { g, steps };
  };
  RS.encode = (F, m, p, infoChars) => {
    const n = F.n, kp = n - m, t = kp / 2;
    const G = RS.gen(F, t, p);
    const i = infoChars.slice().reverse(); // degree-indexed
    const shifted = new Array(kp).fill(0).concat(i);
    const dm = PQ.divmod(F, shifted, G.g);
    const v = shifted.map((x, idx) => x ^ (dm.r[idx] || 0));
    const vMSB = [];
    for (let d = n - 1; d >= 0; d--) vMSB.push(v[d] || 0);
    return { n, m, kp, t, G, i, shifted, dm, v, vMSB };
  };
  // Decoding as in L9: S_i = r(α^i), i = 1 … 2t (t ≤ 2), σ from the appendix formulas, Chien, then error values Y.
  RS.decode = (F, m, rMSB) => {
    const n = F.n, t = (n - m) / 2;
    const r = rMSB.slice().reverse();
    const ev = (x) => r.reduce((a, c, i) => a ^ F.mul(c, F.pow(x, i)), 0);
    const S = [null];
    for (let i = 1; i <= 2 * t; i++) S.push(ev(F.alpha(i)));
    const res = { n, m, t, r, S };
    if (S.slice(1).every((x) => !x)) { res.status = 'ok'; res.v = rMSB.slice(); return res; }
    let sigma = null, note = '';
    const [, S1, S2, S3, S4] = S;
    if (t === 1) { if (S1) sigma = [F.div(S2, S1)]; else note = 'S₁ = 0 but S₂ ≠ 0: too many errors.'; }
    else if (t === 2) {
      const den = F.mul(S2, S2) ^ F.mul(S1, S3);
      if (den) sigma = [F.div(F.mul(S1, S4) ^ F.mul(S3, S2), den), F.div(F.mul(S2, S4) ^ F.mul(S3, S3), den)];
      else if (S1) sigma = [F.div(S2, S1), 0]; // single error
      else note = 'The σ formulas divide by zero: too many errors.';
    } else note = 'Decoding is set up for t ≤ 2 (the appendix formulas stop there).';
    res.sigma = sigma;
    if (!sigma) { res.status = 'fail'; res.note = note; return res; }
    const nu = sigma[1] ? 2 : 1;
    const chien = [], X = [], pos = [];
    for (let j = 1; j <= n; j++) {
      const terms = sigma.map((s, i) => (s ? { e: F.mod(F.log[s] + (i + 1) * j) } : null)).filter(Boolean);
      const val = terms.reduce((a, q) => a ^ F.alpha(q.e), 0);
      const hit = val === 1;
      if (hit) { pos.push(n - j); X.push(F.alpha(n - j)); }
      chien.push({ j, terms, val, hit });
    }
    res.chien = chien; res.pos = pos; res.X = X;
    if (pos.length !== nu) { res.status = 'fail'; res.note = `σ has degree ${nu} but the Chien search found ${pos.length} position(s): too many errors.`; return res; }
    let Y;
    if (nu === 1) Y = [F.div(F.mul(S1, S1), S2)];
    else {
      const [X1, X2] = X;
      Y = [F.div(F.mul(S1, X2) ^ S2, F.mul(X1, X2) ^ F.mul(X1, X1)), F.div(F.mul(S1, X1) ^ S2, F.mul(X1, X2) ^ F.mul(X2, X2))];
    }
    res.Y = Y;
    const v = rMSB.slice();
    pos.forEach((d, k) => { v[n - 1 - d] ^= Y[k]; });
    res.v = v; res.status = 'fixed';
    return res;
  };
  L.rs = RS;

  /* =========================================================
     LAB 5 · cyclic codes (LFSR encoder/decoder, h(x), H)
     ========================================================= */
  const CY = {};
  CY.setup = (gStr) => {
    const gBits = L.bits(gStr);
    const g = P2.fromMSB(gBits);
    const k = P2.deg(g), n = (1 << k) - 1, m = n - k;
    return { gBits, g, k, n, m };
  };
  // Encoder: K=1 for m clocks (output = info, C(k-1) ← fb ⊕ i), then K=2 for k clocks (output = fb, C(k-1) ← 0).
  CY.encLFSR = (s, info) => {
    const { g, k, n, m } = s;
    let C = new Array(k).fill(0);
    const rows = [], v = [];
    for (let t = 1; t <= n; t++) {
      const fb = C.reduce((a, c, j) => a ^ (g[j] & c), 0);
      let inp = null, out, top;
      if (t <= m) { inp = info[t - 1]; top = fb ^ inp; out = inp; }
      else { top = 0; out = fb; }
      C = [...C.slice(1), top];
      v.push(out);
      rows.push({ t, K: t <= m ? 1 : 2, inp, C: C.slice(), out, fb });
    }
    return { rows, v };
  };
  CY.algebraic = (s, info) => {
    const i = P2.fromMSB(info);
    const shifted = P2.shift(i, s.k);
    const dm = P2.divmod(shifted, s.g);
    const v = P2.add(shifted, dm.r);
    return { i, shifted, dm, v: P2.toMSB(v, s.n) };
  };
  CY.hpoly = (s) => {
    const xn1 = new Array(s.n + 1).fill(0); xn1[0] = 1; xn1[s.n] = 1;
    const dm = P2.divmod(xn1, s.g);
    return { xn1, dm, h: dm.q };
  };
  // H (k × n), columns are a0 … a(n-1). Row r: (k-1-r) zeros, h_m … h_0, r zeros.
  CY.Hmatrix = (s, h) => {
    const hv = P2.toMSB(h, s.m + 1);
    return Array.from({ length: s.k }, (_, r) => [
      ...new Array(s.k - 1 - r).fill(0), ...hv, ...new Array(r).fill(0)]);
  };
  // Solve H·vᵀ = 0 for the control bits a0 … a(k-1) as sums of info bits a_k … a_(n-1).
  CY.equations = (s, H) => {
    const sol = {};
    const raw = [];
    for (let r = 0; r < s.k; r++) {
      const ctrl = s.k - 1 - r;
      const row = H[r];
      raw.push(row.map((x, j) => (x ? j : -1)).filter((j) => j >= 0));
      let set = new Set();
      row.forEach((x, j) => {
        if (!x || j === ctrl) return;
        if (j >= s.k) { set.has(j) ? set.delete(j) : set.add(j); }
        else sol[j].forEach((q) => (set.has(q) ? set.delete(q) : set.add(q)));
      });
      sol[ctrl] = set;
    }
    const eqs = [];
    for (let c = s.k - 1; c >= 0; c--) eqs.push({ c, terms: [...sol[c]].sort((a, b) => a - b) });
    return { eqs, raw };
  };
  CY.matrixMethod = (s, v) => {
    const { g, k } = s;
    const T = Array.from({ length: k }, (_, r) => Array.from({ length: k }, (_, c) => (r < k - 1 ? (c === r + 1 ? 1 : 0) : g[c])));
    let S = new Array(k).fill(0);
    const states = [];
    v.forEach((a, idx) => {
      const nS = T.map((row) => row.reduce((acc, x, c) => acc ^ (x & S[c]), 0));
      nS[k - 1] ^= a;
      S = nS;
      states.push({ i: idx + 1, a, S: S.slice() });
    });
    return { T, states };
  };
  // Decoder: feed r (MSB first) for n clocks; if S_n ≠ 0 keep clocking with no input until C0 = 1, rest 0.
  CY.decLFSR = (s, r) => {
    const { g, k, n } = s;
    let C = new Array(k).fill(0);
    const rows = [];
    const isFixed = (c) => c[0] === 1 && c.slice(1).every((x) => x === 0);
    for (let t = 1; t <= n; t++) {
      const fb = C.reduce((a, c, j) => a ^ (g[j] & c), 0);
      C = [...C.slice(1), r[t - 1] ^ fb];
      rows.push({ t, inp: r[t - 1], C: C.slice() });
    }
    const Sn = C.slice();
    const zero = Sn.every((x) => !x);
    let x = null;
    if (!zero) {
      if (isFixed(C)) x = n;
      for (let t = n + 1; t <= 2 * n - 1 && x === null; t++) {
        const fb = C.reduce((a, c, j) => a ^ (g[j] & c), 0);
        C = [...C.slice(1), fb];
        rows.push({ t, inp: null, C: C.slice() });
        if (isFixed(C)) x = t;
      }
    }
    const i = x !== null ? 2 * n - 1 - x : null;
    const v = r.slice();
    if (i !== null) v[n - 1 - i] ^= 1;
    return { rows, Sn, zero, x, i, v };
  };
  CY.syndrome = (s, H, r) => {
    const rl = r.slice().reverse(); // a0 … a(n-1)
    const S = H.map((row) => row.reduce((a, x, j) => a ^ (x & rl[j]), 0));
    const zero = S.every((x) => !x);
    let i = -1;
    if (!zero) for (let j = 0; j < s.n; j++) if (H.every((row, rr) => row[j] === S[rr])) { i = j; break; }
    const v = r.slice();
    if (i >= 0) v[s.n - 1 - i] ^= 1;
    return { rl, S, zero, i, v };
  };
  L.cyc = CY;

  TIT.lib = L;
})();
