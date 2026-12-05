(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- header state ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile menu ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.global-nav');
  const mobileQuery = window.matchMedia('(max-width: 900px)');

  if (toggle && nav) {
    const setMenuState = (isOpen) => {
      nav.classList.toggle('is-open', isOpen);
      toggle.classList.toggle('is-active', isOpen);
      root.classList.toggle('menu-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
      const label = toggle.querySelector('.nav-toggle-text');
      if (label) label.textContent = isOpen ? 'Close' : 'Menu';
    };

    toggle.addEventListener('click', () => {
      setMenuState(!nav.classList.contains('is-open'));
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuState(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenuState(false);
        toggle.focus();
      }
    });

    mobileQuery.addEventListener('change', (event) => {
      if (!event.matches) setMenuState(false);
    });
  }

  /* ---------- scroll reveal ---------- */
  const revealTargets = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    // 同じ親の中で並ぶ要素は少しずつ遅らせて表示
    revealTargets.forEach((el) => {
      const siblings = Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal'));
      const index = siblings.indexOf(el);
      if (index > 0) el.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 0.08}s`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- before / after sliders ---------- */
  document.querySelectorAll('.ba-slider').forEach((slider) => {
    const range = slider.querySelector('.ba-range');
    if (!range) return;

    const update = () => slider.style.setProperty('--position', `${range.value}%`);
    range.addEventListener('input', update);
    range.addEventListener('pointerdown', () => slider.classList.add('is-dragging'));
    ['pointerup', 'pointercancel', 'blur'].forEach((type) =>
      range.addEventListener(type, () => slider.classList.remove('is-dragging')),
    );
    update();
  });

  /* ---------- contact form ---------- */
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      if (!['http:', 'https:'].includes(window.location.protocol)) {
        event.preventDefault();
        window.alert('お問い合わせフォームを送信するには、ウェブサーバー経由でページを開いてください。');
        return;
      }

      const nextUrl = contactForm.querySelector('input[name="_next"]');
      if (nextUrl) {
        const returnUrl = new URL(window.location.href);
        returnUrl.search = 'sent=1';
        returnUrl.hash = 'contact';
        nextUrl.value = returnUrl.href;
      }

      const hiddenConsultation = contactForm.querySelector('#f-consultation');
      const options = contactForm.querySelectorAll('.consultation-option');

      if (hiddenConsultation && options.length) {
        const selected = Array.from(options)
          .filter((option) => option.checked)
          .map((option) => option.value);
        hiddenConsultation.value = selected.join(' / ');
      }
    });
  }

  const sent = document.querySelector('.form-sent');
  const hasSentFlag = new URLSearchParams(window.location.search).get('sent') === '1';

  if (sent) {
    sent.hidden = !hasSentFlag;

    if (hasSentFlag) {
      const contactSection = sent.closest('#contact');
      const contactNote = contactSection?.querySelector('.contact-title .section-note');
      if (contactNote) contactNote.hidden = true;
      if (contactForm) contactForm.hidden = true;
      sent.scrollIntoView({ block: 'center' });
    }
  }
})();
