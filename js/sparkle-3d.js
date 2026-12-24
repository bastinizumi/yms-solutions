/* ==========================================================================
   YMS SOLUTIONS — INTERACTIVE 3D HARDWARE SPARKLE ENGINE
   Recognizable YMS-domain 3D point-cloud + blueprint wireframe morphing:
   Server Rack • CCTV Camera • Network Mesh • Workstation • Shield • IP Phone • Printer
   With live mouse parallax, 3D cursor magnetic swirl & trailing 4-point sparkles
   ========================================================================== */

(function () {
  'use strict';

  var container = document.getElementById('wm-3d-backdrop');
  var fallbackCanvas = document.getElementById('electric-particles');
  var body = document.body;
  var initialShape = (body && body.getAttribute('data-shape')) || 'server';
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     Domain Shape Registry (normalized aliases supported)
     ------------------------------------------------------------------------ */
  var SHAPE_META = {
    server:  { id: 'server',  label: 'Server Rack',    tag: 'INFRASTRUCTURE' },
    cctv:    { id: 'cctv',    label: 'CCTV Camera',    tag: 'SURVEILLANCE' },
    network: { id: 'network', label: 'Network Mesh',   tag: 'CONNECTIVITY' },
    laptop:  { id: 'laptop',  label: 'Workstation',    tag: 'COMPUTING' },
    shield:  { id: 'shield',  label: 'Cyber Shield',   tag: 'SECURITY' },
    phone:   { id: 'phone',   label: 'IP Telecom',     tag: 'COMMUNICATION' },
    printer: { id: 'printer', label: 'Office Printer', tag: 'PRINT & IMAGING' }
  };

  var SHAPE_ORDER = ['server', 'cctv', 'network', 'laptop', 'shield', 'phone', 'printer'];

  function normalizeShape(name) {
    var map = {
      sphere: 'server',
      code: 'server',
      server: 'server',
      cube: 'cctv',
      camera: 'cctv',
      cctv: 'cctv',
      chart: 'network',
      network: 'network',
      laptop: 'laptop',
      computing: 'laptop',
      shield: 'shield',
      security: 'shield',
      helix: 'phone',
      telecom: 'phone',
      phone: 'phone',
      printer: 'printer',
      print: 'printer'
    };
    return map[String(name || '').toLowerCase()] || 'server';
  }

  initialShape = normalizeShape(initialShape);

  /* ------------------------------------------------------------------------
     Cursor Sparkle Trail Overlay (Desktop / Fine Pointer Only)
     ------------------------------------------------------------------------ */
  function initCursorSparkleTrail() {
    if (prefersReduced || !hasFinePointer) return;

    var trailCanvas = document.createElement('canvas');
    trailCanvas.id = 'cursor-sparkles';
    trailCanvas.setAttribute('aria-hidden', 'true');
    trailCanvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:950;';
    document.body.appendChild(trailCanvas);

    var ctx = trailCanvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0;
    var h = 0;
    var sparks = [];
    var lastX = -999;
    var lastY = -999;
    var lastSpawn = 0;
    var palette = ['#ffffff', '#e0f7ff', '#00e5ff', '#38bdf8'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      trailCanvas.width = Math.floor(w * dpr);
      trailCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function spawn(x, y, count, boost) {
      for (var i = 0; i < count; i++) {
        if (sparks.length > 90) sparks.shift();
        var angle = Math.random() * Math.PI * 2;
        var speed = (0.25 + Math.random() * 1.15) * (boost || 1);
        sparks.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          size: 2.2 + Math.random() * 4.4,
          life: 1,
          decay: 0.022 + Math.random() * 0.022,
          rot: Math.random() * Math.PI * 0.5,
          vrot: (Math.random() - 0.5) * 0.08,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }

    window.addEventListener(
      'pointermove',
      function (e) {
        if (e.pointerType !== 'mouse') return;
        var dx = e.clientX - lastX;
        var dy = e.clientY - lastY;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var now = performance.now();
        if (dist > 10 && now - lastSpawn > 24) {
          spawn(e.clientX, e.clientY, dist > 40 ? 2 : 1, Math.min(dist / 35, 1.8));
          lastX = e.clientX;
          lastY = e.clientY;
          lastSpawn = now;
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerdown',
      function (e) {
        if (e.pointerType !== 'mouse') return;
        spawn(e.clientX, e.clientY, 7, 1.8);
      },
      { passive: true }
    );

    function drawFourPointStar(s) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = Math.max(0, s.life * 0.85);
      var r = s.size * (0.65 + s.life * 0.55);
      var inner = r * 0.18;

      ctx.fillStyle = s.color;
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(inner, -inner, r, 0);
      ctx.quadraticCurveTo(inner, inner, 0, r);
      ctx.quadraticCurveTo(-inner, inner, -r, 0);
      ctx.quadraticCurveTo(-inner, -inner, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function renderTrail() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (var i = sparks.length - 1; i >= 0; i--) {
          var s = sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.96;
          s.vy *= 0.96;
          s.rot += s.vrot;
          s.life -= s.decay;
          if (s.life <= 0) {
            sparks.splice(i, 1);
          } else {
            drawFourPointStar(s);
          }
        }
      }
      requestAnimationFrame(renderTrail);
    }
    requestAnimationFrame(renderTrail);
  }

  /* ------------------------------------------------------------------------
     2D Canvas Fallback (if WebGL is unavailable)
     ------------------------------------------------------------------------ */
  function initFallback2D() {
    if (!fallbackCanvas) return;
    var ctx = fallbackCanvas.getContext('2d');
    if (!ctx) return;

    var w = 0;
    var h = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var stars = [];
    var pool = ['#e0f7ff', '#00e5ff', '#0ea5e9', '#38bdf8'];
    var mx = -999;
    var my = -999;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      fallbackCanvas.width = Math.floor(w * dpr);
      fallbackCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'pointermove',
      function (e) {
        mx = e.clientX;
        my = e.clientY;
      },
      { passive: true }
    );

    var count = window.innerWidth < 768 ? 50 : 110;
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + Math.random() * 1.5,
        vy: -0.08 - Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
        color: pool[i % pool.length]
      });
    }

    function drawStar(x, y, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.4);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e0f7ff';
      for (var rot = 0; rot < 2; rot++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 2.8, Math.max(0.45, r * 0.2), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var ox = 0;
        var oy = 0;
        if (!prefersReduced) {
          s.y += s.vy;
          s.phase += s.speed;
          if (s.y < -12) {
            s.y = h + 12;
            s.x = Math.random() * w;
          }
          var dx = s.x - mx;
          var dy = s.y - my;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130 && dist > 1) {
            var push = (1 - dist / 130) * 26;
            ox = (dx / dist) * push;
            oy = (dy / dist) * push;
          }
        }
        var alpha = 0.28 + 0.56 * Math.abs(Math.sin(s.phase));
        drawStar(s.x + ox, s.y + oy, s.r, s.color, alpha);
      }
      if (!prefersReduced && !document.hidden) {
        requestAnimationFrame(tick);
      }
    }
    tick();
  }

  /* ------------------------------------------------------------------------
     Floating Shape Morph Indicator HUD (clickable, sleek & subtle)
     ------------------------------------------------------------------------ */
  function createShapeHUD(onSelect) {
    var hud = document.createElement('div');
    hud.className = 'sparkle-hud';
    hud.setAttribute('aria-label', '3D background hologram shape selector');

    var metaHtml = SHAPE_META[initialShape] || SHAPE_META.server;
    hud.innerHTML =
      '<div class="sparkle-hud__header">' +
      '  <span class="sparkle-hud__dot" aria-hidden="true"></span>' +
      '  <span class="sparkle-hud__tag" id="sparkle-hud-tag">' + metaHtml.tag + '</span>' +
      '  <strong class="sparkle-hud__label" id="sparkle-hud-label">' + metaHtml.label + '</strong>' +
      '</div>' +
      '<div class="sparkle-hud__dots" role="group" aria-label="Switch hologram shape">' +
      SHAPE_ORDER.map(function (id) {
        return (
          '<button type="button" class="sparkle-hud__btn' +
          (id === initialShape ? ' is-active' : '') +
          '" data-hud-shape="' + id + '" title="' + SHAPE_META[id].label + '" aria-label="Show ' + SHAPE_META[id].label + ' hologram"></button>'
        );
      }).join('') +
      '</div>';

    document.body.appendChild(hud);

    var tagEl = hud.querySelector('#sparkle-hud-tag');
    var labelEl = hud.querySelector('#sparkle-hud-label');
    var btns = Array.prototype.slice.call(hud.querySelectorAll('[data-hud-shape]'));

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var shape = btn.getAttribute('data-hud-shape');
        if (onSelect) onSelect(shape, true);
      });
    });

    return {
      update: function (shapeId) {
        var info = SHAPE_META[shapeId] || SHAPE_META.server;
        if (tagEl) tagEl.textContent = info.tag;
        if (labelEl) labelEl.textContent = info.label;
        btns.forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-hud-shape') === info.id);
        });
      }
    };
  }

  /* ------------------------------------------------------------------------
     Three.js WebGL Recognizable Blueprint + Sparkle Engine
     ------------------------------------------------------------------------ */
  var THREE = window.THREE;
  if (!container || typeof THREE === 'undefined') {
    initFallback2D();
    initCursorSparkleTrail();
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: container.tagName === 'CANVAS' ? container : undefined,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    initFallback2D();
    initCursorSparkleTrail();
    return;
  }

  if (!renderer || !renderer.getContext()) {
    initFallback2D();
    initCursorSparkleTrail();
    return;
  }

  if (fallbackCanvas) {
    fallbackCanvas.style.display = 'none';
  }

  var isMobile = window.innerWidth < 768;
  var SHAPE_COUNT = isMobile ? 1050 : 2100;
  var DUST_COUNT = isMobile ? 180 : 380;
  var TOTAL_COUNT = SHAPE_COUNT + DUST_COUNT;

  function createSparkleTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    var center = 64;

    // Crisp pinpoint core with soft cyan halo
    var grad = ctx.createRadialGradient(center, center, 0, center, center, 44);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.14, 'rgba(224, 247, 255, 0.96)');
    grad.addColorStop(0.32, 'rgba(0, 229, 255, 0.45)');
    grad.addColorStop(0.62, 'rgba(14, 165, 233, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Sharp needle 4-point star flare
    ctx.save();
    ctx.translate(center, center);
    for (var r = 0; r < 2; r++) {
      ctx.rotate(Math.PI / 2);
      var rayGrad = ctx.createLinearGradient(-56, 0, 56, 0);
      rayGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      rayGrad.addColorStop(0.38, 'rgba(224, 247, 255, 0.88)');
      rayGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
      rayGrad.addColorStop(0.62, 'rgba(224, 247, 255, 0.88)');
      rayGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /* ------------------------------------------------------------------------
     Deterministic Geometric Segment & Arc Builder (Shared by Particles + Lines)
     ------------------------------------------------------------------------ */
  function createBlueprintBuilder() {
    var segments = []; // each: [x1, y1, z1, x2, y2, z2, weight]
    var accents = [];  // extra standalone bright points [x, y, z]

    function line(x1, y1, z1, x2, y2, z2, w) {
      var len = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1) + (z2 - z1) * (z2 - z1));
      if (len < 0.001) return;
      segments.push([x1, y1, z1, x2, y2, z2, len * (w || 1)]);
    }

    function rect(cx, cy, cz, w, h, weight) {
      var hw = w * 0.5;
      var hh = h * 0.5;
      line(cx - hw, cy - hh, cz, cx + hw, cy - hh, cz, weight);
      line(cx + hw, cy - hh, cz, cx + hw, cy + hh, cz, weight);
      line(cx + hw, cy + hh, cz, cx - hw, cy + hh, cz, weight);
      line(cx - hw, cy + hh, cz, cx - hw, cy - hh, cz, weight);
    }

    function box(cx, cy, cz, w, h, d, weight) {
      var hw = w * 0.5;
      var hh = h * 0.5;
      var hd = d * 0.5;
      var wt = weight || 1;
      // front & back
      rect(cx, cy, cz + hd, w, h, wt);
      rect(cx, cy, cz - hd, w, h, wt);
      // pillars
      line(cx - hw, cy - hh, cz - hd, cx - hw, cy - hh, cz + hd, wt);
      line(cx + hw, cy - hh, cz - hd, cx + hw, cy - hh, cz + hd, wt);
      line(cx + hw, cy + hh, cz - hd, cx + hw, cy + hh, cz + hd, wt);
      line(cx - hw, cy + hh, cz - hd, cx - hw, cy + hh, cz + hd, wt);
    }

    function circle(cx, cy, cz, r, segs, plane, startA, endA, weight) {
      var a0 = startA !== undefined ? startA : 0;
      var a1 = endA !== undefined ? endA : Math.PI * 2;
      var steps = segs || 28;
      var px, py, pz;
      for (var i = 0; i <= steps; i++) {
        var a = a0 + (a1 - a0) * (i / steps);
        var u = Math.cos(a) * r;
        var v = Math.sin(a) * r;
        var x = cx, y = cy, z = cz;
        if (plane === 'yz') { y += u; z += v; }
        else if (plane === 'xz') { x += u; z += v; }
        else { x += u; y += v; }
        if (i > 0) line(px, py, pz, x, y, z, weight || 1);
        px = x; py = y; pz = z;
      }
    }

    function dot(x, y, z) {
      accents.push([x, y, z]);
    }

    function sample(totalCount, dustOffsets) {
      var pos = new Float32Array((totalCount + dustOffsets.length / 3) * 3);
      var totalW = 0;
      for (var s = 0; s < segments.length; s++) totalW += segments[s][6];
      if (totalW <= 0) totalW = 1;

      var lineCount = Math.max(100, Math.floor(totalCount * 0.9));
      var written = 0;

      // Distribute points along segments proportionally to length & weight
      for (var i = 0; i < segments.length && written < lineCount; i++) {
        var seg = segments[i];
        var segPts = i === segments.length - 1
          ? (lineCount - written)
          : Math.max(2, Math.round((seg[6] / totalW) * lineCount));
        if (written + segPts > lineCount) segPts = lineCount - written;

        for (var p = 0; p < segPts; p++) {
          var t = segPts > 1 ? p / (segPts - 1) : 0.5;
          // tiny deterministic jitter for organic starlight shimmer without losing crisp edges
          var jx = (Math.sin(written * 12.9898) * 43758.5453 % 1) * 0.028;
          var jy = (Math.sin(written * 78.233) * 19341.123 % 1) * 0.028;
          var jz = (Math.sin(written * 39.425) * 28473.456 % 1) * 0.028;
          var idx = written * 3;
          pos[idx]     = seg[0] + (seg[3] - seg[0]) * t + jx;
          pos[idx + 1] = seg[1] + (seg[4] - seg[1]) * t + jy;
          pos[idx + 2] = seg[2] + (seg[5] - seg[2]) * t + jz;
          written++;
        }
      }

      // Fill remaining points with bright accents (LEDs, lens dots, nodes)
      while (written < totalCount) {
        var idx2 = written * 3;
        if (accents.length > 0) {
          var a = accents[written % accents.length];
          var angle = written * 2.399;
          var rad = (written % 5) * 0.008;
          pos[idx2]     = a[0] + Math.cos(angle) * rad;
          pos[idx2 + 1] = a[1] + Math.sin(angle) * rad;
          pos[idx2 + 2] = a[2];
        } else {
          var fb = segments[written % segments.length];
          pos[idx2]     = (fb[0] + fb[3]) * 0.5;
          pos[idx2 + 1] = (fb[1] + fb[4]) * 0.5;
          pos[idx2 + 2] = (fb[2] + fb[5]) * 0.5;
        }
        written++;
      }

      // Append floating starlight dust
      var dustLen = dustOffsets.length;
      for (var d = 0; d < dustLen; d++) {
        pos[totalCount * 3 + d] = dustOffsets[d];
      }

      // Also return flat vertex array for Three.js LineSegments wireframe blueprint
      var lineVerts = new Float32Array(segments.length * 6);
      for (var l = 0; l < segments.length; l++) {
        var sg = segments[l];
        var li = l * 6;
        lineVerts[li]     = sg[0];
        lineVerts[li + 1] = sg[1];
        lineVerts[li + 2] = sg[2];
        lineVerts[li + 3] = sg[3];
        lineVerts[li + 4] = sg[4];
        lineVerts[li + 5] = sg[5];
      }

      return { positions: pos, lineVerts: lineVerts };
    }

    return { line: line, rect: rect, box: box, circle: circle, dot: dot, sample: sample };
  }

  /* ------------------------------------------------------------------------
     Build All 7 Recognizable YMS Hardware Blueprint Shapes
     ------------------------------------------------------------------------ */
  function buildShape(type) {
    var b = createBlueprintBuilder();

    if (type === 'server') {
      // Tall 42U Enterprise Server Rack Cabinet
      b.box(0, 0, 0, 1.56, 2.75, 1.05, 1.5);
      // Outer recessed bezel frame on front
      b.rect(0, 0, 0.55, 1.38, 2.55, 1.4);
      // 7 horizontal rack-mount blade chassis units
      for (var u = 0; u < 7; u++) {
        var uy = -1.04 + u * 0.345;
        b.rect(0, uy, 0.55, 1.28, 0.25, 1.2);
        // 3 drive bays inside each blade
        b.line(-0.22, uy - 0.11, 0.55, -0.22, uy + 0.11, 0.55, 0.6);
        b.line(0.18, uy - 0.11, 0.55, 0.18, uy + 0.11, 0.55, 0.6);
        // Front status LED clusters
        b.dot(-0.55, uy, 0.56);
        b.dot(-0.46, uy, 0.56);
        b.dot(0.50, uy, 0.56);
        // Back horizontal divider hint
        b.line(-0.76, uy, -0.52, 0.76, uy, -0.52, 0.35);
      }
      // Side rack rail accents
      b.line(-0.78, -0.9, 0.18, -0.78, 0.9, 0.18, 0.55);
      b.line(0.78, -0.9, 0.18, 0.78, 0.9, 0.18, 0.55);
      // Feet / caster base
      b.box(-0.62, -1.43, 0, 0.16, 0.1, 0.92, 0.7);
      b.box(0.62, -1.43, 0, 0.16, 0.1, 0.92, 0.7);
      // Subtle top cooling vent fan circle
      b.circle(0, 1.375, 0, 0.36, 20, 'xz', 0, Math.PI * 2, 0.85);
    }

    else if (type === 'cctv') {
      // Unmistakable Bullet CCTV Security Camera (angled profile + glowing lens!)
      // Main camera barrel body
      b.box(-0.18, 0.25, 0, 1.48, 0.72, 0.72, 1.5);
      // Sun-shield visor hood extending past lens
      b.line(-0.92, 0.66, 0.39, 0.76, 0.66, 0.39, 1.6);
      b.line(-0.92, 0.66, -0.39, 0.76, 0.66, -0.39, 1.6);
      b.line(0.76, 0.66, -0.39, 0.76, 0.66, 0.39, 1.6);
      b.line(0.76, 0.66, 0.39, 0.64, 0.42, 0.39, 1.0);
      b.line(0.76, 0.66, -0.39, 0.64, 0.42, -0.39, 1.0);

      // Front circular glass lens rings (yz plane facing right +X)
      b.circle(0.58, 0.25, 0, 0.33, 30, 'yz', 0, Math.PI * 2, 2.0);
      b.circle(0.62, 0.25, 0, 0.22, 24, 'yz', 0, Math.PI * 2, 1.8);
      b.circle(0.64, 0.25, 0, 0.10, 18, 'yz', 0, Math.PI * 2, 1.6);
      // Rear body circular cap outline
      b.circle(-0.92, 0.25, 0, 0.33, 24, 'yz', 0, Math.PI * 2, 1.1);

      // IR night-vision LED ring dots around lens
      for (var ir = 0; ir < 8; ir++) {
        var ira = (ir / 8) * Math.PI * 2;
        b.dot(0.61, 0.25 + Math.cos(ira) * 0.275, Math.sin(ira) * 0.275);
      }
      b.dot(0.66, 0.25, 0);

      // Angled wall-mount bracket arm underneath
      b.line(-0.35, -0.11, 0, -0.68, -0.82, 0, 1.5);
      b.line(-0.22, -0.11, 0, -0.55, -0.82, 0, 1.2);
      // Swivel collar joint
      b.circle(-0.28, -0.14, 0, 0.12, 16, 'xy', 0, Math.PI * 2, 1.0);
      // Wall mounting plate (left-bottom)
      b.box(-0.98, -0.78, 0, 0.12, 0.88, 0.72, 1.5);
      b.line(-0.55, -0.82, 0, -0.92, -0.82, 0, 1.4);
      b.line(-0.55, -0.82, 0.14, -0.92, -0.68, 0.14, 0.8);
      b.line(-0.55, -0.82, -0.14, -0.92, -0.68, -0.14, 0.8);

      // Subtle holographic surveillance FOV cone rays extending forward
      b.line(0.64, 0.25, 0, 1.72, 0.88, 0.56, 0.65);
      b.line(0.64, 0.25, 0, 1.72, 0.88, -0.56, 0.65);
      b.line(0.64, 0.25, 0, 1.72, -0.44, 0.56, 0.65);
      b.line(0.64, 0.25, 0, 1.72, -0.44, -0.56, 0.65);
      b.rect(1.72, 0.22, 0, 0.0, 1.32, 0.45);
      b.line(1.72, 0.88, -0.56, 1.72, 0.88, 0.56, 0.55);
      b.line(1.72, 0.88, 0.56, 1.72, -0.44, 0.56, 0.55);
      b.line(1.72, -0.44, 0.56, 1.72, -0.44, -0.56, 0.55);
      b.line(1.72, -0.44, -0.56, 1.72, 0.88, -0.56, 0.55);
    }

    else if (type === 'network') {
      // Enterprise Rack Switch + Radiating Wi-Fi Signal Arcs + Connected Mesh Nodes
      b.box(0, -0.42, 0, 2.35, 0.42, 0.92, 1.5);
      // Ethernet port row on front
      for (var ep = 0; ep < 10; ep++) {
        var ex = -0.92 + ep * 0.205;
        b.rect(ex, -0.42, 0.47, 0.13, 0.12, 0.95);
        b.dot(ex, -0.32, 0.48);
      }
      // Radiating Wi-Fi signal arcs rising above switch
      b.dot(0, 0.02, 0);
      b.circle(0, 0.02, 0, 0.42, 22, 'xy', Math.PI * 0.22, Math.PI * 0.78, 1.7);
      b.circle(0, 0.02, 0, 0.78, 26, 'xy', Math.PI * 0.20, Math.PI * 0.80, 1.7);
      b.circle(0, 0.02, 0, 1.14, 30, 'xy', Math.PI * 0.18, Math.PI * 0.82, 1.6);

      // Connected satellite mesh nodes (left, right, top-left, top-right, bottom)
      var nodes = [
        [-1.45, 0.72, 0.28],
        [1.45, 0.72, -0.25],
        [-1.08, -1.15, 0.2],
        [1.08, -1.15, -0.2],
        [0, 1.38, 0.05]
      ];
      for (var n = 0; n < nodes.length; n++) {
        var nd = nodes[n];
        b.circle(nd[0], nd[1], nd[2], 0.16, 16, 'xy', 0, Math.PI * 2, 1.3);
        b.dot(nd[0], nd[1], nd[2]);
        b.line(nd[0], nd[1], nd[2], 0, -0.21, 0, 0.75);
      }
      b.line(nodes[0][0], nodes[0][1], nodes[0][2], nodes[4][0], nodes[4][1], nodes[4][2], 0.6);
      b.line(nodes[1][0], nodes[1][1], nodes[1][2], nodes[4][0], nodes[4][1], nodes[4][2], 0.6);
    }

    else if (type === 'laptop') {
      // Open Enterprise Workstation Laptop (angled screen + tilted keyboard deck)
      // Screen Lid (slightly tilted back at ~15 deg)
      var sTopY = 1.02;
      var sBotY = -0.34;
      var sTopZ = -0.58;
      var sBotZ = -0.22;
      var w = 1.24;
      // Outer screen chassis
      b.line(-w, sBotY, sBotZ, w, sBotY, sBotZ, 1.8);
      b.line(w, sBotY, sBotZ, w, sTopY, sTopZ, 1.8);
      b.line(w, sTopY, sTopZ, -w, sTopY, sTopZ, 1.8);
      b.line(-w, sTopY, sTopZ, -w, sBotY, sBotZ, 1.8);
      // Inner screen bezel
      var iw = 1.12;
      b.line(-iw, sBotY + 0.10, sBotZ - 0.02, iw, sBotY + 0.10, sBotZ - 0.02, 1.2);
      b.line(iw, sBotY + 0.10, sBotZ - 0.02, iw, sTopY - 0.09, sTopZ + 0.02, 1.2);
      b.line(iw, sTopY - 0.09, sTopZ + 0.02, -iw, sTopY - 0.09, sTopZ + 0.02, 1.2);
      b.line(-iw, sTopY - 0.09, sTopZ + 0.02, -iw, sBotY + 0.10, sBotZ - 0.02, 1.2);
      // Glowing analytic sine wave across screen
      var px, py, pz;
      for (var sw = 0; sw <= 24; sw++) {
        var frac = sw / 24;
        var sx = -0.92 + frac * 1.84;
        var sy = 0.34 + Math.sin(frac * Math.PI * 3) * 0.24;
        var sz = -0.40 + (sy - 0.34) * (-0.24);
        if (sw > 0) b.line(px, py, pz, sx, sy, sz, 1.1);
        px = sx; py = sy; pz = sz;
      }
      // Keyboard deck base
      var bFrontY = -0.68;
      var bFrontZ = 0.96;
      b.line(-w, sBotY, sBotZ, -w - 0.12, bFrontY, bFrontZ, 1.8);
      b.line(w, sBotY, sBotZ, w + 0.12, bFrontY, bFrontZ, 1.8);
      b.line(-w - 0.12, bFrontY, bFrontZ, w + 0.12, bFrontY, bFrontZ, 1.8);
      // Thickness edge under front lip
      b.line(-w - 0.12, bFrontY - 0.09, bFrontZ, w + 0.12, bFrontY - 0.09, bFrontZ, 1.3);
      b.line(-w - 0.12, bFrontY, bFrontZ, -w - 0.12, bFrontY - 0.09, bFrontZ, 1.1);
      b.line(w + 0.12, bFrontY, bFrontZ, w + 0.12, bFrontY - 0.09, bFrontZ, 1.1);
      // Keyboard horizontal row hints
      for (var kr = 1; kr <= 4; kr++) {
        var kf = kr * 0.14;
        var ky = sBotY + (bFrontY - sBotY) * kf;
        var kz = sBotZ + (bFrontZ - sBotZ) * kf;
        var kw = w - 0.14 + kf * 0.12;
        b.line(-kw, ky, kz, kw, ky, kz, 0.7);
      }
      // Trackpad outline
      b.line(-0.34, -0.58, 0.62, 0.34, -0.58, 0.62, 0.9);
      b.line(0.34, -0.58, 0.62, 0.38, -0.65, 0.88, 0.9);
      b.line(0.38, -0.65, 0.88, -0.38, -0.65, 0.88, 0.9);
      b.line(-0.38, -0.65, 0.88, -0.34, -0.58, 0.62, 0.9);
      b.dot(0, sTopY - 0.045, sTopZ + 0.01); // webcam dot
    }

    else if (type === 'shield') {
      // Iconic Cybersecurity Shield with Inner Checkmark & Encryption Ring
      var pts = [
        [0, 1.38],
        [1.06, 0.96],
        [0.98, -0.02],
        [0.58, -0.78],
        [0, -1.36],
        [-0.58, -0.78],
        [-0.98, -0.02],
        [-1.06, 0.96]
      ];
      for (var si = 0; si < pts.length; si++) {
        var p1 = pts[si];
        var p2 = pts[(si + 1) % pts.length];
        // Front & back shield frames
        b.line(p1[0], p1[1], 0.14, p2[0], p2[1], 0.14, 1.8);
        b.line(p1[0], p1[1], -0.14, p2[0], p2[1], -0.14, 1.4);
        b.line(p1[0], p1[1], 0.14, p1[0], p1[1], -0.14, 0.9);
        // Inner bevel contour
        b.line(p1[0] * 0.78, p1[1] * 0.78, 0.18, p2[0] * 0.78, p2[1] * 0.78, 0.18, 1.2);
      }
      // Bold checkmark inside center
      b.line(-0.42, 0.02, 0.20, -0.08, -0.36, 0.20, 2.2);
      b.line(-0.08, -0.36, 0.20, 0.50, 0.38, 0.20, 2.2);
      // Orbiting perimeter encryption ring
      b.circle(0, 0, 0, 1.56, 36, 'xz', 0, Math.PI * 2, 0.6);
      b.dot(0, 1.38, 0.16);
      b.dot(0, -1.36, 0.16);
    }

    else if (type === 'phone') {
      // Executive IP Desk Phone + Radiating Voice Signal Arcs
      // Angled base unit
      b.box(0.08, -0.22, -0.08, 1.85, 1.45, 0.52, 1.45);
      // Recessed LCD screen on upper half of base
      b.rect(0.24, 0.18, 0.22, 1.12, 0.46, 1.6);
      // 3x4 keypad grid dots on lower half
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 3; col++) {
          var kx = -0.14 + col * 0.34;
          var ky = -0.28 - row * 0.17;
          b.dot(kx, ky, 0.22);
          b.rect(kx, ky, 0.22, 0.18, 0.10, 0.45);
        }
      }
      // Vertical handset resting on left side
      b.box(-0.72, -0.08, 0.28, 0.34, 1.65, 0.28, 1.7);
      // Earpiece & mouthpiece caps
      b.box(-0.72, 0.56, 0.34, 0.40, 0.34, 0.32, 1.3);
      b.box(-0.72, -0.72, 0.34, 0.40, 0.34, 0.32, 1.3);
      // Radiating VoIP telecom wave arcs top-right
      b.circle(0.55, 0.65, 0.1, 0.45, 20, 'xy', 0.1, Math.PI * 0.6, 1.5);
      b.circle(0.55, 0.65, 0.1, 0.80, 24, 'xy', 0.05, Math.PI * 0.65, 1.4);
      b.circle(0.55, 0.65, 0.1, 1.14, 28, 'xy', 0.02, Math.PI * 0.68, 1.2);
    }

    else if (type === 'printer') {
      // Sleek Multifunction Office Printer
      // Main chassis box
      b.box(0, -0.15, 0, 2.15, 0.92, 1.28, 1.55);
      // Upper scanner lid deck
      b.box(0, 0.44, -0.04, 2.08, 0.24, 1.22, 1.3);
      // Rear tilted input paper tray with sheets
      b.line(-0.62, 0.56, -0.45, -0.62, 1.28, -0.72, 1.4);
      b.line(0.62, 0.56, -0.45, 0.62, 1.28, -0.72, 1.4);
      b.line(-0.62, 1.28, -0.72, 0.62, 1.28, -0.72, 1.5);
      // Front output paper slot & sheet extending outward
      b.rect(0, -0.22, 0.65, 1.32, 0.16, 1.3);
      b.line(-0.56, -0.25, 0.66, -0.64, -0.58, 1.22, 1.5);
      b.line(0.56, -0.25, 0.66, 0.64, -0.58, 1.22, 1.5);
      b.line(-0.64, -0.58, 1.22, 0.64, -0.58, 1.22, 1.6);
      // Front touchscreen control panel
      b.rect(0.62, 0.12, 0.66, 0.52, 0.24, 1.5);
      b.dot(0.92, 0.12, 0.67);
    }

    return b.sample(SHAPE_COUNT, dustOffsets);
  }

  // Calm starlight dust floating across viewport
  var dustOffsets = new Float32Array(DUST_COUNT * 3);
  for (var d = 0; d < DUST_COUNT; d++) {
    var dIdx = d * 3;
    dustOffsets[dIdx]     = (Math.random() - 0.5) * 11.5;
    dustOffsets[dIdx + 1] = (Math.random() - 0.5) * 7.2;
    dustOffsets[dIdx + 2] = (Math.random() - 0.5) * 4.2;
  }

  var shapeCache = {};
  SHAPE_ORDER.forEach(function (name) {
    shapeCache[name] = buildShape(name);
  });

  var activeShape = initialShape;
  var targetPositions = shapeCache[activeShape].positions;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(46, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
  camera.position.set(0, 0, isMobile ? 6.6 : 5.3);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  if (container.tagName !== 'CANVAS') {
    container.appendChild(renderer.domElement);
  }

  // Hologram Root Group (so particles + wireframe move & tilt together perfectly)
  var holoGroup = new THREE.Group();
  holoGroup.position.x = isMobile ? 0 : 1.72;
  holoGroup.position.y = isMobile ? 0.25 : 0.0;
  holoGroup.scale.setScalar(isMobile ? 0.78 : 1.0);
  scene.add(holoGroup);

  // 1) Crisp Blueprint Wireframe Overlay (gives instant silhouette recognition!)
  var lineMat = new THREE.LineBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: isMobile ? 0.14 : 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  var lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(shapeCache[activeShape].lineVerts.slice(), 3));
  var wireLines = new THREE.LineSegments(lineGeo, lineMat);
  holoGroup.add(wireLines);

  // 2) Dense Electric 4-Point Sparkle Point Cloud
  var currentPositions = new Float32Array(TOTAL_COUNT * 3);
  var colors = new Float32Array(TOTAL_COUNT * 3);
  var baseColors = new Float32Array(TOTAL_COUNT * 3);

  var cWhiteCyan = new THREE.Color('#f0fbff');
  var cElectricCyan = new THREE.Color('#00e5ff');
  var cAzure = new THREE.Color('#0ea5e9');

  for (var k = 0; k < TOTAL_COUNT; k++) {
    var kIdx = k * 3;
    currentPositions[kIdx]     = targetPositions[kIdx];
    currentPositions[kIdx + 1] = targetPositions[kIdx + 1];
    currentPositions[kIdx + 2] = targetPositions[kIdx + 2];

    var mix = Math.random();
    var col = mix > 0.68 ? cWhiteCyan : mix > 0.28 ? cElectricCyan : cAzure;
    baseColors[kIdx]     = colors[kIdx]     = col.r;
    baseColors[kIdx + 1] = colors[kIdx + 1] = col.g;
    baseColors[kIdx + 2] = colors[kIdx + 2] = col.b;
  }

  var geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  var material = new THREE.PointsMaterial({
    size: isMobile ? 0.13 : 0.145,
    map: createSparkleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  var points = new THREE.Points(geometry, material);
  holoGroup.add(points);

  /* ------------------------------------------------------------------------
     Smooth Shape Switching API + Wireframe Crossfade
     ------------------------------------------------------------------------ */
  var wireFade = 1;
  var pendingWireShape = activeShape;
  var manualLockUntil = 0;
  var hud = createShapeHUD(function (shapeId, userTriggered) {
    setActiveShape(shapeId, userTriggered);
  });

  function setActiveShape(nextName, userTriggered) {
    var normalized = normalizeShape(nextName);
    if (!shapeCache[normalized]) return;
    if (userTriggered) {
      manualLockUntil = Date.now() + 14000;
    }
    if (normalized === activeShape) return;
    activeShape = normalized;
    targetPositions = shapeCache[activeShape].positions;
    pendingWireShape = activeShape;
    wireFade = 0;
    if (hud) hud.update(activeShape);
  }

  window.setSparkleShape = function (nextShape, userTriggered) {
    setActiveShape(nextShape, userTriggered !== false);
  };

  // Gentle auto-cycle on top of hero so visitors immediately see shapes morph
  var autoCycleIdx = SHAPE_ORDER.indexOf(initialShape);
  if (autoCycleIdx < 0) autoCycleIdx = 0;
  window.setInterval(function () {
    if (document.hidden || prefersReduced) return;
    if (Date.now() < manualLockUntil) return;
    if (window.scrollY > 220) return; // let scroll sections control shape below hero
    autoCycleIdx = (autoCycleIdx + 1) % SHAPE_ORDER.length;
    setActiveShape(SHAPE_ORDER[autoCycleIdx], false);
  }, 4800);

  // Scroll-Driven Morphing Across Sections with [data-service-shape]
  var scrollTargets = Array.prototype.slice.call(document.querySelectorAll('[data-service-shape]'));
  if (scrollTargets.length > 0) {
    var updateScrollShape = function () {
      if (Date.now() < manualLockUntil) return;
      if (window.scrollY < 160) return;
      var vh = window.innerHeight * 0.46;
      var bestEl = null;
      var bestDist = Infinity;
      for (var s = 0; s < scrollTargets.length; s++) {
        var rect = scrollTargets[s].getBoundingClientRect();
        var center = rect.top + rect.height * 0.5;
        var dist = Math.abs(center - vh);
        if (dist < bestDist) {
          bestDist = dist;
          bestEl = scrollTargets[s];
        }
      }
      if (bestEl) {
        setActiveShape(bestEl.getAttribute('data-service-shape'), false);
      }
    };
    window.addEventListener('scroll', updateScrollShape, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Mouse Tracking & 3D Magnetic Cursor Ripple Coordinates
     ------------------------------------------------------------------------ */
  var targetMouseX = 0;
  var targetMouseY = 0;
  var mouseX = 0;
  var mouseY = 0;
  var cursorWorld = new THREE.Vector3(999, 999, 0);
  var pointerActive = false;
  var raycaster = new THREE.Raycaster();
  var pointerNDC = new THREE.Vector2(9, 9);
  var interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  var hitPoint = new THREE.Vector3();

  window.addEventListener(
    'pointermove',
    function (e) {
      var nx = (e.clientX / window.innerWidth) * 2 - 1;
      var ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetMouseX = nx * 0.65;
      targetMouseY = ny * 0.45;
      pointerNDC.set(nx, ny);
      pointerActive = e.pointerType === 'mouse';
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerleave',
    function () {
      pointerActive = false;
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    function () {
      var mobileNow = window.innerWidth < 768;
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.position.z = mobileNow ? 6.6 : 5.3;
      camera.updateProjectionMatrix();
      holoGroup.position.x = mobileNow ? 0 : 1.72;
      holoGroup.position.y = mobileNow ? 0.25 : 0.0;
      holoGroup.scale.setScalar(mobileNow ? 0.78 : 1.0);
      material.size = mobileNow ? 0.13 : 0.145;
      lineMat.opacity = mobileNow ? 0.14 : 0.22;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     Main Animation Loop
     ------------------------------------------------------------------------ */
  var clock = new THREE.Clock();
  var invMatrix = new THREE.Matrix4();
  var localCursor = new THREE.Vector3();
  var currentLineTargetOpacity = isMobile ? 0.14 : 0.22;

  function animate() {
    if (document.hidden || prefersReduced) return;
    requestAnimationFrame(animate);

    var t = clock.getElapsedTime();

    // Smooth mouse inertia
    mouseX += (targetMouseX - mouseX) * 0.07;
    mouseY += (targetMouseY - mouseY) * 0.07;

    // Gentle orbital rotation + interactive mouse 3D tilt
    var scrollFactor = window.scrollY * 0.00055;
    holoGroup.rotation.y = Math.sin(t * 0.28) * 0.42 + mouseX * 0.82 + scrollFactor;
    holoGroup.rotation.x = Math.sin(t * 0.21) * 0.12 - mouseY * 0.48;
    holoGroup.position.y = (window.innerWidth < 768 ? 0.25 : 0.0) + Math.sin(t * 0.9) * 0.07;

    // Compute local cursor coordinates for real-time magnetic sparkle swirl
    if (pointerActive) {
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.ray.intersectPlane(interactionPlane, hitPoint)) {
        cursorWorld.copy(hitPoint);
        holoGroup.updateMatrixWorld();
        invMatrix.copy(holoGroup.matrixWorld).invert();
        localCursor.copy(cursorWorld).applyMatrix4(invMatrix);
      }
    } else {
      localCursor.set(999, 999, 999);
    }

    // Wireframe blueprint smooth swap & fade
    if (wireFade < 1) {
      wireFade += 0.04;
      if (pendingWireShape && wireFade >= 0.42) {
        var newGeo = new THREE.BufferGeometry();
        newGeo.setAttribute('position', new THREE.BufferAttribute(shapeCache[pendingWireShape].lineVerts.slice(), 3));
        wireLines.geometry.dispose();
        wireLines.geometry = newGeo;
        pendingWireShape = null;
      }
      var fadeWave = Math.abs(wireFade * 2 - 1);
      lineMat.opacity = currentLineTargetOpacity * fadeWave;
    } else {
      lineMat.opacity = currentLineTargetOpacity * (0.85 + Math.sin(t * 2.2) * 0.15);
    }

    var posAttr = geometry.attributes.position;
    var colAttr = geometry.attributes.color;
    var arr = posAttr.array;
    var colArr = colAttr.array;

    var cx = localCursor.x;
    var cy = localCursor.y;
    var cz = localCursor.z;
    var repelRadiusSq = 1.05;

    for (var i = 0; i < TOTAL_COUNT; i++) {
      var idx = i * 3;
      var isDust = i >= SHAPE_COUNT;

      var tx = targetPositions[idx] + (isDust ? Math.cos(t * 0.35 + i) * 0.2 : 0);
      var ty = targetPositions[idx + 1] + (isDust ? Math.sin(t * 0.6 + i * 0.17) * 0.18 : Math.sin(t * 1.4 + i * 0.09) * 0.012);
      var tz = targetPositions[idx + 2];

      // Spring morph toward target shape
      arr[idx]     += (tx - arr[idx]) * 0.075;
      arr[idx + 1] += (ty - arr[idx + 1]) * 0.075;
      arr[idx + 2] += (tz - arr[idx + 2]) * 0.075;

      // Magnetic mouse swirl & bright cyan ripple
      var glowBoost = 1.0;
      if (pointerActive) {
        var dx = arr[idx] - cx;
        var dy = arr[idx + 1] - cy;
        var dz = (arr[idx + 2] - cz) * 0.5;
        var dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < repelRadiusSq && dSq > 0.0004) {
          var dist = Math.sqrt(dSq);
          var force = (1 - dist / Math.sqrt(repelRadiusSq));
          var invD = 1 / dist;
          // Outward pulse + subtle vortex swirl
          arr[idx]     += (dx * invD * 0.085 - dy * invD * 0.032) * force;
          arr[idx + 1] += (dy * invD * 0.085 + dx * invD * 0.032) * force;
          arr[idx + 2] += force * 0.06;
          glowBoost = 1.0 + force * 1.45;
        }
      }

      var twinkle = (0.76 + 0.36 * Math.sin(t * 3.1 + i * 0.73)) * glowBoost;
      colArr[idx]     = Math.min(1, baseColors[idx] * twinkle);
      colArr[idx + 1] = Math.min(1, baseColors[idx + 1] * twinkle);
      colArr[idx + 2] = Math.min(1, baseColors[idx + 2] * twinkle);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !prefersReduced) {
      clock.getDelta();
      requestAnimationFrame(animate);
    }
  });

  if (prefersReduced) {
    renderer.render(scene, camera);
  } else {
    initCursorSparkleTrail();
    animate();
  }
})();
