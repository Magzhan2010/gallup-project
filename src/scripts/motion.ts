// Site-wide motion: scroll reveals, counters, rotating words, card spotlight.
// Everything is progressive enhancement — without JS (or with reduced motion)
// content is simply visible.

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- reveal on scroll ----------
function initReveal() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  // Stagger children of [data-stagger]
  document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => (child as HTMLElement).style.setProperty('--i', String(i)));
  });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
}

// ---------- animated counters ----------
function initCounters() {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  const run = (el: HTMLElement) => {
    const target = Number(el.dataset['count']);
    if (reduce) {
      el.textContent = String(target);
      return;
    }
    const dur = 1400;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!('IntersectionObserver' in window)) return els.forEach(run);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      run(e.target as HTMLElement);
      io.unobserve(e.target);
    }
  }, { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
}

// ---------- rotating words ----------
function initRotators() {
  document.querySelectorAll<HTMLElement>('[data-rotate]').forEach((el) => {
    const words = (el.dataset['rotate'] ?? '').split('|').filter(Boolean);
    if (words.length < 2 || reduce) return;
    let i = 0;
    window.setInterval(() => {
      if (document.hidden) return;
      el.classList.add('is-out');
      window.setTimeout(() => {
        i = (i + 1) % words.length;
        el.textContent = words[i]!;
        el.classList.remove('is-out');
      }, 380);
    }, 2600);
  });
}

// ---------- pointer spotlight on cards ----------
function initSpotlight() {
  if (reduce || !window.matchMedia('(hover: hover)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('.spotlight');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

initReveal();
initCounters();
initRotators();
initSpotlight();

export {};
