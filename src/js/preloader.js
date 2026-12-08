/**
 * Fluid 4-color sweep -> official COLAB STREAMING logo assembly preloader.
 * Choreography:
 *   1. Four slanted brand color bands sweep fluidly across the screen (enter & pass)
 *   2. The 4 official logo stripes lock smoothly into center stage in their wake
 *   3. The official COLAB STREAMING wordmark glides & unmasks cleanly into place
 *   4. Smooth curtain lift unveils the full-bleed studio video Hero
 */
export function initPreloader({ onComplete } = {}) {
  const preloader = document.getElementById('preloader');

  if (!preloader) {
    document.body.classList.add('is-loaded');
    onComplete?.();
    return { replay: () => {} };
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = false;
  let timers = [];

  const clearTimers = () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  };

  const finish = () => {
    preloader.classList.add('is-exiting');
    document.body.classList.add('is-loaded');

    const cleanupDelay = prefersReduced ? 220 : 680;
    timers.push(
      setTimeout(() => {
        preloader.setAttribute('hidden', '');
        preloader.classList.remove('is-active', 'is-exiting', 'is-reduced');
        running = false;
        onComplete?.();
      }, cleanupDelay)
    );
  };

  const run = () => {
    clearTimers();
    running = true;

    // Reset state cleanly so replaying ("Ver intro") restarts all CSS animations from frame 0
    preloader.classList.remove('is-active', 'is-exiting', 'is-reduced');
    preloader.removeAttribute('hidden');
    document.body.classList.remove('is-loaded');

    // Force reflow so CSS keyframe animations restart reliably on replay
    void preloader.offsetWidth;

    if (prefersReduced) {
      preloader.classList.add('is-active', 'is-reduced');
      timers.push(setTimeout(finish, 480));
      return;
    }

    preloader.classList.add('is-active');

    // Total fluid choreography:
    //   0.00s - 0.95s : 4 full-screen color ribbons enter & sweep across
    //   0.52s - 1.12s : 4 official logo stripes glide into center lockup
    //   0.92s - 1.56s : Official COLAB STREAMING text unmasks smoothly into place
    //   1.56s - 2.02s : Crisp assembled logo hold + subtle sheen
    //   2.02s         : Fluid curtain lift into Video Hero
    timers.push(setTimeout(finish, 2040));
  };

  run();

  return {
    replay() {
      if (running) clearTimers();
      run();
    },
  };
}
