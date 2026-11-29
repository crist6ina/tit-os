/* data.js: all the words, tables, presets and images. Edit freely; the code reads from here. */
(function () {
  const TIT = (window.TIT = window.TIT || {});

  /* ---------- images (Wikimedia Commons, hotlinked ~960px thumbs) ---------- */
  const images = {
    sky: {
      title: 'White Cumulus Clouds against Blue Sky with Sun Shining', author: 'Lance Vanlewen', license: 'CC BY-SA 4.0',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/White_Cumulus_Clouds_against_Blue_Sky_with_Sun_Shining.jpg/960px-White_Cumulus_Clouds_against_Blue_Sky_with_Sun_Shining.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:White_Cumulus_Clouds_against_Blue_Sky_with_Sun_Shining.jpg',
      use: 'Desktop wallpaper',
    },
    grass: {
      title: 'Green Grass and Blue Sky', author: 'CWanamaker', license: 'CC BY 3.0',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Green_Grass_and_Blue_Sky_-_panoramio.jpg/960px-Green_Grass_and_Blue_Sky_-_panoramio.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Green_Grass_and_Blue_Sky_-_panoramio.jpg',
      use: 'Welcome window',
    },
    tape: {
      title: 'Paper tapes, 5 and 8 hole', author: 'TedColes', license: 'Public domain',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/PaperTapes-5and8Hole.jpg/960px-PaperTapes-5and8Hole.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:PaperTapes-5and8Hole.jpg',
      use: 'CODES.EXE',
    },
    bubble: {
      title: 'Macro Photograph of a soap bubble', author: 'Pashminu', license: 'CC BY-SA 4.0',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Macro_Photograph_of_a_soap_bubble.jpg/960px-Macro_Photograph_of_a_soap_bubble.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Macro_Photograph_of_a_soap_bubble.jpg',
      use: 'SQUEEZE.EXE',
    },
    drops: {
      title: 'Drops on cabbage 2', author: 'Eitvydas', license: 'Public domain',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Drops_on_cabbage_2.jpg/960px-Drops_on_cabbage_2.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Drops_on_cabbage_2.jpg',
      use: 'HAMMING.EXE',
    },
    cd: {
      title: 'Water droplets on a Compact Disk', author: 'Ingo Dierking', license: 'CC BY-SA 4.0',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Water_droplets_on_a_Compact_Disk.JPG/960px-Water_droplets_on_a_Compact_Disk.JPG',
      page: 'https://commons.wikimedia.org/wiki/File:Water_droplets_on_a_Compact_Disk.JPG',
      use: 'GALOIS.EXE',
    },
    fiber: {
      title: 'Propagation of light through the core of an optical fiber. Macro visualization.', author: 'AZToshkov', license: 'CC BY-SA 3.0',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Propagation_of_light_through_the_core_of_an_optical_fiber._Macro_visualization..JPG/960px-Propagation_of_light_through_the_core_of_an_optical_fiber._Macro_visualization..JPG',
      page: 'https://commons.wikimedia.org/wiki/File:Propagation_of_light_through_the_core_of_an_optical_fiber._Macro_visualization..JPG',
      use: 'CYCLIC.EXE',
    },
    bubbles: {
      title: 'Soap Bubbles (41493399275)', author: 'Paul VanDerWerf', license: 'CC BY 2.0',
      url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Soap_Bubbles_%2841493399275%29.jpg/960px-Soap_Bubbles_%2841493399275%29.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Soap_Bubbles_(41493399275).jpg',
      use: 'PIPE.EXE',
    },
  };

  /* ---------- apps on the desktop ---------- */
  const apps = [
    { id: 'pipe', file: 'PIPE.EXE', name: 'Noisy pipe', icon: '🫧', lab: null, img: 'bubbles',
      blurb: 'Send a message through Huffman + Hamming(7,4), then poke holes in it.' },
    { id: 'codes', file: 'CODES.EXE', name: 'Lab 1 · Codes', icon: '📟', lab: 1, img: 'tape',
      blurb: 'Morse, Baudot, ASCII, BCD, EBCDIC, Gray, PCM.' },
    { id: 'squeeze', file: 'SQUEEZE.EXE', name: 'Lab 2 · Compression', icon: '🗜️', lab: 2, img: 'bubble',
      blurb: 'Shannon–Fano and Huffman, efficiency, entropy.' },
    { id: 'hamming', file: 'HAMMING.EXE', name: 'Lab 3 · Hamming', icon: '💧', lab: 3, img: 'drops',
      blurb: 'Perfect, extended and shortened Hamming codes.' },
    { id: 'galois', file: 'GALOIS.EXE', name: 'Lab 4 · BCH & RS', icon: '💿', lab: 4, img: 'cd',
      blurb: 'GF(2ᵏ), BCH encode/decode, Reed–Solomon.' },
    { id: 'cyclic', file: 'CYCLIC.EXE', name: 'Lab 5 · Cyclic', icon: '🔁', lab: 5, img: 'fiber',
      blurb: 'LFSR encoder and decoder, h(x), H matrix.' },
    { id: 'library', file: 'LIBRARY', name: 'PDF library', icon: '📚', lab: null,
      blurb: 'Your handwritten lab notes and the lab guides, readable in the browser.' },
    { id: 'drill', file: 'DRILL.EXE', name: 'Practice', icon: '🎯', lab: null,
      blurb: 'Random exam-style questions from every lab.' },
    { id: 'formulas', file: 'FORMULAS.TXT', name: 'Formulas', icon: '📝', lab: null,
      blurb: 'Every formula on one page.' },
    { id: 'credits', file: 'CREDITS.TXT', name: 'Credits', icon: '🖼️', lab: null,
      blurb: 'Photo credits.' },
  ];

  const labs = {
    1: { title: 'Information representation codes', short: 'Codes' },
    2: { title: 'Compression: Shannon–Fano & Huffman', short: 'Compression' },
    3: { title: 'Hamming group codes', short: 'Hamming' },
    4: { title: 'BCH & Reed–Solomon codes', short: 'BCH & RS' },
    5: { title: 'Cyclic codes', short: 'Cyclic' },
  };

  /* ---------- lab 1 tables ---------- */
  const morse = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
    K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
    U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', 0: '-----',
  };
  // Table 1 from the lab: letters (lower subset) and figures (upper subset).
  const baudotRows = [
    ['A', '-', '11000'], ['B', '?', '10011'], ['C', ':', '01110'], ['D', 'who are you', '10010'],
    ['E', '3', '10000'], ['F', '!', '10110'], ['G', '&', '01011'], ['H', '£', '00101'],
    ['I', '8', '01100'], ['J', 'ringer', '11010'], ['K', '(', '11110'], ['L', ')', '01001'],
    ['M', '.', '00111'], ['N', ',', '00110'], ['O', '9', '00011'], ['P', '0', '01101'],
    ['Q', '1', '11101'], ['R', '4', '01010'], ['S', ';', '10100'], ['T', '5', '00001'],
    ['U', '7', '11100'], ['V', '=', '01111'], ['W', '2', '11001'], ['X', '/', '10111'],
    ['Y', '6', '10101'], ['Z', '+', '10001'],
  ];
  const baudot = { letters: {}, figures: {}, rows: baudotRows, LS: '11111', NS: '11011', SP: '00100', CR: '00010', LF: '01000' };
  baudotRows.forEach(([l, f, c]) => { baudot.letters[l] = c; if (f.length === 1) baudot.figures[f] = c; });

  const bcd = {
    SPACE: '000000', 1: '000001', 2: '000010', 3: '000011', 4: '000100', 5: '000101', 6: '000110', 7: '000111',
    8: '001000', 9: '001001', 0: '001010', '=': '001011', '@': '001100', ':': '001101', '>': '001110',
    '-': '100000', J: '100001', K: '100010', L: '100011', M: '100100', N: '100101', O: '100110', P: '100111',
    Q: '101000', R: '101001', $: '101011', '*': '101100', '}': '101101', ';': '101110',
    '/': '010001', S: '010010', T: '010011', U: '010100', V: '010101', W: '010110', X: '010111', Y: '011000', Z: '011001',
    ',': '011011', '%': '011100', '\\': '011110',
    '+': '110000', A: '110001', B: '110010', C: '110011', D: '110100', E: '110101', F: '110110', G: '110111', H: '111000', I: '111001',
    '.': '111011', ')': '111100', '{': '111101', '<': '111110',
  };

  const ebcdic = { ' ': '40', '.': '4B', '<': '4C', '(': '4D', '+': '4E', '&': '50', '!': '5A', $: '5B', '*': '5C', ')': '5D', ';': '5E',
    '-': '60', '/': '61', ',': '6B', '%': '6C', _: '6D', '>': '6E', '?': '6F', ':': '7A', '#': '7B', '@': '7C', "'": '7D', '=': '7E', '"': '7F' };
  'ABCDEFGHI'.split('').forEach((c, i) => (ebcdic[c] = 'C' + (i + 1)));
  'JKLMNOPQR'.split('').forEach((c, i) => (ebcdic[c] = 'D' + (i + 1)));
  'STUVWXYZ'.split('').forEach((c, i) => (ebcdic[c] = 'E' + (i + 2)));
  'abcdefghi'.split('').forEach((c, i) => (ebcdic[c] = '8' + (i + 1)));
  'jklmnopqr'.split('').forEach((c, i) => (ebcdic[c] = '9' + (i + 1)));
  'stuvwxyz'.split('').forEach((c, i) => (ebcdic[c] = 'A' + (i + 2)));
  '0123456789'.split('').forEach((c, i) => (ebcdic[c] = 'F' + i));

  /* ---------- lab 4 / 5 tables (annex) ---------- */
  const bchCodes = [
    { n: 7, m: 4, t: 1, g: '13' },
    { n: 15, m: 11, t: 1, g: '23' },
    { n: 15, m: 7, t: 2, g: '721' },
    { n: 15, m: 5, t: 3, g: '2467' },
    { n: 31, m: 26, t: 1, g: '45' },
    { n: 31, m: 21, t: 2, g: '3551' },
    { n: 31, m: 16, t: 3, g: '107657' },
    { n: 31, m: 11, t: 5, g: '5423325' },
    { n: 31, m: 6, t: 7, g: '313365047' },
    { n: 7, m: 1, t: 3, g: '177' },
    { n: 15, m: 1, t: 7, g: '77777' },
  ];
  const primitive = {
    3: ['1011', '1101'],
    4: ['10011', '11001'],
    5: ['100101', '101001', '101111', '110111', '111011', '111101'],
  };

  /* ---------- presets: the worked examples from the lab notes ---------- */
  const presets = {
    codesText: 'SOS 123',
    gray: '11010011',
    grayBack: '100110',
    pcm: { lo: -10, hi: 10, f: 10, levels: 84 },
    squeeze: ['MISSISSIPPI', 'BANANA', 'ABRACADABRA', 'ENGINEERING', 'COOPERARE'],
    hamming: [
      { label: 'Lab 3 · P1', kind: 'perfect', n: 7, seq: '1011010', r: '0100011' },
      { label: 'Lab 3 · P1 (2 errors)', kind: 'perfect', n: 7, seq: '1011010', r: '0101011' },
      { label: 'Lab 3 · P2 extended', kind: 'extended', n: 7, seq: '1011010', r: '00010111' },
      { label: 'Lab 3 · P2 shortened', kind: 'shortened', n: 7, seq: '1011010', r: '0111' },
      { label: 'Homework 2', kind: 'perfect', n: 7, seq: '000110011101001111001010', r: '1110001' },
    ],
    bchEnc: { code: 2, info: '01110111' },
    bchDec: { code: 2, r: '100100111010001' },
    rs: { k: 3, m: 3, p: 0, seq: '0011001101' },
    cyclicEnc: { g: '1011', info: '1011' },
    cyclicDec: { g: '1011', r: '1101101' },
  };

  /* ---------- formulas page ---------- */
  const formulas = [
    ['Lab 1 · representation', [
      ['Codeword length (PCM)', '2<sup>n</sup> ≥ q levels'],
      ['Nyquist', 'f<sub>s</sub> ≥ 2f'],
      ['Quantization step', 'Δ = X/q (unipolar), Δ = 2X/q (bipolar)'],
      ['Bit rate', 'Ḋ<sub>PCM</sub> = f<sub>s</sub> · n = Ṁ · Ḋ, Ḋ = ld m'],
      ['Bandwidth', 'Ṁ = 2B → B = Ḋ<sub>PCM</sub>/2 (binary)'],
      ['Gray', 'g<sub>k</sub> = b<sub>k+1</sub> ⊕ b<sub>k</sub>; b<sub>k</sub> = g<sub>k</sub> ⊕ b<sub>k+1</sub>'],
    ]],
    ['Lab 2 · compression', [
      ['Probability', 'p<sub>i</sub> = n<sub>i</sub>/N, Σp<sub>i</sub> = 1'],
      ['Average length', 'l̄ = Σ l<sub>i</sub>p<sub>i</sub>'],
      ['Entropy', 'H(S) = −Σ p<sub>i</sub> ld p<sub>i</sub>'],
      ['Minimum length', 'l̄<sub>min</sub> = H(S)/ld m'],
      ['Efficiency', 'η<sub>c</sub> = l̄<sub>min</sub>/l̄'],
      ['Compression ratio', 'R<sub>c</sub> = l<sub>u</sub>/l̄, m<sup>l<sub>u</sub></sup> ≥ M'],
      ['Bit probabilities', 'p(0) = N<sub>0</sub>/(N<sub>0</sub>+N<sub>1</sub>), N<sub>0</sub> = Σ p<sub>i</sub>l<sub>i0</sub>'],
      ['Lossless', 'H(S) = l̄ · H(X)'],
      ['Information', 'i(s<sub>i</sub>) = −ld p<sub>i</sub>, I = N · H(S)'],
    ]],
    ['Lab 3 · Hamming', [
      ['Perfect code', 'Σ<sub>i=1</sub><sup>t</sup> C<sub>n</sub><sup>i</sup> = 2<sup>k</sup> − 1 → n = 2<sup>k</sup> − 1'],
      ['Block', 'n = m + k, 2<sup>m</sup> ≥ M'],
      ['Encoding law', 'H · vᵀ = 0'],
      ['Syndrome', 'S = H · rᵀ, r = v ⊕ e'],
      ['Correction', 'd ≥ 2t + 1'],
      ['Hybrid', 'd ≥ e + t + 1, e > t'],
      ['Extended', 'n* = n + 1, k* = k + 1, m* = m, d = 4'],
      ['Length', 'blocks · n'],
    ]],
    ['Lab 4 · BCH & RS', [
      ['Block', 'n = m + k′, n = 2<sup>k</sup> − 1'],
      ['Systematic', 'v(x) = x<sup>k′</sup>i(x) + rem[x<sup>k′</sup>i(x)/g(x)]'],
      ['BCH', 'd = 2t + 1, t ≥ k′/k'],
      ['Syndromes', 'S<sub>j</sub> = r(α<sup>j</sup>), j = 1, 3, …, 2t − 1'],
      ['σ (t = 2)', 'σ<sub>1</sub> = S<sub>1</sub>, σ<sub>2</sub> = (S<sub>3</sub> + S<sub>1</sub>³)/S<sub>1</sub>'],
      ['Chien', 'Σ σ<sub>i</sub>α<sup>ij</sup> = 1 → r<sub>n−j</sub> wrong'],
      ['RS', 't = k′/2, d = 2t + 1'],
      ['RS generator', 'g(x) = Π<sub>j=0</sub><sup>2t−1</sup> (x + α<sup>p+j</sup>)'],
      ['Field', 'α<sup>n</sup> = 1 in GF(2<sup>k</sup>)'],
    ]],
    ['Lab 5 · cyclic', [
      ['Sizing', 'n = 2<sup>k</sup> − 1, n = m + k'],
      ['Algebraic', 'v(x) = x<sup>k</sup>i(x) + rem[x<sup>k</sup>i(x)/g(x)]'],
      ['Check polynomial', 'h(x) = (x<sup>n</sup> + 1)/g(x)'],
      ['Matrix method', 'S<sub>i</sub> = T·S<sub>i−1</sub> + a<sub>i</sub>·U'],
      ['Fixed state', 'x = n + (n − i − 1) → i = 2n − 1 − x'],
    ]],
    ['Channel', [
      ['Capacity', 'C = B · ld(1 + SNR)'],
      ['Error bound', 'P(E) ≤ 2<sup>−n·e(Ḋ)</sup>'],
    ]],
  ];

  /* ---------- tips: rotating facts (gadget + toasts) ---------- */
  const tips = [
    'Reed–Solomon protects CDs: a scratch wipes out whole bytes, and RS corrects characters, not single bits.',
    'Baudot has 5 bits, so only 32 codes. That is why letters and figures share them and need shift codes.',
    'In a Gray code, neighbouring values differ in exactly one bit. Rotary encoders use it so a half-turned shaft never reads garbage.',
    'Huffman gives the shortest l̄ of any symbol-by-symbol prefix code. Shannon–Fano is close but not always optimal.',
    'In a perfect Hamming code every non-zero syndrome points at exactly one bit. No syndrome is wasted.',
    'To correct t errors you need d ≥ 2t + 1. To also detect e > t errors: d ≥ e + t + 1.',
    'Shannon: C = B · ld(1 + SNR). Below that rate, errors can be made as rare as you like with good enough coding.',
    'In GF(2ᵏ), α raised to 2ᵏ − 1 is 1, so exponents reduce mod n. α⁴² in GF(16) is α¹².',
    'In GF(2), adding and subtracting are both XOR. That is why x + x = 0 in every division.',
    'BCH: t ≥ k′/k. Reed–Solomon: t = k′/2. RS gets more correction per control symbol.',
    'Cyclic code: any cyclic shift of a codeword is also a codeword.',
    'Nyquist: sample at fs ≥ 2f or the spectrum folds back on itself (aliasing).',
    'An extended Hamming code costs one extra bit and turns "silently miscorrect 2 errors" into "detect 2 errors".',
    'The syndrome depends only on the error, not on the codeword: H·rᵀ = H·eᵀ.',
    'MISSISSIPPI: Huffman needs 21 bits, a uniform 2-bit code needs 22. Small win, real win.',
  ];

  /* ---------- copy ---------- */
  const copy = {
    welcomeTitle: 'Welcome to TIT/OS',
    welcome: 'Labs 1–5 of Theory of Information Transmission, as a desktop. Each lab app is one chapter with four tabs:',
    welcomeTabs: [['🔍 In depth', 'your handwritten notes walked through step by step, with the reason behind every line'], ['⚡ Quick revision', 'the theory and formulas in order, with the worked examples, for revising'], ['🧮 Solver', 'type your own numbers and get the full working'], ['🎯 Practice', 'random exam-style questions, checked for you'], ['📄 PDFs', 'your handwritten notes and the lab guides for that lab']],
    welcomeOrder: 'Suggested order: learn a lab in In depth, revise it in Quick revision, check yourself in Practice, use the Solver when an answer does not match. LIBRARY has every PDF in one place.',
    welcomeTip: 'Progress is saved in this browser. Start menu → Backup to move it somewhere else.',
    practiceEmpty: 'No attempts yet. Pick a lab and try a few.',
    allDone: 'Solid. Next one is already loaded.',
    wrong: 'Not quite. Open the working and compare step by step.',
    pipeIntro: 'Type a short message. It gets Huffman-coded, then protected with Hamming(7,4). Click any bubble in the pipe to flip that bit, then decode.',
    pipeOk: '✨ Delivered intact. Every block had at most one flipped bit, so the syndrome found and fixed it.',
    pipeClean: 'Clean channel. Flip a few bubbles and decode again.',
    pipeBroken: 'Message damaged. At least one block got two or more flips: Hamming(7,4) only fixes one, so it "corrected" the wrong bit.',
    resetConfirm: 'Clear all practice progress? This cannot be undone (export a backup first if you want it).',
  };

  TIT.data = {
    images, apps, labs, formulas, tips, copy, presets,
    tables: { morse, baudot, bcd, ebcdic, bchCodes, primitive },
  };
})();
