import * as THREE from 'three';

const BRAND_COLORS = {
  cover: 0x6ec3a6,
  collage: 0xff6501,
  corta: 0xfd5a93,
  cosmos: 0xfdb304,
};

const COLOR_LIST = [
  BRAND_COLORS.cover,
  BRAND_COLORS.collage,
  BRAND_COLORS.corta,
  BRAND_COLORS.cosmos,
];

/**
 * Refined Three.js broadcast frequency layer designed to float transparently
 * over the full-bleed Hero studio video without cluttering the footage.
 */
export function createHeroScene(canvas) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.4, 12.5);

  const root = new THREE.Group();
  scene.add(root);

  // Four clean, luminous frequency ribbons flowing subtly along the lower third
  const waves = [];
  const pointsPerWave = 140;
  const spanX = 24;

  COLOR_LIST.forEach((hex, idx) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(pointsPerWave * 3), 3)
    );

    const material = new THREE.LineBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
    });

    const line = new THREE.Line(geometry, material);

    const echoGeometry = new THREE.BufferGeometry();
    echoGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(pointsPerWave * 3), 3)
    );
    const echoMaterial = new THREE.LineBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
    });
    const echoLine = new THREE.Line(echoGeometry, echoMaterial);

    root.add(line);
    root.add(echoLine);

    waves.push({
      idx,
      line,
      echoLine,
      baseY: (idx - 1.5) * 0.72 - 1.45,
      baseZ: -1.4 - idx * 0.65,
      speed: 0.48 + idx * 0.1,
      freq: 0.34 + idx * 0.06,
      amp: 0.32 + idx * 0.05,
      phase: idx * 1.4,
      boost: 0,
      targetBoost: 0,
    });
  });

  // Minimal floating signal dust particles
  const particleCount = 110;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const pSeeds = new Float32Array(particleCount);
  const tempColor = new THREE.Color();

  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 24;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1.5;
    pSeeds[i] = Math.random() * Math.PI * 2;

    tempColor.setHex(COLOR_LIST[i % COLOR_LIST.length]);
    pColors[i * 3] = tempColor.r;
    pColors[i * 3 + 1] = tempColor.g;
    pColors[i * 3 + 2] = tempColor.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.065,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  root.add(particles);

  // Spring-like damped pointer parallax
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (e) => {
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || window.innerWidth;
    const height = parent.clientHeight || 760;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();

  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  let isVisible = true;
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  io.observe(canvas);

  let elapsed = 0;
  let lastTime = performance.now();
  let paused = false;
  let rafId = null;

  const updateGeometry = (t) => {
    waves.forEach((w) => {
      w.boost += (w.targetBoost - w.boost) * 0.09;
      w.line.material.opacity = 0.44 + w.boost * 0.42;
      w.echoLine.material.opacity = 0.16 + w.boost * 0.18;

      const pos = w.line.geometry.attributes.position.array;
      const echo = w.echoLine.geometry.attributes.position.array;

      for (let i = 0; i < pointsPerWave; i++) {
        const u = i / (pointsPerWave - 1);
        const x = (u - 0.5) * spanX;
        const envelope = Math.sin(u * Math.PI);
        const amp = (w.amp + w.boost * 0.44) * (0.4 + 0.6 * envelope);
        const y =
          w.baseY +
          Math.sin(x * w.freq + t * w.speed + w.phase) * amp +
          Math.cos(x * (w.freq * 0.5) - t * (w.speed * 0.65)) * (amp * 0.35);
        const z = w.baseZ + Math.cos(x * 0.22 + t * 0.35 + w.phase) * 0.5;

        const ptr = i * 3;
        pos[ptr] = x;
        pos[ptr + 1] = y;
        pos[ptr + 2] = z;

        echo[ptr] = x;
        echo[ptr + 1] = y - 0.16;
        echo[ptr + 2] = z - 0.3;
      }

      w.line.geometry.attributes.position.needsUpdate = true;
      w.echoLine.geometry.attributes.position.needsUpdate = true;
    });

    const pArr = particleGeo.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      pArr[i * 3 + 1] += Math.sin(t * 0.55 + pSeeds[i]) * 0.0018;
    }
    particleGeo.attributes.position.needsUpdate = true;

    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;

    root.rotation.y = pointer.x * 0.055;
    root.rotation.x = -pointer.y * 0.035;
  };

  updateGeometry(1.1);
  renderer.render(scene, camera);

  const tick = (now) => {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (paused || !isVisible) return;
    elapsed += dt;
    updateGeometry(elapsed);
    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(tick);

  return {
    setPaused(nextPaused) {
      paused = nextPaused;
      if (!paused) lastTime = performance.now();
    },
    highlightFrequency(index) {
      waves.forEach((w, i) => {
        w.targetBoost = index === null ? 0 : i === index ? 1 : -0.35;
      });
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
    },
  };
}

/**
 * Refined 3D acoustic rings horizon for the Footer CTA section.
 */
export function createFooterScene(canvas) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 2.2, 8.8);
  camera.lookAt(0, -0.4, 0);

  const group = new THREE.Group();
  group.position.set(2.9, -0.2, -1.5);
  scene.add(group);

  const rings = [];
  for (let i = 0; i < 8; i++) {
    const radius = 1.15 + i * 0.65;
    const geo = new THREE.RingGeometry(radius, radius + 0.015, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: COLOR_LIST[i % COLOR_LIST.length],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.24 - i * 0.02,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2.25;
    ring.position.y = -0.6;
    group.add(ring);
    rings.push({ mesh: ring, phase: i * 0.55 });
  }

  const count = 80;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 2;
    c.setHex(COLOR_LIST[i % COLOR_LIST.length]);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(pGeo, pMat);
  scene.add(pts);

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || window.innerWidth;
    const height = parent.clientHeight || 420;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();

  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  let isVisible = false;
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.01 }
  );
  io.observe(canvas);

  let elapsed = 0;
  let lastTime = performance.now();
  let paused = false;
  let rafId = null;

  const update = (t) => {
    rings.forEach((r, idx) => {
      const pulse = 1 + Math.sin(t * 0.85 - r.phase) * 0.045;
      r.mesh.scale.set(pulse, pulse, 1);
      r.mesh.position.y = -0.6 + Math.sin(t * 0.65 - r.phase) * 0.1;
      r.mesh.rotation.z = t * 0.045 * (idx % 2 === 0 ? 1 : -1);
    });
    pts.rotation.y = t * 0.022;
  };

  update(0.8);
  renderer.render(scene, camera);

  const tick = (now) => {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (paused || !isVisible) return;
    elapsed += dt;
    update(elapsed);
    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(tick);

  return {
    setPaused(nextPaused) {
      paused = nextPaused;
      if (!paused) lastTime = performance.now();
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
    },
  };
}
