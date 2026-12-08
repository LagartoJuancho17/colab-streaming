import { initPreloader } from './preloader.js';
import { createHeroScene, createFooterScene } from './three-scenes.js';
import {
  initTiltCards,
  initMagneticCursor,
  initHoverVideos,
  initStudioTuner,
} from './studio-fx.js';

const EPISODES_DATA = {
  ep1: {
    show: 'COVER',
    color: '#6EC3A7',
    number: 'EP. 14',
    date: 'Hace 2 días · 14.2K vistas',
    duration: '48:12',
    title: '¿La inteligencia artificial también se equivoca?',
    poster: '/images/ep-onair.jpg',
    video: '/videos/studio-video-2.mp4',
    description:
      'Mica Ríos y el equipo de Cover cruzan música en vivo, ética creativa y los errores más insólitos de los modelos generativos en la industria cultural.',
  },
  ep2: {
    show: 'COLLAGE',
    color: '#FD6402',
    number: 'EP. 21',
    date: 'Hace 4 días · 9.8K vistas',
    duration: '36:40',
    title: 'El diseño también tiene algo que decir.',
    poster: '/images/ep-xlr.jpg',
    video: '/videos/clip-xlr.mp4',
    description:
      'Joaco Méndez conversa con directores de arte e ilustradores sobre identidad visual, tipografía callejera y por qué la estética también comunica postura.',
  },
  ep3: {
    show: 'CORTA',
    color: '#FB5C93',
    number: 'EP. 19',
    date: 'Hace 6 días · 18.4K vistas',
    duration: '52:05',
    title: 'Esa película que no te podés sacar de la cabeza.',
    poster: '/images/ep-lens.jpg',
    video: '/videos/clip-lens.mp4',
    description:
      'Juli Acosta desarma finales inolvidables, bandas sonoras que cambiaron escenas enteras y esas joyas independientes que se quedan dando vueltas días enteros.',
  },
  ep4: {
    show: 'COSMOS',
    color: '#FDB302',
    number: 'EP. 11',
    date: 'Hace 1 semana · 11.3K vistas',
    duration: '44:18',
    title: '¿Qué hay del otro lado del algoritmo?',
    poster: '/images/ep-future.jpg',
    video: '/videos/clip-desk.mp4',
    description:
      'Santi Ferrer explora cómo funcionan los sistemas de recomendación, el futuro de las redes abiertas y cómo volver a descubrir ideas fuera de la burbuja.',
  },
  ep5: {
    show: 'COVER · SESIÓN',
    color: '#6EC3A7',
    number: 'EP. 13',
    date: 'Hace 9 días · 21.6K vistas',
    duration: '29:50',
    title: 'Sesión cruda: el sonido indie que viene en 2026.',
    poster: '/images/ep-mic-session.jpg',
    video: '/videos/clip-headphones.mp4',
    description:
      'Una sesión íntima en el Estudio A con sintetizadores analógicos, guitarras en vivo y charla abierta sobre la nueva generación de productores locales.',
  },
  ep6: {
    show: 'COLLAGE',
    color: '#FD6402',
    number: 'EP. 20',
    date: 'Hace 2 semanas · 8.4K vistas',
    duration: '41:15',
    title: 'Cómo se construye una identidad visual que no envejece.',
    poster: '/images/ep-daw.jpg',
    video: '/videos/hero-bg.mp4',
    description:
      'Repasamos marcas culturales, portadas de discos y sistemas gráficos que sobrevivieron décadas sin perder frescura.',
  },
  fb1: {
    show: 'FACEBOOK WATCH · 16:9',
    color: '#60A5FA',
    number: 'ESPECIAL',
    date: '42.8K vistas · 840 comentarios',
    duration: '18:45',
    title: 'Especial completo: detrás de consola y el futuro del streaming independiente.',
    poster: '/images/studio2-poster.jpg',
    video: '/videos/studio-video-2.mp4',
    description:
      'Versión completa emitida en Facebook Watch: un recorrido por Estudio A con Mica Ríos y Santi Ferrer debatiendo producción en vivo y comunidad.',
  },
  fb2: {
    show: 'FACEBOOK LIVE · REPLAY',
    color: '#FB7185',
    number: 'LIVE',
    date: '31.4K vistas · 1.2K compartidos',
    duration: '24:10',
    title: 'Mesa abierta con la comunidad: preguntas en vivo, cine y dirección de arte.',
    poster: '/images/hero-video-poster.jpg',
    video: '/videos/hero-bg.mp4',
    description:
      'Replay de nuestro Facebook Live junto a Joaco Méndez y Juli Acosta respondiendo preguntas en directo desde las redes de COLAB.',
  },
};

