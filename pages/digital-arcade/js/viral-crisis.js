/* FAKE NEWS: DIGITAL ARCADE — VIRAL CRISIS
   Interface controller: registration, crisis console, 15 event workspaces,
   budget control, map, timeline, notifications and final report. */
(function () {
  "use strict";

  var state = null;
  var bootError = null;
  var modal = null;
  var pendingConfirm = null;
  var rulesCheckbox = false;
  var selectedClassifyCard = null;
  var selectedNetworkNode = null;
  var selectedCaseEvidence = null;
  var selectedReportTile = null;
  var mapFilter = "all";
  var mapSelectedNode = null;
  var timelineTab = "signals";
  var newsFilter = "all";
  var newsSort = "latest";
  var contingencyDraft = null;
  var saveTimer = null;
  var toastCounter = 0;

  var root = null;
  var modalRoot = null;
  var toastRoot = null;

  function t(key, vars) { return window.VCLang.t(key, vars); }
  function pick(value) { return window.VCLang.pick(value); }
  function money(value) { return window.VCLang.money(value); }
  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function num(value) {
    return window.VCLang.formatNumber(value);
  }
  function pct(value) {
    return Math.round(value) + "%";
  }
  function classIf(condition, className) {
    return condition ? " " + className : "";
  }

  function icon(name) {
    var paths = {
      center: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
      map: '<path d="M3 6.5 8 4l8 2.5L21 4v13.5L16 20l-8-2.5L3 20z"/><path d="M8 4v13.5M16 6.5V20"/>',
      timeline: '<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="7" cy="5" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="10" cy="19" r="1.6"/>',
      resources: '<path d="M4 19V9M9 19V5M14 19v-7M19 19v-4"/><path d="M3 21h18"/>',
      team: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.6-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14c2.8 0 5 1.8 5 4.6"/>',
      report: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v5h5M9 12h7M9 16h7"/>',
      news: '<path d="M5 5h13v15H5z"/><path d="M8 9h7M8 13h7M8 17h4"/><path d="M18 8h2v10a2 2 0 0 1-2 2H5"/>',
      pause: '<path d="M8 5v14M16 5v14"/>',
      bell: '<path d="M6 17h12l-1.5-2.4V10a4.5 4.5 0 0 0-9 0v4.6z"/><path d="M10 20h4"/>',
      reset: '<path d="M4 4v6h6"/><path d="M5.5 15a7 7 0 1 0 1.2-8.5L4 10"/>',
      close: '<path d="M6 6l12 12M18 6 6 18"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      check: '<path d="M4 12.5 9 18 20 6"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      warning: '<path d="M12 3 2.5 20h19z"/><path d="M12 9v5M12 17h.01"/>',
      lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
      play: '<path d="M7 4l13 8-13 8z"/>',
      chip: '<path d="M7 7h10v10H7z"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
      chevron: '<path d="M9 6l6 6-6 6"/>'
    };
    return '<svg class="vc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.chip) + '</svg>';
  }

  function safeSave() {
    if (!state) return;
    window.VCStorage.save(state);
  }

  function scheduleSave() {
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      safeSave();
    }, 350);
  }

  function ensureParticipantSlots() {
    var count = Math.max(1, Math.min(10, Number(state.profile.participantsCount) || 1));
    state.profile.participantsCount = count;
    if (!Array.isArray(state.profile.participants)) state.profile.participants = [];
    while (state.profile.participants.length < count) state.profile.participants.push("");
    if (state.profile.participants.length > count) state.profile.participants = state.profile.participants.slice(0, count);
  }

  function registrationErrors() {
    ensureParticipantSlots();
    var errors = { team: false, count: false, names: [], duplicate: false };
    if (!state.profile.name || state.profile.name.trim().length < 2) errors.team = true;
    if (state.profile.participantsCount < 1 || state.profile.participantsCount > 10) errors.count = true;
    var seen = {};
    state.profile.participants.forEach(function (name, index) {
      var clean = (name || "").trim().toLowerCase();
      if (clean.length < 2) errors.names[index] = true;
      if (clean && seen[clean]) errors.duplicate = true;
      if (clean) seen[clean] = true;
    });
    return errors;
  }

  function registrationValid() {
    var errors = registrationErrors();
    return !errors.team && !errors.count && !errors.duplicate && errors.names.every(function (value) { return !value; });
  }

  function getScreen() {
    if (state.phase === "complete") {
      return state.ui && state.ui.screen === "center" ? "center" : "report";
    }
    if (state.ui && state.ui.screen === "report") return "report";
    if (state.ui && state.ui.screen === "event" && state.phase === "playing") return "event";
    return "center";
  }

  function setScreen(screen) {
    if (!state.ui) state.ui = { screen: "center" };
    state.ui.screen = screen;
    safeSave();
  }

  function resetTransientUi() {
    selectedClassifyCard = null;
    selectedNetworkNode = null;
    selectedCaseEvidence = null;
    selectedReportTile = null;
    mapFilter = "all";
    mapSelectedNode = null;
    timelineTab = "signals";
    newsFilter = "all";
    newsSort = "latest";
    contingencyDraft = null;
    rulesCheckbox = false;
  }

  function getCurrentEvent() {
    return window.VCEngine.getCurrentEvent(state);
  }

  function getCurrentRecord() {
    var event = getCurrentEvent();
    return event ? window.VCEngine.ensureEventState(state, event.id) : null;
  }

  function addNotification(type, titleKey, bodyKey, vars, dedupeKey, eventId) {
    if (!state) return null;
    if (dedupeKey && state.notifications.some(function (note) { return note.dedupeKey === dedupeKey; })) return null;
    var note = {
      id: "n_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      type: type,
      titleKey: titleKey,
      bodyKey: bodyKey,
      vars: vars || {},
      dedupeKey: dedupeKey || null,
      eventId: eventId || null,
      at: new Date().toISOString(),
      seen: false
    };
    state.notifications.push(note);
    if (state.notifications.length > 80) state.notifications = state.notifications.slice(-80);
    return note;
  }

  function unreadNotifications() {
    return state && Array.isArray(state.notifications) ? state.notifications.filter(function (note) { return !note.seen; }).length : 0;
  }

  function markNotificationsSeen() {
    if (!state) return;
    state.notifications.forEach(function (note) { note.seen = true; });
    safeSave();
  }

  function toast(type, title, body, timeout) {
    if (!toastRoot) return;
    toastCounter += 1;
    var node = document.createElement("div");
    node.className = "vc-toast vc-toast--" + (type || "system");
    node.setAttribute("role", "status");
    node.innerHTML =
      '<span class="vc-toast__mark">' + icon(type === "trust" || type === "resource" || type === "breaking" ? "warning" : type === "control" ? "check" : "chip") + '</span>' +
      '<span class="vc-toast__body"><strong>' + esc(title) + '</strong>' + (body ? '<span>' + esc(body) + '</span>' : '') + '</span>' +
      '<button type="button" class="vc-toast__close" aria-label="' + esc(t("a11y.close")) + '">' + icon("close") + '</button>';
    node.querySelector(".vc-toast__close").addEventListener("click", function () { node.remove(); });
    toastRoot.appendChild(node);
    window.setTimeout(function () {
      node.classList.add("is-out");
      window.setTimeout(function () { node.remove(); }, 320);
    }, timeout || 5600);
  }

  function notifyToasts(notes) {
    (notes || []).forEach(function (note) {
      var text = window.VCEngine.getNotificationText(note);
      toast(note.type, text.title, text.body);
    });
  }

  function statusBadge(extraClass) {
    var status = window.VCEngine.getCrisisStatus(state.metrics);
    return '<span class="vc-status vc-status--' + status.tone + (extraClass ? " " + extraClass : "") + '"><span class="vc-status__dot"></span>' + esc(t(status.labelKey)) + '</span>';
  }

  function metricTone(key, value) {
    if (key === "virality") {
      if (value >= 75) return "critical";
      if (value >= 55) return "warn";
      if (value <= 35) return "good";
      return "neutral";
    }
    if (value <= 30) return "critical";
    if (value <= 50) return "warn";
    if (value >= 70) return "good";
    return "neutral";
  }

  function gauge(key, value, label, hint) {
    var radius = 42;
    var circumference = 2 * Math.PI * radius;
    var offset = circumference * (1 - Math.max(0, Math.min(100, value)) / 100);
    var tone = metricTone(key, value);
    return (
      '<article class="metric-card metric-card--' + tone + '">' +
        '<div class="metric-card__gauge">' +
          '<svg viewBox="0 0 100 100" aria-hidden="true">' +
            '<circle class="metric-card__track" cx="50" cy="50" r="' + radius + '"></circle>' +
            '<circle class="metric-card__value" cx="50" cy="50" r="' + radius + '" style="stroke-dasharray:' + circumference.toFixed(1) + ';stroke-dashoffset:' + offset.toFixed(1) + '"></circle>' +
          '</svg>' +
          '<span class="metric-card__number">' + Math.round(value) + '</span>' +
        '</div>' +
        '<div class="metric-card__text">' +
          '<span class="metric-card__label">' + esc(label) + '</span>' +
          '<span class="metric-card__hint">' + esc(hint) + '</span>' +
        '</div>' +
      '</article>'
    );
  }

  function levelStatus(level) {
    var completed = window.VCEngine.levelCompleted(state, level.id);
    if (completed) return "complete";
    if (level.id === state.currentLevel) return "active";
    if (level.id < state.currentLevel) return "available";
    return "locked";
  }

  function render() {
    if (!root) return;
    if (!state) state = window.VCStorage.createInitialState();
    if (state.phase === "registration") {
      renderGateRegistration();
    } else if (state.phase === "profile" || state.phase === "rules") {
      renderGateProfile();
      if (state.phase === "rules" && (!modal || modal.type !== "rules")) {
        modal = { type: "rules", data: null };
      }
    } else {
      renderApp();
    }
    renderModal();
    window.VCLang.applyDom(document);
  }

  function renderGateRegistration() {
    ensureParticipantSlots();
    var errors = registrationErrors();
    var valid = registrationValid();
    var teamName = (state.profile.name || "").trim();
    var showTeamError = errors.team && teamName.length > 0;
    var participantsHtml = state.profile.participants.map(function (name, index) {
      var cleanName = (name || "").trim();
      var error = errors.names[index] && cleanName.length > 0;
      return (
        '<label class="vc-field' + classIf(error, "is-error") + '">' +
          '<span class="vc-field__label">' + esc(t("registration.participant")) + ' ' + (index + 1) + ' — ' + esc(t("registration.fullName")) + '</span>' +
          '<input type="text" autocomplete="off" data-input="participant" data-index="' + index + '" value="' + esc(name || "") + '" placeholder="' + esc(t("registration.fullNamePlaceholder")) + '" maxlength="80" />' +
          (error ? '<span class="vc-field__error">' + esc(t("registration.shortName")) + '</span>' : '') +
        '</label>'
      );
    }).join("");

    root.innerHTML =
      '<div class="vc-gate">' +
        '<header class="vc-gate__top">' +
          '<div class="vc-brand vc-brand--gate">' +
            '<span class="vc-brand__mark">VC</span>' +
            '<span class="vc-brand__text"><span class="vc-brand__arcade">' + esc(t("brand.arcade")) + '</span><span class="vc-brand__name">' + esc(t("brand.game")) + '</span></span>' +
          '</div>' +
          '<div class="vc-lang" role="group" aria-label="' + esc(t("a11y.language")) + '">' +
            '<button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "en", "is-active") + '" data-lang="en" aria-pressed="' + (window.VCLang.getLang() === "en") + '">EN</button>' +
            '<button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "ru", "is-active") + '" data-lang="ru" aria-pressed="' + (window.VCLang.getLang() === "ru") + '">RU</button>' +
          '</div>' +
        '</header>' +
        '<div class="vc-gate__grid">' +
          '<section class="vc-gate__hero">' +
            '<span class="sim-label">' + esc(t("brand.simulationLong")) + '</span>' +
            '<p class="vc-gate__kicker">' + esc(t("registration.kicker")) + '</p>' +
            '<h1>' + esc(t("registration.title")) + '</h1>' +
            '<p class="vc-gate__slogan">' + esc(t("brand.slogan")) + '</p>' +
            '<p class="vc-gate__lead">' + esc(t("registration.subtitle")) + '</p>' +
            '<div class="vc-gate__about">' +
              '<span class="vc-gate__about-title">' + esc(t("registration.aboutTitle")) + '</span>' +
              '<ul>' +
                '<li>' + esc(t("registration.about1")) + '</li>' +
                '<li>' + esc(t("registration.about2")) + '</li>' +
                '<li>' + esc(t("registration.about3")) + '</li>' +
              '</ul>' +
            '</div>' +
            '<div class="vc-gate__metrics">' +
              metricPill("dashboard.virality", 55, "virality") +
              metricPill("dashboard.trust", 55, "trust") +
              metricPill("dashboard.accuracy", 35, "accuracy") +
              metricPill("dashboard.capacity", 100, "capacity") +
            '</div>' +
          '</section>' +
          '<section class="vc-registration">' +
            '<header class="vc-registration__head">' +
              '<span class="vc-panel-kicker">' + esc(t("registration.teamName")) + '</span>' +
              '<h2>' + esc(t("registration.title")) + '</h2>' +
            '</header>' +
            '<label class="vc-field' + classIf(showTeamError, "is-error") + '">' +
              '<span class="vc-field__label">' + esc(t("registration.teamName")) + '</span>' +
              '<input type="text" autocomplete="organization" data-input="team-name" value="' + esc(state.profile.name || "") + '" placeholder="' + esc(t("registration.teamNamePlaceholder")) + '" maxlength="80" />' +
              (showTeamError ? '<span class="vc-field__error">' + esc(t("registration.teamRequired")) + '</span>' : '<span class="vc-field__hint">' + esc(t("registration.teamRequired")) + '</span>') +
            '</label>' +
            '<div class="vc-field">' +
              '<span class="vc-field__label">' + esc(t("registration.participants")) + '</span>' +
              '<div class="vc-stepper">' +
                '<button type="button" data-action="participant-step" data-dir="-1" aria-label="-1">−</button>' +
                '<input type="number" min="1" max="10" step="1" data-input="participant-count" value="' + state.profile.participantsCount + '" aria-label="' + esc(t("registration.participants")) + '" />' +
                '<button type="button" data-action="participant-step" data-dir="1" aria-label="+1">+</button>' +
              '</div>' +
              '<span class="vc-field__hint">' + esc(t("registration.participantCount")) + ': 1–10 · ' + esc(t("registration.minOne")) + '</span>' +
            '</div>' +
            '<div class="vc-registration__roster" id="vc-participant-fields">' + participantsHtml + '</div>' +
            '<p class="vc-field__hint">' + esc(t("registration.namesHint")) + '</p>' +
            (errors.duplicate ? '<p class="vc-form-error">' + esc(t("registration.duplicateNames")) + '</p>' : "") +
            '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="register-continue"' + (valid ? "" : " disabled") + '>' + icon("arrow") + '<span>' + esc(t("registration.continue")) + '</span></button>' +
            '<p class="vc-micro">' + esc(t("registration.security")) + '</p>' +
            '<p class="vc-micro">' + esc(t("common.autoSaved")) + '</p>' +
          '</section>' +
        '</div>' +
        '<footer class="vc-gate__foot">' +
          '<span>' + esc(t("footer.game")) + '</span>' +
          '<span>' + esc(t("footer.noBackend")) + '</span>' +
        '</footer>' +
      '</div>';
  }

  function metricPill(labelKey, value, key) {
    return (
      '<span class="vc-metric-pill vc-metric-pill--' + metricTone(key, value) + '">' +
        '<span>' + esc(t(labelKey)) + '</span><strong>' + value + '</strong>' +
      '</span>'
    );
  }

  function renderGateProfile() {
    ensureParticipantSlots();
    var participants = state.profile.participants;
    var roster = participants.map(function (name, index) {
      return '<li><span class="roster-index">' + String(index + 1).padStart(2, "0") + '</span><strong>' + esc(name) + '</strong></li>';
    }).join("");
    var started = state.phase === "playing" || state.phase === "complete";
    root.innerHTML =
      '<div class="vc-gate vc-gate--profile">' +
        '<header class="vc-gate__top">' +
          '<div class="vc-brand vc-brand--gate">' +
            '<span class="vc-brand__mark">VC</span>' +
            '<span class="vc-brand__text"><span class="vc-brand__arcade">' + esc(t("brand.arcade")) + '</span><span class="vc-brand__name">' + esc(t("brand.game")) + '</span></span>' +
          '</div>' +
          '<div class="vc-lang" role="group" aria-label="' + esc(t("a11y.language")) + '">' +
            '<button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "en", "is-active") + '" data-lang="en" aria-pressed="' + (window.VCLang.getLang() === "en") + '">EN</button>' +
            '<button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "ru", "is-active") + '" data-lang="ru" aria-pressed="' + (window.VCLang.getLang() === "ru") + '">RU</button>' +
          '</div>' +
        '</header>' +
        '<div class="vc-profile">' +
          '<div class="vc-profile__head">' +
            '<span class="sim-label">' + esc(t("brand.simulationLong")) + '</span>' +
            '<p class="vc-gate__kicker">' + esc(t("profile.kicker")) + '</p>' +
            '<h1>' + esc(t("profile.title")) + '</h1>' +
            '<p class="vc-gate__lead">' + esc(t("profile.subtitle")) + '</p>' +
          '</div>' +
          '<div class="vc-profile__card">' +
            '<div class="vc-profile__identity">' +
              '<span class="vc-profile__label">' + esc(t("profile.team")) + '</span>' +
              '<strong class="vc-profile__name">' + esc(state.profile.name) + '</strong>' +
              '<status class="vc-profile__status">' + esc(started ? t("profile.statusPlaying") : t("profile.statusReady")) + '</status>' +
            '</div>' +
            '<div class="vc-profile__meta">' +
              '<div><span class="vc-profile__label">' + esc(t("profile.count")) + '</span><strong>' + state.profile.participants.length + '</strong></div>' +
              '<div><span class="vc-profile__label">' + esc(t("profile.registered")) + '</span><strong>' + esc(window.VCLang.formatDate(state.profile.registeredAt)) + '</strong></div>' +
              '<div><span class="vc-profile__label">' + esc(t("profile.status")) + '</span><strong>' + esc(started ? t("profile.statusPlaying") : t("profile.statusReady")) + '</strong></div>' +
            '</div>' +
            '<div class="vc-profile__roster">' +
              '<span class="vc-profile__label">' + esc(t("profile.roster")) + '</span>' +
              '<ol>' + roster + '</ol>' +
            '</div>' +
            '<div class="vc-profile__actions">' +
              '<button type="button" class="vc-btn vc-btn--primary" data-action="confirm-team">' + icon("arrow") + '<span>' + esc(t("profile.confirm")) + '</span></button>' +
              '<button type="button" class="vc-btn vc-btn--ghost" data-action="edit-team">' + esc(t("profile.edit")) + '</button>' +
              '<button type="button" class="vc-btn vc-btn--danger-ghost" data-action="reset-game">' + icon("reset") + '<span>' + esc(t("profile.reset")) + '</span></button>' +
            '</div>' +
            '<p class="vc-micro">' + esc(t("profile.rulesNote")) + '</p>' +
            '<p class="vc-micro">' + esc(t("profile.savedNote")) + '</p>' +
          '</div>' +
        '</div>' +
        '<footer class="vc-gate__foot">' +
          '<span>' + esc(t("footer.game")) + '</span>' +
          '<span>' + esc(t("footer.noBackend")) + '</span>' +
        '</footer>' +
      '</div>';
  }

  function renderApp() {
    var screen = getScreen();
    var screenHtml = "";
    if (screen === "event") screenHtml = renderEventScreen();
    else if (screen === "report") screenHtml = renderReportScreen();
    else screenHtml = renderCenter();

    root.innerHTML =
      '<div class="vc-app' + (state.paused ? " is-paused" : "") + '">' +
        renderTopbar() +
        '<div class="vc-shell">' +
          renderRail() +
          '<main class="vc-main" id="vc-main">' +
            screenHtml +
          '</main>' +
        '</div>' +
        '<footer class="vc-foot">' +
          '<span>' + esc(t("footer.local")) + '</span>' +
          '<span>' + esc(t("footer.noBackend")) + '</span>' +
          '<span>' + esc(t("footer.game")) + '</span>' +
        '</footer>' +
      '</div>';

    if (state.phase === "playing" && screen !== "report" && !state.levelIntroSeen[state.currentLevel] && !window.VCEngine.levelCompleted(state, state.currentLevel)) {
      renderLevelIntro();
    }
    if (state.phase === "playing" && screen !== "report" && state.currentEventIndex === 2 && window.VCEngine.levelCompleted(state, state.currentLevel) && !state.levelCompleteSeen[state.currentLevel]) {
      renderLevelComplete();
    }
  }

  function renderTopbar() {
    var cpi = window.VCEngine.getCpi(state);
    var unread = unreadNotifications();
    return (
      '<header class="vc-top">' +
        '<button type="button" class="vc-icon-btn vc-menu-btn" data-action="toggle-rail" aria-label="' + esc(t("a11y.menu")) + '">' + icon("center") + '</button>' +
        '<button type="button" class="vc-brand vc-brand--top" data-action="go-center">' +
          '<span class="vc-brand__mark">VC</span>' +
          '<span class="vc-brand__text"><span class="vc-brand__arcade">' + esc(t("brand.arcade")) + '</span><span class="vc-brand__name">' + esc(t("brand.game")) + ' <em>' + esc(t("brand.center")) + '</em></span></span>' +
        '</button>' +
        '<div class="vc-top__center">' +
          statusBadge() +
          '<span class="vc-top__sim">' + esc(t("brand.simulation")) + '</span>' +
        '</div>' +
        '<div class="vc-hud">' +
          '<div class="vc-hud__item">' +
            '<span class="vc-hud__key">' + esc(t("hud.cpi")) + '</span>' +
            '<strong>' + cpi.total + '<span class="vc-hud__max">/1000</span></strong>' +
          '</div>' +
          '<div class="vc-hud__item vc-hud__item--team">' +
            '<span class="vc-hud__key">' + esc(t("hud.team")) + '</span>' +
            '<strong>' + esc(state.profile.name) + '</strong>' +
          '</div>' +
        '</div>' +
        '<div class="vc-top__right">' +
          '<div class="vc-lang" role="group" aria-label="' + esc(t("a11y.language")) + '">' +
            '<button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "en", "is-active") + '" data-lang="en" aria-pressed="' + (window.VCLang.getLang() === "en") + '">EN</button>' +
            '<button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "ru", "is-active") + '" data-lang="ru" aria-pressed="' + (window.VCLang.getLang() === "ru") + '">RU</button>' +
          '</div>' +
          '<button type="button" class="vc-icon-btn vc-bell" data-action="open-news" aria-label="' + esc(t("a11y.news")) + '" title="' + esc(t("nav.news")) + '">' + icon("news") + '</button>' +
          '<button type="button" class="vc-icon-btn vc-bell" data-action="open-notifications" aria-label="' + esc(t("a11y.notifications")) + '">' + icon("bell") + (unread ? '<span class="vc-bell__badge">' + unread + '</span>' : "") + '</button>' +
          '<button type="button" class="vc-icon-btn vc-icon-btn--labelled" data-action="open-team">' + icon("team") + '<span>' + esc(t("dashboard.team")) + '</span></button>' +
          (state.phase === "playing"
            ? (state.paused
              ? '<button type="button" class="vc-icon-btn vc-icon-btn--labelled is-resume" data-action="resume-game">' + icon("play") + '<span>' + esc(t("nav.resume")) + '</span></button>'
              : '<button type="button" class="vc-icon-btn vc-icon-btn--labelled" data-action="pause-game">' + icon("pause") + '<span>' + esc(t("dashboard.pause")) + '</span></button>')
            : "") +
        '</div>' +
      '</header>'
    );
  }

  function renderRail() {
    var levels = window.VCData.levels.map(function (level) {
      var status = levelStatus(level);
      var completedCount = window.VCEngine.eventCountForLevel(state, level.id);
      return (
        '<div class="vc-stage vc-stage--' + status + '" data-level="' + level.id + '">' +
          '<span class="vc-stage__code">L' + level.id + '</span>' +
          '<span class="vc-stage__body">' +
            '<strong>' + esc(pick(level.title)) + '</strong>' +
            '<span class="vc-stage__dots">' +
              level.events.map(function (event) {
                var rec = state.events[event.id];
                var done = rec && rec.status === "complete";
                var active = level.id === state.currentLevel && event.id === (getCurrentEvent() && getCurrentEvent().id);
                return '<i class="' + (done ? "is-done" : active ? "is-active" : "") + '"></i>';
              }).join("") +
            '</span>' +
          '</span>' +
          '<span class="vc-stage__count">' + completedCount + '/3</span>' +
        '</div>'
      );
    }).join("");

    return (
      '<aside class="vc-rail" id="vc-rail">' +
        '<div class="vc-rail__section">' +
          '<span class="vc-rail__label">' + esc(t("dashboard.levelProgress")) + '</span>' +
          levels +
        '</div>' +
        '<nav class="vc-rail__nav" aria-label="' + esc(t("nav.menu")) + '">' +
          navButton("center", "center", "nav.center") +
          navButton("map", "map", "nav.map", "open-map") +
          navButton("timeline", "timeline", "nav.timeline", "open-timeline") +
          navButton("news", "news", "nav.news", "open-news") +
          navButton("resources", "resources", "nav.resources", "open-resources") +
          navButton("team", "team", "nav.team", "open-team") +
          navButton("report", "report", "nav.report", "open-report") +
        '</nav>' +
        '<div class="vc-rail__foot">' +
          '<span class="vc-dot"></span>' +
          '<span>' + esc(t("footer.local")) + '</span>' +
        '</div>' +
      '</aside>'
    );
  }

  function navButton(screen, iconName, labelKey, action) {
    var active = getScreen() === screen;
    return '<button type="button" class="vc-navbtn' + classIf(active, "is-active") + '" data-action="' + (action || "go-center") + '">' + icon(iconName) + '<span>' + esc(t(labelKey)) + '</span></button>';
  }

  function renderCenter() {
    var event = getCurrentEvent();
    var record = event ? window.VCEngine.ensureEventState(state, event.id) : null;
    var status = window.VCEngine.getCrisisStatus(state.metrics);
    var cpi = window.VCEngine.getCpi(state);
    var remaining = window.VCEngine.getBudgetRemaining(state);
    var spentPct = state.budget.total ? Math.round((state.budget.spent / state.budget.total) * 100) : 0;
    var decisions = state.decisions.slice(-5).reverse();
    var notes = state.notifications.slice(-4).reverse();
    var level = window.VCData.getLevel(state.currentLevel);
    var completedLevel = level ? window.VCEngine.levelCompleted(state, level.id) : false;

    var activeIncident = "";
    if (event && !window.VCEngine.allLevelsCompleted(state)) {
      var isDone = record && record.status === "complete";
      activeIncident =
        '<article class="vc-incident">' +
          '<div class="vc-incident__head">' +
            '<span class="vc-panel-kicker">' + esc(t("dashboard.activeIncident")) + ' · ' + esc(t("dashboard.eventOf", { n: state.currentEventIndex + 1 })) + '</span>' +
            '<span class="vc-incident__level">L' + state.currentLevel + '</span>' +
          '</div>' +
          '<h2>' + esc(pick(event.title)) + '</h2>' +
          '<p>' + esc(pick(event.brief)) + '</p>' +
          '<div class="vc-incident__meta">' +
            '<span>' + esc(pick(event.kicker)) + '</span>' +
            '<span>' + esc(t("event.objective")) + ': ' + esc(pick(event.objective)) + '</span>' +
          '</div>' +
          '<div class="vc-incident__actions">' +
            '<button type="button" class="vc-btn vc-btn--primary" data-action="enter-event">' + icon("arrow") + '<span>' + esc(isDone ? t("dashboard.reviewEvent") : t("dashboard.enterWorkspace")) + '</span></button>' +
            '<button type="button" class="vc-btn vc-btn--ghost" data-action="open-map">' + icon("map") + '<span>' + esc(t("dashboard.crisisMap")) + '</span></button>' +
          '</div>' +
        '</article>';
    } else {
      activeIncident =
        '<article class="vc-incident vc-incident--complete">' +
          '<span class="vc-panel-kicker">' + esc(t("dashboard.allComplete")) + '</span>' +
          '<h2>' + esc(t("report.title")) + '</h2>' +
          '<p>' + esc(t("report.subtitle")) + '</p>' +
          '<button type="button" class="vc-btn vc-btn--primary" data-action="open-report">' + icon("report") + '<span>' + esc(t("dashboard.openReport")) + '</span></button>' +
        '</article>';
    }

    var decisionsHtml = decisions.length ? decisions.map(function (decision) {
      var ev = window.VCData.getEvent(decision.eventId);
      var meta = window.VCData.getEventMeta(decision.eventId);
      return (
        '<li class="vc-feed__item">' +
          '<span class="vc-feed__time">' + esc(window.VCLang.formatDate(decision.at)) + '</span>' +
          '<div><strong>' + (meta ? "L" + meta.level.id + " · " : "") + esc(ev ? pick(ev.title) : decision.eventId) + '</strong>' +
          '<span>' + esc(window.VCEngine.describeDecision(state, decision.eventId)) + '</span></div>' +
          '<span class="vc-feed__points">' + (decision.totalPoints || 0) + ' ' + esc(t("common.points")) + '</span>' +
        '</li>'
      );
    }).join("") : '<li class="vc-feed__empty">' + esc(t("dashboard.noDecisions")) + '</li>';

    var notesHtml = notes.length ? notes.map(function (note) {
      var text = window.VCEngine.getNotificationText(note);
      return (
        '<li class="vc-signal vc-signal--' + esc(note.type) + '">' +
          '<span class="vc-signal__mark">' + icon(note.type === "control" ? "check" : note.type === "trust" || note.type === "resource" || note.type === "breaking" ? "warning" : "chip") + '</span>' +
          '<div><strong>' + esc(text.title) + '</strong><span>' + esc(text.body) + '</span></div>' +
          '<time>' + esc(window.VCLang.formatDate(note.at)) + '</time>' +
        '</li>'
      );
    }).join("") : '<li class="vc-feed__empty">' + esc(t("dashboard.noSignals")) + '</li>';

    return (
      '<section class="vc-center">' +
        '<header class="vc-center__head">' +
          '<div>' +
            '<span class="sim-label">' + esc(t("brand.simulationLong")) + '</span>' +
            '<p class="vc-center__kicker">' + esc(t("dashboard.kicker")) + '</p>' +
            '<h1>' + esc(t("dashboard.title")) + '</h1>' +
            '<p class="vc-center__sub">' + esc(t("dashboard.subtitle")) + '</p>' +
          '</div>' +
          '<div class="vc-center__status">' +
            '<span class="vc-center__live"><i></i>' + esc(t("dashboard.live")) + '</span>' +
            statusBadge("vc-status--large") +
            '<p>' + esc(t(status.descKey)) + '</p>' +
          '</div>' +
        '</header>' +

        '<div class="vc-metrics">' +
          gauge("virality", state.metrics.virality, t("dashboard.virality"), t("dashboard.viralityHint")) +
          gauge("trust", state.metrics.trust, t("dashboard.trust"), t("dashboard.trustHint")) +
          gauge("accuracy", state.metrics.accuracy, t("dashboard.accuracy"), t("dashboard.accuracyHint")) +
          gauge("capacity", state.metrics.capacity, t("dashboard.capacity"), t("dashboard.capacityHint")) +
        '</div>' +

        '<div class="vc-center__grid">' +
          '<div class="vc-center__primary">' +
            activeIncident +
            '<article class="vc-panel vc-panel--budget">' +
              '<div class="vc-panel__head">' +
                '<div><span class="vc-panel-kicker">' + esc(t("dashboard.budget")) + '</span><h3>' + money(remaining) + ' <small>' + esc(t("dashboard.budgetLeft")) + '</small></h3></div>' +
                '<button type="button" class="vc-btn vc-btn--small vc-btn--ghost" data-action="open-resources">' + esc(t("dashboard.budgetAllocate")) + '</button>' +
              '</div>' +
              '<div class="vc-budgetbar"><span style="width:' + Math.min(100, spentPct) + '%"></span></div>' +
              '<div class="vc-budgetmeta">' +
                '<span>' + esc(t("dashboard.budgetUsed")) + ': <strong>' + money(state.budget.spent) + '</strong></span>' +
                '<span>' + esc(t("common.total")) + ': <strong>' + money(state.budget.total) + '</strong></span>' +
                '<span>' + esc(t("common.percent")) + ': <strong>' + spentPct + '%</strong></span>' +
              '</div>' +
              '<p class="vc-micro">' + esc(t("dashboard.metricsNote")) + '</p>' +
            '</article>' +
            '<article class="vc-panel">' +
              '<div class="vc-panel__head"><div><span class="vc-panel-kicker">' + esc(t("dashboard.recentDecisions")) + '</span><h3>' + esc(level ? pick(level.title) : t("dashboard.allComplete")) + '</h3></div><span class="vc-cpi-chip">' + cpi.total + ' / 1000</span></div>' +
              '<ul class="vc-feed">' + decisionsHtml + '</ul>' +
            '</article>' +
          '</div>' +
          '<aside class="vc-center__side">' +
            '<article class="vc-panel vc-panel--signals">' +
              '<div class="vc-panel__head"><div><span class="vc-panel-kicker">' + esc(t("dashboard.signals")) + '</span><h3>' + esc(t("notification.title")) + '</h3></div><button type="button" class="vc-mini-link" data-action="open-notifications">' + esc(t("common.view")) + '</button></div>' +
              '<ul class="vc-signals">' + notesHtml + '</ul>' +
            '</article>' +
            '<article class="vc-panel vc-panel--stage">' +
              '<div class="vc-panel__head"><div><span class="vc-panel-kicker">' + esc(t("dashboard.levelProgress")) + '</span><h3>' + esc(level ? pick(level.title) : "—") + '</h3></div><span class="vc-stagecode">L' + state.currentLevel + '</span></div>' +
              '<div class="vc-stageprogress">' +
                (level ? level.events.map(function (ev) {
                  var rec = state.events[ev.id];
                  var done = rec && rec.status === "complete";
                  return '<div class="vc-stageprogress__row' + (done ? " is-done" : "") + '"><span>' + esc(pick(ev.title)) + '</span><i>' + (done ? icon("check") : icon("chevron")) + '</i></div>';
                }).join("") : "") +
              '</div>' +
              (completedLevel ? '<button type="button" class="vc-btn vc-btn--small vc-btn--primary" data-action="open-report">' + esc(t("dashboard.openReport")) + '</button>' : "") +
            '</article>' +
            '<div class="vc-quicknav">' +
              '<button type="button" class="vc-quicknav__btn" data-action="open-map">' + icon("map") + '<span>' + esc(t("nav.map")) + '</span></button>' +
              '<button type="button" class="vc-quicknav__btn" data-action="open-timeline">' + icon("timeline") + '<span>' + esc(t("nav.timeline")) + '</span></button>' +
              '<button type="button" class="vc-quicknav__btn" data-action="open-news">' + icon("news") + '<span>' + esc(t("nav.news")) + '</span></button>' +
              '<button type="button" class="vc-quicknav__btn" data-action="open-team">' + icon("team") + '<span>' + esc(t("nav.team")) + '</span></button>' +
              (state.phase === "playing"
                ? '<button type="button" class="vc-quicknav__btn" data-action="pause-game">' + icon("pause") + '<span>' + esc(t("nav.pause")) + '</span></button>'
                : '<button type="button" class="vc-quicknav__btn" data-action="open-report">' + icon("report") + '<span>' + esc(t("nav.report")) + '</span></button>') +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</section>'
    );
  }

  function renderReportScreen() {
    return (
      '<section class="vc-report-screen">' +
        '<div class="vc-report__bar no-print">' +
          '<button type="button" class="vc-btn vc-btn--ghost vc-btn--small" data-action="go-center">' + icon("center") + '<span>' + esc(t("nav.center")) + '</span></button>' +
          '<div class="vc-report__actions">' +
            '<button type="button" class="vc-btn vc-btn--small vc-btn--ghost" data-action="download-csv">' + icon("report") + '<span>' + esc(t("report.exportCsv")) + '</span></button>' +
            '<button type="button" class="vc-btn vc-btn--small vc-btn--ghost" data-action="download-json">' + icon("chip") + '<span>' + esc(t("report.exportJson")) + '</span></button>' +
            '<button type="button" class="vc-btn vc-btn--small vc-btn--ghost" data-action="print-report">' + icon("report") + '<span>' + esc(t("report.print")) + '</span></button>' +
            '<button type="button" class="vc-btn vc-btn--small vc-btn--primary" data-action="print-report">' + icon("report") + '<span>' + esc(t("report.exportPdf")) + '</span></button>' +
          '</div>' +
        '</div>' +
        '<p class="vc-report__note no-print">' + esc(t("report.pdfNote")) + '</p>' +
        window.VCReport.buildReportHtml(state) +
      '</section>'
    );
  }

  function renderEventScreen() {
    var event = getCurrentEvent();
    if (!event) return renderCenter();
    var record = window.VCEngine.ensureEventState(state, event.id);
    if (record.status === "complete") return renderEventFeedback(event, record);

    var level = window.VCData.getLevel(state.currentLevel);
    var workspace = renderWorkspace(event, record);
    var cap = event.cap ? window.VCEngine.getEventCap(state, event) : null;
    var remaining = window.VCEngine.getBudgetRemaining(state);
    return (
      '<section class="vc-event">' +
        '<div class="vc-event__crumb">' +
          '<button type="button" class="vc-mini-link" data-action="go-center">' + icon("center") + esc(t("nav.center")) + '</button>' +
          '<span>/</span><span>L' + state.currentLevel + ' · ' + esc(t("common.event")) + ' ' + (state.currentEventIndex + 1) + ' / 3</span>' +
        '</div>' +
        '<header class="vc-event__head">' +
          '<div>' +
            '<span class="sim-label">' + esc(t("brand.simulationLong")) + '</span>' +
            '<p class="vc-center__kicker">' + esc(t("event.kicker")) + ' ' + esc(event.code) + '</p>' +
            '<h1>' + esc(pick(event.title)) + '</h1>' +
            '<p class="vc-center__sub">' + esc(pick(event.kicker)) + '</p>' +
          '</div>' +
          '<div class="vc-event__headmeta">' +
            '<span class="vc-levelbadge">L' + state.currentLevel + ' · ' + esc(pick(level.title)) + '</span>' +
            (cap !== null ? '<span class="vc-budgetbadge">' + money(cap) + ' <small>' + esc(t("event.budgetCap")) + '</small></span>' : "") +
            '<span class="vc-budgetbadge vc-budgetbadge--soft">' + money(remaining) + ' <small>' + esc(t("event.budgetRemaining")) + '</small></span>' +
          '</div>' +
        '</header>' +
        '<div class="vc-event__grid">' +
          '<aside class="vc-brief">' +
            '<div class="vc-brief__block">' +
              '<span class="vc-panel-kicker">' + esc(t("event.brief")) + '</span>' +
              '<p>' + esc(pick(event.brief)) + '</p>' +
            '</div>' +
            '<div class="vc-brief__block vc-brief__block--objective">' +
              '<span class="vc-panel-kicker">' + esc(t("event.objective")) + '</span>' +
              '<p>' + esc(pick(event.objective)) + '</p>' +
            '</div>' +
            '<div class="vc-brief__block">' +
              '<span class="vc-panel-kicker">' + esc(t("event.instructions")) + '</span>' +
              '<p>' + esc(pick(event.instruction)) + '</p>' +
            '</div>' +
            '<div class="vc-brief__note">' +
              '<span>' + icon("warning") + esc(t("brand.simulation")) + '</span>' +
              '<p>' + esc(pick(event.educationalNote)) + '</p>' +
            '</div>' +
            '<div class="vc-brief__actions">' +
              '<button type="button" class="vc-btn vc-btn--ghost vc-btn--small" data-action="go-center">' + icon("center") + '<span>' + esc(t("nav.center")) + '</span></button>' +
              '<button type="button" class="vc-btn vc-btn--danger-ghost vc-btn--small" data-action="reset-event">' + esc(t("event.reset")) + '</button>' +
            '</div>' +
          '</aside>' +
          '<div class="vc-workspace-shell">' +
            '<div class="vc-workspace__head">' +
              '<span class="vc-panel-kicker">' + esc(t("event.workspace")) + '</span>' +
              '<span class="vc-workspace__hint">' + esc(t("common.dragHint")) + '</span>' +
            '</div>' +
            '<div id="vc-workspace" class="vc-workspace vc-workspace--' + event.type + '">' + workspace + '</div>' +
            '<div class="vc-workspace__foot">' +
              '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="submit-event">' + icon("arrow") + '<span>' + esc(t("event.submit")) + '</span></button>' +
              '<span class="vc-micro">' + esc(t("common.autoSaved")) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderWorkspace(event, record) {
    var draft = record.draft;
    switch (event.type) {
      case "classify": return renderClassify(event, draft);
      case "timeline": return renderTimeline(event, draft);
      case "allocation": return renderAllocation(event, draft);
      case "network": return renderNetwork(event, draft);
      case "monitoring": return renderMonitoring(event, draft);
      case "evolution": return renderEvolution(event, draft);
      case "caseboard": return renderCaseboard(event, draft);
      case "reportbuilder": return renderReportBuilder(event, draft);
      case "statement": return renderStatement(event, draft);
      case "channels": return renderChannels(event, draft);
      case "planner": return renderPlanner(event, draft);
      case "multicrisis": return renderMulticrisis(event, draft);
      case "update": return renderUpdate(event, draft);
      case "finalbuilder": return renderFinalBuilder(event, draft);
      default: return '<p class="vc-empty">' + esc(t("error.generic")) + '</p>';
    }
  }

  /* ----------------------------------------------
     Event workspaces
     ---------------------------------------------- */

  function renderClassify(event, draft) {
    var assignments = draft.assignments || {};
    var assignedCount = Object.keys(assignments).length;
    var inbox = event.items.filter(function (item) { return !assignments[item.id]; });
    var cardHtml = function (item) {
      var selected = selectedClassifyCard === item.id;
      return (
        '<article class="signal-card' + classIf(selected, "is-selected") + '" draggable="true" data-classify-card="' + esc(item.id) + '" data-drag-type="classify" data-drag-id="' + esc(item.id) + '" tabindex="0" role="button" aria-pressed="' + selected + '">' +
          '<div class="signal-card__top"><span class="signal-card__id">' + esc(item.id.toUpperCase()) + '</span><span class="signal-card__source">' + esc(pick(item.source)) + '</span></div>' +
          '<p>' + esc(pick(item.text)) + '</p>' +
        '</article>'
      );
    };
    return (
      '<div class="classify">' +
        '<div class="classify__top">' +
          '<div class="classify__counter"><strong>' + assignedCount + '</strong> / ' + event.items.length + ' ' + esc(t("event.assigned")) + '</div>' +
          '<p>' + esc(t("event.classifyHint")) + '</p>' +
        '</div>' +
        '<div class="classify__inbox" data-drop-zone="inbox" data-drop-type="classify" role="group">' +
          '<div class="classify__inboxhead"><span>' + esc(t("event.unassigned")) + '</span><div class="classify__inboxactions"><strong>' + inbox.length + '</strong><button type="button" class="dropzone__assign" data-action="assign-inbox"' + (selectedClassifyCard ? "" : " disabled") + '>' + esc(t("event.assignSelected")) + '</button></div></div>' +
          '<div class="signal-stack">' + (inbox.length ? inbox.map(cardHtml).join("") : '<span class="vc-drop-hint">' + esc(t("event.dropInbox")) + '</span>') + '</div>' +
        '</div>' +
        '<div class="classify__grid">' +
          event.categories.map(function (category) {
            var items = event.items.filter(function (item) { return assignments[item.id] === category.id; });
            return (
              '<section class="dropzone dropzone--' + esc(category.id) + '" data-drop-zone="' + esc(category.id) + '" data-drop-type="classify" role="group">' +
                '<header class="dropzone__head"><strong>' + esc(pick(category.label)) + '</strong><div class="dropzone__actions"><span>' + items.length + '</span><button type="button" class="dropzone__assign" data-action="assign-category" data-category="' + esc(category.id) + '"' + (selectedClassifyCard ? "" : " disabled") + '>' + esc(t("event.assignSelected")) + '</button></div></header>' +
                '<p class="dropzone__desc">' + esc(pick(category.desc)) + '</p>' +
                '<div class="signal-stack">' + (items.length ? items.map(cardHtml).join("") : '<span class="vc-drop-hint">' + esc(t("event.dropHere")) + '</span>') + '</div>' +
              '</section>'
            );
          }).join("") +
        '</div>' +
      '</div>'
    );
  }

  function renderTimeline(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var byId = {};
    event.events.forEach(function (item) { byId[item.id] = item; });
    var rows = order.map(function (id, index) {
      var item = byId[id];
      if (!item) return "";
      return (
        '<li class="order-card" draggable="true" data-drag-type="timeline" data-drag-index="' + index + '" data-drop-type="timeline" data-drop-index="' + index + '">' +
          '<span class="order-card__num">' + String(index + 1).padStart(2, "0") + '</span>' +
          '<div class="order-card__body"><strong>' + esc(pick(item.text)) + '</strong><span>' + esc(pick(item.detail)) + '</span></div>' +
          '<div class="order-card__btns">' +
            '<button type="button" data-action="timeline-move" data-index="' + index + '" data-dir="-1" ' + (index === 0 ? "disabled" : "") + ' aria-label="' + esc(t("common.back")) + '">↑</button>' +
            '<button type="button" data-action="timeline-move" data-index="' + index + '" data-dir="1" ' + (index === order.length - 1 ? "disabled" : "") + ' aria-label="' + esc(t("common.next")) + '">↓</button>' +
          '</div>' +
        '</li>'
      );
    }).join("");
    return (
      '<div class="timeline-workspace">' +
        '<p class="workspace-note">' + esc(t("event.timelineHint")) + '</p>' +
        '<ol class="order-list timeline-order" data-drop-type="timeline">' + rows + '</ol>' +
        '<div class="timeline-axis"><span>' + esc(t("event.timelineEarlier")) + '</span><i></i><span>' + esc(t("event.timelineLater")) + '</span></div>' +
      '</div>'
    );
  }

  function allocationTotal(draft, items) {
    return items.reduce(function (total, item) { return total + (Number(draft.allocations && draft.allocations[item.id]) || 0); }, 0);
  }

  function allocationWorkspace(event, draft, extraRenderer) {
    var cap = Math.min(event.cap || 0, window.VCEngine.getBudgetRemaining(state));
    var items = event.items || event.tracks || event.crises || [];
    var total = allocationTotal(draft, items);
    var over = total > cap;
    return (
      '<div class="allocation-workspace" data-allocation-event="' + esc(event.id) + '" data-allocation-cap="' + cap + '">' +
        '<div class="allocation-summary">' +
          '<div><span class="vc-panel-kicker">' + esc(t("event.budget")) + '</span><strong id="alloc-total">' + money(total) + '</strong><span class="vc-micro">' + esc(t("event.budgetTotal")) + '</span></div>' +
          '<div><span class="vc-panel-kicker">' + esc(t("common.available")) + '</span><strong>' + money(cap) + '</strong><span class="vc-micro">' + esc(t("event.budgetCap")) + '</span></div>' +
          '<div><span class="vc-panel-kicker">' + esc(t("event.budgetLeft")) + '</span><strong id="alloc-left">' + money(Math.max(0, cap - total)) + '</strong><span class="vc-micro">' + esc(t("common.remaining")) + '</span></div>' +
          '<div><span class="vc-panel-kicker">' + esc(t("common.percent")) + '</span><strong id="alloc-percent">' + (cap ? Math.round((total / cap) * 100) : 0) + '%</strong><span class="vc-micro">' + esc(t("common.allocated")) + '</span></div>' +
        '</div>' +
        '<div class="vc-budget-warning' + (over ? " is-visible" : "") + '" id="alloc-warning">' + esc(t("event.budgetExcess", { amount: money(Math.max(0, total - cap)) })) + '</div>' +
        '<div class="alloc-grid">' + items.map(function (item) {
          var value = Number(draft.allocations && draft.allocations[item.id]) || 0;
          var share = total ? Math.round((value / total) * 100) : 0;
          var extra = extraRenderer ? extraRenderer(item, value, share) : "";
          return (
            '<article class="alloc-card" data-alloc-card="' + esc(item.id) + '">' +
              '<div class="alloc-card__top"><div><span class="alloc-card__id">' + esc(pick(item.label)) + '</span><p>' + esc(pick(item.desc)) + '</p></div><strong class="alloc-card__amount" data-alloc-amount="' + esc(item.id) + '">' + money(value) + '</strong></div>' +
              extra +
              '<input type="range" min="0" max="' + cap + '" step="250" value="' + value + '" data-input="allocation" data-item-id="' + esc(item.id) + '" data-event-id="' + esc(event.id) + '" aria-label="' + esc(pick(item.label)) + '" />' +
              '<div class="alloc-card__meta"><span>' + esc(t("event.percentShare")) + ': <strong data-alloc-share="' + esc(item.id) + '">' + share + '%</strong></span><span data-alloc-projection="' + esc(item.id) + '"></span></div>' +
            '</article>'
          );
        }).join("") + '</div>' +
        '<p class="workspace-note">' + esc(t("event.allocationHint")) + '</p>' +
      '</div>'
    );
  }

  function renderAllocation(event, draft) {
    return allocationWorkspace(event, draft, function (item) {
      return (
        '<div class="alloc-data">' +
          '<span><i>' + esc(t("event.multiSpread")) + '</i><strong>' + item.spread + '</strong></span>' +
          '<span><i>' + esc(t("event.multiEvidence")) + '</i><strong>' + esc(pick(item.evidence)) + '</strong></span>' +
          '<span><i>' + esc(t("common.time")) + '</i><strong>' + esc(item.time || "—") + '</strong></span>' +
        '</div>'
      );
    });
  }

  function renderMonitoring(event, draft) {
    var cap = Math.min(event.cap, window.VCEngine.getBudgetRemaining(state));
    var total = event.tracks.reduce(function (sum, track) { return sum + (Number(draft.allocations && draft.allocations[track.id]) || 0); }, 0);
    return (
      '<div class="monitor-workspace">' +
        '<div class="monitor-charts">' +
          '<article class="monitor-chart">' +
            '<div class="monitor-chart__head"><span class="vc-panel-kicker">' + esc(t("dashboard.virality")) + '</span><strong>' + esc(t("event.monitoringConfidence")) + '</strong></div>' +
            spreadChart(event.charts.spread) +
          '</article>' +
          '<article class="monitor-chart">' +
            '<div class="monitor-chart__head"><span class="vc-panel-kicker">' + esc(t("event.channelsReach")) + '</span><strong>' + esc(t("event.monitoringCoverage")) + '</strong></div>' +
            channelChart(event.charts.channels) +
          '</article>' +
        '</div>' +
        '<div class="monitor-readout">' +
          '<div><span>' + esc(t("event.budget")) + '</span><strong id="monitor-total">' + money(total) + '</strong></div>' +
          '<div><span>' + esc(t("event.monitoringCoverage")) + '</span><strong id="monitor-coverage">' + (cap ? Math.round((total / cap) * 100) : 0) + '%</strong></div>' +
          '<div><span>' + esc(t("common.available")) + '</span><strong>' + money(cap) + '</strong></div>' +
        '</div>' +
        allocationWorkspace(event, draft, function (item) {
          return '<div class="alloc-data alloc-data--single"><span><i>' + esc(t("common.total")) + '</i><strong>' + esc(pick(item.metric)) + '</strong></span></div>';
        }) +
      '</div>'
    );
  }

  function spreadChart(series) {
    var width = 520;
    var height = 190;
    var pad = 22;
    var max = Math.max.apply(null, series.map(function (point) { return point.value; }).concat([100]));
    var points = series.map(function (point, index) {
      var x = pad + (index / (series.length - 1)) * (width - pad * 2);
      var y = height - pad - (point.value / max) * (height - pad * 2);
      return { x: x, y: y, point: point };
    });
    var path = points.map(function (point, index) { return (index ? "L" : "M") + point.x.toFixed(1) + " " + point.y.toFixed(1); }).join(" ");
    var area = path + " L" + points[points.length - 1].x.toFixed(1) + " " + (height - pad) + " L" + points[0].x.toFixed(1) + " " + (height - pad) + " Z";
    return (
      '<svg class="spread-chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Spread chart">' +
        '<defs><linearGradient id="vc-spread-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22d3ee" stop-opacity=".38"/><stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/></linearGradient></defs>' +
        '<path class="spread-chart__area" d="' + area + '"></path>' +
        '<path class="spread-chart__line" d="' + path + '"></path>' +
        points.map(function (point, index) {
          return '<circle cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="3" class="spread-chart__dot"></circle>' +
            (index % 2 === 0 ? '<text x="' + point.x.toFixed(1) + '" y="' + (height - 4) + '" text-anchor="middle" class="spread-chart__label">' + esc(point.point.t) + '</text>' : "");
        }).join("") +
      '</svg>'
    );
  }

  function channelChart(channels) {
    var width = 520;
    var height = 190;
    var pad = 36;
    var barWidth = (width - pad * 2) / channels.length - 18;
    var max = Math.max.apply(null, channels.map(function (item) { return item.value; }).concat([100]));
    return (
      '<svg class="channel-chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Channel chart">' +
        channels.map(function (item, index) {
          var x = pad + index * ((width - pad * 2) / channels.length) + 9;
          var barHeight = (item.value / max) * (height - pad * 2);
          var y = height - pad - barHeight;
          return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barWidth.toFixed(1) + '" height="' + barHeight.toFixed(1) + '" rx="4" class="channel-chart__bar"></rect>' +
            '<text x="' + (x + barWidth / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="channel-chart__value">' + item.value + '</text>' +
            '<text x="' + (x + barWidth / 2).toFixed(1) + '" y="' + (height - 12) + '" text-anchor="middle" class="channel-chart__label">' + esc(pick(item.label)) + '</text>';
        }).join("") +
      '</svg>'
    );
  }

  function networkPositions() {
    return {
      n1: { x: 17.5, y: 58.3 },
      n2: { x: 39, y: 31.5 },
      n3: { x: 39, y: 78.7 },
      n4: { x: 65, y: 55.6 },
      n5: { x: 13.5, y: 20.4 },
      n6: { x: 88, y: 55.6 }
    };
  }

  function renderNetwork(event, draft) {
    var positions = networkPositions();
    var edges = Array.isArray(draft.edges) ? draft.edges : [];
    var selected = selectedNetworkNode;
    var lineHtml = edges.map(function (edge) {
      var from = positions[edge[0]];
      var to = positions[edge[1]];
      if (!from || !to) return "";
      return '<line x1="' + from.x + '" y1="' + from.y + '" x2="' + to.x + '" y2="' + to.y + '" class="network-edge" marker-end="url(#vc-arrow)"></line>';
    }).join("");
    var nodesHtml = event.nodes.map(function (node) {
      var pos = positions[node.id];
      return (
        '<button type="button" class="network-node network-node--' + esc(node.type) + classIf(selected === node.id, " is-selected") + '" style="left:' + pos.x + '%;top:' + pos.y + '%" data-network-node="' + esc(node.id) + '">' +
          '<span class="network-node__type">' + esc(pick(node.label)) + '</span>' +
          '<strong>' + esc(pick(node.name)) + '</strong>' +
        '</button>'
      );
    }).join("");
    var selectedNode = event.nodes.find(function (node) { return node.id === selected; });
    var linkRows = edges.map(function (edge) {
      var fromNode = event.nodes.find(function (node) { return node.id === edge[0]; });
      var toNode = event.nodes.find(function (node) { return node.id === edge[1]; });
      return (
        '<li><span>' + esc(fromNode ? pick(fromNode.label) : edge[0]) + '</span><i>→</i><span>' + esc(toNode ? pick(toNode.label) : edge[1]) + '</span><button type="button" data-action="network-remove" data-from="' + esc(edge[0]) + '" data-to="' + esc(edge[1]) + '">' + icon("close") + '</button></li>'
      );
    }).join("");
    return (
      '<div class="network-workspace">' +
        '<p class="workspace-note">' + esc(t("event.networkHint")) + '</p>' +
        '<div class="network-canvas">' +
          '<svg class="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
            '<defs><marker id="vc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="currentColor"></path></marker></defs>' +
            lineHtml +
          '</svg>' +
          nodesHtml +
        '</div>' +
        '<div class="network-bottom">' +
          '<div class="network-links"><span class="vc-panel-kicker">' + esc(t("event.networkLinks")) + '</span><ul>' + (linkRows || '<li class="vc-empty-line">' + esc(t("event.networkNoLinks")) + '</li>') + '</ul></div>' +
          '<div class="network-info">' +
            '<span class="vc-panel-kicker">' + esc(t("map.nodeInfo")) + '</span>' +
            (selectedNode ? '<strong>' + esc(pick(selectedNode.name)) + '</strong><p>' + esc(pick(selectedNode.desc)) + '</p>' : '<p class="vc-empty-line">' + esc(t("map.noSelection")) + '</p>') +
          '</div>' +
        '</div>' +
        '<p class="workspace-note workspace-note--ethical">' + esc(pick(event.educationalNote)) + '</p>' +
      '</div>'
    );
  }

  function renderEvolution(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var byId = {};
    event.versions.forEach(function (item) { byId[item.id] = item; });
    var selectedSignals = draft.signals || [];
    return (
      '<div class="evolution-workspace">' +
        '<div class="evolution-chain">' +
          '<span class="vc-panel-kicker">' + esc(t("event.evolutionOrder")) + '</span>' +
          '<ol class="order-list evolution-order" data-drop-type="evolution">' +
            order.map(function (id, index) {
              var version = byId[id];
              if (!version) return "";
              return '<li class="order-card order-card--version" draggable="true" data-drag-type="evolution" data-drag-index="' + index + '" data-drop-type="evolution" data-drop-index="' + index + '">' +
                '<span class="order-card__num">' + String(index + 1).padStart(2, "0") + '</span>' +
                '<div class="order-card__body"><strong>' + esc(pick(version.label)) + '</strong><span>' + esc(pick(version.text)) + '</span></div>' +
                '<div class="order-card__btns">' +
                  '<button type="button" data-action="evolution-move" data-index="' + index + '" data-dir="-1" ' + (index === 0 ? "disabled" : "") + '>↑</button>' +
                  '<button type="button" data-action="evolution-move" data-index="' + index + '" data-dir="1" ' + (index === order.length - 1 ? "disabled" : "") + '>↓</button>' +
                '</div></li>';
            }).join("") +
          '</ol>' +
        '</div>' +
        '<div class="evolution-signals">' +
          '<span class="vc-panel-kicker">' + esc(t("event.evolutionSignals")) + '</span>' +
          '<p class="workspace-note">' + esc(t("event.evolutionHint")) + '</p>' +
          '<div class="signal-chips">' +
            event.signals.map(function (signal) {
              var active = selectedSignals.indexOf(signal.id) >= 0;
              return '<button type="button" class="signal-chip' + classIf(active, "is-selected") + '" data-evolution-signal="' + esc(signal.id) + '">' + icon(active ? "check" : "chip") + '<span>' + esc(pick(signal.label)) + '</span></button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="compare-preview">' +
          '<span class="vc-panel-kicker">' + esc(t("event.evolutionCompare")) + '</span>' +
          '<div class="compare-preview__grid"><div><span>' + esc(t("event.evolutionOriginal")) + '</span><p>' + esc(pick(event.compare.original)) + '</p></div><div><span>' + esc(t("event.evolutionFinal")) + '</span><p>' + esc(pick(event.compare.final)) + '</p></div></div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCaseboard(event, draft) {
    var statuses = draft.statuses || {};
    var links = draft.links || {};
    var selected = selectedCaseEvidence;
    return (
      '<div class="case-workspace">' +
        '<p class="workspace-note">' + esc(t("event.caseHint")) + '</p>' +
        '<div class="case-grid">' +
          '<div class="case-claims">' +
            event.claims.map(function (claim) {
              var linked = links[claim.id] || [];
              return (
                '<article class="claim-card" data-drop-claim="' + esc(claim.id) + '">' +
                  '<div class="claim-card__top"><span class="claim-card__tag">' + esc(claim.id.toUpperCase()) + '</span><p>' + esc(pick(claim.text)) + '</p></div>' +
                  '<div class="status-row">' + window.VCData.caseStatuses.map(function (status) {
                    return '<button type="button" class="status-chip' + classIf(statuses[claim.id] === status.id, " is-selected") + '" data-case-status="' + esc(status.id) + '" data-claim-id="' + esc(claim.id) + '">' + esc(pick(status.label)) + '</button>';
                  }).join("") + '</div>' +
                  '<div class="claim-evidence">' +
                    '<span class="claim-evidence__label">' + esc(t("event.caseEvidence")) + '</span>' +
                    (linked.length ? linked.map(function (id) {
                      var ev = event.evidence.find(function (item) { return item.id === id; });
                      return '<span class="linked-evidence">' + esc(ev ? pick(ev.label) : id) + '<button type="button" data-action="case-unlink" data-claim="' + esc(claim.id) + '" data-evidence="' + esc(id) + '">' + icon("close") + '</button></span>';
                    }).join("") : '') +
                    '<button type="button" class="evidence-slot" data-case-link-claim="' + esc(claim.id) + '">' + icon("plus") + '<span>' + esc(t("event.caseNoEvidence")) + '</span></button>' +
                  '</div>' +
                '</article>'
              );
            }).join("") +
          '</div>' +
          '<aside class="evidence-bank">' +
            '<span class="vc-panel-kicker">' + esc(t("event.caseEvidenceBank")) + '</span>' +
            '<p class="workspace-note">' + esc(t("event.caseSelectEvidence")) + '</p>' +
            '<div class="evidence-chips">' +
              event.evidence.map(function (item) {
                var active = selected === item.id;
                return '<button type="button" class="evidence-chip' + classIf(active, " is-selected") + '" data-case-evidence="' + esc(item.id) + '" draggable="true" data-drag-type="evidence" data-drag-id="' + esc(item.id) + '">' + icon("chip") + '<span>' + esc(pick(item.label)) + '</span></button>';
              }).join("") +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</div>'
    );
  }

  function renderReportBuilder(event, draft) {
    var placements = draft.placements || {};
    var placedIds = Object.keys(placements);
    var tileById = {};
    event.tiles.forEach(function (tile) { tileById[tile.id] = tile; });
    var order = window.VCEngine.shuffleForEvent(event.id, event.tiles.map(function (tile) { return tile.id; }));
    var bank = order.filter(function (id) { return !placements[id]; });
    var placedCount = placedIds.length;
    var required = event.sections.length * event.slotsPerSection;
    return (
      '<div class="reportbuild-workspace">' +
        '<div class="reportbuild__bar"><span class="vc-panel-kicker">' + esc(t("event.reportSections")) + '</span><strong>' + placedCount + ' / ' + required + '</strong></div>' +
        '<p class="workspace-note">' + esc(t("event.reportHint")) + '</p>' +
        '<div class="reportbuild__grid">' +
          '<div class="reportbuild__sections">' +
            event.sections.map(function (section) {
              var placed = event.tiles.filter(function (tile) { return placements[tile.id] === section.id; });
              var slots = [];
              for (var i = 0; i < event.slotsPerSection; i += 1) {
                var tile = placed[i];
                if (tile) {
                  slots.push('<div class="report-slot is-filled" draggable="true" data-drag-type="report-slot" data-drag-id="' + esc(tile.id) + '"><p>' + esc(pick(tile.text)) + '</p><button type="button" data-action="report-remove" data-tile="' + esc(tile.id) + '">' + icon("close") + '</button></div>');
                } else {
                  slots.push('<button type="button" class="report-slot is-empty" data-report-slot="' + esc(section.id) + '">' + icon("plus") + '<span>' + esc(t("event.dropHere")) + '</span></button>');
                }
              }
              return '<section class="report-section" data-drop-report="' + esc(section.id) + '" data-drop-type="report">' +
                '<header><span class="report-section__label">' + esc(pick(section.label)) + '</span><span class="report-section__desc">' + esc(pick(section.desc)) + '</span></header>' +
                '<div class="report-slots">' + slots.join("") + '</div></section>';
            }).join("") +
          '</div>' +
          '<aside class="reportbuild__bank">' +
            '<span class="vc-panel-kicker">' + esc(t("event.reportBank")) + '</span>' +
            '<div class="report-tiles">' +
              (bank.length ? bank.map(function (id) {
                var tile = tileById[id];
                return '<button type="button" class="report-tile' + classIf(selectedReportTile === id, " is-selected") + '" draggable="true" data-drag-type="report-tile" data-drag-id="' + esc(id) + '" data-report-tile="' + esc(id) + '">' + esc(pick(tile.text)) + '</button>';
              }).join("") : '<p class="vc-empty-line">' + esc(t("event.reportUsed")) + '</p>') +
            '</div>' +
            '<label class="vc-field vc-field--note"><span class="vc-field__label">' + esc(t("event.reportNote")) + '</span><textarea rows="4" data-input="report-note" placeholder="' + esc(t("event.reportNotePlaceholder")) + '">' + esc(draft.note || "") + '</textarea></label>' +
          '</aside>' +
        '</div>' +
      '</div>'
    );
  }

  function statementCompose(event, choices) {
    return event.sections.map(function (section) {
      var option = section.options.find(function (item) { return item.id === choices[section.id]; });
      if (!option) return "";
      return pick(section.label) + ": " + pick(option.text);
    }).filter(Boolean).join("\n\n");
  }

  function renderStatement(event, draft) {
    var choices = draft.choices || {};
    var text = draft.text || "";
    var selectedCount = Object.keys(choices).length;
    return (
      '<div class="statement-workspace">' +
        '<p class="workspace-note">' + esc(t("event.statementHint")) + '</p>' +
        '<div class="statement-grid">' +
          '<div class="statement-blocks">' +
            event.sections.map(function (section) {
              return '<section class="statement-section">' +
                '<header><span class="vc-panel-kicker">' + esc(pick(section.label)) + '</span><span>' + esc(pick(section.hint)) + '</span></header>' +
                '<div class="statement-options">' +
                  section.options.map(function (option) {
                    var selected = choices[section.id] === option.id;
                    return '<button type="button" class="statement-option' + classIf(selected, " is-selected") + '" data-statement-option="' + esc(section.id) + ':' + esc(option.id) + '"><span class="statement-option__mark">' + (selected ? icon("check") : "") + '</span><p>' + esc(pick(option.text)) + '</p></button>';
                  }).join("") +
                '</div>' +
              '</section>';
            }).join("") +
          '</div>' +
          '<div class="statement-preview">' +
            '<div class="statement-preview__head"><span class="vc-panel-kicker">' + esc(t("event.statementPreview")) + '</span><span class="vc-cpi-chip">' + selectedCount + ' / 5</span></div>' +
            '<div class="statement-safety" id="statement-safety"></div>' +
            '<label class="vc-field"><span class="vc-field__label">' + esc(t("event.statementEditor")) + '</span><textarea id="statement-text" rows="14" data-input="statement-text" placeholder="' + esc(t("event.statementPlaceholder")) + '">' + esc(text) + '</textarea></label>' +
            '<div class="statement-preview__meta"><span id="statement-count">' + text.length + ' / ' + event.minChars + '</span><button type="button" class="vc-btn vc-btn--small vc-btn--ghost" data-action="safety-check">' + icon("check") + '<span>' + esc(t("event.safetyCheck")) + '</span></button></div>' +
            '<button type="button" class="vc-btn vc-btn--small vc-btn--ghost" data-action="compose-statement">' + esc(t("event.statementEditor")) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderChannels(event, draft) {
    var cap = Math.min(event.cap, window.VCEngine.getBudgetRemaining(state));
    var total = allocationTotal(draft, event.items);
    return (
      '<div class="channels-workspace">' +
        '<p class="workspace-note">' + esc(t("event.channelsHint")) + '</p>' +
        '<div class="channels-note">' + esc(t("event.channelsNote")) + '</div>' +
        allocationWorkspace(event, draft, function (item, value, share) {
          var shareFactor = total ? value / total : 0;
          var projected = Math.round(item.reach * (0.25 + shareFactor * 2.2));
          return '<div class="alloc-data alloc-data--channels">' +
            '<span><i>' + esc(t("event.channelsReach")) + '</i><strong data-channel-reach="' + esc(item.id) + '">' + num(projected) + '</strong></span>' +
            '<span><i>' + esc(t("event.channelsSpeed")) + '</i><strong>' + "●".repeat(item.speed) + '</strong></span>' +
            '<span><i>' + esc(t("event.channelsTrust")) + '</i><strong>' + "●".repeat(item.trust) + '</strong></span>' +
          '</div>';
        }) +
      '</div>'
    );
  }

  function renderPlanner(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var roles = draft.roles || {};
    var byId = {};
    event.actions.forEach(function (action) { byId[action.id] = action; });
    return (
      '<div class="planner-workspace">' +
        '<p class="workspace-note">' + esc(t("event.plannerHint")) + '</p>' +
        '<ol class="order-list planner-order" data-drop-type="planner">' +
          order.map(function (id, index) {
            var action = byId[id];
            if (!action) return "";
            return '<li class="order-card order-card--planner" draggable="true" data-drag-type="planner" data-drag-index="' + index + '" data-drop-type="planner" data-drop-index="' + index + '">' +
              '<span class="order-card__num">' + String(index + 1).padStart(2, "0") + '</span>' +
              '<div class="order-card__body"><strong>' + esc(pick(action.text)) + '</strong>' +
                '<label class="inline-select"><span>' + esc(t("event.plannerRole")) + '</span><select data-role-action="' + esc(action.id) + '"><option value="">' + esc(t("event.plannerRolePlaceholder")) + '</option>' +
                  window.VCData.roles.map(function (role) { return '<option value="' + esc(role.id) + '"' + (roles[action.id] === role.id ? " selected" : "") + '>' + esc(pick(role.label)) + '</option>'; }).join("") +
                '</select></label>' +
              '</div>' +
              '<div class="order-card__btns">' +
                '<button type="button" data-action="planner-move" data-index="' + index + '" data-dir="-1" ' + (index === 0 ? "disabled" : "") + '>↑</button>' +
                '<button type="button" data-action="planner-move" data-index="' + index + '" data-dir="1" ' + (index === order.length - 1 ? "disabled" : "") + '>↓</button>' +
              '</div></li>';
          }).join("") +
        '</ol>' +
      '</div>'
    );
  }

  function renderMulticrisis(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var byId = {};
    event.crises.forEach(function (item) { byId[item.id] = item; });
    return (
      '<div class="multicrisis-workspace">' +
        '<div class="crisis-panels">' +
          event.crises.map(function (crisis) {
            return '<article class="crisis-panel crisis-panel--' + esc(crisis.id) + '">' +
              '<div class="crisis-panel__head"><span class="crisis-panel__code">' + esc(crisis.id.toUpperCase()) + '</span><span class="crisis-panel__severity">' + esc(pick(crisis.severity)) + '</span></div>' +
              '<strong>' + esc(pick(crisis.label)) + '</strong><p>' + esc(pick(crisis.desc)) + '</p>' +
              '<div class="crisis-panel__stats"><span>' + esc(t("event.multiSpread")) + ' <strong>' + crisis.spread + '</strong></span><span>' + esc(t("event.multiEvidence")) + ' <strong>' + esc(pick(crisis.evidence)) + '</strong></span></div>' +
            '</article>';
          }).join("") +
        '</div>' +
        '<div class="multicrisis__lower">' +
          '<div class="triage-box"><span class="vc-panel-kicker">' + esc(t("event.multiOrder")) + '</span><ol class="triage-list">' +
            order.map(function (id, index) {
              var crisis = byId[id];
              return '<li class="triage-item" draggable="true" data-drag-type="multicrisis" data-drag-index="' + index + '" data-drop-type="multicrisis" data-drop-index="' + index + '"><span>' + (index + 1) + '</span><strong>' + (crisis ? esc(pick(crisis.label)) : id) + '</strong><div><button type="button" data-action="multicrisis-move" data-index="' + index + '" data-dir="-1" ' + (index === 0 ? "disabled" : "") + '>↑</button><button type="button" data-action="multicrisis-move" data-index="' + index + '" data-dir="1" ' + (index === order.length - 1 ? "disabled" : "") + '>↓</button></div></li>';
            }).join("") +
          '</ol></div>' +
          '<div class="multicrisis-budget">' + allocationWorkspace(event, draft) + '</div>' +
        '</div>' +
        '<p class="workspace-note">' + esc(t("event.multiHint")) + '</p>' +
      '</div>'
    );
  }

  function renderUpdate(event, draft) {
    var revisions = draft.revisions || [];
    var correction = draft.correction;
    var priority = draft.priority;
    var remaining = window.VCEngine.getBudgetRemaining(state);
    return (
      '<div class="update-workspace">' +
        '<article class="new-evidence">' +
          '<span class="new-evidence__flash">' + icon("warning") + esc(t("event.updateEvidence")) + '</span>' +
          '<h3>' + esc(pick(event.newEvidence.title)) + '</h3>' +
          '<ul>' + event.newEvidence.points.map(function (point) { return '<li>' + esc(pick(point)) + '</li>'; }).join("") + '</ul>' +
        '</article>' +
        '<div class="update-grid">' +
          '<section class="update-block">' +
            '<span class="vc-panel-kicker">' + esc(t("event.updateRevisions")) + '</span>' +
            '<p class="workspace-note">' + esc(t("event.updateRevisionsHint")) + '</p>' +
            '<div class="revision-list">' +
              event.revisionItems.map(function (item) {
                var active = revisions.indexOf(item.id) >= 0;
                return '<button type="button" class="revision-item' + classIf(active, " is-selected") + '" data-revision="' + esc(item.id) + '"><span class="revision-item__check">' + (active ? icon("check") : "") + '</span><span>' + esc(pick(item.text)) + '</span></button>';
              }).join("") +
            '</div>' +
          '</section>' +
          '<section class="update-block">' +
            '<span class="vc-panel-kicker">' + esc(t("event.updateCorrection")) + '</span>' +
            '<div class="correction-list">' +
              event.corrections.map(function (item) {
                var disabled = item.cost > remaining;
                return '<button type="button" class="correction-card' + classIf(correction === item.id, " is-selected") + classIf(disabled, " is-disabled") + '" data-correction="' + esc(item.id) + '"' + (disabled ? " disabled" : "") + '>' +
                  '<strong>' + esc(pick(item.label)) + '</strong><p>' + esc(pick(item.desc)) + '</p>' +
                  '<span class="correction-card__cost">' + esc(t("event.updateCost")) + ': ' + money(item.cost) + '</span>' +
                '</button>';
              }).join("") +
            '</div>' +
            '<p class="vc-micro">' + esc(t("event.updateCost")) + ' · ' + esc(t("event.budgetRemaining")) + ': ' + money(remaining) + '</p>' +
          '</section>' +
        '</div>' +
        '<section class="update-block update-block--priority">' +
          '<span class="vc-panel-kicker">' + esc(t("event.updatePriority")) + '</span>' +
          '<div class="priority-list">' +
            event.priorities.map(function (item) {
              return '<button type="button" class="priority-card' + classIf(priority === item.id, " is-selected") + '" data-priority="' + esc(item.id) + '"><strong>' + esc(pick(item.label)) + '</strong><p>' + esc(pick(item.desc)) + '</p></button>';
            }).join("") +
          '</div>' +
        '</section>' +
      '</div>'
    );
  }

  function planSelections(draft) {
    return Object.keys(draft.plan || {}).reduce(function (sum, key) { return sum + (draft.plan[key] || []).length; }, 0);
  }

  function renderFinalBuilder(event, draft) {
    var plan = draft.plan || {};
    var completedSections = event.sections.filter(function (section) { return (plan[section.id] || []).length > 0; }).length;
    var selections = planSelections(draft);
    var total = allocationTotal(draft, event.budgetAreas);
    var cap = Math.min(event.cap, window.VCEngine.getBudgetRemaining(state));
    var budgetSet = total > 0 ? 1 : 0;
    var completedElements = completedSections + budgetSet;
    var maxSelections = event.sections.length * 2;
    return (
      '<div class="finalbuilder-workspace">' +
        '<div class="final-readiness">' +
          '<div><span class="vc-panel-kicker">' + esc(t("event.finalProgress")) + '</span><strong id="final-readiness-count">' + completedElements + ' / 8</strong></div>' +
          '<div class="final-readiness__bar"><span id="final-readiness-bar" style="width:' + (completedElements / 8) * 100 + '%"></span></div>' +
          '<span class="vc-micro" id="final-readiness-meta">' + selections + ' / ' + maxSelections + ' ' + esc(t("common.selected")) + ' · ' + (budgetSet ? esc(t("common.ready")) : "—") + '</span>' +
        '</div>' +
        '<p class="workspace-note">' + esc(t("event.finalHint")) + '</p>' +
        '<div class="final-sections">' +
          event.sections.map(function (section) {
            var selected = plan[section.id] || [];
            return '<section class="final-section">' +
              '<header><span class="final-section__num">' + esc(section.label) + '</span><span>' + esc(pick(section.desc)) + '</span><small>' + esc(t("event.finalSelect", { n: 2 })) + '</small></header>' +
              '<div class="final-options">' +
                section.options.map(function (option) {
                  var active = selected.indexOf(option.id) >= 0;
                  return '<button type="button" class="final-option' + classIf(active, " is-selected") + '" data-final-option="' + esc(section.id) + ':' + esc(option.id) + '"><span class="final-option__mark">' + (active ? icon("check") : "") + '</span><span>' + esc(pick(option.text)) + '</span></button>';
                }).join("") +
              '</div></section>';
          }).join("") +
        '</div>' +
        '<div class="final-budget">' +
          '<div class="final-budget__head"><div><span class="vc-panel-kicker">' + esc(pick(event.budgetLabel || { en: "3. BUDGET ALLOCATION", ru: "3. РАСПРЕДЕЛЕНИЕ БЮДЖЕТА" })) + '</span><span class="vc-panel-kicker">' + esc(t("event.finalBudget")) + '</span></div><strong id="final-budget-total">' + money(total) + ' / ' + money(cap) + '</strong></div>' +
          event.budgetAreas.map(function (area) {
            var value = Number(draft.allocations && draft.allocations[area.id]) || 0;
            return '<label class="final-budget__row"><span>' + esc(pick(area.label)) + '</span><input type="range" min="0" max="' + cap + '" step="250" value="' + value + '" data-input="allocation" data-item-id="' + esc(area.id) + '" data-event-id="' + esc(event.id) + '" aria-label="' + esc(pick(area.label)) + '" /><strong data-alloc-amount="' + esc(area.id) + '">' + money(value) + '</strong></label>';
          }).join("") +
        '</div>' +
      '</div>'
    );
  }

  /* ----------------------------------------------
     Feedback and review
     ---------------------------------------------- */

  function renderEventFeedback(event, record) {
    var result = record.result;
    var level = window.VCData.getLevel(state.currentLevel);
    var isLast = state.currentEventIndex === 2;
    var levelDone = window.VCEngine.levelCompleted(state, state.currentLevel);
    return (
      '<section class="vc-event vc-event--feedback">' +
        '<div class="vc-event__crumb"><button type="button" class="vc-mini-link" data-action="go-center">' + icon("center") + esc(t("nav.center")) + '</button><span>/</span><span>L' + state.currentLevel + ' · ' + esc(t("common.event")) + ' ' + (state.currentEventIndex + 1) + ' / 3</span></div>' +
        '<header class="vc-event__head">' +
          '<div><span class="sim-label">' + esc(t("brand.simulationLong")) + '</span><p class="vc-center__kicker">' + esc(t("event.locked")) + '</p><h1>' + esc(pick(event.title)) + '</h1><p class="vc-center__sub">' + esc(pick(event.kicker)) + '</p></div>' +
          '<div class="vc-event__headmeta"><span class="vc-levelbadge">L' + state.currentLevel + ' · ' + esc(pick(level.title)) + '</span><span class="vc-scorebadge">' + (result.totalPoints || 0) + ' / ' + (result.maxPoints || 0) + ' ' + esc(t("common.points")) + '</span></div>' +
        '</header>' +
        '<div class="vc-feedback-grid">' +
          '<div class="vc-feedback__main">' +
            '<article class="vc-panel vc-panel--feedback">' +
              '<span class="vc-panel-kicker">' + esc(t("event.feedback")) + '</span>' +
              '<p class="vc-feedback__lead">' + esc(t(result.feedbackKey, result.feedbackVars || {})) + '</p>' +
              '<div class="vc-feedback__detail">' + renderReview(event, result) + '</div>' +
            '</article>' +
            '<article class="vc-panel vc-panel--impact">' +
              '<span class="vc-panel-kicker">' + esc(t("event.impact")) + '</span>' +
              '<p class="vc-micro">' + esc(t("event.impactIntro")) + '</p>' +
              renderImpactPanel(result) +
            '</article>' +
          '</div>' +
          '<aside class="vc-feedback__side">' +
            renderScorePanel(result) +
            '<article class="vc-panel vc-panel--next">' +
              '<span class="vc-panel-kicker">' + esc(t("event.performance")) + '</span>' +
              '<p>' + esc(t("summary.points", { points: result.totalPoints || 0 })) + '</p>' +
              (isLast ? '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="continue-level">' + icon("arrow") + '<span>' + esc(t("event.levelComplete")) + '</span></button>' : '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="next-event">' + icon("arrow") + '<span>' + esc(t("event.next")) + '</span></button>') +
              '<button type="button" class="vc-btn vc-btn--ghost vc-btn--wide" data-action="go-center">' + esc(t("nav.center")) + '</button>' +
            '</article>' +
          '</aside>' +
        '</div>' +
      '</section>'
    );
  }

  function renderImpactPanel(result) {
    var impacts = result.appliedImpacts || [];
    var budget = result.budget;
    if (!impacts.length && !budget) return '<p class="vc-empty-line">' + esc(t("impact.none")) + '</p>';
    var html = '';
    impacts.forEach(function (item) {
      var label = t("dashboard." + (item.key === "virality" ? "virality" : item.key === "trust" ? "trust" : item.key === "accuracy" ? "accuracy" : "capacity"));
      var good = item.key === "virality" ? item.delta < 0 : item.delta > 0;
      var sign = item.delta > 0 ? "+" : "";
      html += '<div class="impact-row ' + (good ? "is-good" : "is-bad") + '">' +
        '<div class="impact-row__metric"><span>' + esc(label) + '</span><strong>' + sign + item.delta + '</strong></div>' +
        '<div class="impact-row__move"><span>' + item.from + '</span><i>→</i><span>' + item.to + '</span></div>' +
        '<p>' + esc(pick(item.reason)) + '</p>' +
      '</div>';
    });
    if (budget) {
      html += '<div class="impact-budget"><span>' + icon("resources") + esc(t("impact.budget", { amount: money(budget.total) })) + '</span></div>';
    }
    return '<div class="impact-list">' + html + '</div>';
  }

  function renderScorePanel(result) {
    var cpi = window.VCEngine.getCpi(state);
    return (
      '<article class="vc-panel vc-panel--score">' +
        '<span class="vc-panel-kicker">' + esc(t("event.performance")) + '</span>' +
        '<div class="score-total"><strong>' + (result.totalPoints || 0) + '</strong><span>/ ' + (result.maxPoints || 0) + '</span></div>' +
        '<div class="score-list">' +
          window.VCData.scoringCategories.map(function (cat) {
            var points = result.points ? result.points[cat.id] : 0;
            var max = result.categoryMax ? result.categoryMax[cat.id] : 0;
            if (!max && !points) return "";
            return '<div class="score-row"><span>' + esc(t("event." + cat.id)) + '</span><strong>' + points + ' / ' + max + '</strong><div class="score-row__bar"><span style="width:' + (max ? (points / max) * 100 : 0) + '%"></span></div></div>';
          }).join("") +
        '</div>' +
        '<div class="score-cpi"><span>' + esc(t("hud.cpi")) + '</span><strong>' + cpi.total + ' / 1000</strong></div>' +
      '</article>'
    );
  }

  function renderReview(event, result) {
    var detail = result.detail || {};
    switch (event.type) {
      case "classify": {
        var byId = {};
        event.items.forEach(function (item) { byId[item.id] = item; });
        return '<div class="review-list">' + detail.items.map(function (row) {
          var item = byId[row.id];
          var category = event.categories.find(function (cat) { return cat.id === row.correct; });
          return '<div class="review-row ' + (row.ok ? "is-good" : "is-bad") + '"><div class="review-row__top"><span class="review-row__id">' + esc(row.id.toUpperCase()) + '</span><strong>' + (row.ok ? esc(t("event.correct")) : esc(t("event.incorrect"))) + '</strong><span class="review-row__cat">' + esc(pick(category ? category.label : row.correct)) + '</span></div><p>' + esc(pick(item.text)) + '</p><small>' + esc(pick(item.why)) + '</small></div>';
        }).join("") + '</div>';
      }
      case "timeline": {
        var map = {};
        event.events.forEach(function (item) { map[item.id] = item; });
        return '<div class="review-timeline">' + event.correctOrder.map(function (id, index) {
          var item = map[id];
          var position = detail.order ? detail.order[index] : null;
          var ok = position === id;
          return '<div class="review-timeline__row ' + (ok ? "is-good" : "is-bad") + '"><span class="review-timeline__time">' + esc(item.time) + '</span><span class="review-timeline__dot"></span><div><strong>' + esc(pick(item.text)) + '</strong><span>' + esc(pick(item.detail)) + '</span></div></div>';
        }).join("") + '</div>';
      }
      case "allocation":
      case "monitoring":
      case "channels":
      case "multicrisis": {
        var items = event.items || event.tracks || event.crises || [];
        var ideal = detail.ideal || {};
        var alloc = detail.allocations || {};
        return '<div class="review-alloc">' + items.map(function (item) {
          var value = Number(alloc[item.id]) || 0;
          var target = Number(ideal[item.id]) || 0;
          var max = Math.max(value, target, 1);
          return '<div class="review-alloc__row"><div><strong>' + esc(pick(item.label)) + '</strong><span>' + money(value) + ' / ' + money(target) + ' ' + esc(t("event.referenceAllocation")) + '</span></div><div class="review-alloc__bars"><i class="is-actual" style="width:' + (value / max) * 100 + '%"></i><i class="is-target" style="width:' + (target / max) * 100 + '%"></i></div></div>';
        }).join("") + '</div>';
      }
      case "network": {
        var nodeById = {};
        event.nodes.forEach(function (node) { nodeById[node.id] = node; });
        var missing = detail.missing || [];
        var extra = detail.extra || [];
        return '<div class="review-network">' +
          '<div class="review-network__group"><span class="vc-panel-kicker">' + esc(t("event.networkMissing")) + '</span><ul>' + (missing.length ? missing.map(function (edge) { return '<li>' + esc(pick(nodeById[edge[0]].label)) + ' → ' + esc(pick(nodeById[edge[1]].label)) + '</li>'; }).join("") : '<li class="vc-empty-line">—</li>') + '</ul></div>' +
          '<div class="review-network__group"><span class="vc-panel-kicker">' + esc(t("event.networkExtra")) + '</span><ul>' + (extra.length ? extra.map(function (edge) { return '<li>' + esc(pick(nodeById[edge[0]] ? nodeById[edge[0]].label : { en: edge[0], ru: edge[0] })) + ' → ' + esc(pick(nodeById[edge[1]] ? nodeById[edge[1]].label : { en: edge[1], ru: edge[1] })) + '</li>'; }).join("") : '<li class="vc-empty-line">—</li>') + '</ul></div>' +
          '<div class="review-network__group"><span class="vc-panel-kicker">' + esc(t("event.networkCorrect")) + '</span><ul>' + event.correctEdges.map(function (edge) { return '<li>' + esc(pick(nodeById[edge[0]].label)) + ' → ' + esc(pick(nodeById[edge[1]].label)) + '</li>'; }).join("") + '</ul></div>' +
        '</div>';
      }
      case "evolution": {
        var versions = {};
        event.versions.forEach(function (item) { versions[item.id] = item; });
        return '<div class="review-evolution"><div class="review-evolution__chain">' + event.correctOrder.map(function (id) { return '<span>' + esc(pick(versions[id].label)) + '</span>'; }).join('<i>→</i>') + '</div><div class="review-evolution__signals">' + event.signals.map(function (signal) {
          var chosen = (detail.selected || []).indexOf(signal.id) >= 0;
          var ok = chosen === signal.correct;
          return '<span class="signal-verdict ' + (ok ? "is-good" : "is-bad") + '">' + (signal.correct ? "✓" : "×") + ' ' + esc(pick(signal.label)) + '</span>';
        }).join("") + '</div></div>';
      }
      case "caseboard": {
        return '<div class="review-case">' + event.claims.map(function (claim) {
          var row = (detail.claims || []).find(function (item) { return item.id === claim.id; }) || {};
          var status = window.VCData.caseStatuses.find(function (item) { return item.id === claim.status; });
          var evidence = (claim.evidence || []).map(function (id) {
            var ev = event.evidence.find(function (item) { return item.id === id; });
            return ev ? pick(ev.label) : id;
          }).join(" · ");
          return '<div class="review-case__row ' + (row.ok ? "is-good" : "is-bad") + '"><div><strong>' + esc(pick(claim.text)) + '</strong><span>' + esc(t("event.caseStatus")) + ': ' + esc(pick(status ? status.label : claim.status)) + '</span><span>' + esc(t("event.caseEvidence")) + ': ' + esc(evidence) + '</span></div><p>' + esc(pick(claim.why)) + '</p></div>';
        }).join("") + '</div>';
      }
      case "reportbuilder": {
        return '<div class="review-report">' + event.sections.map(function (section) {
          var correct = event.tiles.filter(function (tile) { return tile.section === section.id; });
          return '<div class="review-report__section"><span class="vc-panel-kicker">' + esc(pick(section.label)) + '</span>' + correct.map(function (tile) {
            var row = (detail.tiles || []).find(function (item) { return item.id === tile.id; }) || {};
            return '<p class="' + (row.ok ? "is-good" : "is-bad") + '">' + (row.ok ? "✓ " : "× ") + esc(pick(tile.text)) + '</p>';
          }).join("") + '</div>';
        }).join("") + '<div class="review-report__traps"><span class="vc-panel-kicker">' + esc(t("event.incorrect")) + '</span>' + event.tiles.filter(function (tile) { return tile.trap; }).map(function (tile) { return '<p class="is-bad">× ' + esc(pick(tile.text)) + '</p>'; }).join("") + '</div></div>';
      }
      case "statement": {
        return '<div class="review-statement">' + event.sections.map(function (section) {
          var correct = section.options.find(function (option) { return option.quality === "correct"; });
          return '<div class="review-statement__row"><span>' + esc(pick(section.label)) + '</span><p>' + esc(pick(correct.text)) + '</p></div>';
        }).join("") + (detail.risks && detail.risks.length ? '<p class="review-warning">' + esc(t("event.statementRisk")) + ': ' + esc(detail.risks.join(", ")) + '</p>' : "") + '</div>';
      }
      case "planner": {
        var actions = {};
        event.actions.forEach(function (action) { actions[action.id] = action; });
        return '<div class="review-planner">' + event.actions.map(function (action, index) {
          var role = window.VCData.roles.find(function (item) { return item.id === (detail.roles && detail.roles[action.id]); });
          return '<div class="review-planner__row"><span>' + (index + 1) + '</span><div><strong>' + esc(pick(action.text)) + '</strong><span>' + esc(t("event.plannerRole")) + ': ' + esc(role ? pick(role.label) : "—") + '</span></div></div>';
        }).join("") + '</div>';
      }
      case "update": {
        return '<div class="review-update">' + event.revisionItems.filter(function (item) { return item.mustRevise; }).map(function (item) {
          return '<div class="review-update__row"><strong>' + esc(pick(item.text)) + '</strong><p>' + esc(pick(item.why)) + '</p></div>';
        }).join("") + '</div>';
      }
      case "finalbuilder": {
        return '<div class="review-final">' + event.sections.map(function (section) {
          var row = (detail.sections || []).find(function (item) { return item.id === section.id; }) || {};
          return '<div class="review-final__row"><span>' + esc(pick(section.label)) + '</span><div class="review-final__bar"><span style="width:' + Math.round((row.ratio || 0) * 100) + '%"></span></div><strong>' + Math.round((row.ratio || 0) * 100) + '%</strong></div>';
        }).join("") + '</div>';
      }
      default:
        return "";
    }
  }

  /* ----------------------------------------------
     Modals
     ---------------------------------------------- */

  function openModal(type, data) {
    modal = { type: type, data: data || null };
    renderModal();
  }

  function closeModal() {
    if (modal && modal.type === "rules") return;
    modal = null;
    renderModal();
  }

  function openConfirm(options) {
    pendingConfirm = options.onConfirm || null;
    modal = {
      type: "confirm",
      data: {
        title: options.title,
        body: options.body,
        confirmLabel: options.confirmLabel || t("common.confirm"),
        cancelLabel: options.cancelLabel || t("common.cancel"),
        danger: Boolean(options.danger)
      }
    };
    renderModal();
  }

  function renderModal() {
    if (!modalRoot) return;
    if (!modal) {
      modalRoot.innerHTML = "";
      document.body.classList.remove("is-modal-open");
      return;
    }
    document.body.classList.add("is-modal-open");
    var content = "";
    var mandatory = modal.type === "rules";
    var size = modal.type === "map" || modal.type === "timeline" || modal.type === "resources" || modal.type === "news" ? "vc-modal--wide" : "";
    if (modal.type === "rules") content = renderRulesModalContent();
    else if (modal.type === "pause") content = renderPauseModalContent();
    else if (modal.type === "team") content = renderTeamModalContent();
    else if (modal.type === "map") content = renderMapModalContent();
    else if (modal.type === "timeline") content = renderTimelineModalContent();
    else if (modal.type === "news") content = renderNewsModalContent();
    else if (modal.type === "resources") content = renderResourcesModalContent();
    else if (modal.type === "notifications") content = renderNotificationsModalContent();
    else if (modal.type === "confirm") content = renderConfirmModalContent();
    modalRoot.innerHTML =
      '<div class="vc-modal-backdrop' + (mandatory ? " is-mandatory" : "") + '" data-modal-backdrop="' + (mandatory ? "0" : "1") + '">' +
        '<div class="vc-modal ' + size + (mandatory ? " vc-modal--mandatory" : "") + '" role="dialog" aria-modal="true" aria-labelledby="vc-modal-title">' +
          (mandatory ? "" : '<button type="button" class="vc-modal__close" data-modal-action="close" aria-label="' + esc(t("a11y.close")) + '">' + icon("close") + '</button>') +
          content +
        '</div>' +
      '</div>';
    if (modal.type === "resources") {
      if (!contingencyDraft) contingencyDraft = { verification: 0, analysis: 0, communication: 0, monitoring: 0, outreach: 0 };
      updateContingencyUI();
    }
  }

  function modalHeader(kicker, title, subtitle) {
    return '<header class="vc-modal__head"><span class="sim-label">' + esc(t("brand.simulationLong")) + '</span><p class="vc-panel-kicker">' + esc(kicker) + '</p><h2 id="vc-modal-title">' + esc(title) + '</h2>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : "") + '</header>';
  }

  function renderRulesModalContent() {
    return modalHeader(t("rules.kicker"), t("rules.title"), t("rules.subtitle")) +
      '<div class="rules-lang"><span>' + esc(t("rules.languageNote")) + '</span><div class="vc-lang" role="group" aria-label="' + esc(t("a11y.language")) + '"><button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "en", " is-active") + '" data-lang="en" aria-pressed="' + (window.VCLang.getLang() === "en") + '">EN</button><button type="button" class="vc-lang__btn' + classIf(window.VCLang.getLang() === "ru", " is-active") + '" data-lang="ru" aria-pressed="' + (window.VCLang.getLang() === "ru") + '">RU</button></div></div>' +
      '<div class="rules-list">' + window.VCData.rules.map(function (rule) {
        return '<article class="rule-card"><span class="rule-card__num">' + String(rule.n).padStart(2, "0") + '</span><div><strong class="rule-card__en">' + esc(rule.enTitle) + '</strong><p class="rule-card__en">' + esc(rule.en) + '</p><strong class="rule-card__ru">' + esc(rule.ruTitle) + '</strong><p class="rule-card__ru">' + esc(rule.ru) + '</p></div></article>';
      }).join("") + '</div>' +
      '<div class="rules-footer">' +
        '<span class="rules-note">' + icon("warning") + esc(t("rules.simulation")) + '</span>' +
        '<label class="vc-check"><input type="checkbox" data-input="rules-checkbox"' + (rulesCheckbox ? " checked" : "") + ' /><span>' + esc(t("rules.checkbox")) + '</span></label>' +
        '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="start-game"' + (rulesCheckbox ? "" : " disabled") + '>' + icon("play") + '<span>' + esc(t("rules.start")) + '</span></button>' +
        '<p class="vc-micro">' + esc(t("rules.startLocked")) + '</p>' +
      '</div>';
  }

  function renderPauseModalContent() {
    return modalHeader(t("nav.pause"), t("pause.title"), t("pause.subtitle")) +
      '<div class="pause-panel">' +
        '<p>' + esc(t("pause.note")) + '</p>' +
        '<div class="pause-panel__actions">' +
          '<button type="button" class="vc-btn vc-btn--primary" data-action="resume-game">' + icon("play") + '<span>' + esc(t("pause.resume")) + '</span></button>' +
          '<button type="button" class="vc-btn vc-btn--ghost" data-modal-action="team">' + esc(t("pause.team")) + '</button>' +
          '<button type="button" class="vc-btn vc-btn--danger-ghost" data-action="reset-game">' + esc(t("pause.reset")) + '</button>' +
        '</div>' +
      '</div>';
  }

  function renderTeamModalContent() {
    var roster = state.profile.participants.map(function (name, index) {
      return '<li><span class="roster-index">' + String(index + 1).padStart(2, "0") + '</span><strong>' + esc(name) + '</strong></li>';
    }).join("");
    var cpi = window.VCEngine.getCpi(state);
    return modalHeader(t("nav.team"), t("profile.title"), t("profile.subtitle")) +
      '<div class="modal-team">' +
        '<div class="modal-team__main"><span class="vc-panel-kicker">' + esc(t("profile.team")) + '</span><strong>' + esc(state.profile.name) + '</strong><span class="vc-panel-kicker">' + esc(t("profile.registered")) + '</span><span>' + esc(window.VCLang.formatDate(state.profile.registeredAt)) + '</span><span class="vc-panel-kicker">' + esc(t("profile.count")) + '</span><span>' + state.profile.participants.length + '</span><span class="vc-panel-kicker">' + esc(t("hud.cpi")) + '</span><span>' + cpi.total + ' / 1000</span></div>' +
        '<div class="modal-team__roster"><span class="vc-panel-kicker">' + esc(t("profile.roster")) + '</span><ol>' + roster + '</ol></div>' +
      '</div>' +
      '<div class="modal-actions"><button type="button" class="vc-btn vc-btn--ghost" data-action="open-reset">' + icon("reset") + '<span>' + esc(t("profile.reset")) + '</span></button></div>';
  }

  function mapNodes() {
    var meta = window.VCData.getEventMeta("e4");
    return meta ? meta.event.nodes : [];
  }

  function mapEdges() {
    var record = state.events.e4;
    if (record && record.draft && Array.isArray(record.draft.edges) && record.draft.edges.length) return record.draft.edges;
    return [];
  }

  function renderMapModalContent() {
    var nodes = mapNodes();
    var edges = mapEdges();
    var positions = networkPositions();
    var selected = mapSelectedNode;
    var visibleTypes = mapFilter === "all" ? ["original", "amplifier", "audience", "independent"] : mapFilter === "independent" ? ["independent"] : ["amplifier", "original", "audience"];
    var lines = edges.map(function (edge) {
      var from = positions[edge[0]];
      var to = positions[edge[1]];
      if (!from || !to) return "";
      return '<line x1="' + from.x + '" y1="' + from.y + '" x2="' + to.x + '" y2="' + to.y + '" class="network-edge" marker-end="url(#vc-arrow-modal)"></line>';
    }).join("");
    var selectedNode = nodes.find(function (node) { return node.id === selected; });
    return modalHeader(t("map.kicker"), t("map.title"), t("map.subtitle")) +
      '<div class="map-toolbar">' +
        '<div class="map-filters">' +
          '<button type="button" class="map-filter' + classIf(mapFilter === "all", " is-active") + '" data-modal-action="map-filter" data-filter="all">' + esc(t("map.filterAll")) + '</button>' +
          '<button type="button" class="map-filter' + classIf(mapFilter === "amplification", " is-active") + '" data-modal-action="map-filter" data-filter="amplification">' + esc(t("map.filterAmplification")) + '</button>' +
          '<button type="button" class="map-filter' + classIf(mapFilter === "independent", " is-active") + '" data-modal-action="map-filter" data-filter="independent">' + esc(t("map.filterIndependent")) + '</button>' +
        '</div>' +
        '<span class="map-virality">' + esc(t("map.virality")) + ': <strong>' + state.metrics.virality + '</strong></span>' +
      '</div>' +
      '<div class="map-layout">' +
        '<div class="network-canvas network-canvas--modal">' +
          '<svg class="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="vc-arrow-modal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="currentColor"></path></marker></defs>' + lines + '</svg>' +
          nodes.filter(function (node) { return visibleTypes.indexOf(node.type) >= 0; }).map(function (node) {
            var pos = positions[node.id];
            return '<button type="button" class="network-node network-node--' + esc(node.type) + classIf(selected === node.id, " is-selected") + '" style="left:' + pos.x + '%;top:' + pos.y + '%" data-modal-action="map-node" data-node="' + esc(node.id) + '"><span class="network-node__type">' + esc(pick(node.label)) + '</span><strong>' + esc(pick(node.name)) + '</strong></button>';
          }).join("") +
        '</div>' +
        '<aside class="map-info">' +
          '<span class="vc-panel-kicker">' + esc(t("map.nodeInfo")) + '</span>' +
          (selectedNode ? '<strong>' + esc(pick(selectedNode.name)) + '</strong><span class="map-info__type">' + esc(pick(selectedNode.label)) + '</span><p>' + esc(pick(selectedNode.desc)) + '</p>' : '<p class="vc-empty-line">' + esc(t("map.noSelection")) + '</p>') +
          '<div class="map-legend"><span><i class="is-original"></i>' + esc(t("map.legendOriginal")) + '</span><span><i class="is-amplifier"></i>' + esc(t("map.legendAmplifier")) + '</span><span><i class="is-audience"></i>' + esc(t("map.legendAudience")) + '</span><span><i class="is-independent"></i>' + esc(t("map.legendIndependent")) + '</span></div>' +
          '<p class="workspace-note">' + esc(t("map.ethicalNote")) + '</p>' +
        '</aside>' +
      '</div>' +
      '<p class="vc-micro">' + esc(t("map.notice")) + '</p>';
  }

  function renderTimelineModalContent() {
    var signals = window.VCData.getLevel(1).events.find(function (event) { return event.id === "e2"; }).events;
    var decisions = state.decisions.slice().reverse();
    var chronologyReady = state.events.e2 && state.events.e2.status === "complete";
    return modalHeader(t("timeline.kicker"), t("timeline.title"), t("timeline.subtitle")) +
      '<div class="timeline-tabs"><button type="button" class="timeline-tab' + classIf(timelineTab === "signals", " is-active") + '" data-modal-action="timeline-tab" data-tab="signals">' + esc(t("timeline.signals")) + '</button><button type="button" class="timeline-tab' + classIf(timelineTab === "decisions", " is-active") + '" data-modal-action="timeline-tab" data-tab="decisions">' + esc(t("timeline.decisions")) + '</button></div>' +
      (timelineTab === "signals"
        ? (chronologyReady
          ? '<ol class="modal-timeline">' + signals.map(function (item) { return '<li><span class="modal-timeline__time">' + esc(item.time) + '</span><span class="modal-timeline__dot"></span><div><strong>' + esc(pick(item.text)) + '</strong><span>' + esc(pick(item.detail)) + '</span></div></li>'; }).join("") + '</ol>'
          : '<div class="locked-timeline"><span class="locked-timeline__mark">' + icon("lock") + '</span><strong>' + esc(t("event.correctOrder")) + '</strong><p>' + esc(t("event.timelineHint")) + '</p></div>')
        : '<div class="modal-decisions">' + (decisions.length ? decisions.map(function (decision) {
            var event = window.VCData.getEvent(decision.eventId);
            var meta = window.VCData.getEventMeta(decision.eventId);
            return '<article class="modal-decision"><div><span class="vc-panel-kicker">L' + (meta ? meta.level.id : "—") + ' · ' + esc(window.VCLang.formatDate(decision.at)) + '</span><strong>' + esc(event ? pick(event.title) : decision.eventId) + '</strong><p>' + esc(window.VCEngine.describeDecision(state, decision.eventId)) + '</p></div><div class="modal-decision__impact">' + ((state.events[decision.eventId] && state.events[decision.eventId].result) ? (state.events[decision.eventId].result.appliedImpacts || []).map(function (item) {
              var sign = item.delta > 0 ? "+" : "";
              return '<span class="impact-chip ' + (item.key === "virality" ? (item.delta < 0 ? "is-good" : "is-bad") : (item.delta > 0 ? "is-good" : "is-bad")) + '">' + esc(t("dashboard." + item.key)) + ' ' + sign + item.delta + '</span>';
            }).join("") : '<span class="vc-empty-line">' + esc(t("timeline.noImpact")) + '</span>') + '</div></article>';
          }).join("") : '<p class="vc-empty-line">' + esc(t("timeline.noDecisions")) + '</p>') + '</div>');
  }

  function newsTimesVisible() {
    return Boolean(state.events.e2 && state.events.e2.status === "complete");
  }

  function isNewsUnlocked(item) {
    if (!item) return false;
    if (item.level < state.currentLevel) return true;
    if (item.level > state.currentLevel) return false;
    return item.eventIndex <= state.currentEventIndex;
  }

  function newsMatchesFilter(item) {
    if (newsFilter === "all") return true;
    if (newsFilter === "official") return item.type === "official";
    if (newsFilter === "media") return item.type === "media";
    if (newsFilter === "social") return item.type === "social";
    if (newsFilter === "field") return item.type === "clinic" || item.type === "lab";
    if (newsFilter === "desk") return item.type === "update";
    return true;
  }

  function renderNewsModalContent() {
    var timesVisible = newsTimesVisible();
    var allNews = window.VCData.news || [];
    var visible = allNews.filter(isNewsUnlocked).filter(newsMatchesFilter);
    var items = visible.slice();
    if (timesVisible && newsSort === "timeline") {
      items.sort(function (a, b) { return String(a.time || "").localeCompare(String(b.time || "")); });
    } else {
      items.reverse();
    }
    var filters = [
      { id: "all", key: "news.filter.all" },
      { id: "official", key: "news.filter.official" },
      { id: "media", key: "news.filter.media" },
      { id: "social", key: "news.filter.social" },
      { id: "field", key: "news.filter.field" },
      { id: "desk", key: "news.filter.desk" }
    ];
    return modalHeader(t("news.kicker"), t("news.title"), t("news.subtitle")) +
      '<div class="news-toolbar">' +
        '<div class="news-filters">' +
          filters.map(function (filter) {
            return '<button type="button" class="news-filter' + classIf(newsFilter === filter.id, " is-active") + '" data-modal-action="news-filter" data-filter="' + esc(filter.id) + '">' + esc(t(filter.key)) + '</button>';
          }).join("") +
        '</div>' +
        '<div class="news-sort">' +
          '<button type="button" class="news-sort__btn' + classIf(newsSort === "latest", " is-active") + '" data-modal-action="news-sort" data-sort="latest">' + esc(t("news.sort.latest")) + '</button>' +
          '<button type="button" class="news-sort__btn' + classIf(newsSort === "timeline", " is-active") + '" data-modal-action="news-sort" data-sort="timeline"' + (timesVisible ? "" : " disabled") + '>' + esc(t("news.sort.timeline")) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="news-meta">' +
        '<span>' + esc(t("news.count", { n: items.length })) + '</span>' +
        '<span>' + esc(t("news.note")) + '</span>' +
      '</div>' +
      '<div class="news-timeline-note' + (timesVisible ? " is-open" : "") + '">' +
        icon(timesVisible ? "check" : "lock") +
        '<span>' + esc(t(timesVisible ? "news.timelineUnlocked" : "news.timelineLocked")) + '</span>' +
      '</div>' +
      '<div class="news-feed">' +
        (items.length ? items.map(function (item, index) {
          return '<article class="news-card news-card--' + esc(item.type) + (index === 0 ? " is-latest" : "") + '">' +
            '<div class="news-card__top">' +
              '<span class="news-type news-type--' + esc(item.type) + '">' + esc(t("news.type." + item.type)) + '</span>' +
              (timesVisible ? '<time class="news-time">' + esc(item.time) + '</time>' : '<span class="news-time is-hidden">' + esc(t("news.timeHidden")) + '</span>') +
              (index === 0 ? '<span class="news-latest">' + esc(t("news.latest")) + '</span>' : "") +
            '</div>' +
            '<h3>' + esc(pick(item.headline)) + '</h3>' +
            '<p>' + esc(pick(item.excerpt)) + '</p>' +
            '<footer><span class="news-source">' + esc(pick(item.source)) + '</span><span class="news-public-tag">' + esc(t("news.publicFeed")) + '</span></footer>' +
          '</article>';
        }).join("") : '<div class="news-empty">' + icon("news") + '<span>' + esc(t("news.empty")) + '</span></div>') +
      '</div>';
  }

  function renderResourcesModalContent() {
    var remaining = window.VCEngine.getBudgetRemaining(state);
    var areas = ["verification", "analysis", "communication", "monitoring", "outreach"];
    var byArea = state.budget.byArea;
    var maxArea = Math.max.apply(null, areas.map(function (area) { return byArea[area] || 0; }).concat([1]));
    var cap = Math.min(window.VCData.game.contingencyCap, remaining);
    var total = contingencyDraft ? Object.keys(contingencyDraft).reduce(function (sum, key) { return sum + (Number(contingencyDraft[key]) || 0); }, 0) : 0;
    return modalHeader(t("resources.kicker"), t("resources.title"), t("resources.subtitle")) +
      '<div class="resources-summary">' +
        '<div><span class="vc-panel-kicker">' + esc(t("resources.total")) + '</span><strong>' + money(state.budget.total) + '</strong></div>' +
        '<div><span class="vc-panel-kicker">' + esc(t("resources.spent")) + '</span><strong>' + money(state.budget.spent) + '</strong></div>' +
        '<div><span class="vc-panel-kicker">' + esc(t("resources.left")) + '</span><strong>' + money(remaining) + '</strong></div>' +
      '</div>' +
      '<div class="resources-grid">' +
        '<section class="resources-area">' +
          '<span class="vc-panel-kicker">' + esc(t("resources.byArea")) + '</span>' +
          areas.map(function (area) {
            return '<div class="area-row"><span>' + esc(t("resources." + area)) + '</span><div class="area-bar"><i style="width:' + ((byArea[area] || 0) / maxArea) * 100 + '%"></i></div><strong>' + money(byArea[area] || 0) + '</strong></div>';
          }).join("") +
        '</section>' +
        '<section class="resources-contingency">' +
          '<span class="vc-panel-kicker">' + esc(t("resources.contingency")) + '</span>' +
          (state.phase === "complete" || window.VCEngine.allLevelsCompleted(state)
            ? '<p class="vc-empty-line">' + esc(t("resources.contingencyLocked")) + '</p>'
            : state.budget.contingencyUsed
            ? '<p class="vc-empty-line">' + esc(t("resources.contingencyUsed")) + '</p>'
            : '<p class="workspace-note">' + esc(t("resources.contingencyHint")) + '</p>' +
              '<div class="contingency-sliders">' + areas.map(function (area) {
                return '<label class="contingency-row"><span>' + esc(t("resources." + area)) + '</span><input type="range" min="0" max="' + cap + '" step="250" value="' + (contingencyDraft ? contingencyDraft[area] : 0) + '" data-input="contingency" data-area="' + area + '" /><strong data-contingency-amount="' + area + '">' + money(contingencyDraft ? contingencyDraft[area] : 0) + '</strong></label>';
              }).join("") + '</div>' +
              '<div class="contingency-total"><span>' + esc(t("common.total")) + '</span><strong id="contingency-total">' + money(total) + '</strong><span class="vc-micro">' + esc(t("resources.contingencyCap")) + ': ' + money(cap) + '</span></div>' +
              '<div class="vc-budget-warning' + (total > cap ? " is-visible" : "") + '" id="contingency-warning">' + esc(t("resources.contingencyExcess")) + '</div>' +
              '<p class="vc-micro">' + esc(t("resources.contingencyWarning")) + '</p>' +
              '<button type="button" class="vc-btn vc-btn--primary" data-action="apply-contingency">' + icon("resources") + '<span>' + esc(t("resources.contingencyApply")) + '</span></button>') +
        '</section>' +
      '</div>' +
      '<section class="resources-ledger"><span class="vc-panel-kicker">' + esc(t("resources.ledger")) + '</span>' +
        (state.budget.ledger.length ? '<div class="report-table-wrap"><table class="report-table"><thead><tr><th>' + esc(t("resources.date")) + '</th><th>' + esc(t("resources.event")) + '</th><th>' + esc(t("resources.amount")) + '</th></tr></thead><tbody>' + state.budget.ledger.slice().reverse().map(function (entry) {
          return '<tr><td>' + esc(window.VCLang.formatDate(entry.at)) + '</td><td>' + esc(pick(entry.label)) + '</td><td class="report-num">' + money(entry.total) + '</td></tr>';
        }).join("") + '</tbody></table></div>' : '<p class="vc-empty-line">' + esc(t("resources.noLedger")) + '</p>') +
      '</section>';
  }

  function renderNotificationsModalContent() {
    var notes = state.notifications.slice().reverse();
    return modalHeader(t("notification.title"), t("notification.title"), t("common.autoSaved")) +
      '<div class="notification-list">' + (notes.length ? notes.map(function (note) {
        var text = window.VCEngine.getNotificationText(note);
        return '<article class="notification-row notification-row--' + esc(note.type) + '"><span class="notification-row__mark">' + icon(note.type === "control" ? "check" : note.type === "trust" || note.type === "resource" || note.type === "breaking" ? "warning" : "chip") + '</span><div><span class="notification-row__type">' + esc(t("notification." + note.type)) + '</span><strong>' + esc(text.title) + '</strong><p>' + esc(text.body) + '</p></div><time>' + esc(window.VCLang.formatDate(note.at)) + '</time></article>';
      }).join("") : '<p class="vc-empty-line">' + esc(t("notification.empty")) + '</p>') + '</div>';
  }

  function renderConfirmModalContent() {
    var data = modal.data;
    return '<div class="confirm-modal">' +
      '<span class="confirm-modal__mark">' + icon(data.danger ? "warning" : "check") + '</span>' +
      '<h2 id="vc-modal-title">' + esc(data.title) + '</h2>' +
      '<p>' + esc(data.body) + '</p>' +
      '<div class="confirm-modal__actions">' +
        '<button type="button" class="vc-btn vc-btn--ghost" data-modal-action="cancel">' + esc(data.cancelLabel) + '</button>' +
        '<button type="button" class="vc-btn ' + (data.danger ? "vc-btn--danger" : "vc-btn--primary") + '" data-modal-action="confirm">' + esc(data.confirmLabel) + '</button>' +
      '</div>' +
    '</div>';
  }

  function renderLevelIntro() {
    var level = window.VCData.getLevel(state.currentLevel);
    if (!level) return;
    var existing = document.getElementById("vc-level-intro");
    if (existing) existing.remove();
    var node = document.createElement("div");
    node.id = "vc-level-intro";
    node.className = "vc-overlay";
    node.innerHTML =
      '<div class="vc-overlay__card vc-levelintro">' +
        '<span class="sim-label">' + esc(t("brand.simulationLong")) + '</span>' +
        '<p class="vc-panel-kicker">' + esc(t("level.introKicker")) + '</p>' +
        '<span class="vc-levelintro__code">L' + level.id + '</span>' +
        '<h2>' + esc(pick(level.title)) + '</h2>' +
        '<p class="vc-levelintro__sub">' + esc(pick(level.subtitle)) + '</p>' +
        '<div class="vc-levelintro__objective"><span>' + esc(t("level.objective")) + '</span><p>' + esc(pick(level.objective)) + '</p></div>' +
        '<p class="vc-levelintro__brief">' + esc(pick(level.briefing)) + '</p>' +
        '<div class="vc-levelintro__events"><span class="vc-panel-kicker">' + esc(t("level.events")) + '</span>' + level.events.map(function (event, index) { return '<div><span>0' + (index + 1) + '</span><strong>' + esc(pick(event.title)) + '</strong></div>'; }).join("") + '</div>' +
        '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="deploy-level">' + icon("play") + '<span>' + esc(t("level.deploy")) + '</span></button>' +
      '</div>';
    document.body.appendChild(node);
  }

  function renderLevelComplete() {
    var existing = document.getElementById("vc-level-complete");
    if (existing) existing.remove();
    var level = window.VCData.getLevel(state.currentLevel);
    if (!level) return;
    var results = window.VCEngine.getLevelResults(state).find(function (item) { return item.id === state.currentLevel; });
    var node = document.createElement("div");
    node.id = "vc-level-complete";
    node.className = "vc-overlay vc-overlay--complete";
    node.innerHTML =
      '<div class="vc-overlay__card vc-levelcomplete">' +
        '<span class="sim-label">' + esc(t("brand.simulationLong")) + '</span>' +
        '<p class="vc-panel-kicker">' + esc(t("level.completedTitle")) + '</p>' +
        '<span class="vc-levelintro__code">L' + level.id + '</span>' +
        '<h2>' + esc(pick(level.title)) + '</h2>' +
        '<p class="vc-levelcomplete__body">' + esc(t("level.completedBody")) + '</p>' +
        '<div class="vc-levelcomplete__score"><span>' + esc(t("level.score")) + '</span><strong>' + (results ? results.points : 0) + ' / ' + (results ? results.maxPoints : 0) + '</strong></div>' +
        '<div class="vc-levelcomplete__metrics">' +
          metricPill("dashboard.virality", state.metrics.virality, "virality") +
          metricPill("dashboard.trust", state.metrics.trust, "trust") +
          metricPill("dashboard.accuracy", state.metrics.accuracy, "accuracy") +
          metricPill("dashboard.capacity", state.metrics.capacity, "capacity") +
        '</div>' +
        '<button type="button" class="vc-btn vc-btn--primary vc-btn--wide" data-action="continue-level">' + icon("arrow") + '<span>' + esc(state.currentLevel < 5 ? t("level.continue") : t("level.lastStage")) + '</span></button>' +
      '</div>';
    document.body.appendChild(node);
  }

  /* ----------------------------------------------
     Actions and interactions
     ---------------------------------------------- */

  function handleAction(action, target) {
    if (action !== "toggle-rail") {
      var openRail = document.getElementById("vc-rail");
      if (openRail) openRail.classList.remove("is-open");
    }
    switch (action) {
      case "register-continue": {
        if (!registrationValid()) {
          toast("trust", t("error.required"), t("registration.nameRequired"));
          render();
          return;
        }
        state.profile.name = state.profile.name.trim();
        state.profile.participants = state.profile.participants.map(function (name) { return name.trim(); });
        state.profile.registeredAt = new Date().toISOString();
        state.profileConfirmed = false;
        state.phase = "profile";
        ensureParticipantSlots();
        safeSave();
        render();
        return;
      }
      case "participant-step": {
        var dir = Number(target.getAttribute("data-dir")) || 0;
        var next = Math.max(1, Math.min(10, Number(state.profile.participantsCount) + dir));
        setParticipantCount(next);
        return;
      }
      case "confirm-team": {
        state.profileConfirmed = true;
        state.phase = "rules";
        rulesCheckbox = false;
        safeSave();
        render();
        openModal("rules");
        return;
      }
      case "edit-team": {
        state.phase = "registration";
        state.profileConfirmed = false;
        state.profile.registeredAt = null;
        safeSave();
        render();
        return;
      }
      case "start-game": {
        if (!rulesCheckbox) return;
        startGame();
        return;
      }
      case "go-center": {
        setScreen("center");
        render();
        return;
      }
      case "enter-event": {
        var enterEvent = getCurrentEvent();
        if (enterEvent) window.VCEngine.ensureEventState(state, enterEvent.id);
        setScreen("event");
        safeSave();
        render();
        return;
      }
      case "submit-event": {
        submitCurrentEvent();
        return;
      }
      case "next-event": {
        window.VCEngine.advanceAfterEvent(state);
        var nextEvent = getCurrentEvent();
        if (nextEvent) window.VCEngine.ensureEventState(state, nextEvent.id);
        setScreen("event");
        safeSave();
        render();
        return;
      }
      case "continue-level": {
        continueAfterLevel();
        return;
      }
      case "deploy-level": {
        state.levelIntroSeen[state.currentLevel] = true;
        var intro = document.getElementById("vc-level-intro");
        if (intro) intro.remove();
        safeSave();
        render();
        return;
      }
      case "reset-event": {
        openConfirm({
          title: t("modal.resetEventTitle"),
          body: t("modal.resetEventBody"),
          confirmLabel: t("common.reset"),
          danger: true,
          onConfirm: function () {
            var event = getCurrentEvent();
            if (!event) return;
            var rec = window.VCEngine.ensureEventState(state, event.id);
            if (rec.status === "complete") return;
            rec.draft = window.VCStorage.emptyDraftFor(event.type);
            rec.startedAt = new Date().toISOString();
            if (event.type === "timeline") rec.draft.order = window.VCEngine.shuffleForEvent(event.id, event.events.map(function (item) { return item.id; }));
            if (event.type === "evolution") rec.draft.order = window.VCEngine.shuffleForEvent(event.id, event.versions.map(function (item) { return item.id; }));
            if (event.type === "planner") rec.draft.order = window.VCEngine.shuffleForEvent(event.id, event.actions.map(function (item) { return item.id; }));
            if (event.type === "multicrisis") { rec.draft.order = window.VCEngine.shuffleForEvent(event.id, event.crises.map(function (item) { return item.id; })); event.crises.forEach(function (crisis) { rec.draft.allocations[crisis.id] = 0; }); }
            if (event.cap) { (event.items || event.tracks || event.crises || event.budgetAreas || []).forEach(function (item) { rec.draft.allocations[item.id] = 0; }); }
            selectedClassifyCard = null; selectedNetworkNode = null; selectedCaseEvidence = null; selectedReportTile = null;
            safeSave();
            closeModal();
            toast("system", t("toast.draftReset"));
            render();
          }
        });
        return;
      }
      case "toggle-rail": {
        var rail = document.getElementById("vc-rail");
        if (rail) rail.classList.toggle("is-open");
        return;
      }
      case "open-map": openModal("map"); return;
      case "open-timeline": openModal("timeline"); return;
      case "open-news": openModal("news"); return;
      case "open-resources": openModal("resources"); return;
      case "open-team": openModal("team"); return;
      case "open-notifications": openModal("notifications"); markNotificationsSeen(); render(); renderModal(); return;
      case "open-report": {
        if (state.phase === "complete" || window.VCEngine.allLevelsCompleted(state)) {
          if (state.phase !== "complete") {
            state.phase = "complete";
            state.completedAt = state.completedAt || new Date().toISOString();
            state.levelCompleteSeen[state.currentLevel] = true;
            state.finalReport = window.VCEngine.getFinalReportData(state);
          }
          state.ui.screen = "report";
          safeSave();
          render();
        } else {
          openConfirm({
            title: t("modal.earlyReportTitle"),
            body: t("modal.earlyReportBody"),
            confirmLabel: t("modal.earlyReportConfirm"),
            onConfirm: function () {
              state.ui.screen = "report";
              safeSave();
              closeModal();
              render();
            }
          });
        }
        return;
      }
      case "pause-game": {
        if (state.paused || state.phase === "complete") return;
        state.paused = true;
        state.pausedAt = new Date().toISOString();
        safeSave();
        openModal("pause");
        render();
        toast("system", t("toast.paused"));
        return;
      }
      case "resume-game": {
        if (state.paused) {
          if (state.pausedAt) {
            state.pausedMs = (state.pausedMs || 0) + (Date.now() - new Date(state.pausedAt).getTime());
          }
          state.paused = false;
          state.pausedAt = null;
          safeSave();
        }
        closeModal();
        render();
        toast("system", t("toast.resumed"));
        return;
      }
      case "resume-from-modal": closeModal(); return;
      case "reset-game": {
        openConfirm({
          title: t("modal.resetTitle"),
          body: t("error.resetConfirm"),
          confirmLabel: t("common.reset"),
          danger: true,
          onConfirm: function () {
            window.VCStorage.clear();
            state = window.VCStorage.createInitialState();
            modal = null;
            pendingConfirm = null;
            resetTransientUi();
            renderModal();
            render();
            toast("system", t("error.resetDone"));
          }
        });
        return;
      }
      case "open-reset": {
        openConfirm({
          title: t("modal.resetTitle"),
          body: t("error.resetConfirm"),
          confirmLabel: t("common.reset"),
          danger: true,
          onConfirm: function () {
            window.VCStorage.clear();
            state = window.VCStorage.createInitialState();
            modal = null;
            pendingConfirm = null;
            resetTransientUi();
            renderModal();
            render();
            toast("system", t("error.resetDone"));
          }
        });
        return;
      }
      case "assign-category": {
        if (selectedClassifyCard) assignClassifyCard(selectedClassifyCard, target.getAttribute("data-category"));
        return;
      }
      case "assign-inbox": {
        if (selectedClassifyCard) assignClassifyCard(selectedClassifyCard, "inbox");
        return;
      }
      case "timeline-move": {
        var event = getCurrentEvent();
        if (!event) return;
        var rec = window.VCEngine.ensureEventState(state, event.id);
        moveOrder(rec.draft.order, Number(target.getAttribute("data-index")), Number(target.getAttribute("data-dir")));
        safeSave(); render(); return;
      }
      case "evolution-move": {
        var event2 = getCurrentEvent();
        if (!event2) return;
        var rec2 = window.VCEngine.ensureEventState(state, event2.id);
        moveOrder(rec2.draft.order, Number(target.getAttribute("data-index")), Number(target.getAttribute("data-dir")));
        safeSave(); render(); return;
      }
      case "planner-move": {
        var event3 = getCurrentEvent();
        if (!event3) return;
        var rec3 = window.VCEngine.ensureEventState(state, event3.id);
        moveOrder(rec3.draft.order, Number(target.getAttribute("data-index")), Number(target.getAttribute("data-dir")));
        safeSave(); render(); return;
      }
      case "multicrisis-move": {
        var event4 = getCurrentEvent();
        if (!event4) return;
        var rec4 = window.VCEngine.ensureEventState(state, event4.id);
        moveOrder(rec4.draft.order, Number(target.getAttribute("data-index")), Number(target.getAttribute("data-dir")));
        safeSave(); render(); return;
      }
      case "network-remove": {
        var event5 = getCurrentEvent();
        if (!event5) return;
        var rec5 = window.VCEngine.ensureEventState(state, event5.id);
        var from = target.getAttribute("data-from");
        var to = target.getAttribute("data-to");
        rec5.draft.edges = (rec5.draft.edges || []).filter(function (edge) { return !(edge[0] === from && edge[1] === to); });
        safeSave(); render(); return;
      }
      case "case-unlink": {
        var event6 = getCurrentEvent();
        if (!event6) return;
        var rec6 = window.VCEngine.ensureEventState(state, event6.id);
        var claimId = target.getAttribute("data-claim");
        var evidenceId = target.getAttribute("data-evidence");
        rec6.draft.links[claimId] = (rec6.draft.links[claimId] || []).filter(function (id) { return id !== evidenceId; });
        safeSave(); render(); return;
      }
      case "report-remove": {
        var event7 = getCurrentEvent();
        if (!event7) return;
        var rec7 = window.VCEngine.ensureEventState(state, event7.id);
        var tileId = target.getAttribute("data-tile");
        delete rec7.draft.placements[tileId];
        safeSave(); render(); return;
      }
      case "safety-check": {
        var event8 = getCurrentEvent();
        if (!event8) return;
        var rec8 = window.VCEngine.ensureEventState(state, event8.id);
        showStatementSafety(event8, rec8.draft);
        return;
      }
      case "compose-statement": {
        var event9 = getCurrentEvent();
        if (!event9) return;
        var rec9 = window.VCEngine.ensureEventState(state, event9.id);
        rec9.draft.text = statementCompose(event9, rec9.draft.choices || {});
        safeSave(); render(); return;
      }
      case "apply-contingency": {
        applyContingencyAction();
        return;
      }
      case "download-csv": {
        if (window.VCReport.downloadCsv(state)) toast("system", t("report.exported"));
        else toast("trust", t("error.export"));
        return;
      }
      case "download-json": {
        if (window.VCReport.downloadJson(state)) toast("system", t("report.exported"));
        else toast("trust", t("error.export"));
        return;
      }
      case "print-report": {
        window.VCReport.printReport();
        return;
      }
      default:
        return;
    }
  }

  function setParticipantCount(next) {
    ensureParticipantSlots();
    var count = Math.max(1, Math.min(10, Number(next) || 1));
    while (state.profile.participants.length < count) state.profile.participants.push("");
    if (state.profile.participants.length > count) state.profile.participants = state.profile.participants.slice(0, count);
    state.profile.participantsCount = count;
    safeSave();
    render();
  }

  function startGame() {
    state.rulesAccepted = true;
    state.rulesAcceptedAt = new Date().toISOString();
    state.phase = "playing";
    state.startedAt = new Date().toISOString();
    state.completedAt = null;
    state.paused = false;
    state.pausedAt = null;
    state.pausedMs = 0;
    state.currentLevel = 1;
    state.currentEventIndex = 0;
    state.levelIntroSeen = {};
    state.levelCompleteSeen = {};
    state.events = {};
    state.decisions = [];
    state.impactLog = [];
    state.notifications = [];
    state.lastDeltas = {};
    state.levelSnapshots = {};
    state.metrics = Object.assign({}, window.VCData.game.initialMetrics);
    state.initialMetrics = Object.assign({}, window.VCData.game.initialMetrics);
    state.budget = {
      total: window.VCData.game.initialBudget,
      spent: 0,
      byArea: { verification: 0, analysis: 0, communication: 0, monitoring: 0, outreach: 0 },
      ledger: [],
      contingencyUsed: false,
      contingencyAllocations: null
    };
    state.ui = { screen: "center" };
    resetTransientUi();
    addNotification("system", "notification.levelStart", "notification.levelStartBody", { n: 1 }, "level-start:1", null);
    safeSave();
    modal = null;
    renderModal();
    render();
    toast("system", t("toast.gameStarted"), t("brand.slogan"));
  }

  function submitCurrentEvent() {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    if (rec.status === "complete") return;
    var validation = validateWorkspace(event, rec.draft);
    if (validation) {
      toast("trust", t("event.submitLocked"), validation);
      return;
    }
    var response = window.VCEngine.submitEvent(state, event.id, rec.draft);
    if (response.status !== "ok") {
      toast("trust", t("error.generic"), t(response.errorKey || "error.generic"));
      return;
    }
    setScreen("event");
    safeSave();
    render();
    notifyToasts(response.notifications);
    if (window.VCEngine.levelCompleted(state, state.currentLevel)) {
      // The level complete overlay is rendered by renderApp.
      setTimeout(function () {
        var overlay = document.getElementById("vc-level-complete");
        if (overlay) overlay.classList.add("is-in");
      }, 30);
    }
  }

  function validateWorkspace(event, draft) {
    switch (event.type) {
      case "classify":
        if (Object.keys(draft.assignments || {}).length < event.items.length) return t("event.classifyHint");
        return null;
      case "timeline":
        if (!Array.isArray(draft.order) || draft.order.length !== event.events.length) return t("event.timelineHint");
        return null;
      case "allocation":
      case "monitoring":
      case "channels":
      case "multicrisis": {
        var v = window.VCEngine.validateAllocation(state, event, draft);
        if (!v.ok) return t(v.errorKey, { amount: money(v.excess || 0) });
        return null;
      }
      case "network":
        if (!Array.isArray(draft.edges) || !draft.edges.length) return t("event.networkHint");
        return null;
      case "evolution":
        if (!Array.isArray(draft.order) || draft.order.length !== event.versions.length) return t("event.evolutionHint");
        if (!Array.isArray(draft.signals) || !draft.signals.length) return t("event.evolutionSignals");
        return null;
      case "caseboard":
        if (event.claims.some(function (claim) { return !draft.statuses || !draft.statuses[claim.id]; })) return t("event.caseStatus");
        return null;
      case "reportbuilder": {
        var placed = Object.keys(draft.placements || {}).length;
        var required = event.sections.length * event.slotsPerSection;
        if (placed < required) return t("event.reportHint");
        return null;
      }
      case "statement":
        if (event.sections.some(function (section) { return !draft.choices || !draft.choices[section.id]; })) return t("event.statementHint");
        if (!draft.text || draft.text.trim().length < event.minChars) return t("event.safetyNeedLength", { n: event.minChars });
        return null;
      case "planner":
        if (!Array.isArray(draft.order) || draft.order.length !== event.actions.length) return t("event.plannerHint");
        if (event.actions.some(function (action) { return !draft.roles || !draft.roles[action.id]; })) return t("event.plannerRole");
        return null;
      case "update":
        if (!draft.correction) return t("event.updateCorrection");
        if (!draft.priority) return t("event.updatePriority");
        return null;
      case "finalbuilder": {
        if (event.sections.some(function (section) { return !draft.plan || !(draft.plan[section.id] || []).length; })) return t("event.finalMin");
        var v2 = window.VCEngine.validateAllocation(state, event, draft);
        if (!v2.ok) return t(v2.errorKey, { amount: money(v2.excess || 0) });
        return null;
      }
      default:
        return null;
    }
  }

  function continueAfterLevel() {
    var result = window.VCEngine.advanceAfterLevel(state);
    var overlay = document.getElementById("vc-level-complete");
    if (overlay) overlay.remove();
    if (result.status === "complete") {
      state.phase = "complete";
      state.completedAt = state.completedAt || new Date().toISOString();
      state.ui.screen = "report";
      state.finalReport = window.VCEngine.getFinalReportData(state);
      safeSave();
      render();
      toast("control", t("toast.reportReady"));
    } else {
      state.ui.screen = "center";
      state.levelIntroSeen[state.currentLevel] = false;
      var nextLevelEvent = getCurrentEvent();
      if (nextLevelEvent) window.VCEngine.ensureEventState(state, nextLevelEvent.id);
      addNotification("system", "notification.levelStart", "notification.levelStartBody", { n: state.currentLevel }, "level-start:" + state.currentLevel, null);
      safeSave();
      render();
      toast("system", t("toast.levelUnlocked"));
    }
  }

  function moveOrder(order, index, dir) {
    if (!Array.isArray(order)) return order;
    var next = index + dir;
    if (next < 0 || next >= order.length) return order;
    var tmp = order[index];
    order[index] = order[next];
    order[next] = tmp;
    return order;
  }

  function showStatementSafety(event, draft) {
    var panel = document.getElementById("statement-safety");
    if (!panel) return;
    var text = (draft.text || "").toLowerCase();
    var phrases = (event.riskPhrases.en || []).concat(event.riskPhrases.ru || []);
    var found = phrases.filter(function (phrase) { return text.indexOf(phrase.toLowerCase()) >= 0; });
    var missing = event.sections.filter(function (section) { return !draft.choices || !draft.choices[section.id]; });
    if (!draft.text || draft.text.trim().length < event.minChars) {
      panel.className = "statement-safety is-bad";
      panel.innerHTML = '<span>' + icon("warning") + esc(t("event.safetyNeedLength", { n: event.minChars })) + '</span>';
      draft.safetyRun = true;
      scheduleSave();
      return;
    }
    if (!found.length && !missing.length) {
      panel.className = "statement-safety is-good";
      panel.innerHTML = '<span>' + icon("check") + esc(t("event.safetyOk")) + '</span>';
    } else {
      panel.className = "statement-safety is-bad";
      panel.innerHTML = '<span>' + icon("warning") + esc(t("event.safetyWarnings")) + '</span><ul>' +
        found.map(function (phrase) { return '<li>' + esc(t("event.statementRisk")) + ': “' + esc(phrase) + '”</li>'; }).join("") +
        missing.map(function (section) { return '<li>' + esc(t("event.statementMissing")) + ': ' + esc(pick(section.label)) + '</li>'; }).join("") +
        '</ul>';
    }
    draft.safetyRun = true;
    scheduleSave();
  }

  function applyContingencyAction() {
    if (!contingencyDraft) return;
    var response = window.VCEngine.applyContingency(state, contingencyDraft);
    if (response.status !== "ok") {
      toast("trust", t("error.required"), t(response.errorKey || "error.generic"));
      return;
    }
    safeSave();
    toast("system", t("resources.contingencyDone"));
    contingencyDraft = null;
    render();
    renderModal();
  }

  /* ----------------------------------------------
     Delegated events
     ---------------------------------------------- */

  function handleClick(event) {
    var langButton = event.target.closest("[data-lang]");
    if (langButton) {
      var lang = langButton.getAttribute("data-lang");
      if (lang !== window.VCLang.getLang()) {
        window.VCLang.setLang(lang);
      }
      return;
    }
    var modalAction = event.target.closest("[data-modal-action]");
    if (modalAction) {
      var ma = modalAction.getAttribute("data-modal-action");
      if (ma === "close") { closeModal(); return; }
      if (ma === "cancel") { pendingConfirm = null; closeModal(); return; }
      if (ma === "confirm") {
        var callback = pendingConfirm;
        pendingConfirm = null;
        modal = null;
        renderModal();
        if (callback) callback();
        return;
      }
      if (ma === "team") { openModal("team"); return; }
      if (ma === "map-filter") { mapFilter = modalAction.getAttribute("data-filter"); renderModal(); return; }
      if (ma === "map-node") { mapSelectedNode = modalAction.getAttribute("data-node"); renderModal(); return; }
      if (ma === "timeline-tab") { timelineTab = modalAction.getAttribute("data-tab"); renderModal(); return; }
      if (ma === "news-filter") { newsFilter = modalAction.getAttribute("data-filter"); renderModal(); return; }
      if (ma === "news-sort") { newsSort = modalAction.getAttribute("data-sort"); renderModal(); return; }
      return;
    }
    var backdrop = event.target.closest("[data-modal-backdrop]");
    if (backdrop && event.target === backdrop && backdrop.getAttribute("data-modal-backdrop") === "1") {
      closeModal();
      return;
    }
    var actionNode = event.target.closest("[data-action]");
    if (actionNode) {
      handleAction(actionNode.getAttribute("data-action"), actionNode);
      return;
    }
    var classifyCard = event.target.closest("[data-classify-card]");
    if (classifyCard) {
      var id = classifyCard.getAttribute("data-classify-card");
      selectedClassifyCard = selectedClassifyCard === id ? null : id;
      render();
      return;
    }
    var dropCategory = event.target.closest("[data-drop-zone]");
    if (dropCategory && selectedClassifyCard) {
      assignClassifyCard(selectedClassifyCard, dropCategory.getAttribute("data-drop-zone"));
      return;
    }
    var timelineCard = event.target.closest("[data-drag-type='timeline']");
    if (timelineCard && !event.target.closest("button")) {
      return;
    }
    var networkNode = event.target.closest("[data-network-node]");
    if (networkNode) {
      var nodeId = networkNode.getAttribute("data-network-node");
      if (!selectedNetworkNode) {
        selectedNetworkNode = nodeId;
      } else if (selectedNetworkNode === nodeId) {
        selectedNetworkNode = null;
      } else {
        var ev = getCurrentEvent();
        if (ev) {
          var rec = window.VCEngine.ensureEventState(state, ev.id);
          var edge = [selectedNetworkNode, nodeId];
          var exists = (rec.draft.edges || []).some(function (item) { return item[0] === edge[0] && item[1] === edge[1]; });
          if (!exists) rec.draft.edges = (rec.draft.edges || []).concat([edge]);
          selectedNetworkNode = null;
          safeSave();
        }
      }
      render();
      return;
    }
    var caseStatus = event.target.closest("[data-case-status]");
    if (caseStatus) {
      var ev2 = getCurrentEvent();
      if (ev2) {
        var rec2 = window.VCEngine.ensureEventState(state, ev2.id);
        rec2.draft.statuses[caseStatus.getAttribute("data-claim-id")] = caseStatus.getAttribute("data-case-status");
        safeSave(); render();
      }
      return;
    }
    var caseEvidence = event.target.closest("[data-case-evidence]");
    if (caseEvidence) {
      var eid = caseEvidence.getAttribute("data-case-evidence");
      selectedCaseEvidence = selectedCaseEvidence === eid ? null : eid;
      render();
      return;
    }
    var linkClaim = event.target.closest("[data-case-link-claim]");
    if (linkClaim && selectedCaseEvidence) {
      linkEvidence(linkClaim.getAttribute("data-case-link-claim"), selectedCaseEvidence);
      return;
    }
    var reportTile = event.target.closest("[data-report-tile]");
    if (reportTile) {
      selectedReportTile = selectedReportTile === reportTile.getAttribute("data-report-tile") ? null : reportTile.getAttribute("data-report-tile");
      render();
      return;
    }
    var reportSlot = event.target.closest("[data-report-slot]");
    if (reportSlot && selectedReportTile) {
      placeReportTile(reportSlot.getAttribute("data-report-slot"), selectedReportTile);
      return;
    }
    var statementOption = event.target.closest("[data-statement-option]");
    if (statementOption) {
      chooseStatementOption(statementOption.getAttribute("data-statement-option"));
      return;
    }
    var signalChip = event.target.closest("[data-evolution-signal]");
    if (signalChip) {
      toggleEvolutionSignal(signalChip.getAttribute("data-evolution-signal"));
      return;
    }
    var revision = event.target.closest("[data-revision]");
    if (revision) {
      toggleRevision(revision.getAttribute("data-revision"));
      return;
    }
    var correction = event.target.closest("[data-correction]");
    if (correction) {
      chooseCorrection(correction.getAttribute("data-correction"));
      return;
    }
    var priority = event.target.closest("[data-priority]");
    if (priority) {
      choosePriority(priority.getAttribute("data-priority"));
      return;
    }
    var finalOption = event.target.closest("[data-final-option]");
    if (finalOption) {
      toggleFinalOption(finalOption.getAttribute("data-final-option"));
      return;
    }
  }

  function assignClassifyCard(cardId, category) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    if (category === "inbox") delete rec.draft.assignments[cardId];
    else rec.draft.assignments[cardId] = category;
    selectedClassifyCard = null;
    safeSave();
    render();
  }

  function linkEvidence(claimId, evidenceId) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    var list = rec.draft.links[claimId] || [];
    if (list.indexOf(evidenceId) < 0) list.push(evidenceId);
    rec.draft.links[claimId] = list;
    if (evidenceId === "e8") rec.draft.links[claimId] = ["e8"];
    selectedCaseEvidence = null;
    safeSave();
    render();
  }

  function placeReportTile(sectionId, tileId) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    var placedInSection = event.tiles.filter(function (tile) { return rec.draft.placements[tile.id] === sectionId; }).length;
    if (placedInSection >= event.slotsPerSection) {
      toast("trust", t("event.reportSections"), t("event.reportUsed"));
      return;
    }
    rec.draft.placements[tileId] = sectionId;
    selectedReportTile = null;
    safeSave();
    render();
  }

  function chooseStatementOption(value) {
    var parts = value.split(":");
    var sectionId = parts[0];
    var optionId = parts[1];
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    rec.draft.choices[sectionId] = optionId;
    rec.draft.text = statementCompose(event, rec.draft.choices);
    safeSave();
    render();
  }

  function toggleEvolutionSignal(id) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    var list = rec.draft.signals || [];
    if (list.indexOf(id) >= 0) rec.draft.signals = list.filter(function (item) { return item !== id; });
    else rec.draft.signals = list.concat([id]);
    safeSave();
    render();
  }

  function toggleRevision(id) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    var list = rec.draft.revisions || [];
    if (list.indexOf(id) >= 0) rec.draft.revisions = list.filter(function (item) { return item !== id; });
    else rec.draft.revisions = list.concat([id]);
    safeSave();
    render();
  }

  function chooseCorrection(id) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    var correction = event.corrections.find(function (item) { return item.id === id; });
    if (correction && correction.cost > window.VCEngine.getBudgetRemaining(state)) {
      toast("trust", t("event.updateCorrection"), t("event.budgetExcess", { amount: money(correction.cost - window.VCEngine.getBudgetRemaining(state)) }));
      return;
    }
    rec.draft.correction = id;
    safeSave();
    render();
  }

  function choosePriority(id) {
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    rec.draft.priority = id;
    safeSave();
    render();
  }

  function toggleFinalOption(value) {
    var parts = value.split(":");
    var sectionId = parts[0];
    var optionId = parts[1];
    var event = getCurrentEvent();
    if (!event) return;
    var rec = window.VCEngine.ensureEventState(state, event.id);
    var list = rec.draft.plan[sectionId] || [];
    if (list.indexOf(optionId) >= 0) rec.draft.plan[sectionId] = list.filter(function (id) { return id !== optionId; });
    else if (list.length >= 2) {
      toast("trust", t("event.finalSelect", { n: 2 }), t("event.finalSectionEmpty"));
      return;
    } else {
      rec.draft.plan[sectionId] = list.concat([optionId]);
    }
    safeSave();
    render();
  }

  function handleInput(event) {
    var input = event.target;
    var kind = input.getAttribute("data-input");
    if (!kind) return;
    if (kind === "team-name") {
      state.profile.name = input.value;
      scheduleSave();
      updateRegistrationButton();
      return;
    }
    if (kind === "participant") {
      var index = Number(input.getAttribute("data-index"));
      state.profile.participants[index] = input.value;
      scheduleSave();
      updateRegistrationButton();
      return;
    }
    if (kind === "participant-count") {
      setParticipantCount(input.value);
      return;
    }
    if (kind === "rules-checkbox") {
      rulesCheckbox = input.checked;
      var startBtn = document.querySelector('[data-action="start-game"]');
      if (startBtn) startBtn.disabled = !rulesCheckbox;
      return;
    }
    if (kind === "allocation") {
      var eventId = input.getAttribute("data-event-id");
      var itemId = input.getAttribute("data-item-id");
      var event = window.VCData.getEvent(eventId);
      if (!event) return;
      var rec = window.VCEngine.ensureEventState(state, event.id);
      rec.draft.allocations[itemId] = Number(input.value) || 0;
      safeSave();
      updateAllocationUI(event, rec.draft, input);
      return;
    }
    if (kind === "contingency") {
      var area = input.getAttribute("data-area");
      contingencyDraft[area] = Number(input.value) || 0;
      updateContingencyUI();
      return;
    }
    if (kind === "statement-text") {
      var ev = getCurrentEvent();
      if (!ev) return;
      var rec2 = window.VCEngine.ensureEventState(state, ev.id);
      rec2.draft.text = input.value;
      var count = document.getElementById("statement-count");
      if (count) count.textContent = input.value.length + " / " + ev.minChars;
      scheduleSave();
      return;
    }
    if (kind === "report-note") {
      var ev2 = getCurrentEvent();
      if (!ev2) return;
      var rec3 = window.VCEngine.ensureEventState(state, ev2.id);
      rec3.draft.note = input.value;
      scheduleSave();
      return;
    }
  }

  function handleChange(event) {
    var input = event.target;
    var roleAction = input.getAttribute("data-role-action");
    if (roleAction) {
      var ev = getCurrentEvent();
      if (!ev) return;
      var rec = window.VCEngine.ensureEventState(state, ev.id);
      rec.draft.roles[roleAction] = input.value;
      safeSave();
      return;
    }
  }

  function updateRegistrationButton() {
    var button = document.querySelector('[data-action="register-continue"]');
    if (!button) return;
    var valid = registrationValid();
    button.disabled = !valid;
    var errors = registrationErrors();
    var existing = document.querySelector(".vc-form-error");
    if (existing) existing.remove();
    if (errors.duplicate) {
      var message = document.createElement("p");
      message.className = "vc-form-error";
      message.textContent = t("registration.duplicateNames");
      button.parentNode.insertBefore(message, button);
    }
  }

  function updateAllocationUI(event, draft, input) {
    var items = event.items || event.tracks || event.crises || event.budgetAreas || [];
    var cap = Math.min(event.cap || 0, window.VCEngine.getBudgetRemaining(state));
    var total = allocationTotal(draft, items);
    var totalNode = document.getElementById("alloc-total");
    var leftNode = document.getElementById("alloc-left");
    var percentNode = document.getElementById("alloc-percent");
    var warning = document.getElementById("alloc-warning");
    if (totalNode) totalNode.textContent = money(total);
    if (leftNode) leftNode.textContent = money(Math.max(0, cap - total));
    if (percentNode) percentNode.textContent = (cap ? Math.round((total / cap) * 100) : 0) + "%";
    if (warning) {
      warning.textContent = t("event.budgetExcess", { amount: money(Math.max(0, total - cap)) });
      warning.classList.toggle("is-visible", total > cap);
    }
    items.forEach(function (item) {
      var value = Number(draft.allocations[item.id]) || 0;
      var amountNode = document.querySelector('[data-alloc-amount="' + item.id + '"]');
      var shareNode = document.querySelector('[data-alloc-share="' + item.id + '"]');
      if (amountNode) amountNode.textContent = money(value);
      if (shareNode) shareNode.textContent = (total ? Math.round((value / total) * 100) : 0) + "%";
      var projection = document.querySelector('[data-alloc-projection="' + item.id + '"]');
      if (projection && item.targetPct) projection.textContent = t("event.percentShare") + ": " + (total ? Math.round((value / total) * 100) : 0) + "%";
      var channelReach = document.querySelector('[data-channel-reach="' + item.id + '"]');
      if (channelReach && item.reach) {
        var share = total ? value / total : 0;
        channelReach.textContent = num(Math.round(item.reach * (0.25 + share * 2.2)));
      }
    });
    var monitorTotal = document.getElementById("monitor-total");
    var monitorCoverage = document.getElementById("monitor-coverage");
    if (monitorTotal) monitorTotal.textContent = money(total);
    if (monitorCoverage) monitorCoverage.textContent = (cap ? Math.round((total / cap) * 100) : 0) + "%";
    var finalBudgetTotal = document.getElementById("final-budget-total");
    if (finalBudgetTotal) finalBudgetTotal.textContent = money(total) + " / " + money(cap);
    if (event.id === "e15") {
      var budgetSet = total > 0 ? 1 : 0;
      var completedSections = event.sections.filter(function (section) {
        return (draft.plan && draft.plan[section.id] && draft.plan[section.id].length) > 0;
      }).length;
      var completedElements = completedSections + budgetSet;
      var readinessCount = document.getElementById("final-readiness-count");
      var readinessBar = document.getElementById("final-readiness-bar");
      var readinessMeta = document.getElementById("final-readiness-meta");
      if (readinessCount) readinessCount.textContent = completedElements + " / 8";
      if (readinessBar) readinessBar.style.width = (completedElements / 8) * 100 + "%";
      if (readinessMeta) {
        readinessMeta.textContent = planSelections(draft) + " / " + (event.sections.length * 2) + " " + t("common.selected") + " · " + (budgetSet ? t("common.ready") : "—");
      }
    }
  }

  function updateContingencyUI() {
    if (!contingencyDraft) return;
    var cap = Math.min(window.VCData.game.contingencyCap, window.VCEngine.getBudgetRemaining(state));
    var total = Object.keys(contingencyDraft).reduce(function (sum, key) { return sum + (Number(contingencyDraft[key]) || 0); }, 0);
    Object.keys(contingencyDraft).forEach(function (area) {
      var node = document.querySelector('[data-contingency-amount="' + area + '"]');
      if (node) node.textContent = money(contingencyDraft[area] || 0);
    });
    var totalNode = document.getElementById("contingency-total");
    var warning = document.getElementById("contingency-warning");
    if (totalNode) totalNode.textContent = money(total);
    if (warning) warning.classList.toggle("is-visible", total > cap);
  }

  function handleKeydown(event) {
    if (event.key === "Escape" && modal) {
      if (modal.type === "rules") {
        event.preventDefault();
        return;
      }
      closeModal();
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-classify-card]")) {
      event.preventDefault();
      event.target.click();
    }
  }

  function handleDragStart(event) {
    var node = event.target.closest("[draggable='true']");
    if (!node) return;
    var type = node.getAttribute("data-drag-type");
    var id = node.getAttribute("data-drag-id") || node.getAttribute("data-classify-card") || node.getAttribute("data-report-tile") || "";
    var index = node.getAttribute("data-drag-index");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", JSON.stringify({ type: type, id: id, index: index }));
  }

  function handleDragOver(event) {
    var zone = event.target.closest("[data-drop-type], [data-drop-zone], [data-drop-report], [data-drop-claim]");
    if (zone) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      zone.classList.add("is-dragover");
    }
  }

  function handleDragLeave(event) {
    var zone = event.target.closest("[data-drop-type], [data-drop-zone], [data-drop-report], [data-drop-claim]");
    if (zone) zone.classList.remove("is-dragover");
  }

  function handleDrop(event) {
    var zone = event.target.closest("[data-drop-type], [data-drop-zone], [data-drop-report], [data-drop-claim]");
    if (!zone) return;
    event.preventDefault();
    zone.classList.remove("is-dragover");
    var payload;
    try {
      payload = JSON.parse(event.dataTransfer.getData("text/plain"));
    } catch (error) {
      return;
    }
    var eventData = getCurrentEvent();
    if (!eventData) return;
    var rec = window.VCEngine.ensureEventState(state, eventData.id);
    if (zone.hasAttribute("data-drop-zone")) {
      if (payload.type === "classify") assignClassifyCard(payload.id, zone.getAttribute("data-drop-zone"));
      return;
    }
    if (zone.hasAttribute("data-drop-report") && payload.id) {
      placeReportTile(zone.getAttribute("data-drop-report"), payload.id);
      return;
    }
    if (zone.hasAttribute("data-drop-claim") && payload.id) {
      if (payload.type === "evidence") linkEvidence(zone.getAttribute("data-drop-claim"), payload.id);
      return;
    }
    if (zone.hasAttribute("data-drop-index") && payload.index !== undefined && payload.type === "timeline") {
      reorderByIndex(rec.draft.order, Number(payload.index), Number(zone.getAttribute("data-drop-index")));
      safeSave(); render(); return;
    }
    if (zone.getAttribute("data-drop-type") === "evolution" && payload.type === "evolution" && payload.index !== undefined) {
      reorderByIndex(rec.draft.order, Number(payload.index), Number(zone.getAttribute("data-drop-index") || payload.index));
      safeSave(); render(); return;
    }
    if (zone.getAttribute("data-drop-type") === "planner" && payload.type === "planner" && payload.index !== undefined) {
      reorderByIndex(rec.draft.order, Number(payload.index), Number(zone.getAttribute("data-drop-index") || payload.index));
      safeSave(); render(); return;
    }
    if (zone.getAttribute("data-drop-type") === "multicrisis" && payload.type === "multicrisis" && payload.index !== undefined) {
      reorderByIndex(rec.draft.order, Number(payload.index), Number(zone.getAttribute("data-drop-index") || payload.index));
      safeSave(); render(); return;
    }
    if (zone.getAttribute("data-drop-type") === "report" && payload.id) {
      placeReportTile(zone.getAttribute("data-drop-report"), payload.id);
    }
  }

  function reorderByIndex(list, from, to) {
    if (!Array.isArray(list)) return list;
    if (from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
    var item = list.splice(from, 1)[0];
    list.splice(to, 0, item);
    return list;
  }

  function init() {
    root = document.getElementById("vc-root");
    modalRoot = document.getElementById("vc-modal-root");
    toastRoot = document.getElementById("vc-toast-root");
    var loaded = window.VCStorage.load();
    if (loaded.status === "ok") {
      state = loaded.state;
    } else if (loaded.status === "error" || loaded.status === "unavailable") {
      bootError = loaded;
      state = window.VCStorage.createInitialState();
    } else {
      state = window.VCStorage.createInitialState();
    }
    if (!window.VCStorage.available) {
      bootError = { status: "unavailable" };
    }
    if (state.phase === "playing" && !state.ui) state.ui = { screen: "center" };
    if (state.phase === "playing" && getScreen() === "event") {
      var event = getCurrentEvent();
      if (!event) state.ui.screen = "center";
      else window.VCEngine.ensureEventState(state, event.id);
      safeSave();
    }
    render();
    if (bootError && bootError.status === "unavailable") {
      toast("resource", t("error.storage"), t("error.storageWrite"));
    } else if (bootError && bootError.status === "error") {
      toast("trust", t("error.storageRead"), t("error.storageRead"));
    }
    document.addEventListener("click", handleClick);
    document.addEventListener("input", handleInput);
    document.addEventListener("change", handleChange);
    document.addEventListener("keydown", handleKeydown);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("dragleave", handleDragLeave);
    document.addEventListener("drop", handleDrop);
    document.addEventListener("vc:languagechange", function () {
      render();
      if (modal) renderModal();
    });
    document.addEventListener("vc:storageerror", function () {
      toast("resource", t("error.storageWrite"));
    });
    window.addEventListener("beforeunload", function () {
      if (state) safeSave();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
