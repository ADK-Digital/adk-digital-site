/*
 * Keystone & Beam JavaScript
 *
 * Provides interactivity for the navigation, lightbox gallery, testimonial
 * carousel, contact form validation and dynamic footer year. All code is
 * encapsulated in a DOMContentLoaded event to ensure elements exist before
 * manipulating them. No external dependencies are required.
 */
(function () {
  'use strict';

  /*
   * Highlight the nav link corresponding to the section in view.
   * Uses IntersectionObserver to detect when sections enter the viewport and
   * toggles the aria-current attribute on the matching navigation link.
   */
  function kbInitActiveSection() {
    const links = Array.from(document.querySelectorAll('.nav__link[href^="#"]'));
    if (!links.length) return;
    const map = new Map();
    links.forEach(a => {
      const id = a.getAttribute('href');
      const s = document.querySelector(id);
      if (s) map.set(s, a);
    });
    if (!map.size) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        const a = map.get(e.target);
        if (!a) return;
        if (e.isIntersecting) {
          document.querySelectorAll('.nav__link[aria-current="true"]').forEach(x => x.removeAttribute('aria-current'));
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });
    map.forEach((_, s) => io.observe(s));
  }

  /*
   * Provide smooth scrolling to in‑page anchors while respecting the
   * user's reduced‑motion preference. Adjusts the scroll offset to
   * account for the fixed header height.
   */
  function kbInitSmoothScroll() {
    const header = document.querySelector('.header');
    const links = Array.from(document.querySelectorAll('.nav__link[href^="#"]'));
    if (!links.length || !header) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    links.forEach(link => {
      link.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const headerOffset = header.offsetHeight;
        const y = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        if (prefersReduced) {
          // Just jump without animation
          window.scrollTo(0, y);
        } else {
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    /* ===== Sticky Header / Scroll State ===== */
    const header = document.querySelector('.header');
    const onScroll = () => {
      if (window.scrollY > 60) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }
    };
    window.addEventListener('scroll', onScroll);

    /* ===== Mobile Navigation ===== */
    const navToggle = document.querySelector('.nav__toggle');
    const navMenu = document.querySelector('.nav__menu');
    const navLinks = navMenu.querySelectorAll('a.nav__link');

    function setMenu(open) {
      navToggle.setAttribute('aria-expanded', String(open));
      navMenu.classList.toggle('nav__menu--open', open);
      document.body.classList.toggle('menu-open', open);
    }

    function menuIsOpen() {
      return navToggle.getAttribute('aria-expanded') === 'true';
    }

    navToggle.addEventListener('click', () => setMenu(!menuIsOpen()));
    navToggle.closest('nav').addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuIsOpen()) {
        navToggle.focus();
        setMenu(false);
      }
    });
    navToggle.closest('nav').addEventListener('focusout', event => {
      if (menuIsOpen() && event.relatedTarget && !navToggle.closest('nav').contains(event.relatedTarget)) setMenu(false);
    });
    navLinks.forEach(link => {
      link.addEventListener('click', event => {
        if (!menuIsOpen() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const target = document.querySelector(link.hash);
        target?.setAttribute('tabindex', '-1');
        target?.focus({ preventScroll:true });
        setMenu(false);
      });
    });
    matchMedia('(max-width: 768px)').addEventListener('change', ({ matches }) => {
      if (matches && navMenu.contains(document.activeElement)) navToggle.focus();
      setMenu(false);
    });

    /* ===== Lightbox Gallery ===== */
    const projects = document.querySelectorAll('.project');
    const lightbox = document.querySelector('.lightbox');
    if (lightbox) {
      const lightboxImg = lightbox.querySelector('.lightbox__img');
      const lightboxCaption = lightbox.querySelector('.lightbox__caption');
      const btnPrev = lightbox.querySelector('.lightbox__prev');
      const btnNext = lightbox.querySelector('.lightbox__next');
      const btnClose = lightbox.querySelector('.lightbox__close');
      const overlay = lightbox.querySelector('.lightbox__overlay');

      // Build an array of gallery items
      const galleryItems = Array.from(projects).map((fig) => {
        return {
          src: fig.querySelector('img').getAttribute('src'),
          alt: fig.querySelector('img').getAttribute('alt') || '',
          title: fig.querySelector('.project__title').textContent,
          desc: fig.querySelector('.project__desc').textContent,
        };
      });

      let currentIndex = 0;
      let lightboxTrigger;

      const updateLightbox = (index) => {
        const item = galleryItems[index];
        lightboxImg.setAttribute('src', item.src);
        lightboxImg.setAttribute('alt', item.alt);
        lightboxCaption.innerHTML = `<strong>${item.title}</strong><br>${item.desc}`;
      };

      const openLightbox = (index, trigger) => {
        lightboxTrigger = trigger;
        lightbox.hidden = false;
        currentIndex = index;
        updateLightbox(currentIndex);
        lightbox.classList.add('lightbox--active');
        document.body.style.overflow = 'hidden';
        btnClose.focus();
      };

      const closeLightbox = () => {
        lightbox.classList.remove('lightbox--active');
        lightbox.hidden = true;
        lightboxTrigger.focus();
        document.body.style.overflow = '';
      };

      const showNext = () => {
        currentIndex = (currentIndex + 1) % galleryItems.length;
        updateLightbox(currentIndex);
      };

      const showPrev = () => {
        currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
        updateLightbox(currentIndex);
      };

      projects.forEach((fig, idx) => {
        const trigger = fig.querySelector('.project__trigger');
        trigger.addEventListener('click', () => openLightbox(idx, trigger));
      });

      btnClose.addEventListener('click', closeLightbox);
      overlay.addEventListener('click', closeLightbox);
      btnNext.addEventListener('click', showNext);
      btnPrev.addEventListener('click', showPrev);

      // Keyboard navigation in lightbox
      document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('lightbox--active')) return;
        switch (e.key) {
          case 'Tab':
            if (e.shiftKey && document.activeElement === btnClose) {
              e.preventDefault();
              btnNext.focus();
            } else if (!e.shiftKey && document.activeElement === btnNext) {
              e.preventDefault();
              btnClose.focus();
            }
            break;
          case 'Escape':
            closeLightbox();
            break;
          case 'ArrowRight':
            e.preventDefault();
            showNext();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            showPrev();
            break;
        }
      });
    }

    /* ===== Testimonials Carousel ===== */
    const testimonialEls = Array.from(document.querySelectorAll('.testimonial'));
    const btnTestPrev = document.querySelector('.testimonials__prev');
    const btnTestNext = document.querySelector('.testimonials__next');
    let testimonialIndex = 0;
    function showTestimonial(index) {
      testimonialEls.forEach((el, i) => {
        const active = i === index;
        el.classList.toggle('active', active);
        el.setAttribute('aria-hidden', String(!active));
      });
    }

    if (testimonialEls.length) {
      const presetIndex = testimonialEls.findIndex(el => el.classList.contains('active'));
      testimonialIndex = Math.max(0, presetIndex);
      showTestimonial(testimonialIndex);

      btnTestPrev?.addEventListener('click', () => {
        testimonialIndex = (testimonialIndex - 1 + testimonialEls.length) % testimonialEls.length;
        showTestimonial(testimonialIndex);
      });
      btnTestNext?.addEventListener('click', () => {
        testimonialIndex = (testimonialIndex + 1) % testimonialEls.length;
        showTestimonial(testimonialIndex);
      });
    }

    /* ===== Contact Form Validation ===== */
    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        let valid = true;
        const name = form.querySelector('#name');
        const email = form.querySelector('#email');
        const message = form.querySelector('#message');
        const phone = form.querySelector('#phone');
        // Helper to show error message
        const showError = (input, msg) => {
          const errorEl = input.parentElement.querySelector('.form__error');
          errorEl.textContent = msg;
          input.setAttribute('aria-invalid', 'true');
        };
        const clearError = (input) => {
          const errorEl = input.parentElement.querySelector('.form__error');
          errorEl.textContent = '';
          input.removeAttribute('aria-invalid');
        };
        // Name validation
        if (!name.value.trim()) {
          showError(name, 'Name is required');
          valid = false;
        } else {
          clearError(name);
        }
        // Email validation (basic)
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
          showError(email, 'Email is required');
          valid = false;
        } else if (!emailPattern.test(email.value.trim())) {
          showError(email, 'Please enter a valid email');
          valid = false;
        } else {
          clearError(email);
        }
        // Message validation
        if (!message.value.trim()) {
          showError(message, 'Please include a message');
          valid = false;
        } else {
          clearError(message);
        }
        // Phone validation (optional – check numeric)
        if (phone.value.trim() && !/^[\d\s\-()+]+$/.test(phone.value.trim())) {
          showError(phone, 'Please enter a valid phone number');
          valid = false;
        } else {
          clearError(phone);
        }
        if (!valid) {
          e.preventDefault();
          form.querySelector('[aria-invalid="true"]')?.focus();
        }
      });
    }

    /* ===== Footer Year ===== */
    const yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }

    // Initialise additional enhancements: active section highlighting,
    // accessible mobile navigation and smooth scrolling respecting
    // user motion preferences. Definitions live below.
    kbInitActiveSection();
    kbInitSmoothScroll();
  });
})();