const REELS_DATA = {
  reel1: {
    title: 'COVER · ON AIR',
    caption: 'Apretando ON AIR en la consola: el segundo exacto antes de salir en vivo.',
    video: '/videos/reel-onair.mp4',
  },
  reel2: {
    title: 'CORTA · CÁMARA A',
    caption: 'Foco manual 35mm y preparación de cámaras en el Estudio A.',
    video: '/videos/reel-lens.mp4',
  },
  reel3: {
    title: 'COLLAGE · SETUP',
    caption: 'Prendiendo consolas analógicas antes del vivo de los martes.',
    video: '/videos/reel-console.mp4',
  },
  reel4: {
    title: 'COSMOS · MIXER',
    caption: 'Faders arriba y VU meters activos: así suena la mesa en vivo.',
    video: '/videos/reel-mixer.mp4',
  },
};

const SOCIAL_PIECES = {
  ig1: {
    title: '¿QUÉ ES LO QUE SE VIENE? · TEMPORADA 2026',
    meta: 'INSTAGRAM POST · FORMATO 4:5 · @colab.streaming',
    color: '#FB5C93',
    image: '/images/social/social-que-se-viene-post.jpg',
    desc: 'COLAB Streaming, la señal detrás de Cover, Collage, Corta y Cosmos, se prepara para estrenar su Temporada 2026 con nuevos ciclos en vivo y sesiones especiales desde el Estudio A.',
  },
  ig2: {
    title: 'IDEAS QUE SALEN AL AIRE · MOBILE',
    meta: 'INSTAGRAM STORY · FORMATO 9:16 · @colab.streaming',
    color: '#6EC3A7',
    image: '/images/social/social-mobile-story.jpg',
    desc: 'Llevá la experiencia COLAB en tu bolsillo: programas en vivo, grilla semanal y comunidad desde cualquier pantalla.',
  },
  ig3: {
    title: 'CUATRO FRECUENCIAS, UNA MISMA SEÑAL',
    meta: 'INSTAGRAM FEED · FORMATO 1:1 · @colab.streaming',
    color: '#FDB302',
    image: '/images/social/social-host-stripes.jpg',
    desc: 'Identidad visual de estudio con las cuatro bandas cromáticas de Cover, Corta, Cosmos y Collage.',
  },
  ig4: {
    title: 'ESTUDIO A · SEÑAL RETRO AL AIRE',
    meta: 'INSTAGRAM GIF ANIMADO · FORMATO 4:5 · @colab.streaming',
    color: '#FD6402',
    image: '/images/social/COLAB-Loop-CRT.gif',
    desc: 'GIF animado oficial en monitor retro CRT con señal en vivo desde el Estudio A de COLAB Streaming.',
  },
  fb3: {
    title: '¿QUÉ ES LO QUE SE VIENE? · CAMPAÑA 16:9',
    meta: 'FACEBOOK PORTADA & WATCH · FORMATO 16:9 · /ColabStreamingOK',
    color: '#6EC3A7',
    image: '/images/social/social-que-se-viene-fb.jpg?v=2',
    desc: 'Pieza de lanzamiento panorámica para Facebook anunciando la nueva temporada de programas en vivo desde el Estudio A.',
  },
  fb4: {
    title: 'COSMOS POR SOFÍA FERNÁNDEZ',
    meta: 'FACEBOOK WATCH · FORMATO 16:9 · /ColabStreamingOK',
    color: '#FD6402',
    image: '/images/social/social-cosmos-sofia-fb.jpg?v=2',
    desc: 'Nuevo ciclo de COSMOS conducido por Sofía Fernández: ciencia, tecnología y conversaciones en formato widescreen.',
  },
};

