/* ERP Implementation Dashboard: login, home and KPI screens (runs after app.js) */
(function () {
  'use strict';

  var KEY = 'erp.auth', BRAND_KEY = 'erp.brand';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var isNum = function (v) { return typeof v === 'number' && isFinite(v); };
  var portal = $('portal'), dash = $('dash');

  /* ---------- the five ERP Division KPIs (from the KPI sheet) ---------- */
  var KPIS = [
    { no: 1, name: 'ERP System Uptime', icon: 'pulse',
      objective: 'Ensure the ERP system is available for all departments without interruption.',
      specific: 'Measure the percentage of time the ERP system is operational.',
      formula: 'System Uptime % = (Total System Available Time ÷ Total System Time) × 100',
      why: 'Higher system uptime ensures smooth operations in production, sales, purchasing and dispatch.',
      target: '≥ 99%', status: 'Not actively monitored', note: 'Data can be retrieved from system records', tone: 'risk' },
    { no: 2, name: 'ERP Issue Resolution Time', icon: 'clock',
      objective: 'Improve support efficiency by resolving ERP issues faster.',
      specific: 'Measure the average time taken to resolve ERP user issues.',
      formula: 'Average Resolution Time = Total Time Taken to Resolve Issues ÷ Total Number of Issues',
      why: 'Quick issue resolution prevents delays in operations and improves user productivity.',
      target: 'Within agreed SLA', status: 'Trackable', note: 'Through the Issue Register', tone: 'warn' },
    { no: 3, name: 'ERP User Adoption Rate', icon: 'users',
      objective: 'Increase the number of employees actively using the ERP system instead of manual processes.',
      specific: 'Measure the percentage of assigned users who actively use the ERP system for daily operations.',
      formula: 'ERP User Adoption Rate % = (Active ERP Users ÷ Total ERP Users) × 100',
      why: 'Higher ERP usage improves data accuracy and reduces manual work across departments.',
      target: '≥ 95%', status: 'Ready for assessment', note: 'Through the MIS "In use" data', tone: 'good', live: 'inUse' },
    { no: 4, name: 'ERP Data Accuracy Rate', icon: 'shield',
      objective: 'Improve the reliability of ERP data across departments.',
      specific: 'Measure the percentage of correct data recorded in ERP.',
      formula: 'Data Accuracy % = (Correct Records ÷ Total Records Checked) × 100',
      why: 'Accurate data helps management make correct business decisions.',
      target: '≥ 98%', status: 'Measurable', note: 'Records can be sampled and checked', tone: 'info' },
    { no: 5, name: 'ERP Process Automation', icon: 'gear',
      objective: 'Increase automation of manual processes through ERP.',
      specific: 'Track the number of business processes automated using ERP.',
      formula: 'Number of Processes Automated per Year',
      why: 'Automation improves efficiency and reduces manual errors.',
      target: 'More every year', status: 'Almost there', note: 'At the MIS Dashboard', tone: 'warn' }
  ];

  var ICONS = {
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    caps: '<path d="M12 4 4 12h4.5v4h7v-4H20z"/><path d="M8.5 20h7"/>'
  };
  var icon = function (n, cls) { return '<svg class="' + (cls || 'pt-ic') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; };

  /* ---------- session ---------- */
  function getAuth() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || 'null');
      if (a && a.token && a.expires > Date.now()) return a;
    } catch (e) {}
    return null;
  }
  function setAuth(a, remember) {
    clearAuth();
    try { (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }
  function clearAuth() { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {} }

  window.ERP_AUTH = {
    token: function () { var a = getAuth(); return a ? a.token : ''; },
    expired: function () {
      if (!getAuth() && portal.querySelector('.pt-login')) return;           // already on the login screen
      clearAuth(); route('Your session has ended. Please sign in again.');
    }
  };

  /* ---------- brand (name + logo), remembered so the login screen shows it at once ---------- */
  var brand = { name: 'Imo Chicken & Agro (Pvt) Ltd.', logo: '' };
  try { var b0 = JSON.parse(localStorage.getItem(BRAND_KEY) || 'null'); if (b0) brand = b0; } catch (e) {}
  function fetchBrand() {
    if (window.__MOCK__ || !window.ERP || !/^https:/.test(window.ERP.url)) return;
    fetch(window.ERP.url + '?brand=only', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.brand) return;
      brand = { name: d.brand.name || brand.name, logo: d.brand.logo || d.brand.logoUrl || '' };
      try { localStorage.setItem(BRAND_KEY, JSON.stringify(brand)); } catch (e) {}
      document.querySelectorAll('[data-pt-logo]').forEach(function (el) { el.innerHTML = logoHtml(); });
      document.querySelectorAll('[data-pt-company]').forEach(function (el) { el.textContent = brand.name; });
    }).catch(function () {});
  }
  function logoHtml() { return brand.logo ? '<img src="' + esc(brand.logo) + '" alt="' + esc(brand.name) + ' logo">' : '<span class="pt-logo-txt">Imo</span>'; }

  /* ---------- routing: login | #home | #kpis | #dashboard ---------- */
  function show(view) {
    var isDash = view === 'dashboard';
    dash.hidden = !isDash;
    portal.hidden = isDash;
    document.body.classList.toggle('pt-locked', !isDash);
    if (isDash) {
      window.scrollTo(0, 0);
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);    // charts measure their size when visible
    }
  }
  function route(msg) {
    if (!getAuth()) { renderLogin(msg); show('login'); return; }
    if (window.ERP) window.ERP.start();
    var h = (location.hash || '').replace('#', '');
    if (h === 'dashboard') show('dashboard');
    else if (h === 'kpis') { renderKpis(); show('kpis'); }
    else { renderHome(); show('home'); }
  }
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
  window.addEventListener('hashchange', function () { route(); });

  /* ---------- login screen ---------- */
  var ORBIT = ['Finance', 'Sales', 'Production', 'Farms', 'Stores', 'QA', 'Procurement', 'HR', 'Live Bird', 'Feed Mill'];
  function renderLogin(msg) {
    var nodes = ORBIT.map(function (n, i) {
      var a = i / ORBIT.length * 360;
      return '<span class="pt-node" style="--a:' + a + 'deg;--d:' + (i * -1.3) + 's"><i><b>' + esc(n) + '</b></i></span>';
    }).join('');
    portal.innerHTML =
      '<section class="pt-login" aria-label="Sign in">' +
        '<div class="pt-aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="pt-gridbg" aria-hidden="true"></div>' +
        '<div class="pt-side">' +
          '<div class="pt-brandrow"><div class="pt-logo" data-pt-logo>' + logoHtml() + '</div><div><div class="pt-eyebrow" data-pt-company>' + esc(brand.name) + '</div><div class="pt-dept">MIS Department</div></div></div>' +
          '<div class="pt-orbit" aria-hidden="true"><div class="pt-ring r1"></div><div class="pt-ring r2"></div><div class="pt-ring r3"></div>' +
            '<div class="pt-core"><b>ERP</b><small>17 departments</small></div><div class="pt-spin">' + nodes + '</div></div>' +
          '<h1 class="pt-hero">ERP Implementation<br><span>Progress</span></h1>' +
          '<p class="pt-tag">Live rollout progress, department task breakdown and ERP Division KPIs in one place.</p>' +
        '</div>' +
        '<div class="pt-formwrap">' +
          '<form class="pt-card" id="pt-form" novalidate autocomplete="on">' +
            '<div class="pt-card-glow" aria-hidden="true"></div>' +
            '<div class="pt-lockbadge">' + icon('lock') + '</div>' +
            '<h2>Welcome back</h2><p class="pt-sub">Sign in to open the dashboard</p>' +
            '<label class="pt-field"><span class="pt-fi">' + icon('user') + '</span><input id="pt-user" name="username" autocomplete="username" required placeholder=" " spellcheck="false"><em>Username</em></label>' +
            '<label class="pt-field"><span class="pt-fi">' + icon('lock') + '</span><input id="pt-pass" name="password" type="password" autocomplete="current-password" required placeholder=" "><em>Password</em>' +
              '<button type="button" class="pt-eye" id="pt-eye" aria-label="Show password">' + icon('eye') + '</button></label>' +
            '<div class="pt-caps" id="pt-caps" hidden>' + icon('caps') + 'Caps Lock is on</div>' +
            '<div class="pt-row"><label class="pt-switch"><input type="checkbox" id="pt-remember"><span></span>Keep me signed in</label></div>' +
            '<div class="pt-err" id="pt-err" role="alert"' + (msg ? '' : ' hidden') + '>' + esc(msg || '') + '</div>' +
            '<button type="submit" class="pt-go" id="pt-go"><span>Sign in</span>' + icon('arrow') + '<i class="pt-spinner" aria-hidden="true"></i></button>' +
            '<div class="pt-foot">' + icon('shield') + 'Secure access · authorised users only</div>' +
          '</form>' +
        '</div>' +
      '</section>';

    var user = $('pt-user'), pass = $('pt-pass'), err = $('pt-err'), go_ = $('pt-go'), form = $('pt-form');
    setTimeout(function () { user.focus(); }, 50);
    $('pt-eye').addEventListener('click', function () {
      var on = pass.type === 'password';
      pass.type = on ? 'text' : 'password';
      this.innerHTML = icon(on ? 'eyeoff' : 'eye');
      this.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
      pass.focus();
    });
    var caps = function (e) { if (e.getModifierState) $('pt-caps').hidden = !e.getModifierState('CapsLock'); };
    pass.addEventListener('keyup', caps); pass.addEventListener('keydown', caps);
    var fail = function (m) {
      err.textContent = m; err.hidden = false;
      form.classList.remove('pt-shake'); void form.offsetWidth; form.classList.add('pt-shake');
      go_.classList.remove('busy'); go_.disabled = false;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = user.value.trim(), p = pass.value, remember = $('pt-remember').checked;
      if (!u || !p) { fail('Enter your username and password.'); (u ? pass : user).focus(); return; }
      err.hidden = true; go_.classList.add('busy'); go_.disabled = true;
      var done = function (d) {
        if (!d || !d.token) { fail((d && d.error) || 'Could not sign in.'); pass.select(); return; }
        setAuth({ token: d.token, expires: d.expires }, remember);
        portal.querySelector('.pt-login').classList.add('pt-out');
        setTimeout(function () { if (location.hash && location.hash !== '#') route(); else go('home'); }, 380);
      };
      if (window.__MOCK__) { setTimeout(function () { done({ token: 'mock', expires: Date.now() + 36e5 }); }, 500); return; }   // offline test copy only
      fetch(window.ERP.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ user: u, pass: p, remember: remember }) })
        .then(function (r) { return r.json(); })
        .then(done)
        .catch(function () { fail('Could not reach the server. Check the connection and try again.'); });
    });
  }

  /* ---------- shared top bar for home / KPI screens ---------- */
  function topbar(crumb) {
    return '<header class="pt-top">' +
      '<div class="pt-brandrow"><div class="pt-logo sm" data-pt-logo>' + logoHtml() + '</div>' +
        '<div><div class="pt-eyebrow" data-pt-company>' + esc(brand.name) + '</div><div class="pt-title">ERP Implementation Progress' + (crumb ? '<span> / ' + esc(crumb) + '</span>' : '') + '</div></div></div>' +
      '<div class="pt-actions">' +
        (crumb ? '<button type="button" class="pt-btn" data-go="home">' + icon('home') + 'Home</button>' : '') +
        '<button type="button" class="pt-btn" data-theme-toggle>◐ ' + (document.documentElement.getAttribute('data-theme') === 'dark' ? 'Light' : 'Dark') + '</button>' +
        '<button type="button" class="pt-btn ghost" data-logout>' + icon('out') + 'Log out</button>' +
      '</div></header>';
  }
  function greeting() {
    var h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }
  function gaugeSvg(v) {
    var n = isNum(v) ? Math.max(0, Math.min(100, v)) : 0;
    return '<svg viewBox="0 0 200 112" class="pt-gauge"><defs><linearGradient id="ptg" x1="0" x2="1"><stop offset="0" stop-color="#ef4444"/><stop offset=".55" stop-color="#f59e0b"/><stop offset="1" stop-color="#22c55e"/></linearGradient></defs>' +
      '<path d="M16 100 A84 84 0 0 1 184 100" class="pt-g-track"/><path d="M16 100 A84 84 0 0 1 184 100" class="pt-g-val" stroke="url(#ptg)" pathLength="100" stroke-dasharray="' + n + ' 100"/></svg>';
  }

  /* ---------- home ---------- */
  function renderHome() {
    var s = window.ERP && window.ERP.summary ? window.ERP.summary() : null;
    var big = s && isNum(s.overall) ? Math.round(s.overall) + '%' : '<span class="pt-shim"></span>';
    var mini = function (label, v, c) { return '<div class="pt-mini"><span>' + label + '</span><b style="color:' + c + '">' + (s && isNum(v) ? Math.round(v) + '%' : '–') + '</b><i><s style="width:' + (s && isNum(v) ? Math.max(2, v) : 0) + '%;background:' + c + '"></s></i></div>'; };
    var d = new Date();
    portal.innerHTML =
      '<section class="pt-page pt-home">' + topbar('') +
        '<div class="pt-hello"><div><div class="pt-date">' + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</div>' +
          '<h1>' + greeting() + '</h1><p>Choose where you would like to go.</p></div></div>' +
        '<div class="pt-choices">' +
          '<button type="button" class="pt-choice c-kpi" data-go="kpis">' +
            '<div class="pt-ch-head"><span class="pt-ch-ic">' + icon('target') + '</span><span class="pt-ch-tag">5 KPIs</span></div>' +
            '<h2>ERP Division KPIs</h2><p>Objectives, SMART measures and targets for the ERP Department.</p>' +
            '<ol class="pt-kpilist">' + KPIS.map(function (k) { return '<li><span class="pt-dot t-' + k.tone + '"></span>' + esc(k.name) + '<em>' + esc(k.status) + '</em></li>'; }).join('') + '</ol>' +
            '<span class="pt-open">Open KPIs ' + icon('arrow') + '</span>' +
          '</button>' +
          '<button type="button" class="pt-choice c-dash" data-go="dashboard">' +
            '<div class="pt-ch-head"><span class="pt-ch-ic">' + icon('grid') + '</span><span class="pt-ch-tag">' + (s ? s.depts + ' departments' : 'Live') + '</span></div>' +
            '<h2>Department Dashboard</h2><p>Executive summary, weekly tracker, scope documents and task breakdown.</p>' +
            '<div class="pt-dashmeter"><div class="pt-gwrap">' + gaugeSvg(s && s.overall) + '<div class="pt-gnum">' + big + '<small>Overall progress' + (s && s.week ? ' · ' + esc(s.week) : '') + '</small></div></div>' +
              '<div class="pt-minis">' + mini('Availability', s && s.avail, '#14b8a6') + mini('Functionality', s && s.func, '#f59e0b') + mini('In use', s && s.inUse, '#3b82f6') + '</div></div>' +
            '<span class="pt-open">Open dashboard ' + icon('arrow') + '</span>' +
          '</button>' +
        '</div>' +
      '</section>';
  }

  /* ---------- KPI screen ---------- */
  function renderKpis() {
    var s = window.ERP && window.ERP.summary ? window.ERP.summary() : null;
    var cards = KPIS.map(function (k) {
      var live = '';
      if (k.live) {
        var v = s ? s[k.live] : null;
        live = '<div class="pt-live"><div class="pt-live-h"><span>Current "In use" (MIS)</span><b>' + (isNum(v) ? Math.round(v) + '%' : '…') + '</b></div>' +
          '<i><s style="width:' + (isNum(v) ? Math.max(2, v) : 0) + '%"></s><u style="left:95%"></u></i><small>Marker = 95% target</small></div>';
      } else {
        live = '<div class="pt-live empty"><span>Data collection not started yet</span></div>';
      }
      return '<article class="pt-kpi k' + k.no + '">' +
        '<div class="pt-kpi-h"><span class="pt-kpi-no">' + k.no + '</span><span class="pt-kpi-ic">' + icon(k.icon) + '</span>' +
          '<span class="pt-status t-' + k.tone + '"><span class="pt-dot t-' + k.tone + '"></span>' + esc(k.status) + '</span></div>' +
        '<h3>' + esc(k.name) + '</h3>' +
        '<p class="pt-obj">' + esc(k.objective) + '</p>' +
        '<div class="pt-meta"><div><span>Specific</span>' + esc(k.specific) + '</div></div>' +
        '<div class="pt-formula"><span>Measurable</span><code>' + esc(k.formula) + '</code></div>' +
        '<div class="pt-kpi-f"><div class="pt-target"><span>Target</span><b>' + esc(k.target) + '</b></div><div class="pt-src"><span>Data source</span>' + esc(k.note) + '</div></div>' +
        live +
        '<p class="pt-why">' + esc(k.why) + '</p>' +
      '</article>';
    }).join('');
    portal.innerHTML =
      '<section class="pt-page pt-kpis">' + topbar('ERP Division KPIs') +
        '<div class="pt-kpihead"><div><h1>ERP Division KPIs</h1><p>Five key performance indicators with their objectives and measurement criteria. Figures will appear here as each KPI’s data is collected.</p></div>' +
          '<div class="pt-legend"><span><span class="pt-dot t-good"></span>Ready</span><span><span class="pt-dot t-info"></span>Measurable</span><span><span class="pt-dot t-warn"></span>In progress</span><span><span class="pt-dot t-risk"></span>Not monitored</span></div></div>' +
        '<div class="pt-kpigrid">' + cards + '</div>' +
      '</section>';
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.getAttribute('data-go')); return; }
    if (e.target.closest('[data-logout]')) { clearAuth(); history.replaceState(null, '', location.pathname + location.search); route(); return; }
    if (e.target.closest('[data-theme-toggle]')) { var t = $('theme'); if (t) t.click(); route(); }
  });
  var hb = $('home-btn'); if (hb) hb.addEventListener('click', function () { go('home'); });
  document.addEventListener('erp:data', function () {
    var h = (location.hash || '').replace('#', '');
    if (!getAuth() || h === 'dashboard') return;
    if (h === 'kpis') renderKpis(); else renderHome();
    var pg = portal.querySelector('.pt-page'); if (pg) pg.classList.add('pt-still');   // data refresh: no fade-in again
  });

  fetchBrand();
  route();
})();
