/* =========================================================
   TechBridge — script.js
   Vanilla JS: mobile nav, sticky header, active link,
   reveal-on-scroll, dynamic year.
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Mobile navigation ---------- */
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    // Close menu when a nav link is clicked
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });

    // Close menu on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    // Close menu on resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Sticky header state ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link on scroll (scroll-spy) ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll('.reveal');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  const getSavedTheme = () => {
    try {
      const saved = localStorage.getItem('tb-theme');
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch (error) {
      console.warn('Unable to read the saved theme preference.', error);
      return null;
    }
  };

  const applyTheme = (theme) => {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  };

  if (themeToggle) {
    applyTheme(getSavedTheme() || (systemTheme.matches ? 'dark' : 'light'));

    themeToggle.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);

      try {
        localStorage.setItem('tb-theme', nextTheme);
      } catch (error) {
        console.warn('Unable to save the theme preference.', error);
      }
    });

    systemTheme.addEventListener('change', (event) => {
      if (!getSavedTheme()) applyTheme(event.matches ? 'dark' : 'light');
    });
  }

  /* ---------- Dynamic copyright year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

  /* ---------- Scroll-spy for Programs page jump-pills ---------- */
  const jumpPills = Array.from(document.querySelectorAll('.jump-pill'));
  if ('IntersectionObserver' in window && jumpPills.length) {
    const targets = jumpPills
      .map((p) => {
        const href = p.getAttribute('href') || '';
        return href.startsWith('#') ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    const jumpObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          jumpPills.forEach((pill) => {
            const active = pill.getAttribute('href') === id;
            pill.classList.toggle('is-active', active);
            pill.style.borderColor = active ? 'var(--blue)' : '';
            pill.style.color = active ? 'var(--blue)' : '';
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    targets.forEach((t) => jumpObserver.observe(t));
  }

    /* ---------- Internship Journey: roadmap interaction ---------- */
  const roadmapItems = Array.from(document.querySelectorAll('.roadmap__item'));
  const detailPanels = Array.from(document.querySelectorAll('.task-detail__panel'));

  if (roadmapItems.length && detailPanels.length) {
    const activateTask = (taskNum) => {
      roadmapItems.forEach((item) => {
        const isActive = item.dataset.task === String(taskNum);
        item.classList.toggle('is-active', isActive);
        const btn = item.querySelector('.roadmap__node');
        if (btn) btn.setAttribute('aria-expanded', String(isActive));
      });
      detailPanels.forEach((panel) => {
        panel.classList.toggle('is-visible', panel.dataset.task === String(taskNum));
      });
    };

    roadmapItems.forEach((item) => {
      const btn = item.querySelector('.roadmap__node');
      if (!btn) return;
      btn.addEventListener('click', () => {
        activateTask(item.dataset.task);
      });
    });

    // Default: activate Task 1 on load
    activateTask(1);

    // Optional: support deep links like journey.html#task-5
    const hashMatch = window.location.hash.match(/^#task-(\d)$/);
    if (hashMatch) {
      const n = hashMatch[1];
      if (document.querySelector(`.roadmap__item[data-task="${n}"]`)) {
        activateTask(n);
        const target = document.querySelector(`.roadmap__item[data-task="${n}"]`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }