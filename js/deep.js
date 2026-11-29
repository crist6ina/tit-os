/* deep.js: the "In depth" tab. Each lab is walked through in the same order as the handwritten notes,
   one step at a time, with the reason behind every step. Text only; edit freely.
   Helpers: step() numbered step, notes() what the notes write, why() the reason, trap() a common slip,
   calc() a stack of calculation lines, xo() a crossed-out (cancelled) term. */
(function () {
  const D = window.TIT.data;

  const step = (n, t, h) => `<div class="dstep"><div class="dstep-h"><span class="dsn">${n}</span><b>${t}</b></div><div class="dstep-b">${h}</div></div>`;
  const notes = (h) => `<div class="inotes"><span class="tag">📝 in the notes</span>${h}</div>`;
  const why = (h) => `<div class="why"><span class="tag">💡 why</span>${h}</div>`;
  const trap = (h) => `<div class="trap"><span class="tag">⚠ careful</span>${h}</div>`;
  const calc = (...l) => `<div class="calc">${l.map((x) => `<div>${x}</div>`).join('')}</div>`;
  const pre = (s) => `<pre class="calc pre">${s}</pre>`;
  const xo = (h) => `<s class="xo">${h}</s>`;
  const A = (n) => (n === 1 ? 'α' : `α<sup>${n}</sup>`);
  const X = (n) => (n === 0 ? '1' : n === 1 ? 'x' : `x<sup>${n}</sup>`);

  const term = (p, c) => (p === 0 ? c : (c === '1' ? '' : c) + X(p));
  /* ptab(powers, rows): polynomial addition laid out in columns, one column per power.
     row = [prefix, { power: coefficient }]; a coefficient starting with ~ is drawn crossed out. */
  const ptab = (pows, rows) => `<div class="calc"><table class="ptab">${rows.map(([pre, m]) => `<tr><td class="pp">${pre}</td>${pows.map((p, i) => {
    let c = m[p];
    if (c == null) return '<td></td><td></td>';
    const x = c.startsWith('~'); if (x) c = c.slice(1);
    const plus = pows.slice(0, i).some((q) => m[q] != null) ? '+' : '';
    return `<td class="pl">${plus}</td><td>${x ? xo(term(p, c)) : term(p, c)}</td>`;
  }).join('')}</tr>`).join('')}</table></div>`;

  D.deep = {};

  /* =====================================================================
     LAB 4 · BCH and Reed–Solomon
     ===================================================================== */
  D.deep[4] = {
    intro: `This walks through the lab 4 notes (P1, P2, P3) line by line and says <b>why</b> each line is there. Section 1 covers the two ideas the notes take for granted: arithmetic where 1 + 1 = 0, and the Galois field table. Read it first, or nothing after it will feel natural.`,
    sections: [
      { h: 'Before P1: arithmetic where 1 + 1 = 0', body: `
        ${step(1, 'Bits are written as polynomials', `
          <p>A block of bits is just the list of coefficients of a polynomial, <b>MSB = highest power</b>. That is why the notes label the bits i₆ i₅ … i₀ under the sequence: the label is the power of x.</p>
          ${calc(`i₁ = 0 1 1 1 0 1 1`, `&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;i₆ i₅ i₄ i₃ i₂ i₁ i₀`, `i(x) = 0·${X(6)} + 1·${X(5)} + 1·${X(4)} + 1·${X(3)} + 0·${X(2)} + 1·x + 1 = ${X(5)} + ${X(4)} + ${X(3)} + x + 1`)}
          <p>A 0 just makes that power disappear. A leading 0 does not change anything, which is why i(x) starts at x⁵ and not x⁶.</p>`)}
        ${step(2, 'Why nothing changes sign in the division', `
          <p>The coefficients are bits, and bits are added <b>modulo 2</b>:</p>
          ${calc('0 + 0 = 0 &nbsp;&nbsp; 0 + 1 = 1 &nbsp;&nbsp; 1 + 0 = 1 &nbsp;&nbsp; <b>1 + 1 = 0</b>')}
          <p>So the number you add to 1 to get 0 is 1 itself. In other words <b>−1 = +1</b>. A minus sign and a plus sign mean exactly the same thing, and so</p>
          <div class="formula"><b>subtracting = adding = XOR</b>, and any term written twice disappears: x⁹ + x⁹ = (1 + 1)x⁹ = 0</div>
          <p>In ordinary long division you write the product under the dividend and subtract, so the signs of the lower line flip. Here, flipping a sign does nothing, so the lower line is simply <b>added</b>: terms that appear on both lines cancel (the crossed-out pairs in the notes), and terms that appear on only one line come down unchanged, with a plus.</p>
          ${calc('ordinary algebra: (x³ + x) − (x³ + x²) = −x² + x', 'bits (mod 2): &nbsp;&nbsp;&nbsp;&nbsp;(x³ + x) + (x³ + x²) = x² + x')}
          ${why(`The coefficients live in GF(2) = {0, 1}, a number system with only two values. There is no −1 in it; the "negative" of 1 is 1. Everything in the BCH chapter happens in this kind of arithmetic.`)}`)}
        ${step(3, 'The same division with bits only (faster)', `
          <p>Because adding is XOR, you can divide the bit strings directly. Each step: line the divisor up under the leftmost 1, XOR, bring the rest down. This is P1's division, which you will meet in section 3:</p>
          ${pre(`  1 1 1 0 1 1 0 0 0 0 0 0 0 0    x¹³ … x⁰
⊕ 1 1 1 0 1 0 0 0 1              g(x)·x⁵
  ─────────────────
  0 0 0 0 0 1 0 0 1 0 0 0 0 0    = x⁸ + x⁵
⊕           1 1 1 0 1 0 0 0 1    g(x)·1
            ─────────────────
              1 1 1 1 0 0 0 1    remainder = x⁷ + x⁶ + x⁵ + x⁴ + 1`)}
          <p>Stop as soon as what is left is shorter than the divisor (degree below 8 here).</p>`)}
        ${step(4, 'The Galois field GF(2ᵏ): what α is', `
          <p>Decoding needs the <b>roots</b> of g(x), and g(x) has no roots among 0 and 1. So we invent a new symbol α, defined as a root of a <b>primitive polynomial</b> p(x) of degree k. For GF(2⁴) the annex uses p(x) = x⁴ + x + 1:</p>
          ${calc(`p(α) = 0 → ${A(4)} + α + 1 = 0 → ${A(4)} = α + 1 &nbsp;&nbsp;(no sign change: −α − 1 = α + 1)`)}
          <p>That one rule builds the whole table. Multiply by α each time and replace α⁴ whenever it appears:</p>
          ${calc(`${A(5)} = α·${A(4)} = ${A(2)} + α`, `${A(6)} = α·${A(5)} = ${A(3)} + ${A(2)}`, `${A(7)} = α·${A(6)} = ${A(4)} + ${A(3)} = ${A(3)} + α + 1`, `${A(8)} = α·${A(7)} = ${A(4)} + ${A(2)} + α = (α + 1) + ${A(2)} + α = ${A(2)} + 1`, `… until ${A(15)} = 1, and then it repeats.`)}
          <p>So GF(2⁴) has 16 elements: 0, 1, α, …, α¹⁴. Each one has three names: the <b>power</b> (α¹⁰), the <b>polynomial</b> (1 + α + α²) and the <b>matrix/vector</b> form (the polynomial's coefficients as bits).</p>`)}
        ${step(5, 'Calculating with the table', `
          <ul>
            <li><b>Multiply</b>: add the exponents, then take them mod 15 (because α¹⁵ = 1). ${A(10)}·${A(8)} = ${A(18)} = ${A(15)}·${A(3)} = ${A(3)}.</li>
            <li><b>Divide</b>: subtract the exponents, add 15 if negative. ${A(5)} / ${A(10)} = ${A(-5)} = ${A(10)}.</li>
            <li><b>Add</b>: there is no shortcut with exponents. Replace every power by its polynomial column, cancel pairs (1 + 1 = 0 again), then look the result up in the table to get back a power.</li>
          </ul>
          ${calc(`${A(9)} + ${A(6)} + 1 = (α + ${A(3)}) + (${A(2)} + ${A(3)}) + 1 = 1 + α + ${A(2)} = ${A(10)}`)}
          ${trap(`The GF(2⁴) table in the annex writes the matrix form as <b>α⁰α¹α²α³</b> (lowest power first): (1100) means 1 + α. The GF(2³) table writes it as α²α¹α⁰ (highest first). Always read the header.`)}`)}
      `, widget: 'gf4' },

      { h: 'P1 · Designing the BCH code', body: `
        ${notes('BCH code with n = 15, t = 2. Find the first codeword, the control properties and the length of the encoded sequence for i = [0111011 1].')}
        ${step(1, 'Read what is given', `
          <p><b>n = 15</b> is the codeword length (bits per block), <b>t = 2</b> the number of errors per block it must correct. Everything else is derived.</p>`)}
        ${step(2, 'm and g(x) "from the table"', `
          <p>"The table" is <b>Table 1 in the annex: generator polynomials for BCH codes</b>. Find the row with n = 15 and t = 2:</p>
          ${calc('n = 15, m = 7, t = 2, g = 721 (octal)')}
          <p>So each block carries m = 7 information bits.</p>
          ${why(`g(x) is built from the minimal polynomials of α, α³, … (one for each error to correct). Computing those by hand is long and not part of the lab, so the values are tabulated. You only need to read them.`)}`)}
        ${step(3, "k′ and k: two different numbers", `
          ${calc('n = m + k′ → k′ = 15 − 7 = 8 control bits', 'n = 2<sup>k</sup> − 1 → 2<sup>k</sup> = 16 → k = 4 → the field is GF(2⁴)')}
          ${why(`k′ counts the control bits in each codeword. k is the size of the field the decoder computes in. A BCH code of length n always works in the field with 2<sup>k</sup> − 1 = n non-zero elements, so k comes from n alone.`)}`)}
        ${step(4, 'Octal → g(x)', `
          <p>Write every octal digit on exactly 3 bits, then label the bits from the highest power down to x⁰:</p>
          ${calc('7 &nbsp;&nbsp;&nbsp; 2 &nbsp;&nbsp;&nbsp; 1', '111 &nbsp;010 &nbsp;001', 'g₈g₇g₆ g₅g₄g₃ g₂g₁g₀', `g(x) = ${X(8)} + ${X(7)} + ${X(6)} + ${X(4)} + 1`)}
          ${why(`The degree of g(x) must equal k′, because the remainder of a division by g has at most k′ coefficients, and those become the control bits. Degree 8 = k′ = 8 is your check that you read the octal correctly. If there are leading zeros (e.g. 0 on 3 bits), drop them.`)}`)}
        ${step(5, 'Control properties', `
          ${calc('d = 2t + 1 = 5', 't ≥ k′/k → 2 ≥ 8/4 ✓')}
          <p>Minimum distance 5: any two codewords differ in at least 5 bits, so with ≤ 2 flipped bits the received word is still closest to the right one.</p>
          ${why(`Each error the code corrects costs at most k control bits (one minimal polynomial of degree ≤ k per error), so k′ ≤ k·t. That is the inequality in the box in the notes.`)}`)}
      ` },

      { h: 'P1 · Encoding (systematic, algebraic method)', body: `
        ${notes(`Encoding laws: non-systematic v(x) = i(x)·g(x); systematic v(x) = x<sup>k′</sup>·i(x) + rem[x<sup>k′</sup>·i(x) / g(x)]. The systematic one is used.`)}
        ${step(1, 'Why this formula', `
          <p>Every BCH codeword must be a <b>multiple of g(x)</b>. That is the whole rule; the decoder checks it.</p>
          <ul>
            <li><b>Non-systematic</b>: i(x)·g(x) is obviously a multiple of g, but the info bits get mixed up and you cannot read them off the codeword.</li>
            <li><b>Systematic</b>: multiplying by x<sup>k′</sup> shifts the info bits left and leaves k′ empty places (zeros) at the end. Then we add the remainder in those empty places.</li>
          </ul>
          ${why(`Call the remainder R. x<sup>k′</sup>i(x) = q(x)g(x) + R. Adding R gives q(x)g(x) + R + R = q(x)g(x), because R + R = 0. So v(x) divides by g exactly, and the info bits are still sitting untouched at the front.`)}`)}
        ${step(2, 'Cut the sequence into blocks of m', `
          ${calc('i = 0111011 | 1', '&nbsp;&nbsp;&nbsp;&nbsp;i₁ = 0111011, i₂ = 1000000 (fill the last block with 0s on the right)')}
          <p>The question asks for the first codeword, so only i₁ is encoded.</p>`)}
        ${step(3, 'i₁ as a polynomial, then shift by k′ = 8', `
          ${calc(`i(x) = ${X(5)} + ${X(4)} + ${X(3)} + x + 1`, `${X(8)}·i(x) = ${X(13)} + ${X(12)} + ${X(11)} + ${X(9)} + ${X(8)} &nbsp;&nbsp;(add 8 to each exponent)`)}
          <p>In bits: 0111011 followed by eight 0s.</p>`)}
        ${step(4, 'The division, one line at a time', `
          <p><b>a.</b> Divide the leading terms: x¹³ / x⁸ = <b>x⁵</b>. Write x⁵ in the quotient.</p>
          <p><b>b.</b> Multiply g(x) by x⁵: ${X(13)} + ${X(12)} + ${X(11)} + ${X(9)} + ${X(5)}.</p>
          <p><b>c.</b> Add it to the dividend (adding = subtracting here):</p>
          ${ptab([13, 12, 11, 9, 8, 5], [['', { 13: '1', 12: '1', 11: '1', 9: '1', 8: '1' }], ['+', { 13: '1', 12: '1', 11: '1', 9: '1', 5: '1' }], ['=', { 13: '~1', 12: '~1', 11: '~1', 9: '~1', 8: '1', 5: '1' }]])}
          <p>x¹³, x¹², x¹¹, x⁹ are on both lines → they cancel. x⁸ is only on the top line → it stays. x⁵ is only on the bottom line → it comes down <b>as +x⁵</b>, not −x⁵ (−1 = +1).</p>
          <p><b>d.</b> x⁸ + x⁵ still has degree 8 ≥ 8, so continue: x⁸ / x⁸ = <b>1</b>. Add g(x)·1:</p>
          ${ptab([8, 7, 6, 5, 4, 0], [['', { 8: '1', 5: '1' }], ['+', { 8: '1', 7: '1', 6: '1', 4: '1', 0: '1' }], ['=', { 8: '~1', 7: '1', 6: '1', 5: '1', 4: '1', 0: '1' }]])}
          <p><b>e.</b> Degree 7 &lt; 8: stop. <b>Remainder = x⁷ + x⁶ + x⁵ + x⁴ + 1</b>. The quotient (x⁵ + 1) is not needed for anything.</p>
          ${trap(`Do not stop when the leading term cancels; stop when the degree of what is left is below the degree of g(x).`)}`)}
        ${step(5, 'Put the codeword together', `
          ${calc(`v(x) = ${X(13)} + ${X(12)} + ${X(11)} + ${X(9)} + ${X(8)} &nbsp;+&nbsp; ${X(7)} + ${X(6)} + ${X(5)} + ${X(4)} + 1`)}
          <p>The shifted part only has powers ≥ 8 and the remainder only powers ≤ 7, so they never overlap: you just write them side by side.</p>
          ${calc('a₁₄ a₁₃ a₁₂ a₁₁ a₁₀ a₉ a₈ | a₇ a₆ a₅ a₄ a₃ a₂ a₁ a₀', '&nbsp;0 &nbsp;&nbsp;1 &nbsp;&nbsp;1 &nbsp;&nbsp;1 &nbsp;&nbsp;0 &nbsp;1 &nbsp;1 | 1 &nbsp;1 &nbsp;1 &nbsp;1 &nbsp;0 &nbsp;0 &nbsp;0 &nbsp;1', '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;information (m = 7) &nbsp;&nbsp;&nbsp;| &nbsp;&nbsp;control (k′ = 8)')}
          <p><b>v₁ = 0111011 11110001</b>. The first 7 bits are i₁ unchanged: that is what "systematic" means.</p>`)}
        ${step(6, 'Length of the encoded sequence', `
          ${calc('2 blocks · n = 2 · 15 = 30 bits')}
          <p>8 info bits do not fit in one block of 7, so there are 2 blocks, and each becomes 15 bits.</p>`)}
      `, ex: { title: 'Same exercise in the solver', fn: 'bchEnc', args: [2, '01110111'] } },

      { h: 'P2 · Decoding BCH (Peterson algorithm + Chien search)', body: `
        ${notes('Same code. r = [100 100 111 010 001] was received. Find the codeword it came from.')}
        ${step(1, 'The idea', `
          ${calc('r(x) = v(x) + e(x)')}
          <p>e(x) has a 1 on every bit the channel flipped. If we find e, then v = r + e (adding e again flips those bits back). The algorithm finds e in three stages: <b>syndromes</b> (is there an error?), <b>σ(x)</b> (the error locator polynomial), <b>Chien search</b> (which positions?).</p>`)}
        ${step(2, 'r as a polynomial', `
          ${calc('r = 1 0 0 &nbsp;1 0 0 &nbsp;1 1 1 &nbsp;0 1 0 &nbsp;0 0 1', '&nbsp;&nbsp;&nbsp;&nbsp;r₁₄ … … … … … … … … … … … r₀', `r(x) = ${X(14)} + ${X(11)} + ${X(8)} + ${X(7)} + ${X(6)} + ${X(4)} + 1`)}`)}
        ${step(3, 'Why the syndromes are S<sub>j</sub> = r(α<sup>j</sup>)', `
          <p>g(x) was built so that α, α², α³, α⁴ (2t powers in a row) are its <b>roots</b>. Every codeword is a multiple of g(x), so every codeword also has them as roots: v(α<sup>j</sup>) = 0. Then</p>
          ${calc('S<sub>j</sub> = r(α<sup>j</sup>) = v(α<sup>j</sup>) + e(α<sup>j</sup>) = 0 + e(α<sup>j</sup>)')}
          <p>The syndromes depend <b>only on the errors</b>. If they are all 0, there is no error (that the code can see).</p>
          ${why(`Only the odd syndromes S₁, S₃, …, S<sub>2t−1</sub> are computed (t of them) because for a binary code S<sub>2j</sub> = S<sub>j</sub>². Squaring works term by term here: (a + b)² = a² + 2ab + b² = a² + b², since 2ab = ab + ab = 0. So the even ones carry no new information. With t = 2: S = (S₁, S₃).`)}`)}
        ${step(4, 'S₁ = r(α)', `
          <p>Replace x by α, then write every power with the polynomial column of the GF(2⁴) table:</p>
          ${calc(`S₁ = ${A(14)} + ${A(11)} + ${A(8)} + ${A(7)} + ${A(6)} + ${A(4)} + 1`, `&nbsp;&nbsp;&nbsp;&nbsp;= (1 + α³) + (α + α² + α³) + (1 + α²) + (1 + α + α³) + (α² + α³) + (1 + α) + 1`)}
          <p>Now count how many times each of 1, α, α², α³ appears. Even → cancels, odd → stays:</p>
          ${calc('1: 5 times → 1 &nbsp;&nbsp; α: 3 times → α &nbsp;&nbsp; α²: 3 times → α² &nbsp;&nbsp; α³: 4 times → 0', `S₁ = 1 + α + α² → table row (1110) → <b>S₁ = ${A(10)}</b>`)}
          <p>The crossing-out in the notes is exactly this: pairs are removed two at a time.</p>
          <p>The notes also show a faster way: take each power's 4-bit <b>matrix</b> column from the table and XOR them all:</p>
          ${calc('1001 ⊕ 0111 ⊕ 1010 ⊕ 1101 ⊕ 0011 ⊕ 1100 ⊕ 1000 = 1110 = 1 + α + α² = α¹⁰')}
          ${trap(`In the GF(2⁴) table the matrix column is written α⁰ α¹ α² α³, so the <b>leftmost</b> bit is the 1 term: 1 = (1000), α = (0100). That is the opposite of the MSB-first habit everywhere else. (The GF(2³) table used in P3 goes the other way: α² α¹ α⁰.)`)}`)}
        ${step(5, 'S₃ = r(α³)', `
          <p>Replace x by α³: every exponent gets multiplied by 3, then reduced mod 15 (since α¹⁵ = 1, take the remainder of the division by 15):</p>
          ${calc(`3·14 = 42 = 2·15 + 12 → ${A(12)}`, `3·11 = 33 = 2·15 + 3 → ${A(3)}`, `3·8 = 24 = 15 + 9 → ${A(9)}`, `3·7 = 21 = 15 + 6 → ${A(6)}`, `3·6 = 18 = 15 + 3 → ${A(3)}`, `3·4 = 12 → ${A(12)}`, `3·0 = 0 → 1`)}
          ${calc(`S₃ = ${xo(A(12))} + ${xo(A(3))} + ${A(9)} + ${A(6)} + ${xo(A(3))} + ${xo(A(12))} + 1 = ${A(9)} + ${A(6)} + 1`, `&nbsp;&nbsp;&nbsp;&nbsp;= (α + α³) + (α² + α³) + 1 = 1 + α + α² = <b>${A(10)}</b>`)}
          <p>Identical powers cancel straight away (α¹² twice, α³ twice), before you even open the table.</p>`)}
        ${step(6, 'σ(x): the error locator', `
          <p>σ(x) = 1 + σ₁x + σ₂x² is a polynomial whose roots point at the wrong bits. Its coefficients come from the syndromes with the Appendix 2 table (the small t/σ<sub>i</sub> table in the notes). For t = 2:</p>
          ${calc(`σ₁ = S₁ = ${A(10)}`, `σ₂ = (S₃ + S₁³) / S₁`)}
          <p>Do the pieces separately:</p>
          ${calc(`S₁³ = (${A(10)})³ = ${A(30)} = ${A(15)}·${A(15)} = 1`, `S₃ + S₁³ = ${A(10)} + 1 = (1 + α + α²) + 1 = α + α² = ${A(5)}`, `σ₂ = ${A(5)} / ${A(10)} = ${A(-5)} = ${A(10)}`)}
          <p>The notes get rid of the fraction instead: multiply the top and the bottom by α⁵, because α¹⁰·α⁵ = α¹⁵ = 1:</p>
          ${calc(`(${A(10)} + 1)/${A(10)} = (${A(15)} + ${A(5)})/${A(15)} = (1 + ${A(5)})/1 = 1 + α + α² = ${A(10)}`)}
          <p>Same answer either way. The trick to remember: to divide by α<sup>a</sup>, multiply by α<sup>15−a</sup>.</p>
          ${calc(`<b>σ₁ = σ₂ = ${A(10)}</b>`)}`)}
        ${step(7, 'Chien search: which positions?', `
          <p>Try every j = 1 … 15 in</p>
          <div class="formula">σ₁α<sup>j</sup> + σ₂α<sup>2j</sup> = 1 ? &nbsp;&nbsp;If yes → r<sub>n−j</sub> is wrong.</div>
          ${why(`This is "is α<sup>j</sup> a root of σ(x)?" in disguise: 1 + σ₁α<sup>j</sup> + σ₂α<sup>2j</sup> = 0 is the same as σ₁α<sup>j</sup> + σ₂α<sup>2j</sup> = 1 (move the 1 across; no sign change). The roots of σ are the inverses of the error positions, which is why a root at α<sup>j</sup> points to position n − j.`)}
          <p>With σ₁ = σ₂ = α¹⁰ the left side is α<sup>10+j</sup> + α<sup>10+2j</sup>:</p>
          ${calc(
            `j = 1: ${A(11)} + ${A(12)} = (α + α² + α³) + (1 + α + α² + α³) = 1 ✓ → r₁₅₋₁ = <b>r₁₄ is wrong</b>`,
            `j = 2: ${A(12)} + ${A(14)} = (1 + α + α² + α³) + (1 + α³) = α + α² = ${A(5)} ✗`,
            `j = 3: ${A(13)} + ${A(16)} = ${A(13)} + α = (1 + α² + α³) + α = ${A(12)} ✗`,
            `j = 4: ${A(14)} + ${A(18)} = ${A(14)} + ${A(3)} = (1 + α³) + α³ = 1 ✓ → r₁₅₋₄ = <b>r₁₁ is wrong</b>`,
            `j = 5 … 15: never 1`)}
          ${trap(`Exponents above 14 wrap around: α¹⁶ = α¹, α¹⁸ = α³. σ(x) has degree 2, so it has at most 2 roots: once you found 2 positions you can stop.`)}`)}
        ${step(8, 'Correct', `
          ${calc('r = 1 0 0 &nbsp;1 0 0 &nbsp;1 1 1 &nbsp;0 1 0 &nbsp;0 0 1', 'e = 1 0 0 &nbsp;1 0 0 &nbsp;0 0 0 &nbsp;0 0 0 &nbsp;0 0 0 &nbsp;&nbsp;(1s on r₁₄ and r₁₁)', 'v = 0 0 0 &nbsp;0 0 0 &nbsp;1 1 1 &nbsp;0 1 0 &nbsp;0 0 1 &nbsp;&nbsp;(r ⊕ e)')}
          <p>Sanity check: v = 000000 111010001 is g(x) itself (info 0000001, times g). A multiple of g, so it really is a codeword.</p>
          ${why(`This only works if the channel made at most t = 2 errors. With 3 or more, the decoder still "corrects" something, just the wrong thing.`)}`)}
      `, ex: { title: 'Same exercise in the solver', fn: 'bchDec', args: [2, '100100111010001'] } },

      { h: 'P3 · Reed–Solomon: design and g(x)', body: `
        ${notes('RS(7,3) and the sequence 001 100 110 1. Find the codeword, the control properties and the length of the encoded sequence.')}
        ${step(1, 'What changes from BCH', `
          <p>In BCH every symbol of the codeword is a <b>bit</b>. In RS every symbol is a <b>character</b>: one element of GF(2<sup>k</sup>), written on k bits. The codeword is still [a<sub>n−1</sub> … a₀] and still a polynomial, but now the coefficients a<sub>i</sub> are field elements (0, 1, α, α², …), not just 0 and 1.</p>
          <p>Characters are numbered: 0 → 0, 1 → 1, α → 2, α² → 3, …, α<sup>j</sup> → <b>j + 1</b>.</p>`)}
        ${step(2, 'Design', `
          ${calc('RS(n, m) = RS(7, 3) → n = 7 characters, m = 3 information characters', 'k′ = n − m = 4 control characters', 'n = 2<sup>k</sup> − 1 → 2<sup>k</sup> = 8 → k = 3 → GF(2³)', 't = k′/2 = 2, &nbsp; d = 2t + 1 = 5')}
          ${why(`For a wrong character you need to find two things: <b>where</b> it is and <b>by how much</b> it is wrong (it could be off by any of the 7 non-zero values, not just flipped). Two unknowns per error → two control characters per error → k′ = 2t. In BCH the value is always "flipped", so only the position is unknown.`)}
          `)}
        ${step(3, 'GF(2³) in two lines', `
          ${calc(`p(x) = x³ + x + 1 → ${A(3)} = α + 1, and ${A(7)} = 1 (exponents mod 7)`, `${A(4)} = ${A(2)} + α, &nbsp;${A(5)} = ${A(2)} + α + 1, &nbsp;${A(6)} = ${A(2)} + 1`)}`)}
        ${step(4, 'Why g(x) is a product of brackets', `
          <div class="formula">g(x) = (x + α<sup>p</sup>)(x + α<sup>p+1</sup>) … (x + α<sup>p+2t−1</sup>), p = 0 or 1 (given)</div>
          <p>Same idea as BCH: g(x) must have 2t consecutive powers of α as roots. In GF(2³) we can write those roots directly, so g is just the product of (x − root) = (x + root).</p>
          ${calc('t = 2, p = 0 → g(x) = (x + 1)(x + α)(x + α²)(x + α³)')}`)}
        ${step(5, 'Multiply in pairs', `
          ${calc(`(x + 1)(x + α) = x² + αx + x + α = x² + (α + 1)x + α = x² + ${A(3)}x + α`, `(x + ${A(2)})(x + ${A(3)}) = x² + ${A(3)}x + ${A(2)}x + ${A(5)} = x² + (${A(3)} + ${A(2)})x + ${A(5)}`, `&nbsp;&nbsp;&nbsp;&nbsp;${A(3)} + ${A(2)} = (α + 1) + ${A(2)} = ${A(5)} → x² + ${A(5)}x + ${A(5)}`)}
          <p>Then multiply the two results, every term by every term (multiplying = adding exponents):</p>
          ${calc(`(x² + ${A(3)}x + α)(x² + ${A(5)}x + ${A(5)})`, `= x⁴ + ${A(5)}x³ + ${A(5)}x² + ${A(3)}x³ + ${A(8)}x² + ${A(8)}x + αx² + ${A(6)}x + ${A(6)}`)}
          <p>Group by power of x and add the coefficients with the table (α⁸ = α⁷·α = α):</p>
          ${calc(`x³: ${A(5)} + ${A(3)} = (α² + α + 1) + (α + 1) = ${A(2)}`, `x²: ${A(5)} + ${A(8)} + α = ${A(5)} + ${xo('α')} + ${xo('α')} = ${A(5)}`, `x¹: ${A(8)} + ${A(6)} = α + (α² + 1) = ${A(5)}`, `x⁰: ${A(6)}`, `<b>g(x) = x⁴ + ${A(2)}x³ + ${A(5)}x² + ${A(5)}x + ${A(6)}</b>`)}
          <p>Check: degree 4 = k′.</p>`)}
      `, widget: 'gf3' },

      { h: 'P3 · Reed–Solomon encoding', body: `
        ${step(1, 'Bits → characters', `
          <p>RS cannot encode bits directly, only characters. Group the bits in k = 3 (fill the last group with 0s on the right), and read each group in the <b>matrix column of the GF(2³) table</b> (header α²α¹α⁰):</p>
          ${calc('001 → 1 → character 1', `100 → ${A(2)} → character 3`, `110 → ${A(4)} (α² + α) → character 5`, `1(00) → ${A(2)} → character 3`)}
          ${calc('i = [1 3 5 3 0 0] → blocks of m = 3: i₁ = [1 3 5] = [1 α² α⁴], i₂ = [3 0 0]')}`)}
        ${step(2, 'Shift', `
          ${calc(`i(x) = x² + ${A(2)}x + ${A(4)}`, `x<sup>k′</sup>·i(x) = x⁴·i(x) = x⁶ + ${A(2)}x⁵ + ${A(4)}x⁴`)}`)}
        ${step(3, 'Divide by g(x): now the coefficients matter', `
          <p>Same long division, with one extra point: the quotient term is (leading coefficient of what is left) / (leading coefficient of g). Here g starts with x⁴ (coefficient 1), so the quotient coefficient is simply the leading coefficient of what is left.</p>
          <p><b>a.</b> x⁶ / x⁴ = <b>x²</b>. Multiply g by x²: x⁶ + α²x⁵ + α⁵x⁴ + α⁵x³ + α⁶x². Add:</p>
          ${ptab([6, 5, 4, 3, 2], [['', { 6: '1', 5: A(2), 4: A(4) }], ['+', { 6: '1', 5: A(2), 4: A(5), 3: A(5), 2: A(6) }], ['=', { 6: '~1', 5: '~' + A(2), 4: '1', 3: A(5), 2: A(6) }]])}
          ${calc(`x⁴: ${A(4)} + ${A(5)} = (α² + α) + (α² + α + 1) = 1`)}
          <p>Terms that are equal (same power <b>and</b> same coefficient) cancel. Terms with the same power but different coefficients are added with the table.</p>
          <p><b>b.</b> Leading term x⁴, coefficient 1 → quotient term <b>1</b>. Add g:</p>
          ${ptab([4, 3, 2, 1, 0], [['', { 4: '1', 3: A(5), 2: A(6) }], ['+', { 4: '1', 3: A(2), 2: A(5), 1: A(5), 0: A(6) }], ['=', { 4: '~1', 3: A(3), 2: 'α', 1: A(5), 0: A(6) }]])}
          ${calc(`x³: ${A(5)} + ${A(2)} = (α² + α + 1) + α² = α + 1 = ${A(3)}`, `x²: ${A(6)} + ${A(5)} = (α² + 1) + (α² + α + 1) = α`, `<b>remainder = ${A(3)}x³ + αx² + ${A(5)}x + ${A(6)}</b> (degree 3 &lt; 4, stop)`)}
          ${trap(`If a leading coefficient is not 1, e.g. α³x⁵, the quotient term is α³x, and you multiply <b>every</b> coefficient of g by α³ (add 3 to each exponent, mod 7) before adding.`)}`)}
        ${step(4, 'The codeword', `
          ${calc(`v(x) = x⁶ + ${A(2)}x⁵ + ${A(4)}x⁴ + ${A(3)}x³ + αx² + ${A(5)}x + ${A(6)}`, `v = [1 &nbsp;${A(2)} &nbsp;${A(4)} | ${A(3)} &nbsp;α &nbsp;${A(5)} &nbsp;${A(6)}]`, `v = [1 3 5 | 4 2 6 7] &nbsp;&nbsp;(α<sup>j</sup> → j + 1)`, 'in bits: 001 100 110 | 011 010 111 101')}`)}
        ${step(5, 'Length of the encoded sequence', `
          ${calc('2 blocks · n = 2 · 7 = 14 characters = 14 · k = 14 · 3 = 42 bits')}
          <p>The order of grouping in the notes: bits in groups of <b>k</b> → characters; characters in groups of <b>m</b> → blocks; each block → n characters.</p>`)}
      `, ex: { title: 'Same exercise in the solver', fn: 'rsEnc', args: [{ k: 3, m: 3, p: 0, seq: '0011001101' }] } },

      { h: 'Not in the notes: RS decoding', body: `
        <p>The lab 4 notes stop after RS encoding. RS decoding (lab guide L9) follows the same three stages as BCH, with two differences:</p>
        <ul>
          <li>You compute <b>all</b> 2t syndromes S₁ … S<sub>2t</sub>, not just the odd ones. S<sub>2j</sub> = S<sub>j</sub>² only holds for binary codes.</li>
          <li>After the Chien search gives the positions X<sub>1</sub>, X<sub>2</sub>, you also compute the <b>error values</b> Y<sub>1</sub>, Y<sub>2</sub> (how wrong each character is) and add them: v<sub>i</sub> = r<sub>i</sub> + Y.</li>
        </ul>
        <p>The formulas are in the Quick revision tab, and the RS decode tab of GALOIS.EXE shows the solved exercise from the lab guide step by step.</p>` },
    ],
  };
  /* =====================================================================
     LAB 1 · Information representation codes
     ===================================================================== */
  D.deep[1] = {
    intro: `The lab 1 notes solve seven short exercises, one per code. Most of it is table lookup, so this walkthrough concentrates on the parts where you have to think: the Baudot shifts, the Gray XOR chain and the PCM formulas.`,
    sections: [
      { h: 'Exercise 1 · Morse: SOS', body: `
        ${calc('S = · · · &nbsp;&nbsp; O = – – – &nbsp;&nbsp; S = · · ·', '· · · &nbsp;(space)&nbsp; – – – &nbsp;(space)&nbsp; · · ·')}
        ${why(`Morse codewords have different lengths (non-uniform), so the receiver cannot count symbols to know where a letter ends. The space between letters is part of the code; without it, "· · ·" could also be E E E or I E.`)}` },

      { h: 'Exercise 2 · Baudot: SOS 123', body: `
        ${step(1, 'Why Baudot needs shift codes', `
          <p>Baudot uses 5 bits, so only 2⁵ = 32 codes exist, but it has to send 26 letters, 10 digits and signs. The fix: every code has <b>two meanings</b>, one in the letters subset and one in the figures subset (the two middle columns of the table). Two special codes tell the receiver which subset to use from now on:</p>
          ${calc('11111 = letter shift (LS) → lower subset, letters', '11011 = number shift (NS) → upper subset, digits and signs')}`)}
        ${step(2, 'Walk through the message', `
          ${calc('LS &nbsp;&nbsp;&nbsp;S &nbsp;&nbsp;&nbsp;&nbsp;O &nbsp;&nbsp;&nbsp;&nbsp;S &nbsp;&nbsp;&nbsp;&nbsp;NS &nbsp;&nbsp;&nbsp;SP &nbsp;&nbsp;&nbsp;1 &nbsp;&nbsp;&nbsp;&nbsp;2 &nbsp;&nbsp;&nbsp;&nbsp;3', '11111 10100 00011 10100 11011 00100 11101 11001 10000')}
          <ul>
            <li><b>Start with a shift.</b> The receiver does not know which subset it is in yet, so the first code is always LS or NS.</li>
            <li>S, O, S are all letters: no shift between them. A shift is sent only when the subset <b>changes</b>.</li>
            <li>Before "123" we need the figures: NS. In the notes the space counts as part of the upper subset, so NS goes <b>before</b> the space, not after it.</li>
          </ul>`)}
        ${trap(`10100 means S only because LS was sent before it. After NS, the same 10100 would be read as a figure. That is why a missing shift garbles everything after it.`)}
      `, widget: 'baudot', ex: { title: 'All the codes for "SOS 123" in the solver', fn: 'codes', args: ['SOS 123'] } },

      { h: 'Exercises 3–5 · ASCII, BCD, EBCDIC', body: `
        ${step(1, 'ASCII (7 bits): column + row', `
          <p>Read the column header (b₇b₆b₅) and the row header (b₄b₃b₂b₁) and write them side by side.</p>
          ${calc('A: column 100, row 0001 → 1000001', 'S: column 101, row 0011 → 1010011', 'C → 1000011, I → 1001001')}`)}
        ${step(2, 'BCD (6 bits): zone + number', `
          <p>2 zone bits say which group the character is in, 4 numeric bits say where inside the group:</p>
          ${calc('B → 11 0010, &nbsp;C → 11 0011, &nbsp;D → 11 0100')}
          <p>A–I share zone 11 and count up 0001…1001, which makes B, C, D easy to write without the table once you know A = 11 0001.</p>`)}
        ${step(3, 'EBCDIC (8 bits): two hex digits', `
          ${calc('B = C2 (hex) → 1100 0010, &nbsp;C = C3 → 1100 0011, &nbsp;D = C4 → 1100 0100')}
          <p>The table is read b₀b₁b₂b₃ (column) then b₄b₅b₆b₇ (row). Here b₀ is the MSB, the opposite of the ASCII labelling. The value is the same, only the names of the bits change.</p>`)}
      `, widget: 'bcd' },

      { h: 'Exercise 6 · Gray code', body: `
        ${step(1, 'What Gray code is for', `
          <p>In normal binary, 0111 → 1000 changes four bits at once. If a sensor reads in the middle of that change, it can see any mix of the two. In Gray code two consecutive values always differ in <b>one bit only</b>, so a reading taken mid-change is wrong by at most one step.</p>`)}
        ${step(2, 'Binary → Gray: 11010011', `
          <p>Copy the MSB, then XOR each pair of neighbouring <b>binary</b> bits:</p>
          ${calc('g₇ = b₇ = 1', 'g₆ = b₇ ⊕ b₆ = 1 ⊕ 1 = 0', 'g₅ = b₆ ⊕ b₅ = 1 ⊕ 0 = 1', 'g₄ = b₅ ⊕ b₄ = 0 ⊕ 1 = 1', 'g₃ = b₄ ⊕ b₃ = 1 ⊕ 0 = 1', 'g₂ = b₃ ⊕ b₂ = 0 ⊕ 0 = 0', 'g₁ = b₂ ⊕ b₁ = 0 ⊕ 1 = 1', 'g₀ = b₁ ⊕ b₀ = 1 ⊕ 1 = 0', '→ Gray = 10111010')}
          ${why(`A Gray bit is 1 exactly where the binary number "changes" between two neighbouring bits. XOR is the operation that says "are these two different?".`)}`)}
        ${step(3, 'Gray → binary: 100110', `
          <p>Copy the MSB, then XOR each Gray bit with the <b>binary bit you just found</b> (the orange arrow in the notes):</p>
          ${calc('b₅ = g₅ = 1', 'b₄ = g₄ ⊕ b₅ = 0 ⊕ 1 = 1', 'b₃ = g₃ ⊕ b₄ = 0 ⊕ 1 = 1', 'b₂ = g₂ ⊕ b₃ = 1 ⊕ 1 = 0', 'b₁ = g₁ ⊕ b₂ = 1 ⊕ 0 = 1', 'b₀ = g₀ ⊕ b₁ = 0 ⊕ 1 = 1', '→ binary = 111011')}
          ${trap(`Going back, XOR-ing two neighbouring Gray bits (the forward rule) gives a wrong answer. The chain must use the result of the previous line.`)}`)}
      `, ex: { title: '11010011 → Gray in the solver', fn: 'gray', args: ['11010011', 'to'] } },

      { h: 'Exercise 7 · PCM: [−10 V, 10 V], f = 10 kHz, 84 levels', body: `
        ${step(1, 'n: bits per sample', `
          ${calc('q = 2ⁿ ≥ 84 → 2⁶ = 64 is too few, 2⁷ = 128 ≥ 84 → n = 7, q = 128')}
          ${why(`Each sample is written as a binary number on n bits, and n bits can name only 2ⁿ different levels. We use all 128 levels, not just 84, because we pay for 7 bits anyway.`)}`)}
        ${step(2, 'Minimum sampling frequency', `
          ${calc('f<sub>s</sub> ≥ 2f → f<sub>s min</sub> = 2 · 10 kHz = 20 kHz')}
          ${why(`Nyquist: to rebuild a signal whose highest frequency is f you need at least two samples per period of f.`)}`)}
        ${step(3, 'Quantization step Δ', `
          ${calc('bipolar signal [−X, X], X = 10 V → the full range is 2X = 20 V', 'Δ = 2X / q = 20 / 128 = 0.15625 V')}
          ${why(`For a unipolar signal [0, X] the step would be X/q instead.`)}`)}
        ${step(4, 'Bit rate and bandwidth', `
          ${calc('Ḋ<sub>PCM</sub> = f<sub>s</sub> · n = 20 kHz · 7 = 140 kbit/s', 'Ḋ<sub>PCM</sub> = Ṁ · ld m, binary (m = 2) → ld 2 = 1 → Ḋ<sub>PCM</sub> = Ṁ', 'Ṁ = 2B → B = 140 / 2 = 70 kHz')}
          <p>Ṁ is the <b>modulation rate</b> (symbols per second) and ld m the bits each symbol carries. With binary symbols each one carries exactly one bit, so the two rates are equal.</p>
          ${why(`A channel of bandwidth B can carry at most 2B distinct symbols per second (Nyquist again, seen from the channel side). So the bandwidth needed is half the symbol rate.`)}`)}
      `, ex: { title: 'Same exercise in the solver', fn: 'pcm', args: [{ lo: -10, hi: 10, f: 10, levels: 84 }] } },
    ],
  };

  /* =====================================================================
     LAB 2 · Compression codes
     ===================================================================== */
  D.deep[2] = {
    intro: `The lab 2 notes do one long exercise, MISSISSIPPI, parts a) to e), and then the same steps on BANANA and ABRACADABRA. This walkthrough follows MISSISSIPPI part by part and explains the tables, which are the part that is easy to copy without understanding.`,
    sections: [
      { h: 'The source matrix', body: `
        ${calc('MISSISSIPPI: N = 11 characters', 'M: 1 time, I: 4 times, S: 4 times, P: 2 times', 'S: ( M &nbsp;&nbsp; I &nbsp;&nbsp; S &nbsp;&nbsp; P ; 1/11 &nbsp;4/11 &nbsp;4/11 &nbsp;2/11 ) → M = 4 messages')}
        <p>p<sub>i</sub> = (how many times s<sub>i</sub> appears) / N. The probabilities must add up to 1, which is a quick check that you counted everything.</p>
        ${trap(`Two different things are called M: the letter M of the word, and M = 4, the number of distinct symbols. Do not mix them up in the formulas.`)}` },

      { h: 'a) Shannon–Fano', body: `
        ${step(1, 'Sort, then split where the two halves are closest', `
          ${calc('I 4/11, &nbsp;S 4/11, &nbsp;P 2/11, &nbsp;M 1/11')}
          <p>Try every place to cut the list and compare the two totals:</p>
          ${calc('{I} | {S, P, M}: 4/11 vs 7/11 → difference 3/11 ✓ (smallest)', '{I, S} | {P, M}: 8/11 vs 3/11 → difference 5/11')}
          <p>Upper group gets 0, lower group gets 1. Then repeat inside each group that still has more than one symbol:</p>
          ${calc('{S} | {P, M}: 4/11 vs 3/11 → S gets 0, {P, M} gets 1', '{P} | {M} → P gets 0, M gets 1')}`)}
        ${step(2, 'Read the codewords left to right', `
          ${calc('I = 0, &nbsp;S = 10, &nbsp;P = 110, &nbsp;M = 111')}
          <p>Each codeword is the list of 0/1 a symbol collected in the partition columns, from the first split to the last.</p>
          ${why(`Splitting into two halves of nearly equal probability makes each bit about as likely to be 0 as 1, so each bit carries close to one full bit of information. That is what makes the code short on average.`)}`)}
        ${step(3, 'Encode', `
          ${calc('M &nbsp;&nbsp;I S &nbsp;S &nbsp;I S &nbsp;S &nbsp;I P &nbsp;&nbsp;P &nbsp;&nbsp;I', '111 0 10 10 0 10 10 0 110 110 0 → 21 bits')}`)}
      ` },

      { h: 'a) Huffman', body: `
        ${step(1, 'Build the reduced columns R₁, R₂ (left to right)', `
          <p>Start from the sorted list. Each new column: <b>add the two smallest</b> (the last two) into one entry and re-sort. Stop when 2 entries are left.</p>
          <div class="tscroll"><table class="grid small"><thead><tr><th>S</th><th>P</th><th>R₁</th><th>R₂</th></tr></thead><tbody>
            <tr><td>I</td><td>4/11</td><td>4/11 (I)</td><td><b>7/11</b> (S+P+M)</td></tr>
            <tr><td>S</td><td>4/11</td><td>4/11 (S)</td><td>4/11 (I)</td></tr>
            <tr><td>P</td><td>2/11</td><td><b>3/11</b> (P+M)</td><td></td></tr>
            <tr><td>M</td><td>1/11</td><td></td><td></td></tr>
          </tbody></table></div>
          <p>R₁: P + M = 3/11, goes below the two 4/11. R₂: the last two are S (4/11) and P+M (3/11) → 7/11, which moves to the top.</p>`)}
        ${step(2, 'Hand out the bits (right to left)', `
          <p>In the last column the upper entry gets 0 and the lower gets 1. Then walk back: when an entry was made by merging two, the two parts inherit its code and add 0 (upper) and 1 (lower).</p>
          ${calc('R₂: 7/11 → 0, &nbsp;I → 1', 'R₁: 7/11 came from S and P+M → S = 0<b>0</b>, P+M = 0<b>1</b>', 'S: P+M came from P and M → P = 01<b>0</b>, M = 01<b>1</b>', 'I = 1, &nbsp;S = 00, &nbsp;P = 010, &nbsp;M = 011')}
          <p>These are the purple arrows in the notes.</p>
          ${why(`The two least likely symbols end up with the longest codewords, and they differ only in the last bit. Huffman proved this greedy merge gives the smallest possible average length for a symbol-by-symbol prefix code.`)}`)}
        ${step(3, 'Encode and count zeros/ones', `
          ${calc('011 1 00 00 1 00 00 1 010 010 1 → 21 bits')}
          <p>The l<sub>i0</sub> and l<sub>i1</sub> columns count the 0s and 1s in each codeword (I: 0 and 1, S: 2 and 0, P: 2 and 1, M: 1 and 2). You need them in part c).</p>`)}
        ${trap(`Shannon–Fano and Huffman gave different codewords but the same 21 bits. With ties, different (equally good) codes are possible; the lengths and the efficiency come out the same.`)}
      `, ex: { title: 'The whole MISSISSIPPI exercise in the solver', fn: 'squeeze', args: ['MISSISSIPPI'] } },

      { h: 'b) Efficiency and compression ratio', body: `
        ${step(1, 'Average length l̄', `
          ${calc('l̄ = Σ l<sub>i</sub>p<sub>i</sub> = 1·4/11 + 2·4/11 + 3·2/11 + 3·1/11 = 21/11 ≈ 1.9 bits/symbol')}
          <p>Same thing as total bits / N = 21/11: the average codeword length per letter.</p>`)}
        ${step(2, 'Minimum possible length = entropy', `
          ${calc('l̄<sub>min</sub> = H(S) / ld m, binary → ld 2 = 1 → l̄<sub>min</sub> = H(S)', 'H(S) = −[4/11 ld(4/11) + 4/11 ld(4/11) + 2/11 ld(2/11) + 1/11 ld(1/11)] ≈ 1.82 bits/symbol')}
          ${why(`Entropy is the average information per symbol. No lossless code can use fewer bits per symbol than that, so H(S) is the target. "ld" is log base 2: ld x = ln x / ln 2 on a calculator.`)}`)}
        ${step(3, 'Efficiency and compression ratio', `
          ${calc('η<sub>c</sub> = l̄<sub>min</sub> / l̄ = 1.82 / 1.9 ≈ 0.96 = 96%', 'uniform code: 2<sup>l<sub>u</sub></sup> ≥ M = 4 → l<sub>u</sub> = 2 bits', 'R<sub>c</sub> = l<sub>u</sub> / l̄ = 2 / 1.9 ≈ 1.05 &gt; 1 → it compressed')}
          <p>l<sub>u</sub> is what a plain fixed-length code would need for 4 symbols. Uniform: 2 · 11 = 22 bits; Huffman: 21 bits.</p>`)}
      ` },

      { h: 'c) Adaptation to the channel', body: `
        <p>After encoding, the channel no longer sees M, I, S, P; it sees a stream of 0s and 1s. That stream is a new source X with two symbols:</p>
        ${calc('N₀ = Σ p<sub>i</sub>l<sub>i0</sub> = 0·4/11 + 2·4/11 + 2·2/11 + 1·1/11 = 13/11', 'N₁ = Σ p<sub>i</sub>l<sub>i1</sub> = 1·4/11 + 0·4/11 + 1·2/11 + 2·1/11 = 8/11', 'p(0) = N₀/(N₀ + N₁) = 13/21, &nbsp;p(1) = 8/21')}
        <p>N₀ and N₁ are the average number of 0s and 1s per codeword. The 11s cancel, so p(0) = 13/21 is just "13 of the 21 encoded bits are 0", which you can count directly in the encoded sequence.</p>
        ${why(`A binary channel carries the most information when 0 and 1 are equally likely (H(X) = 1 bit). The closer p(0) and p(1) are to ½, the better the code is "adapted" to the channel.`)}` },

      { h: 'd) The lossless compression relation', body: `
        ${calc('H(S) = l̄ · H(X)', 'H(X) = −[13/21 ld(13/21) + 8/21 ld(8/21)] ≈ 0.96 bits', 'l̄ · H(X) = 1.9 · 0.96 ≈ 1.82 ≈ H(S) ✓')}
        <p>Read it as: (bits per letter) × (information per bit) = (information per letter). If both sides match, no information was lost by the encoding.</p>
        ${why(`Small differences in the last digit are just rounding.`)}` },

      { h: 'e) Amount of information', body: `
        ${calc('i(S) = −ld p(S) = −ld(4/11) ≈ 1.46 bits', 'I = N · H(S) = 11 · 1.82 ≈ 20 bits')}
        ${why(`The rarer a symbol, the more it tells you when it shows up: M (1/11) carries ld 11 ≈ 3.46 bits. The whole word holds about 20 bits of information, and Huffman spent 21 bits on it: that 1-bit gap is the roughly 4% the code wastes.`)}` },

      { h: 'The other words in the notes', body: `
        ${step(1, 'BANANA', `
          ${calc('A 3/6, N 2/6, B 1/6 → A = 0, N = 10, B = 11 (both methods) → 9 bits', 'l̄ = 9/6 = 1.5, H(S) ≈ 1.46, η ≈ 97%')}`)}
        ${step(2, 'ABRACADABRA (Huffman)', `
          ${calc('A 5/11, B 2/11, R 2/11, C 1/11, D 1/11', 'R₁: C + D = 2/11 → goes <b>below</b> the other two 2/11', 'R₂: R + (C+D) = 4/11 &nbsp;&nbsp; R₃: 4/11 + B = 6/11 → 6/11, 5/11', 'A = 1, B = 01, R = 000, C = 0010, D = 0011')}
          <p>When a merged entry ties with existing ones, the notes put it below them. Putting it above also gives a valid code with the same total length, but the codewords change, so follow the notes' rule to match the expected answer.</p>`)}
        ${step(3, 'Extra practice: ENGINEERING (not in the notes)', `
          ${calc('E = 00, N = 01, G = 11, I = 100, R = 101 → 25 bits', 'l̄ = 25/11, &nbsp;5 symbols → 2<sup>l<sub>u</sub></sup> ≥ 5 → l<sub>u</sub> = 3')}`)}
      ` },
    ],
  };

  /* =====================================================================
     LAB 3 · Hamming codes
     ===================================================================== */
  D.deep[3] = {
    intro: `The lab 3 notes do P1 (perfect code: design, encoding, distance, decoding two received words) and P2 (extended and shortened codes), then a short homework with the same steps. The key idea that makes everything else make sense: <b>the columns of H are the positions written in binary</b>, so the syndrome literally spells out the position of the error.`,
    sections: [
      { h: 'P1 · Designing the code', body: `
        ${notes('1011010 is encoded with a Hamming perfect code with m = 4. Find the first codeword, the distance, the control properties, the length; decode r₁ = [0100011] and r₂ = [0101011].')}
        ${step(1, 'What each letter means', `
          ${calc('m = information bits per block (given: 4)', 'k = control bits, n = m + k = codeword length', 't = errors it can correct (Hamming: t = 1)', '2<sup>m</sup> ≥ M: enough codewords for all M source messages')}`)}
        ${step(2, 'Why n = 2ᵏ − 1 ("perfect")', `
          <p>The receiver computes a k-bit syndrome. k bits give 2<sup>k</sup> values; one of them (all zeros) means "no error", leaving 2<sup>k</sup> − 1 values to name the error. With t = 1 there are n possible single errors (one per position), and a <b>perfect</b> code uses every non-zero syndrome for exactly one of them:</p>
          ${calc('Σ<sub>i=1</sub><sup>t</sup> C<sub>n</sub><sup>i</sup> = 2<sup>k</sup> − 1, t = 1 → C<sub>n</sub><sup>1</sup> = n = 2<sup>k</sup> − 1')}`)}
        ${step(3, 'Solve for k', `
          ${calc('n = 2<sup>k</sup> − 1 and n = m + k → 2<sup>k</sup> = m + k + 1', 'm = 4 → 2<sup>k</sup> = 5 + k → try k = 3: 8 = 8 ✓ → n = 7 → H(7,4)')}
          <p>There is no algebra trick here: try k = 1, 2, 3 … until both sides match.</p>`)}
      ` },

      { h: 'P1 · Encoding with H · vᵀ = 0', body: `
        ${step(1, 'Build H: column j = j in binary', `
          ${calc('&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1 2 3 4 5 6 7', 'H = [0 0 0 1 1 1 1] &nbsp;← 4s bit', '&nbsp;&nbsp;&nbsp;&nbsp;[0 1 1 0 0 1 1] &nbsp;← 2s bit', '&nbsp;&nbsp;&nbsp;&nbsp;[1 0 1 0 1 0 1] &nbsp;← 1s bit')}
          <p>Column 5 is 101 = 5, column 6 is 110 = 6, and so on, MSB on top. That is all you need to remember to rebuild H.</p>`)}
        ${step(2, 'Why the control bits sit on 1, 2, 4', `
          ${calc('v = [c₁ c₂ a₃ c₄ a₅ a₆ a₇]')}
          <p>Columns 1, 2, 4 (powers of 2) are the only ones with a single 1. So each row of H contains <b>exactly one</b> control bit, and each equation can be solved for it directly. The information bits fill the other places, in order.</p>`)}
        ${step(3, 'From H · vᵀ = 0 to the encoding relations', `
          <p>Multiply each row of H with v: you keep the bits where the row has a 1, and add them mod 2:</p>
          ${calc('row 1 (1s at 4, 5, 6, 7): c₄ + a₅ + a₆ + a₇ = 0 → c₄ = a₅ + a₆ + a₇', 'row 2 (1s at 2, 3, 6, 7): c₂ + a₃ + a₆ + a₇ = 0 → c₂ = a₃ + a₆ + a₇', 'row 3 (1s at 1, 3, 5, 7): c₁ + a₃ + a₅ + a₇ = 0 → c₁ = a₃ + a₅ + a₇')}
          ${why(`Moving a term to the other side does not change its sign, because −1 = +1 when adding mod 2 (1 + 1 = 0). So "c₄ + (stuff) = 0" becomes "c₄ = stuff" directly. Every control bit is the parity (XOR) of the bits it checks.`)}`)}
        ${step(4, 'Encode the first block', `
          ${calc('1011 | 010 → i₁ = 1011, i₂ = 0100 (pad with 0)', 'a₃ a₅ a₆ a₇ = 1 0 1 1', 'c₄ = a₅ + a₆ + a₇ = 0 + 1 + 1 = 0', 'c₂ = a₃ + a₆ + a₇ = 1 + 1 + 1 = 1', 'c₁ = a₃ + a₅ + a₇ = 1 + 0 + 1 = 0', 'v₁ = [c₁ c₂ a₃ c₄ a₅ a₆ a₇] = [0 1 1 0 0 1 1]')}
          ${trap(`The info bits go into a₃ a₅ a₆ a₇, not into the first four places. A quick check: v₁ must satisfy all three equations again.`)}
          ${calc('Length: 2 blocks · n = 2 · 7 = 14 bits')}`)}
      ` },

      { h: 'P1 · Distance and control properties', body: `
        ${calc('w(v) = number of 1s in v', 'd = w<sub>min</sub> over all non-zero codewords (2⁴ = 16 codewords)', 'd = 3 → d ≥ 2t + 1 → 3 ≥ 2t + 1 → t = 1')}
        ${why(`d is really the smallest number of bit flips that turns one codeword into another. For a code like this one, the sum (XOR) of two codewords is again a codeword, and the number of bits where they differ is the weight of that sum. So the smallest distance equals the smallest non-zero weight, and you only need to check weights. With d = 3, one flip leaves r closer to the right codeword (distance 1) than to any other (distance ≥ 2), so it can be corrected.`)}` },

      { h: 'P1 · Decoding r₁ and r₂', body: `
        ${step(1, 'Why S = H · rᵀ points at the error', `
          ${calc('r = v ⊕ e → S = H·rᵀ = H·vᵀ + H·eᵀ = 0 + H·eᵀ')}
          <p>If e has a single 1 at position j, H·eᵀ just picks column j of H. And column j is j in binary. So <b>read S top to bottom as a binary number: that is the wrong position</b>. S = 0 means no error (or one the code cannot see).</p>`)}
        ${step(2, 'r₁ = [0100011]', `
          <p>H·rᵀ = sum of the columns where r has a 1 (positions 2, 6, 7):</p>
          ${calc('010 + 110 + 111 = 011 → S = 3 → bit 3 is wrong', 'r₁ = 0 1 <u>0</u> 0 0 1 1', 'e &nbsp;= 0 0 1 0 0 0 0', 'v &nbsp;= 0 1 1 0 0 1 1 ✓ (= v₁)')}`)}
        ${step(3, 'r₂ = [0101011]: two errors', `
          ${calc('positions 2, 4, 6, 7: 010 + 100 + 110 + 111 = 111 → S = 7', 'flip bit 7 → 0101010, which differs from v₁ in 3 places')}
          ${why(`With two errors at i and j, S = column i + column j, and that sum is always some third column. The decoder has no way to know, so it confidently flips a third bit. A perfect code cannot tell 1 error from 2: that is the motivation for the extended code.`)}`)}
      `, ex: { title: 'Encode 1011010 and decode r₁ in the solver', fn: 'hamming', args: [{ kind: 'perfect', n: 7, seq: '1011010', r: '0100011' }] } },

      { h: 'P2 · Extended Hamming code', body: `
        ${step(1, 'Goal: d from 3 to 4', `
          ${calc('d ≥ e + t + 1 (correct t, detect e &gt; t) → 4 ≥ 2 + 1 + 1 → t = 1, e = 2')}
          <p>Still corrects 1 error, but now also <b>detects</b> 2 instead of miscorrecting them.</p>`)}
        ${step(2, 'Add one overall parity bit c₀', `
          ${calc('n* = n + 1 = 8, k* = k + 1 = 4, m* = m = 4', 'v* = [c₀ c₁ c₂ a₃ c₄ a₅ a₆ a₇]', 'H* = [0 &nbsp;H ; 1 1 … 1] (a column of 0s in front, a row of 1s underneath)')}
          <p>The new row says c₀ + c₁ + … + a₇ = 0, so c₀ makes the total number of 1s even. The other three rows are the old H, so c₁, c₂, c₄ do not change.</p>
          ${calc('v₁ = 0110011 → c₀ = 0 + 1 + 1 + 0 + 0 + 1 + 1 = 0 → v₁* = [0 0110011]', 'Length: 2 blocks · 8 = 16 bits')}`)}
        ${step(3, 'Decoding r* = [00010111]', `
          ${calc('positions with a 1 (counting c₀ as 0): 3, 5, 6, 7', 'top 3 rows: 011 + 101 + 110 + 111 = 111', 'last row: four 1s → even → 0', 'S = [1 1 1 0]')}
          <ul>
            <li>S = 0 → no error.</li>
            <li>Last bit 1 → odd number of errors → assume 1 → the top bits give its position (correct it).</li>
            <li>Last bit 0 but S ≠ 0 → even number of errors → <b>2 errors detected</b> → ask for retransmission.</li>
          </ul>
          <p>Here: last bit 0, rest 111 → 2 errors detected. In the notes' words, S ∉ H*: no column of H* ends in 0 except the first.</p>
          ${why(`One flipped bit changes the overall parity, two flipped bits restore it. The extra row is a parity check over everything, so it counts errors mod 2.`)}`)}
      `, ex: { title: 'Extended code with r* in the solver', fn: 'hamming', args: [{ kind: 'extended', n: 7, seq: '1011010', r: '00010111' }] } },

      { h: 'P2 · Shortened Hamming code', body: `
        ${step(1, 'Drop the even-weight columns', `
          ${calc('columns 3 (011), 5 (101), 6 (110) have two 1s → removed', 'columns 1, 2, 4, 7 stay → v<sub>s</sub> = [c₁ c₂ c₄ a₇]', 'n<sub>s</sub> = 4, k = 3 → m<sub>s</sub> = 1 → H<sub>s</sub>(4,1)')}
          ${why(`The remaining columns all have an odd number of 1s. The sum of two odd-weight columns has even weight, so it can never equal a column: two errors can no longer be mistaken for one. That also gives d = 4, the same goal as the extended code, reached by removing instead of adding.`)}`)}
        ${step(2, 'Encode', `
          ${calc('H<sub>s</sub>·v<sub>s</sub>ᵀ = 0 → c₄ = a₇, c₂ = a₇, c₁ = a₇', 'each block is 1 bit: 1 → [1111], 0 → [0000]')}
          ${calc('1011010 has 7 bits → 7 blocks · 4 = 28 bits')}`)}
        ${step(3, 'Decode r<sub>s</sub> = [0111]', `
          ${calc('S = column 2 + column 3 + column 4 of H<sub>s</sub> = 010 + 100 + 111 = 001 = h₁', '→ error on the 1st position → v<sub>s</sub> = [1111]')}`)}
        <p>From H(15,11) the same recipe gives H<sub>s</sub>(8,4).</p>
      `, ex: { title: 'Shortened code with r<sub>s</sub> in the solver', fn: 'hamming', args: [{ kind: 'shortened', n: 7, seq: '1011010', r: '0111' }] } },

      { h: 'Homework: the same steps on new numbers', body: `
        <p>The homework at the end of the notes encodes i = [1100] (c₄ = 1, c₂ = 1, c₁ = 0 → v = [0111100]), decodes r = [0111000] (S = 101 = 5 → flip bit 5) and extends the codeword (c₀ = 0 → v* = [00111100]). Nothing new: if each line of P1 and P2 above makes sense, the homework does too.</p>` },
    ],
  };

  /* =====================================================================
     LAB 5 · Cyclic codes
     ===================================================================== */
  D.deep[5] = {
    intro: `The lab 5 notes encode one block, i = [1011] with C(7,4) and g(x) = x³ + x + 1, four different ways (P1), then decode r = [1101101] two ways (P2). All four encoders must give the same codeword, 1011000, which makes this lab good for checking yourself. If you have done lab 4, the algebraic method is the same as BCH encoding.`,
    sections: [
      { h: 'Sizing C(7,4)', body: `
        ${calc('n = m + k, &nbsp;t = 1 → n = 2<sup>k</sup> − 1 → C(7,4), C(15,11), C(31,26) …', 'C(7,4): n = 7, m = 4 → k = 3', 'g(x) = primitive polynomial of degree k = 3 → x³ + x + 1 → g₃ = 1, g₂ = 0, g₁ = 1, g₀ = 1')}
        ${trap(`Here k is the number of <b>control bits</b>. In lab 4, k′ was the control bits and k the field size. Same letter, different meaning; the notes flag this in red.`)}
        ${why(`"Cyclic" means that rotating any codeword gives another codeword. That works exactly when g(x) divides xⁿ + 1, and it is what lets a simple shift register do all the work.`)}
      `, widget: 'primTable' },

      { h: '1° Encoder with an LFSR', body: `
        ${step(1, 'What the circuit does', `
          <p>The shift register performs the division by g(x) one bit per clock. While the info bits go through (K = 1) they are copied to the output and pushed into the register; after m clocks the register holds the remainder, i.e. the control bits. Then (K = 2) the register is emptied to the output.</p>
          <p>The cells are connected to the XOR gate S₁ only where g has a 1. For x³ + x + 1, g₁ = g₀ = 1, so C₁ and C₀ feed back.</p>`)}
        ${step(2, 'The update rules (K = 1)', `
          ${calc('C₂<sup>t+1</sup> = C₁<sup>t</sup> + C₀<sup>t</sup> + i<sup>t+1</sup>', 'C₁<sup>t+1</sup> = C₂<sup>t</sup>, &nbsp;C₀<sup>t+1</sup> = C₁<sup>t</sup> &nbsp;(everything else just moves one cell right)', 'v = i')}`)}
        ${step(3, 'Clock by clock', `
          <div class="tscroll"><table class="grid small"><thead><tr><th>T<sub>ck</sub></th><th>K</th><th>i</th><th>C₂</th><th>C₁</th><th>C₀</th><th>v</th><th>how C₂ was found</th></tr></thead><tbody>
            <tr><td>0</td><td></td><td></td><td>0</td><td>0</td><td>0</td><td></td><td>start empty</td></tr>
            <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td><td>1</td><td>0 + 0 + 1</td></tr>
            <tr><td>2</td><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td>0 + 0 + 0</td></tr>
            <tr><td>3</td><td>1</td><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>1 + 0 + 1</td></tr>
            <tr><td>4</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0 + 1 + 1</td></tr>
            <tr><td>5</td><td>2</td><td>–</td><td>0</td><td>0</td><td>0</td><td>0</td><td>v = C₁ + C₀, 0 shifted in</td></tr>
            <tr><td>6</td><td>2</td><td>–</td><td>0</td><td>0</td><td>0</td><td>0</td><td></td></tr>
            <tr><td>7</td><td>2</td><td>–</td><td>0</td><td>0</td><td>0</td><td>0</td><td></td></tr>
          </tbody></table></div>
          ${calc('v = [1011 | 000]')}
          <p>In each row, use the C values of the <b>row above</b> (time t) to get the new row (t + 1). The diagonal arrows in the notes are the "move one cell right".</p>
          ${trap(`During K = 2 a 0 is shifted into C₂, not the feedback. That is what leaves the register empty, ready for the next block.`)}`)}
      ` },

      { h: '2° Encoding with H · vᵀ = 0', body: `
        ${step(1, 'h(x) = (xⁿ + 1) / g(x)', `
          ${calc('(x⁷ + 1) / (x³ + x + 1) = x⁴ + x² + x + 1, remainder 0', 'h(x) → [h₄ h₃ h₂ h₁ h₀] = [1 0 1 1 1]')}
          <p>Same long division as in lab 4: the lower line is added, not subtracted, so nothing changes sign and equal terms cancel. The remainder must come out 0, because g(x) divides xⁿ + 1 for every cyclic code. If it does not, check your division.</p>`)}
        ${step(2, 'Build H (k × n = 3 × 7)', `
          ${calc('row 1: (k − 1 = 2 zeros) then h₄ … h₀ → [0 0 1 0 1 1 1]', 'row 2: shifted one place left → [0 1 0 1 1 1 0]', 'row 3: shifted again → [1 0 1 1 1 0 0]', 'columns stand for a₀ a₁ a₂ a₃ a₄ a₅ a₆')}
          ${why(`Every codeword is v(x) = q(x)g(x), so v(x)h(x) = q(x)(xⁿ + 1). Some coefficients of that product must therefore be 0, and each row of H writes one of those coefficients as a sum of the a<sub>i</sub>. That is all H · vᵀ = 0 says.`)}`)}
        ${step(3, 'Equations, then solve for the control bits', `
          ${calc('row 1: a₂ + a₄ + a₅ + a₆ = 0 → a₂ = a₄ + a₅ + a₆', 'row 2: a₁ + a₃ + a₄ + a₅ = 0 → a₁ = a₃ + a₄ + a₅', `row 3: a₀ + a₂ + a₃ + a₄ = 0 → a₀ = a₂ + a₃ + a₄ = (a₄ + a₅ + a₆) + a₃ + a₄ = a₃ + a₅ + a₆`)}
          <p>Row 3 contains a₂, which is itself a control bit, so substitute its formula from row 1: a₄ then appears twice and cancels. Now every control bit depends only on info bits.</p>
          ${calc('v = [a₆ a₅ a₄ a₃ | a₂ a₁ a₀], i = 1011 → a₆ = 1, a₅ = 0, a₄ = 1, a₃ = 1', 'a₂ = 1 + 0 + 1 = 0, &nbsp;a₁ = 1 + 1 + 0 = 0, &nbsp;a₀ = 1 + 0 + 1 = 0', 'v = [1011 000] ✓')}`)}
      ` },

      { h: '3° Matrix method', body: `
        ${step(1, 'The pieces', `
          ${calc('S<sub>i</sub> = T · S<sub>i−1</sub> + a<sub>i</sub> · U, &nbsp;S₀ = [0 0 0]ᵀ', 'U = [0 0 1]ᵀ', 'T = [0 1 0 ; 0 0 1 ; g₀ g₁ g₂] = [0 1 0 ; 0 0 1 ; 1 1 0]')}
          <p>S<sub>i</sub> is the register state (C₀, C₁, C₂) as a column. T·S moves every entry up one place and puts g₀C₀ + g₁C₁ + g₂C₂ at the bottom. That is the register written as a matrix.</p>`)}
        ${step(2, 'Feed the codeword in, starting with a₆', `
          ${calc('S₁ = T·S₀ + a₆U = [0 ; 0 ; a₆]', 'S₂ = T·S₁ + a₅U = [0 ; a₆ ; 0] + [0 ; 0 ; a₅] = [0 ; a₆ ; a₅]', 'S₃ = T·S₂ + a₄U = [a₆ ; a₅ ; a₆] + [0 ; 0 ; a₄] = [a₆ ; a₅ ; a₆ + a₄]', '…', 'S₇ = [a₂ + a₄ + a₅ + a₆ ; a₁ + a₃ + a₄ + a₅ ; a₀ + a₂ + a₃ + a₄]')}`)}
        ${step(3, 'Set S₇ = 0', `
          <p>A codeword divides by g(x) exactly, so it must leave the register empty: S₇ = S₀ = 0. The three entries of S₇ are the same three equations as in 2°, so the solution is again v = 1011000.</p>`)}
      ` },

      { h: '4° Algebraic method', body: `
        ${calc('v(x) = x<sup>k</sup>·i(x) + rem[x<sup>k</sup>·i(x) / g(x)]', 'i(x) = x³ + x + 1 → x³·i(x) = x⁶ + x⁴ + x³', 'x⁶ + x⁴ + x³ = x³·(x³ + x + 1) → remainder 0', 'v = [1011 000] ✓')}
        <p>This one happens to divide exactly (i(x) is g(x) itself), so the control bits are 000. It is the same formula as BCH systematic encoding in lab 4, with k control bits instead of k′.</p>
      `, ex: { title: 'All four methods in the solver', fn: 'cycEnc', args: ['1011', '1011'] } },

      { h: 'P2 · Decoding with an LFSR, r = [1101101]', body: `
        ${step(1, 'Detection: feed r in, MSB first', `
          ${calc('C₂<sup>t+1</sup> = r<sup>t+1</sup> + C₁<sup>t</sup> + C₀<sup>t</sup>, &nbsp;C₁<sup>t+1</sup> = C₂<sup>t</sup>, &nbsp;C₀<sup>t+1</sup> = C₁<sup>t</sup>')}
          <div class="tscroll"><table class="grid small"><thead><tr><th>T<sub>ck</sub></th><th>r</th><th>C₂</th><th>C₁</th><th>C₀</th></tr></thead><tbody>
            <tr><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr>
            <tr><td>2</td><td>1</td><td>1</td><td>1</td><td>0</td></tr>
            <tr><td>3</td><td>0</td><td>1</td><td>1</td><td>1</td></tr>
            <tr><td>4</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
            <tr><td>5</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
            <tr><td>6</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
            <tr><td>7</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
          </tbody></table></div>
          <p>After n = 7 clocks the register holds r(x) mod g(x). For a codeword that is 0. Here S₇ = (C₂, C₁, C₀) = (1, 0, 1) ≠ 0 → there is an error.</p>`)}
        ${step(2, 'Correction: keep clocking until the fixed state', `
          ${calc('no input now: C₂<sup>t+1</sup> = C₁<sup>t</sup> + C₀<sup>t</sup>')}
          <div class="tscroll"><table class="grid small"><thead><tr><th>T<sub>ck</sub></th><th>C₂</th><th>C₁</th><th>C₀</th></tr></thead><tbody>
            <tr><td>8</td><td>1</td><td>1</td><td>0</td></tr>
            <tr><td>9</td><td>1</td><td>1</td><td>1</td></tr>
            <tr><td>10</td><td>0</td><td>1</td><td>1</td></tr>
            <tr><td>11</td><td>0</td><td>0</td><td>1</td></tr>
          </tbody></table></div>
          <p>The <b>fixed state</b> is C₀ = 1, all other cells 0. It appears at x = 11.</p>`)}
        ${step(3, 'From x to the error position', `
          ${calc('x = n + (n − i − 1) → 11 = 7 + (6 − i) → i = 2n − 1 − x = 13 − 11 = 2', '→ the error is on a₂')}
          ${why(`The fixed state is what the register shows for an error on the very first bit, a₆ = a<sub>n−1</sub> (that is why S<sub>n</sub> = fixed state means i = n − 1). Because the code is cyclic, each extra clock acts like moving the error one place towards the front. An error on a<sub>i</sub> needs n − 1 − i extra clocks to reach a<sub>n−1</sub>, so the fixed state appears at x = n + (n − 1 − i).`)}
          ${calc('r = [a₆ a₅ a₄ a₃ a₂ a₁ a₀] = 1 1 0 1 <u>1</u> 0 1', 'e = 0 0 0 0 1 0 0', 'v = 1 1 0 1 0 0 1')}`)}
      ` },

      { h: 'P2 · Decoding with the syndrome', body: `
        ${step(1, 'Write r in the order of the columns of H', `
          <p>H's columns stand for a₀ … a₆, so r has to be listed <b>LSB first</b>:</p>
          ${calc('r = [a₆ … a₀] = 1101101 → [a₀ … a₆] = 1011011')}
          ${trap(`Forgetting to reverse r is the most common mistake here: you get a valid-looking but wrong column.`)}`)}
        ${step(2, 'S = H · rᵀ', `
          ${calc('add the columns of H where r has a 1 (a₀, a₂, a₃, a₅, a₆):', '001 + 101 + 011 + 110 + 100 = 101 (top to bottom: 1, 0, 1)', 'S = [1 0 1]ᵀ = 3rd column of H = the column of a₂')}
          <p>Same answer as the LFSR: error on a₂.</p>`)}
        ${step(3, 'Correct (still LSB first)', `
          ${calc('r = 1 0 1 1 0 1 1', 'e = 0 0 1 0 0 0 0', 'v = 1 0 0 1 0 1 1 &nbsp;(LSB first) = 1101001 (MSB first)')}`)}
      `, ex: { title: 'Both decoding methods in the solver', fn: 'cycDec', args: ['1011', '1101101'] } },
    ],
  };
})();
