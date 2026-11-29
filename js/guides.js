/* guides.js: the study guides (one chapter per lab) and the PDF library. Text only; edit freely.
   An "ex" block renders a fully worked example with the same engine as the Solver tab.
   A "widget" block renders a reference table (bchTable, primTable, gf3, gf4, baudot, bcd). */
(function () {
  const D = window.TIT.data;

  /* ---------- PDFs ---------- */
  D.docs = [
    { lab: 1, kind: 'notes', title: 'Lab 1 notes · representation codes', file: 'pdf/notes/lab1-notes.pdf', pages: 3 },
    { lab: 1, kind: 'guide', title: 'L1 · Information representation codes', file: 'pdf/guides/L1-representation-codes.pdf', pages: 17 },
    { lab: 2, kind: 'notes', title: 'Lab 2 notes · compression', file: 'pdf/notes/lab2-notes.pdf', pages: 5 },
    { lab: 2, kind: 'guide', title: 'L2 · Codes for compression (encoding)', file: 'pdf/guides/L2-compression-encoding.pdf', pages: 13 },
    { lab: 2, kind: 'guide', title: 'L3 · Codes for compression (decoding)', file: 'pdf/guides/L3-compression-decoding.pdf', pages: 8 },
    { lab: 3, kind: 'notes', title: 'Lab 3 notes · Hamming codes', file: 'pdf/notes/lab3-notes.pdf', pages: 8 },
    { lab: 3, kind: 'notes', title: 'Homework 2 · Hamming (perfect, extended, shortened)', file: 'pdf/notes/homework2.pdf', pages: 5 },
    { lab: 3, kind: 'guide', title: 'L4–L5 · Hamming group codes', file: 'pdf/guides/L4-5-hamming.pdf', pages: 17 },
    { lab: 4, kind: 'notes', title: 'Lab 4 notes · BCH and RS (starts with the end of lab 2)', file: 'pdf/notes/lab4-notes.pdf', pages: 7 },
    { lab: 4, kind: 'guide', title: 'L6–L7 · BCH codes (encoding, decoding)', file: 'pdf/guides/L6-7-bch.pdf', pages: 11 },
    { lab: 4, kind: 'guide', title: 'L8–L9 · Reed–Solomon codes (encoding, decoding)', file: 'pdf/guides/L8-9-reed-solomon.pdf', pages: 14 },
    { lab: 4, kind: 'guide', title: 'Annex · BCH generator table, primitive polynomials, GF(2³), GF(2⁴)', file: 'pdf/guides/annex-gf-bch-tables.pdf', pages: 2 },
    { lab: 5, kind: 'notes', title: 'Lab 5 notes · cyclic codes', file: 'pdf/notes/lab5-notes.pdf', pages: 7 },
    { lab: 5, kind: 'guide', title: 'L10 · Cyclic codes (encoding)', file: 'pdf/guides/L10-cyclic-encoding.pdf', pages: 10 },
    { lab: 5, kind: 'guide', title: 'L11 · Cyclic codes (decoding)', file: 'pdf/guides/L11-cyclic-decoding.pdf', pages: 7 },
  ];

  D.solverHints = {
    1: 'Type any message, binary word or PCM parameters. Everything recalculates as you type, with every step shown.',
    2: 'Type any message (or pick one of the examples). You get both tables, the encoded bits and every efficiency parameter.',
    3: 'Pick the code, type the info sequence and, optionally, a received word. Click bits of r to flip them.',
    4: 'BCH encode/decode, RS encode/decode and the GF tables. The BCH generator table is shown with your code highlighted.',
    5: 'Pick g(x) and type the info bits (encode) or a received word (decode). Press ▶ Clock to step the shift register.',
  };

  /* ---------- study guides ---------- */
  D.guides = {
    1: {
      intro: `Before information can be sent or stored it has to be written in a form the channel understands. That is all a representation code does: a fixed rule that maps each character to a sequence of channel symbols. This chapter covers six such codes, then PCM, which turns an analog signal into bits.`,
      sections: [
        { h: 'Where these codes sit', body: `
          <p>The transmission chain from the lab guide:</p>
          <p class="chain-static"><b>S</b> → <b>CS</b> (source coding) → <b>CC</b> (channel coding) → <b>E</b> (encryption) → modulator → <b>channel</b> → demodulator → <b>D</b> → <b>DCC</b> → <b>DCS</b> → <b>U</b></p>
          <p>Representation codes live at the very start: they make the source compatible with the channel and with the user. Two words you need:</p>
          <ul><li><b>Uniform code</b>: every codeword has the same length (Baudot 5, BCD 6, ASCII 7, EBCDIC 8 bits).</li>
          <li><b>Non-uniform code</b>: codewords have different lengths (Morse).</li></ul>` },
        { h: 'Morse', body: `
          <p>Samuel Morse, 1837. <b>Non-uniform</b>: alphabet {·, –, space}, 26 letters and 10 digits. Frequent letters get short codes (E = ·, T = –), which is the same idea Huffman formalises in lab 2.</p>
          <p>Letters are separated by a space, words by a longer gap (written <b>/</b> here).</p>` },
        { h: 'Baudot', body: `
          <p>Émile Baudot, telex. <b>Uniform, 5 bits</b>, so only 2⁵ = 32 combinations for 51 symbols (26 letters, 10 digits, 12 signs, 3 commands). The trick: two <b>subsets</b> share the same codes.</p>
          <ul><li>Lower subset = letters. Escape code <b>11111</b> (letter shift) switches to it.</li>
          <li>Upper subset = digits, signs, commands. Escape code <b>11011</b> (number shift) switches to it.</li>
          <li>Space = <b>00100</b>. In the solved exercise the number shift is sent <i>before</i> the space in "SOS 123", so treat space as part of the upper subset.</li></ul>
          <p>Send a shift code only when the subset changes, and always start with one.</p>`,
          widget: 'baudot', ex: { title: 'Solved exercise 2: "SOS 123"', fn: 'codes', args: ['SOS 123'] } },
        { h: 'ASCII', body: `
          <p><b>Uniform, 7 bits</b> → 128 characters. Read from Table 2 as <b>b₇b₆b₅</b> (column) + <b>b₄b₃b₂b₁</b> (row). An 8th parity bit gives ASCII-8, used to detect odd numbers of errors.</p>
          <p>Handy anchors: A = 100 0001 (0x41), a = 110 0001 (bit 6 flips the case), 0 = 011 0000.</p>
          <p>Solved exercise 3, "ASCII": 1000001 1010011 1000011 1001001 1001001.</p>` },
        { h: 'BCD and EBCDIC', body: `
          <p><b>BCD</b>: uniform, <b>6 bits</b>, up to 64 characters: 2 zone bits + 4 numeric bits. A–I = 11 0001…11 1001, J–R = 10 0001…10 1001, S–Z = 01 0010…01 1001, digits 00 0001…00 1001 and 0 = 00 1010.</p>
          <p><b>EBCDIC</b> (extended BCD): uniform, <b>8 bits</b>, read <b>b₀b₁b₂b₃ + b₄b₅b₆b₇</b> (b₀ is the MSB). In hex: A–I = C1–C9, J–R = D1–D9, S–Z = E2–E9, 0–9 = F0–F9.</p>
          <p>Solved exercises 4 and 5, "BCD": BCD = 110010 110011 110100, EBCDIC = 11000010 11000011 11000100.</p>`, widget: 'bcd' },
        { h: 'Gray code', body: `
          <p>Consecutive values differ in <b>exactly one bit</b>, so a reading taken mid-transition is off by at most one step. Used in position sensors, rotary encoders and ADCs.</p>
          <div class="formula">Binary → Gray: g<sub>N−1</sub> = i<sub>N−1</sub>, g<sub>k</sub> = i<sub>k+1</sub> ⊕ i<sub>k</sub><br>Gray → binary: b<sub>N−1</sub> = g<sub>N−1</sub>, b<sub>k</sub> = g<sub>k</sub> ⊕ b<sub>k+1</sub></div>
          <p>The trap: going back, XOR with the binary bit you <i>just computed</i>, not with the Gray bit.</p>`,
          ex: { title: 'Solved exercise 6a: 11010011 → Gray', fn: 'gray', args: ['11010011', 'to'] },
          ex2: { title: 'Solved exercise 6b: Gray 100110 → binary', fn: 'gray', args: ['100110', 'from'] } },
        { h: 'PCM (pulse code modulation)', body: `
          <p>Three steps: <b>sampling</b> (discretise time), <b>quantization</b> (discretise amplitude into q levels), <b>coding</b> (write each level in binary on n bits).</p>
          <div class="formula">2<sup>n</sup> ≥ levels → n, q = 2<sup>n</sup><br>f<sub>s</sub> ≥ 2f<sub>max</sub> (Nyquist)<br>Δ = X/q (unipolar [0, X]), Δ = 2X/q (bipolar [−X, X])<br>Ḋ<sub>PCM</sub> = f<sub>s</sub> · n = Ṁ · ld m<br>binary: Ḋ<sub>PCM</sub> = Ṁ ≈ 2B → B = Ḋ<sub>PCM</sub>/2</div>
          <p>A sample in [−X + mΔ, −X + (m+1)Δ] is rounded to the nearest of the two levels, then written in binary.</p>`,
          ex: { title: 'Solved exercise 7: [−10, 10] V, 10 kHz, 84 levels', fn: 'pcm', args: [{ lo: -10, hi: 10, f: 10, levels: 84 }] } },
      ],
      pitfalls: [
        'Baudot: forgetting the very first shift code, or sending a shift before every character.',
        'Gray → binary: XOR-ing with the previous Gray bit instead of the previous binary bit.',
        'PCM: using X instead of 2X for a bipolar signal (Δ = 20/128, not 10/128, for [−10, 10]).',
        'PCM: n is the smallest integer with 2ⁿ ≥ levels (84 levels → 7 bits, not 6).',
      ],
    },

    2: {
      intro: `Compression codes are source codes: they shorten the message by giving short codewords to frequent symbols. Everything in this chapter follows one example from start to finish, MISSISSIPPI, the same one solved in the lab guide and in the notes.`,
      sections: [
        { h: 'Vocabulary', body: `
          <ul><li><b>Encoding</b>: a one-to-one map from source symbols to codewords made of alphabet symbols (binary here, m = 2).</li>
          <li><b>Uniquely decodable</b>: every sequence of codewords splits back in only one way.</li>
          <li><b>Instantaneous (prefix) code</b>: no codeword is the start of another, so you can decode bit by bit without looking ahead. Shannon–Fano and Huffman are both instantaneous.</li>
          <li><b>Lossless</b>: the exact original comes back.</li></ul>` },
        { h: 'Step 0 · model the source', body: `
          <p>Count each symbol: p<sub>i</sub> = (occurrences)/N, Σp<sub>i</sub> = 1. Write the source as a matrix S: (s<sub>i</sub> over p<sub>i</sub>). M = number of distinct symbols.</p>
          <p>MISSISSIPPI: N = 11, M = 4, M = 1/11, I = 4/11, S = 4/11, P = 2/11.</p>` },
        { h: 'Step 1 · Shannon–Fano', body: `
          <ol><li>Sort the symbols by probability, largest first.</li>
          <li>Split the list in two groups whose total probabilities are as close as possible.</li>
          <li>Upper group gets 0, lower group gets 1.</li>
          <li>Repeat inside every group until each group has one symbol. The bits collected along the way are the codeword.</li></ol>` },
        { h: 'Step 2 · Huffman', body: `
          <ol><li>Sort by probability, largest first.</li>
          <li>Merge the <b>last two</b> into one reduced message with the sum of their probabilities.</li>
          <li>Put it back in descending order (below any equal probabilities, as in the ABRACADABRA table in the notes). That is column R₁. Repeat until two messages are left.</li>
          <li>The last two get 0 (upper) and 1 (lower). Walk back: each time a reduced message splits, the upper part gets its code + 0, the lower part its code + 1.</li></ol>
          <p>Huffman is optimal: no symbol-by-symbol prefix code has a shorter average length.</p>` },
        { h: 'Step 3 · efficiency', body: `
          <div class="formula">l̄ = Σ l<sub>i</sub>p<sub>i</sub> (average length)<br>H(S) = −Σ p<sub>i</sub> ld p<sub>i</sub> (entropy)<br>l̄<sub>min</sub> = H(S)/ld m = H(S) for binary<br>η<sub>c</sub> = l̄<sub>min</sub>/l̄ (coding efficiency)<br>m<sup>l<sub>u</sub></sup> ≥ M → l<sub>u</sub>, R<sub>c</sub> = l<sub>u</sub>/l̄ (compression ratio, &gt; 1 means it compressed)</div>` },
        { h: 'Step 4 · adaptation to the channel and the lossless check', body: `
          <p>After encoding, the channel sees a binary source X with symbols 0 and 1:</p>
          <div class="formula">N<sub>0</sub> = Σ p<sub>i</sub>l<sub>i0</sub>, N<sub>1</sub> = Σ p<sub>i</sub>l<sub>i1</sub> (average zeros and ones per codeword)<br>p(0) = N<sub>0</sub>/(N<sub>0</sub>+N<sub>1</sub>), p(1) = N<sub>1</sub>/(N<sub>0</sub>+N<sub>1</sub>)<br>H(X) = −[p(0) ld p(0) + p(1) ld p(1)]<br>lossless: H(S) = l̄ · H(X)</div>
          <p>A good code pushes p(0) and p(1) towards ½, so H(X) gets close to 1 bit.</p>` },
        { h: 'Step 5 · amount of information', body: `
          <div class="formula">i(s<sub>i</sub>) = −ld p<sub>i</sub> bits (one occurrence)<br>I = N · H(S) bits (whole sequence)</div>
          <p>Rare symbols carry more information: i(M) = ld 11 ≈ 3.46 bits, i(S) = ld(11/4) ≈ 1.46 bits.</p>`,
          ex: { title: 'The whole MISSISSIPPI exercise, worked', fn: 'squeeze', args: ['MISSISSIPPI'] } },
        { h: 'Decoding', body: `
          <p>The receiver needs the dictionary (the code table). Read bits until they match a codeword, output that symbol, start again. Because the code is instantaneous, there is never any doubt.</p>
          <p>Use the decoder at the bottom of the Solver tab to try it.</p>` },
      ],
      pitfalls: [
        'Huffman: merging the two largest instead of the two smallest.',
        'Huffman: forgetting to re-sort after inserting the reduced message.',
        'Ties can give different codewords, but l̄, total bits, H and η come out the same.',
        'η uses l̄, not the total number of bits. Divide the total by N first.',
      ],
    },

    3: {
      intro: `Channel codes add control bits so the receiver can detect or correct errors. Hamming codes are the simplest correcting block codes: one error per block. This chapter goes design → encoding → distance → decoding, then the two variants (extended and shortened), all on the lab 3 sequence 1011010.`,
      sections: [
        { h: 'Why error-protection codes work', body: `
          <p>Shannon's second theorem: a source can go through a noisy channel with an error probability as small as you like, as long as the rate Ḋ stays below the channel capacity:</p>
          <div class="formula">C = B · ld(1 + SNR), P(E) ≤ 2<sup>−n·e(Ḋ)</sup></div>
          <p>In practice: add k control bits to every block of m information bits, n = m + k. Hamming codes are <b>block codes</b>, for <b>independent errors</b>, <b>correcting</b>, <b>non-systematic</b> (control bits are interleaved with the information bits).</p>` },
        { h: 'Design (dimensioning)', body: `
          <div class="formula">2<sup>m</sup> ≥ M (enough codewords for the source)<br>perfect code: Σ<sub>i=1</sub><sup>t</sup> C<sub>n</sub><sup>i</sup> = 2<sup>k</sup> − 1<br>t = 1 → n = 2<sup>k</sup> − 1, and n = m + k</div>
          <p>A <b>perfect</b> code uses every non-zero syndrome for exactly one error pattern. With m = 4: 2<sup>k</sup> = 5 + k → k = 3, n = 7 → H(7,4). With m = 11: k = 4, n = 15.</p>` },
        { h: 'Encoding', body: `
          <p>The control matrix H has k rows and n columns; <b>column j is j written in binary</b> (MSB on top). Control bits sit on positions that are powers of 2:</p>
          <div class="formula">v = [c₁ c₂ a₃ c₄ a₅ a₆ a₇], encoding law H · vᵀ = 0<br>c₄ = a₅ ⊕ a₆ ⊕ a₇, c₂ = a₃ ⊕ a₆ ⊕ a₇, c₁ = a₃ ⊕ a₅ ⊕ a₇</div>
          <p>Each control bit covers the positions whose binary form has a 1 in its row. Split the sequence into blocks of m (pad the last with 0s); length = blocks · n.</p>` },
        { h: 'Distance and control capacity', body: `
          <div class="formula">w(v) = number of 1s; d = w<sub>min</sub> over non-zero codewords<br>correct t errors: d ≥ 2t + 1<br>correct t and detect e (e &gt; t): d ≥ e + t + 1</div>
          <p>Perfect Hamming: d = 3 → t = 1.</p>` },
        { h: 'Decoding', body: `
          <div class="formula">r = v ⊕ e, S = H · rᵀ (= H · eᵀ)</div>
          <ul><li>S = 0 → no errors (or undetectable ones).</li>
          <li>S ≠ 0 → S equals some column h<sub>j</sub> → bit j is wrong. Flip it: v = r ⊕ e.</li>
          <li>With 2 errors the syndrome still points at a column, so the decoder flips a third bit. A perfect code cannot tell 1 error from 2.</li></ul>`,
          ex: { title: 'Lab 3, P1: encode 1011010, decode r₁ = 0100011', fn: 'hamming', args: [{ kind: 'perfect', n: 7, seq: '1011010', r: '0100011' }] },
          ex2: { title: 'Lab 3, P1: r₂ = 0101011 has 2 errors', fn: 'hamming', args: [{ kind: 'perfect', n: 7, seq: '1011010', r: '0101011' }, { compare: [0, 1, 1, 0, 0, 1, 1] }] } },
        { h: 'Extended Hamming code', body: `
          <p>Add one overall parity bit c₀ in front to raise d from 3 to 4:</p>
          <div class="formula">n* = n + 1, k* = k + 1, m* = m<br>c₀ = c₁ ⊕ c₂ ⊕ a₃ ⊕ c₄ ⊕ a₅ ⊕ a₆ ⊕ a₇<br>H* = [0 H; 1 1 … 1], d = 4 → t = 1, e = 2</div>
          <ul><li>S = 0 → no errors.</li><li>S ∈ H* (last syndrome bit = 1) → one error, correct it.</li><li>S ∉ H* (last bit 0, rest ≠ 0) → two errors detected → retransmission.</li></ul>`,
          ex: { title: 'Lab 3, P2: extended code, r* = 00010111', fn: 'hamming', args: [{ kind: 'extended', n: 7, seq: '1011010', r: '00010111' }] } },
        { h: 'Shortened Hamming code', body: `
          <p>Remove from H every column with an <b>even</b> number of 1s. From H(7,4) that removes 3, 5, 6 and leaves v<sub>s</sub> = [c₁ c₂ c₄ a₇], H<sub>s</sub>(4,1). The equations collapse to c₁ = c₂ = c₄ = a₇, so the codewords are 0000 and 1111. From H(15,11) you get H<sub>s</sub>(8,4).</p>`,
          ex: { title: 'Lab 3, P2: shortened code, r<sub>s</sub> = 0111', fn: 'hamming', args: [{ kind: 'shortened', n: 7, seq: '1011010', r: '0111' }] } },
      ],
      pitfalls: [
        'H columns are positions 1…n in binary with the MSB on top. Do not reorder them.',
        'Info bits go on a₃ a₅ a₆ a₇ in that order, not in the first four positions.',
        'Read the syndrome top to bottom as a binary number: that is the wrong position.',
        'Extended: c₀ covers every other bit, including the control bits.',
      ],
    },

    4: {
      intro: `BCH and Reed–Solomon codes are cyclic block codes that can correct more than one error. All their arithmetic happens in a Galois field GF(2ᵏ), so the chapter starts there, then BCH (binary) encoding and decoding, then Reed–Solomon (characters instead of bits). Whenever the notes say "from the table", they mean <b>Table 1, the BCH generator polynomial table in the annex</b>. It is printed in full below.`,
      sections: [
        { h: 'Galois fields GF(2ᵏ)', body: `
          <div class="formula">GF(2<sup>k</sup>) = {0, 1, α, α², …, α<sup>2ᵏ−2</sup>}, p(α) = 0, α<sup>2ᵏ−1</sup> = 1</div>
          <p>α is a root of the <b>primitive polynomial</b> p(x) (degree k, irreducible). From p(α) = 0 you get the rule that builds the table: in GF(2⁴) with p(x) = x⁴ + x + 1, α⁴ = α + 1.</p>
          <ul><li><b>Add</b>: XOR the vectors (matrix form). Adding an element to itself gives 0.</li>
          <li><b>Multiply</b>: add exponents mod n. α¹⁰ · α⁸ = α¹⁸ = α³.</li>
          <li><b>Divide</b>: subtract exponents mod n.</li></ul>
          <p>A cyclic code of length n uses the field with n = 2<sup>k</sup> − 1.</p>`, widget: 'gf4' },
        { h: 'The BCH generator table (annex, Table 1)', body: `
          <p>This is <b>the table</b>. Pick the row with your n and t: it gives m (information bits) and the generator polynomial g(x) written <b>in octal</b>.</p>`,
          widget: 'bchTable',
          after: `<p>Octal → binary → polynomial: write every octal digit on 3 bits, drop leading zeros, then each 1 is a power of x (MSB = x<sup>k′</sup>). Example: n = 15, t = 2 → m = 7, g = 721 → 111 010 001 → <b>g(x) = x⁸ + x⁷ + x⁶ + x⁴ + 1</b>, degree k′ = 15 − 7 = 8.</p>` },
        { h: 'BCH design', body: `
          <div class="formula">n = m + k′ (k′ = control bits; k is reserved for the field)<br>n = 2<sup>k</sup> − 1 → GF(2<sup>k</sup>)<br>d = 2t + 1, t ≥ k′/k</div>
          <p>Steps: from n and t read m and g(x) in the table → k′ = n − m → k from n = 2<sup>k</sup> − 1.</p>` },
        { h: 'BCH encoding', body: `
          <div class="formula">non-systematic: v(x) = i(x) · g(x)<br>systematic: v(x) = x<sup>k′</sup> · i(x) + rem[x<sup>k′</sup> · i(x) / g(x)]<br>v = [a<sub>n−1</sub> … a<sub>n−m</sub> | a<sub>n−m−1</sub> … a₀] = [info | control]</div>
          <p>Write the info block MSB first as a polynomial, shift it by k′, divide by g(x) (subtraction = XOR), and append the remainder.</p>`,
          ex: { title: 'Lab 4, P1: BCH(15,7), i = 0111011 | 1…', fn: 'bchEnc', args: [2, '01110111'] },
          ex2: { title: 'Lab guide L6, solved exercise: BCH(15,7), i₁ = 1010001', fn: 'bchEnc', args: [2, '10100011010001'] } },
        { h: 'BCH decoding (Peterson + Chien)', body: `
          <p><b>Step 1, syndromes.</b> Only the odd ones are needed (S<sub>2k</sub> = S<sub>k</sub>²):</p>
          <div class="formula">S = (S₁, S₃, …, S<sub>2t−1</sub>), S<sub>j</sub> = r(α<sup>j</sup>)</div>
          <p>Replace x by α<sup>j</sup>, reduce every exponent mod n, then add with the GF table. All zero → no errors.</p>
          <p><b>Step 2, error locator σ(x)</b> (Appendix 2 formulas):</p>
          <div class="formula">t = 1: σ₁ = S₁<br>t = 2: σ₁ = S₁, σ₂ = (S₃ + S₁³)/S₁<br>t = 3: σ₁ = S₁, σ₂ = (S₁²S₃ + S₅)/(S₁³ + S₃), σ₃ = (S₁³ + S₃) + S₁σ₂</div>
          <p><b>Step 3, Chien search.</b> For j = 1 … n test</p>
          <div class="formula">Σ<sub>i=1</sub><sup>t</sup> σ<sub>i</sub> α<sup>i·j</sup> = 1 → r<sub>n−j</sub> is wrong</div>
          <p><b>Step 4.</b> Build e with 1s on the wrong positions, v = r ⊕ e. Works only if the number of errors ≤ t.</p>`,
          ex: { title: 'Lab 4, P2: BCH(15,7), r = 100 100 111 010 001', fn: 'bchDec', args: [2, '100100111010001'] },
          ex2: { title: 'Lab guide L7, solved exercise: BCH(15,5), t = 3, r = 101110000101110', fn: 'bchDec', args: [3, '101110000101110'] } },
        { h: 'Reed–Solomon: characters instead of bits', body: `
          <p>RS codes are non-binary BCH codes: every symbol is a <b>character</b>, an element of GF(2<sup>k</sup>) written on k bits. One character error can hide up to k bit errors, which is why CDs and QR codes use RS against scratches and burst errors.</p>
          <div class="formula">n = 2<sup>k</sup> − 1, n = m + k′, k′ = 2t, d = 2t + 1<br>characters: 0 → 0, 1 → 1, α → 2, α² → 3, …, α<sup>j</sup> → j + 1<br>g(x) = (x + α<sup>p</sup>)(x + α<sup>p+1</sup>) … (x + α<sup>p+2t−1</sup>), p = 0 or 1 (given)</div>
          <p>Encoding: group the bits in k (pad with 0s on the right), turn each group into a field element using the matrix form of the GF table, take blocks of m characters, then the same systematic formula as BCH, with all arithmetic in GF(2<sup>k</sup>). Length = blocks · n characters = blocks · n · k bits.</p>`, widget: 'gf3',
          ex: { title: 'Lab 4, P3: RS(7,3), p = 0, bits 001100110 1', fn: 'rsEnc', args: [{ k: 3, m: 3, p: 0, seq: '0011001101' }] },
          ex2: { title: 'Lab guide L8, solved exercise: RS(7,5), p = 1', fn: 'rsEnc', args: [{ k: 3, m: 5, p: 1, seq: '10011100111111' }] } },
        { h: 'Reed–Solomon decoding', body: `
          <p>Because a wrong character can be wrong by any value, RS decoding finds the <b>positions</b> and the <b>error values</b>.</p>
          <div class="formula">S<sub>i</sub> = r(α<sup>i</sup>), i = 1 … 2t (all of them, not just odd)<br>t = 2: σ₁ = (S₁S₄ + S₃S₂)/(S₂² + S₁S₃), σ₂ = (S₂S₄ + S₃²)/(S₂² + S₁S₃)<br>Chien: Σ σ<sub>i</sub>α<sup>ij</sup> = 1 → position n − j, X = α<sup>n−j</sup><br>Y₁ = (S₁X₂ + S₂)/(X₁X₂ + X₁²), Y₂ = (S₁X₁ + S₂)/(X₁X₂ + X₂²)<br>v<sub>n−j</sub> = r<sub>n−j</sub> ⊕ Y</div>`,
          ex: { title: 'Lab guide L9, solved exercise: RS(7,3), r = [0 5 2 4 4 3 1]', fn: 'rsDec', args: [{ k: 3, m: 3, r: '0524431' }] } },
      ],
      pitfalls: [
        '"From the table" = the BCH generator table (annex, Table 1). n and t give you m and g(x).',
        'k′ (control symbols) and k (field extension) are different numbers. BCH(15,7): k′ = 8, k = 4.',
        'Reduce exponents mod n before adding: α⁴² in GF(16) is α¹².',
        'The annex writes GF(2³) vectors as α²α¹α⁰ but GF(2⁴) vectors as α⁰α¹α²α³. Check the header.',
        'RS: the character for α<sup>j</sup> is j + 1, not j.',
      ],
    },

    5: {
      intro: `Cyclic codes are block codes where every cyclic shift of a codeword is again a codeword. That property lets the encoder and decoder be built from a shift register and two XOR gates. The lab does one-error-correcting cyclic Hamming codes, C(7,4) with g(x) = x³ + x + 1, four ways to encode and two ways to decode.`,
      sections: [
        { h: 'Sizing', body: `
          <div class="formula">C(n, m), n = m + k (here k = number of control bits)<br>t = 1, perfect: n = 2<sup>k</sup> − 1 → C(7,4), C(15,11), C(31,26)<br>g(x) = primitive polynomial of degree k (annex table)</div>
          <p>Codewords are systematic: v = [a<sub>n−1</sub> … a<sub>k</sub> | a<sub>k−1</sub> … a₀] = [info | control], MSB first.</p>`, widget: 'primTable' },
        { h: '1° Encoder with an LFSR', body: `
          <p>k cells C<sub>k−1</sub> … C₀ and two XOR gates. Cell C<sub>i</sub> feeds the gate S₁ only if g<sub>i</sub> = 1 (g₀ is always 1).</p>
          <ul><li><b>Clocks 1 … m, switch K = 1</b>: the info bit goes straight to the output and into S₂. C<sub>k−1</sub> ← S₁ ⊕ i, every other cell takes the value of its left neighbour.</li>
          <li><b>Clocks m+1 … n, switch K = 2</b>: S₁ goes to the output (these are the control bits) and 0 is shifted in, so the register ends empty.</li></ul>
          <p>For g = x³ + x + 1: C₂<sup>t+1</sup> = C₁<sup>t</sup> + C₀<sup>t</sup> + i<sup>t+1</sup>, C₁<sup>t+1</sup> = C₂<sup>t</sup>, C₀<sup>t+1</sup> = C₁<sup>t</sup>.</p>` },
        { h: '2° Encoding with H · vᵀ = 0', body: `
          <div class="formula">h(x) = (x<sup>n</sup> + 1)/g(x) = h<sub>m</sub>x<sup>m</sup> + … + h₀</div>
          <p>H has k rows. Row 1: (k − 1) zeros then h<sub>m</sub> … h₀. Each next row is shifted one place left. Columns stand for a₀ … a<sub>n−1</sub>. Each row gives one equation; solve them from the top for the control bits.</p>
          <p>For x³ + x + 1: h(x) = x⁴ + x² + x + 1 and a₂ = a₄ + a₅ + a₆, a₁ = a₃ + a₄ + a₅, a₀ = a₃ + a₅ + a₆.</p>` },
        { h: '3° Matrix method', body: `
          <div class="formula">S<sub>i</sub> = T · S<sub>i−1</sub> + a<sub>i</sub> · U, S₀ = 0<br>U = [0 … 0 1]ᵀ, T = [0 I<sub>k−1</sub>; g₀ g₁ … g<sub>k−1</sub>]</div>
          <p>Feed the codeword from a<sub>n−1</sub>. The register must end at S<sub>n</sub> = 0, and writing that condition out gives exactly the encoding equations from 2°.</p>` },
        { h: '4° Algebraic method', body: `
          <div class="formula">v(x) = x<sup>k</sup> · i(x) + rem[x<sup>k</sup> · i(x) / g(x)]</div>
          <p>Same as BCH systematic encoding. All four methods give the same codeword. Check yours against each other.</p>`,
          ex: { title: 'Lab 5, P1: C(7,4), g = x³ + x + 1, i = 1011 (all four methods)', fn: 'cycEnc', args: ['1011', '1011'] } },
        { h: 'Decoding with an LFSR', body: `
          <ul><li>Clocks 1 … n: r enters MSB first, C<sub>k−1</sub> ← r ⊕ (feedback), the rest shift right.</li>
          <li>S<sub>n</sub> = 0 → no error. S<sub>n</sub> ≠ 0 → an error.</li>
          <li>Keep clocking with no input until the <b>fixed state</b> S<sub>x</sub> = [C₀ = 1, all others 0].</li></ul>
          <div class="formula">x = n + (n − i − 1) → i = 2n − 1 − x → error on a<sub>i</sub></div>
          <p>If S<sub>n</sub> is already the fixed state, i = n − 1.</p>` },
        { h: 'Decoding with the syndrome', body: `
          <div class="formula">S = H · rᵀ, r listed a₀ … a<sub>n−1</sub></div>
          <p>S = 0 → no error. S = column h<sub>j</sub> → the error is on that column's symbol. v = r ⊕ e.</p>`,
          ex: { title: 'Lab 5, P2: C(7,4), r = 1101101 (both methods)', fn: 'cycDec', args: ['1011', '1101101'] } },
      ],
      pitfalls: [
        'Here k means control bits. In BCH/RS the same letter is the field extension.',
        'Encoder: in phase K = 2 a 0 is shifted in, not the feedback.',
        'Decoder: the fixed state has the 1 in C₀ (rightmost cell), not C<sub>k−1</sub>.',
        'Syndrome method: rᵀ goes a₀ at the top. Reversing it gives the wrong column.',
      ],
    },
  };
})();
