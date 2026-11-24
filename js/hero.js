/*
 * Hero: a wall of vertical blind slats drawn on a canvas. Slats rotate open
 * near the pointer (mouse, touch or an idle auto sweep) and reveal a dusk
 * scene of Baku behind them. The headline is a normal DOM layer on top.
 *
 * Performance notes: the scene is rendered once to an offscreen canvas, the
 * loop only runs while the hero is visible, the tab is active and something
 * is still moving, and devicePixelRatio is capped at 2. The idle sweep plays
 * a few passes (CONFIG.hero.sweepCycles) and then the loop settles and stops
 * until the visitor interacts again.
 */
(function () {
  'use strict';

  var hero = document.getElementById('hero');
  var canvas = document.getElementById('heroCanvas');
  if (!hero || !canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  var cfg = (window.JALUZI_CONFIG && window.JALUZI_CONFIG.hero) || {};
  var SLAT_W = cfg.slatWidth || 60;
  var SLAT_W_MOBILE = cfg.slatWidthMobile || 38;
  var RADIUS_RATIO = cfg.radiusRatio || 0.18;
  var MIN_RADIUS = cfg.minRadius || 130;
  var MAX_ANGLE = (cfg.maxAngleDeg || 80) * Math.PI / 180;
  var EASE = cfg.easeSpeed || 9;
  var SMOOTH = cfg.pointerSmoothing || 11;
  var IDLE_DELAY = cfg.idleDelayMs || 3200;
  var SWEEP_SPEED = cfg.sweepSpeed || 0.5;
  var SWEEP_CYCLES = cfg.sweepCycles != null ? cfg.sweepCycles : 2;

  var CURVE = 0.55;                 // slat cross-section curvature in radians
  var MARGIN = 28;                  // scene overscan for the parallax shift
  var LIGHT = norm(-0.55, 0.83);    // light from upper left, in front
  var HALF = norm(LIGHT[0], LIGHT[1] + 1);

  var reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(reducedQuery && reducedQuery.matches);

  var W = 0, H = 0, dpr = 1, n = 0, slatW = 0;
  var open = [], target = [];
  var scene = document.createElement('canvas');

  var pointerActive = false;
  var px = 0;                       // raw pointer x in hero space
  var vx = 0;                       // smoothed virtual pointer x
  var strength = 0;                 // eased overall influence 0..1
  var lastInteraction = -1e9;
  var sweepPhase = 0.9;
  var sweepTravel = 0;              // radians swept since the last interaction
  var sweepDone = false;            // sweep finished its passes, stay settled
  var sweeping = false;
  var inView = true;
  var raf = 0;
  var idleTimer = 0;
  var last = 0;
  var frames = 0;
  var startedAt = 0;

  function norm(x, y) {
    var l = Math.sqrt(x * x + y * y);
    return [x / l, y / l];
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- Scene (rendered once per resize) ---------- */

  function flame(c, x, base, bw, th, lean) {
    c.beginPath();
    c.moveTo(x - bw / 2, base);
    c.bezierCurveTo(x - bw / 2, base - th * 0.45, x - bw * 0.2 + lean, base - th * 0.8, x + lean, base - th);
    c.bezierCurveTo(x + bw * 0.55, base - th * 0.7, x + bw / 2, base - th * 0.38, x + bw / 2, base);
    c.closePath();
  }

  function drawScene(c, w, h) {
    var rand = rng(7);
    var horizon = h * 0.74;
    var i, g;

    g = c.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, '#080d1b');
    g.addColorStop(0.5, '#222350');
    g.addColorStop(0.82, '#c4672f');
    g.addColorStop(1, '#f7b765');
    c.fillStyle = g;
    c.fillRect(0, 0, w, horizon + 1);

    for (i = 0; i < 90; i++) {
      var sy = rand() * horizon * 0.55;
      c.fillStyle = 'rgba(255,240,220,' + (0.15 + rand() * 0.5).toFixed(2) + ')';
      c.fillRect(rand() * w, sy, 1.4, 1.4);
    }

    var sx = w * 0.28;
    g = c.createRadialGradient(sx, horizon, 0, sx, horizon, Math.max(w, h) * 0.6);
    g.addColorStop(0, 'rgba(255,214,140,0.75)');
    g.addColorStop(0.35, 'rgba(255,160,80,0.25)');
    g.addColorStop(1, 'rgba(255,140,60,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, horizon + 1);

    // Sea
    g = c.createLinearGradient(0, horizon, 0, h);
    g.addColorStop(0, '#8a4a28');
    g.addColorStop(0.18, '#2a1b24');
    g.addColorStop(1, '#07090f');
    c.fillStyle = g;
    c.fillRect(0, horizon, w, h - horizon);
    for (i = 0; i < 70; i++) {
      var gy = horizon + 4 + Math.pow(rand(), 1.6) * (h - horizon - 8);
      var gx = sx + (rand() - 0.5) * w * 0.55 * (0.4 + (gy - horizon) / (h - horizon));
      c.fillStyle = 'rgba(255,196,120,' + (0.1 + rand() * 0.3).toFixed(2) + ')';
      c.fillRect(gx, gy, 14 + rand() * 46, 1.4);
    }

    // Skyline silhouette with a few lit windows
    var x = -10;
    c.fillStyle = '#090b14';
    while (x < w) {
      var bw = 22 + rand() * 46;
      var bh = h * (0.05 + rand() * 0.12);
      c.fillRect(x, horizon - bh, bw, bh + 1);
      var wins = Math.floor(bw * bh / 520);
      for (var k = 0; k < wins; k++) {
        if (rand() < 0.5) {
          c.fillStyle = 'rgba(255,200,120,' + (0.35 + rand() * 0.5).toFixed(2) + ')';
          c.fillRect(x + 4 + rand() * (bw - 8), horizon - bh + 5 + rand() * (bh - 8), 2, 2);
        }
      }
      c.fillStyle = '#090b14';
      x += bw + rand() * 6;
    }

    // Three flame-shaped towers, a nod to the Baku skyline
    var cx = w * (w < 700 ? 0.6 : 0.72);
    var unit = Math.min(w, h * 1.5);
    var towers = [
      { dx: -0.095, th: 0.40, bw: 0.095, lean: -0.006 },
      { dx: 0.0, th: 0.50, bw: 0.115, lean: 0.004 },
      { dx: 0.1, th: 0.36, bw: 0.085, lean: 0.01 }
    ];
    // reflection first
    c.save();
    c.beginPath();
    c.rect(0, horizon, w, h - horizon);
    c.clip();
    c.translate(0, horizon * 2);
    c.scale(1, -1);
    c.globalAlpha = 0.2;
    for (i = 0; i < towers.length; i++) paintTower(c, cx + towers[i].dx * unit * 1.9, horizon, towers[i], unit, h);
    c.restore();
    for (i = 0; i < towers.length; i++) paintTower(c, cx + towers[i].dx * unit * 1.9, horizon, towers[i], unit, h);
  }

  function paintTower(c, x, base, t, unit, h) {
    var th = t.th * h;
    var bw = t.bw * unit * 1.6;
    var g = c.createLinearGradient(0, base, 0, base - th);
    g.addColorStop(0, '#120f22');
    g.addColorStop(0.55, '#3a1d34');
    g.addColorStop(1, '#ff7b32');
    c.fillStyle = g;
    flame(c, x, base, bw, th, t.lean * unit * 3);
    c.fill();
    // glowing inner flame
    var g2 = c.createLinearGradient(0, base, 0, base - th);
    g2.addColorStop(0, 'rgba(255,120,50,0)');
    g2.addColorStop(0.6, 'rgba(255,140,60,0.35)');
    g2.addColorStop(1, 'rgba(255,214,120,0.95)');
    c.fillStyle = g2;
    flame(c, x + bw * 0.1, base, bw * 0.42, th * 0.9, t.lean * unit * 2);
    c.fill();
  }

  /* ---------- Layout ---------- */

  function resize() {
    var w = hero.clientWidth;
    var h = hero.clientHeight;
    if (!w || !h) return;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (w === W && h === H && ratio === dpr) return;
    W = w; H = h; dpr = ratio;

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    var target_w = W < 640 ? SLAT_W_MOBILE : SLAT_W;
    n = Math.max(6, Math.round(W / target_w));
    slatW = W / n;

    var prev = open.slice();
    open = new Array(n);
    target = new Array(n);
    for (var i = 0; i < n; i++) {
      open[i] = prev.length ? prev[Math.min(prev.length - 1, Math.floor(i * prev.length / n))] : 0;
      target[i] = 0;
    }

    scene.width = Math.round((W + MARGIN * 2) * dpr);
    scene.height = Math.round(H * dpr);
    var sc = scene.getContext('2d');
    sc.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(sc, W + MARGIN * 2, H);

    if (!px) px = vx = W * 0.65;
    if (reduced) setStaticState();
    draw();
  }

  /* ---------- Rendering ---------- */

  function radius() {
    return Math.max(MIN_RADIUS, W * RADIUS_RATIO);
  }

  function falloff(d, r) {
    var u = 1 - d / r;
    if (u <= 0) return 0;
    u = Math.min(1, u * 1.45);
    return u * u * (3 - 2 * u);
  }

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var parallax = clamp((0.5 - vx / W) * 2, -1, 1) * (MARGIN - 4);
    ctx.drawImage(scene, 0, 0, scene.width, scene.height, -MARGIN + parallax, 0, W + MARGIN * 2, H);

    var i, o, theta, cs, aw, cx, x0, g, t, ang, nx, nz, diff, spec, b, v, shade;
    var stops = [0, 0.25, 0.5, 0.75, 1];

    for (i = 0; i < n; i++) {
      o = open[i];
      theta = -o * MAX_ANGLE;
      cs = Math.cos(theta);
      aw = slatW * 1.03 * Math.max(cs, 0.045);
      cx = (i + 0.5) * slatW;
      x0 = cx - aw / 2;

      // soft shadow cast onto the scene on the side away from the light
      if (o > 0.04) {
        g = ctx.createLinearGradient(x0 + aw, 0, x0 + aw + slatW * 0.5, 0);
        g.addColorStop(0, 'rgba(0,0,0,' + (0.34 * o).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x0 + aw, 0, slatW * 0.5, H);
      }

      g = ctx.createLinearGradient(x0, 0, x0 + aw, 0);
      for (var s = 0; s < stops.length; s++) {
        t = stops[s];
        ang = theta + (t - 0.5) * CURVE;
        nx = Math.sin(ang);
        nz = Math.cos(ang);
        diff = Math.max(0, nx * LIGHT[0] + nz * LIGHT[1]);
        spec = Math.pow(Math.max(0, nx * HALF[0] + nz * HALF[1]), 36) * 0.5;
        b = 0.1 + diff * 0.58 + spec;
        v = clamp(Math.round(138 * b), 0, 255);
        shade = clamp(Math.round(v * 0.045), 0, 14);
        g.addColorStop(t, 'rgb(' + clamp(v + shade, 0, 255) + ',' + v + ',' + clamp(v - shade, 0, 255) + ')');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x0, 0, aw, H);

      // fine edge line so closed slats read as separate pieces
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(x0, 0, 1, H);
    }

    // vertical falloff: darker under the headrail, soft light pooling below
    g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0.5)');
    g.addColorStop(0.18, 'rgba(0,0,0,0.12)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // headrail
    var railH = Math.round(clamp(H * 0.022, 12, 20));
    g = ctx.createLinearGradient(0, 0, 0, railH);
    g.addColorStop(0, '#4a4d55');
    g.addColorStop(0.35, '#2b2d33');
    g.addColorStop(1, '#14151a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, railH);
    g = ctx.createLinearGradient(0, railH, 0, railH + 18);
    g.addColorStop(0, 'rgba(0,0,0,0.5)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, railH, W, 18);
  }

  function setStaticState() {
    var r = W * 0.2;
    var c = W * (W < 700 ? 0.62 : 0.7);
    for (var i = 0; i < n; i++) {
      open[i] = 0.86 * falloff(Math.abs((i + 0.5) * slatW - c), r);
      target[i] = open[i];
    }
    vx = c;
  }

  /* ---------- Animation loop ---------- */

  function running() {
    return inView && !document.hidden && !reduced;
  }

  function frame(now) {
    raf = 0;
    if (!running()) return;
    var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    frames++;

    var idle = !pointerActive && !sweepDone && (now - lastInteraction) > IDLE_DELAY && (now - startedAt) > 500;
    var desired;
    if (pointerActive) {
      desired = px;
      sweeping = false;
    } else if (idle) {
      sweepPhase += dt * SWEEP_SPEED;
      sweepTravel += dt * SWEEP_SPEED;
      if (sweepTravel >= SWEEP_CYCLES * 2 * Math.PI) sweepDone = true;
      desired = W * (0.5 + 0.4 * Math.sin(sweepPhase));
      sweeping = true;
    } else {
      desired = vx;
      sweeping = false;
    }

    vx += (desired - vx) * (1 - Math.exp(-dt * SMOOTH));
    var sTarget = pointerActive ? 1 : (sweeping ? 0.88 : 0);
    strength += (sTarget - strength) * (1 - Math.exp(-dt * 6));

    var r = radius();
    var k = 1 - Math.exp(-dt * EASE);
    var moving = false;
    for (var i = 0; i < n; i++) {
      target[i] = strength * falloff(Math.abs((i + 0.5) * slatW - vx), r);
      var d = target[i] - open[i];
      if (Math.abs(d) > 0.0015) moving = true;
      open[i] += d * k;
    }

    draw();

    if (pointerActive || sweeping || moving || strength > 0.002) {
      raf = requestAnimationFrame(frame);
    } else if (sweepDone) {
      // Sweep finished and slats are closed: stay idle until input arrives.
      return;
    } else {
      // Settled: stop drawing until the idle sweep is due or input arrives.
      var wait = Math.max(50, IDLE_DELAY - (now - lastInteraction), 500 - (now - startedAt));
      idleTimer = setTimeout(start, wait);
    }
  }

  function start() {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
    if (raf || !running()) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  /* ---------- Input ---------- */

  function noteInteraction() {
    lastInteraction = performance.now();
    sweepTravel = 0;
    sweepDone = false;
  }

  function dismissHint() {
    hero.classList.add('hint-done');
  }

  function localX(e) {
    var rect = hero.getBoundingClientRect();
    return clamp(e.clientX - rect.left, 0, W);
  }

  // The fixed header is a sibling above the hero, so listening on the hero
  // alone would close the slats when the cursor enters the header strip.
  // Listen on the document and test against the hero's rectangle instead.
  function overHero(e) {
    var rect = hero.getBoundingClientRect();
    return e.clientY >= rect.top && e.clientY <= rect.bottom &&
      e.clientX >= rect.left && e.clientX <= rect.right;
  }

  function onMove(e) {
    if (reduced) return;
    if (!overHero(e)) { onRelease(); return; }
    px = localX(e);
    pointerActive = true;
    noteInteraction();
    dismissHint();
    start();
  }

  function onRelease() {
    if (!pointerActive) return;
    pointerActive = false;
    noteInteraction();
    start();
  }

  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerdown', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onRelease, { passive: true });
  document.addEventListener('pointercancel', onRelease, { passive: true });
  document.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'mouse') return;   // a mouse stays where it is
    onRelease();
  }, { passive: true });

  /* ---------- Lifecycle ---------- */

  function applyMotionPreference() {
    reduced = !!(reducedQuery && reducedQuery.matches);
    if (reduced) {
      stop();
      pointerActive = false;
      setStaticState();
      draw();
    } else {
      startedAt = performance.now();
      lastInteraction = -1e9;
      sweepTravel = 0;
      sweepDone = false;
      start();
    }
  }

  if (reducedQuery) {
    if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', applyMotionPreference);
    else if (reducedQuery.addListener) reducedQuery.addListener(applyMotionPreference);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting;
      if (inView) start(); else stop();
    }, { threshold: 0 }).observe(hero);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(function () { resize(); }).observe(hero);
  } else {
    window.addEventListener('resize', resize);
  }

  startedAt = performance.now();
  resize();
  if (reduced) { setStaticState(); draw(); } else { start(); }

  // Read-only hooks for automated checks (used by tests/smoke.mjs).
  window.JaluziHero = {
    openness: function () { return open.slice(); },
    frames: function () { return frames; },
    running: function () { return !!raf; },
    reduced: function () { return reduced; }
  };
})();
