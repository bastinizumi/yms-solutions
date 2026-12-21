/* ==========================================================================
   YMS SOLUTIONS — INTERACTIVE 3D ELECTRIC SPARKLE ENGINE
   Three.js WebGL (#wm-3d-backdrop) + 2D Electric Sparkle Canvas (#electric-particles)
   Morphing Shapes via body[data-shape]: sphere | server | cube | network | helix
   ========================================================================== */

(function () {
  'use strict';

  const body = document.body;
  const shapeName = (body && body.getAttribute('data-shape')) || 'sphere';
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const webglCanvas = document.getElementById('wm-3d-backdrop');
  const fallbackCanvas = document.getElementById('electric-particles');

  const PALETTE = {
    cyan: [0.0, 0.90, 1.0],       // #00e5ff
    azure: [0.055, 0.647, 0.914], // #0ea5e9
    cobalt: [0.145, 0.388, 0.922],// #2563eb
    white: [0.878, 0.969, 1.0]    // #e0f7ff
  };

  function isMobileViewport() {
    return window.innerWidth < 768;
  }

  /* ------------------------------------------------------------------------
     Procedural 4-Point Electric Star Sparkle Sprite (Shared Canvas Texture)
     ------------------------------------------------------------------------ */
  function createSparkleTexture() {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const c = size / 2;

    ctx.clearRect(0, 0, size, size);

    // Outer ambient electric halo
    const halo = ctx.createRadialGradient(c, c, 2, c, c, c * 0.92);
    halo.addColorStop(0, 'rgba(224, 247, 255, 0.98)');
    halo.addColorStop(0.18, 'rgba(0, 229, 255, 0.72)');
    halo.addColorStop(0.45, 'rgba(14, 165, 233, 0.22)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // Crisp 4-point star flare needles
    ctx.save();
    ctx.translate(c, c);
    ctx.fillStyle = 'rgba(224, 247, 255, 0.95)';
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -c * 0.88);
      ctx.quadraticCurveTo(c * 0.08, -c * 0.08, c * 0.88, 0);
      ctx.quadraticCurveTo(c * 0.08, c * 0.08, 0, c * 0.88);
      ctx.quadraticCurveTo(-c * 0.08, c * 0.08, -c * 0.88, 0);
      ctx.quadraticCurveTo(-c * 0.08, -c * 0.08, 0, -c * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(Math.PI / 4);
      ctx.globalAlpha = 0.35;
      ctx.scale(0.65, 0.65);
    }
    ctx.restore();

    return canvas;
  }

  /* ------------------------------------------------------------------------
     3D Shape Coordinate Generators (count points -> Float32Array)
     ------------------------------------------------------------------------ */
  function generateShapePositions(type, count) {
    const out = new Float32Array(count * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));

    if (type === 'server') {
      // Enterprise Server Rack Tower + rising data streams
      const rackCount = Math.floor(count * 0.84);
      const w = 2.8;
      const h = 5.0;
      const d = 2.1;

      for (let i = 0; i < rackCount; i++) {
        const idx = i * 3;
        const segment = i % 10;
        if (segment < 4) {
          // 4 vertical corner rails
          const corner = segment;
          const sx = corner % 2 === 0 ? -w * 0.5 : w * 0.5;
          const sz = corner < 2 ? -d * 0.5 : d * 0.5;
          out[idx] = sx + (Math.random() - 0.5) * 0.14;
          out[idx + 1] = (Math.random() - 0.5) * h;
          out[idx + 2] = sz + (Math.random() - 0.5) * 0.14;
        } else {
          // Stacked horizontal server blade shelves (8 layers)
          const layer = Math.floor(Math.random() * 8);
          const yBase = -h * 0.44 + (layer / 7) * (h * 0.88);
          const onFront = Math.random() < 0.55;
          out[idx] = (Math.random() - 0.5) * w;
          out[idx + 1] = yBase + (Math.random() - 0.5) * 0.14;
          out[idx + 2] = onFront ? d * 0.5 + (Math.random() - 0.5) * 0.12 : (Math.random() - 0.5) * d;
        }
      }
      // Rising vertical data-packet stream sparkles around tower
      for (let i = rackCount; i < count; i++) {
        const idx = i * 3;
        const angle = Math.random() * Math.PI * 2;
        const r = 2.2 + Math.random() * 1.1;
        out[idx] = Math.cos(angle) * r;
        out[idx + 1] = (Math.random() - 0.5) * 6.2;
        out[idx + 2] = Math.sin(angle) * r;
      }
      return out;
    }

    if (type === 'cube') {
      // Nested Tesseract / Hypercube Lattice (outer + inner rotated cube)
      const edges = [
        [[-1, -1, -1], [1, -1, -1]], [[1, -1, -1], [1, 1, -1]],
        [[1, 1, -1], [-1, 1, -1]], [[-1, 1, -1], [-1, -1, -1]],
        [[-1, -1, 1], [1, -1, 1]], [[1, -1, 1], [1, 1, 1]],
        [[1, 1, 1], [-1, 1, 1]], [[-1, 1, 1], [-1, -1, 1]],
        [[-1, -1, -1], [-1, -1, 1]], [[1, -1, -1], [1, -1, 1]],
        [[1, 1, -1], [1, 1, 1]], [[-1, 1, -1], [-1, 1, 1]]
      ];

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const mode = i % 10;
        if (mode < 6) {
          // Outer cube edges + faces
          const e = edges[i % edges.length];
          const t = Math.random();
          const s = 2.35;
          out[idx] = (e[0][0] + (e[1][0] - e[0][0]) * t) * s + (Math.random() - 0.5) * 0.16;
          out[idx + 1] = (e[0][1] + (e[1][1] - e[0][1]) * t) * s + (Math.random() - 0.5) * 0.16;
          out[idx + 2] = (e[0][2] + (e[1][2] - e[0][2]) * t) * s + (Math.random() - 0.5) * 0.16;
        } else if (mode < 9) {
          // Inner rotated cube
          const e = edges[i % edges.length];
          const t = Math.random();
          const s = 1.28;
          const x = (e[0][0] + (e[1][0] - e[0][0]) * t) * s;
          const y = (e[0][1] + (e[1][1] - e[0][1]) * t) * s;
          const z = (e[0][2] + (e[1][2] - e[0][2]) * t) * s;
          const a = Math.PI * 0.25;
          out[idx] = x * Math.cos(a) - z * Math.sin(a);
          out[idx + 1] = y;
          out[idx + 2] = x * Math.sin(a) + z * Math.cos(a);
        } else {
          // Volumetric cube sparkles
          out[idx] = (Math.random() - 0.5) * 4.4;
          out[idx + 1] = (Math.random() - 0.5) * 4.4;
          out[idx + 2] = (Math.random() - 0.5) * 4.4;
        }
      }
      return out;
    }

    if (type === 'network') {
      // 12 Enterprise Hub Constellation + Interconnecting Links
      const hubs = [];
      for (let h = 0; h < 12; h++) {
        const y = 1 - (h / 11) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = phi * h;
        const radius = 2.95;
        hubs.push([
          Math.cos(theta) * r * radius,
          y * radius * 0.85,
          Math.sin(theta) * r * radius
        ]);
      }

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        if (i % 5 < 2) {
          // Cluster around 12 hub nodes
          const hub = hubs[i % hubs.length];
          const spread = 0.42;
          const a = Math.random() * Math.PI * 2;
          const b = Math.acos(2 * Math.random() - 1);
          const rad = Math.random() * spread;
          out[idx] = hub[0] + Math.sin(b) * Math.cos(a) * rad;
          out[idx + 1] = hub[1] + Math.cos(b) * rad;
          out[idx + 2] = hub[2] + Math.sin(b) * Math.sin(a) * rad;
        } else {
          // Luminous links connecting hub pairs
          const h1 = hubs[i % hubs.length];
          const h2 = hubs[(i * 7 + 3) % hubs.length];
          const t = Math.random();
          out[idx] = h1[0] + (h2[0] - h1[0]) * t + (Math.random() - 0.5) * 0.08;
          out[idx + 1] = h1[1] + (h2[1] - h1[1]) * t + (Math.random() - 0.5) * 0.08;
          out[idx + 2] = h1[2] + (h2[2] - h1[2]) * t + (Math.random() - 0.5) * 0.08;
        }
      }
      return out;
    }

    if (type === 'helix') {
      // Double Helix / Telecom Signal Spiral
      const turns = 3.2;
      const height = 6.2;
      const radius = 2.15;

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const p = i / count;
        const y = (p - 0.5) * height;
        const angle = p * Math.PI * 2 * turns;

        if (i % 7 === 0) {
          // Horizontal fiber bridge rung between strands
          const t = Math.random() * 2 - 1;
          out[idx] = Math.cos(angle) * radius * t;
          out[idx + 1] = y + (Math.random() - 0.5) * 0.08;
          out[idx + 2] = Math.sin(angle) * radius * t;
        } else {
          const strandOffset = i % 2 === 0 ? 0 : Math.PI;
          const rJitter = radius + (Math.random() - 0.5) * 0.25;
          out[idx] = Math.cos(angle + strandOffset) * rJitter;
          out[idx + 1] = y + (Math.random() - 0.5) * 0.14;
          out[idx + 2] = Math.sin(angle + strandOffset) * rJitter;
        }
      }
      return out;
    }

    // Default: 'sphere' — Volumetric Fibonacci Sphere + Orbital Rings
    const sphereCount = Math.floor(count * 0.72);
    const radius = 2.85;
    for (let i = 0; i < sphereCount; i++) {
      const idx = i * 3;
      const y = 1 - (i / Math.max(1, sphereCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * i;
      const radialJitter = radius + (Math.random() - 0.5) * 0.22;
      out[idx] = Math.cos(theta) * r * radialJitter;
      out[idx + 1] = y * radialJitter;
      out[idx + 2] = Math.sin(theta) * r * radialJitter;
    }
    // Dual glowing orbital rings
    for (let i = sphereCount; i < count; i++) {
      const idx = i * 3;
      const ringAngle = Math.random() * Math.PI * 2;
      const ringIndex = i % 2;
      const ringR = ringIndex === 0 ? 3.85 : 3.45;
      const rx = Math.cos(ringAngle) * ringR;
      const ry = (Math.random() - 0.5) * 0.16;
      const rz = Math.sin(ringAngle) * ringR;
      const tilt = ringIndex === 0 ? 0.42 : -0.58;
      out[idx] = rx;
      out[idx + 1] = ry * Math.cos(tilt) - rz * Math.sin(tilt);
      out[idx + 2] = ry * Math.sin(tilt) + rz * Math.cos(tilt);
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     2D Canvas Electric Sparkle Overlay + Full Fallback Engine
     ------------------------------------------------------------------------ */
  function init2DSparkleLayer(webglActive) {
    if (!fallbackCanvas) return;
    const ctx = fallbackCanvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      fallbackCanvas.width = Math.floor(width * dpr);
      fallbackCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const desktopCount = webglActive ? 34 : 120;
    const mobileCount = webglActive ? 14 : 52;
    const maxStars = isMobileViewport() ? mobileCount : desktopCount;

    const stars = [];
    const colorPool = ['#00e5ff', '#0ea5e9', '#38bdf8', '#e0f7ff', '#2563eb'];

    for (let i = 0; i < desktopCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: webglActive ? 1.8 + Math.random() * 2.8 : 1.4 + Math.random() * 3.4,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.03,
        color: colorPool[i % colorPool.length],
        isCross: i % 3 === 0 || webglActive
      });
    }

    function drawFourPointStar(x, y, radius, alpha, color) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);

      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.2);
      grad.addColorStop(0, '#e0f7ff');
      grad.addColorStop(0.35, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e0f7ff';
      ctx.beginPath();
      ctx.moveTo(0, -radius * 1.9);
      ctx.quadraticCurveTo(radius * 0.2, -radius * 0.2, radius * 1.9, 0);
      ctx.quadraticCurveTo(radius * 0.2, radius * 0.2, 0, radius * 1.9);
      ctx.quadraticCurveTo(-radius * 0.2, radius * 0.2, -radius * 1.9, 0);
      ctx.quadraticCurveTo(-radius * 0.2, -radius * 0.2, 0, -radius * 1.9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    let rafId = null;
    function tick() {
      ctx.clearRect(0, 0, width, height);
      const activeCount = isMobileViewport() ? mobileCount : maxStars;
      const mobileDim = isMobileViewport() ? 0.42 : 0.72;

      for (let i = 0; i < activeCount; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          s.x += s.vx;
          s.y += s.vy;
          s.phase += s.speed;

          if (s.y < -20) {
            s.y = height + 20;
            s.x = Math.random() * width;
          }
          if (s.x < -20) s.x = width + 20;
          if (s.x > width + 20) s.x = -20;
        }

        const twinkle = (0.35 + 0.65 * Math.abs(Math.sin(s.phase))) * mobileDim;
        if (s.isCross) {
          drawFourPointStar(s.x, s.y, s.r, twinkle, s.color);
        } else {
          ctx.save();
          ctx.globalAlpha = twinkle;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (!prefersReducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !prefersReducedMotion && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      } else if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    tick();
  }

  /* ------------------------------------------------------------------------
     Three.js WebGL Morphing 3D Sparkle Constellation
     ------------------------------------------------------------------------ */
  function initWebGLScene() {
    const THREE = window.THREE;
    if (!webglCanvas || typeof THREE === 'undefined') {
      return false;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: webglCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e1) {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: webglCanvas,
          alpha: true,
          antialias: false
        });
      } catch (e2) {
        return false;
      }
    }
    if (!renderer || !renderer.getContext()) {
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 10.5);

    const sparkleCanvas = createSparkleTexture();
    const sparkleTex = new THREE.CanvasTexture(sparkleCanvas);

    // 1) Ambient distant electric starfield
    const starCount = isMobileViewport() ? 420 : 880;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [PALETTE.cyan, PALETTE.azure, PALETTE.cobalt, PALETTE.white];

    for (let i = 0; i < starCount; i++) {
      const idx = i * 3;
      starPos[idx] = (Math.random() - 0.5) * 30;
      starPos[idx + 1] = (Math.random() - 0.5) * 20;
      starPos[idx + 2] = -2 - Math.random() * 14;

      const c = starPalette[i % starPalette.length];
      const dim = 0.5 + Math.random() * 0.5;
      starColors[idx] = c[0] * dim;
      starColors[idx + 1] = c[1] * dim;
      starColors[idx + 2] = c[2] * dim;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: isMobileViewport() ? 0.16 : 0.21,
      map: sparkleTex,
      transparent: true,
      opacity: isMobileViewport() ? 0.55 : 0.78,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 2) Morphing Main 3D Sparkle Sculpture
    const morphGroup = new THREE.Group();
    scene.add(morphGroup);

    const shapeCount = isMobileViewport() ? 1050 : 1900;
    const initialPositions = generateShapePositions(shapeName, shapeCount);
    const currentPositions = new Float32Array(initialPositions);
    let targetPositions = new Float32Array(initialPositions);

    const shapeColors = new Float32Array(shapeCount * 3);
    const baseColors = new Float32Array(shapeCount * 3);
    const sparklePhases = new Float32Array(shapeCount);

    for (let i = 0; i < shapeCount; i++) {
      const idx = i * 3;
      const ratio = i % 11 === 0 ? PALETTE.white : i % 3 === 0 ? PALETTE.cyan : i % 2 === 0 ? PALETTE.azure : PALETTE.cobalt;
      baseColors[idx] = ratio[0];
      baseColors[idx + 1] = ratio[1];
      baseColors[idx + 2] = ratio[2];
      shapeColors[idx] = ratio[0];
      shapeColors[idx + 1] = ratio[1];
      shapeColors[idx + 2] = ratio[2];
      sparklePhases[i] = Math.random() * Math.PI * 2;
    }

    const shapeGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(currentPositions, 3);
    const colAttr = new THREE.BufferAttribute(shapeColors, 3);
    shapeGeo.setAttribute('position', posAttr);
    shapeGeo.setAttribute('color', colAttr);

    const shapeMat = new THREE.PointsMaterial({
      size: isMobileViewport() ? 0.17 : 0.24,
      map: sparkleTex,
      transparent: true,
      opacity: isMobileViewport() ? 0.62 : 0.92,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const morphPoints = new THREE.Points(shapeGeo, shapeMat);
    morphGroup.add(morphPoints);

    // Subtle geometric aura ring around sculpture
    const ringGeo = new THREE.TorusGeometry(3.65, 0.012, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: isMobileViewport() ? 0.14 : 0.24
    });
    const auraRing = new THREE.Mesh(ringGeo, ringMat);
    auraRing.rotation.x = Math.PI * 0.38;
    morphGroup.add(auraRing);

    // Expose live morph switcher if triggered programmatically
    window.setSparkleShape = function (nextShape) {
      targetPositions = generateShapePositions(nextShape, shapeCount);
    };

    function applyResponsiveLayout() {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);

      if (w < 768) {
        // Mobile Legibility Rule: scaled down, softened, cleanly positioned behind/around header & cards
        morphGroup.scale.setScalar(0.66);
        morphGroup.position.set(0, shapeName === 'sphere' ? -0.35 : 1.15, -1.6);
        shapeMat.size = 0.17;
        shapeMat.opacity = 0.62;
        starMat.opacity = 0.50;
        ringMat.opacity = 0.14;
      } else if (w < 1100) {
        morphGroup.scale.setScalar(0.84);
        morphGroup.position.set(shapeName === 'sphere' ? 0.35 : 1.45, 0.55, -0.6);
        shapeMat.size = 0.22;
        shapeMat.opacity = 0.86;
        starMat.opacity = 0.72;
        ringMat.opacity = 0.20;
      } else {
        morphGroup.scale.setScalar(1.0);
        morphGroup.position.set(shapeName === 'sphere' ? 0.25 : 2.25, shapeName === 'sphere' ? 0.25 : 0.85, 0);
        shapeMat.size = 0.26;
        shapeMat.opacity = 0.94;
        starMat.opacity = 0.78;
        ringMat.opacity = 0.24;
      }
    }

    applyResponsiveLayout();
    window.addEventListener('resize', applyResponsiveLayout, { passive: true });

    // Pointer Parallax & Scroll Reactivity
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let scrollProgress = 0;

    window.addEventListener(
      'pointermove',
      function (ev) {
        pointerX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        pointerY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      },
      { passive: true }
    );

    window.addEventListener(
      'scroll',
      function () {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgress = Math.min(1, Math.max(0, window.scrollY / docH));
      },
      { passive: true }
    );

    let rafId = null;
    const clock = new THREE.Clock();

    function animate() {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const t = clock.getElapsedTime();
      smoothX += (pointerX - smoothX) * 0.05;
      smoothY += (pointerY - smoothY) * 0.05;

      // Smooth morph interpolation & subtle twinkling sparkle shimmer
      const posArr = posAttr.array;
      const colArr = colAttr.array;
      let needsPosUpdate = false;

      for (let i = 0; i < shapeCount; i++) {
        const idx = i * 3;
        const dx = targetPositions[idx] - posArr[idx];
        const dy = targetPositions[idx + 1] - posArr[idx + 1];
        const dz = targetPositions[idx + 2] - posArr[idx + 2];

        if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001 || Math.abs(dz) > 0.001) {
          posArr[idx] += dx * 0.06;
          posArr[idx + 1] += dy * 0.06;
          posArr[idx + 2] += dz * 0.06;
          needsPosUpdate = true;
        }

        const twinkle = 0.72 + 0.42 * Math.sin(t * 2.1 + sparklePhases[i]);
        colArr[idx] = Math.min(1, baseColors[idx] * twinkle);
        colArr[idx + 1] = Math.min(1, baseColors[idx + 1] * twinkle);
        colArr[idx + 2] = Math.min(1, baseColors[idx + 2] * twinkle);
      }

      if (needsPosUpdate) {
        posAttr.needsUpdate = true;
      }
      colAttr.needsUpdate = true;

      if (!prefersReducedMotion) {
        morphGroup.rotation.y = t * 0.16 + smoothX * 0.38 + scrollProgress * 1.15;
        morphGroup.rotation.x = Math.sin(t * 0.3) * 0.12 - smoothY * 0.25;
        auraRing.rotation.z = t * 0.22;
        starField.rotation.y = -t * 0.025 + smoothX * 0.08;
        starField.rotation.x = smoothY * 0.06;
      }

      camera.position.x = smoothX * 0.45;
      camera.position.y = -smoothY * 0.32 - scrollProgress * 0.55;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !prefersReducedMotion && !rafId) {
        clock.getDelta();
        rafId = window.requestAnimationFrame(animate);
      }
    });

    animate();
    return true;
  }

  const webglActive = initWebGLScene();
  if (!webglActive && webglCanvas) {
    webglCanvas.style.display = 'none';
  }
  init2DSparkleLayer(webglActive);
})();
