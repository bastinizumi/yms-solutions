/* ==========================================================================
   YMS SOLUTIONS — 3D ELECTRIC SPARKLE ENGINE (Web Mission Proportions)
   Three.js WebGL (#wm-3d-backdrop) + Graceful 2D Fallback (#electric-particles)
   Exact pinpoint 4-point star flares, smooth twinkle, and scroll shape morphing
   ========================================================================== */

(function () {
  'use strict';

  var container = document.getElementById('wm-3d-backdrop');
  var fallbackCanvas = document.getElementById('electric-particles');
  var body = document.body;
  var initialShape = (body && body.getAttribute('data-shape')) || 'sphere';
  var prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initFallback2D() {
    if (!fallbackCanvas) return;
    var ctx = fallbackCanvas.getContext('2d');
    if (!ctx) return;

    var w = 0;
    var h = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var stars = [];
    var pool = ['#e0f7ff', '#00e5ff', '#0ea5e9', '#38bdf8'];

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

    var count = window.innerWidth < 768 ? 48 : 95;
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 1.4,
        vy: -0.08 - Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
        color: pool[i % pool.length]
      });
    }

    function drawStar(s, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, s.y);
      var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s.r * 2.2);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, s.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e0f7ff';
      for (var r = 0; r < 2; r++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(0, 0, s.r * 2.6, Math.max(0.45, s.r * 0.2), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        if (!prefersReduced) {
          s.y += s.vy;
          s.phase += s.speed;
          if (s.y < -12) {
            s.y = h + 12;
            s.x = Math.random() * w;
          }
        }
        var alpha = 0.25 + 0.55 * Math.abs(Math.sin(s.phase));
        drawStar(s, alpha);
      }
      if (!prefersReduced && !document.hidden) {
        requestAnimationFrame(tick);
      }
    }
    tick();
  }

  // Three.js WebGL Path (matches Web Mission exact size, density, needle star texture & speed)
  var THREE = window.THREE;
  if (!container || typeof THREE === 'undefined') {
    initFallback2D();
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: container.tagName === 'CANVAS' ? container : undefined,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    initFallback2D();
    return;
  }

  if (!renderer || !renderer.getContext()) {
    initFallback2D();
    return;
  }

  // Suppress 2D overlay when WebGL succeeds so no oversized 2D dots clutter text
  if (fallbackCanvas) {
    fallbackCanvas.style.display = 'none';
  }

  var isMobile = window.innerWidth < 768;
  var SHAPE_COUNT = isMobile ? 950 : 1750;
  var DUST_COUNT = isMobile ? 220 : 420;
  var TOTAL_COUNT = SHAPE_COUNT + DUST_COUNT;

  function createSparkleTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    var center = 64;

    var grad = ctx.createRadialGradient(center, center, 0, center, center, 54);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.08, 'rgba(224, 247, 255, 0.92)');
    grad.addColorStop(0.20, 'rgba(0, 229, 255, 0.42)');
    grad.addColorStop(0.46, 'rgba(14, 165, 233, 0.10)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    ctx.save();
    ctx.translate(center, center);
    for (var r = 0; r < 2; r++) {
      ctx.rotate(Math.PI / 2);
      var rayGrad = ctx.createLinearGradient(-58, 0, 58, 0);
      rayGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      rayGrad.addColorStop(0.42, 'rgba(224, 247, 255, 0.92)');
      rayGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
      rayGrad.addColorStop(0.58, 'rgba(224, 247, 255, 0.92)');
      rayGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 58, 4.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Calm starlight dust floating across the whole canvas
  var dustOffsets = new Float32Array(DUST_COUNT * 3);
  for (var d = 0; d < DUST_COUNT; d++) {
    var dIdx = d * 3;
    dustOffsets[dIdx] = (Math.random() - 0.5) * 10.5;
    dustOffsets[dIdx + 1] = (Math.random() - 0.5) * 6.5;
    dustOffsets[dIdx + 2] = (Math.random() - 0.5) * 3.8;
  }

  function generateShapePositions(type) {
    var pos = new Float32Array(TOTAL_COUNT * 3);
    for (var i = 0; i < SHAPE_COUNT; i++) {
      var idx = i * 3;
      var t = i / SHAPE_COUNT;
      var x = 0;
      var y = 0;
      var z = 0;

      if (type === 'cube') {
        var side = i % 6;
        var u = (((i * 37) % 100) / 100 - 0.5) * 2.25;
        var v = (((i * 73) % 100) / 100 - 0.5) * 2.25;
        var half = 1.12;
        if (side === 0) { x = half; y = u; z = v; }
        else if (side === 1) { x = -half; y = u; z = v; }
        else if (side === 2) { x = u; y = half; z = v; }
        else if (side === 3) { x = u; y = -half; z = v; }
        else if (side === 4) { x = u; y = v; z = half; }
        else { x = u; y = v; z = -half; }
      } else if (type === 'server' || type === 'code') {
        // Sleek Enterprise Server Rack Silhouette (Proportional 1.05 x 2.75 x 0.9)
        var rackPart = i % 10;
        if (rackPart < 4) {
          var sx = rackPart % 2 === 0 ? -0.95 : 0.95;
          var sz = rackPart < 2 ? -0.65 : 0.65;
          x = sx + ((((i * 17) % 100) / 100) - 0.5) * 0.1;
          y = (t - 0.5) * 2.9;
          z = sz + ((((i * 29) % 100) / 100) - 0.5) * 0.1;
        } else {
          var shelf = i % 7;
          var sy = -1.25 + (shelf / 6) * 2.5;
          x = ((((i * 43) % 100) / 100) - 0.5) * 1.9;
          y = sy + ((((i * 19) % 100) / 100) - 0.5) * 0.08;
          z = ((((i * 59) % 100) / 100) - 0.5) * 1.3;
        }
      } else if (type === 'network' || type === 'chart') {
        // 5-Node Ascending Network Signal Bars / Mesh Nodes
        var bar = i % 5;
        var bx = (bar - 2) * 0.68 + ((((i * 29) % 100) / 100) - 0.5) * 0.28;
        var maxH = 0.65 + bar * 0.45;
        var by = (((i * 53) % 100) / 100) * maxH - 1.15;
        var bz = ((((i * 61) % 100) / 100) - 0.5) * 0.42;
        x = bx;
        y = by;
        z = bz;
      } else if (type === 'helix') {
        // Telecom & Fiber Double Helix
        var strand = i % 2 === 0 ? 1 : -1;
        var angle = t * Math.PI * 6 + (strand === -1 ? Math.PI : 0);
        var hRad = 1.02;
        x = Math.cos(angle) * hRad + ((((i * 17) % 100) / 100) - 0.5) * 0.14;
        y = (t - 0.5) * 3.25;
        z = Math.sin(angle) * hRad + ((((i * 23) % 100) / 100) - 0.5) * 0.14;
      } else {
        // Fibonacci Electric Starlight Sphere (Web Mission r = 1.65)
        var phi = Math.acos(1 - 2 * ((i + 0.5) / SHAPE_COUNT));
        var theta = Math.PI * (1 + Math.sqrt(5)) * i;
        var radius = 1.65;
        x = radius * Math.sin(phi) * Math.cos(theta);
        y = radius * Math.sin(phi) * Math.sin(theta);
        z = radius * Math.cos(phi);
      }

      pos[idx] = x;
      pos[idx + 1] = y;
      pos[idx + 2] = z;
    }

    for (var j = 0; j < DUST_COUNT; j++) {
      var src = j * 3;
      var dst = (SHAPE_COUNT + j) * 3;
      pos[dst] = dustOffsets[src];
      pos[dst + 1] = dustOffsets[src + 1];
      pos[dst + 2] = dustOffsets[src + 2];
    }
    return pos;
  }

  var shapeCache = {
    sphere: generateShapePositions('sphere'),
    server: generateShapePositions('server'),
    code: generateShapePositions('server'),
    network: generateShapePositions('network'),
    chart: generateShapePositions('network'),
    helix: generateShapePositions('helix'),
    cube: generateShapePositions('cube')
  };

  var targetPositions = shapeCache[initialShape] || shapeCache.sphere;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(46, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
  camera.position.set(0, 0, isMobile ? 6.2 : 5.1);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  if (container.tagName !== 'CANVAS') {
    container.appendChild(renderer.domElement);
  }

  var currentPositions = new Float32Array(TOTAL_COUNT * 3);
  var colors = new Float32Array(TOTAL_COUNT * 3);
  var baseColors = new Float32Array(TOTAL_COUNT * 3);

  var cWhiteCyan = new THREE.Color('#e0f7ff');
  var cElectricCyan = new THREE.Color('#00e5ff');
  var cAzure = new THREE.Color('#0ea5e9');

  for (var k = 0; k < TOTAL_COUNT; k++) {
    var kIdx = k * 3;
    currentPositions[kIdx] = targetPositions[kIdx];
    currentPositions[kIdx + 1] = targetPositions[kIdx + 1];
    currentPositions[kIdx + 2] = targetPositions[kIdx + 2];

    var mix = Math.random();
    var col = mix > 0.72 ? cWhiteCyan : mix > 0.30 ? cElectricCyan : cAzure;
    baseColors[kIdx] = colors[kIdx] = col.r;
    baseColors[kIdx + 1] = colors[kIdx + 1] = col.g;
    baseColors[kIdx + 2] = colors[kIdx + 2] = col.b;
  }

  var geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  var material = new THREE.PointsMaterial({
    size: isMobile ? 0.135 : 0.145,
    map: createSparkleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  var points = new THREE.Points(geometry, material);
  points.position.x = isMobile ? 0 : 1.15;
  points.position.y = isMobile ? 0.45 : 0;
  scene.add(points);

  // Scroll-Driven Shape Morphing Across Sections/Cards with [data-service-shape]
  var scrollTargets = Array.prototype.slice.call(document.querySelectorAll('[data-service-shape]'));
  if (scrollTargets.length > 0) {
    var updateScrollShape = function () {
      if (window.scrollY < 160) {
        targetPositions = shapeCache[initialShape] || shapeCache.sphere;
        return;
      }
      var vh = window.innerHeight * 0.48;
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
        var nextShape = bestEl.getAttribute('data-service-shape');
        if (shapeCache[nextShape]) {
          targetPositions = shapeCache[nextShape];
        }
      }
    };
    window.addEventListener('scroll', updateScrollShape, { passive: true });
    updateScrollShape();
  }

  window.setSparkleShape = function (nextShape) {
    if (shapeCache[nextShape]) {
      targetPositions = shapeCache[nextShape];
    }
  };

  var mouseX = 0;
  var mouseY = 0;
  window.addEventListener(
    'pointermove',
    function (e) {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.55;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.45;
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    function () {
      var mobileNow = window.innerWidth < 768;
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.position.z = mobileNow ? 6.2 : 5.1;
      camera.updateProjectionMatrix();
      points.position.x = mobileNow ? 0 : 1.15;
      points.position.y = mobileNow ? 0.45 : 0;
      material.size = mobileNow ? 0.135 : 0.145;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    },
    { passive: true }
  );

  var clock = new THREE.Clock();
  function animate() {
    if (document.hidden || prefersReduced) return;
    requestAnimationFrame(animate);

    var t = clock.getElapsedTime();
    var posAttr = geometry.attributes.position;
    var colAttr = geometry.attributes.color;
    var arr = posAttr.array;
    var colArr = colAttr.array;

    for (var i = 0; i < TOTAL_COUNT; i++) {
      var idx = i * 3;
      var isDust = i >= SHAPE_COUNT;
      var wave = Math.sin(t * (isDust ? 0.9 : 1.5) + i * 0.13);
      var tx = targetPositions[idx] + (isDust ? Math.cos(t * 0.4 + i) * 0.18 : 0);
      var ty = targetPositions[idx + 1] + wave * (isDust ? 0.15 : 0.035);
      var tz = targetPositions[idx + 2];

      arr[idx] += (tx - arr[idx]) * 0.065;
      arr[idx + 1] += (ty - arr[idx + 1]) * 0.065;
      arr[idx + 2] += (tz - arr[idx + 2]) * 0.065;

      var twinkle = 0.72 + 0.42 * Math.sin(t * 3.4 + i * 0.77);
      colArr[idx] = Math.min(1, baseColors[idx] * twinkle);
      colArr[idx + 1] = Math.min(1, baseColors[idx + 1] * twinkle);
      colArr[idx + 2] = Math.min(1, baseColors[idx + 2] * twinkle);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    var scrollFactor = window.scrollY * 0.0009;
    points.rotation.y = t * 0.24 + mouseX * 0.65 + scrollFactor;
    points.rotation.x = Math.sin(t * 0.2) * 0.14 - mouseY * 0.5;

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
    animate();
  }
})();
