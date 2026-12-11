/* ERP Implementation Dashboard: login screen (runs after app.js) */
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
    }).catch(function () {});
  }
  function logoHtml() { return brand.logo ? '<img src="' + esc(brand.logo) + '" alt="' + esc(brand.name) + ' logo">' : '<span class="pt-logo-txt">Imo</span>'; }

  /* ---------- routing: login screen until signed in, then the dashboard ---------- */
  function route(msg) {
    var signedIn = !!getAuth();
    dash.hidden = !signedIn;
    portal.hidden = signedIn;
    document.body.classList.toggle('pt-locked', !signedIn);
    if (!signedIn) { renderLogin(msg); return; }
    portal.innerHTML = '';
    if (window.ERP) window.ERP.start();
    window.scrollTo(0, 0);
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);    // charts measure their size when visible
  }

  /* ---------- login screen ---------- */
  ICONS.sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  ICONS.moon = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';
  var DEPTS = [   // data hubs on the ridges (names not shown)
   'Finance', 'Sales', 'Production', 'Farms', 'Stores', 'QA', 'Procurement', 'HR', 'Live Bird', 'Feed Mill'];
  var isDark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };

  /* Background: a landscape of data points (rolling hills) with a network of departments on the ridges.
     Moving the mouse shifts the view; moving or clicking sends a ripple through the hills. */
  function startScene(cv, host) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
    var COLS = 64, ROWS = 34, X0 = -7, X1 = 7, Z0 = 1.6, Z1 = 15;
    var mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, ripples = [], proj = [], lastMove = 0;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // departments: five on each side of the card, linked into one network
    var nodes = DEPTS.map(function (n, i) {
      var left = i < 5, k = left ? i : i - 5;
      return { name: n, left: left, k: k, z: k % 2 ? 10.1 : 11.7, ph: i * 0.7 };
    });
    var links = [];
    for (var li = 0; li < nodes.length - 1; li++) links.push([li, li + 1, 1]);          // chain, crossing behind the card
    [[0, 2], [1, 3], [2, 4], [5, 7], [6, 8], [7, 9], [3, 6]].forEach(function (l) { links.push([l[0], l[1], 0.5]); });
    var ptr = { x: -999, y: -999 };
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
      // data network: hexagon hubs on the ridges, data pulses travelling between them
      var acc = dark ? [94, 234, 212] : [13, 148, 136], pk = dark ? '#bfdbfe' : '#2563eb';
      var rgba = function (c, al) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; };
      // spread each group evenly in the space left / right of the card, so labels never overlap or hide
      var card = host.querySelector('.lg-card'), cr = card ? card.getBoundingClientRect() : { left: W * 0.4, right: W * 0.6 };
      var zone = function (left) { return left ? [70, Math.max(160, cr.left - 70)] : [Math.min(W - 160, cr.right + 70), W - 70]; };
      var pts = nodes.map(function (n) {
        var zn = zone(n.left), fx = zn[0] + (zn[1] - zn[0]) * (n.k / 4);
        n.x = camX + (fx - W / 2) * n.z / f;
        var y = height(n.x, n.z, t);
        return { sx: W / 2 + (n.x - camX) * f / n.z, sy: hor + (camH - y) * f / n.z - 16 };
      });
      var hot = -1, hd = 70 * 70;
      pts.forEach(function (p, i) { var d = (p.sx - ptr.x) * (p.sx - ptr.x) + (p.sy - ptr.y) * (p.sy - ptr.y); if (d < hd) { hd = d; hot = i; } });
      var curve = function (A, B, u) {                                     // point on a gently arched link
        var cx = (A.sx + B.sx) / 2, cy = Math.min(A.sy, B.sy) - 26 - Math.abs(A.sx - B.sx) * 0.06, v = 1 - u;
        return { x: v * v * A.sx + 2 * v * u * cx + u * u * B.sx, y: v * v * A.sy + 2 * v * u * cy + u * u * B.sy, cx: cx, cy: cy };
      };
      links.forEach(function (l, j) {
        var A = pts[l[0]], B = pts[l[1]], m = curve(A, B, 0.5), lit = hot === l[0] || hot === l[1];
        ctx.beginPath(); ctx.moveTo(A.sx, A.sy); ctx.quadraticCurveTo(m.cx, m.cy, B.sx, B.sy);
        ctx.setLineDash(l[2] < 1 ? [2, 5] : []);
        ctx.lineWidth = lit ? 1.6 : 1; ctx.strokeStyle = rgba(acc, (lit ? 0.75 : 0.32) * l[2]); ctx.stroke();
        ctx.setLineDash([]);
        if (l[2] < 1 && !lit) return;
        for (var q = 0; q < 2; q++) {                                         // two pulses per link, with a short trail
          var u0 = ((t * 0.28 + j * 0.37 + q * 0.5) % 1);
          for (var tr = 0; tr < 4; tr++) {
            var u = u0 - tr * 0.025; if (u < 0) continue;
            var P = curve(A, B, u);
            ctx.fillStyle = tr ? rgba(dark ? [191, 219, 254] : [37, 99, 235], 0.35 - tr * 0.08) : pk;
            ctx.beginPath(); ctx.arc(P.x, P.y, tr ? 1.8 - tr * 0.3 : 2.4, 0, 6.283); ctx.fill();
          }
        }
      });
      var hex = function (x, y, r) { ctx.beginPath(); for (var k = 0; k < 6; k++) { var an = Math.PI / 6 + k * Math.PI / 3; ctx[k ? 'lineTo' : 'moveTo'](x + r * Math.cos(an), y + r * Math.sin(an)); } ctx.closePath(); };
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      pts.forEach(function (p, i) {
        var n = nodes[i], on = i === hot, wave = (t * 0.45 + n.ph) % 1;
        if (p.sx < 20 || p.sx > W - 20) return;
        ctx.strokeStyle = rgba(acc, 0.5 * (1 - wave)); ctx.lineWidth = 1;            // expanding halo
        hex(p.sx, p.sy, 9 + wave * 16); ctx.stroke();
        hex(p.sx, p.sy, on ? 13 : 9);
        ctx.fillStyle = dark ? 'rgba(8,15,35,.85)' : 'rgba(255,255,255,.9)'; ctx.fill();
        ctx.lineWidth = on ? 2 : 1.4; ctx.strokeStyle = rgba(acc, on ? 1 : 0.85); ctx.stroke();
        ctx.fillStyle = rgba(acc, 1); ctx.beginPath(); ctx.arc(p.sx, p.sy, on ? 3.5 : 2.4, 0, 6.283); ctx.fill();
      });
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
      var rc = cv.getBoundingClientRect(); ptr.x = e.clientX - rc.left; ptr.y = e.clientY - rc.top;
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
        '<header class="lg-top">' +
          '<div class="lg-title">ERP <span>Department</span></div>' +
          '<button type="button" class="lg-theme" id="lg-theme" aria-label="Switch theme"><span class="lg-knob">' + icon(isDark() ? 'moon' : 'sun') + '</span></button>' +
        '</header>' +
        '<div class="lg-center">' +
          '<form class="lg-card" id="pt-form" novalidate autocomplete="on">' +
            '<i class="lg-glare" aria-hidden="true"></i><i class="lg-edge" aria-hidden="true"></i>' +
            '<div class="lg-mark" data-pt-logo>' + logoHtml() + '</div>' +
            '<div class="lg-company" data-pt-company>' + esc(brand.name) + '</div>' +
            '<h2>Welcome back</h2>' +
            '<p class="lg-sub">Sign in to the <b>ERP Implementation</b> dashboard</p>' +
            '<label class="lg-field"><span class="lg-fi">' + icon('user') + '</span><input id="pt-user" name="username" autocomplete="username" required placeholder=" " spellcheck="false"><em>Username</em></label>' +
            '<label class="lg-field"><span class="lg-fi">' + icon('lock') + '</span><input id="pt-pass" name="password" type="password" autocomplete="current-password" required placeholder=" "><em>Password</em>' +
              '<button type="button" class="lg-eye" id="pt-eye" aria-label="Show password">' + icon('eye') + '</button></label>' +
            '<div class="lg-caps" id="pt-caps" hidden>' + icon('caps') + 'Caps Lock is on</div>' +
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
        host.classList.add('lg-out');
        setTimeout(function () { route(); }, 520);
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