const LIVE_CHANNELS = {
  cover: {
    name: 'COVER',
    host: 'Mica Ríos',
    color: '#6EC3A7',
    schedule: 'LUNES · 18:00 — 20:00 HS',
    topic: 'En vivo desde Estudio A — Sesión acústica & charla abierta',
    video: '/videos/studio-video-2.mp4',
    poster: '/images/studio2-poster.jpg',
  },
  collage: {
    name: 'COLLAGE',
    host: 'Joaco Méndez',
    color: '#FD6402',
    schedule: 'MARTES · 19:00 — 21:00 HS',
    topic: 'Diseño, identidad visual y procesos creativos sin filtro',
    video: '/videos/clip-xlr.mp4',
    poster: '/images/ep-xlr.jpg',
  },
  corta: {
    name: 'CORTA',
    host: 'Juli Acosta',
    color: '#FB5C93',
    schedule: 'JUEVES · 20:00 — 22:00 HS',
    topic: 'Debate de estrenos, cine latinoamericano y series de culto',
    video: '/videos/clip-lens.mp4',
    poster: '/images/ep-lens.jpg',
  },
  cosmos: {
    name: 'COSMOS',
    host: 'Santi Ferrer',
    color: '#FDB302',
    schedule: 'VIERNES · 18:00 — 20:00 HS',
    topic: 'Ciencia cotidiana, tecnología y preguntas grandes',
    video: '/videos/hero-bg.mp4',
    poster: '/images/hero-video-poster.jpg',
  },
};

const MERCH_DATA = {
  funda: {
    name: 'Funda COLAB Tech',
    price: '$28.900 ARS',
    image: '/images/merch-funda.jpg?v=2',
    desc: 'Funda acolchada de neoprene con estampa gráfica exclusiva de COLAB (estrellas rosa, naranja y azul noche) y parche central tejido COLAB STREAMING.',
    specs: 'Compatible con notebooks hasta 14" · Cierre perimetral reforzado · Edición Comunidad 01',
  },
  vaso: {
    name: 'Vaso Térmico COLAB',
    price: '$34.500 ARS',
    image: '/images/merch-vaso.jpg',
    desc: 'Vaso térmico de acero inoxidable doble pared negro mate con el logo COLAB STREAMING serigrafiado. Mantiene frío 12h y calor 6h durante todo el vivo.',
    specs: 'Capacidad 590 ml · Tapa hermética deslizable · Libre de BPA',
  },
};

function setupDialogClosedByFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) {
        dialog.close();
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupDialogClosedByFallback();

  // 1. Preloader
  const loader = initPreloader();
  document.getElementById('replay-loader')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loader.replay();
  });

  // 2. Three.js scenes (Hero + Footer)
  const heroScene = createHeroScene(document.getElementById('hero-canvas'));
  const footerScene = createFooterScene(document.getElementById('footer-canvas'));

  // 3. Studio FX (3D tilt cards, hover preview videos, magnetic cursor, interactive frequency tuner)
  initTiltCards();
  initHoverVideos();
  initMagneticCursor();

  const posterCards = document.querySelectorAll('[data-tuner-card]');
  const tuner = initStudioTuner({
    onChannelChange(key) {
      posterCards.forEach((c) => {
        c.classList.toggle('is-tuned', c.dataset.tunerCard === key);
      });
    },
  });

  posterCards.forEach((card) => {
    card.addEventListener('pointerenter', () => {
      tuner?.selectChannel(card.dataset.tunerCard);
    });
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Background hero video controller: chains hero-bg.mp4 + studio-video-2.mp4 into a seamless 20s reel
  const heroVideo = document.getElementById('hero-video');
  const heroReelSources = ['/videos/hero-bg.mp4', '/videos/studio-video-2.mp4'];
  let heroReelIdx = 0;

  heroVideo?.addEventListener('ended', () => {
    heroReelIdx = (heroReelIdx + 1) % heroReelSources.length;
    heroVideo.src = heroReelSources[heroReelIdx];
    heroVideo.load();
    if (!prefersReduced) heroVideo.play().catch(() => {});
  });

  if (heroVideo) {
    if (prefersReduced) {
      heroVideo.pause();
    } else if ('IntersectionObserver' in window) {
      const vidObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            heroVideo.play().catch(() => {});
          } else {
            heroVideo.pause();
          }
        },
        { threshold: 0.05 }
      );
      vidObserver.observe(heroVideo);
    }
  }

  // Manifesto backstage video pauses cleanly when offscreen
  const manifiestoVideo = document.getElementById('manifiesto-video');
  if (manifiestoVideo && 'IntersectionObserver' in window) {
    if (prefersReduced) {
      manifiestoVideo.pause();
    } else {
      const mObs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            manifiestoVideo.play().catch(() => {});
          } else {
            manifiestoVideo.pause();
          }
        },
        { threshold: 0.15 }
      );
      mObs.observe(manifiestoVideo);
    }
  }

  heroScene?.setPaused(prefersReduced);
  footerScene?.setPaused(prefersReduced);

  // Interactive frequency resonance on Three.js waves
  document.querySelectorAll('[data-freq-index]').forEach((el) => {
    const idx = Number(el.dataset.freqIndex);
    el.addEventListener('mouseenter', () => heroScene?.highlightFrequency(idx));
    el.addEventListener('mouseleave', () => heroScene?.highlightFrequency(null));
  });

  // Sticky header state + Mobile nav
  const header = document.getElementById('site-header');
  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const menuBtn = document.getElementById('mobile-menu-btn');
  const siteNav = document.getElementById('site-nav');
  menuBtn?.addEventListener('click', () => {
    const open = siteNav?.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(Boolean(open)));
  });
  siteNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // Subtle scroll reveals
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -10px 0px' }
    );
    revealEls.forEach((el) => revObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-inview'));
  }

  // Episode Video Bento category filter
  const filterTabs = document.querySelectorAll('.filter-tab');
  const videoCards = document.querySelectorAll('.vcard');

  const applyFilter = (category) => {
    filterTabs.forEach((t) => {
      const active = t.dataset.filter === category;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-pressed', String(active));
    });

    videoCards.forEach((card) => {
      const matches = category === 'todos' || card.dataset.category === category;
      card.hidden = !matches;
    });
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => applyFilter(tab.dataset.filter));
  });

  // Social audiovisual format filter (Todos / Instagram 9:16 / Facebook 16:9)
  const socialTabs = document.querySelectorAll('.social-tab');
  const socialGroups = document.querySelectorAll('[data-social-group]');
  socialTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.socialFilter;
      socialTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      socialGroups.forEach((grp) => {
        grp.hidden = target !== 'all' && grp.dataset.socialGroup !== target;
      });
    });
  });

  document.getElementById('all-episodes-btn')?.addEventListener('click', () => {
    applyFilter('todos');
    document.querySelector('.reels-block')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelectorAll('[data-jump-filter]').forEach((el) => {
    el.addEventListener('click', () => {
      const cat = el.dataset.jumpFilter;
      applyFilter(cat);
      document.getElementById('episodios')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Live Stream <dialog>
  const liveDialog = document.getElementById('live-dialog');
  const liveVideo = document.getElementById('live-dialog-video');
  const liveShowName = document.getElementById('live-dialog-show');
  const liveSchedule = document.getElementById('live-dialog-schedule');
  const liveTopic = document.getElementById('live-dialog-topic');
  const freqSwitches = document.querySelectorAll('.freq-switch');

  const selectChannel = (key) => {
    const ch = LIVE_CHANNELS[key] || LIVE_CHANNELS.cover;
    if (liveVideo) {
      liveVideo.poster = ch.poster;
      if (!liveVideo.src.endsWith(ch.video)) {
        liveVideo.src = ch.video;
        liveVideo.load();
      }
      liveVideo.play().catch(() => {});
    }
    if (liveShowName) {
      liveShowName.textContent = `${ch.name} — con ${ch.host}`;
      liveShowName.style.color = ch.color;
    }
    if (liveSchedule) liveSchedule.textContent = ch.schedule;
    if (liveTopic) liveTopic.textContent = ch.topic;

    freqSwitches.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.channel === key);
    });
  };

  liveDialog?.addEventListener('close', () => {
    liveVideo?.pause();
    liveDialog.returnValue = '';
  });

  freqSwitches.forEach((btn) => {
    btn.addEventListener('click', () => selectChannel(btn.dataset.channel));
  });

  document.querySelectorAll('[data-open-live]').forEach((trigger) => {
    const open = () => {
      selectChannel(trigger.dataset.openLive || 'cover');
      liveDialog?.showModal();
    };
    trigger.addEventListener('click', open);
    if (trigger.tagName !== 'BUTTON' && trigger.tagName !== 'A') {
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    }
  });

  // Episode Video Player <dialog>
  const epDialog = document.getElementById('episode-dialog');
  const epTitle = document.getElementById('ep-dialog-title');
  const epVideo = document.getElementById('ep-dialog-video');
  const epMeta = document.getElementById('ep-dialog-meta');
  const epDesc = document.getElementById('ep-dialog-desc');

  epDialog?.addEventListener('close', () => {
    epVideo?.pause();
    epDialog.returnValue = '';
  });

  document.querySelectorAll('[data-open-episode]').forEach((trigger) => {
    const open = () => {
      const ep = EPISODES_DATA[trigger.dataset.openEpisode];
      if (!ep || !epDialog) return;
      if (epTitle) epTitle.textContent = ep.title;
      if (epMeta) {
        epMeta.textContent = `${ep.show} · ${ep.number} · ${ep.duration} · ${ep.date}`;
        epMeta.style.color = ep.color;
      }
      if (epDesc) epDesc.textContent = ep.description;
      if (epVideo) {
        epVideo.poster = ep.poster;
        epVideo.src = ep.video;
        epVideo.currentTime = 0;
        epVideo.play().catch(() => {});
      }
      epDialog.showModal();
    };
    trigger.addEventListener('click', open);
    if (trigger.tagName !== 'BUTTON') {
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    }
  });

  // Vertical 9:16 Studio Reel Player <dialog>
  const reelDialog = document.getElementById('reel-dialog');
  const reelTitle = document.getElementById('reel-dialog-title');
  const reelVideo = document.getElementById('reel-dialog-video');
  const reelCaption = document.getElementById('reel-dialog-caption');

  reelDialog?.addEventListener('close', () => {
    reelVideo?.pause();
    reelDialog.returnValue = '';
  });

  document.querySelectorAll('[data-open-reel]').forEach((trigger) => {
    const open = () => {
      const item = REELS_DATA[trigger.dataset.openReel];
      if (!item || !reelDialog) return;
      if (reelTitle) reelTitle.textContent = item.title;
      if (reelCaption) reelCaption.textContent = item.caption;
      if (reelVideo) {
        reelVideo.src = item.video;
        reelVideo.currentTime = 0;
        reelVideo.play().catch(() => {});
      }
      reelDialog.showModal();
    };
    trigger.addEventListener('click', open);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  // Social Graphic Piece / Animated Loop Lightbox <dialog>
  const socialDialog = document.getElementById('social-dialog');
  const socialTitle = document.getElementById('social-dialog-title');
  const socialImg = document.getElementById('social-dialog-img');
  const socialVid = document.getElementById('social-dialog-video');
  const socialMeta = document.getElementById('social-dialog-meta');
  const socialDesc = document.getElementById('social-dialog-desc');

  socialDialog?.addEventListener('close', () => {
    socialVid?.pause();
    socialDialog.returnValue = '';
  });

  document.querySelectorAll('[data-open-social]').forEach((trigger) => {
    const open = () => {
      const piece = SOCIAL_PIECES[trigger.dataset.openSocial];
      if (!piece || !socialDialog) return;
      if (socialTitle) socialTitle.textContent = piece.title;
      if (piece.video && socialVid && socialImg) {
        socialImg.hidden = true;
        socialVid.hidden = false;
        socialVid.poster = piece.image;
        socialVid.src = piece.video;
        socialVid.currentTime = 0;
        socialVid.play().catch(() => {});
      } else if (socialImg && socialVid) {
        socialVid.pause();
        socialVid.hidden = true;
        socialImg.hidden = false;
        socialImg.src = piece.image;
        socialImg.alt = piece.title;
      }
      if (socialMeta) {
        socialMeta.textContent = piece.meta;
        socialMeta.style.color = piece.color;
      }
      if (socialDesc) socialDesc.textContent = piece.desc;
      socialDialog.showModal();
    };
    trigger.addEventListener('click', open);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  // Merch Preview <dialog>
  const merchDialog = document.getElementById('merch-dialog');
  const merchTitle = document.getElementById('merch-dialog-title');
  const merchImg = document.getElementById('merch-dialog-img');
  const merchPrice = document.getElementById('merch-dialog-price');
  const merchDesc = document.getElementById('merch-dialog-desc');
  const merchSpecs = document.getElementById('merch-dialog-specs');

  document.querySelectorAll('[data-open-merch]').forEach((card) => {
    card.addEventListener('click', () => {
      const item = MERCH_DATA[card.dataset.openMerch];
      if (!item || !merchDialog) return;
      if (merchTitle) merchTitle.textContent = item.name;
      if (merchImg) merchImg.src = item.image;
      if (merchPrice) merchPrice.textContent = item.price;
      if (merchDesc) merchDesc.textContent = item.desc;
      if (merchSpecs) merchSpecs.textContent = item.specs;
      merchDialog.showModal();
    });
  });

  // Community / Contact <dialog>
  const contactDialog = document.getElementById('contact-dialog');
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  document.querySelectorAll('[data-open-contact]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (formFeedback) formFeedback.hidden = true;
      contactForm?.reset();
      contactDialog?.showModal();
    });
  });

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (formFeedback) {
      formFeedback.hidden = false;
      formFeedback.textContent =
        '¡Recibimos tu mensaje! El equipo de COLAB STREAMING se va a poner en contacto pronto.';
    }
  });

  // Close buttons inside all dialogs
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('dialog')?.close();
    });
  });

  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('close', () => {
      d.returnValue = '';
    });
  });
});
