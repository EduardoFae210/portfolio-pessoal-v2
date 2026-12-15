(() => {
  const root = document.documentElement;
  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-button');
  const menu = document.querySelector('.nav-links');
  const copyButton = document.querySelector('.copy-button');
  const toast = document.querySelector('.toast');

  // ---------- Menu mobile ----------
  const closeMenu = () => {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
  };
  menuButton.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  // ---------- Copiar e-mail ----------
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    window.setTimeout(() => toast.classList.remove('show'), 2200);
  };
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.email);
      showToast('E-mail copiado!');
    } catch {
      showToast('Copie: eduardofae21@gmail.com');
    }
  });

  document.querySelector('#year').textContent = new Date().getFullYear();

  // ---------- Header: fundo ao rolar, esconde ao descer ----------
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 12);
    const goingDown = y > lastY && y > 320 && !menu.classList.contains('open');
    header.classList.toggle('hidden', goingDown);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Animações (GSAP) ----------
  if (!root.classList.contains('motion-ok') || !window.gsap) {
    root.classList.remove('motion-ok');
    return;
  }

  const { gsap } = window;
  gsap.registerPlugin(window.ScrollTrigger, window.SplitText);
  root.classList.add('motion-ready');

  // Lenis só em desktop com ponteiro fino
  if (window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lenis = new window.Lenis({ lerp: 0.1 });
    lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80 });
      });
    });
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const splitAndReveal = (el, delay = 0, triggered = true) => {
      gsap.set(el, { visibility: 'visible' });
      const split = new window.SplitText(el, { type: 'lines', linesClass: 'split-line', mask: 'lines' });
      return gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.09,
        delay,
        scrollTrigger: triggered ? { trigger: el, start: 'top 88%', once: true } : undefined,
      });
    };

    // Hero
    const heroTitle = document.querySelector('.hero-title');
    splitAndReveal(heroTitle, 0.1, false);
    gsap.to('.hero [data-reveal]', { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.35 });
    gsap.fromTo('[data-hero-photo]', { autoAlpha: 0, scale: 0.96, y: 24 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.25 });
    gsap.fromTo('[data-hero-term]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.75 });

    // Terminal do hero: linhas aparecem uma a uma
    const termPre = document.querySelector('[data-hero-term] pre');
    if (termPre) {
      const html = termPre.innerHTML.split('\n');
      termPre.innerHTML = html.map((l) => `<span class="tl">${l}</span>`).join('\n');
      gsap.from(termPre.querySelectorAll('.tl'), { autoAlpha: 0, x: -6, duration: 0.3, stagger: 0.14, delay: 1.0, ease: 'power2.out' });
    }

    // Títulos de seção
    document.querySelectorAll('[data-split]').forEach((el) => {
      if (el !== heroTitle) splitAndReveal(el);
    });

    // Revelações fora do hero, agrupadas por container
    const groups = new Map();
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.closest('.hero')) return;
      const parent = el.parentElement;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });
    groups.forEach((els, parent) => {
      gsap.to(els, {
        y: 0, autoAlpha: 1, duration: 0.75, ease: 'power3.out', stagger: 0.07,
        scrollTrigger: { trigger: parent, start: 'top 85%', once: true },
      });
    });

    // Parallax leve da segunda tela da Gold Imports (desktop)
    mm.add('(min-width: 901px)', () => {
      gsap.fromTo('[data-parallax]', { y: 60 }, {
        y: -40, ease: 'none',
        scrollTrigger: { trigger: '.feature-media', start: 'top bottom', end: 'bottom top', scrub: true },
      });
      gsap.fromTo('.hero-glow', { y: 0 }, {
        y: 160, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    });
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('[data-reveal], [data-split], [data-hero-photo], [data-hero-term]', { autoAlpha: 1, y: 0 });
  });

  window.addEventListener('load', () => window.ScrollTrigger.refresh());
})();
