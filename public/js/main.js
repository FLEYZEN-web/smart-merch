/**
 * SMART MERCH — Header Navigation & Scroll Spy
 */
(function () {
  'use strict';

  function init() {
    const header = document.getElementById('header');
    if (!header) return;

    const ac = new AbortController();
    const sig = { signal: ac.signal };

    const burger = header.querySelector('.header__burger');
    const navLinks = header.querySelectorAll('.header__link[href^="#"]');

    function setMenuOpen(isOpen) {
      header.classList.toggle('is-open', isOpen);
      if (burger) {
        burger.setAttribute('aria-expanded', String(isOpen));
        burger.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
      }
    }

    if (burger) {
      burger.addEventListener(
        'click',
        function () {
          setMenuOpen(!header.classList.contains('is-open'));
        },
        sig
      );
    }

    header.querySelectorAll('.header__nav a').forEach(function (link) {
      link.addEventListener(
        'click',
        function () {
          setMenuOpen(false);
        },
        sig
      );
    });

    // Close mobile menu when clicking outside the header
    document.addEventListener(
      'click',
      function (event) {
        if (header.classList.contains('is-open') && !header.contains(event.target)) {
          setMenuOpen(false);
        }
      },
      sig
    );

    // Reset mobile menu state when resizing to desktop width
    window.addEventListener(
      'resize',
      function () {
        if (window.innerWidth > 960 && header.classList.contains('is-open')) {
          setMenuOpen(false);
        }
      },
      sig
    );

    document.addEventListener(
      'keydown',
      function (event) {
        if (event.key === 'Escape' && header.classList.contains('is-open')) {
          setMenuOpen(false);
        }
      },
      sig
    );

    // Active nav highlight on scroll (including clearing state in #hero)
    const heroSection = document.getElementById('hero');
    const sections = Array.from(navLinks)
      .map(function (link) {
        const id = link.getAttribute('href').slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (heroSection) {
      sections.unshift(heroSection);
    }

    let observer = null;
    if ('IntersectionObserver' in window && sections.length > 0) {
      observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const activeId = entry.target.id === 'hero' ? '' : '#' + entry.target.id;
              navLinks.forEach(function (link) {
                link.classList.toggle('is-active', activeId !== '' && link.getAttribute('href') === activeId);
              });
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }

    // Catalog "Замовити" quick buttons -> pre-select product in form
    document.querySelectorAll('[data-select-product]').forEach(function (btn) {
      btn.addEventListener(
        'click',
        function () {
          const productLabel = btn.getAttribute('data-select-product');
          const nicheValue = btn.getAttribute('data-select-niche') || '';
          document.dispatchEvent(
            new CustomEvent('smartmerch:prefill-order', {
              detail: { product: productLabel, niche: nicheValue }
            })
          );
        },
        sig
      );
    });

    return function cleanup() {
      ac.abort();
      if (observer) observer.disconnect();
    };
  }

  window.__SMARTMERCH_INITS__ = window.__SMARTMERCH_INITS__ || {};
  window.__SMARTMERCH_INITS__.main = init;
})();
