/**
 * COLAB STREAMING — Interactive Studio FX
 * 1. 3D perspective tilt + cursor spotlight sheen on poster & video cards
 * 2. Smooth magnetic cursor pill ("PLAY", "SINTONIZAR", "CLIP") on fine pointers
 * 3. Instant hover-to-play video previews with smooth crossfade
 * 4. Opt-in Web Audio API ambient broadcast synth + real-time 32-bar spectrum visualizer
 */

const FINE_POINTER = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initTiltCards() {
  if (!FINE_POINTER()) return;

  document.querySelectorAll('.tilt-card').forEach((card) => {
    const maxTilt = Number(card.dataset.tilt || 7);

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const rotY = (px - 0.5) * maxTilt * 2;
      const rotX = (0.5 - py) * maxTilt * 1.7;

      card.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-5px)`;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

export function initMagneticCursor() {
  if (!FINE_POINTER()) return;
  const cursor = document.getElementById('studio-cursor');
  const label = document.getElementById('studio-cursor-label');
  if (!cursor || !label) return;

  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;
  let active = false;
  let rafId = null;

  const loop = () => {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${active ? 1 : 0.72})`;
    rafId = requestAnimationFrame(loop);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(loop);
    },
    { passive: true }
  );

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      active = true;
      label.textContent = el.dataset.cursor || 'VER';
      const accent = el.dataset.cursorColor || '#6EC3A7';
      cursor.style.setProperty('--cursor-accent', accent);
      cursor.classList.add('is-active');
    });
    el.addEventListener('pointerleave', () => {
      active = false;
      cursor.classList.remove('is-active');
    });
  });
}

export function initHoverVideos() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = document.querySelectorAll('[data-hover-video]');

  cards.forEach((card) => {
    const video = card.querySelector('video.card-preview-video');
    if (!video) return;

    const startPreview = () => {
      if (prefersReduced) return;
      card.classList.add('is-previewing');
      video.currentTime = 0;
      video.play().catch(() => {});
    };

    const stopPreview = () => {
      card.classList.remove('is-previewing');
      video.pause();
    };

    card.addEventListener('pointerenter', startPreview);
    card.addEventListener('pointerleave', stopPreview);
    card.addEventListener('focusin', startPreview);
    card.addEventListener('focusout', stopPreview);
  });

  // Featured bento video plays subtly when in view (paused under reduced-motion)
  const featuredVid = document.getElementById('featured-bento-video');
  if (featuredVid && !prefersReduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          featuredVid.play().catch(() => {});
        } else {
          featuredVid.pause();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(featuredVid);
  }
}

/**
 * Interactive Broadcast Frequency Tuner + Optional Web Audio Ambient Studio Pad
 * Renders a crisp 36-bar reactive spectrum canvas tuned to each of COLAB's 4 shows.
 */
const FREQ_PROFILES = {
  cover: {
    name: 'COVER',
    hz: '94.2 MHz',
    color: '#6EC3A7',
    vibe: 'Indie · Sesiones acústicas · Cultura viva',
    notes: [220, 277.18, 329.63, 415.3], // A maj7
  },
  collage: {
    name: 'COLLAGE',
    hz: '98.6 MHz',
    color: '#FD6402',
    vibe: 'Diseño gráfico · Arte visual · Procesos',
    notes: [196, 220, 293.66, 392], // G sus2
  },
  corta: {
    name: 'CORTA',
    hz: '101.4 MHz',
    color: '#FB5C93',
    vibe: 'Cine 35mm · Bandas sonoras · Series',
    notes: [174.61, 207.65, 261.63, 311.13], // F min7
  },
  cosmos: {
    name: 'COSMOS',
    hz: '106.8 MHz',
    color: '#FDB302',
    vibe: 'Ciencia · Tecnología · Futuro cercano',
    notes: [164.81, 246.94, 329.63, 392], // E min9 ambient
  },
};

export function initStudioTuner({ onChannelChange } = {}) {
  const canvas = document.getElementById('tuner-spectrum');
  const hzEl = document.getElementById('tuner-hz');
  const vibeEl = document.getElementById('tuner-vibe');
  const audioBtn = document.getElementById('tuner-audio-btn');
  const buttons = document.querySelectorAll('[data-tuner-channel]');

  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentKey = 'cover';
  let audioCtx = null;
  let masterGain = null;
  let oscillators = [];
  let audioOn = false;

  const stopSynth = () => {
    oscillators.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {}
    });
    oscillators = [];
    audioOn = false;
    if (audioBtn) audioBtn.textContent = '▶ Escuchar señal';
  };

  const playChord = (notes) => {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      masterGain.gain.value = 0.0;
      masterGain.connect(filter);
      filter.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    oscillators.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {}
    });
    oscillators = [];

    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.detune.setValueAtTime((i - 1.5) * 4, audioCtx.currentTime);
      osc.connect(masterGain);
      osc.start();
      oscillators.push(osc);
    });

    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.045, audioCtx.currentTime + 0.35);
    audioOn = true;
    if (audioBtn) audioBtn.textContent = '❚❚ Silenciar señal';
  };

  audioBtn?.addEventListener('click', () => {
    if (audioOn) {
      if (masterGain && audioCtx) {
        masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
        setTimeout(stopSynth, 220);
      } else {
        stopSynth();
      }
    } else {
      playChord(FREQ_PROFILES[currentKey].notes);
    }
  });

  const selectChannel = (key) => {
    const profile = FREQ_PROFILES[key] || FREQ_PROFILES.cover;
    currentKey = key;
    if (hzEl) {
      hzEl.textContent = `${profile.hz} · ${profile.name}`;
      hzEl.style.color = profile.color;
    }
    if (vibeEl) vibeEl.textContent = profile.vibe;

    buttons.forEach((b) => {
      const active = b.dataset.tunerChannel === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    if (audioOn) {
      playChord(profile.notes);
    }
    onChannelChange?.(key);
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => selectChannel(btn.dataset.tunerChannel));
  });

  // Reactive 36-bar spectrum renderer
  const bars = 36;
  let phase = 0;
  let visible = false;

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

  const draw = () => {
    requestAnimationFrame(draw);
    if (!visible && phase > 0.2) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 320;
    const h = canvas.clientHeight || 44;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const profile = FREQ_PROFILES[currentKey];
    const barW = Math.max(2, (w - (bars - 1) * 4) / bars);
    const boost = audioOn ? 1.0 : 0.62;

    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const env = Math.sin(u * Math.PI);
      const wave =
        0.22 +
        Math.abs(Math.sin(phase * (audioOn ? 2.4 : 1.2) + i * 0.42)) * 0.52 +
        Math.abs(Math.cos(phase * 0.9 - i * 0.24)) * 0.26;
      const barH = Math.max(4, h * wave * (0.35 + 0.65 * env) * boost);
      const x = i * (barW + 4);
      const y = (h - barH) / 2;

      ctx.fillStyle = profile.color;
      ctx.globalAlpha = 0.38 + env * 0.62;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 99);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!prefersReduced) {
      phase += 0.035;
    }
  };

  selectChannel('cover');
  draw();

  return { selectChannel };
}
