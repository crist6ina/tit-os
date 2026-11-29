/* os.js: the desktop. Windows, taskbar, start menu, gadgets, storage, toasts. */
(function () {
  const TIT = (window.TIT = window.TIT || {});
  const D = TIT.data;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  TIT.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  TIT.$ = $; TIT.$$ = $$;

  /* ---------- storage ---------- */
  const KEY = 'tit-os-v1';
  const blank = () => ({ v: 1, labs: { 1: { ok: 0, n: 0 }, 2: { ok: 0, n: 0 }, 3: { ok: 0, n: 0 }, 4: { ok: 0, n: 0 }, 5: { ok: 0, n: 0 } }, streak: 0, best: 0, seenWelcome: false, history: [] });
  const store = {
    s: null,
    load() {
      try { this.s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
      catch (e) { this.s = blank(); }
      for (const k of [1, 2, 3, 4, 5]) this.s.labs[k] = Object.assign({ ok: 0, n: 0 }, this.s.labs[k]);
      return this.s;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) { /* private mode */ } emit(); },
    record(lab, ok) {
      const L = this.s.labs[lab]; L.n++; if (ok) L.ok++;
      this.s.streak = ok ? this.s.streak + 1 : 0;
      this.s.best = Math.max(this.s.best, this.s.streak);
      this.s.history = [...this.s.history, { lab, ok, t: Date.now() }].slice(-40);
      this.save();
    },
    reset() { const seen = this.s.seenWelcome; this.s = blank(); this.s.seenWelcome = seen; this.save(); },
    exportFile() {
      const blob = new Blob([JSON.stringify(this.s, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `tit-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    importFile(file) {
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const data = JSON.parse(fr.result);
          if (!data || typeof data.labs !== 'object') throw new Error('bad');
          this.s = Object.assign(blank(), data);
          for (const k of [1, 2, 3, 4, 5]) {
            const l = this.s.labs[k] || {};
            this.s.labs[k] = { ok: Math.max(0, +l.ok || 0), n: Math.max(0, +l.n || 0) };
          }
          this.save();
          toast('📥', 'Backup restored.');
        } catch (e) { toast('⚠️', 'That file is not a TIT/OS backup.'); }
      };
      fr.readAsText(file);
    },
  };
  TIT.store = store;
  const listeners = [];
  const emit = () => listeners.forEach((f) => f(store.s));
  TIT.onStore = (f) => listeners.push(f);

  /* ---------- toasts ---------- */
  function toast(icon, msg, ms = 3800) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span class="toast-ic">${icon}</span><span>${msg}</span>`;
    $('#toasts').appendChild(t);
    requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, ms);
  }
  TIT.toast = toast;

  /* ---------- windows ---------- */
  const wins = new Map();
  let z = 10, cascade = 0;
  const isPhone = () => window.matchMedia('(max-width: 760px)').matches;
  const meta = (id) => D.apps.find((a) => a.id === id) || TIT.extraApps[id];
  TIT.extraApps = {
    welcome: { id: 'welcome', file: 'WELCOME.TXT', name: 'Welcome', icon: '👋', w: 560 },
  };

  function open(id, opts = {}) {
    if (wins.has(id)) {
      const w = wins.get(id);
      w.el.classList.remove('minimized');
      focus(id);
      if (opts.tab && w.api && w.api.tab) w.api.tab(opts.tab);
      return w;
    }
    const m = meta(id);
    if (!m) return null;
    const el = document.createElement('section');
    el.className = 'win';
    el.dataset.id = id;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', m.name);
    el.innerHTML = `
      <header class="titlebar">
        <div class="lights">
          <button class="light l-close" title="Close" aria-label="Close"></button>
          <button class="light l-min" title="Minimize" aria-label="Minimize"></button>
          <button class="light l-max" title="Maximize" aria-label="Maximize"></button>
        </div>
        <span class="wtitle">${m.icon} ${m.file}</span>
        <span class="wsub">${m.name}</span>
      </header>
      <div class="wbody"></div>`;
    const area = $('#windows').getBoundingClientRect();
    const W = Math.min(m.w || 860, area.width - 24);
    const Hh = Math.min(m.h || 640, area.height - 24);
    const off = (cascade++ % 6) * 28;
    el.style.width = W + 'px';
    el.style.height = Hh + 'px';
    el.style.left = Math.max(8, Math.min(area.width - W - 8, (area.width - W) / 2 - 90 + off)) + 'px';
    el.style.top = Math.max(8, Math.min(area.height - Hh - 8, 24 + off)) + 'px';
    $('#windows').appendChild(el);
    const w = { id, el, m, api: null };
    wins.set(id, w);
    el.addEventListener('pointerdown', () => focus(id));
    $('.l-close', el).onclick = (e) => { e.stopPropagation(); close(id); };
    $('.l-min', el).onclick = (e) => { e.stopPropagation(); el.classList.add('minimized'); renderTasks(); };
    $('.l-max', el).onclick = (e) => { e.stopPropagation(); el.classList.toggle('max'); };
    $('.titlebar', el).ondblclick = (e) => { if (!e.target.closest('.light')) el.classList.toggle('max'); };
    drag(el);
    const app = TIT.apps[id];
    if (app) w.api = app($('.wbody', el), opts) || null;
    focus(id);
    requestAnimationFrame(() => el.classList.add('in'));
    return w;
  }
  function close(id) {
    const w = wins.get(id);
    if (!w) return;
    if (w.api && w.api.destroy) w.api.destroy();
    w.el.classList.remove('in');
    w.el.classList.add('out');
    setTimeout(() => w.el.remove(), 180);
    wins.delete(id);
    renderTasks();
  }
  function focus(id) {
    const w = wins.get(id);
    if (!w) return;
    $$('.win').forEach((x) => x.classList.remove('active'));
    w.el.classList.add('active');
    w.el.style.zIndex = ++z;
    renderTasks();
  }
  function drag(el) {
    const bar = $('.titlebar', el);
    let sx, sy, ox, oy, on = false;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.light') || isPhone() || el.classList.contains('max')) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop;
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!on) return;
      const area = $('#windows').getBoundingClientRect();
      el.style.left = Math.max(-el.offsetWidth + 120, Math.min(area.width - 120, ox + e.clientX - sx)) + 'px';
      el.style.top = Math.max(0, Math.min(area.height - 40, oy + e.clientY - sy)) + 'px';
    });
    bar.addEventListener('pointerup', () => (on = false));
  }
  TIT.os = { open, close, focus, wins };

  /* ---------- taskbar ---------- */
  function renderTasks() {
    const top = [...wins.values()].sort((a, b) => (+b.el.style.zIndex) - (+a.el.style.zIndex))[0];
    $('#tasks').innerHTML = [...wins.values()].map((w) => `
      <button class="task ${w === top && !w.el.classList.contains('minimized') ? 'on' : ''}" data-id="${w.id}" title="${w.m.name}">
        <span>${w.m.icon}</span><span class="task-l">${w.m.file}</span>
      </button>`).join('');
  }
  function clock() {
    const d = new Date();
    $('#clock').textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    $('#clock').title = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
  }

  /* ---------- start menu ---------- */
  function renderStart() {
    $('#startmenu').innerHTML = `
      <div class="sm-head"><span class="sm-orb">✦</span><span><b>TIT/OS</b><small>Theory of Information Transmission</small></span></div>
      <div class="sm-cols">
        <div class="sm-list">
          ${D.apps.map((a) => `<button class="sm-item" data-open="${a.id}"><span class="sm-ic">${a.icon}</span><span><b>${a.name}</b><small>${a.blurb}</small></span></button>`).join('')}
        </div>
        <div class="sm-side">
          <button class="sm-link" data-act="export">💾 Backup progress</button>
          <button class="sm-link" data-act="import">📥 Restore backup</button>
          <button class="sm-link" data-act="reset">🧹 Reset progress</button>
          <button class="sm-link" data-act="welcome">👋 Welcome</button>
          <button class="sm-link" data-act="tidy">🪟 Close all windows</button>
        </div>
      </div>`;
  }
  function toggleStart(force) {
    const sm = $('#startmenu');
    const show = force !== undefined ? force : sm.hidden;
    sm.hidden = !show;
    $('#orb').setAttribute('aria-expanded', String(show));
  }

  /* ---------- desktop icons + gadgets ---------- */
  function renderIcons() {
    $('#icons').innerHTML = D.apps.map((a) => `
      <button class="icon" data-open="${a.id}" title="${a.blurb}">
        <span class="icon-b">${a.icon}</span>
        <span class="icon-l">${a.file}</span>
      </button>`).join('');
  }
  let tipIdx = Math.floor(Math.random() * D.tips.length);
  function renderGadgets() {
    const s = store.s;
    const bars = [1, 2, 3, 4, 5].map((k) => {
      const L = s.labs[k];
      const pct = L.n ? Math.round((100 * L.ok) / L.n) : 0;
      const tone = !L.n ? '' : pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low';
      return `<button class="g-row" data-drill="${k}" title="Practice lab ${k}">
        <span class="g-lab">L${k}</span>
        <span class="bar ${tone}"><i style="width:${L.n ? Math.max(6, pct) : 0}%"></i></span>
        <span class="g-num">${L.n ? `${L.ok}/${L.n}` : '—'}</span>
      </button>`;
    }).join('');
    $('#gadgets').innerHTML = `
      <div class="gadget">
        <div class="g-title">READINESS</div>
        ${bars}
        <div class="g-foot">Streak ${s.streak} · best ${s.best}</div>
      </div>
      <div class="gadget tipg">
        <div class="g-title">DID YOU KNOW</div>
        <p id="tip">${D.tips[tipIdx]}</p>
        <button class="mini" id="nexttip">Next fact ›</button>
      </div>
      <div class="gadget">
        <div class="g-title">QUICK START</div>
        <button class="aqua small wide" data-open="drill">🎯 Mixed practice</button>
        <button class="aqua green small wide" data-open="pipe">🫧 Open the pipe</button>
      </div>`;
  }
  function nextTip() {
    tipIdx = (tipIdx + 1) % D.tips.length;
    const p = $('#tip');
    if (p) { p.classList.remove('fade'); void p.offsetWidth; p.textContent = D.tips[tipIdx]; p.classList.add('fade'); }
  }

  /* ---------- bubbles ---------- */
  function bubbles() {
    const box = $('#bubbles');
    let h = '';
    for (let i = 0; i < 16; i++) {
      const s = 14 + Math.random() * 46;
      h += `<span class="bub" style="--s:${s}px;--x:${Math.random() * 100}%;--d:${14 + Math.random() * 18}s;--delay:${-Math.random() * 30}s;--drift:${(Math.random() * 80 - 40).toFixed(0)}px"></span>`;
    }
    box.innerHTML = h;
  }

  /* ---------- boot ---------- */
  function boot() {
    store.load();
    document.documentElement.style.setProperty('--wall', `url("${D.images.sky.url}")`);
    renderIcons(); renderGadgets(); renderStart(); bubbles(); clock();
    setInterval(clock, 15000);
    setInterval(nextTip, 16000);
    TIT.onStore(renderGadgets);

    document.addEventListener('click', (e) => {
      const o = e.target.closest('[data-open]');
      if (o) { open(o.dataset.open); toggleStart(false); return; }
      const dr = e.target.closest('[data-drill]');
      if (dr) { open('drill', { lab: +dr.dataset.drill }); if (TIT.os.wins.get('drill')?.api?.setLab) TIT.os.wins.get('drill').api.setLab(+dr.dataset.drill); return; }
      const t = e.target.closest('.task');
      if (t) {
        const w = wins.get(t.dataset.id);
        const isTop = t.classList.contains('on');
        if (isTop) { w.el.classList.add('minimized'); renderTasks(); } else { w.el.classList.remove('minimized'); focus(t.dataset.id); }
        return;
      }
      if (e.target.closest('#nexttip')) { nextTip(); return; }
      const act = e.target.closest('[data-act]');
      if (act) {
        toggleStart(false);
        const a = act.dataset.act;
        if (a === 'export') { store.exportFile(); toast('💾', 'Backup saved to your downloads.'); }
        if (a === 'import') $('#importer').click();
        if (a === 'reset' && confirm(D.copy.resetConfirm)) { store.reset(); toast('🧹', 'Progress cleared.'); }
        if (a === 'welcome') open('welcome');
        if (a === 'tidy') [...wins.keys()].forEach(close);
        return;
      }
      if (e.target.closest('#orb')) { toggleStart(); return; }
      if (!e.target.closest('#startmenu')) toggleStart(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleStart(false);
    });
    $('#importer').addEventListener('change', (e) => { if (e.target.files[0]) store.importFile(e.target.files[0]); e.target.value = ''; });

    if (!store.s.seenWelcome) {
      open('welcome');
      store.s.seenWelcome = true; store.save();
    }
  }
  TIT.boot = boot;
})();
