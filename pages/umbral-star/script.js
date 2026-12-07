/* ============================================================
   UMBRAL STAR — script.js
   Custom cursor, webs, parallax, audio, gallery, lightbox, forms.
   ============================================================ */

(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */
  const toast = $("#toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3800);
  }

  /* ------------------------------------------------------------
     Ambient audio
     ------------------------------------------------------------ */
  const soundToggle = $("#soundToggle");
  const soundLabel = $(".sound-dock__text b", soundToggle || document);
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  const ambient = {
    ctx: null,
    master: null,
    noiseBuffer: null,
    creakTimer: null,
    suspendTimer: null,
    isPlaying: false,
    isStarted: false,
  };

  function makeNoiseBuffer(ctx, seconds) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }

    return buffer;
  }

  function buildAmbient() {
    if (!AudioContextClass) return null;

    const ctx = new AudioContextClass();
    const master = ctx.createGain();
    const compressor = ctx.createDynamicsCompressor();

    master.gain.value = 0.0001;
    compressor.threshold.value = -30;
    compressor.knee.value = 24;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.03;
    compressor.release.value = 0.5;

    master.connect(compressor);
    compressor.connect(ctx.destination);

    const noiseBuffer = makeNoiseBuffer(ctx, 4);
    ambient.ctx = ctx;
    ambient.master = master;
    ambient.noiseBuffer = noiseBuffer;

    // Rain: filtered noise with slowly moving intensity.
    const rain = ctx.createBufferSource();
    rain.buffer = noiseBuffer;
    rain.loop = true;

    const rainHigh = ctx.createBiquadFilter();
    rainHigh.type = "highpass";
    rainHigh.frequency.value = 620;

    const rainLow = ctx.createBiquadFilter();
    rainLow.type = "lowpass";
    rainLow.frequency.value = 5200;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.052;

    rain.connect(rainHigh);
    rainHigh.connect(rainLow);
    rainLow.connect(rainGain);
    rainGain.connect(master);
    rain.start();

    const rainLfo = ctx.createOscillator();
    const rainLfoGain = ctx.createGain();
    rainLfo.type = "sine";
    rainLfo.frequency.value = 0.045;
    rainLfoGain.gain.value = 0.016;
    rainLfo.connect(rainLfoGain);
    rainLfoGain.connect(rainGain.gain);
    rainLfo.start();

    // Low room tone.
    const room = ctx.createBufferSource();
    room.buffer = noiseBuffer;
    room.loop = true;

    const roomFilter = ctx.createBiquadFilter();
    roomFilter.type = "lowpass";
    roomFilter.frequency.value = 170;
    roomFilter.Q.value = 0.8;

    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.09;

    room.connect(roomFilter);
    roomFilter.connect(roomGain);
    roomGain.connect(master);
    room.start();

    // Organ-like drone: three quiet harmonics, slightly detuned.
    const droneBus = ctx.createGain();
    droneBus.gain.value = 0.03;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 480;
    droneBus.connect(droneFilter);
    droneFilter.connect(master);

    [55, 82.5, 110, 164.81].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = index === 3 ? "triangle" : "sine";
      osc.frequency.value = frequency;
      osc.detune.value = index % 2 === 0 ? -4 : 5;
      gain.gain.value = index === 3 ? 0.16 : 0.38 / (index + 1);
      osc.connect(gain);
      gain.connect(droneBus);
      osc.start();

      const swell = ctx.createOscillator();
      const swellGain = ctx.createGain();
      swell.type = "sine";
      swell.frequency.value = 0.018 + index * 0.006;
      swellGain.gain.value = 0.15;
      swell.connect(swellGain);
      swellGain.connect(gain.gain);
      swell.start();
    });

    return {
      ctx,
      master,
      noiseBuffer,
    };
  }

  function playCreak() {
    if (!ambient.ctx || !ambient.noiseBuffer || !ambient.isPlaying) return;

    const ctx = ambient.ctx;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = ambient.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 9;
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.65);
    filter.frequency.exponentialRampToValueAtTime(190, now + 1.5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ambient.master);
    source.start(now);
    source.stop(now + 1.8);
  }

  function scheduleCreaks() {
    window.clearTimeout(ambient.creakTimer);
    if (!ambient.isPlaying) return;

    ambient.creakTimer = window.setTimeout(() => {
      playCreak();
      scheduleCreaks();
    }, 11000 + Math.random() * 17000);
  }

  async function startDarkness() {
    if (!ambient.ctx) {
      const engine = buildAmbient();
      if (!engine) {
        showToast("В этом браузере тьма пока молчит.");
        return;
      }
    }

    window.clearTimeout(ambient.suspendTimer);
    await ambient.ctx.resume();
    ambient.isPlaying = true;
    ambient.isStarted = true;

    const now = ambient.ctx.currentTime;
    ambient.master.gain.cancelScheduledValues(now);
    ambient.master.gain.setValueAtTime(Math.max(ambient.master.gain.value, 0.0001), now);
    ambient.master.gain.exponentialRampToValueAtTime(0.65, now + 2.2);

    soundToggle.classList.add("is-playing");
    soundToggle.setAttribute("aria-pressed", "true");
    soundToggle.setAttribute("title", "Погасить тьму");
    if (soundLabel) soundLabel.textContent = "Погасить тьму";

    scheduleCreaks();
    showToast("Тьма звучит. Дождь, орган и дыхание старого дома.");
  }

  function stopDarkness() {
    if (!ambient.ctx || !ambient.isPlaying) return;

    const now = ambient.ctx.currentTime;
    ambient.isPlaying = false;
    ambient.master.gain.cancelScheduledValues(now);
    ambient.master.gain.setValueAtTime(Math.max(ambient.master.gain.value, 0.0001), now);
    ambient.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

    window.clearTimeout(ambient.creakTimer);
    soundToggle.classList.remove("is-playing");
    soundToggle.setAttribute("aria-pressed", "false");
    soundToggle.setAttribute("title", "Включить тьму");
    if (soundLabel) soundLabel.textContent = "Включить тьму";

    ambient.suspendTimer = window.setTimeout(() => {
      if (ambient.ctx && !ambient.isPlaying) ambient.ctx.suspend();
    }, 1600);

    showToast("Тишина возвращена.");
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      if (ambient.isPlaying) stopDarkness();
      else startDarkness();
    });
  }

  /* ------------------------------------------------------------
     Web generation
     ------------------------------------------------------------ */
  function buildWeb(svg) {
    if (!svg) return;
    const NS = "http://www.w3.org/2000/svg";
    const anchor = { x: 8, y: 8 };
    const group = document.createElementNS(NS, "g");
    const spokeCount = 13;
    const angleStart = 0.018;
    const angleEnd = Math.PI / 2 - 0.018;
    const angles = [];

    for (let i = 0; i < spokeCount; i += 1) {
      const ratio = i / (spokeCount - 1);
      angles.push(angleStart + (angleEnd - angleStart) * ratio);
    }

    // Main radial threads.
    angles.forEach((angle, index) => {
      const length = 730 + ((index * 37) % 90);
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", anchor.x);
      line.setAttribute("y1", anchor.y);
      line.setAttribute("x2", (anchor.x + Math.cos(angle) * length).toFixed(2));
      line.setAttribute("y2", (anchor.y + Math.sin(angle) * length).toFixed(2));
      line.setAttribute("stroke", index % 4 === 1 ? "rgba(220,225,223,.34)" : "rgba(205,211,209,.23)");
      line.setAttribute("stroke-width", index % 4 === 1 ? "0.75" : "0.52");
      group.appendChild(line);
    });

    // Concentric sagging threads.
    const radii = [44, 86, 136, 196, 266, 348, 442, 548, 668, 802];
    radii.forEach((radius, ringIndex) => {
      const points = angles.map((angle, index) => {
        const wobble = 1 + Math.sin(index * 2.31 + ringIndex * 0.8) * 0.025;
        return {
          x: anchor.x + Math.cos(angle) * radius * wobble,
          y: anchor.y + Math.sin(angle) * radius * wobble,
        };
      });

      let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
      for (let i = 1; i < points.length; i += 1) {
        const previous = points[i - 1];
        const current = points[i];
        const midX = (previous.x + current.x) / 2;
        const midY = (previous.y + current.y) / 2;
        const sag = 0.88 + (i % 3) * 0.015;
        const controlX = anchor.x + (midX - anchor.x) * sag;
        const controlY = anchor.y + (midY - anchor.y) * sag;
        d += ` Q ${controlX.toFixed(2)} ${controlY.toFixed(2)} ${current.x.toFixed(2)} ${current.y.toFixed(2)}`;
      }

      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", ringIndex % 3 === 0 ? "rgba(215,220,218,.26)" : "rgba(196,203,201,.16)");
      path.setAttribute("stroke-width", ringIndex % 3 === 0 ? "0.65" : "0.45");
      path.setAttribute("stroke-linecap", "round");
      if (ringIndex === 1 || ringIndex === 4 || ringIndex === 7) {
        path.setAttribute("stroke-dasharray", "1.5 7");
      }
      group.appendChild(path);
    });

    // Anchor knot.
    const knot = document.createElementNS(NS, "circle");
    knot.setAttribute("cx", anchor.x);
    knot.setAttribute("cy", anchor.y);
    knot.setAttribute("r", 5.5);
    knot.setAttribute("fill", "none");
    knot.setAttribute("stroke", "rgba(220,225,223,.36)");
    knot.setAttribute("stroke-width", "0.7");
    group.appendChild(knot);

    svg.appendChild(group);
  }

  $$("[data-web]").forEach(buildWeb);

  function buildTraceWeb(svg) {
    if (!svg) return;

    const NS = "http://www.w3.org/2000/svg";
    const cx = 300;
    const cy = 300;
    const spokes = 16;
    const radii = [52, 88, 128, 174, 226, 284, 342, 402];
    const angles = [];

    for (let i = 0; i < spokes; i += 1) {
      angles.push((i / spokes) * Math.PI * 2 - Math.PI / 2 + 0.012 * Math.sin(i * 2.7));
    }

    const group = document.createElementNS(NS, "g");
    group.setAttribute("fill", "none");
    group.setAttribute("stroke-linecap", "round");

    angles.forEach((angle, index) => {
      const line = document.createElementNS(NS, "line");
      const radius = 392 + Math.sin(index * 1.9) * 7;
      line.setAttribute("x1", cx);
      line.setAttribute("y1", cy);
      line.setAttribute("x2", (cx + Math.cos(angle) * radius).toFixed(2));
      line.setAttribute("y2", (cy + Math.sin(angle) * radius).toFixed(2));
      line.setAttribute("stroke", index % 4 === 0 ? "rgba(222,226,224,.52)" : "rgba(199,207,204,.28)");
      line.setAttribute("stroke-width", index % 4 === 0 ? "0.85" : "0.55");
      group.appendChild(line);
    });

    radii.forEach((radius, ring) => {
      const points = angles.map((angle, index) => {
        const wobble = 1 + Math.sin(index * 2.4 + ring) * 0.013;
        return {
          x: cx + Math.cos(angle) * radius * wobble,
          y: cy + Math.sin(angle) * radius * wobble,
        };
      });

      let pathData = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
      for (let i = 1; i < points.length; i += 1) {
        const previous = points[i - 1];
        const current = points[i];
        const midX = (previous.x + current.x) / 2;
        const midY = (previous.y + current.y) / 2;
        const sag = 0.985;
        const controlX = cx + (midX - cx) * sag;
        const controlY = cy + (midY - cy) * sag;
        pathData += ` Q ${controlX.toFixed(2)} ${controlY.toFixed(2)} ${current.x.toFixed(2)} ${current.y.toFixed(2)}`;
      }

      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", pathData);
      path.setAttribute("stroke", ring % 3 === 0 ? "rgba(214,220,218,.4)" : "rgba(190,199,196,.23)");
      path.setAttribute("stroke-width", ring % 3 === 0 ? "0.8" : "0.55");
      if (ring === 2 || ring === 5 || ring === 7) path.setAttribute("stroke-dasharray", "1.5 8");
      group.appendChild(path);
    });

    const center = document.createElementNS(NS, "circle");
    center.setAttribute("cx", cx);
    center.setAttribute("cy", cy);
    center.setAttribute("r", 4);
    center.setAttribute("stroke", "rgba(222,226,224,.4)");
    center.setAttribute("stroke-width", "0.6");
    group.appendChild(center);

    svg.appendChild(group);
  }

  buildTraceWeb($("#traceWebSvg"));

  /* ------------------------------------------------------------
     Reveal
     ------------------------------------------------------------ */
  const revealElements = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -8% 0px" }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------
     Custom cursor
     ------------------------------------------------------------ */
  const customCursor = $("#customCursor");

  if (customCursor && finePointer.matches && !reducedMotion.matches) {
    document.body.classList.add("has-custom-cursor");

    const pointer = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      currentX: window.innerWidth / 2,
      currentY: window.innerHeight / 2,
      visible: false,
    };

    const interactiveSelector = "a, button, input, textarea, select, summary, label, [data-lightbox], .filter";

    function renderCursor() {
      pointer.currentX += (pointer.x - pointer.currentX) * 0.18;
      pointer.currentY += (pointer.y - pointer.currentY) * 0.18;
      customCursor.style.transform = `translate3d(${pointer.currentX - 19}px, ${pointer.currentY - 34}px, 0)`;
      window.requestAnimationFrame(renderCursor);
    }

    window.requestAnimationFrame(renderCursor);

    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType && event.pointerType !== "mouse") return;

        pointer.x = event.clientX;
        pointer.y = event.clientY;

        if (!pointer.visible) {
          pointer.visible = true;
          pointer.currentX = event.clientX;
          pointer.currentY = event.clientY;
          customCursor.classList.remove("is-hidden");
        }

        if (!event.target.closest(interactiveSelector)) {
          customCursor.classList.remove("is-hovering");
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseover", (event) => {
      if (event.target.closest(interactiveSelector)) customCursor.classList.add("is-hovering");
      else customCursor.classList.remove("is-hovering");
    });

    document.addEventListener("mousedown", () => customCursor.classList.add("is-clicking"));
    document.addEventListener("mouseup", () => customCursor.classList.remove("is-clicking"));
    document.addEventListener("mouseleave", () => {
      customCursor.classList.add("is-hidden");
      pointer.visible = false;
    });
    document.addEventListener("mouseenter", () => {
      customCursor.classList.remove("is-hidden");
      pointer.visible = true;
    });
  }

  /* ------------------------------------------------------------
     Parallax + wind
     ------------------------------------------------------------ */
  const heroStar = $("#heroStar");
  const heroSpider = $(".hero-spider");
  const root = document.documentElement;

  let parallaxQueued = false;
  let px = 0;
  let py = 0;

  function applyPointerAtmosphere() {
    parallaxQueued = false;
    const nx = clamp(px, -1, 1);
    const ny = clamp(py, -1, 1);

    root.style.setProperty("--star-x", `${(nx * 16).toFixed(2)}px`);
    root.style.setProperty("--star-y", `${(ny * 13).toFixed(2)}px`);
    root.style.setProperty("--wind", `${(nx * 1.35).toFixed(2)}deg`);
    root.style.setProperty("--drift-x", `${(nx * 11).toFixed(2)}px`);
    root.style.setProperty("--drift-y", `${(ny * 8).toFixed(2)}px`);
  }

  if (finePointer.matches && !reducedMotion.matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        px = (event.clientX / window.innerWidth) * 2 - 1;
        py = (event.clientY / window.innerHeight) * 2 - 1;
        if (!parallaxQueued) {
          parallaxQueued = true;
          window.requestAnimationFrame(applyPointerAtmosphere);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------
     Scroll: progress, header, webs, active section, timeline
     ------------------------------------------------------------ */
  const header = $("#siteHeader");
  const meter = $(".scroll-meter span");
  const timeline = $("#timeline");
  const chapterLinks = $$("[data-section]");

  let scrollQueued = false;

  function updateScrollEffects() {
    scrollQueued = false;
    const y = window.scrollY || window.pageYOffset;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);

    if (meter) meter.style.width = `${clamp((y / maxScroll) * 100, 0, 100)}%`;
    if (header) header.classList.toggle("is-scrolled", y > 32);
    document.body.classList.toggle("has-scrolled", y > 260);

    if (!reducedMotion.matches) {
      const heroLimit = window.innerHeight * 1.05;
      if (heroStar) {
        root.style.setProperty("--star-scroll", `${Math.min(y, heroLimit) * 0.13}px`);
        root.style.setProperty("--star-opacity", `${clamp(1 - y / (window.innerHeight * 1.2), 0, 1)}`);
      }
      if (heroSpider) {
        heroSpider.style.top = `${Math.min(y, heroLimit) * 0.08}px`;
      }
    }

    if (timeline) {
      const rect = timeline.getBoundingClientRect();
      const viewportAnchor = window.innerHeight * 0.66;
      const rawProgress = (viewportAnchor - rect.top) / Math.max(1, rect.height);
      timeline.style.setProperty("--line-progress", clamp(rawProgress, 0, 1).toFixed(3));
    }
  }

  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateScrollEffects();

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          chapterLinks.forEach((link) => {
            const active = link.dataset.section === id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-38% 0px -54% 0px", threshold: 0 }
    );

    ["manifesto", "philosophy", "history", "aesthetic", "mystic", "ritual", "trace", "silence"].forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------ */
  const menuToggle = $("#menuToggle");
  const mobileMenu = $("#mobileMenu");
  const mobileLinks = $$(".mobile-menu__nav a");
  let lastFocusedElement = null;

  if (menuToggle && mobileMenu) {
    mobileMenu.inert = true;

    function setMenuState(open) {
      document.body.classList.toggle("menu-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      mobileMenu.setAttribute("aria-hidden", String(!open));
      mobileMenu.inert = !open;

      const label = $(".menu-toggle__label", menuToggle);
      if (label) label.textContent = open ? "Закрыть" : "Меню";

      if (open) {
        lastFocusedElement = document.activeElement;
        window.setTimeout(() => {
          if (mobileLinks[0]) mobileLinks[0].focus({ preventScroll: true });
        }, 220);
      } else if (lastFocusedElement instanceof HTMLElement) {
        lastFocusedElement.focus({ preventScroll: true });
      }
    }

    menuToggle.addEventListener("click", () => {
      setMenuState(!document.body.classList.contains("menu-open"));
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
        setMenuState(false);
      }
    });

    const desktopQuery = window.matchMedia("(min-width: 1041px)");
    desktopQuery.addEventListener("change", (event) => {
      if (event.matches && document.body.classList.contains("menu-open")) setMenuState(false);
    });
  }

  /* ------------------------------------------------------------
     Gallery filters
     ------------------------------------------------------------ */
  const filters = $$(".filter");
  const plates = $$(".plate");
  const visibleCount = $("#galleryVisibleCount");

  function filterGallery(filter) {
    let count = 0;

    plates.forEach((plate) => {
      const match = filter === "all" || plate.dataset.category === filter;
      plate.hidden = !match;
      if (match) count += 1;
    });

    if (visibleCount) visibleCount.textContent = String(count).padStart(2, "0");
  }

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      filters.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      filterGallery(filter);
    });
  });

  /* ------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------ */
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxTitle = $("#lightboxTitle");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxCredit = $("#lightboxCredit");
  const lightboxCounter = $("#lightboxCounter");
  const lightboxClose = $("#lightboxClose");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");

  const galleryItems = $$(".plate__button[data-lightbox]").map((button) => ({
    src: button.dataset.src,
    title: button.dataset.title || "",
    caption: button.dataset.caption || "",
    credit: button.dataset.credit || "",
    creditUrl: button.dataset.creditUrl || "",
    alt: $("img", button)?.alt || "",
    button,
    plate: button.closest(".plate"),
  }));

  let currentLightboxItems = galleryItems;
  let currentLightboxIndex = 0;
  let lightboxTrigger = null;

  function renderLightbox(index) {
    if (!currentLightboxItems.length) return;
    currentLightboxIndex = (index + currentLightboxItems.length) % currentLightboxItems.length;
    const item = currentLightboxItems[currentLightboxIndex];

    if (lightboxImage) {
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
    }
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
    if (lightboxCredit) {
      lightboxCredit.href = item.creditUrl || "#";
      lightboxCredit.textContent = `${item.credit} ↗`;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${String(currentLightboxIndex + 1).padStart(2, "0")} / ${String(currentLightboxItems.length).padStart(2, "0")}`;
    }
  }

  function openLightbox(index, trigger) {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    lightboxTrigger = trigger || null;
    const visibleItems = galleryItems.filter((item) => item.plate && !item.plate.hidden);
    currentLightboxItems = visibleItems.length ? visibleItems : galleryItems;
    const visibleIndex = trigger ? currentLightboxItems.findIndex((item) => item.button === trigger) : -1;
    renderLightbox(visibleIndex >= 0 ? visibleIndex : index);
    lightbox.showModal();
    document.body.classList.add("lightbox-open");
    if (lightboxClose) lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.open) return;
    lightbox.close();
  }

  $$(".plate__button[data-lightbox]").forEach((button, index) => {
    button.addEventListener("click", () => openLightbox(index, button));
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => renderLightbox(currentLightboxIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => renderLightbox(currentLightboxIndex + 1));
  }

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("close", () => {
      document.body.classList.remove("lightbox-open");
      if (lightboxImage) lightboxImage.removeAttribute("src");
      if (lightboxTrigger) lightboxTrigger.focus({ preventScroll: true });
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderLightbox(currentLightboxIndex - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        renderLightbox(currentLightboxIndex + 1);
      }
    });
  }

  /* ------------------------------------------------------------
     Interactive star
     ------------------------------------------------------------ */
  const sigilData = {
    light: {
      numeral: "I",
      title: "Свет",
      text: "Луч света — не противоположность ночи, а её продолжение. Он проявляет пыль, кружево, швы на камне. Свет ценен только там, где есть тень, которая придаёт ему форму.",
    },
    chaos: {
      numeral: "II",
      title: "Хаос",
      text: "Восемь лучей расходятся из одной точки и не обещают порядка. Хаос — это свобода выбирать направление, не спрашивая разрешения у готовых смыслов.",
    },
    fate: {
      numeral: "III",
      title: "Судьба",
      text: "Паутина натянута между случайностью и выбором. Судьба здесь — не сценарий, а чувствительность к вибрации: умение заметить, какая нить дрогнула первой.",
    },
    memory: {
      numeral: "IV",
      title: "Память",
      text: "Готика хранит то, что принято прятать: старые письма, трещины, имена на камне. Память — это архив, который продолжает говорить, даже когда голос стих.",
    },
    silence: {
      numeral: "V",
      title: "Тишина",
      text: "Тишина не пуста. В ней слышны шаги, дыхание дома и собственная мысль. Это пространство, где можно наконец различить себя среди чужих голосов.",
    },
    desire: {
      numeral: "VI",
      title: "Желание",
      text: "Бархат, кожа, холодное серебро — эстетика начинается с притяжения. Желание придаёт символу температуру и превращает созерцание в риск.",
    },
    death: {
      numeral: "VII",
      title: "Смерть",
      text: "Memento mori. Не приглашение к отчаянию, а напоминание о цене времени. Смерть убирает лишнее и обостряет вкус к тому, что ещё можно успеть.",
    },
    rebirth: {
      numeral: "VIII",
      title: "Возрождение",
      text: "Каждый закат обещает новый круг. Готика не застревает в прошлом — она использует его как материал, чтобы вернуться иначе: тише, точнее, свободнее.",
    },
  };

  const sigilButtons = $$(".sigil-point");
  const sigilTitle = $("#sigilTitle");
  const sigilText = $("#sigilText");
  const sigilLabel = $(".sigil-caption__label");

  function setSigil(key, activeButton, focus = false) {
    const item = sigilData[key];
    if (!item) return;

    if (sigilTitle) sigilTitle.textContent = item.title;
    if (sigilText) sigilText.textContent = item.text;
    if (sigilLabel) sigilLabel.textContent = `Луч ${item.numeral} · VIII`;

    sigilButtons.forEach((button) => {
      const active = button.dataset.sigil === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    if (focus && activeButton) activeButton.focus({ preventScroll: true });
  }

  sigilButtons.forEach((button) => {
    button.addEventListener("click", () => setSigil(button.dataset.sigil, button));
    button.addEventListener("focus", () => setSigil(button.dataset.sigil, button));
    if (finePointer.matches) {
      button.addEventListener("pointerenter", () => setSigil(button.dataset.sigil, button));
    }
  });

  /* ------------------------------------------------------------
     Candle ritual
     ------------------------------------------------------------ */
  const candleHall = $("#candleHall");
  const candleCountElement = $("#candleCount");
  const candleWord = $("#candleWord");
  const lightCandleButton = $("#lightCandle");
  const crypt = $("#crypt");

  const CANDLE_BASE = 47;
  const CANDLE_STORAGE_KEY = "umbral-star:candles";
  const CANDLE_VISUAL_LIMIT = 96;

  let candleCount = CANDLE_BASE;
  let renderedCandles = 0;

  function pluralizeCandles(value) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return "свеча";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "свечи";
    return "свечей";
  }

  function updateCandleCounter() {
    if (candleCountElement) candleCountElement.textContent = String(candleCount);
    if (candleWord) candleWord.textContent = pluralizeCandles(candleCount);
  }

  function createCandle(isNew = false, index = 0) {
    const candle = document.createElement("span");
    const width = 7 + Math.random() * 6;
    const height = 26 + Math.random() * 46;

    candle.className = `candle${isNew ? " is-new" : ""}`;
    candle.style.setProperty("--w", `${width.toFixed(1)}px`);
    candle.style.setProperty("--h", `${height.toFixed(1)}px`);
    candle.style.setProperty("--dur", `${(1.25 + Math.random() * 1.7).toFixed(2)}s`);
    candle.style.setProperty("--delay", `${(-Math.random() * 4).toFixed(2)}s`);
    candle.style.setProperty("--appear-delay", `${Math.min(index * 0.012, 0.5).toFixed(2)}s`);
    candle.setAttribute("aria-hidden", "true");

    candle.innerHTML =
      '<span class="candle__glow"></span>' +
      '<span class="candle__flame"></span>' +
      '<span class="candle__wick"></span>' +
      '<span class="candle__wax"></span>';

    return candle;
  }

  function renderCandles(total, appendNew = false) {
    if (!candleHall) return;

    if (appendNew) {
      if (renderedCandles >= CANDLE_VISUAL_LIMIT) return;
      candleHall.appendChild(createCandle(true));
      renderedCandles += 1;
      return;
    }

    const fragment = document.createDocumentFragment();
    const visible = Math.min(total, CANDLE_VISUAL_LIMIT);
    for (let i = 0; i < visible; i += 1) {
      fragment.appendChild(createCandle(false, i));
    }
    candleHall.replaceChildren(fragment);
    renderedCandles = visible;
  }

  function loadCandleCount() {
    try {
      const stored = Number.parseInt(window.localStorage.getItem(CANDLE_STORAGE_KEY), 10);
      if (Number.isFinite(stored)) return Math.max(CANDLE_BASE, stored);
    } catch (error) {
      // Private mode or blocked storage: the ritual still works for this visit.
    }
    return CANDLE_BASE;
  }

  if (candleHall) {
    candleCount = loadCandleCount();
    updateCandleCounter();
    renderCandles(candleCount);
  }

  if (lightCandleButton) {
    lightCandleButton.addEventListener("click", () => {
      candleCount += 1;
      updateCandleCounter();
      renderCandles(candleCount, true);

      try {
        window.localStorage.setItem(CANDLE_STORAGE_KEY, String(candleCount));
      } catch (error) {
        // The flame remains for this visit even if storage is unavailable.
      }

      if (crypt) {
        crypt.classList.remove("is-lit");
        window.requestAnimationFrame(() => crypt.classList.add("is-lit"));
        window.setTimeout(() => crypt.classList.remove("is-lit"), 1450);
      }

      showToast("Свеча зажжена. Ваше присутствие осталось в склепе.");
    });
  }

  /* ------------------------------------------------------------
     Anonymous trace in the web
     ------------------------------------------------------------ */
  const traceStage = $("#traceStage");
  const traceForm = $("#traceForm");
  const traceText = $("#traceText");
  const traceAlias = $("#traceAlias");
  const traceCount = $("#traceCount");
  const traceStatus = $("#traceStatus");
  const traceThread = $("#traceThread");
  let traceNodes = null;

  if (traceStage) {
    traceNodes = document.createElement("div");
    traceNodes.className = "trace__nodes";
    traceStage.appendChild(traceNodes);
  }

  function updateTraceCounter() {
    if (!traceText || !traceCount) return;
    traceCount.textContent = `${traceText.value.length} / 280`;
  }

  if (traceText) {
    traceText.addEventListener("input", () => {
      traceText.setCustomValidity("");
      updateTraceCounter();
    });
  }

  function getTracePointFromElement(element, stageRect) {
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left - stageRect.left + rect.width / 2,
      y: rect.top - stageRect.top + rect.height / 2,
    };
  }

  function getTraceTarget(stageRect) {
    const visual = $(".trace__visual", traceStage);
    if (!visual) return { x: stageRect.width / 2, y: stageRect.height / 2 };

    const rect = visual.getBoundingClientRect();
    const centerX = rect.left - stageRect.left + rect.width / 2;
    const centerY = rect.top - stageRect.top + rect.height / 2;
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.min(rect.width, rect.height) * (0.24 + Math.random() * 0.2);

    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  }

  function createTraceEcho(text) {
    if (!traceStage || !traceText) return;

    const stageRect = traceStage.getBoundingClientRect();
    const fieldRect = traceText.getBoundingClientRect();
    const echo = document.createElement("div");
    echo.className = "trace__echo";
    echo.textContent = text;
    echo.style.left = `${fieldRect.left - stageRect.left + 2}px`;
    echo.style.top = `${fieldRect.top - stageRect.top + 10}px`;
    echo.style.width = `${Math.max(120, Math.min(fieldRect.width - 6, 380))}px`;
    traceStage.appendChild(echo);

    window.requestAnimationFrame(() => echo.classList.add("is-active"));
    window.setTimeout(() => echo.remove(), 3000);
  }

  function drawTraceThread(start, end) {
    if (!traceThread || !traceStage) return;

    const stageRect = traceStage.getBoundingClientRect();
    traceThread.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const control1 = {
      x: start.x + dx * 0.16,
      y: start.y + dy * 0.08 - 28,
    };
    const control2 = {
      x: end.x - dx * 0.2,
      y: end.y - dy * 0.1 + 24,
    };

    traceThread.innerHTML =
      '<defs>' +
      '<filter id="traceThreadGlow" x="-60%" y="-60%" width="220%" height="220%">' +
      '<feGaussianBlur stdDeviation="2.6" result="blur"/>' +
      '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter>' +
      '<linearGradient id="traceThreadGradient" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#9fa5a2" stop-opacity=".15"/>' +
      '<stop offset=".62" stop-color="#f1f3ed" stop-opacity=".98"/>' +
      '<stop offset="1" stop-color="#d7bb8d" stop-opacity=".88"/>' +
      '</linearGradient>' +
      '</defs>' +
      `<path d="M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${control1.x.toFixed(1)} ${control1.y.toFixed(1)}, ${control2.x.toFixed(1)} ${control2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}" fill="none" stroke="url(#traceThreadGradient)" stroke-width="1.15" stroke-linecap="round" filter="url(#traceThreadGlow)"/>`;

    const path = $("path", traceThread);
    if (!path) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray = String(length);
    path.style.strokeDashoffset = String(length);
    path.style.transition = "stroke-dashoffset 1.9s cubic-bezier(.22,1,.36,1)";
    path.getBoundingClientRect();

    window.requestAnimationFrame(() => {
      path.style.strokeDashoffset = "0";
    });

    window.setTimeout(() => {
      path.style.transition = "opacity 1.6s ease";
      path.style.opacity = "0";
    }, 3400);

    window.setTimeout(() => {
      if (path.isConnected) path.remove();
    }, 5200);
  }

  function addTraceNode(target, alias) {
    if (!traceNodes) return;

    const node = document.createElement("span");
    const dot = document.createElement("i");
    const label = document.createElement("span");
    node.className = "trace__node";
    node.style.left = `${target.x}px`;
    node.style.top = `${target.y}px`;
    label.textContent = alias;
    node.append(dot, label);
    traceNodes.appendChild(node);

    window.requestAnimationFrame(() => node.classList.add("is-visible"));
  }

  if (traceForm && traceStage && traceText) {
    updateTraceCounter();

    traceForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (traceForm.classList.contains("is-weaving")) return;

      const text = traceText.value.trim();
      if (!text) {
        traceText.setCustomValidity("Оставьте хотя бы одно слово.");
        traceText.reportValidity();
        return;
      }

      const alias = (traceAlias?.value || "").trim() || "Аноним";
      const submit = $('button[type="submit"]', traceForm);
      const submitLabel = submit ? $("span", submit) : null;
      const stageRect = traceStage.getBoundingClientRect();
      const start = getTracePointFromElement(traceText, stageRect);
      const target = getTraceTarget(stageRect);

      traceForm.classList.add("is-weaving");
      traceStage.classList.add("is-weaving");
      if (submit) submit.disabled = true;
      if (submitLabel) submitLabel.textContent = "Нить вплетается…";
      if (traceStatus) {
        traceStatus.classList.remove("is-active");
        traceStatus.textContent = "Паутина принимает слово…";
      }

      if (!reducedMotion.matches) {
        createTraceEcho(text);
        drawTraceThread(start, target);
        window.setTimeout(() => addTraceNode(target, alias), 1450);
      } else {
        addTraceNode(target, alias);
      }

      window.setTimeout(() => {
        traceForm.classList.remove("is-weaving");
        traceStage.classList.remove("is-weaving");
        if (submit) submit.disabled = false;
        if (submitLabel) submitLabel.textContent = "Вплести в паутину";
        if (traceStatus) {
          traceStatus.textContent = "След оставлен. Паутина запомнит ваше слово. Ответа не будет — только тишина.";
          traceStatus.classList.add("is-active");
        }
        traceText.value = "";
        if (traceAlias) traceAlias.value = "";
        updateTraceCounter();
      }, reducedMotion.matches ? 260 : 2500);
    });
  }

  /* ------------------------------------------------------------
     Silence overlay
     ------------------------------------------------------------ */
  const enterSilenceButton = $("#enterSilence");
  const silenceOverlay = $("#silenceOverlay");
  let silenceTimer = null;
  let silenceFadeTimer = null;

  function hideSilenceOverlay() {
    if (!silenceOverlay) return;
    window.clearTimeout(silenceTimer);
    window.clearTimeout(silenceFadeTimer);
    silenceOverlay.classList.remove("is-visible");
    silenceOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("silence-mode");
  }

  function enterSilence() {
    if (reducedMotion.matches) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (!silenceOverlay) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    document.body.classList.add("silence-mode");
    silenceOverlay.classList.add("is-visible");
    silenceOverlay.setAttribute("aria-hidden", "false");
    if (ambient.isPlaying) stopDarkness();

    window.clearTimeout(silenceTimer);
    window.clearTimeout(silenceFadeTimer);

    silenceTimer = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      silenceFadeTimer = window.setTimeout(hideSilenceOverlay, 850);
    }, 2700);
  }

  if (enterSilenceButton) {
    enterSilenceButton.addEventListener("click", enterSilence);
  }

  if (silenceOverlay) {
    silenceOverlay.addEventListener("click", hideSilenceOverlay);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("silence-mode")) {
        hideSilenceOverlay();
      }
    });
  }

  /* ------------------------------------------------------------
     Placeholder links in credits
     ------------------------------------------------------------ */
  $$('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });

  /* ------------------------------------------------------------
     Reduced motion changes
     ------------------------------------------------------------ */
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      document.body.classList.remove("has-custom-cursor");
      revealElements.forEach((element) => element.classList.add("is-visible"));
    }
  });
})();

