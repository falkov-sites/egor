/* ==========================================================================
   «МЕЖДУ СТРАНИЦАМИ» — электронный селфи-дневник
   script.js
   --------------------------------------------------------------------------
   Вся интерактивность написана на чистом JavaScript:
   01. Год в подвале
   02. Шапка, прогресс чтения и плавающие кнопки
   03. Плавная прокрутка и мобильное меню
   04. Появление блоков при прокрутке
   05. Активный пункт навигации
   06. Фотографии и просмотр в лайтбоксе
   07. Лёгкий наклон фотографии за курсором
   ========================================================================== */

(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const desktopQuery = window.matchMedia('(min-width: 1041px)');

  const prefersReducedMotion = () => reduceMotionQuery.matches;

  /* ========================================================================
     01. ГОД В ПОДВАЛЕ
     ====================================================================== */

  doc.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ========================================================================
     02. ШАПКА, ПРОГРЕСС ЧТЕНИЯ И ПЛАВАЮЩИЕ КНОПКИ
     ====================================================================== */

  const header = doc.getElementById('header');
  const progressBar = doc.getElementById('progressBar');
  const toTopButton = doc.getElementById('toTop');
  const diaryTab = doc.querySelector('.diary-tab');

  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || root.scrollTop;
    const scrollHeight = root.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? Math.min(scrollTop / scrollHeight, 1) : 0;

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (toTopButton) {
      toTopButton.classList.toggle('is-visible', scrollTop > 700);
    }

    if (diaryTab) {
      diaryTab.classList.toggle('is-visible', scrollTop > 520);
    }
  }

  function requestScrollUpdate() {
    if (scrollTicking) return;

    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  updateScrollUI();

  /* ========================================================================
     03. ПЛАВНАЯ ПРОКРУТКА И МОБИЛЬНОЕ МЕНЮ
     ====================================================================== */

  const nav = doc.getElementById('siteNav');
  const menuToggle = doc.getElementById('menuToggle');
  const navScrim = doc.getElementById('navScrim');
  const lightbox = doc.getElementById('lightbox');

  let lastNavTrigger = null;

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.getClientRects().length > 0);
  }

  function setNav(open, returnFocus = false) {
    if (!nav || !menuToggle || !navScrim) return;

    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    doc.body.classList.toggle('nav-open', open);
    navScrim.setAttribute('aria-hidden', String(!open));

    if (open) {
      lastNavTrigger = doc.activeElement;
      window.requestAnimationFrame(() => {
        if (!nav.classList.contains('is-open')) return;

        const firstLink = nav.querySelector('.nav__link');
        if (firstLink) firstLink.focus();
      });
    } else if (returnFocus) {
      if (lastNavTrigger && typeof lastNavTrigger.focus === 'function') {
        lastNavTrigger.focus();
      } else {
        menuToggle.focus();
      }
    }
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      setNav(!nav.classList.contains('is-open'));
    });
  }

  if (navScrim) {
    navScrim.addEventListener('click', () => setNav(false, true));
  }

  // Если экран стал широким, мобильное меню закрывается.
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches && nav && nav.classList.contains('is-open')) {
      setNav(false);
    }
  });

  // Плавная прокрутка по всем внутренним ссылкам.
  const smoothLinks = doc.querySelectorAll('a[href^="#"]');

  smoothLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');

      if (!hash || hash === '#') return;

      const target = doc.querySelector(hash);
      if (!target) return;

      event.preventDefault();

      const navWasOpen = nav && nav.classList.contains('is-open');
      if (navWasOpen) setNav(false, true);

      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });

      // Обновляем адрес, но не даём браузеру совершить резкий скачок.
      try {
        window.history.pushState(null, '', hash);
      } catch (error) {
        // На локальном файле некоторые браузеры могут запретить pushState.
      }

      // Небольшой акцент на дневнике после нажатия тематической кнопки.
      if (link.hasAttribute('data-diary-link')) {
        highlightDiary(target);
      }
    });
  });

  function highlightDiary(section) {
    if (!section) return;

    section.classList.remove('is-attention');

    // Перезапуск CSS-анимации.
    void section.offsetWidth;
    section.classList.add('is-attention');

    window.setTimeout(() => {
      section.classList.remove('is-attention');
    }, 2000);
  }

  if (toTopButton) {
    toTopButton.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  }

  // Escape и удержание фокуса внутри открытого мобильного меню.
  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) return;

      if (nav && nav.classList.contains('is-open')) {
        event.preventDefault();
        setNav(false, true);
      }
      return;
    }

    if (event.key === 'Tab' && nav && nav.classList.contains('is-open')) {
      const focusable = getFocusable(nav);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ========================================================================
     04. ПОЯВЛЕНИЕ БЛОКОВ ПРИ ПРОКРУТКЕ
     ====================================================================== */

  const revealElements = Array.from(doc.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion() && 'IntersectionObserver' in window) {
    revealElements.forEach((element, index) => {
      const rect = element.getBoundingClientRect();

      // Прячем только то, что действительно ниже первого экрана.
      if (rect.top > window.innerHeight * 0.92) {
        element.classList.add('reveal--pending');
      }

      element.style.transitionDelay = `${(index % 3) * 70}ms`;
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('is-visible');
          entry.target.classList.remove('reveal--pending');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -6% 0px',
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    // Без JS-наблюдателя и при reduced motion весь текст сразу виден.
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  /* ========================================================================
     05. АКТИВНЫЙ ПУНКТ НАВИГАЦИИ
     ====================================================================== */

  const navLinks = Array.from(doc.querySelectorAll('.nav__link[href^="#"]'));
  const sectionToLink = new Map();

  navLinks.forEach((link) => {
    const section = doc.querySelector(link.getAttribute('href'));
    if (section) sectionToLink.set(section, link);
  });

  if ('IntersectionObserver' in window && sectionToLink.size > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => link.removeAttribute('aria-current'));

          const activeLink = sectionToLink.get(entry.target);
          if (activeLink) activeLink.setAttribute('aria-current', 'true');
        });
      },
      {
        rootMargin: '-32% 0px -58% 0px',
        threshold: 0,
      }
    );

    sectionToLink.forEach((link, section) => navObserver.observe(section));
  }

  /* ========================================================================
     06. ФОТОГРАФИИ И ПРОСМОТР В ЛАЙТБОКСЕ
     ====================================================================== */

  const photoFigures = Array.from(doc.querySelectorAll('[data-photo]'));

  // Включаем кнопку увеличения только для реально загруженной фотографии.
  photoFigures.forEach((figure) => {
    const image = figure.querySelector('img');
    const button = figure.querySelector('.photo__button');

    if (!image) return;

    const markAsLoaded = () => {
      if (image.naturalWidth > 0) {
        figure.classList.add('is-loaded');
        figure.classList.remove('is-missing');
        if (button) button.disabled = false;
      } else {
        figure.classList.add('is-missing');
        if (button) button.disabled = true;
      }
    };

    const markAsMissing = () => {
      figure.classList.add('is-missing');
      figure.classList.remove('is-loaded');
      if (button) button.disabled = true;
    };

    image.addEventListener('load', markAsLoaded);
    image.addEventListener('error', markAsMissing);

    if (image.complete) {
      markAsLoaded();
    }
  });

  if (lightbox) {
    const lightboxImage = doc.getElementById('lightboxImage');
    const lightboxCaption = doc.getElementById('lightboxCaption');
    const lightboxCounter = doc.getElementById('lightboxCounter');
    const closeButtons = Array.from(lightbox.querySelectorAll('[data-lightbox-close]'));
    const prevButton = lightbox.querySelector('[data-lightbox-prev]');
    const nextButton = lightbox.querySelector('[data-lightbox-next]');

    let currentPhotoIndex = 0;
    let lastPhotoTrigger = null;
    let closeTimer = null;

    function getPhotoCaption(figure) {
      const caption = figure.querySelector('.photo__caption');
      if (!caption) return '';

      const text = Array.from(caption.childNodes)
        .filter((node) => {
          return !(
            node.nodeType === Node.ELEMENT_NODE &&
            node.classList.contains('photo__index')
          );
        })
        .map((node) => node.textContent || '')
        .join(' ');

      return text.replace(/\s+/g, ' ').trim();
    }

    function getPhotoImage(index) {
      const figure = photoFigures[index];
      return figure ? figure.querySelector('img') : null;
    }

    function fillLightbox(index) {
      const figure = photoFigures[index];
      const image = getPhotoImage(index);

      if (!figure || !image || image.naturalWidth === 0) return false;

      currentPhotoIndex = index;

      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;

      if (lightboxCaption) {
        lightboxCaption.textContent = getPhotoCaption(figure);
      }

      if (lightboxCounter) {
        const current = String(index + 1).padStart(2, '0');
        const total = String(photoFigures.length).padStart(2, '0');
        lightboxCounter.textContent = `${current} / ${total}`;
      }

      return true;
    }

    function openLightbox(index, trigger) {
      if (!fillLightbox(index)) return;

      window.clearTimeout(closeTimer);
      lastPhotoTrigger = trigger || doc.activeElement;

      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      doc.body.classList.add('lightbox-open');

      window.requestAnimationFrame(() => {
        lightbox.classList.add('is-open');
      });

      const closeButton = lightbox.querySelector('.lightbox__close');
      if (closeButton) {
        window.setTimeout(() => closeButton.focus(), 60);
      }
    }

    function closeLightbox() {
      if (lightbox.hidden) return;

      lightbox.classList.remove('is-open');
      doc.body.classList.remove('lightbox-open');
      lightbox.setAttribute('aria-hidden', 'true');

      const delay = prefersReducedMotion() ? 0 : 360;

      closeTimer = window.setTimeout(() => {
        lightbox.hidden = true;
        lightboxImage.removeAttribute('src');

        if (lastPhotoTrigger && typeof lastPhotoTrigger.focus === 'function') {
          lastPhotoTrigger.focus();
        }
      }, delay);
    }

    function stepLightbox(direction) {
      if (!lightbox || lightbox.hidden || photoFigures.length === 0) return;

      let nextIndex = currentPhotoIndex;
      let attempts = 0;

      // Ищем следующую реально загруженную фотографию.
      do {
        nextIndex =
          (nextIndex + direction + photoFigures.length) % photoFigures.length;
        attempts += 1;
      } while (
        getPhotoImage(nextIndex) &&
        getPhotoImage(nextIndex).naturalWidth === 0 &&
        attempts < photoFigures.length
      );

      fillLightbox(nextIndex);
    }

    photoFigures.forEach((figure) => {
      const button = figure.querySelector('.photo__button');
      if (!button) return;

      button.addEventListener('click', () => {
        const index = photoFigures.indexOf(figure);
        if (index === -1) return;

        const image = getPhotoImage(index);
        if (!image || image.naturalWidth === 0) return;

        openLightbox(index, button);
      });
    });

    closeButtons.forEach((button) => {
      if (button.classList.contains('lightbox__backdrop')) return;
      button.addEventListener('click', closeLightbox);
    });

    const lightboxBackdrop = lightbox.querySelector('.lightbox__backdrop');
    if (lightboxBackdrop) {
      lightboxBackdrop.addEventListener('click', (event) => {
        if (event.target === lightboxBackdrop) closeLightbox();
      });
    }

    if (prevButton) {
      prevButton.addEventListener('click', () => stepLightbox(-1));
    }

    if (nextButton) {
      nextButton.addEventListener('click', () => stepLightbox(1));
    }

    doc.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getFocusable(lightbox);
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

  }

  /* ========================================================================
     07. ЛЁГКИЙ НАКЛОН ФОТОГРАФИИ ЗА КУРСОРОМ
     ====================================================================== */

  if (finePointerQuery.matches && !prefersReducedMotion()) {
    doc.querySelectorAll('.tilt').forEach((element) => {
      let animationFrame = null;
      let targetX = 0;
      let targetY = 0;

      const applyTilt = () => {
        element.style.setProperty('--tilt-x', `${targetY.toFixed(2)}deg`);
        element.style.setProperty('--tilt-y', `${targetX.toFixed(2)}deg`);
        animationFrame = null;
      };

      element.addEventListener('pointermove', (event) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;

        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
        const relativeY = (event.clientY - rect.top) / rect.height - 0.5;

        targetX = relativeX * 3.2;
        targetY = relativeY * -2.4;

        if (!animationFrame) {
          animationFrame = window.requestAnimationFrame(applyTilt);
        }
      });

      const resetTilt = () => {
        if (animationFrame) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }

        element.style.removeProperty('--tilt-x');
        element.style.removeProperty('--tilt-y');
      };

      element.addEventListener('pointerleave', resetTilt);
      element.addEventListener('blur', resetTilt, true);
    });
  }
})();
