/* ERP Implementation Dashboard: login screen (runs after app.js) */
(function () {
  'use strict';

  // LOGIN ON/OFF. false = the dashboard opens straight away, with no login screen and no Log out button.
  // To turn the login back on: set this to true here AND set LOGIN_REQUIRED = true in Code.gs (then redeploy it).
  var LOGIN_REQUIRED = false;
  // WELCOME SCREEN. While the login is off, show the login page as a welcome screen (no username / password):
  // one Sign in button opens the dashboard. Shown every time the page is opened or refreshed. Set to false to skip it.
  var WELCOME_SCREEN = true, entered = false;
  var welcomed = function () { return entered; };

  var KEY = 'erp.auth', BRAND_KEY = 'erp.brand';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var isNum = function (v) { return typeof v === 'number' && isFinite(v); };
  var portal = $('portal'), dash = $('dash');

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
      if (!LOGIN_REQUIRED) return;
      if (!getAuth() && portal.querySelector('.lg')) return;           // already on the login screen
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
      setFavicon(brand.logo);
    }).catch(function () {});
  }
  /* Browser-tab icon: the same logo, fitted (not stretched) into a square. */
  function setFavicon(src) {
    if (!src) return;
    var put = function (href) {
      var l = document.getElementById('fav') || document.createElement('link');
      l.id = 'fav'; l.rel = 'icon'; l.href = href; if (!l.parentNode) document.head.appendChild(l);
      var a = document.getElementById('fav-apple') || document.createElement('link');
      a.id = 'fav-apple'; a.rel = 'apple-touch-icon'; a.href = href; if (!a.parentNode) document.head.appendChild(a);
    };
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      try {
        var N = 128, c = document.createElement('canvas'); c.width = c.height = N;
        var k = Math.min(N / img.naturalWidth, N / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
        c.getContext('2d').drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
        put(c.toDataURL('image/png'));
      } catch (e) { put(src); }
    };
    img.onerror = function () { put(src); };
    img.src = src;
  }
  setFavicon(brand.logo);
  function logoHtml() { return brand.logo ? '<img src="' + esc(brand.logo) + '" alt="' + esc(brand.name) + ' logo">' : '<span class="pt-logo-txt">Imo</span>'; }

  /* ---------- routing: login screen until signed in, then the dashboard ---------- */
  function route(msg) {
    var signedIn = LOGIN_REQUIRED ? !!getAuth() : (!WELCOME_SCREEN || welcomed());
    document.querySelectorAll('[data-logout]').forEach(function (b) { b.hidden = !LOGIN_REQUIRED; });
    dash.hidden = !signedIn;
    portal.hidden = signedIn;
    document.body.classList.toggle('pt-locked', !signedIn);
    if (!signedIn) { renderLogin(msg); return; }
    portal.innerHTML = '';
    if (window.ERP) window.ERP.start();
    window.scrollTo(0, 0);
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);    // charts measure their size when visible
  }

  /* Sign-in exit: the welcome card lifts and fades, the background dissolves, the dashboard fades in underneath. */
  function openDoors(host) {
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !host) { host && host.classList.add('lg-out'); setTimeout(function () { route(); }, 520); return; }
    var shot = null, cv = host.querySelector('canvas');
    try { if (cv) shot = cv.toDataURL('image/png'); } catch (e) {}
    var wrap = document.createElement('div');
    wrap.className = 'lg-exit'; wrap.setAttribute('aria-hidden', 'true');
    [0].forEach(function () {
      var d = wrap;
      var c = host.cloneNode(true);
      c.classList.remove('lg-out');
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
      var cc = c.querySelector('canvas');
      if (cc) {
        if (shot) { var im = new Image(); im.src = shot; im.className = cc.className; cc.parentNode.replaceChild(im, cc); }
        else cc.parentNode.removeChild(cc);
      }
      d.appendChild(c);
    });
    document.body.appendChild(wrap);
    route();                                           // dashboard is ready underneath
    dash.classList.remove('dash-in'); void dash.offsetWidth; dash.classList.add('dash-in');
    requestAnimationFrame(function () { requestAnimationFrame(function () { wrap.classList.add('go'); }); });
    setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); dash.classList.remove('dash-in'); }, 1200);
  }

  /* HUD clock on the welcome screen */
  (function tick() {
    var el = document.querySelector('[data-lg-clock]');
    if (el) {
      var d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
      el.textContent = d.getDate() + ' ' + ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()] + ' ' + d.getFullYear() + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    }
    setTimeout(tick, 1000);
  })();

  /* ---------- login screen ---------- */
  ICONS.sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  ICONS.moon = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';
  var isDark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };

  /* Background: a landscape of data points (rolling hills).
     Moving the mouse shifts the view; moving or clicking sends a ripple through the hills. */
  function snapHtml() {
    var v; try { v = JSON.parse(localStorage.getItem('erp.snap') || 'null'); } catch (e) { v = null; }
    if (!v || v.o == null) return '';
    var o = Math.round(v.o), C = 2 * Math.PI * 26, zc = o >= 90 ? '#10b981' : o >= 50 ? '#f59e0b' : '#ef4444';
    var tm = new Date(v.t), when = tm.toDateString() === new Date().toDateString() ? tm.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : tm.getDate() + ' ' + tm.toLocaleString('en', { month: 'short' });
    var tile = function (n, label, cls) { return n == null ? '' : '<div class="lg-st ' + (cls || '') + '"><b data-lg-count="' + n + '">0</b><span>' + label + '</span></div>'; };
    return '<div class="lg-snap">' +
      '<div class="lg-ring" style="--zc:' + zc + '"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="lg-rt"/><circle cx="32" cy="32" r="26" class="lg-rf" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + C.toFixed(1) + '" data-lg-ring="' + (C * (1 - o / 100)).toFixed(1) + '"/></svg><div><b data-lg-count="' + o + '" data-lg-pct="1">0</b><span>Overall</span></div></div>' +
      '<div class="lg-sts">' + tile(v.d, 'Departments') + tile(v.i, 'Open issues', 'is-i') + tile(v.n + (v.od || 0), 'Due · 7 days', (v.od ? 'is-od' : 'is-up')) + '</div>' +
      '<div class="lg-snap-f"><i></i>Snapshot' + (v.w ? ' · ' + esc(v.w) : '') + ' · updated ' + esc(when) + '</div></div>';
  }
  function animateSnap(root) {
    var els = root.querySelectorAll('[data-lg-count]'), t0 = performance.now(), D = 1100;
    var ring = root.querySelector('[data-lg-ring]');
    if (ring) requestAnimationFrame(function () { requestAnimationFrame(function () { ring.style.strokeDashoffset = ring.getAttribute('data-lg-ring'); }); });
    (function step(now) {
      var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      Array.prototype.forEach.call(els, function (el) { el.textContent = Math.round(+el.getAttribute('data-lg-count') * e) + (el.getAttribute('data-lg-pct') ? '%' : ''); });
      if (k < 1) requestAnimationFrame(step);
    })(t0);
    setTimeout(function () {   // make sure the final figures show even if animation frames are paused
      Array.prototype.forEach.call(els, function (el) { el.textContent = el.getAttribute('data-lg-count') + (el.getAttribute('data-lg-pct') ? '%' : ''); });
      if (ring) ring.style.strokeDashoffset = ring.getAttribute('data-lg-ring');
    }, D + 300);
  }
  function startScene(cv, host) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
    var COLS = 64, ROWS = 34, X0 = -7, X1 = 7, Z0 = 1.6, Z1 = 15;
    var mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, ripples = [], proj = [], lastMove = 0;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = host.clientWidth; H = host.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    function height(x, z, t) {
      var h = 0.42 * Math.sin(x * 0.55 + t * 0.22) * Math.cos(z * 0.45 - t * 0.17)
            + 0.22 * Math.sin(x * 1.35 - z * 0.9 + t * 0.38)
            + 2.5 * Math.exp(-Math.pow(z - 11.5, 2) / 6) * (0.3 + 0.7 * Math.abs(Math.sin(x * 0.42 + 1.1))) * (0.8 + 0.2 * Math.sin(x * 2.3));
      for (var i = 0; i < ripples.length; i++) {
        var r = ripples[i], age = t - r.t, d = Math.sqrt((x - r.x) * (x - r.x) + (z - r.z) * (z - r.z));
        h += r.a * Math.sin(d * 3.2 - age * 5) * Math.exp(-age * 0.9) * Math.exp(-Math.pow(d - age * 1.6, 2) * 0.5);
      }
      return h;
    }
    function frame(now) {
      if (!cv.isConnected) return;                                        // login screen has gone
      var t = now / 1000, dark = isDark();
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      ripples = ripples.filter(function (r) { return t - r.t < 5; });
      var f = H * 0.95, hor = H * (0.40 + (my - 0.5) * 0.06), camX = (mx - 0.5) * 1.6, camH = 2.1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // grid points, far rows first
      proj = [];
      for (var r = 0; r < ROWS; r++) {
        var z = Z1 - (Z1 - Z0) * (r / (ROWS - 1)), row = [];
        for (var c = 0; c < COLS; c++) {
          var x = X0 + (X1 - X0) * (c / (COLS - 1)), y = height(x, z, t);
          row.push({ x: x, z: z, y: y, sx: W / 2 + (x - camX) * f / z, sy: hor + (camH - y) * f / z });
        }
        proj.push(row);
      }
      var near = function (r) { return r / (ROWS - 1); };
      var col = function (y, a) {                                         // colour by height: valley -> ridge
        var k = Math.max(0, Math.min(1, (y + 0.4) / 2));
        var lo = dark ? [45, 212, 191] : [13, 148, 136], hi = dark ? [167, 139, 250] : [79, 70, 229], mid = dark ? [96, 165, 250] : [37, 99, 235];
        var m = k < 0.5 ? [lo, mid, k * 2] : [mid, hi, (k - 0.5) * 2];
        return 'rgba(' + Math.round(m[0][0] + (m[1][0] - m[0][0]) * m[2]) + ',' + Math.round(m[0][1] + (m[1][1] - m[0][1]) * m[2]) + ',' + Math.round(m[0][2] + (m[1][2] - m[0][2]) * m[2]) + ',' + a + ')';
      };
      ctx.lineWidth = 1;
      for (r = 0; r < ROWS; r++) {                                       // contour lines along each row
        var a = (dark ? 0.06 : 0.07) + near(r) * (dark ? 0.22 : 0.2);
        ctx.beginPath();
        for (c = 0; c < COLS; c++) { var p = proj[r][c]; if (c) ctx.lineTo(p.sx, p.sy); else ctx.moveTo(p.sx, p.sy); }
        ctx.strokeStyle = col(0.6, a); ctx.stroke();
      }
      for (c = 0; c < COLS; c += 2) {                                     // faint lines towards the horizon
        ctx.beginPath();
        for (r = 0; r < ROWS; r++) { p = proj[r][c]; if (r) ctx.lineTo(p.sx, p.sy); else ctx.moveTo(p.sx, p.sy); }
        ctx.strokeStyle = col(0.3, dark ? 0.06 : 0.06); ctx.stroke();
      }
      for (r = 0; r < ROWS; r++) {                                       // data points
        var s = 0.6 + near(r) * 2.1;
        for (c = 0; c < COLS; c++) {
          p = proj[r][c];
          if (p.sx < -10 || p.sx > W + 10) continue;
          ctx.fillStyle = col(p.y, 0.25 + near(r) * 0.6);
          ctx.beginPath(); ctx.arc(p.sx, p.sy, s * (0.7 + Math.max(0, p.y) * 0.25), 0, 6.283); ctx.fill();
        }
      }
      if (!still) requestAnimationFrame(frame);
    }
    // ripple at the grid point nearest the pointer
    function ripple(e, amp) {
      var best = null, bd = 1e9, rect = cv.getBoundingClientRect(), px = e.clientX - rect.left, py = e.clientY - rect.top;
      for (var r = 0; r < proj.length; r += 2) for (var c = 0; c < proj[r].length; c += 2) {
        var p = proj[r][c], d = (p.sx - px) * (p.sx - px) + (p.sy - py) * (p.sy - py);
        if (d < bd) { bd = d; best = p; }
      }
      if (best && bd < 120 * 120) ripples.push({ x: best.x, z: best.z, t: performance.now() / 1000, a: amp });
    }
    host.addEventListener('pointermove', function (e) {
      tx = e.clientX / W; ty = e.clientY / H;
      var n = performance.now();
      if (n - lastMove > 260 && !e.target.closest('.lg-card')) { lastMove = n; ripple(e, 0.12); }
    });
    host.addEventListener('pointerdown', function (e) { if (!e.target.closest('.lg-card, .lg-theme')) ripple(e, 0.45); });
    window.addEventListener('resize', size);
    size(); requestAnimationFrame(frame);
    return function () { if (still) requestAnimationFrame(frame); };     // redraw once (theme change with reduced motion)
  }

  function renderLogin(msg) {
    portal.innerHTML =
      '<section class="lg" aria-label="Sign in">' +
        '<div class="lg-sky" aria-hidden="true"><i class="lg-glow g1"></i><i class="lg-glow g2"></i><i class="lg-stars"></i></div>' +
        '<canvas class="lg-scene" aria-hidden="true"></canvas>' +
        '<div class="lg-fog" aria-hidden="true"></div>' +
        '<div class="lg-hud" aria-hidden="true">' +
          '<i class="lg-c tl"></i><i class="lg-c tr"></i><i class="lg-c bl"></i><i class="lg-c br"></i>' +
          '<span class="lg-tag lg-tag-l"><i class="lg-live"></i>System online · Data link secure</span>' +
          '<span class="lg-tag lg-tag-r" data-lg-clock></span>' +
        '</div>' +
        '<header class="lg-top">' +
          '<div class="lg-title">ERP <span>Department</span><small class="lg-tagline">Driving a seamless, on-time ERP implementation across every department</small></div>' +
          '<button type="button" class="lg-theme" id="lg-theme" aria-label="Switch theme"><span class="lg-knob">' + icon(isDark() ? 'moon' : 'sun') + '</span></button>' +
        '</header>' +
        '<div class="lg-center">' +
          '<form class="lg-card' + (LOGIN_REQUIRED ? '' : ' lg-welcome') + '" id="pt-form" novalidate autocomplete="on">' +
            '<i class="lg-glare" aria-hidden="true"></i><i class="lg-edge" aria-hidden="true"></i>' +
            '<div class="lg-mark" data-pt-logo>' + logoHtml() + '</div>' +
            '<div class="lg-company" data-pt-company>' + esc(brand.name) + '</div>' +
            '<h2>' + (function () { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; })() + '</h2>' +
            '<p class="lg-sub">' + (LOGIN_REQUIRED ? 'Sign in to the <b>ERP Implementation</b> dashboard' : 'Open the <b>ERP Implementation</b> dashboard') + '</p>' +
            (LOGIN_REQUIRED ? '' +
            '<label class="lg-field"><span class="lg-fi">' + icon('user') + '</span><input id="pt-user" name="username" autocomplete="username" required placeholder=" " spellcheck="false"><em>Username</em></label>' +
            '<label class="lg-field"><span class="lg-fi">' + icon('lock') + '</span><input id="pt-pass" name="password" type="password" autocomplete="current-password" required placeholder=" "><em>Password</em>' +
              '<button type="button" class="lg-eye" id="pt-eye" aria-label="Show password">' + icon('eye') + '</button></label>' +
            '<div class="lg-caps" id="pt-caps" hidden>' + icon('caps') + 'Caps Lock is on</div>' : '') +
            '<div class="lg-err" id="pt-err" role="alert"' + (msg ? '' : ' hidden') + '>' + esc(msg || '') + '</div>' +
            '<button type="submit" class="lg-go" id="pt-go"><span>Sign in</span>' + icon('arrow') + '<i class="lg-spin" aria-hidden="true"></i></button>' +
            '<div class="lg-foot">' + icon('shield') + 'Secure access · authorised users only</div>' +
          '</form>' +
        '</div>' +
        '<footer class="lg-bottom">' +
          '<div class="lg-copy">&copy; 2026 Imo Chicken &amp; Agro (Pvt) Ltd. &bull; MIS Department &bull; All Rights Reserved.</div></footer>' +
      '</section>';

    var host = portal.querySelector('.lg'), card = $('pt-form');
    var redraw = startScene(portal.querySelector('.lg-scene'), host);

    // glass card leans towards the pointer; a soft glare follows it
    host.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect(), cx = (e.clientX - r.left) / r.width, cy = (e.clientY - r.top) / r.height;
      var kx = Math.max(-1, Math.min(1, e.clientX / window.innerWidth * 2 - 1)), ky = Math.max(-1, Math.min(1, e.clientY / window.innerHeight * 2 - 1));
      card.style.setProperty('--rx', (-ky * 4).toFixed(2) + 'deg'); card.style.setProperty('--ry', (kx * 5).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (cx * 100).toFixed(1) + '%'); card.style.setProperty('--gy', (cy * 100).toFixed(1) + '%');
    });
    host.addEventListener('pointerleave', function () { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });

    // theme switch (same setting as the dashboard's Light / Dark button)
    $('lg-theme').addEventListener('click', function () {
      var t = $('theme');
      if (t) t.click(); else document.documentElement.setAttribute('data-theme', isDark() ? 'light' : 'dark');
      this.querySelector('.lg-knob').innerHTML = icon(isDark() ? 'moon' : 'sun');
      redraw();
    });

    var user = $('pt-user'), pass = $('pt-pass'), err = $('pt-err'), go_ = $('pt-go');
    if (!LOGIN_REQUIRED) {
      setTimeout(function () { go_.focus(); }, 60);
      card.addEventListener('submit', function (e) {
        e.preventDefault();
        entered = true;
        go_.classList.add('busy'); go_.disabled = true;
        openDoors(host);
      });
      return;
    }
    setTimeout(function () { user.focus(); }, 60);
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
      card.classList.remove('pt-shake'); void card.offsetWidth; card.classList.add('pt-shake');
      go_.classList.remove('busy'); go_.disabled = false;
    };
    card.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = user.value.trim(), p = pass.value, remember = false;                         // every login lasts one browser session (up to 12 hours)
      if (!u || !p) { fail('Enter your username and password.'); (u ? pass : user).focus(); return; }
      err.hidden = true; go_.classList.add('busy'); go_.disabled = true;
      var done = function (d) {
        if (!d || !d.token) { fail((d && d.error) || 'Could not sign in.'); pass.select(); return; }
        setAuth({ token: d.token, expires: d.expires }, remember);
        openDoors(host);
      };
      if (window.__MOCK__) { setTimeout(function () { done({ token: 'mock', expires: Date.now() + 36e5 }); }, 500); return; }   // offline test copy only
      fetch(window.ERP.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ user: u, pass: p, remember: remember }) })
        .then(function (r) { return r.json(); })
        .then(done)
        .catch(function () { fail('Could not reach the server. Check the connection and try again.'); });
    });
  }

  /* Log out: the button sits in the dashboard header. */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-logout]')) return;
    clearAuth(); history.replaceState(null, '', location.pathname + location.search); route();
  });

  fetchBrand();
  route();
})();
