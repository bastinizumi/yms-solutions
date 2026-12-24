/* ==========================================================================
   YMS SOLUTIONS — ULTRA-FAST PURE SPARKLE HOLOGRAM ENGINE (60fps, Zero WebGL)
   Matches the crisp sparkle-reel design with pre-rendered 4-point star sprites,
   dual-pass blueprint lines, scene-specific live motion FX & mouse reactivity.
   NO photo cards inside sparkles — smartly placed inside each page's open space!
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  var body = document.body;
  var initialShape = normalizeShape((body && body.getAttribute('data-shape')) || 'server');

  /* ------------------------------------------------------------------------
     1. Shape Registry & Alias Normalization
     ------------------------------------------------------------------------ */
  var SHAPE_META = {
    server:  { id: 'server',  label: 'Server Rack',    tag: 'INFRASTRUCTURE' },
    cctv:    { id: 'cctv',    label: 'CCTV Camera',    tag: 'SURVEILLANCE' },
    network: { id: 'network', label: 'Network Mesh',   tag: 'CONNECTIVITY' },
    laptop:  { id: 'laptop',  label: 'Workstation',    tag: 'COMPUTING' },
    phone:   { id: 'phone',   label: 'IP Telecom',     tag: 'VOICE & PBX' },
    shield:  { id: 'shield',  label: 'Cyber Shield',   tag: 'SECURITY' },
    printer: { id: 'printer', label: 'Office Printer', tag: 'PRINT & IMAGING' }
  };

  var SHAPE_ORDER = ['server', 'cctv', 'network', 'laptop', 'phone', 'shield', 'printer'];

  function normalizeShape(name) {
    var map = {
      sphere: 'server', code: 'server', server: 'server',
      cube: 'cctv', camera: 'cctv', cctv: 'cctv',
      chart: 'network', network: 'network',
      laptop: 'laptop', computing: 'laptop',
      helix: 'phone', telecom: 'phone', phone: 'phone',
      shield: 'shield', security: 'shield',
      printer: 'printer', print: 'printer'
    };
    return map[String(name || '').toLowerCase()] || 'server';
  }

  /* ------------------------------------------------------------------------
     2. High-Res 96x96 Pre-Rendered 4-Point Star Sprites (Exact f668e85 glow!)
     ------------------------------------------------------------------------ */
  function makeStarSprite(glowColor) {
    var c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    var g = c.getContext('2d');
    if (!g) return c;
    var cx = 48;
    var rg = g.createRadialGradient(cx, cx, 0, cx, cx, 42);
    rg.addColorStop(0, '#ffffff');
    rg.addColorStop(0.20, glowColor);
    rg.addColorStop(0.45, 'rgba(0, 229, 255, 0.22)');
    rg.addColorStop(1, 'rgba(0, 229, 255, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 96, 96);

    // Crisp needle-sharp 4-point star flare matching original catalog-video.html
    var r = 44;
    var inner = r * 0.14;
    g.fillStyle = '#f0fbff';
    g.beginPath();
    g.moveTo(cx, cx - r);
    g.quadraticCurveTo(cx + inner, cx - inner, cx + r, cx);
    g.quadraticCurveTo(cx + inner, cx + inner, cx, cx + r);
    g.quadraticCurveTo(cx - inner, cx + inner, cx - r, cx);
    g.quadraticCurveTo(cx - inner, cx - inner, cx, cx - r);
    g.closePath();
    g.fill();
    return c;
  }

  var sprWhite = makeStarSprite('rgba(240, 251, 255, 0.96)');
  var sprCyan  = makeStarSprite('rgba(0, 229, 255, 0.92)');
  var sprBlue  = makeStarSprite('rgba(56, 189, 248, 0.88)');

  /* ------------------------------------------------------------------------
     3. Normalized Blueprint Shape Geometry (Shared Across Every Slot)
     ------------------------------------------------------------------------ */
  function buildBlueprint(name) {
    var segs = [];
    function L(x1, y1, x2, y2) { segs.push([x1, y1, x2, y2]); }
    function R(cx, cy, w, h) {
      var hw = w * 0.5, hh = h * 0.5;
      L(cx - hw, cy - hh, cx + hw, cy - hh);
      L(cx + hw, cy - hh, cx + hw, cy + hh);
      L(cx + hw, cy + hh, cx - hw, cy + hh);
      L(cx - hw, cy + hh, cx - hw, cy - hh);
    }
    function A(cx, cy, r, a0, a1, n) {
      for (var i = 0; i < n; i++) {
        var t0 = a0 + (a1 - a0) * (i / n);
        var t1 = a0 + (a1 - a0) * ((i + 1) / n);
        L(cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, cx + Math.cos(t1) * r, cy + Math.sin(t1) * r);
      }
    }

    if (name === 'server') {
      R(0, 0, 0.94, 1.50);
      R(0, 0, 0.82, 1.36);
      for (var u = 0; u < 6; u++) {
        var uy = -0.54 + u * 0.216;
        R(0, uy, 0.72, 0.155);
        L(-0.14, uy - 0.075, -0.14, uy + 0.075);
        L(0.16, uy - 0.075, 0.16, uy + 0.075);
      }
      L(-0.44, -0.75, -0.34, -0.86);
      L(0.44, -0.75, 0.34, -0.86);
    } else if (name === 'cctv') {
      R(-0.14, -0.08, 0.92, 0.44);
      L(-0.64, -0.35, 0.48, -0.35);
      L(0.48, -0.35, 0.38, -0.16);
      A(0.35, -0.08, 0.21, 0, Math.PI * 2, 22);
      A(0.35, -0.08, 0.12, 0, Math.PI * 2, 16);
      A(0.35, -0.08, 0.045, 0, Math.PI * 2, 10);
      L(-0.24, 0.14, -0.46, 0.56);
      L(-0.12, 0.14, -0.34, 0.56);
      R(-0.62, 0.52, 0.10, 0.54);
      L(-0.34, 0.56, -0.57, 0.56);
      // Exact FOV cone lines from first catalog-video.html design
      L(0.50, -0.08, 1.02, -0.46);
      L(0.50, -0.08, 1.02, 0.30);
      L(1.02, -0.46, 1.02, 0.30);
    } else if (name === 'network') {
      R(0, 0.24, 1.32, 0.26);
      for (var p = 0; p < 8; p++) R(-0.50 + p * 0.143, 0.24, 0.09, 0.10);
      A(0, 0.04, 0.30, -Math.PI * 0.80, -Math.PI * 0.20, 14);
      A(0, 0.04, 0.54, -Math.PI * 0.82, -Math.PI * 0.18, 18);
      A(0, 0.04, 0.78, -Math.PI * 0.84, -Math.PI * 0.16, 22);
      var nodes = [[-0.80, -0.44], [0.80, -0.44], [0, -0.80], [-0.58, 0.70], [0.58, 0.70]];
      nodes.forEach(function (n) {
        A(n[0], n[1], 0.085, 0, Math.PI * 2, 12);
        L(n[0], n[1], 0, 0.11);
      });
    } else if (name === 'laptop') {
      R(0, -0.22, 1.18, 0.70);
      R(0, -0.22, 1.06, 0.58);
      L(-0.59, 0.13, -0.80, 0.54);
      L(0.59, 0.13, 0.80, 0.54);
      L(-0.80, 0.54, 0.80, 0.54);
      L(-0.80, 0.60, 0.80, 0.60);
      L(-0.54, 0.27, 0.54, 0.27);
      L(-0.62, 0.39, 0.62, 0.39);
    } else if (name === 'phone') {
      R(0.14, 0.06, 0.94, 0.96);
      R(0.14, -0.20, 0.66, 0.26);
      for (var rr = 0; rr < 3; rr++) {
        for (var cc = 0; cc < 3; cc++) {
          R(-0.08 + cc * 0.22, 0.14 + rr * 0.14, 0.13, 0.08);
        }
      }
      R(-0.48, 0.04, 0.24, 1.06);
      R(-0.48, -0.36, 0.30, 0.22);
      R(-0.48, 0.44, 0.30, 0.22);
    } else if (name === 'printer') {
      R(0, 0.04, 1.24, 0.56);
      R(0, -0.29, 1.12, 0.16);
      L(-0.38, -0.37, -0.44, -0.78);
      L(0.38, -0.37, 0.44, -0.78);
      L(-0.44, -0.78, 0.44, -0.78);
      R(0.34, -0.06, 0.32, 0.15);
      L(-0.38, 0.18, -0.46, 0.66);
      L(0.38, 0.18, 0.46, 0.66);
      L(-0.46, 0.66, 0.46, 0.66);
      L(-0.38, 0.18, 0.38, 0.18);
    } else {
      // Cyber Shield
      var sp = [[0,-0.82],[0.68,-0.52],[0.62,0.08],[0.34,0.52],[0,0.82],[-0.34,0.52],[-0.62,0.08],[-0.68,-0.52]];
      for (var si = 0; si < sp.length; si++) {
        var p1 = sp[si], p2 = sp[(si + 1) % sp.length];
        L(p1[0], p1[1], p2[0], p2[1]);
        L(p1[0] * 0.78, p1[1] * 0.78, p2[0] * 0.78, p2[1] * 0.78);
      }
      L(-0.26, 0.02, -0.05, 0.24);
      L(-0.05, 0.24, 0.32, -0.22);
    }
    return segs;
  }

  var SPARK_COUNT = 520;
  var SHAPES = {};
  SHAPE_ORDER.forEach(function (key) {
    var segs = buildBlueprint(key);
    var total = 0;
    var lens = segs.map(function (s) {
      var d = Math.hypot(s[2] - s[0], s[3] - s[1]);
      total += d;
      return d;
    });
    if (total <= 0) total = 1;
    var pts = [];
    for (var i = 0; i < SPARK_COUNT; i++) {
      var target = (i / SPARK_COUNT) * total;
      var acc = 0;
      var si = 0;
      while (si < segs.length - 1 && acc + lens[si] < target) {
        acc += lens[si];
        si++;
      }
      var f = lens[si] > 0 ? Math.max(0, Math.min(1, (target - acc) / lens[si])) : 0.5;
      var sg = segs[si];
      pts.push([sg[0] + (sg[2] - sg[0]) * f, sg[1] + (sg[3] - sg[1]) * f]);
    }
    SHAPES[key] = { segs: segs, pts: pts };
  });

  function easeOutExpo(x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

  /* ------------------------------------------------------------------------
     4. Shared Sparkle State + Active HUD Control
     ------------------------------------------------------------------------ */
  var activeShape = initialShape;
  var prevShape = initialShape;
  var morphStart = performance.now();
  var manualLockUntil = 0;
  var hudUpdate = null;

  var globalMouse = { x: 0, y: 0, vx: 0, vy: 0 };
  var trailSparks = [];
  var lastTrailPos = { x: -999, y: -999, t: 0 };

  function setActiveShape(nextName, userTriggered) {
    var norm = normalizeShape(nextName);
    if (!SHAPES[norm]) return;
    if (userTriggered) manualLockUntil = Date.now() + 14000;
    if (norm === activeShape) return;
    prevShape = activeShape;
    activeShape = norm;
    morphStart = performance.now();
    if (hudUpdate) hudUpdate(activeShape);
  }

  window.setSparkleShape = function (nextShape, userTriggered) {
    setActiveShape(nextShape, userTriggered !== false);
  };

  /* ------------------------------------------------------------------------
     5. Minimal Floating Shape Selector HUD
     ------------------------------------------------------------------------ */
  function mountHUD() {
    var hud = document.createElement('div');
    hud.className = 'sparkle-hud';
    hud.setAttribute('aria-label', 'Sparkle shape selector');
    var info = SHAPE_META[activeShape] || SHAPE_META.server;
    hud.innerHTML =
      '<div class="sparkle-hud__header">' +
      '  <span class="sparkle-hud__dot" aria-hidden="true"></span>' +
      '  <span class="sparkle-hud__tag" id="sparkle-hud-tag">' + info.tag + '</span>' +
      '  <strong class="sparkle-hud__label" id="sparkle-hud-label">' + info.label + '</strong>' +
      '</div>' +
      '<div class="sparkle-hud__dots" role="group" aria-label="Switch sparkle shape">' +
      SHAPE_ORDER.map(function (id) {
        return (
          '<button type="button" class="sparkle-hud__btn' +
          (id === activeShape ? ' is-active' : '') +
          '" data-hud-shape="' + id + '" title="' + SHAPE_META[id].label + '" aria-label="Show ' + SHAPE_META[id].label + '"></button>'
        );
      }).join('') +
      '</div>';
    document.body.appendChild(hud);

    var tagEl = hud.querySelector('#sparkle-hud-tag');
    var labelEl = hud.querySelector('#sparkle-hud-label');
    var btns = Array.prototype.slice.call(hud.querySelectorAll('[data-hud-shape]'));
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveShape(btn.getAttribute('data-hud-shape'), true);
      });
    });
    hudUpdate = function (shapeId) {
      var m = SHAPE_META[shapeId] || SHAPE_META.server;
      if (tagEl) tagEl.textContent = m.tag;
      if (labelEl) labelEl.textContent = m.label;
      var heroPill = document.getElementById('hero-shape-pill');
      if (heroPill) heroPill.textContent = m.label;
      btns.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-hud-shape') === m.id);
      });
      var heroPicks = document.querySelectorAll('[data-sparkle-pick]');
      for (var hp = 0; hp < heroPicks.length; hp++) {
        heroPicks[hp].classList.toggle('is-active', heroPicks[hp].getAttribute('data-sparkle-pick') === m.id);
      }
    };
  }
  mountHUD();

  /* ------------------------------------------------------------------------
     6. Dedicated Empty-Space Sparkle Hologram Renderer (Matches Sparkle Reel!)
     ------------------------------------------------------------------------ */
  function createHoloSlot(el) {
    var canvas = el.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'holo-slot__canvas';
      canvas.setAttribute('aria-hidden', 'true');
      el.appendChild(canvas);
    }
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    var localShape = el.getAttribute('data-holo-fixed') ? normalizeShape(el.getAttribute('data-holo-fixed')) : null;
    var followGlobal = !localShape;
    var w = 0, h = 0, dpr = 1;
    var pointer = { active: false, nx: 0, ny: 0, mx: -999, my: -999 };

    function resize() {
      var rect = el.getBoundingClientRect();
      w = Math.max(120, Math.round(rect.width || 280));
      h = Math.max(120, Math.round(rect.height || 240));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    if (hasFinePointer) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        pointer.active = e.pointerType === 'mouse';
        pointer.mx = e.clientX - r.left;
        pointer.my = e.clientY - r.top;
        pointer.nx = ((pointer.mx / Math.max(1, r.width)) - 0.5) * 2;
        pointer.ny = ((pointer.my / Math.max(1, r.height)) - 0.5) * 2;
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        pointer.active = false;
        pointer.nx = 0;
        pointer.ny = 0;
      }, { passive: true });
    }

    el.addEventListener('click', function () {
      if (!followGlobal) return;
      var i = (SHAPE_ORDER.indexOf(activeShape) + 1) % SHAPE_ORDER.length;
      setActiveShape(SHAPE_ORDER[i], true);
    });

    return {
      el: el,
      resize: resize,
      draw: function (nowMs) {
        var t = nowMs * 0.001;
        var shapeKey = followGlobal ? activeShape : localShape;
        var prevKey = followGlobal ? prevShape : localShape;
        var lt = followGlobal ? Math.max(0, (nowMs - morphStart) * 0.001) : 2.0;
        var morph = easeOutExpo(Math.min(1, lt / 0.55));

        ctx.clearRect(0, 0, w, h);

        var cx = w * 0.5 + pointer.nx * 8;
        var cy = h * 0.5 + pointer.ny * 6;
        var s = Math.min(w, h) * 0.39;
        var rot = Math.sin(t * 2.2) * 0.04 + pointer.nx * 0.15;
        var cosR = Math.cos(rot), sinR = Math.sin(rot);

        // Soft obsidian-cyan radial aura matching original catalog-video.html
        var aura = ctx.createRadialGradient(cx, cy, s * 0.05, cx, cy, s * 1.48);
        aura.addColorStop(0, 'rgba(10, 38, 72, 0.58)');
        aura.addColorStop(0.50, 'rgba(4, 14, 28, 0.22)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);

        // Subtle moving tech grid matching first sparkle video design
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.055)';
        ctx.lineWidth = 1;
        var gStep = 44;
        var gx0 = (t * 22) % gStep;
        var gy0 = (t * 11) % gStep;
        ctx.beginPath();
        for (var gx = gx0; gx < w; gx += gStep) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
        for (var gy = gy0; gy < h; gy += gStep) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
        ctx.stroke();
        ctx.restore();

        ctx.globalCompositeOperation = 'lighter';

        // Morph shockwave ring
        if (followGlobal && lt < 0.65) {
          var rp = easeOutCubic(lt / 0.65);
          ctx.globalAlpha = (1 - rp) * 0.72;
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = 3 * (1 - rp) + 0.6;
          ctx.beginPath();
          ctx.arc(cx, cy, s * 0.2 + rp * s * 1.15, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Creative live FX matched to each shape (exact sparkle-reel style!)
        if (shapeKey === 'cctv') {
          var scanA = -0.35 + Math.sin(t * 3.1) * 0.28;
          var bx = cx + (0.35 * cosR + 0.08 * sinR) * s;
          var by = cy + (0.35 * sinR - 0.08 * cosR) * s;
          var beam = ctx.createRadialGradient(bx, by, 4, bx, by, s * 1.25);
          beam.addColorStop(0, 'rgba(0, 229, 255, 0.42)');
          beam.addColorStop(1, 'rgba(0, 229, 255, 0)');
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.arc(bx, by, s * 1.25, scanA - 0.24, scanA + 0.24);
          ctx.closePath();
          ctx.fill();
        } else if (shapeKey === 'server') {
          ctx.globalAlpha = 0.82;
          for (var col = -2; col <= 2; col++) {
            var sy = ((t * 1.3 + col * 0.29) % 1) * 1.3 - 0.65;
            var dx = cx + col * 0.16 * s;
            var dy = cy + sy * s;
            var ps = Math.max(12, s * 0.20);
            ctx.drawImage(sprWhite, dx - ps * 0.5, dy - ps * 0.5, ps, ps);
          }
        } else if (shapeKey === 'network') {
          var targets = [[-0.80, -0.44], [0.80, -0.44], [0, -0.80], [-0.58, 0.70], [0.58, 0.70]];
          ctx.globalAlpha = 0.9;
          targets.forEach(function (nd, ni) {
            var pf = (t * 1.15 + ni * 0.21) % 1;
            var px = cx + nd[0] * pf * s;
            var py = cy + (0.11 + (nd[1] - 0.11) * pf) * s;
            var ns = Math.max(10, s * 0.17);
            ctx.drawImage(sprWhite, px - ns * 0.5, py - ns * 0.5, ns, ns);
          });
        } else if (shapeKey === 'laptop') {
          ctx.globalAlpha = 0.88;
          ctx.strokeStyle = '#e0f7ff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (var wi = 0; wi <= 20; wi++) {
            var wf = wi / 20;
            var wx = cx + (-0.45 + wf * 0.90) * s;
            var wy = cy + (-0.22 + Math.sin(wf * 13 + t * 8) * 0.12) * s;
            if (wi === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        } else if (shapeKey === 'phone') {
          for (var ar = 0; ar < 3; ar++) {
            var ap = (t * 0.9 + ar * 0.33) % 1;
            ctx.globalAlpha = (1 - ap) * 0.82;
            ctx.strokeStyle = '#00e5ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx + 0.42 * s, cy - 0.36 * s, (0.16 + ap * 0.62) * s, -Math.PI * 0.55, 0.15);
            ctx.stroke();
          }
        } else if (shapeKey === 'printer') {
          var scanY = cy + (-0.25 + ((Math.sin(t * 2.4) + 1) * 0.5) * 0.52) * s;
          ctx.globalAlpha = 0.72;
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 0.56 * s, scanY);
          ctx.lineTo(cx + 0.56 * s, scanY);
          ctx.stroke();
        } else if (shapeKey === 'shield') {
          var ringR = s * (0.98 + Math.sin(t * 2.2) * 0.05);
          ctx.globalAlpha = 0.38;
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 8]);
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, t * 0.4, t * 0.4 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Dual-pass glowing blueprint wireframe (ultra fast — zero shadowBlur!)
        var curS = SHAPES[shapeKey] || SHAPES.server;
        var prvS = SHAPES[prevKey] || SHAPES.server;
        ctx.beginPath();
        for (var li = 0; li < curS.segs.length; li++) {
          var sg = curS.segs[li];
          var x1 = cx + (sg[0] * cosR - sg[1] * sinR) * s;
          var y1 = cy + (sg[0] * sinR + sg[1] * cosR) * s;
          var x2 = cx + (sg[2] * cosR - sg[3] * sinR) * s;
          var y2 = cy + (sg[2] * sinR + sg[3] * cosR) * s;
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.globalAlpha = 0.17;
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = '#9beeff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Exact dense 520-star sparkle silhouette from first catalog-video.html design!
        var swirl = Math.sin(morph * Math.PI) * 0.14;
        var unit = Math.max(0.75, s / 100);
        for (var i = 0; i < SPARK_COUNT; i++) {
          var a = prvS.pts[i];
          var b = curS.pts[i];
          var mx = a[0] + (b[0] - a[0]) * morph;
          var my = a[1] + (b[1] - a[1]) * morph;
          var px = cx + (mx * cosR - my * sinR) * s + Math.sin(t * 6 + i) * swirl * s * 0.55;
          var py = cy + (mx * sinR + my * cosR) * s + Math.cos(t * 5 + i) * swirl * s * 0.55;

          // Magnetic cursor push inside the open space hologram!
          var boost = 1;
          if (pointer.active) {
            var mdx = px - pointer.mx;
            var mdy = py - pointer.my;
            var mdSq = mdx * mdx + mdy * mdy;
            if (mdSq < 3600 && mdSq > 1) {
              var md = Math.sqrt(mdSq);
              var push = (1 - md / 60) * 18;
              px += (mdx / md) * push;
              py += (mdy / md) * push;
              boost = 1.45;
            }
          }

          var twinkle = (0.6 + 0.4 * Math.sin(t * 7.5 + i * 1.13)) * boost;
          ctx.globalAlpha = Math.min(1, twinkle * (0.85 + 0.15 * morph));
          // Exact 3-tier star scale (hero stars, medium stars, pinpoint micro stars)
          var sz = (i % 7 === 0 ? 18.5 : i % 3 === 0 ? 11.8 : 7.8) * unit;
          var spr = i % 5 === 0 ? sprWhite : (i % 2 === 0 ? sprCyan : sprBlue);
          ctx.drawImage(spr, px - sz * 0.5, py - sz * 0.5, sz, sz);
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    };
  }

  /* ------------------------------------------------------------------------
     7. Lightweight Ambient Background Starfield + Cursor Sparkle Trail
     ------------------------------------------------------------------------ */
  var bgCanvas = document.getElementById('electric-particles');
  var wmCanvas = document.getElementById('wm-3d-backdrop');
  if (wmCanvas) wmCanvas.style.display = 'none'; // No heavy WebGL layer!

  var bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
  var bw = 0, bh = 0, bdpr = 1;
  var dust = [];

  function initBg() {
    if (!bgCanvas || !bgCtx) return;
    bdpr = Math.min(window.devicePixelRatio || 1, 1.5);
    bw = window.innerWidth;
    bh = window.innerHeight;
    bgCanvas.width = Math.round(bw * bdpr);
    bgCanvas.height = Math.round(bh * bdpr);
    bgCtx.setTransform(bdpr, 0, 0, bdpr, 0, 0);

    var count = bw < 768 ? 38 : 72;
    dust = [];
    for (var i = 0; i < count; i++) {
      dust.push({
        x: Math.random() * bw,
        y: Math.random() * bh,
        sz: bw < 768 ? (9 + (i % 3) * 4) : (11 + (i % 4) * 5),
        vy: -0.14 - (i % 4) * 0.06,
        ph: Math.random() * Math.PI * 2,
        sp: 0.018 + (i % 5) * 0.008
      });
    }
  }
  initBg();

  function drawBg(t) {
    if (!bgCtx) return;
    bgCtx.clearRect(0, 0, bw, bh);
    bgCtx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < dust.length; i++) {
      var st = dust[i];
      if (!prefersReduced) {
        st.y += st.vy;
        st.ph += st.sp;
        if (st.y < -20) {
          st.y = bh + 20;
          st.x = Math.random() * bw;
        }
      }
      var sx = st.x + globalMouse.x * 10;
      var sy = st.y + globalMouse.y * 8;
      var alpha = 0.22 + 0.48 * Math.abs(Math.sin(st.ph));
      bgCtx.globalAlpha = alpha * (bw < 768 ? 0.68 : 0.85);
      var spr = i % 3 === 0 ? sprWhite : sprCyan;
      bgCtx.drawImage(spr, sx - st.sz * 0.5, sy - st.sz * 0.5, st.sz, st.sz);
    }

    // Trailing 4-point cursor sparkles (desktop only)
    for (var k = trailSparks.length - 1; k >= 0; k--) {
      var ts = trailSparks[k];
      ts.x += ts.vx;
      ts.y += ts.vy;
      ts.vx *= 0.95;
      ts.vy *= 0.95;
      ts.life -= ts.decay;
      if (ts.life <= 0) {
        trailSparks.splice(k, 1);
      } else {
        bgCtx.globalAlpha = ts.life * 0.88;
        var s = ts.sz * (0.65 + ts.life * 0.45);
        bgCtx.drawImage(ts.spr, ts.x - s * 0.5, ts.y - s * 0.5, s, s);
      }
    }

    bgCtx.globalCompositeOperation = 'source-over';
    bgCtx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------------
     8. Mount All .holo-slot Elements Across Every Page
     ------------------------------------------------------------------------ */
  var slotEls = Array.prototype.slice.call(document.querySelectorAll('.holo-slot'));
  var slots = slotEls.map(createHoloSlot).filter(Boolean);

  // Pointer tracking for parallax + trailing sparkles
  if (hasFinePointer && !prefersReduced) {
    window.addEventListener('pointermove', function (e) {
      globalMouse.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      globalMouse.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

      if (e.pointerType !== 'mouse') return;
      var dist = Math.hypot(e.clientX - lastTrailPos.x, e.clientY - lastTrailPos.y);
      var now = performance.now();
      if (dist > 14 && now - lastTrailPos.t > 28) {
        if (trailSparks.length > 42) trailSparks.shift();
        var angle = Math.random() * Math.PI * 2;
        trailSparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * 0.7,
          vy: Math.sin(angle) * 0.7 - 0.35,
          sz: 14 + Math.random() * 14,
          life: 1,
          decay: 0.028 + Math.random() * 0.02,
          spr: Math.random() > 0.5 ? sprWhite : sprCyan
        });
        lastTrailPos.x = e.clientX;
        lastTrailPos.y = e.clientY;
        lastTrailPos.t = now;
      }
    }, { passive: true });
  }

  // Smooth auto-cycle when user is not interacting (keeps pages alive!)
  var cycleIdx = Math.max(0, SHAPE_ORDER.indexOf(activeShape));
  window.setInterval(function () {
    if (document.hidden || prefersReduced) return;
    if (Date.now() < manualLockUntil) return;
    if (window.scrollY > 220) return;
    cycleIdx = (cycleIdx + 1) % SHAPE_ORDER.length;
    setActiveShape(SHAPE_ORDER[cycleIdx], false);
  }, 4200);

  // Scroll-driven shape morphing matched to page sections
  var scrollTargets = Array.prototype.slice.call(document.querySelectorAll('[data-service-shape]'));
  if (scrollTargets.length > 0) {
    window.addEventListener('scroll', function () {
      if (Date.now() < manualLockUntil) return;
      if (window.scrollY < 160) return;
      var mid = window.innerHeight * 0.45;
      var best = null, bestDist = Infinity;
      for (var i = 0; i < scrollTargets.length; i++) {
        var r = scrollTargets[i].getBoundingClientRect();
        var d = Math.abs((r.top + r.height * 0.5) - mid);
        if (d < bestDist) { bestDist = d; best = scrollTargets[i]; }
      }
      if (best) setActiveShape(best.getAttribute('data-service-shape'), false);
    }, { passive: true });
  }

  // Debounced clean resize handler
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      initBg();
      slots.forEach(function (s) { s.resize(); });
    }, 100);
  }, { passive: true });

  /* ------------------------------------------------------------------------
     9. Single Unified 60fps rAF Loop (Pauses automatically when tab is hidden!)
     ------------------------------------------------------------------------ */
  function frame(now) {
    if (!document.hidden) {
      drawBg(now * 0.001);
      for (var i = 0; i < slots.length; i++) {
        slots[i].draw(now);
      }
    }
    if (!prefersReduced) {
      requestAnimationFrame(frame);
    }
  }

  if (prefersReduced) {
    frame(performance.now());
  } else {
    requestAnimationFrame(frame);
  }
})();
