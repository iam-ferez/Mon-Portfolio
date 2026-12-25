/* =========================================================
   PORTFOLIO — KACOU Jean Ferez
   Interactions & animations
   ========================================================= */

(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------------------------------------------------
     1. Préchargement
  --------------------------------------------------------- */
  const loader = $('#loader');
  let loaded = false; 

  const hideLoader = () => {
    if (loaded || !loader) return;
    loaded = true;
    loader.classList.add('is-hidden');
    document.body.classList.add('is-ready');
    window.setTimeout(() => loader.remove(), 900);
  };

  if (document.readyState === 'complete') {
    window.setTimeout(hideLoader, 550);
  } else {
    window.addEventListener('load', () => window.setTimeout(hideLoader, 550));
  }
  window.setTimeout(hideLoader, 4200);

  /* ---------------------------------------------------------
     2. Curseur personnalisé
  --------------------------------------------------------- */
  const cursorDot = $('#cursorDot');
  const cursorRing = $('#cursorRing');

  if (finePointer && !reduceMotion && cursorDot && cursorRing) {
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: pointer.x, y: pointer.y };
    let announced = false;

    window.addEventListener('mousemove', (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      if (!announced) {
        ring.x = pointer.x;
        ring.y = pointer.y;
        announced = true;
      }

      cursorDot.style.transform = `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;

      const target = event.target.closest('a, button, .tilt, input, textarea, .chips li');
      cursorRing.classList.toggle('is-hover', Boolean(target));
    });

    window.addEventListener('mousedown', () => cursorRing.classList.add('is-down'));
    window.addEventListener('mouseup', () => cursorRing.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });

    const animateCursor = () => {
      ring.x += (pointer.x - ring.x) * 0.16;
      ring.y += (pointer.y - ring.y) * 0.16;
      cursorRing.style.transform = `translate(${ring.x}px, ${ring.y}px) translate(-50%, -50%)`;
      window.requestAnimationFrame(animateCursor);
    };
    window.requestAnimationFrame(animateCursor);
  }

  /* ---------------------------------------------------------
     3. Champ d'étoiles en canvas
  --------------------------------------------------------- */
  const canvas = $('#stars');

  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    const palette = ['255, 90, 60', '255, 176, 58', '139, 92, 255', '226, 232, 255'];
    const mouse = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let visible = true;

    const buildParticles = () => {
      const count = Math.max(
        34,
        Math.min(width < 700 ? 46 : 96, Math.round((width * height) / 18000))
      );

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        r: Math.random() * 1.4 + 0.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: Math.random() * 0.45 + 0.18
      }));
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();

        // Connexions entre particules
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 118) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${p.color}, ${(1 - dist / 118) * 0.13})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        // Lien avec le curseur
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);

        if (mdist < 170) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(255, 176, 58, ${(1 - mdist / 170) * 0.32})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();

          p.vx += (mdx / (mdist || 1)) * 0.006;
          p.vy += (mdy / (mdist || 1)) * 0.006;
        }

        // Limite de vitesse
        p.vx = Math.max(-0.55, Math.min(0.55, p.vx));
        p.vy = Math.max(-0.55, Math.min(0.55, p.vy));
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (rafId === null) {
        visible = true;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('mousemove', (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    }, { passive: true });
    window.addEventListener('mouseout', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
        visible = false;
      } else if (!visible) {
        start();
      }
    });

    resizeCanvas();
    start();
  }

  /* ---------------------------------------------------------
     4. Machine à écrire
  --------------------------------------------------------- */
  const typedEl = $('#typed');
  const phrases = [
    'Étudiant en Informatique option Génie Logiciel',
    'Développeur web full-stack',
    "Passionné d'IA, de cybersécurité, de réseaux informatiques & base de données",
    'Créateur d\'interfaces soignées'
  ];

  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const tick = () => {
        const phrase = phrases[phraseIndex];

        if (!deleting) {
          charIndex += 1;
          typedEl.textContent = phrase.slice(0, charIndex);

          if (charIndex === phrase.length) {
            deleting = true;
            window.setTimeout(tick, 1700);
            return;
          }
          window.setTimeout(tick, 52 + Math.random() * 45);
        } else {
          charIndex -= 1;
          typedEl.textContent = phrase.slice(0, charIndex);

          if (charIndex === 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            window.setTimeout(tick, 380);
            return;
          }
          window.setTimeout(tick, 26);
        }
      };

      window.setTimeout(tick, 1200);
    }
  }

  /* ---------------------------------------------------------
     5. En-tête, progression & navigation active
  --------------------------------------------------------- */
  const header = $('#header');
  const progressBar = $('#progressBar');
  const navLinks = $$('.nav-link');
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      const section = id && id.startsWith('#') ? $(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('scrolled', scrollY > 24);
    if (progressBar) progressBar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;

    let current = sections[0];
    sections.forEach((entry) => {
      if (scrollY >= entry.section.offsetTop - 160) current = entry;
    });

    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      current = sections[sections.length - 1];
    }

    sections.forEach((entry) => entry.link.classList.toggle('active', entry === current));
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });

  updateScrollUI();

  /* ---------------------------------------------------------
     6. Menu mobile
  --------------------------------------------------------- */
  const burger = $('#burger');
  const nav = $('.nav');
  const navList = $('#navLinks');

  const closeMenu = () => {
    if (!burger || !nav) return;
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Ouvrir le menu');
    nav.classList.remove('open');
    document.body.classList.remove('no-scroll');
  };

  const toggleMenu = () => {
    if (!burger || !nav) return;
    const isOpen = nav.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.classList.toggle('no-scroll', isOpen);
  };

  if (burger) burger.addEventListener('click', toggleMenu);

  if (navList) {
    navList.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
  });

  /* ---------------------------------------------------------
     7. Révélation au défilement
  --------------------------------------------------------- */
  const revealEls = $$('.reveal');

  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('in'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -50px 0px'
      });

      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ---------------------------------------------------------
     8. Compteurs animés
  --------------------------------------------------------- */
  const statsEl = $('#heroStats');

  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const startTime = performance.now();

    const frame = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;

      if (progress < 1) window.requestAnimationFrame(frame);
    };

    window.requestAnimationFrame(frame);
  };

  if (statsEl) {
    const counters = $$('[data-count]', statsEl);

    if (reduceMotion || !('IntersectionObserver' in window)) {
      counters.forEach((el) => {
        el.textContent = `${el.dataset.count}${el.dataset.suffix || ''}`;
      });
    } else {
      const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            counters.forEach(animateCount);
            statsObserver.disconnect();
          }
        });
      }, { threshold: 0.4 });

      statsObserver.observe(statsEl);
    }
  }

  /* ---------------------------------------------------------
     9. Barres de compétences
  --------------------------------------------------------- */
  const skillsEl = $('.skills-bars');

  if (skillsEl) {
    const fillSkills = () => {
      $$('.skill', skillsEl).forEach((skill, index) => {
        const bar = $('.skill-track span', skill);
        const level = Number(skill.dataset.level || 0);
        if (!bar) return;

        window.setTimeout(() => {
          bar.style.width = `${level}%`;
        }, reduceMotion ? 0 : index * 110);
      });
    };

    if (reduceMotion || !('IntersectionObserver' in window)) {
      fillSkills();
    } else {
      const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fillSkills();
            skillsObserver.disconnect();
          }
        });
      }, { threshold: 0.25 });

      skillsObserver.observe(skillsEl);
    }
  }

  /* ---------------------------------------------------------
     10. Effet 3D sur les cartes projets
  --------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    $$('.tilt').forEach((card) => {
      let frame = null;
      let rx = 0;
      let ry = 0;

      const render = () => {
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        frame = null;
      };

      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;

        ry = (px - 0.5) * 7;
        rx = -(py - 0.5) * 7;

        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);

        if (!frame) frame = window.requestAnimationFrame(render);
      });

      card.addEventListener('mouseleave', () => {
        rx = 0;
        ry = 0;
        if (!frame) frame = window.requestAnimationFrame(render);
      });
    });
  }

  /* ---------------------------------------------------------
     11. Boutons magnétiques
  --------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (event) => {
        const rect = el.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;

        el.style.setProperty('--btn-shift-x', `${(x / rect.width) * 14}px`);
        el.style.setProperty('--btn-shift-y', `${(y / rect.height) * 10}px`);
      });

      el.addEventListener('mouseleave', () => {
        el.style.setProperty('--btn-shift-x', '0px');
        el.style.setProperty('--btn-shift-y', '0px');
      });
    });
  }

  /* ---------------------------------------------------------
     12. Notifications & copie
  --------------------------------------------------------- */
  const toast = $('#toast');
  let toastTimer = null;

  const showToast = (message, type = 'success') => {
    if (!toast) return;
    toast.textContent = message;
    toast.dataset.type = type;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3000);
  };

  const copyText = async (text) => {
    let copied = false;

    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      copied = document.execCommand('copy');
      area.remove();
    } catch (error) {
      copied = false;
    }

    if (!copied && navigator.clipboard && navigator.clipboard.writeText) {
      try {
        copied = await Promise.race([
          navigator.clipboard.writeText(text).then(() => true).catch(() => false),
          new Promise((resolve) => window.setTimeout(() => resolve(false), 1200))
        ]);
      } catch (error) {
        copied = false;
      }
    }

    showToast(
      copied ? 'Copié dans le presse-papiers !' : 'Copie impossible — sélectionnez le texte manuellement.',
      copied ? 'success' : 'error'
    );
  };

  $$('[data-copy]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      copyText(button.dataset.copy || '');
    });
  });

  /* ---------------------------------------------------------
     13. Parallaxe légère du visuel hero
  --------------------------------------------------------- */
  const heroVisual = $('#heroVisual');

  if (heroVisual && finePointer && !reduceMotion) {
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const offset = Math.min(window.scrollY, 700) * 0.06;
        heroVisual.style.translate = `0 ${offset.toFixed(2)}px`;
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     14. Année du footer
  --------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

})();
