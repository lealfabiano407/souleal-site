(function () {
  'use strict';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSubpage = document.body.classList.contains('subpage');
  const topbar = document.getElementById('topbar');
  const waFab = document.getElementById('wa-fab');

  // 1. Sticky topbar + floating WhatsApp button + subtle parallax (rAF + desktop only)
  const parallaxEls = Array.from(document.querySelectorAll('.parallax'));
  const isMobileView = () => window.matchMedia('(max-width: 900px)').matches;
  let scrollTicking = false;
  const updateScroll = () => {
    scrollTicking = false;
    const y = window.scrollY;
    if (topbar) topbar.classList.toggle('scrolled', isSubpage || y > 40);
    if (waFab) waFab.classList.toggle('visible', isSubpage ? y > 180 : y > 500);
    if (!prefersReduced && !isMobileView()) {
      parallaxEls.forEach((el) => {
        const pRect = el.parentElement.getBoundingClientRect();
        const speed = parseFloat(el.dataset.speed || '0.05');
        const raw = (pRect.top + pRect.height / 2 - window.innerHeight / 2) * speed;
        const shift = Math.max(-28, Math.min(28, raw));
        const rot = el.dataset.rot || '0deg';
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) rotate(${rot})`;
      });
    }
  };
  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScroll);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  updateScroll();

  // 2. Smooth scroll reveals
  if (!prefersReduced && 'IntersectionObserver' in window && !isSubpage) {
    document.documentElement.classList.add('js-anim');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  }

  // 3. Active nav highlight (hash anchors only; page URLs use aria-current)
  const navLinks = Array.from(document.querySelectorAll('.nav a'));
  const hashLinks = navLinks.filter((a) => (a.getAttribute('href') || '').startsWith('#'));
  const targets = hashLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && targets.length) {
    const nio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const id = '#' + e.target.id;
          hashLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    targets.forEach((t) => nio.observe(t));
  }

  // 4. Cosmic Teaser Video Modal (root-relative paths work on every page)
  const openBtn = document.getElementById('open-video-btn');
  const modal = document.getElementById('video-modal');
  const closeBtn = document.getElementById('close-video-btn');
  const video = document.getElementById('cosmos-video');
  const modalTitle = document.getElementById('cosmos-modal-title');
  const openModal = () => {
    if (!modal) return;
    const isMob = window.matchMedia('(max-width: 900px)').matches;
    const desiredSrc = isMob ? '/assets/video/teaser-cosmos-mobile.mp4' : '/assets/video/teaser-cosmos-4k-audio.mp4';
    if (modalTitle) {
      modalTitle.textContent = isMob ? 'Verde Essência — Filme de apresentação' : 'Verde Essência — Filme de apresentação (4K)';
    }
    if (video && video.getAttribute('src') !== desiredSrc) {
      video.setAttribute('src', desiredSrc);
      video.load();
    }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (video) { video.currentTime = 0; video.play().catch(() => {}); }
  };
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (video) video.pause();
  };
  if (openBtn) openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // 5. Copy-to-clipboard toast hint on phone/email double-action
  const toast = document.getElementById('toast');
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', () => {
      const val = el.dataset.copy;
      if (navigator.clipboard && val) {
        navigator.clipboard.writeText(val).then(() => showToast(`Copiado: ${val}`)).catch(() => {});
      }
    });
  });

  // 6. Mobile hamburger drawer
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  }

  // 7. Chips King eagle wink when scrolling past (and on click/tap)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eagleWraps = document.querySelectorAll('.ck-eagle-wrap');
  if (eagleWraps.length && !reduceMotion) {
    const triggerWink = (wrap) => {
      wrap.classList.remove('is-winking');
      void wrap.offsetWidth;
      wrap.classList.add('is-winking');
    };
    eagleWraps.forEach((wrap) => {
      wrap.addEventListener('animationend', (e) => {
        if (e.animationName === 'ckEagleBlink') wrap.classList.remove('is-winking');
      });
      wrap.addEventListener('click', () => triggerWink(wrap));
    });
    if ('IntersectionObserver' in window) {
      const timers = new WeakMap();
      const winkObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            if (!el.dataset.winkDone) {
              el.dataset.winkDone = '1';
              const tid = setTimeout(() => triggerWink(el), 360);
              timers.set(el, tid);
            }
          } else {
            const tid = timers.get(el);
            if (tid) clearTimeout(tid);
            delete el.dataset.winkDone;
            el.classList.remove('is-winking');
          }
        });
      }, { threshold: 0.45 });
      eagleWraps.forEach((wrap) => winkObs.observe(wrap));
    }
  }

  // 8. Kidzz banana squad wave + gentle sway on scroll (and click/tap)
  const squadWraps = document.querySelectorAll('.banana-squad-center');
  if (squadWraps.length && !reduceMotion) {
    const triggerWave = (wrap) => {
      wrap.classList.remove('is-waving');
      void wrap.offsetWidth;
      wrap.classList.add('is-waving');
    };
    squadWraps.forEach((wrap) => {
      wrap.addEventListener('animationend', (e) => {
        if (e.animationName === 'kidzzArmWave') wrap.classList.remove('is-waving');
      });
      wrap.addEventListener('click', () => triggerWave(wrap));
    });
    if ('IntersectionObserver' in window) {
      const waveTimers = new WeakMap();
      const waveObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            if (!el.dataset.waveDone) {
              el.dataset.waveDone = '1';
              const tid = setTimeout(() => triggerWave(el), 300);
              waveTimers.set(el, tid);
            }
          } else {
            const tid = waveTimers.get(el);
            if (tid) clearTimeout(tid);
            delete el.dataset.waveDone;
            el.classList.remove('is-waving');
          }
        });
      }, { threshold: 0.35 });
      squadWraps.forEach((wrap) => waveObs.observe(wrap));
    }
  }
})();

// 7. Formulário de contato -> contato@souleal.com (via FormSubmit)
(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('cf-status');
  const btn = form.querySelector('.cf-btn');
  const btnHTML = btn.innerHTML;
  const setStatus = (html, cls) => { status.className = 'cf-status ' + (cls || ''); status.innerHTML = html; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = ['nome', 'contato', 'mensagem'].map((n) => form.elements[n]);
    fields.forEach((f) => f.classList.remove('cf-invalid'));
    const bad = fields.filter((f) => f.value.trim().length < (f.name === 'mensagem' ? 5 : 3));
    if (bad.length) {
      bad.forEach((f) => f.classList.add('cf-invalid'));
      bad[0].focus();
      setStatus('Preencha nome, contato e mensagem para enviar.', 'err');
      return;
    }
    if (form.elements._honey.value) return; // bot
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    setStatus('');
    try {
      const res = await fetch('https://formsubmit.co/ajax/contato@souleal.com', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === 'false' || data.success === false) throw new Error('send failed');
      form.reset();
      setStatus('Mensagem enviada! Entraremos em contato em breve.', 'ok');
    } catch (err) {
      setStatus('Não foi possível enviar agora. Fale com a gente pelo <a href="https://wa.me/5551996015945" target="_blank" rel="noopener noreferrer">WhatsApp</a> ou em <a href="mailto:contato@souleal.com">contato@souleal.com</a>.', 'err');
    } finally {
      btn.disabled = false;
      btn.innerHTML = btnHTML;
    }
  });
})();
