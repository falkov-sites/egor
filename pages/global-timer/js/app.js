/* GLOBAL TIMER — interface, persistence, sound and notification presentation */
(function () {
  'use strict';

  const STORAGE_KEY = 'globalTimer.state.v1';
  const NOTICE_MS = 8000;
  const TICK_MS = 200;
  const RING_RADIUS = 142;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  const dom = {};
  const ui = {
    lang: 'ru',
    soundEnabled: true,
    log: [],
    persistent: null,
    toast: null,
    toastTimer: null
  };

  let engine = null;
  let ticker = null;
  let lastSaveAt = 0;
  let wakeLock = null;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function t(key, vars) {
    const table = window.GT_I18N || { ru: {}, en: {} };
    const entry = (table[ui.lang] && table[ui.lang][key]) || (table.ru && table.ru[key]) || key;
    return String(entry).replace(/\{(\w+)\}/g, function (match, name) {
      return vars && vars[name] != null ? String(vars[name]) : match;
    });
  }

  function setText(node, value) {
    if (!node) return;
    const next = String(value);
    if (node.textContent !== next) node.textContent = next;
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function formatEventTime(at) {
    const date = new Date(Number(at) || Date.now());
    try {
      return date.toLocaleTimeString(ui.lang === 'ru' ? 'ru-RU' : 'en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (_) {
      return date.toTimeString().slice(0, 8);
    }
  }

  function minuteWord(minutes) {
    if (ui.lang !== 'ru') return minutes === 1 ? t('minuteOne') : t('minuteMany');
    const mod10 = minutes % 10;
    const mod100 = minutes % 100;
    if (mod10 === 1 && mod100 !== 11) return t('minuteOne');
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return t('minuteFew');
    return t('minuteMany');
  }

  function minutesMessage(remainingMs) {
    if (remainingMs < 60000) return t('lessThanMinute');
    const minutes = Math.max(1, Math.ceil(remainingMs / 60000));
    return t('minutesLeft', { n: minutes, word: minuteWord(minutes) });
  }

  function eventText(entry) {
    if (!entry) return '';
    if (entry.kind === 'final') return t('finalTitle');
    if (entry.kind === 'red') return t('redTitle');
    return minutesMessage(entry.remainingMs);
  }

  function eventTypeLabel(entry) {
    if (!entry) return '';
    if (entry.kind === 'final') return t('logFinal');
    if (entry.kind === 'red') return t('logRed');
    if (entry.kind === 'checkpoint') {
      return t('logCheckpoint', { n: Math.max(1, Math.round((entry.threshold || 0) / 60000)) });
    }
    return t('logPeriodic');
  }

  function statusKey(status) {
    if (status === 'running') return 'statusRunning';
    if (status === 'paused') return 'statusPaused';
    if (status === 'finished') return 'statusFinished';
    return 'statusIdle';
  }

  /* ------------------------------------------------------------------------
     Sound
     ------------------------------------------------------------------------ */
  const audio = {
    ctx: null,
    enabled: true,
    unlocked: false,
    pending: '',
    pendingRank: 0,

    ensure: function () {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!this.ctx || this.ctx.state === 'closed') {
        try { this.ctx = new AudioCtor(); } catch (_) { return null; }
      }
      return this.ctx;
    },

    unlock: function () {
      const ctx = this.ensure();
      if (!ctx) return;
      const activate = function () {
        if (ctx.state !== 'running') return;
        audio.unlocked = true;
        const pending = audio.pending;
        audio.pending = '';
        audio.pendingRank = 0;
        if (pending) audio.schedule(pending);
      };
      if (ctx.state === 'suspended') {
        ctx.resume().then(activate).catch(function () {});
      } else {
        activate();
      }
    },

    play: function (kind) {
      if (!this.enabled) return;
      const rank = { periodic: 1, checkpoint: 2, red: 3, final: 4 }[kind] || 1;
      const ctx = this.ensure();
      if (!ctx) return;
      if (ctx.state !== 'running') {
        if (rank >= this.pendingRank) {
          this.pending = kind;
          this.pendingRank = rank;
        }
        this.unlock();
        return;
      }
      this.unlocked = true;
      this.schedule(kind);
    },

    tone: function (ctx, frequency, startsAt, length, type, level) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(frequency, startsAt);
      gain.gain.setValueAtTime(0.0001, startsAt);
      gain.gain.exponentialRampToValueAtTime(level || 0.08, startsAt + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, startsAt + length);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startsAt);
      osc.stop(startsAt + length + 0.03);
    },

    schedule: function (kind) {
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const start = ctx.currentTime + 0.04;
      if (kind === 'periodic') {
        this.tone(ctx, 880, start, 0.12, 'sine', 0.07);
        this.tone(ctx, 880, start + 0.18, 0.12, 'sine', 0.07);
        this.tone(ctx, 660, start + 0.36, 0.2, 'sine', 0.08);
      } else if (kind === 'checkpoint') {
        this.tone(ctx, 660, start, 0.14, 'triangle', 0.08);
        this.tone(ctx, 880, start + 0.16, 0.14, 'triangle', 0.08);
        this.tone(ctx, 1174, start + 0.32, 0.24, 'triangle', 0.09);
      } else if (kind === 'red') {
        for (let index = 0; index < 6; index += 1) {
          this.tone(ctx, index % 2 === 0 ? 930 : 620, start + index * 0.32, 0.26, 'sawtooth', 0.055);
        }
        this.tone(ctx, 120, start, 1.9, 'sine', 0.05);
      } else if (kind === 'final') {
        this.tone(ctx, 523, start, 0.42, 'triangle', 0.09);
        this.tone(ctx, 392, start + 0.46, 0.48, 'triangle', 0.09);
        this.tone(ctx, 261, start + 0.98, 0.9, 'triangle', 0.1);
        this.tone(ctx, 261, start + 1.3, 1.1, 'sine', 0.05);
        this.tone(ctx, 329, start + 1.3, 1.1, 'sine', 0.045);
        this.tone(ctx, 392, start + 1.3, 1.1, 'sine', 0.045);
      }
    }
  };

  /* ------------------------------------------------------------------------
     Persistence
     ------------------------------------------------------------------------ */
  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : null;
    } catch (_) {
      return null;
    }
  }

  function sanitizeLog(value) {
    if (!Array.isArray(value)) return [];
    const allowed = { periodic: true, checkpoint: true, red: true, final: true };
    return value.filter(function (entry) {
      return entry && allowed[entry.kind] && Number.isFinite(Number(entry.at));
    }).slice(0, 12).map(function (entry) {
      return {
        kind: entry.kind,
        remainingMs: Math.max(0, Number(entry.remainingMs) || 0),
        threshold: Math.max(0, Number(entry.threshold) || 0),
        milestone: Math.max(0, Number(entry.milestone) || 0),
        at: Number(entry.at)
      };
    });
  }

  function saveState() {
    if (!engine) return;
    try {
      const data = engine.serialize(Date.now());
      data.lang = ui.lang;
      data.soundEnabled = ui.soundEnabled;
      data.log = ui.log;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) { /* storage may be unavailable */ }
  }

  function saveThrottled(now) {
    if (now - lastSaveAt < 1000) return;
    lastSaveAt = now;
    saveState();
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */
  function applyStaticTranslations() {
    document.documentElement.lang = ui.lang;
    $$('[data-i18n]').forEach(function (node) {
      setText(node, t(node.dataset.i18n));
    });
    $$('[data-i18n-title]').forEach(function (node) {
      const text = t(node.dataset.i18nTitle);
      node.setAttribute('title', text);
      node.setAttribute('aria-label', text);
    });
    $$('.lang-btn').forEach(function (button) {
      const active = button.dataset.lang === ui.lang;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderTimer(snapshot) {
    if (!snapshot) snapshot = engine.snapshot(Date.now());
    const remaining = Math.max(0, snapshot.remainingMs);
    const clock = formatClock(remaining);

    setText(dom.timerText, clock);
    setText(dom.timerSub, snapshot.status === 'finished'
      ? t('finalTitle')
      : snapshot.status === 'paused'
        ? t('pausedNote')
        : t('globalTimer'));

    const fraction = engine.durationMs > 0 ? clamp(remaining / engine.durationMs, 0, 1) : 0;
    if (dom.ringProgress) {
      dom.ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - fraction));
    }
    if (dom.progressBar) {
      dom.progressBar.style.width = ((1 - fraction) * 100).toFixed(2) + '%';
    }

    const finished = snapshot.status === 'finished';
    const red = !finished && snapshot.status !== 'idle' && (
      snapshot.redZone || Boolean(ui.persistent && ui.persistent.kind === 'red')
    );

    document.body.classList.toggle('is-red', red || finished);
    document.body.classList.toggle('is-finished', finished);
    if (dom.redWash) dom.redWash.classList.toggle('is-active', red || finished);
    if (dom.stage) {
      dom.stage.classList.toggle('is-red', red);
      dom.stage.classList.toggle('is-finished', finished);
    }

    if (dom.statusPill && dom.statusText) {
      dom.statusPill.className = 'status-pill is-' + snapshot.status;
      setText(dom.statusText, t(statusKey(snapshot.status)));
    }

    if (dom.mainBtn) {
      const labels = {
        idle: 'start',
        running: 'pause',
        paused: 'resume',
        finished: 'restart'
      };
      setText(dom.mainBtn, t(labels[snapshot.status] || 'start'));
      dom.mainBtn.classList.toggle('is-pause', snapshot.status === 'running');
    }

    if (ui.persistent && ui.persistent.kind === 'red' && dom.alertSub) {
      setText(dom.alertSub, t('redSub', { time: clock }));
    }

    renderNextNote(snapshot);
    renderDurationControls();

    if (snapshot.status === 'running') {
      document.title = clock + ' · GLOBAL TIMER';
    } else if (snapshot.status === 'paused') {
      document.title = '⏸ ' + clock + ' · GLOBAL TIMER';
    } else if (snapshot.status === 'finished') {
      document.title = t('finalTitle') + ' · GLOBAL TIMER';
    } else {
      document.title = 'GLOBAL TIMER';
    }
  }

  function renderNextNote(snapshot) {
    if (!dom.nextNote) return;
    if (snapshot.status === 'running') {
      const next = engine.nextNotification(snapshot.at);
      setText(dom.nextNote, next ? t('nextNotice', { time: formatClock(next.inMs) }) : t('noMore'));
    } else if (snapshot.status === 'paused') {
      setText(dom.nextNote, t('pausedNote'));
    } else if (snapshot.status === 'finished') {
      setText(dom.nextNote, t('finishedNote'));
    } else {
      setText(dom.nextNote, t('readyNote'));
    }
  }

  function renderDurationControls() {
    const active = engine.isActive();
    const currentMinutes = Math.max(1, Math.round(engine.durationMs / 60000));
    if (dom.durationNote) setText(dom.durationNote, t('durationMin', { n: currentMinutes }));
    if (dom.stageDuration) setText(dom.stageDuration, t('durationMin', { n: currentMinutes }));
    $$('.preset').forEach(function (button) {
      const minutes = Number(button.dataset.minutes);
      button.disabled = active;
      button.classList.toggle('is-active', minutes === currentMinutes);
    });
    if (dom.customMinutes) {
      dom.customMinutes.disabled = active;
      if (document.activeElement !== dom.customMinutes) dom.customMinutes.value = String(currentMinutes);
    }
    if (dom.applyDuration) dom.applyDuration.disabled = active;
    if (dom.durationHint) dom.durationHint.classList.toggle('is-locked', active);
  }

  function renderAlerts() {
    if (!dom.alertBanner) return;
    const snapshot = engine.snapshot(Date.now());
    const finished = snapshot.status === 'finished';
    const red = !finished && snapshot.status !== 'idle' && (
      snapshot.redZone || Boolean(ui.persistent && ui.persistent.kind === 'red')
    );

    if (finished) {
      ui.persistent = { kind: 'final', remainingMs: 0 };
      dom.alertBanner.hidden = false;
      dom.alertBanner.className = 'alert-banner is-final';
      setText(dom.alertKicker, t('toastKicker'));
      setText(dom.alertTitle, t('finalTitle'));
      setText(dom.alertSub, t('finalSub'));
      return;
    }

    if (red) {
      ui.persistent = { kind: 'red', remainingMs: snapshot.remainingMs };
      dom.alertBanner.hidden = false;
      dom.alertBanner.className = 'alert-banner is-red';
      setText(dom.alertKicker, t('toastKicker'));
      setText(dom.alertTitle, t('redTitle'));
      setText(dom.alertSub, t('redSub', { time: formatClock(snapshot.remainingMs) }));
      return;
    }

    ui.persistent = null;
    dom.alertBanner.hidden = true;
    dom.alertBanner.className = 'alert-banner';
    setText(dom.alertTitle, '');
    setText(dom.alertSub, '');
  }

  function renderToast() {
    if (!dom.toast) return;
    const entry = ui.toast;
    const suppressed = ui.persistent && (ui.persistent.kind === 'red' || ui.persistent.kind === 'final');
    if (!entry || entry.until <= Date.now() || suppressed) {
      dom.toast.hidden = true;
      return;
    }
    dom.toast.hidden = false;
    dom.toast.className = 'toast is-' + entry.kind;
    setText(dom.toastKicker, t('toastKicker'));
    setText(dom.toastTitle, eventText(entry));
    setText(dom.toastSub, formatClock(entry.remainingMs));
  }

  function renderLog() {
    if (!dom.logList) return;
    dom.logList.innerHTML = '';
    if (dom.logEmpty) dom.logEmpty.hidden = ui.log.length > 0;
    if (dom.logCount) setText(dom.logCount, String(ui.log.length).padStart(2, '0'));

    ui.log.forEach(function (entry) {
      const row = document.createElement('article');
      row.className = 'log-row is-' + entry.kind;

      const head = document.createElement('div');
      head.className = 'log-row-head';

      const type = document.createElement('span');
      type.className = 'log-type';
      type.textContent = eventTypeLabel(entry);

      const time = document.createElement('time');
      time.textContent = formatEventTime(entry.at);

      const message = document.createElement('p');
      message.textContent = eventText(entry);

      head.appendChild(type);
      head.appendChild(time);
      row.appendChild(head);
      row.appendChild(message);
      dom.logList.appendChild(row);
    });
  }

  function renderSound() {
    if (!dom.soundBtn) return;
    dom.soundBtn.classList.toggle('is-off', !ui.soundEnabled);
    dom.soundBtn.setAttribute('aria-pressed', ui.soundEnabled ? 'true' : 'false');
    setText(dom.soundLabel, ui.soundEnabled ? t('soundOn') : t('soundOff'));
    audio.enabled = ui.soundEnabled;
  }

  function renderAll() {
    const snapshot = engine.snapshot(Date.now());
    renderTimer(snapshot);
    renderAlerts();
    renderToast();
    renderLog();
    renderSound();
    renderDurationControls();
  }

  /* ------------------------------------------------------------------------
     Timer actions
     ------------------------------------------------------------------------ */
  function startTicker() {
    if (ticker) return;
    lastSaveAt = Date.now();
    ticker = window.setInterval(function () {
      if (engine.status !== 'running') {
        stopTicker();
        return;
      }
      const now = Date.now();
      engine.tick(now);
      saveThrottled(now);
    }, TICK_MS);
  }

  function stopTicker() {
    if (!ticker) return;
    window.clearInterval(ticker);
    ticker = null;
  }

  function primaryAction() {
    audio.unlock();
    const now = Date.now();
    if (engine.status === 'running') {
      engine.pause(now);
      stopTicker();
      releaseWakeLock();
    } else if (engine.status === 'paused') {
      engine.resume(now);
      startTicker();
      requestWakeLock();
    } else {
      ui.log = [];
      ui.persistent = null;
      hideToast();
      engine.start(now);
      startTicker();
      requestWakeLock();
    }
    saveState();
    renderAll();
  }

  function resetTimer() {
    engine.reset(Date.now());
    ui.log = [];
    ui.persistent = null;
    hideToast();
    stopTicker();
    releaseWakeLock();
    saveState();
    renderAll();
  }

  function setDurationMinutes(minutes) {
    if (engine.isActive()) return;
    const value = clamp(Math.round(Number(minutes) || 60), 1, 240);
    if (!engine.setDuration(value * 60000, Date.now())) return;
    ui.log = [];
    ui.persistent = null;
    hideToast();
    saveState();
    renderAll();
  }

  function applyCustomDuration() {
    if (!dom.customMinutes) return;
    const value = Number(dom.customMinutes.value);
    if (!Number.isFinite(value) || value < 1 || value > 240) {
      dom.customMinutes.value = String(Math.max(1, Math.round(engine.durationMs / 60000)));
      return;
    }
    setDurationMinutes(value);
  }

  function toggleSound() {
    ui.soundEnabled = !ui.soundEnabled;
    audio.enabled = ui.soundEnabled;
    if (ui.soundEnabled) {
      audio.unlock();
      audio.play('checkpoint');
    }
    saveState();
    renderSound();
  }

  function setLanguage(code) {
    ui.lang = code === 'en' ? 'en' : 'ru';
    applyStaticTranslations();
    saveState();
    renderAll();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  function showToast(entry) {
    ui.toast = {
      kind: entry.kind,
      remainingMs: entry.remainingMs,
      threshold: entry.threshold,
      milestone: entry.milestone,
      at: entry.at,
      until: Date.now() + NOTICE_MS
    };
    window.clearTimeout(ui.toastTimer);
    ui.toastTimer = window.setTimeout(function () {
      ui.toast = null;
      ui.toastTimer = null;
      renderToast();
    }, NOTICE_MS);
    renderToast();
  }

  function hideToast() {
    ui.toast = null;
    window.clearTimeout(ui.toastTimer);
    ui.toastTimer = null;
    renderToast();
  }

  function handleEngineEvent(event) {
    ui.log.unshift({
      kind: event.kind,
      remainingMs: Math.max(0, Number(event.remainingMs) || 0),
      threshold: Math.max(0, Number(event.threshold) || 0),
      milestone: Math.max(0, Number(event.milestone) || 0),
      at: Number(event.at) || Date.now()
    });
    ui.log = ui.log.slice(0, 12);

    if (event.kind === 'final') {
      ui.persistent = { kind: 'final', remainingMs: 0 };
      hideToast();
      stopTicker();
      releaseWakeLock();
      audio.play('final');
    } else if (event.kind === 'red') {
      ui.persistent = { kind: 'red', remainingMs: event.remainingMs };
      hideToast();
      audio.play('red');
    } else {
      showToast(event);
      audio.play(event.kind);
    }

    saveState();
    renderAll();
  }

  function syncPersistentFromEngine() {
    const snapshot = engine.snapshot(Date.now());
    if (snapshot.status === 'finished') {
      ui.persistent = { kind: 'final', remainingMs: 0 };
    } else if (snapshot.status !== 'idle' && snapshot.redZone) {
      ui.persistent = { kind: 'red', remainingMs: snapshot.remainingMs };
    } else {
      ui.persistent = null;
    }
  }

  /* ------------------------------------------------------------------------
     Wake lock
     ------------------------------------------------------------------------ */
  function requestWakeLock() {
    if (!('wakeLock' in navigator) || wakeLock || engine.status !== 'running') return;
    navigator.wakeLock.request('screen').then(function (sentinel) {
      wakeLock = sentinel;
      sentinel.addEventListener('release', function () {
        wakeLock = null;
      });
    }).catch(function () {});
  }

  function releaseWakeLock() {
    if (!wakeLock) return;
    const sentinel = wakeLock;
    wakeLock = null;
    sentinel.release().catch(function () {});
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */
  function bindEvents() {
    if (dom.mainBtn) dom.mainBtn.addEventListener('click', primaryAction);
    if (dom.resetBtn) dom.resetBtn.addEventListener('click', resetTimer);
    if (dom.applyDuration) dom.applyDuration.addEventListener('click', applyCustomDuration);
    if (dom.customMinutes) {
      dom.customMinutes.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          applyCustomDuration();
        }
      });
    }
    if (dom.presetGrid) {
      dom.presetGrid.addEventListener('click', function (event) {
        const button = event.target.closest('.preset');
        if (!button) return;
        setDurationMinutes(Number(button.dataset.minutes));
      });
    }
    $$('.lang-btn').forEach(function (button) {
      button.addEventListener('click', function () {
        setLanguage(button.dataset.lang);
      });
    });
    if (dom.soundBtn) dom.soundBtn.addEventListener('click', toggleSound);
    if (dom.fullscreenBtn) dom.fullscreenBtn.addEventListener('click', toggleFullscreen);
    if (dom.settingsJump) {
      dom.settingsJump.addEventListener('click', function () {
        const panel = document.querySelector('.settings-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    if (dom.brandHome) {
      dom.brandHome.addEventListener('click', function (event) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    document.addEventListener('keydown', function (event) {
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' ||
          tag === 'a' || (target && target.isContentEditable)) return;
      if (event.code === 'Space') {
        event.preventDefault();
        primaryAction();
      } else if (event.key === 'r' || event.key === 'R' || event.key === 'к' || event.key === 'К') {
        event.preventDefault();
        resetTimer();
      } else if (event.key === 'f' || event.key === 'F' || event.key === 'а' || event.key === 'А') {
        event.preventDefault();
        toggleFullscreen();
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        saveState();
        return;
      }
      if (engine.status === 'running') {
        engine.tick(Date.now());
        requestWakeLock();
      }
      renderAll();
    });

    window.addEventListener('pagehide', saveState);
    window.addEventListener('beforeunload', saveState);
    document.addEventListener('pointerdown', function () { audio.unlock(); }, { once: true, passive: true });
    document.addEventListener('keydown', function () { audio.unlock(); }, { once: true });
  }

  function cacheDom() {
    dom.timerText = $('#timerText');
    dom.timerSub = $('#timerSub');
    dom.ringProgress = $('#ringProgress');
    dom.progressBar = $('#progressBar');
    dom.statusPill = $('#statusPill');
    dom.statusText = $('#statusText');
    dom.mainBtn = $('#mainBtn');
    dom.resetBtn = $('#resetBtn');
    dom.alertBanner = $('#alertBanner');
    dom.alertKicker = $('#alertKicker');
    dom.alertTitle = $('#alertTitle');
    dom.alertSub = $('#alertSub');
    dom.toast = $('#toast');
    dom.toastKicker = $('#toastKicker');
    dom.toastTitle = $('#toastTitle');
    dom.toastSub = $('#toastSub');
    dom.logList = $('#logList');
    dom.logEmpty = $('#logEmpty');
    dom.logCount = $('#logCount');
    dom.soundBtn = $('#soundBtn');
    dom.soundLabel = $('#soundLabel');
    dom.durationNote = $('#durationNote');
    dom.stageDuration = $('#stageDuration');
    dom.settingsJump = $('#settingsJump');
    dom.durationHint = $('#durationHint');
    dom.customMinutes = $('#customMinutes');
    dom.applyDuration = $('#applyDuration');
    dom.presetGrid = $('#presetGrid');
    dom.nextNote = $('#nextNote');
    dom.redWash = $('#redWash');
    dom.stage = $('#stage');
    dom.fullscreenBtn = $('#fullscreenBtn');
    dom.brandHome = $('#brandHome');
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function init() {
    cacheDom();
    if (dom.ringProgress) {
      dom.ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
      dom.ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    }

    const saved = loadState();
    if (saved) {
      ui.lang = saved.lang === 'en' ? 'en' : 'ru';
      ui.soundEnabled = saved.soundEnabled !== false;
      ui.log = sanitizeLog(saved.log);
    }

    engine = new window.TimerEngine({
      durationMs: 60 * 60 * 1000,
      onTick: renderTimer,
      onEvent: handleEngineEvent,
      onState: saveState
    });

    if (saved) {
      engine.restore(saved, Date.now());
    } else {
      engine.reset(Date.now());
    }

    audio.enabled = ui.soundEnabled;
    syncPersistentFromEngine();
    applyStaticTranslations();
    renderAll();
    bindEvents();

    if (engine.status === 'running') startTicker();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
