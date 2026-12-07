/* FAKE NEWS: DIGITAL ARCADE - THE TRUTH HUNTERS game engine.
   Renders the registration, rules, mission, scoring, profile, reports and exports.
   One team plays one game with five levels and fifteen challenges. */
(function () {
  "use strict";

  const SELF_SHARE = { weak: 0, good: 0.6, excellent: 1 };
  const CORRECT_SHARE = 0.7;
  const ARGUMENT_SHARE = 0.3;

  function escapeHtml(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function charLength(value) {
    return Array.from(String(value || "")).length;
  }

  function trimmedLength(value) {
    return charLength(String(value || "").trim());
  }

  function optionLetter(index) {
    return ["A", "B", "C", "D"][index] || "?";
  }

  function percent(value, total) {
    if (!total) return 0;
    return Math.max(0, Math.min(100, Math.round((value / total) * 100)));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function safeFilename(value) {
    return String(value || "team")
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 60) || "team";
  }

  function isDate(value) {
    return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
  }

  function validateConfig(config) {
    if (!config || config.gameId !== "truth") return "Invalid game configuration.";
    if (!Array.isArray(config.levels) || config.levels.length !== 5) return "Game must contain five levels.";
    const ids = new Set();
    for (let l = 0; l < config.levels.length; l += 1) {
      const level = config.levels[l];
      if (!level.title || !level.description || !level.title.en || !level.title.ru) return "A level is missing bilingual copy.";
      if (!Number.isFinite(level.xp) || level.xp <= 0) return "A level has an invalid XP value.";
      if (!Array.isArray(level.tasks) || level.tasks.length !== 3) return "Each level must contain exactly three tasks.";
      for (let t = 0; t < level.tasks.length; t += 1) {
        const task = level.tasks[t];
        if (!task.id || ids.has(task.id)) return "Task IDs must be unique.";
        ids.add(task.id);
        if (!task.title || !task.context || !task.question || !task.explanation) return "A task is missing content.";
        if (!task.materials || !task.materials.en || !task.materials.ru) return "A task is missing materials.";
        if (!Array.isArray(task.options) || task.options.length !== 4) return "Every task must contain exactly four options.";
        if (!Number.isInteger(task.correct) || task.correct < 0 || task.correct > 3) return "A task has an invalid correct answer.";
        if (!Array.isArray(task.feedback) || task.feedback.length !== 4) return "Every task needs feedback for all four options.";
        for (let o = 0; o < task.options.length; o += 1) {
          if (!task.options[o].en || !task.options[o].ru) return "An answer option is missing a translation.";
          if (!task.feedback[o] || !task.feedback[o].en || !task.feedback[o].ru) return "An option feedback is missing a translation.";
        }
      }
    }
    if (ids.size !== 15) return "The game must contain exactly fifteen tasks.";
    const totalXp = config.levels.reduce(function (sum, level) { return sum + level.xp; }, 0);
    if (totalXp !== 1000) return "Level XP must total exactly 1000.";
    return null;
  }

  const engine = {
    config: null,
    root: null,
    state: null,
    loadError: null,
    storageUnavailable: false,
    registrationDraft: null,
    regError: "",
    activeTaskId: null,
    reviewTaskId: null,
    modal: null,
    pendingSelf: {},
    levelCompleteData: null,
    rulesChecked: false,
    scrollToResult: false,
    draftTimer: null,
    storageToastShown: false,
    toastTimers: [],

    init: function (config) {
      this.config = config;
      this.root = document.getElementById("game-root");
      if (!this.root) return;
      document.body.classList.add(config.themeClass || "theme-a");
      document.body.setAttribute("data-game", config.gameId);

      const configError = validateConfig(config);
      if (configError) {
        this.loadError = configError;
        this.renderError();
        return;
      }

      this.assignTaskXp();
      this.diversifyOptions();
      this.bindEvents();
      this.loadState();
      this.render();
    },

    assignTaskXp: function () {
      this.config.levels.forEach(function (level) {
        const count = level.tasks.length;
        const custom = Array.isArray(level.taskXp) && level.taskXp.length === count
          ? level.taskXp
          : null;
        const customTotal = custom ? custom.reduce(function (sum, value) { return sum + value; }, 0) : 0;
        if (custom && customTotal === level.xp) {
          level.tasks.forEach(function (task, index) { task.xp = custom[index]; });
          return;
        }
        const base = Math.floor(level.xp / count);
        let remainder = level.xp - base * count;
        level.tasks.forEach(function (task) {
          const extra = remainder > 0 ? 1 : 0;
          remainder -= extra;
          task.xp = base + extra;
        });
      });
    },

    diversifyOptions: function () {
      /* Correct answers are written in the source in the clearest order.
         They are then rotated deterministically so that every answer position
         appears across the mission and a simple "always B" strategy fails. */
      const targets = [2, 0, 3, 1, 0, 2, 1, 3, 2, 3, 0, 1, 1, 2, 3];
      let index = 0;
      this.config.levels.forEach(function (level) {
        level.tasks.forEach(function (task) {
          const desired = targets[index % targets.length];
          index += 1;
          const offset = (task.correct - desired + 4) % 4;
          if (offset === 0) return;
          const options = task.options.slice();
          const feedback = task.feedback.slice();
          task.options = options.map(function (_, i) { return options[(i + offset) % 4]; });
          task.feedback = feedback.map(function (_, i) { return feedback[(i + offset) % 4]; });
          task.correct = desired;
        });
      });
    },

    allTasks: function () {
      return this.config.levels.reduce(function (list, level) {
        return list.concat(level.tasks.map(function (task) {
          return { task: task, level: level };
        }));
      }, []);
    },

    taskById: function (id) {
      const found = this.allTasks().find(function (entry) { return entry.task.id === id; });
      return found || null;
    },

    levelByNumber: function (number) {
      return this.config.levels.find(function (level) { return level.number === number; }) || null;
    },

    bindEvents: function () {
      const self = this;
      this.root.addEventListener("click", function (event) { self.handleClick(event); });
      this.root.addEventListener("submit", function (event) { self.handleSubmit(event); });
      this.root.addEventListener("change", function (event) { self.handleChange(event); });
      this.root.addEventListener("input", function (event) { self.handleInput(event); });

      document.addEventListener("app:languagechange", function () {
        self.captureTransientInputs();
        self.render();
      });

      document.addEventListener("app:storageerror", function () {
        if (!self.storageToastShown) {
          self.storageToastShown = true;
          self.toast(I18n.t("game.storageError"), "error");
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || !self.modal) return;
        if (self.modal.type === "rules") return;
        self.modal = null;
        self.render();
      });
    },

    loadState: function () {
      const loaded = AppStorage.loadTeam(this.config.gameId);
      if (loaded.status === "empty") {
        this.state = null;
        return;
      }
      if (loaded.status === "unavailable") {
        this.storageUnavailable = true;
        this.state = null;
        return;
      }
      if (loaded.status === "error") {
        this.loadError = loaded.error;
        this.state = null;
        return;
      }
      this.state = loaded.state;
      this.storageUnavailable = false;

      if (this.state.rulesAccepted) {
        this.state.profileConfirmed = true;
      }

      const integrity = this.integrityCheck(this.state);
      if (integrity) {
        this.state = null;
        this.loadError = integrity;
        return;
      }

      const before = this.state.xp;
      this.recalculateXp();
      if (this.state.xp !== before) this.persist(true);
    },

    integrityCheck: function (state) {
      const known = new Set(this.allTasks().map(function (entry) { return entry.task.id; }));
      const answerIds = Object.keys(state.answers);
      for (let i = 0; i < answerIds.length; i += 1) {
        if (!known.has(answerIds[i])) return "An unknown task is present in the saved answers.";
        const found = this.taskById(answerIds[i]);
        if (found && found.level.number > state.currentLevel) return "A saved answer belongs to a future level.";
        const answer = state.answers[answerIds[i]];
        if (answer.optionIndex > 3) return "A saved answer has an invalid option.";
      }
      return null;
    },

    recalculateXp: function () {
      let total = 0;
      const answers = this.state.answers;
      Object.keys(answers).forEach(function (id) {
        total += Math.max(0, Number(answers[id].awarded) || 0);
      });
      this.state.xp = clamp(Math.round(total), 0, 1000);
    },

    persist: function (immediate) {
      if (!this.state) return false;
      if (this.storageUnavailable) return false;
      if (this.draftTimer) {
        clearTimeout(this.draftTimer);
        this.draftTimer = null;
      }
      const ok = AppStorage.saveTeam(this.config.gameId, this.state);
      if (!ok && !this.storageToastShown) {
        this.storageToastShown = true;
        this.toast(I18n.t("game.storageError"), "error");
      }
      if (ok && immediate) {
        this.storageToastShown = false;
      }
      return ok;
    },

    persistDraftSoon: function () {
      const self = this;
      if (this.draftTimer) clearTimeout(this.draftTimer);
      this.draftTimer = setTimeout(function () {
        self.draftTimer = null;
        if (self.state) AppStorage.saveTeam(self.config.gameId, self.state);
      }, 350);
    },

    render: function () {
      if (!this.root) return;
      if (this.loadError) {
        this.renderError();
        return;
      }
      document.body.classList.remove("is-error-view");
      document.title = this.config.documentTitle || "FAKE NEWS: DIGITAL ARCADE";
      if (!this.state) {
        this.renderRegistration();
        return;
      }
      if (!this.state.profileConfirmed) {
        this.renderConfirmation();
        return;
      }
      if (!this.state.rulesAccepted) {
        this.renderGame();
        return;
      }
      if (this.state.gameComplete) {
        if (this.levelCompleteData && this.levelCompleteData.isFinal) {
          this.renderGame();
        } else {
          this.renderFinal();
        }
        return;
      }
      this.renderGame();
    },

    /* ------------------------------------------------------------
       SHARED UI
       ------------------------------------------------------------ */

    langSwitch: function () {
      const lang = I18n.getLang();
      return '<div class="lang-switch" role="group" aria-label="' + escapeHtml(I18n.t("a11y.language")) + '">' +
        '<button type="button" class="lang-switch__btn ' + (lang === "en" ? "is-active" : "") + '" data-lang="en" aria-pressed="' + (lang === "en") + '">EN</button>' +
        '<button type="button" class="lang-switch__btn ' + (lang === "ru" ? "is-active" : "") + '" data-lang="ru" aria-pressed="' + (lang === "ru") + '">RU</button>' +
        '</div>';
    },

    brand: function () {
      return '<a class="brand" href="index.html" aria-label="Fake News: Digital Arcade — home">' +
        '<span class="brand__mark" aria-hidden="true"><span>FN</span></span>' +
        '<span class="brand__copy"><strong>FAKE NEWS</strong><small>DIGITAL ARCADE</small></span>' +
        '</a>';
    },

    miniHeader: function () {
      return '<header class="game-topbar game-topbar--simple">' +
        this.brand() +
        '<div class="game-topbar__game"><span>' + escapeHtml(this.config.gameLabel) + '</span><strong>' + escapeHtml(I18n.localize(this.config.teamName)) + '</strong></div>' +
        '<div class="topbar-tools">' + this.langSwitch() +
          '<a class="btn btn--tiny btn--ghost" href="index.html">' + escapeHtml(I18n.t("game.topHome")) + '</a>' +
        '</div>' +
      '</header>';
    },

    gameHeader: function (level, task) {
      const current = level ? I18n.t("game.level", { n: String(level.number).padStart(2, "0") }) : I18n.t("final.statusCompleted");
      let taskMeta = "";
      if (level && task) {
        const taskIndex = level.tasks.findIndex(function (item) { return item.id === task.id; });
        taskMeta = '<small>' + escapeHtml(I18n.t("game.taskShort", { n: taskIndex + 1, total: level.tasks.length })) + '</small>';
      }
      const overall = this.overallProgress();
      return '<header class="game-topbar">' +
        this.brand() +
        '<div class="game-topbar__team">' +
          '<span class="game-topbar__label">' + escapeHtml(this.config.gameLabel) + '</span>' +
          '<strong title="' + escapeHtml(this.state.profile.name) + '">' + escapeHtml(this.state.profile.name) + '</strong>' +
          '<small>' + escapeHtml(I18n.t("game.participantCount", { n: this.state.profile.participants.length })) + ' · ' + escapeHtml(I18n.localize(this.config.teamName)) + '</small>' +
        '</div>' +
        '<div class="game-topbar__level"><span>' + escapeHtml(I18n.t("game.currentLevel")) + '</span><strong>' + escapeHtml(current) + '</strong>' + taskMeta + '</div>' +
        '<div class="topbar-tools">' +
          '<span class="topbar-xp" title="' + escapeHtml(I18n.t("game.currentXp")) + '"><strong>' + this.state.xp + '</strong><small>XP</small></span>' +
          this.langSwitch() +
          '<button type="button" class="btn btn--tiny btn--ghost" data-action="open-profile">' + escapeHtml(I18n.t("game.profile")) + '</button>' +
          '<a class="btn btn--tiny btn--ghost btn--home" href="index.html">' + escapeHtml(I18n.t("game.topHome")) + '</a>' +
        '</div>' +
        '<div class="game-topbar__meter" aria-hidden="true"><span style="width:' + overall + '%"></span></div>' +
      '</header>';
    },

    toast: function (message, type) {
      let stack = document.getElementById("toast-stack");
      if (!stack) {
        stack = document.createElement("div");
        stack.id = "toast-stack";
        stack.className = "toast-stack";
        document.body.appendChild(stack);
      }
      const node = document.createElement("div");
      node.className = "toast" + (type === "error" ? " toast--error" : type === "success" ? " toast--success" : "");
      node.setAttribute("role", "status");
      node.textContent = message;
      stack.appendChild(node);
      window.requestAnimationFrame(function () { node.classList.add("is-visible"); });
      const timer = window.setTimeout(function () {
        node.classList.remove("is-visible");
        window.setTimeout(function () { node.remove(); }, 260);
      }, 3400);
      this.toastTimers.push(timer);
    },

    captureTransientInputs: function () {
      if (!this.state) {
        if (!this.loadError) this.captureRegistrationDraft();
        return;
      }
      if (this.modal && this.modal.type === "edit") {
        const count = Number(document.getElementById("edit-count") ? document.getElementById("edit-count").value : this.modal.count);
        const names = [];
        for (let i = 0; i < 10; i += 1) {
          const input = document.getElementById("edit-participant-" + i);
          if (input) names.push(input.value);
        }
        const nameInput = document.getElementById("edit-team-name");
        this.modal = {
          type: "edit",
          count: clamp(count, 1, 10),
          names: names,
          name: nameInput ? nameInput.value : this.modal.name
        };
      }
    },

    captureRegistrationDraft: function () {
      const nameInput = document.getElementById("registration-name");
      const countInput = document.getElementById("registration-count");
      if (!nameInput && !countInput) return;
      const count = countInput ? clamp(Number(countInput.value) || 3, 1, 10) : (this.registrationDraft ? this.registrationDraft.count : 3);
      const names = [];
      for (let i = 0; i < 10; i += 1) {
        const input = document.getElementById("registration-participant-" + i);
        if (input) names.push(input.value);
      }
      while (names.length < count) names.push("");
      this.registrationDraft = {
        name: nameInput ? nameInput.value : (this.registrationDraft ? this.registrationDraft.name : ""),
        count: count,
        participants: names.slice(0, count)
      };
    },

    ensureRegistrationDraft: function () {
      if (!this.registrationDraft) {
        this.registrationDraft = { name: "", count: 3, participants: ["", "", ""] };
      }
      this.registrationDraft.count = clamp(Number(this.registrationDraft.count) || 3, 1, 10);
      while (this.registrationDraft.participants.length < this.registrationDraft.count) {
        this.registrationDraft.participants.push("");
      }
      this.registrationDraft.participants = this.registrationDraft.participants.slice(0, this.registrationDraft.count);
    },

    /* ------------------------------------------------------------
       REGISTRATION
       ------------------------------------------------------------ */

    renderRegistration: function () {
      this.ensureRegistrationDraft();
      const draft = this.registrationDraft;
      const defaultName = I18n.localize(this.config.defaultTeamName);
      let participantFields = "";
      for (let i = 0; i < draft.count; i += 1) {
        participantFields += '<label class="field field--participant">' +
          '<span class="field__label">' + escapeHtml(I18n.t("reg.participant", { n: i + 1 })) + '</span>' +
          '<input class="input" id="registration-participant-' + i + '" data-reg-participant="' + i + '" type="text" maxlength="80" autocomplete="off" value="' + escapeHtml(draft.participants[i] || "") + '" placeholder="' + escapeHtml(I18n.t("reg.participantPlaceholder")) + '" required>' +
        '</label>';
      }

      const rosterWarning = this.storageUnavailable
        ? '<div class="notice notice--warning"><strong>' + escapeHtml(I18n.t("error.storageTitle")) + '</strong><span>' + escapeHtml(I18n.t("reg.storageWarning")) + '</span></div>'
        : '';
      const errorBlock = this.regError
        ? '<div class="form-error" role="alert">' + escapeHtml(this.regError) + '</div>'
        : '';
      const registrationReady = Boolean(
        String(draft.name || "").trim() &&
        draft.participants.length === draft.count &&
        draft.participants.every(function (name) { return String(name || "").trim(); })
      );

      this.root.innerHTML = this.miniHeader() +
        '<main class="registration-page">' +
          '<section class="registration-intro">' +
            '<p class="eyebrow">' + escapeHtml(this.config.gameLabel) + ' // ' + escapeHtml(I18n.t("reg.slotNote", { game: this.config.gameId })) + '</p>' +
            '<h1>' + escapeHtml(I18n.localize(this.config.teamName)) + '</h1>' +
            '<p class="registration-intro__lead">' + escapeHtml(I18n.localize(this.config.description)) + '</p>' +
            '<div class="registration-intro__mission"><span>' + escapeHtml(I18n.t("common.level")) + ' 05</span><span>1000 XP</span><span>' + this.allTasks().length + ' ' + escapeHtml(I18n.t("game.completedTasks")) + '</span></div>' +
            '<ul class="check-list">' +
              '<li>' + escapeHtml(I18n.localize(this.config.levels[0].description)) + '</li>' +
              '<li>' + escapeHtml(I18n.t("reg.lead")) + '</li>' +
              '<li>' + escapeHtml(I18n.t("rules.3.text")) + '</li>' +
            '</ul>' +
            '<div class="registration-intro__badge"><span aria-hidden="true">///</span> ' + escapeHtml(I18n.t("game.simulation")) + '</div>' +
          '</section>' +
          '<section class="panel registration-panel">' +
            '<p class="panel__kicker">' + escapeHtml(I18n.t("reg.kicker")) + '</p>' +
            '<h2>' + escapeHtml(I18n.t("reg.title")) + '</h2>' +
            '<p class="panel__lead">' + escapeHtml(I18n.t("reg.lead")) + '</p>' +
            rosterWarning +
            '<form id="registration-form" novalidate>' +
              '<div class="field">' +
                '<div class="field__row"><label class="field__label" for="registration-name">' + escapeHtml(I18n.t("reg.teamName")) + ' <em>' + escapeHtml(I18n.t("common.required")) + '</em></label><button type="button" class="text-button" data-action="use-default-name">' + escapeHtml(I18n.t("reg.defaultName")) + '</button></div>' +
                '<input class="input input--large" id="registration-name" type="text" maxlength="60" autocomplete="organization" value="' + escapeHtml(draft.name) + '" placeholder="' + escapeHtml(I18n.t("reg.teamNamePlaceholder")) + '" required>' +
                '<p class="field__hint">' + escapeHtml(I18n.t("reg.defaultHint", { name: defaultName })) + '</p>' +
              '</div>' +
              '<div class="field">' +
                '<label class="field__label" for="registration-count">' + escapeHtml(I18n.t("reg.participantCount")) + '</label>' +
                '<select class="select" id="registration-count">' + this.countOptions(draft.count) + '</select>' +
                '<p class="field__hint">' + escapeHtml(I18n.t("reg.participantRange")) + '</p>' +
              '</div>' +
              '<div class="roster-fields">' +
                '<div class="roster-fields__head"><span>' + escapeHtml(I18n.t("reg.roster")) + '</span><small>' + escapeHtml(I18n.t("reg.participantHint")) + '</small></div>' +
                participantFields +
              '</div>' +
              errorBlock +
              '<button class="btn btn--primary btn--block btn--large" type="submit" id="registration-submit"' + (registrationReady ? "" : " disabled") + '>' +
                '<span>' + escapeHtml(I18n.t("reg.submit")) + '</span><span aria-hidden="true">→</span>' +
              '</button>' +
              '<p class="field__hint" id="registration-hint">' + escapeHtml(I18n.t("reg.completeFields")) + '</p>' +
              '<p class="privacy-note"><span aria-hidden="true">◆</span> ' + escapeHtml(I18n.t("confirm.profileSaved")) + '</p>' +
            '</form>' +
          '</section>' +
        '</main>' +
        this.renderModal();
      this.updateBodyModalState();
    },

    countOptions: function (selected) {
      let html = "";
      for (let i = 1; i <= 10; i += 1) {
        html += '<option value="' + i + '"' + (Number(selected) === i ? " selected" : "") + '>' + i + '</option>';
      }
      return html;
    },

    handleRegistration: function (form) {
      const nameInput = form.querySelector("#registration-name");
      const countInput = form.querySelector("#registration-count");
      const count = clamp(Number(countInput.value) || 3, 1, 10);
      const names = [];
      for (let i = 0; i < count; i += 1) {
        const input = form.querySelector("#registration-participant-" + i);
        names.push(input ? input.value.trim() : "");
      }
      const name = nameInput.value.trim();

      this.registrationDraft = { name: nameInput.value, count: count, participants: names };

      if (!name) {
        this.regError = I18n.t("reg.teamNameRequired");
        this.renderRegistration();
        return;
      }
      if (charLength(name) > 60) {
        this.regError = I18n.t("reg.teamNameTooLong");
        this.renderRegistration();
        return;
      }
      const missing = names.some(function (value) { return !value; });
      if (missing || names.length !== count) {
        this.regError = I18n.t("reg.participantRequired");
        this.renderRegistration();
        return;
      }
      if (names.some(function (value) { return charLength(value) > 80; })) {
        this.regError = I18n.t("reg.participantTooLong");
        this.renderRegistration();
        return;
      }

      this.regError = "";
      this.state = AppStorage.createTeamState(this.config.gameId, { name: name, participants: names });
      this.registrationDraft = null;
      this.rulesChecked = false;
      this.activeTaskId = null;
      this.reviewTaskId = null;
      this.pendingSelf = {};
      this.levelCompleteData = null;
      this.persist(true);
      this.render();
    },

    /* ------------------------------------------------------------
       CONFIRMATION
       ------------------------------------------------------------ */

    renderConfirmation: function () {
      const profile = this.state.profile;
      this.root.innerHTML = this.miniHeader() +
        '<main class="single-page confirmation-page">' +
          '<section class="panel panel--confirmation">' +
            '<div class="confirmation-mark" aria-hidden="true"><span>✓</span></div>' +
            '<p class="panel__kicker">' + escapeHtml(I18n.t("confirm.kicker")) + '</p>' +
            '<h1>' + escapeHtml(I18n.t("confirm.title")) + '</h1>' +
            '<p class="panel__lead">' + escapeHtml(I18n.t("confirm.lead")) + '</p>' +
            '<div class="profile-facts">' +
              '<div><span>' + escapeHtml(I18n.t("confirm.team")) + '</span><strong>' + escapeHtml(profile.name) + '</strong></div>' +
              '<div><span>' + escapeHtml(I18n.t("confirm.game")) + '</span><strong>' + escapeHtml(I18n.localize(this.config.gameName)) + '</strong></div>' +
              '<div><span>' + escapeHtml(I18n.t("confirm.count")) + '</span><strong>' + profile.participants.length + '</strong></div>' +
              '<div><span>' + escapeHtml(I18n.t("confirm.registered")) + '</span><strong>' + escapeHtml(I18n.formatDate(profile.registeredAt, false)) + '</strong></div>' +
            '</div>' +
            '<div class="roster-card">' +
              '<div class="roster-card__head"><span>' + escapeHtml(I18n.t("confirm.roster")) + '</span><small>' + escapeHtml(I18n.t("confirm.notStarted")) + '</small></div>' +
              '<ol class="roster-list">' + profile.participants.map(function (name) {
                return '<li><span>' + escapeHtml(name) + '</span></li>';
              }).join("") + '</ol>' +
            '</div>' +
            '<p class="local-save-note"><span aria-hidden="true">●</span> ' + escapeHtml(I18n.t("confirm.profileSaved")) + '</p>' +
            '<div class="confirmation-actions">' +
              '<button type="button" class="btn btn--primary btn--large" data-action="continue-rules"><span>' + escapeHtml(I18n.t("confirm.continue")) + '</span><span aria-hidden="true">→</span></button>' +
              '<button type="button" class="btn btn--ghost" data-action="open-edit">' + escapeHtml(I18n.t("confirm.edit")) + '</button>' +
            '</div>' +
          '</section>' +
        '</main>' +
        this.renderModal();
      this.updateBodyModalState();
    },

    /* ------------------------------------------------------------
       GAME SHELL
       ------------------------------------------------------------ */

    renderGame: function () {
      const level = this.levelByNumber(this.state.currentLevel);
      if (!level) {
        this.loadError = "Current level is missing.";
        this.renderError();
        return;
      }
      const tasks = level.tasks;
      let task = null;
      if (this.reviewTaskId) {
        task = tasks.find(function (item) { return item.id === this.reviewTaskId; }, this) || null;
      }
      if (!task && this.activeTaskId) {
        task = tasks.find(function (item) { return item.id === this.activeTaskId; }, this) || null;
      }
      if (!task) {
        task = this.firstIncompleteTask(level) || tasks[tasks.length - 1];
        this.activeTaskId = task.id;
      }

      const reviewing = Boolean(this.reviewTaskId && this.reviewTaskId === task.id);
      const currentLevelProgress = this.levelProgress(level);
      const overall = this.overallProgress();

      this.root.innerHTML = '<div class="game-shell">' +
        this.gameHeader(level, task) +
        '<div class="mobile-meta"><span><strong>' + escapeHtml(this.state.profile.name) + '</strong><small>' + escapeHtml(I18n.t("game.participantCount", { n: this.state.profile.participants.length })) + '</small></span><span><small>' + escapeHtml(I18n.t("game.currentXp")) + '</small><strong>' + this.state.xp + ' XP</strong></span></div>' +
        '<main class="game-body">' +
          '<aside class="game-sidebar">' + this.renderSidebar(level, overall, currentLevelProgress) + '</aside>' +
          '<section class="mission-panel">' +
            this.renderMissionIntro(level) +
            this.renderTaskNavigator(level, task) +
            this.renderTaskCard(level, task, reviewing) +
          '</section>' +
        '</main>' +
      '</div>' +
      this.renderLevelOverlay() +
      this.renderModal();
      this.updateBodyModalState();

      if (this.scrollToResult) {
        this.scrollToResult = false;
        const result = this.root.querySelector(".task-feedback");
        if (result) {
          window.requestAnimationFrame(function () { result.scrollIntoView({ behavior: "smooth", block: "start" }); });
        }
      }
    },

    renderSidebar: function (level, overall, currentLevelProgress) {
      const state = this.state;
      const correct = this.countCorrect();
      const completed = Object.keys(state.answers).length;
      let levelsHtml = "";
      this.config.levels.forEach(function (item) {
        const isDone = state.completedLevels.indexOf(item.number) !== -1 || item.number < state.currentLevel;
        const isCurrent = item.number === state.currentLevel && !state.gameComplete;
        const isLocked = !isDone && !isCurrent;
        const status = isDone ? I18n.t("game.levelStatusDone") : isCurrent ? I18n.t("game.levelStatusCurrent") : I18n.t("game.levelStatusLocked");
        levelsHtml += '<button type="button" class="level-row ' + (isDone ? "is-done " : "") + (isCurrent ? "is-current " : "") + (isLocked ? "is-locked" : "") + '" data-action="' + (isLocked ? "locked-level" : "noop") + '" data-level="' + item.number + '"' + (isLocked ? ' aria-disabled="true"' : '') + '>' +
          '<span class="level-row__num">' + String(item.number).padStart(2, "0") + '</span>' +
          '<span class="level-row__copy"><strong>' + escapeHtml(I18n.localize(item.title)) + '</strong><small>' + escapeHtml(status) + '</small></span>' +
          '<span class="level-row__xp">' + item.xp + '</span>' +
        '</button>';
      }, this);

      return '<div class="sidebar-sticky">' +
        '<div class="sidebar-team">' +
          '<span class="sidebar-team__label">' + escapeHtml(I18n.t("game.sidebarTitle")) + '</span>' +
          '<strong title="' + escapeHtml(state.profile.name) + '">' + escapeHtml(state.profile.name) + '</strong>' +
          '<small>' + escapeHtml(I18n.localize(this.config.teamName)) + '</small>' +
        '</div>' +
        '<div class="xp-block">' +
          '<div class="xp-block__top"><span>' + escapeHtml(I18n.t("game.currentXp")) + '</span><strong>' + state.xp + '<small> / 1000 XP</small></strong></div>' +
          '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="' + state.xp + '"><span style="width:' + percent(state.xp, 1000) + '%"></span></div>' +
          '<div class="xp-block__sub"><span>' + escapeHtml(I18n.t("game.maxXp")) + ': 1000</span><span>' + percent(state.xp, 1000) + '%</span></div>' +
        '</div>' +
        '<div class="sidebar-progress">' +
          '<div class="sidebar-progress__head"><span>' + escapeHtml(I18n.t("game.overallProgress")) + '</span><strong>' + overall + '%</strong></div>' +
          '<div class="progress progress--thin"><span style="width:' + overall + '%"></span></div>' +
          '<div class="sidebar-progress__head"><span>' + escapeHtml(I18n.t("game.levelProgress")) + '</span><strong>' + currentLevelProgress + '%</strong></div>' +
          '<div class="progress progress--thin"><span style="width:' + currentLevelProgress + '%"></span></div>' +
        '</div>' +
        '<div class="sidebar-stats">' +
          '<div><span>' + escapeHtml(I18n.t("game.correctAnswers")) + '</span><strong>' + correct + '</strong></div>' +
          '<div><span>' + escapeHtml(I18n.t("game.completedTasks")) + '</span><strong>' + completed + ' / ' + this.allTasks().length + '</strong></div>' +
        '</div>' +
        '<nav class="level-list" aria-label="Levels">' + levelsHtml + '</nav>' +
        '<p class="sidebar-note"><span aria-hidden="true">◆</span> ' + escapeHtml(I18n.t("game.simulation")) + '</p>' +
      '</div>';
    },

    renderMissionIntro: function (level) {
      return '<header class="mission-intro">' +
        '<div class="mission-intro__main">' +
          '<p class="eyebrow">' + escapeHtml(I18n.t("game.level", { n: String(level.number).padStart(2, "0") })) + ' // ' + escapeHtml(I18n.t("game.timeGuide", { min: level.minutes })) + '</p>' +
          '<h1>' + escapeHtml(I18n.localize(level.title)) + '</h1>' +
          '<p>' + escapeHtml(I18n.localize(level.description)) + '</p>' +
        '</div>' +
        '<div class="mission-intro__stamp"><span>' + escapeHtml(I18n.t("game.level")) + '</span><strong>' + String(level.number).padStart(2, "0") + '</strong><small>' + level.xp + ' XP</small></div>' +
      '</header>';
    },

    renderTaskNavigator: function (level, activeTask) {
      const tasks = level.tasks;
      const firstOpen = tasks.findIndex(function (task) {
        const answer = this.state.answers[task.id];
        return !answer || !answer.selfAssessment;
      }, this);
      let html = '<div class="task-nav" role="tablist" aria-label="Tasks">';
      tasks.forEach(function (task, index) {
        const answer = this.state.answers[task.id];
        const answered = Boolean(answer);
        const complete = Boolean(answer && answer.selfAssessment);
        const locked = firstOpen !== -1 && index > firstOpen;
        const active = task.id === activeTask.id;
        html += '<button type="button" role="tab" aria-selected="' + active + '" class="task-nav__item ' + (complete ? "is-done " : "") + (active ? "is-active " : "") + (locked ? "is-locked" : "") + '" data-action="' + (locked ? "locked-task" : "select-task") + '" data-task-id="' + escapeHtml(task.id) + '">' +
          '<span>' + String(index + 1).padStart(2, "0") + '</span>' +
          '<small>' + (complete ? "✓" : locked ? "—" : answered ? "•" : "•") + '</small>' +
        '</button>';
      }, this);
      html += '</div>';
      return html;
    },

    renderTaskCard: function (level, task, reviewing) {
      const answer = this.state.answers[task.id] || null;
      const submitted = Boolean(answer);
      const draft = this.getDraft(task.id);
      const index = level.tasks.findIndex(function (item) { return item.id === task.id; });
      const title = I18n.localize(task.title);
      const context = I18n.localize(task.context);
      const question = I18n.localize(task.question);
      const materials = I18n.localize(task.materials);
      const selected = submitted ? answer.optionIndex : draft.option;
      const text = submitted ? answer.text : draft.text;
      const chars = charLength(text);
      const validText = trimmedLength(text) >= 100;
      const ready = selected !== null && selected !== undefined && validText;
      const reviewBanner = reviewing
        ? '<div class="review-banner"><span>' + escapeHtml(I18n.t("game.reviewingTask")) + '</span><button type="button" class="text-button" data-action="return-current">' + escapeHtml(I18n.t("game.returnToCurrent")) + '</button></div>'
        : "";

      let options = "";
      task.options.forEach(function (option, optionIndex) {
        const isSelected = selected === optionIndex;
        if (!submitted) {
          options += '<label class="option ' + (isSelected ? "is-selected" : "") + '">' +
            '<input type="radio" name="answer-option" value="' + optionIndex + '"' + (isSelected ? " checked" : "") + '>' +
            '<span class="option__key">' + optionLetter(optionIndex) + '</span>' +
            '<span class="option__text">' + escapeHtml(I18n.localize(option)) + '</span>' +
          '</label>';
        } else {
          const isCorrect = optionIndex === task.correct;
          const classes = "review-option" + (isCorrect ? " is-correct" : "") + (isSelected && !isCorrect ? " is-wrong" : "") + (isSelected ? " is-selected" : "");
          options += '<div class="' + classes + '">' +
            '<div class="review-option__top"><span class="option__key">' + optionLetter(optionIndex) + '</span><span class="review-option__text">' + escapeHtml(I18n.localize(option)) + '</span>' +
              '<span class="review-option__tags">' +
                (isCorrect ? '<span class="tag tag--correct">' + escapeHtml(I18n.t("game.correctTag")) + '</span>' : "") +
                (isSelected ? '<span class="tag tag--selected">' + escapeHtml(I18n.t("game.selectedTag")) + '</span>' : "") +
              '</span>' +
            '</div>' +
            '<p class="review-option__feedback"><strong>' + escapeHtml(isCorrect ? I18n.t("game.whyStrong") : I18n.t("game.whyWeak")) + ':</strong> ' + escapeHtml(I18n.localize(task.feedback[optionIndex])) + '</p>' +
          '</div>';
        }
      });

      const form = !submitted
        ? '<form id="answer-form" data-task-id="' + escapeHtml(task.id) + '" novalidate>' +
            '<fieldset class="options-fieldset"><legend class="sr-only">' + escapeHtml(I18n.t("game.choose")) + '</legend>' +
              '<div class="options-head"><span>' + escapeHtml(I18n.t("game.choose")) + '</span><small>' + escapeHtml(I18n.t("game.taskXp", { xp: task.xp })) + '</small></div>' +
              options +
            '</fieldset>' +
            '<div class="argument-block">' +
              '<label class="argument-block__label" for="answer-text">' + escapeHtml(I18n.t("game.argumentTitle")) + '</label>' +
              '<p class="argument-block__hint">' + escapeHtml(I18n.t("game.argumentHint")) + '</p>' +
              '<textarea class="textarea" id="answer-text" rows="7" maxlength="4000" placeholder="' + escapeHtml(I18n.t("game.argumentHint")) + '">' + escapeHtml(text) + '</textarea>' +
              '<div class="argument-meta"><span id="char-count" class="' + (validText ? "is-valid" : "") + '">' + escapeHtml(validText ? I18n.t("game.charCountOk", { count: chars }) : I18n.t("game.charCount", { count: chars })) + '</span><span class="argument-meta__rubric">' + escapeHtml(I18n.t("game.selfCriteria")) + '</span></div>' +
            '</div>' +
            '<div class="submit-row">' +
              '<p>' + escapeHtml(I18n.t("game.submitLocked")) + '</p>' +
              '<button type="submit" class="btn btn--primary btn--large" id="submit-answer"' + (ready ? "" : " disabled") + '><span>' + escapeHtml(I18n.t("game.submit")) + '</span><span aria-hidden="true">→</span></button>' +
            '</div>' +
          '</form>'
        : this.renderSubmittedResult(task, answer, reviewing);

      return '<article class="panel task-card" data-task-id="' + escapeHtml(task.id) + '">' +
        reviewBanner +
        '<div class="task-card__top">' +
          '<div><p class="panel__kicker">' + escapeHtml(I18n.t("game.taskCounter", { n: index + 1, total: level.tasks.length })) + '</p><h2>' + escapeHtml(title) + '</h2></div>' +
          '<span class="xp-chip">' + task.xp + ' XP</span>' +
        '</div>' +
        '<section class="task-section task-section--context"><h3>' + escapeHtml(I18n.t("game.context")) + '</h3><p>' + escapeHtml(context) + '</p></section>' +
        '<section class="task-section task-section--materials"><div class="task-section__head"><h3>' + escapeHtml(I18n.t("game.materials")) + '</h3><span class="simulation-badge">' + escapeHtml(I18n.t("game.simulation")) + '</span></div><div class="materials">' + materials + '</div><p class="simulation-note">' + escapeHtml(I18n.t("game.simulationNote")) + '</p></section>' +
        '<section class="task-question"><span class="task-question__label">' + escapeHtml(I18n.t("game.question")) + '</span><p>' + escapeHtml(question) + '</p></section>' +
        form +
        '<p class="task-lock-note"><span aria-hidden="true">◆</span> ' + escapeHtml(submitted ? I18n.t("game.answerLocked") : I18n.t("rules.5.text")) + '</p>' +
      '</article>';
    },

    renderSubmittedResult: function (task, answer, reviewing) {
      const correctOption = I18n.localize(task.options[task.correct]);
      const selectedOption = I18n.localize(task.options[answer.optionIndex]);
      const isCorrect = answer.correct;
      const completeSelf = Boolean(answer.selfAssessment);
      const allSelfDone = this.isLevelReady(this.levelByNumber(this.state.currentLevel));
      const nextTask = this.levelByNumber(this.state.currentLevel).tasks.find(function (item) {
        return !this.state.answers[item.id];
      }, this);

      let navigation = "";
      if (!completeSelf) {
        navigation = '<p class="awaiting-note">' + escapeHtml(I18n.t("game.awaitingSelf")) + '</p>';
      } else if (reviewing && !allSelfDone) {
        navigation = '<button type="button" class="btn btn--ghost btn--large" data-action="return-current">' + escapeHtml(I18n.t("game.returnToCurrent")) + '</button>';
      } else if (allSelfDone) {
        navigation = '<button type="button" class="btn btn--primary btn--large" data-action="finish-level"><span>' + escapeHtml(I18n.t("game.finishLevel")) + '</span><span aria-hidden="true">→</span></button>';
      } else if (nextTask) {
        navigation = '<button type="button" class="btn btn--primary btn--large" data-action="next-task"><span>' + escapeHtml(I18n.t("game.nextTask")) + '</span><span aria-hidden="true">→</span></button>';
      }

      return '<div class="task-feedback" data-task-feedback="' + escapeHtml(task.id) + '">' +
        '<div class="result-banner ' + (isCorrect ? "is-correct" : "is-wrong") + '">' +
          '<span class="result-banner__icon" aria-hidden="true">' + (isCorrect ? "✓" : "!") + '</span>' +
          '<div><strong>' + escapeHtml(isCorrect ? I18n.t("game.resultCorrect") : I18n.t("game.resultIncorrect")) + '</strong><small>' + escapeHtml(I18n.t("game.answerLocked")) + '</small></div>' +
          '<span class="result-banner__xp">+' + answer.awarded + ' XP</span>' +
        '</div>' +
        '<div class="result-grid">' +
          '<div class="result-card ' + (isCorrect ? "is-correct" : "") + '"><span>' + escapeHtml(I18n.t("game.yourAnswer")) + '</span><strong>' + escapeHtml(selectedOption) + '</strong></div>' +
          '<div class="result-card is-correct"><span>' + escapeHtml(I18n.t("game.bestAnswer")) + '</span><strong>' + escapeHtml(correctOption) + '</strong></div>' +
        '</div>' +
        '<section class="explanation-block"><h3>' + escapeHtml(I18n.t("game.explanation")) + '</h3><p>' + escapeHtml(I18n.localize(task.explanation)) + '</p></section>' +
        '<section class="option-review"><h3>' + escapeHtml(I18n.t("game.optionReview")) + '</h3>' +
          task.options.map(function (option, optionIndex) {
            const optionCorrect = optionIndex === task.correct;
            const optionSelected = optionIndex === answer.optionIndex;
            return '<div class="review-option ' + (optionCorrect ? "is-correct " : "") + (optionSelected && !optionCorrect ? "is-wrong " : "") + (optionSelected ? "is-selected" : "") + '">' +
              '<div class="review-option__top"><span class="option__key">' + optionLetter(optionIndex) + '</span><span class="review-option__text">' + escapeHtml(I18n.localize(option)) + '</span>' +
                '<span class="review-option__tags">' +
                  (optionCorrect ? '<span class="tag tag--correct">' + escapeHtml(I18n.t("game.correctTag")) + '</span>' : "") +
                  (optionSelected ? '<span class="tag tag--selected">' + escapeHtml(I18n.t("game.selectedTag")) + '</span>' : "") +
                '</span>' +
              '</div>' +
              '<p class="review-option__feedback"><strong>' + escapeHtml(optionCorrect ? I18n.t("game.whyStrong") : I18n.t("game.whyWeak")) + ':</strong> ' + escapeHtml(I18n.localize(task.feedback[optionIndex])) + '</p>' +
            '</div>';
          }).join("") +
        '</section>' +
        '<section class="argument-review"><h3>' + escapeHtml(I18n.t("game.argumentTitle")) + '</h3><p>' + escapeHtml(answer.text) + '</p></section>' +
        this.renderSelfPanel(task, answer) +
        '<div class="task-navigation">' + navigation + '</div>' +
      '</div>';
    },

    renderSelfPanel: function (task, answer) {
      if (answer.selfAssessment) {
        return '<section class="self-panel is-locked">' +
          '<div class="self-panel__head"><div><p class="panel__kicker">' + escapeHtml(I18n.t("game.selfLocked")) + '</p><h3>' + escapeHtml(I18n.t("game.selfValue", { value: this.selfLabel(answer.selfAssessment) })) + '</h3></div><span class="self-lock-icon" aria-hidden="true">✓</span></div>' +
          '<p class="self-panel__note">' + escapeHtml(I18n.t("game.selfPoints", { xp: answer.awarded })) + ' · ' + escapeHtml(I18n.t("game.selfLead")) + '</p>' +
        '</section>';
      }
      const pending = this.pendingSelf[task.id] || "";
      const options = ["weak", "good", "excellent"].map(function (value) {
        const label = I18n.t(value === "weak" ? "game.selfWeak" : value === "good" ? "game.selfGood" : "game.selfExcellent");
        const desc = I18n.t(value === "weak" ? "game.selfWeakDesc" : value === "good" ? "game.selfGoodDesc" : "game.selfExcellentDesc");
        return '<button type="button" class="self-option ' + (pending === value ? "is-selected" : "") + '" data-action="select-self" data-value="' + value + '" data-task-id="' + escapeHtml(task.id) + '">' +
          '<span class="self-option__mark">' + (pending === value ? "●" : "○") + '</span>' +
          '<strong>' + escapeHtml(label) + '</strong><small>' + escapeHtml(desc) + '</small>' +
        '</button>';
      }).join("");
      return '<section class="self-panel">' +
        '<div class="self-panel__head"><div><p class="panel__kicker">' + escapeHtml(I18n.t("game.selfTitle")) + '</p><p class="self-panel__lead">' + escapeHtml(I18n.t("game.selfLead")) + '</p></div><span class="self-panel__criteria">' + escapeHtml(I18n.t("game.selfCriteria")) + '</span></div>' +
        '<div class="self-options">' + options + '</div>' +
        '<div class="self-panel__foot"><p>' + escapeHtml(I18n.t("game.selfCriteria")) + '</p><button type="button" class="btn btn--secondary" data-action="confirm-self" data-task-id="' + escapeHtml(task.id) + '"' + (pending ? "" : " disabled") + '>' + escapeHtml(I18n.t("game.selfConfirm")) + '</button></div>' +
      '</section>';
    },

    selfLabel: function (value) {
      if (value === "weak") return I18n.t("game.selfWeak");
      if (value === "good") return I18n.t("game.selfGood");
      if (value === "excellent") return I18n.t("game.selfExcellent");
      return "—";
    },

    getDraft: function (taskId) {
      const existing = this.state.drafts[taskId];
      if (!existing || typeof existing !== "object") return { option: null, text: "" };
      return {
        option: Number.isInteger(existing.option) && existing.option >= 0 && existing.option <= 3 ? existing.option : null,
        text: typeof existing.text === "string" ? existing.text : ""
      };
    },

    setDraft: function (taskId, patch) {
      const current = this.getDraft(taskId);
      this.state.drafts[taskId] = {
        option: patch.option !== undefined ? patch.option : current.option,
        text: patch.text !== undefined ? patch.text : current.text
      };
    },

    /* ------------------------------------------------------------
       SCORING / LEVEL FLOW
       ------------------------------------------------------------ */

    computeAward: function (task, correct, selfAssessment) {
      const correctnessPart = correct ? CORRECT_SHARE : 0;
      const argumentPart = selfAssessment ? ARGUMENT_SHARE * SELF_SHARE[selfAssessment] : 0;
      return clamp(Math.round(task.xp * (correctnessPart + argumentPart)), 0, task.xp);
    },

    countCorrect: function () {
      const answers = this.state.answers;
      return Object.keys(answers).filter(function (id) { return answers[id].correct; }).length;
    },

    completedInLevel: function (level) {
      return level.tasks.filter(function (task) { return Boolean(this.state.answers[task.id]); }, this).length;
    },

    levelProgress: function (level) {
      return percent(level.tasks.filter(function (task) {
        const answer = this.state.answers[task.id];
        return answer && answer.selfAssessment;
      }, this).length, level.tasks.length);
    },

    overallProgress: function () {
      const answers = this.state.answers;
      return percent(Object.keys(answers).filter(function (id) {
        return Boolean(answers[id].selfAssessment);
      }).length, this.allTasks().length);
    },

    isLevelReady: function (level) {
      return level.tasks.every(function (task) {
        const answer = this.state.answers[task.id];
        return Boolean(answer && answer.selfAssessment);
      }, this);
    },

    firstIncompleteTask: function (level) {
      return level.tasks.find(function (task) {
        const answer = this.state.answers[task.id];
        return !answer || !answer.selfAssessment;
      }, this) || null;
    },

    levelXp: function (level) {
      let total = 0;
      const answers = this.state.answers;
      level.tasks.forEach(function (task) {
        if (answers[task.id]) total += Number(answers[task.id].awarded) || 0;
      });
      return total;
    },

    levelCorrect: function (level) {
      let total = 0;
      const answers = this.state.answers;
      level.tasks.forEach(function (task) {
        if (answers[task.id] && answers[task.id].correct) total += 1;
      });
      return total;
    },

    handleSubmit: function (event) {
      const form = event.target;
      if (form.id === "registration-form") {
        event.preventDefault();
        this.handleRegistration(form);
        return;
      }
      if (form.id === "answer-form") {
        event.preventDefault();
        this.handleAnswerSubmit(form);
      }
    },

    handleAnswerSubmit: function (form) {
      if (!this.state || !this.state.rulesAccepted) return;
      const taskId = form.getAttribute("data-task-id");
      const found = this.taskById(taskId);
      if (!found) return;
      if (this.state.answers[taskId]) return;
      const checked = form.querySelector('input[name="answer-option"]:checked');
      const textarea = form.querySelector("#answer-text");
      const text = textarea ? textarea.value : "";
      if (!checked || trimmedLength(text) < 100) return;
      const optionIndex = Number(checked.value);
      if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) return;

      const correct = optionIndex === found.task.correct;
      const answer = {
        optionIndex: optionIndex,
        text: text.trim(),
        correct: correct,
        selfAssessment: null,
        awarded: this.computeAward(found.task, correct, null),
        submittedAt: new Date().toISOString()
      };
      this.state.answers[taskId] = answer;
      delete this.state.drafts[taskId];
      this.activeTaskId = taskId;
      this.reviewTaskId = null;
      this.recalculateXp();
      this.persist(true);
      this.scrollToResult = true;
      this.render();
    },

    /* ------------------------------------------------------------
       MODALS / PROFILE / EVENTS
       ------------------------------------------------------------ */

    handleClick: function (event) {
      const actionNode = event.target.closest("[data-action]");
      const action = actionNode ? actionNode.getAttribute("data-action") : null;

      if (event.target.classList && event.target.classList.contains("modal-backdrop")) {
        if (this.modal && this.modal.type !== "rules") {
          this.modal = null;
          this.render();
        }
        return;
      }

      if (!action) return;
      if (action === "noop") return;

      if (action === "use-default-name") {
        const input = document.getElementById("registration-name");
        if (input) {
          input.value = I18n.localize(this.config.defaultTeamName);
          input.focus();
        }
        if (this.registrationDraft) this.registrationDraft.name = input ? input.value : "";
        this.updateRegistrationButton();
        return;
      }

      if (action === "continue-rules") {
        this.state.profileConfirmed = true;
        this.persist(true);
        this.render();
        return;
      }

      if (action === "accept-rules") {
        if (!this.rulesChecked) return;
        const now = new Date().toISOString();
        this.state.rulesAccepted = true;
        this.state.rulesAcceptedAt = now;
        this.state.profileConfirmed = true;
        if (!this.state.startedAt) this.state.startedAt = now;
        this.persist(true);
        this.toast(I18n.t("toast.rulesAccepted"), "success");
        this.render();
        return;
      }

      if (action === "select-task" || action === "locked-task") {
        if (action === "locked-task") {
          this.toast(I18n.t("game.taskLocked"), "error");
          return;
        }
        const id = actionNode.getAttribute("data-task-id");
        const answer = this.state.answers[id];
        if (answer && answer.selfAssessment) {
          this.reviewTaskId = id;
        } else {
          this.reviewTaskId = null;
          this.activeTaskId = id;
        }
        this.render();
        return;
      }

      if (action === "locked-level") {
        this.toast(I18n.t("game.levelLockedToast"), "error");
        return;
      }

      if (action === "return-current") {
        this.reviewTaskId = null;
        const level = this.levelByNumber(this.state.currentLevel);
        const current = this.firstIncompleteTask(level) || level.tasks[level.tasks.length - 1];
        this.activeTaskId = current.id;
        this.render();
        return;
      }

      if (action === "select-self") {
        const taskId = actionNode.getAttribute("data-task-id");
        const value = actionNode.getAttribute("data-value");
        if (!this.state.answers[taskId] || this.state.answers[taskId].selfAssessment) return;
        this.pendingSelf[taskId] = value;
        this.render();
        return;
      }

      if (action === "confirm-self") {
        const taskId = actionNode.getAttribute("data-task-id");
        const answer = this.state.answers[taskId];
        const found = this.taskById(taskId);
        const value = this.pendingSelf[taskId];
        if (!answer || !found || answer.selfAssessment || SELF_SHARE[value] === undefined) return;
        answer.selfAssessment = value;
        answer.selfAssessedAt = new Date().toISOString();
        answer.awarded = this.computeAward(found.task, answer.correct, value);
        delete this.pendingSelf[taskId];
        this.recalculateXp();
        this.persist(true);
        this.render();
        return;
      }

      if (action === "next-task") {
        const level = this.levelByNumber(this.state.currentLevel);
        const next = level.tasks.find(function (task) { return !this.state.answers[task.id]; }, this);
        if (next) {
          this.reviewTaskId = null;
          this.activeTaskId = next.id;
          this.render();
        }
        return;
      }

      if (action === "finish-level") {
        this.finishCurrentLevel();
        return;
      }

      if (action === "open-next-level") {
        this.levelCompleteData = null;
        this.activeTaskId = null;
        this.reviewTaskId = null;
        this.render();
        return;
      }

      if (action === "open-final") {
        this.levelCompleteData = null;
        this.render();
        return;
      }

      if (action === "open-profile") {
        this.modal = { type: "profile" };
        this.render();
        return;
      }

      if (action === "close-modal") {
        if (this.modal && this.modal.type !== "rules") {
          this.modal = null;
          this.render();
        }
        return;
      }

      if (action === "open-edit") {
        this.openEditFlow();
        return;
      }

      if (action === "confirm-edit-warning") {
        this.modal = {
          type: "edit",
          count: this.state.profile.participants.length,
          names: this.state.profile.participants.slice(),
          name: this.state.profile.name
        };
        this.render();
        return;
      }

      if (action === "save-edit") {
        this.saveEdit();
        return;
      }

      if (action === "reset-team") {
        this.modal = { type: "reset" };
        this.render();
        return;
      }

      if (action === "confirm-reset") {
        AppStorage.clearTeam(this.config.gameId);
        this.state = null;
        this.modal = null;
        this.loadError = null;
        this.registrationDraft = null;
        this.activeTaskId = null;
        this.reviewTaskId = null;
        this.pendingSelf = {};
        this.levelCompleteData = null;
        this.rulesChecked = false;
        this.toast(I18n.t("game.profileResetDone"), "success");
        this.render();
        return;
      }

      if (action === "play-again") {
        this.modal = { type: "playagain" };
        this.render();
        return;
      }

      if (action === "confirm-play-again") {
        this.state.answers = {};
        this.state.drafts = {};
        this.state.xp = 0;
        this.state.currentLevel = 1;
        this.state.completedLevels = [];
        this.state.gameComplete = false;
        this.state.completedAt = null;
        this.state.startedAt = new Date().toISOString();
        this.state.rulesAccepted = true;
        this.state.rulesAcceptedAt = this.state.rulesAcceptedAt || new Date().toISOString();
        this.state.profileConfirmed = true;
        this.activeTaskId = null;
        this.reviewTaskId = null;
        this.modal = null;
        this.levelCompleteData = null;
        this.pendingSelf = {};
        this.persist(true);
        this.toast(I18n.t("final.playAgainDone"), "success");
        this.render();
        return;
      }

      if (action === "open-downloads") {
        this.modal = { type: "downloads" };
        this.render();
        return;
      }

      if (action === "download-csv") {
        this.downloadResults("csv");
        return;
      }

      if (action === "download-json") {
        this.downloadResults("json");
        return;
      }

      if (action === "print-results") {
        window.print();
        return;
      }

      if (action === "error-reset") {
        this.modal = { type: "errorReset" };
        this.render();
        return;
      }

      if (action === "confirm-error-reset") {
        AppStorage.clearTeam(this.config.gameId);
        this.loadError = null;
        this.state = null;
        this.modal = null;
        this.registrationDraft = null;
        this.rulesChecked = false;
        this.activeTaskId = null;
        this.reviewTaskId = null;
        this.pendingSelf = {};
        this.levelCompleteData = null;
        this.render();
        return;
      }
    },

    handleChange: function (event) {
      const target = event.target;
      if (target.id === "registration-count") {
        this.captureRegistrationDraft();
        this.registrationDraft.count = clamp(Number(target.value) || 3, 1, 10);
        while (this.registrationDraft.participants.length < this.registrationDraft.count) this.registrationDraft.participants.push("");
        this.registrationDraft.participants = this.registrationDraft.participants.slice(0, this.registrationDraft.count);
        this.renderRegistration();
        return;
      }

      if (target.name === "answer-option") {
        const form = target.closest("#answer-form");
        if (!form) return;
        const taskId = form.getAttribute("data-task-id");
        form.querySelectorAll(".option").forEach(function (label) {
          const input = label.querySelector('input[name="answer-option"]');
          label.classList.toggle("is-selected", Boolean(input && input.checked));
        });
        this.setDraft(taskId, { option: Number(target.value) });
        this.persistDraftSoon();
        this.updateAnswerFormState(form);
        return;
      }

      if (target.id === "accept-rules") {
        this.rulesChecked = Boolean(target.checked);
        const button = document.getElementById("rules-start");
        if (button) button.disabled = !this.rulesChecked;
        return;
      }

      if (target.id === "edit-count") {
        this.captureTransientInputs();
        if (this.modal && this.modal.type === "edit") {
          this.modal.count = clamp(Number(target.value) || 3, 1, 10);
          while (this.modal.names.length < this.modal.count) this.modal.names.push("");
          this.modal.names = this.modal.names.slice(0, this.modal.count);
          this.render();
        }
      }
    },

    handleInput: function (event) {
      const target = event.target;
      if (target.id === "answer-text") {
        const form = target.closest("#answer-form");
        if (!form) return;
        const taskId = form.getAttribute("data-task-id");
        this.setDraft(taskId, { text: target.value });
        this.persistDraftSoon();
        this.updateAnswerFormState(form);
        return;
      }

      if (target.id === "registration-name") {
        if (this.registrationDraft) this.registrationDraft.name = target.value;
        this.regError = "";
        this.updateRegistrationButton();
        return;
      }

      if (target.hasAttribute("data-reg-participant")) {
        const index = Number(target.getAttribute("data-reg-participant"));
        if (this.registrationDraft && index >= 0) this.registrationDraft.participants[index] = target.value;
        this.regError = "";
        this.updateRegistrationButton();
        return;
      }

      if (target.id === "edit-team-name" && this.modal && this.modal.type === "edit") {
        this.modal.name = target.value;
        return;
      }

      if (target.hasAttribute("data-edit-participant") && this.modal && this.modal.type === "edit") {
        const index = Number(target.getAttribute("data-edit-participant"));
        if (index >= 0) this.modal.names[index] = target.value;
      }
    },

    updateRegistrationButton: function () {
      const button = document.getElementById("registration-submit");
      if (!button || !this.registrationDraft) return;
      const name = String(this.registrationDraft.name || "").trim();
      const names = this.registrationDraft.participants || [];
      const ready = Boolean(
        name &&
        names.length === this.registrationDraft.count &&
        names.every(function (value) { return String(value || "").trim(); })
      );
      button.disabled = !ready;
      const hint = document.getElementById("registration-hint");
      if (hint) {
        hint.textContent = I18n.t(ready ? "reg.readyToContinue" : "reg.completeFields");
        hint.classList.toggle("is-valid", ready);
      }
    },

    updateAnswerFormState: function (form) {
      const textarea = form.querySelector("#answer-text");
      const checked = form.querySelector('input[name="answer-option"]:checked');
      const button = form.querySelector("#submit-answer");
      const count = form.querySelector("#char-count");
      if (!textarea || !button || !count) return;
      const length = charLength(textarea.value);
      const valid = trimmedLength(textarea.value) >= 100;
      count.textContent = valid ? I18n.t("game.charCountOk", { count: length }) : I18n.t("game.charCount", { count: length });
      count.classList.toggle("is-valid", valid);
      button.disabled = !(checked && valid);
    },

    openEditFlow: function () {
      if (!this.state) return;
      const started = Boolean(this.state.startedAt);
      if (started) {
        this.modal = { type: "editWarning" };
        this.render();
      } else {
        this.modal = {
          type: "edit",
          count: this.state.profile.participants.length,
          names: this.state.profile.participants.slice(),
          name: this.state.profile.name
        };
        this.render();
      }
    },

    saveEdit: function () {
      if (!this.state || !this.modal || this.modal.type !== "edit") return;
      const name = String(this.modal.name || "").trim();
      const count = clamp(Number(this.modal.count) || 3, 1, 10);
      const names = this.modal.names.slice(0, count).map(function (value) { return String(value || "").trim(); });
      if (!name) {
        this.toast(I18n.t("game.editTeamNameEmpty"), "error");
        return;
      }
      if (charLength(name) > 60) {
        this.toast(I18n.t("reg.teamNameTooLong"), "error");
        return;
      }
      if (names.length !== count || names.some(function (value) { return !value; })) {
        this.toast(I18n.t("game.editEmpty"), "error");
        return;
      }
      if (names.some(function (value) { return charLength(value) > 80; })) {
        this.toast(I18n.t("reg.participantTooLong"), "error");
        return;
      }
      const beforeName = this.state.profile.name;
      const beforeParticipants = this.state.profile.participants.slice();
      const changed = beforeName !== name || beforeParticipants.join("\u0001") !== names.join("\u0001");
      if (changed) {
        this.state.profile.name = name;
        this.state.profile.participants = names;
        this.state.profile.participantsCount = names.length;
        this.state.profile.compositionChanges.push({
          at: new Date().toISOString(),
          beforeName: beforeName,
          afterName: name,
          beforeParticipants: beforeParticipants,
          afterParticipants: names.slice()
        });
      }
      this.modal = null;
      this.persist(true);
      this.toast(I18n.t("game.profileSavedToast"), "success");
      this.render();
    },

    finishCurrentLevel: function () {
      const level = this.levelByNumber(this.state.currentLevel);
      if (!level || !this.isLevelReady(level)) {
        this.toast(I18n.t("game.awaitingSelf"), "error");
        return;
      }
      if (this.state.completedLevels.indexOf(level.number) === -1) {
        this.state.completedLevels.push(level.number);
      }
      this.state.completedLevels.sort(function (a, b) { return a - b; });

      if (level.number === this.config.levels.length) {
        this.state.gameComplete = true;
        this.state.completedAt = new Date().toISOString();
        this.state.currentLevel = this.config.levels.length;
        this.recalculateXp();
        this.levelCompleteData = {
          levelNumber: level.number,
          xp: this.levelXp(level),
          correct: this.levelCorrect(level),
          total: level.tasks.length,
          nextNumber: null,
          isFinal: true
        };
        this.activeTaskId = null;
        this.reviewTaskId = null;
        this.persist(true);
        this.render();
        return;
      }

      const completedNumber = level.number;
      const nextLevel = this.levelByNumber(level.number + 1);
      this.state.currentLevel = level.number + 1;
      this.recalculateXp();
      this.persist(true);
      this.levelCompleteData = {
        levelNumber: completedNumber,
        xp: this.levelXp(level),
        correct: this.levelCorrect(level),
        total: level.tasks.length,
        nextNumber: nextLevel.number
      };
      this.activeTaskId = null;
      this.reviewTaskId = null;
      this.render();
      this.toast(I18n.t("toast.levelUnlocked", { n: nextLevel.number }), "success");
    },

    /* ------------------------------------------------------------
       MODALS
       ------------------------------------------------------------ */

    renderModal: function () {
      if (!this.state) {
        return this.renderGenericModal();
      }
      if (!this.state.rulesAccepted && this.state.profileConfirmed) {
        return this.renderRulesModal();
      }
      return this.renderGenericModal();
    },

    renderRulesModal: function () {
      let rules = "";
      for (let i = 1; i <= 8; i += 1) {
        rules += '<li class="rule-item"><span class="rule-item__num">' + String(i).padStart(2, "0") + '</span><div><h3>' + escapeHtml(I18n.t("rules." + i + ".title")) + '</h3><p>' + escapeHtml(I18n.t("rules." + i + ".text")) + '</p></div></li>';
      }
      return '<div class="modal-backdrop modal-backdrop--locked" data-modal-backdrop="locked">' +
        '<section class="modal modal--rules" role="dialog" aria-modal="true" aria-labelledby="rules-title" aria-describedby="rules-subtitle">' +
          '<div class="modal__topline"><span class="modal__lock"><i aria-hidden="true">◆</i> ' + escapeHtml(I18n.t("rules.kicker")) + '</span><span class="rules-topline__tools">' + this.langSwitch() + '<span>' + escapeHtml(I18n.t("rules.code")) + '</span></span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(this.config.gameLabel) + '</p><h2 id="rules-title">' + escapeHtml(I18n.t("rules.title")) + '</h2><p id="rules-subtitle">' + escapeHtml(I18n.t("rules.subtitle")) + '</p></header>' +
          '<div class="rules-scroll"><ol class="rules-list">' + rules + '</ol></div>' +
          '<div class="rules-accept">' +
            '<label class="checkbox-row"><input type="checkbox" id="accept-rules"' + (this.rulesChecked ? " checked" : "") + '><span>' + escapeHtml(I18n.t("rules.accept")) + '</span></label>' +
            '<div class="rules-accept__foot"><p>' + escapeHtml(I18n.t("rules.locked")) + '</p><button type="button" class="btn btn--primary btn--large" id="rules-start" data-action="accept-rules"' + (this.rulesChecked ? "" : " disabled") + '>' + escapeHtml(I18n.t("rules.start")) + ' <span aria-hidden="true">→</span></button></div>' +
          '</div>' +
        '</section>' +
      '</div>';
    },

    renderGenericModal: function () {
      if (!this.modal) return "";
      const type = this.modal.type;
      let content = "";

      if (type === "profile") {
        const status = this.state.gameComplete ? I18n.t("game.profileCompleted") : this.state.startedAt ? I18n.t("game.profileInProgress") : I18n.t("game.profileNotStarted");
        const changes = this.state.profile.compositionChanges || [];
        content = '<div class="modal__topline"><span class="modal__lock"><i aria-hidden="true">◆</i> ' + escapeHtml(I18n.t("game.profile")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("game.profileStatus")) + '</p><h2>' + escapeHtml(this.state.profile.name) + '</h2><p>' + escapeHtml(I18n.localize(this.config.gameName)) + '</p></header>' +
          '<div class="profile-facts">' +
            '<div><span>' + escapeHtml(I18n.t("game.profileStatus")) + '</span><strong>' + escapeHtml(status) + '</strong></div>' +
            '<div><span>' + escapeHtml(I18n.t("game.profileParticipants")) + '</span><strong>' + this.state.profile.participants.length + '</strong></div>' +
            '<div><span>' + escapeHtml(I18n.t("game.profileRegistered")) + '</span><strong>' + escapeHtml(I18n.formatDate(this.state.profile.registeredAt)) + '</strong></div>' +
            '<div><span>' + escapeHtml(I18n.t("final.totalXp")) + '</span><strong>' + this.state.xp + ' XP</strong></div>' +
          '</div>' +
          '<div class="roster-card"><div class="roster-card__head"><span>' + escapeHtml(I18n.t("game.profileRoster")) + '</span><small>' + escapeHtml(I18n.t("game.profileCompositionChanged", { count: changes.length })) + '</small></div><ol class="roster-list">' + this.state.profile.participants.map(function (name) {
            return '<li><span>' + escapeHtml(name) + '</span></li>';
          }).join("") + '</ol></div>' +
          this.renderCompositionChanges(changes) +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="open-edit">' + escapeHtml(I18n.t("game.profileEdit")) + '</button><button type="button" class="btn btn--danger-ghost" data-action="reset-team">' + escapeHtml(I18n.t("game.profileReset")) + '</button><button type="button" class="btn btn--primary" data-action="close-modal">' + escapeHtml(I18n.t("game.profileClose")) + '</button></div>';
      }

      if (type === "editWarning") {
        content = '<div class="modal__topline"><span class="modal__lock"><i aria-hidden="true">!</i> ' + escapeHtml(I18n.t("common.changed")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("game.profile")) + '</p><h2>' + escapeHtml(I18n.t("game.profileEdit")) + '</h2></header>' +
          '<div class="notice notice--warning">' + escapeHtml(I18n.t("game.profileStartedWarning")) + '</div>' +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="close-modal">' + escapeHtml(I18n.t("common.cancel")) + '</button><button type="button" class="btn btn--primary" data-action="confirm-edit-warning">' + escapeHtml(I18n.t("game.profileContinueEdit")) + '</button></div>';
      }

      if (type === "edit") {
        let fields = "";
        for (let i = 0; i < this.modal.count; i += 1) {
          fields += '<label class="field"><span class="field__label">' + escapeHtml(I18n.t("game.editParticipant", { n: i + 1 })) + '</span><input class="input" id="edit-participant-' + i + '" data-edit-participant="' + i + '" type="text" maxlength="80" value="' + escapeHtml(this.modal.names[i] || "") + '"></label>';
        }
        content = '<div class="modal__topline"><span class="modal__lock"><i aria-hidden="true">◆</i> ' + escapeHtml(I18n.t("game.profile")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("game.profileRoster")) + '</p><h2>' + escapeHtml(I18n.t("game.editTitle")) + '</h2></header>' +
          (this.state.startedAt ? '<div class="notice notice--warning">' + escapeHtml(I18n.t("game.profileStartedWarning")) + '</div>' : "") +
          '<label class="field"><span class="field__label">' + escapeHtml(I18n.t("game.editTeamName")) + '</span><input class="input" id="edit-team-name" type="text" maxlength="60" value="' + escapeHtml(this.modal.name) + '"></label>' +
          '<label class="field"><span class="field__label">' + escapeHtml(I18n.t("game.editCount")) + '</span><select class="select" id="edit-count">' + this.countOptions(this.modal.count) + '</select></label>' +
          '<div class="roster-fields roster-fields--modal">' + fields + '</div>' +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="close-modal">' + escapeHtml(I18n.t("game.editCancel")) + '</button><button type="button" class="btn btn--primary" data-action="save-edit">' + escapeHtml(I18n.t("game.editSave")) + '</button></div>';
      }

      if (type === "reset") {
        content = '<div class="modal__topline"><span class="modal__lock modal__lock--danger"><i aria-hidden="true">!</i> ' + escapeHtml(I18n.t("game.profileReset")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("game.profileResetTitle")) + '</p><h2>' + escapeHtml(this.state.profile.name) + '</h2></header>' +
          '<p class="modal__lead">' + escapeHtml(I18n.t("game.profileResetText", { team: this.state.profile.name })) + '</p>' +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="close-modal">' + escapeHtml(I18n.t("common.cancel")) + '</button><button type="button" class="btn btn--danger" data-action="confirm-reset">' + escapeHtml(I18n.t("game.profileResetConfirm")) + '</button></div>';
      }

      if (type === "playagain") {
        content = '<div class="modal__topline"><span class="modal__lock"><i aria-hidden="true">↻</i> ' + escapeHtml(I18n.t("final.playAgain")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("final.statusCompleted")) + '</p><h2>' + escapeHtml(I18n.t("final.playAgainTitle")) + '</h2></header>' +
          '<p class="modal__lead">' + escapeHtml(I18n.t("final.playAgainText")) + '</p>' +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="close-modal">' + escapeHtml(I18n.t("common.cancel")) + '</button><button type="button" class="btn btn--primary" data-action="confirm-play-again">' + escapeHtml(I18n.t("final.playAgainConfirm")) + '</button></div>';
      }

      if (type === "downloads") {
        content = '<div class="modal__topline"><span class="modal__lock"><i aria-hidden="true">↓</i> ' + escapeHtml(I18n.t("final.download")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("final.statusCompleted")) + '</p><h2>' + escapeHtml(I18n.t("final.download")) + '</h2><p>' + escapeHtml(I18n.t("final.downloadLead")) + '</p></header>' +
          '<div class="download-options"><button type="button" class="download-card" data-action="download-csv"><span class="download-card__type">CSV</span><strong>' + escapeHtml(I18n.t("final.csv")) + '</strong><small>' + escapeHtml(I18n.t("final.csvNote")) + '</small></button><button type="button" class="download-card" data-action="download-json"><span class="download-card__type">JSON</span><strong>' + escapeHtml(I18n.t("final.json")) + '</strong><small>' + escapeHtml(I18n.t("final.jsonNote")) + '</small></button></div>' +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="close-modal">' + escapeHtml(I18n.t("common.close")) + '</button></div>';
      }

      if (type === "errorReset") {
        content = '<div class="modal__topline"><span class="modal__lock modal__lock--danger"><i aria-hidden="true">!</i> ' + escapeHtml(I18n.t("error.dataTitle")) + '</span><span>' + escapeHtml(this.config.gameLabel) + '</span></div>' +
          '<header class="modal__header"><p class="panel__kicker">' + escapeHtml(I18n.t("error.reset")) + '</p><h2>' + escapeHtml(I18n.t("game.profileResetTitle")) + '</h2></header>' +
          '<p class="modal__lead">' + escapeHtml(I18n.t("error.dataText")) + '</p>' +
          '<div class="modal__actions"><button type="button" class="btn btn--ghost" data-action="close-modal">' + escapeHtml(I18n.t("common.cancel")) + '</button><button type="button" class="btn btn--danger" data-action="confirm-error-reset">' + escapeHtml(I18n.t("error.reset")) + '</button></div>';
      }

      if (!content) return "";
      return '<div class="modal-backdrop" data-modal-backdrop="dismissible"><section class="modal" role="dialog" aria-modal="true"><button type="button" class="modal__close" data-action="close-modal" aria-label="' + escapeHtml(I18n.t("a11y.closeDialog")) + '">×</button>' + content + '</section></div>';
    },

    renderCompositionChanges: function (changes) {
      if (!changes || !changes.length) return "";
      return '<div class="composition-history"><span>' + escapeHtml(I18n.t("game.profileCompositionChanged", { count: changes.length })) + '</span>' +
        changes.map(function (change, index) {
          return '<div class="composition-change"><strong>' + escapeHtml(I18n.t("game.profileChange", { n: index + 1, date: I18n.formatDate(change.at) })) + '</strong><p>' + escapeHtml(I18n.t("game.profileChangeFrom")) + ': ' + escapeHtml((change.beforeParticipants || []).join(", ")) + '</p><p>' + escapeHtml(I18n.t("game.profileChangeTo")) + ': ' + escapeHtml((change.afterParticipants || []).join(", ")) + '</p></div>';
        }).join("") +
      '</div>';
    },

    /* ------------------------------------------------------------
       LEVEL COMPLETE
       ------------------------------------------------------------ */

    renderLevelOverlay: function () {
      if (!this.levelCompleteData) return "";
      const data = this.levelCompleteData;
      const level = this.levelByNumber(data.levelNumber);
      const isFinal = Boolean(data.isFinal);
      const nextLine = isFinal
        ? I18n.t("level.finalMessage")
        : I18n.t("level.completeAnim") + ' · ' + I18n.t("game.level", { n: String(data.nextNumber).padStart(2, "0") });
      return '<div class="level-overlay">' +
        '<div class="level-complete">' +
          '<div class="level-complete__rings" aria-hidden="true"><span></span><span></span><span></span><i>✓</i></div>' +
          '<p class="panel__kicker">' + escapeHtml(isFinal ? I18n.t("level.finalTitle") : I18n.t("level.completeKicker")) + '</p>' +
          '<h2>' + escapeHtml(I18n.t("level.completeTitle")) + '</h2>' +
          '<p class="level-complete__lead">' + escapeHtml(I18n.localize(level.title)) + '</p>' +
          '<div class="level-complete__stats">' +
            '<div><span>' + escapeHtml(I18n.t("level.completeXp")) + '</span><strong>+' + data.xp + ' XP</strong></div>' +
            '<div><span>' + escapeHtml(I18n.t("level.completeCorrect")) + '</span><strong>' + data.correct + ' / ' + data.total + '</strong></div>' +
            '<div><span>' + escapeHtml(I18n.t("level.completeTasks")) + '</span><strong>' + data.total + ' / ' + data.total + '</strong></div>' +
          '</div>' +
          '<div class="unlock-animation" aria-hidden="true"><span></span><span></span><span></span><i></i></div>' +
          '<p class="level-complete__next">' + escapeHtml(nextLine) + '</p>' +
          '<button type="button" class="btn btn--primary btn--large" data-action="' + (isFinal ? "open-final" : "open-next-level") + '"><span>' + escapeHtml(isFinal ? I18n.t("level.completeFinal") : I18n.t("level.completeNext")) + '</span><span aria-hidden="true">→</span></button>' +
        '</div>' +
      '</div>';
    },

    /* ------------------------------------------------------------
       FINAL REPORT
       ------------------------------------------------------------ */

    renderFinal: function () {
      const state = this.state;
      const profile = state.profile;
      const self = this.selfCounts();
      const achievements = this.achievements();
      const duration = state.completedAt && state.startedAt ? new Date(state.completedAt).getTime() - new Date(state.startedAt).getTime() : 0;
      const completed = Object.keys(state.answers).length;
      const correct = this.countCorrect();
      const rank = state.xp >= 900 ? I18n.t("final.rankElite") : state.xp >= 750 ? I18n.t("final.rankStrong") : state.xp >= 550 ? I18n.t("final.rankDeveloping") : I18n.t("final.rankTraining");
      const levelRows = this.config.levels.map(function (level) {
        const xp = this.levelXp(level);
        const lCorrect = this.levelCorrect(level);
        return '<div class="final-level-row"><span>' + String(level.number).padStart(2, "0") + '</span><strong>' + escapeHtml(I18n.localize(level.title)) + '</strong><small>' + lCorrect + ' / ' + level.tasks.length + ' · ' + xp + ' / ' + level.xp + ' XP</small></div>';
      }, this).join("");

      this.root.innerHTML = '<div class="game-shell final-shell">' +
        this.gameHeader(null) +
        '<main class="final-page">' +
          '<section class="final-hero">' +
            '<div class="final-hero__visual" aria-hidden="true"><div class="mission-orbit"><span></span><span></span><span></span><strong>✓</strong></div></div>' +
            '<div class="final-hero__copy">' +
              '<p class="eyebrow">' + escapeHtml(I18n.t("final.kicker")) + ' // ' + escapeHtml(profile.name) + '</p>' +
              '<h1>' + escapeHtml(I18n.t("final.title")) + '</h1>' +
              '<p>' + escapeHtml(I18n.t("final.lead")) + '</p>' +
              '<div class="final-score"><span>' + escapeHtml(I18n.t("final.totalXp")) + '</span><strong>' + state.xp + '<small> / 1000 XP</small></strong></div>' +
              '<div class="final-rank"><span>' + escapeHtml(I18n.t("final.rank")) + '</span><strong>' + escapeHtml(rank) + '</strong></div>' +
            '</div>' +
          '</section>' +
          '<section class="final-grid">' +
            '<div class="panel final-panel final-panel--wide"><div class="final-panel__head"><p class="panel__kicker">' + escapeHtml(I18n.t("final.statusCompleted")) + '</p><h2>' + escapeHtml(profile.name) + '</h2></div>' +
              '<div class="final-meta">' +
                '<div><span>' + escapeHtml(I18n.t("final.game")) + '</span><strong>' + escapeHtml(I18n.localize(this.config.gameName)) + '</strong></div>' +
                '<div><span>' + escapeHtml(I18n.t("final.participants")) + '</span><strong>' + profile.participants.length + '</strong></div>' +
                '<div><span>' + escapeHtml(I18n.t("final.registered")) + '</span><strong>' + escapeHtml(I18n.formatDate(profile.registeredAt)) + '</strong></div>' +
                '<div><span>' + escapeHtml(I18n.t("final.completed")) + '</span><strong>' + escapeHtml(I18n.formatDate(state.completedAt)) + '</strong></div>' +
                '<div><span>' + escapeHtml(I18n.t("final.duration")) + '</span><strong>' + escapeHtml(I18n.formatDuration(duration)) + '</strong></div>' +
              '</div>' +
              '<div class="final-roster"><span>' + escapeHtml(I18n.t("final.roster")) + '</span><p>' + profile.participants.map(function (name) { return escapeHtml(name); }).join(" · ") + '</p></div>' +
            '</div>' +
            '<div class="panel final-panel final-score-panel"><div class="final-score-circle" style="--score:' + percent(state.xp, 1000) + '%"><div><strong>' + percent(state.xp, 1000) + '%</strong><span>' + escapeHtml(I18n.t("final.totalXp")) + '</span></div></div>' +
              '<div class="final-stats"><div><span>' + escapeHtml(I18n.t("final.levels")) + '</span><strong>' + this.config.levels.length + ' / ' + this.config.levels.length + '</strong></div><div><span>' + escapeHtml(I18n.t("final.tasks")) + '</span><strong>' + completed + ' / ' + this.allTasks().length + '</strong></div><div><span>' + escapeHtml(I18n.t("final.correct")) + '</span><strong>' + correct + ' / ' + this.allTasks().length + '</strong></div></div>' +
            '</div>' +
            '<div class="panel final-panel"><div class="final-panel__head"><p class="panel__kicker">' + escapeHtml(I18n.t("final.selfResults")) + '</p><h2>' + escapeHtml(I18n.t("game.selfTitle")) + '</h2></div><div class="self-summary"><div><span>' + escapeHtml(I18n.t("final.selfExcellent")) + '</span><strong>' + self.excellent + '</strong></div><div><span>' + escapeHtml(I18n.t("final.selfGood")) + '</span><strong>' + self.good + '</strong></div><div><span>' + escapeHtml(I18n.t("final.selfWeak")) + '</span><strong>' + self.weak + '</strong></div></div></div>' +
            '<div class="panel final-panel"><div class="final-panel__head"><p class="panel__kicker">' + escapeHtml(I18n.t("final.achievements")) + '</p><h2>' + escapeHtml(I18n.t("final.statusCompleted")) + '</h2></div><div class="achievement-grid">' + achievements.map(function (achievement) {
              return '<div class="achievement ' + (achievement.unlocked ? "is-unlocked" : "") + '"><span class="achievement__icon" aria-hidden="true">' + (achievement.unlocked ? "★" : "◇") + '</span><div><strong>' + escapeHtml(I18n.t("achievement." + achievement.id + ".name")) + '</strong><small>' + escapeHtml(I18n.t("achievement." + achievement.id + ".desc")) + '</small><em>' + escapeHtml(achievement.unlocked ? I18n.t("final.achievementUnlocked") : I18n.t("final.achievementLocked")) + '</em></div></div>';
            }).join("") + '</div></div>' +
            '<div class="panel final-panel final-panel--wide"><div class="final-panel__head"><p class="panel__kicker">' + escapeHtml(I18n.t("final.levels")) + '</p><h2>' + escapeHtml(I18n.t("final.statusCompleted")) + '</h2></div><div class="final-levels">' + levelRows + '</div>' +
              '<div class="final-history"><span>' + escapeHtml(I18n.t("final.rosterChanges")) + '</span>' + (profile.compositionChanges.length ? this.renderCompositionChanges(profile.compositionChanges) : '<p>' + escapeHtml(I18n.t("final.noRosterChanges")) + '</p>') + '</div>' +
            '</div>' +
          '</section>' +
          '<section class="final-actions">' +
            '<div><p class="panel__kicker">' + escapeHtml(I18n.t("final.download")) + '</p><h2>' + escapeHtml(I18n.t("final.downloadLead")) + '</h2></div>' +
            '<div class="final-actions__buttons"><button type="button" class="btn btn--primary btn--large" data-action="open-downloads">' + escapeHtml(I18n.t("final.download")) + '</button><button type="button" class="btn btn--ghost" data-action="print-results">' + escapeHtml(I18n.t("final.print")) + '</button><button type="button" class="btn btn--ghost" data-action="play-again">' + escapeHtml(I18n.t("final.playAgain")) + '</button><a class="btn btn--ghost" href="index.html">' + escapeHtml(I18n.t("final.mainMenu")) + '</a></div>' +
          '</section>' +
        '</main>' +
      '</div>' +
      this.renderModal();
      this.updateBodyModalState();
    },

    selfCounts: function () {
      const counts = { weak: 0, good: 0, excellent: 0 };
      const answers = this.state.answers;
      Object.keys(answers).forEach(function (id) {
        const value = answers[id].selfAssessment;
        if (counts[value] !== undefined) counts[value] += 1;
      });
      return counts;
    },

    achievements: function () {
      const answers = this.state.answers;
      let level2Correct = 0;
      let totalCorrect = 0;
      let excellent = 0;
      let completed = 0;
      let dataCorrect = 0;
      let finalCorrect = false;
      this.config.levels.forEach(function (level) {
        level.tasks.forEach(function (task) {
          const answer = answers[task.id];
          if (!answer) return;
          completed += 1;
          if (answer.selfAssessment === "excellent") excellent += 1;
          if (!answer.correct) return;
          totalCorrect += 1;
          if (level.number === 2) level2Correct += 1;
          if (task.id === "L5-1" || task.id === "L5-2") dataCorrect += 1;
          if (task.id === "L5-3") finalCorrect = true;
        });
      });
      return [
        { id: "source", unlocked: level2Correct >= 2 },
        { id: "data", unlocked: dataCorrect === 2 },
        { id: "critical", unlocked: totalCorrect >= 11 },
        { id: "evidence", unlocked: completed === this.allTasks().length && excellent >= 10 && totalCorrect >= 10 },
        { id: "final", unlocked: completed === this.allTasks().length && finalCorrect }
      ];
    },

    /* ------------------------------------------------------------
       ERROR / HELPERS
       ------------------------------------------------------------ */

    updateBodyModalState: function () {
      document.body.classList.toggle("is-modal-open", Boolean(this.root.querySelector(".modal")));
    },

    renderError: function () {
      document.body.classList.add("is-error-view");
      this.root.innerHTML = this.miniHeader() +
        '<main class="single-page error-page"><section class="panel error-panel">' +
          '<div class="error-mark" aria-hidden="true">!</div>' +
          '<p class="panel__kicker">' + escapeHtml(I18n.t("error.dataTitle")) + '</p>' +
          '<h1>' + escapeHtml(I18n.t("error.dataTitle")) + '</h1>' +
          '<p class="panel__lead">' + escapeHtml(I18n.t("error.dataText")) + '</p>' +
          (this.loadError ? '<p class="technical-detail">' + escapeHtml(this.loadError) + '</p>' : "") +
          '<div class="error-actions"><button type="button" class="btn btn--danger" data-action="error-reset">' + escapeHtml(I18n.t("error.reset")) + '</button><a class="btn btn--ghost" href="index.html">' + escapeHtml(I18n.t("error.mainMenu")) + '</a></div>' +
        '</section></main>' +
        this.renderGenericModal();
      this.updateBodyModalState();
    },

    /* ------------------------------------------------------------
       EXPORT
       ------------------------------------------------------------ */

    buildReport: function () {
      const state = this.state;
      const profile = state.profile;
      const tasks = this.allTasks();
      const answers = tasks.map(function (entry) {
        const task = entry.task;
        const answer = state.answers[task.id] || null;
        return {
          level: entry.level.number,
          levelTitle: I18n.localize(entry.level.title),
          taskId: task.id,
          taskTitle: I18n.localize(task.title),
          question: I18n.localize(task.question),
          options: task.options.map(function (option) { return I18n.localize(option); }),
          correctOption: optionLetter(task.correct) + ". " + I18n.localize(task.options[task.correct]),
          selectedOption: answer ? optionLetter(answer.optionIndex) + ". " + I18n.localize(task.options[answer.optionIndex]) : "",
          correct: answer ? answer.correct : null,
          argumentation: answer ? answer.text : "",
          selfAssessment: answer && answer.selfAssessment ? this.selfLabel(answer.selfAssessment) : "",
          xpAwarded: answer ? answer.awarded : 0,
          xpAvailable: task.xp,
          submittedAt: answer ? answer.submittedAt : "",
          explanation: I18n.localize(task.explanation)
        };
      }, this);

      const levelResults = this.config.levels.map(function (level) {
        const done = level.tasks.filter(function (task) { return Boolean(state.answers[task.id]); }, this).length;
        return {
          level: level.number,
          title: I18n.localize(level.title),
          tasksCompleted: done,
          tasksTotal: level.tasks.length,
          correct: this.levelCorrect(level),
          xpAwarded: this.levelXp(level),
          xpAvailable: level.xp
        };
      }, this);

      const duration = state.completedAt && state.startedAt ? new Date(state.completedAt).getTime() - new Date(state.startedAt).getTime() : 0;
      const achievements = this.achievements().map(function (achievement) {
        return {
          id: achievement.id,
          name: I18n.t("achievement." + achievement.id + ".name"),
          description: I18n.t("achievement." + achievement.id + ".desc"),
          unlocked: achievement.unlocked
        };
      });
      const completedTasks = Object.keys(state.answers).length;
      const allTasks = this.allTasks().length;

      return {
        project: "FAKE NEWS: DIGITAL ARCADE",
        reportGeneratedAt: new Date().toISOString(),
        language: I18n.getLang(),
        gameId: this.config.gameId,
        gameName: I18n.localize(this.config.gameName),
        teamName: profile.name,
        participantsCount: profile.participants.length,
        participants: profile.participants.slice(),
        registeredAt: profile.registeredAt,
        startedAt: state.startedAt,
        completedAt: state.completedAt,
        levelsCompleted: state.completedLevels.length,
        tasksCompleted: completedTasks,
        tasksTotal: allTasks,
        completionPercent: percent(completedTasks, allTasks),
        correctAnswers: this.countCorrect(),
        totalXp: state.xp,
        maxXp: 1000,
        xpPercent: percent(state.xp, 1000),
        selfAssessment: this.selfCounts(),
        achievements: achievements,
        durationSeconds: Math.max(0, Math.round(duration / 1000)),
        durationHuman: I18n.formatDuration(duration),
        levelResults: levelResults,
        answers: answers,
        rosterChanges: profile.compositionChanges.map(function (change) {
          return {
            at: change.at,
            beforeName: change.beforeName,
            afterName: change.afterName,
            beforeParticipants: change.beforeParticipants.slice(),
            afterParticipants: change.afterParticipants.slice()
          };
        }),
        note: I18n.t("game.simulationNote")
      };
    },

    csvCell: function (value) {
      const text = value === null || value === undefined ? "" : String(value);
      return '"' + text.replace(/"/g, '""') + '"';
    },

    downloadResults: function (format) {
      if (!this.state || !this.state.gameComplete) {
        this.toast(I18n.t("final.noData"), "error");
        return;
      }
      const report = this.buildReport();
      const base = "fake-news_" + this.config.gameId + "_" + safeFilename(report.teamName) + "_" + new Date().toISOString().slice(0, 10);
      let content = "";
      let mime = "";
      let extension = "";

      if (format === "csv") {
        const rows = [];
        rows.push([I18n.t("export.reportTitle")]);
        rows.push([I18n.t("export.game"), report.gameName]);
        rows.push([I18n.t("export.team"), report.teamName]);
        rows.push([I18n.t("export.participants"), report.participants.join("; ")]);
        rows.push([I18n.t("export.participantsCount"), report.participantsCount]);
        rows.push([I18n.t("export.registeredAt"), report.registeredAt]);
        rows.push([I18n.t("export.startedAt"), report.startedAt]);
        rows.push([I18n.t("export.completedAt"), report.completedAt]);
        rows.push([I18n.t("export.duration"), report.durationHuman]);
        rows.push([I18n.t("export.levelsCompleted"), report.levelsCompleted + " / " + this.config.levels.length]);
        rows.push([I18n.t("export.tasksCompleted"), report.tasksCompleted + " / " + this.allTasks().length]);
        rows.push([I18n.t("export.correctAnswers"), report.correctAnswers + " / " + this.allTasks().length]);
        rows.push([I18n.t("export.totalXp"), report.totalXp + " / 1000"]);
        rows.push([I18n.t("export.selfWeak"), report.selfAssessment.weak]);
        rows.push([I18n.t("export.selfGood"), report.selfAssessment.good]);
        rows.push([I18n.t("export.selfExcellent"), report.selfAssessment.excellent]);
        rows.push([I18n.t("export.completion"), report.completionPercent + "%"]);
        rows.push([I18n.t("final.achievements")]);
        report.achievements.forEach(function (achievement) {
          rows.push([achievement.name, achievement.unlocked ? I18n.t("final.achievementUnlocked") : I18n.t("final.achievementLocked"), achievement.description]);
        });
        rows.push([I18n.t("export.note"), report.note]);
        rows.push([]);
        rows.push([I18n.t("export.levelResults")]);
        rows.push([I18n.t("common.level"), I18n.t("export.title"), I18n.t("export.tasksCompletedShort"), I18n.t("export.correct"), I18n.t("export.xpAwarded"), I18n.t("export.xpAvailable")]);
        report.levelResults.forEach(function (level) {
          rows.push([level.level, level.title, level.tasksCompleted + " / " + level.tasksTotal, level.correct, level.xpAwarded, level.xpAvailable]);
        });
        rows.push([]);
        rows.push([I18n.t("export.taskResults")]);
        rows.push([I18n.t("common.level"), I18n.t("export.taskId"), I18n.t("export.task"), I18n.t("export.question"), I18n.t("export.selectedAnswer"), I18n.t("export.correctAnswer"), I18n.t("export.result"), I18n.t("export.argumentation"), I18n.t("export.selfAssessment"), I18n.t("export.xpAwarded"), I18n.t("export.xpAvailable"), I18n.t("export.submittedAt"), I18n.t("export.explanation")]);
        report.answers.forEach(function (answer) {
          rows.push([
            answer.level,
            answer.taskId,
            answer.taskTitle,
            answer.question,
            answer.selectedOption,
            answer.correctOption,
            answer.correct === null ? I18n.t("export.notSubmitted") : answer.correct ? I18n.t("export.correctResult") : I18n.t("export.incorrectResult"),
            answer.argumentation,
            answer.selfAssessment,
            answer.xpAwarded,
            answer.xpAvailable,
            answer.submittedAt,
            answer.explanation
          ]);
        });
        rows.push([]);
        rows.push([I18n.t("export.rosterChanges")]);
        if (report.rosterChanges.length === 0) {
          rows.push([I18n.t("export.noRosterChanges")]);
        } else {
          rows.push([I18n.t("export.changedAt"), I18n.t("export.teamBefore"), I18n.t("export.teamAfter"), I18n.t("export.participantsBefore"), I18n.t("export.participantsAfter")]);
          report.rosterChanges.forEach(function (change) {
            rows.push([change.at, change.beforeName, change.afterName, change.beforeParticipants.join("; "), change.afterParticipants.join("; ")]);
          });
        }
        content = "\uFEFF" + rows.map(function (row) {
          return row.map(this.csvCell, this).join(",");
        }, this).join("\r\n");
        mime = "text/csv;charset=utf-8";
        extension = "csv";
      } else {
        content = JSON.stringify(report, null, 2);
        mime = "application/json;charset=utf-8";
        extension = "json";
      }

      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = base + "." + extension;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      this.toast(I18n.t("final.exportDone"), "success");
    }
  };

  window.GameEngine = {
    init: function (config) {
      engine.init(config);
    }
  };
})();

/* ============================================================
   GAME CONTENT — THE TRUTH HUNTERS
   All cases, studies, organizations, people and publications
   are fictional educational simulations.
   ============================================================ */
(function () {
  "use strict";

  const B = function (en, ru) { return { en: en, ru: ru }; };
  const doc = function (variant, label, body) {
    return '<div class="doc doc--' + variant + '"><span class="doc__label">' + label + '</span>' + body + '</div>';
  };
  const photo = function (src, alt, caption) {
    return '<figure class="image-sim"><div class="image-sim__frame"><span class="image-sim__stamp">SIMULATED EVIDENCE</span>' +
      '<img class="image-sim__img" src="' + src + '" alt="' + alt + '">' +
      '<div class="image-sim__scene"><span>' + caption + '</span></div></div>' +
      '<figcaption><strong>EDUCATIONAL SIMULATION</strong> · ' + caption + '</figcaption></figure>';
  };
  const task = function (id, title, context, materials, question, options, correct, explanation, feedback) {
    return {
      id: id,
      title: title,
      context: context,
      materials: materials,
      question: question,
      options: options,
      correct: correct,
      explanation: explanation,
      feedback: feedback
    };
  };

  const levels = [];

  levels.push({
    number: 1,
    xp: 150,
    minutes: 5,
    title: B("SPOT THE FAKE", "НАЙДИ ФЕЙК"),
    description: B(
      "Separate verifiable facts from framing, emotional pressure and unsupported inference. Three noisy information fragments enter the newsroom.",
      "Отделяйте проверяемые факты от подачи, эмоционального давления и необоснованных выводов. В редакцию поступают три шумных информационных фрагмента."
    ),
    tasks: [
      task(
        "L1-1",
        B("The Misleading Headline", "Вводящий в заблуждение заголовок"),
        B(
          "A university press office promotes a pilot study of a memory app. A commercial account rewrites the release into a dramatic claim. Read the release, the abstract and the social post before deciding what the evidence actually supports.",
          "Пресс-служба университета продвигает пилотное исследование приложения для памяти. Коммерческий аккаунт превращает пресс-релиз в громкое заявление. Прочитайте релиз, тезисы и пост, прежде чем решать, что именно подтверждают данные."
        ),
        B(
          doc("release", "UNIVERSITY PRESS OFFICE — 14 MARCH 2026", '<p class="doc__headline">“RecallOS improves memory by 47% in four weeks”</p><p>The release says students using RecallOS “felt sharper and more confident”. It quotes the lead researcher: “The pilot is promising, but it was not designed to prove causation.”</p><p class="doc__source">EDUCATIONAL SIMULATION · fictional university and product</p>') +
          doc("study", "CONFERENCE ABSTRACT — NOT PEER REVIEWED", '<h4>RecallOS four-week pilot</h4><ul><li>48 healthy volunteers; 24 used RecallOS, 24 used a placebo app.</li><li>Primary outcome: delayed recall of a 30-word list after four weeks.</li><li>Recall score: 7.9 / 30 with RecallOS vs 7.1 / 30 with placebo. Difference 0.8 points; p = 0.21; 95% CI −0.5 to 2.1.</li><li>Secondary outcome: self-rated confidence rose from 5.1 to 7.5 on a 10-point scale (+47%).</li><li>No correction for multiple secondary comparisons.</li></ul>') +
          doc("post", "SOCIAL POST — 2.4M VIEWS", '<p class="doc__headline">“Science proves RecallOS restores 47% of your memory in 28 days.”</p><p>“The university is hiding the full result. Start the protocol before the waiting list closes.”</p><p class="doc__source">@memoryaccelerator · sponsored by RecallOS</p>'),
          doc("release", "ПРЕСС-СЛУЖБА УНИВЕРСИТЕТА — 14 МАРТА 2026", '<p class="doc__headline">«RecallOS улучшает память на 47% за четыре недели»</p><p>В релизе сказано, что студенты, использовавшие RecallOS, «чувствовали себя собраннее и увереннее». Руководитель исследования цитируется так: «Пилот выглядит многообещающе, но он не был задуман как доказательство причинности».</p><p class="doc__source">УЧЕБНАЯ СИМУЛЯЦИЯ · вымышленный университет и продукт</p>') +
          doc("study", "ТЕЗИСЫ КОНФЕРЕНЦИИ — БЕЗ РЕЦЕНЗИРОВАНИЯ", '<h4>Четырёхнедельный пилот RecallOS</h4><ul><li>48 здоровых добровольцев: 24 использовали RecallOS, 24 — приложение-плацебо.</li><li>Первичный исход: отсроченное воспроизведение списка из 30 слов через четыре недели.</li><li>Балл воспроизведения: 7,9 / 30 с RecallOS против 7,1 / 30 с плацебо. Разница 0,8 балла; p = 0,21; 95% ДИ от −0,5 до 2,1.</li><li>Вторичный исход: самооценка уверенности выросла с 5,1 до 7,5 по 10-балльной шкале (+47%).</li><li>Поправка на множественные вторичные сравнения не проводилась.</li></ul>') +
          doc("post", "ПОСТ В СОЦСЕТИ — 2,4 МЛН ПРОСМОТРОВ", '<p class="doc__headline">«Наука доказала: RecallOS восстанавливает 47% памяти за 28 дней».</p><p>«Университет скрывает полный результат. Начните протокол, пока список ожидания не закрылся».</p><p class="doc__source">@memoryaccelerator · спонсор — RecallOS</p>')),
        B(
          "Which conclusion is most defensible?",
          "Какой вывод наиболее обоснован?"
        ),
        [
          B("The headline is accurate: a 47% improvement is too large to ignore.", "Заголовок точен: улучшение на 47% слишком велико, чтобы его игнорировать."),
          B("The study proves the app has no effect because the primary result was not statistically significant.", "Исследование доказывает, что приложение не работает, поскольку основной результат статистически незначим."),
          B("The headline is misleading: 47% is the change in self-rated confidence; the primary memory score rose by only 0.8 of 30 points and was not statistically significant. The pilot is inconclusive.", "Заголовок вводит в заблуждение: 47% — это изменение самооценки уверенности; первичный балл памяти вырос лишь на 0,8 из 30 и статистически незначим. Пилот не позволяет сделать определённый вывод."),
          B("The headline is acceptable because the study was conducted at a university.", "Заголовок допустим, потому что исследование проводилось в университете.")
        ],
        2,
        B(
          "The 47% figure describes a secondary, subjective measure: confidence rose from 5.1 to 7.5 on a ten-point scale. The primary memory outcome improved by 0.8 words out of 30 (about 2.7 percentage points), with p = 0.21 and a 95% confidence interval from −0.5 to 2.1. That interval is compatible with no effect and with a modest benefit, so the pilot is inconclusive rather than proof of either efficacy or uselessness. The social post also removes the study's limitations and invents a commercial urgency. The strongest conclusion criticises the mismatch between the headline and the evidence without overclaiming in the opposite direction.",
          "Показатель 47% относится к вторичному субъективному измерению: уверенность выросла с 5,1 до 7,5 по десятибалльной шкале. Первичный исход памяти улучшился на 0,8 слова из 30 (около 2,7 процентного пункта), p = 0,21, 95% доверительный интервал от −0,5 до 2,1. Такой интервал совместим и с отсутствием эффекта, и с умеренной пользой, поэтому пилот неопределёнен, а не доказывает ни эффективность, ни бесполезность. Пост также убирает ограничения исследования и создаёт коммерческую срочность. Самый сильный вывод критикует несоответствие заголовка доказательствам, не впадая в противоположную крайность."
        ),
        [
          B("The 47% refers to confidence, not memory. The primary outcome differed by 0.8 of 30 points and was not statistically significant; the post's causal claim is unsupported.", "47% относятся к уверенности, а не к памяти. Разница по первичному исходу — 0,8 из 30 баллов, результат статистически незначим; причинное утверждение поста не подтверждено."),
          B("A non-significant result is not proof of no effect. The confidence interval includes both no difference and a modest benefit, so the pilot cannot settle the question.", "Статистически незначимый результат не доказывает отсутствие эффекта. Доверительный интервал включает и отсутствие разницы, и умеренную пользу, поэтому пилот не решает вопрос."),
          B("This answer separates the observed confidence change from the memory claim, uses the correct denominator and significance information, and avoids converting uncertainty into proof of failure.", "Этот ответ отделяет наблюдаемое изменение уверенности от утверждения о памяти, корректно использует знаменатель и данные о значимости и не превращает неопределённость в доказательство провала."),
          B("University affiliation is not evidence for a causal headline. The claim must be judged by design, effect size, uncertainty and the match between wording and data.", "Принадлежность к университету не является доказательством причинного заголовка. Утверждение оценивают по дизайну, размеру эффекта, неопределённости и соответствию формулировки данным.")
        ]
      ),
      task(
        "L1-2",
        B("Fact or Opinion?", "Факт или мнение?"),
        B(
          "A city magazine publishes a feature about urban heat. Four statements are pulled from the article. The team must classify each statement by what kind of claim it is — not by whether the team agrees with it.",
          "Городской журнал публикует материал о городской жаре. Из статьи взяты четыре утверждения. Команде нужно классифицировать каждое по типу утверждения, а не по тому, согласна ли она с ним."
        ),
        B(
          doc("news", "THE CITY LEDGER — HEATWAVE SPECIAL", '<p class="doc__headline">“A city running out of shade”</p><ol><li><strong>Statement 1.</strong> “In July 2026 the city recorded 14 days above 35°C, the highest July count since the station opened in 1998.”</li><li><strong>Statement 2.</strong> “The tree-planting programme is the most effective heat policy the city has ever adopted.”</li><li><strong>Statement 3.</strong> “If the current trend continues, the city will average 40 days above 35°C by 2035.”</li><li><strong>Statement 4.</strong> “Residents feel abandoned by the municipality.”</li></ol><p class="doc__source">The article links to the municipal weather-station dataset for Statement 1. No survey or model documentation is linked for Statements 3 and 4.</p><p class="doc__source">EDUCATIONAL SIMULATION · fictional city and publication</p>'),
          doc("news", "THE CITY LEDGER — СПЕЦВЫПУСК О ЖАРЕ", '<p class="doc__headline">«Город, в котором заканчивается тень»</p><ol><li><strong>Утверждение 1.</strong> «В июле 2026 года в городе зафиксировали 14 дней выше 35°C — максимум для июля с момента открытия станции в 1998 году».</li><li><strong>Утверждение 2.</strong> «Программа посадки деревьев — самая эффективная политика города по борьбе с жарой за всю историю».</li><li><strong>Утверждение 3.</strong> «Если текущий тренд сохранится, к 2035 году город будет в среднем иметь 40 дней выше 35°C».</li><li><strong>Утверждение 4.</strong> «Жители чувствуют, что муниципалитет их бросил».</li></ol><p class="doc__source">К утверждению 1 статья ссылается на набор данных городской метеостанции. Для утверждений 3 и 4 нет ссылок на опрос или документацию модели.</p><p class="doc__source">УЧЕБНАЯ СИМУЛЯЦИЯ · вымышленный город и издание</p>')),
        B(
          "Which classification is most accurate?",
          "Какая классификация наиболее точна?"
        ),
        [
          B("1 fact; 2 opinion; 3 fact; 4 fact.", "1 — факт; 2 — мнение; 3 — факт; 4 — факт."),
          B("1 verifiable factual claim; 2 evaluative opinion; 3 conditional model projection; 4 unsupported generalisation about a population's feelings.", "1 — проверяемое фактическое утверждение; 2 — оценочное мнение; 3 — условный модельный прогноз; 4 — необоснованное обобщение о чувствах группы людей."),
          B("All four are opinions because every statement uses language.", "Все четыре — мнения, потому что любое утверждение использует язык."),
          B("1 opinion; 2 fact; 3 assumption; 4 fact.", "1 — мнение; 2 — факт; 3 — предположение; 4 — факт.")
        ],
        1,
        B(
          "Statement 1 is a factual claim that can be checked against station records, although its truth still depends on data quality. Statement 2 is evaluative: “most effective” requires a criterion and a comparison that the article does not provide. Statement 3 is a conditional projection from a model or trend, not an observed fact. Statement 4 could in principle be studied with a representative survey, but as written it is an unsupported generalisation about how a population feels. The key skill is not labelling everything “opinion”; it is identifying what evidence would be needed to test each claim.",
          "Утверждение 1 — фактическое: его можно проверить по записям станции, хотя истинность зависит от качества данных. Утверждение 2 — оценочное: «самая эффективная» требует критерия и сравнения, которых статья не даёт. Утверждение 3 — условный прогноз модели или тренда, а не наблюдённый факт. Утверждение 4 в принципе можно изучать репрезентативным опросом, но в нынешнем виде это необоснованное обобщение о чувствах группы. Ключевой навык — не называть всё «мнением», а определять, какие доказательства нужны для проверки каждого утверждения."
        ),
        [
          B("Statement 3 is a projection, not an observed fact, and Statement 4 is not a verified fact about residents' feelings. A checkable source exists only for Statement 1.", "Утверждение 3 — прогноз, а не наблюдённый факт; утверждение 4 не является проверенным фактом о чувствах жителей. Проверяемый источник есть только у утверждения 1."),
          B("This classification distinguishes verifiable facts, evaluative judgments, conditional forecasts and unsupported generalisations, and states what evidence each would require.", "Эта классификация различает проверяемые факты, оценочные суждения, условные прогнозы и необоснованные обобщения и указывает, какие доказательства нужны для каждого."),
          B("Calling everything an opinion erases the difference between claims that can be tested and claims that cannot. Language is always constructed, but that does not make all claims equally empirical.", "Называть всё мнением — значит стирать разницу между проверяемыми и непроверяемыми утверждениями. Язык всегда сконструирован, но это не делает все утверждения одинаково эмпирическими."),
          B("Statement 2 is evaluative, not factual, and Statement 4 lacks the survey evidence needed to support a claim about a population's feelings. The classification is reversed.", "Утверждение 2 оценочное, а не фактическое; утверждению 4 не хватает данных опроса, чтобы говорить о чувствах группы. Классификация перевёрнута.")
        ]
      ),
      task(
        "L1-3",
        B("Emotional Manipulation", "Эмоциональная манипуляция"),
        B(
          "An anonymous post about artificial intelligence in schools is spreading rapidly. It combines a dramatic number, a secret document and a threat to an entire generation. The team must identify the manipulation techniques and the evidence that is missing.",
          "Анонимный пост об искусственном интеллекте в школах быстро распространяется. Он объединяет пугающую цифру, секретный документ и угрозу целому поколению. Команде нужно выявить приёмы манипуляции и недостающие доказательства."
        ),
        B(
          doc("post", "VIRAL POST — 1.8M SHARES", '<p class="doc__headline">“LEAKED DOCUMENT: 68% OF STUDENTS HAVE LOST THE ABILITY TO WRITE. THEY ARE HIDING IT.”</p><p>“A source inside the ministry confirms it. Every parent should be terrified. The document is so explosive that officials refuse to publish it. Share before it disappears. Either we ban AI in schools now, or a generation will be lost.”</p><p class="doc__source">Anonymous account · no author, no date, no link to the document</p>') +
          doc("screenshot", "ATTACHED “EVIDENCE” — BLURRY PHOTO", '<p>A low-resolution photo of a memo. The only legible fragment reads: “68% of respondents reported…”. The sample, question wording and date are cropped out.</p><p class="doc__source">No document number, institution, methodology or independent copy.</p>') +
          doc("official", "MINISTRY RESPONSE — 16:40", '<p>“We have not seen this document. No internal report with this title is registered. We cannot confirm or deny a figure we cannot examine.”</p>') +
          '<p class="doc__footnote">EDUCATIONAL SIMULATION · fictional ministry, document and campaign</p>',
          doc("post", "ВИРУСНЫЙ ПОСТ — 1,8 МЛН РЕПОСТОВ", '<p class="doc__headline">«СЛИТЫЙ ДОКУМЕНТ: 68% ШКОЛЬНИКОВ ПОТЕРЯЛИ СПОСОБНОСТЬ ПИСАТЬ. ЭТО СКРЫВАЮТ».</p><p>«Источник в министерстве подтверждает. Каждый родитель должен быть в ужасе. Документ настолько взрывоопасен, что чиновники отказываются его публиковать. Поделитесь, пока он не исчез. Либо мы запрещаем ИИ в школах сейчас, либо теряем целое поколение».</p><p class="doc__source">Анонимный аккаунт · нет автора, даты и ссылки на документ</p>') +
          doc("screenshot", "«ДОКАЗАТЕЛЬСТВО» — РАЗМЫТОЕ ФОТО", '<p>Фотография документа низкого разрешения. Единственный читаемый фрагмент: «68% респондентов сообщили…». Выборка, формулировка вопроса и дата обрезаны.</p><p class="doc__source">Нет номера документа, учреждения, методологии и независимой копии.</p>') +
          doc("official", "ОТВЕТ МИНИСТЕРСТВА — 16:40", '<p>«Мы не видели этот документ. Внутренний отчёт с таким названием не зарегистрирован. Мы не можем подтвердить или опровергнуть цифру, которую невозможно изучить».</p>') +
          '<p class="doc__footnote">УЧЕБНАЯ СИМУЛЯЦИЯ · вымышленное министерство, документ и кампания</p>'
        ),
        B(
          "Which analysis best identifies the manipulation techniques and the missing evidence?",
          "Какой анализ лучше всего выявляет приёмы манипуляции и недостающие доказательства?"
        ),
        [
          B("The post is acceptable awareness-raising because it includes a percentage and a whistleblower.", "Пост допустим как привлечение внимания: в нём есть процент и информатор."),
          B("It uses fear appeal, anonymous authority, urgency and a false dilemma; the missing evidence includes the document, sample, question wording and independent verification.", "Используются апелляция к страху, анонимный авторитет, срочность и ложная дилемма; недостают документ, выборка, формулировка вопроса и независимая проверка."),
          B("The only manipulation is emotional vocabulary; removing adjectives would make the claim verified.", "Единственная манипуляция — эмоциональная лексика; если убрать прилагательные, утверждение станет проверенным."),
          B("The post is reliable because the ministry did not explicitly deny the 68% figure.", "Пост надёжен, потому что министерство прямо не опровергло цифру 68%.")
        ],
        1,
        B(
          "The post combines several manipulation techniques: fear (“terrified”, “a generation will be lost”), anonymous authority (“a source inside the ministry”), urgency and scarcity (“share before it disappears”), and a false dilemma (“ban AI now or lose a generation”). The number is presented without its denominator, question wording, sample or date. A blurry fragment is not a verifiable document. The ministry's inability to confirm an unseen document is not proof that the document is fake, but it is also not confirmation. The correct response is to withhold belief, request the primary document and check independent evidence — not to treat the absence of a denial as proof.",
          "Пост объединяет несколько приёмов: страх («в ужасе», «потеряем поколение»), анонимный авторитет («источник в министерстве»), срочность и дефицит («поделитесь, пока не исчез»), ложную дилемму («запретить ИИ сейчас или потерять поколение»). Цифра приведена без знаменателя, формулировки вопроса, выборки и даты. Размытый фрагмент не является проверяемым документом. Неспособность министерства подтвердить невидимый документ не доказывает, что документ фальшивый, но и не подтверждает его. Правильная реакция — воздержаться от убеждения, запросить первоисточник и проверить независимые данные, а не считать отсутствие опровержения доказательством."
        ),
        [
          B("A percentage and an anonymous source do not make a claim verifiable. The post supplies no denominator, method or accessible document.", "Процент и анонимный источник не делают утверждение проверяемым. В посте нет знаменателя, метода и доступного документа."),
          B("This answer names the rhetorical techniques and the specific missing evidence, and it avoids treating either the post or the ministry's response as proof.", "Этот ответ называет риторические приёмы и конкретные недостающие доказательства и не считает доказательством ни сам пост, ни ответ министерства."),
          B("Removing adjectives would not create evidence. The underlying statistic would still lack a sample, question wording and a primary document.", "Удаление прилагательных не создаст доказательств. У статистики всё равно не будет выборки, формулировки вопроса и первоисточника."),
          B("A non-denial is not confirmation. The ministry says it cannot examine the document; that leaves the claim unverified, not proven.", "Отсутствие опровержения не является подтверждением. Министерство говорит, что не может изучить документ; утверждение остаётся непроверенным, а не доказанным.")
        ]
      )
    ]
  });

  levels.push({
    number: 2,
    xp: 150,
    taskXp: [50, 50, 50],
    minutes: 6,
    title: B("SOURCE INVESTIGATION", "РАССЛЕДОВАНИЕ ИСТОЧНИКОВ"),
    description: B(
      "Follow a story upstream, compare editorial transparency and recover the context that changes what a quotation means. A source is not just a website: it is a chain of evidence, incentives and editorial choices.",
      "Проследите новость до первоисточника, сравните прозрачность редакций и восстановите контекст, который меняет смысл цитаты. Источник — это не просто сайт, а цепочка доказательств, интересов и редакционных решений."
    ),
    tasks: [
      task(
        "L2-1",
        B("Who Is the Original Source?", "Кто первоисточник?"),
        B(
          "Four outlets publish versions of the same transport story within two hours. The team must identify the earliest evidence rather than the earliest timestamp, and test whether the headline is supported even by the primary document.",
          "Четыре издания публикуют версии одной транспортной новости в течение двух часов. Команде нужно найти самые ранние доказательства, а не самую раннюю отметку времени, и проверить, подтверждает ли заголовок даже первоисточник."
        ),
        B(
          doc("post", "CITYPULSE NOW — 10:12", '<p class="doc__headline">“City to replace entire bus fleet with hydrogen by 2028”</p><p>CityPulse cites “a document obtained by our newsroom”. No document link, no named official and no direct quotation are provided.</p><p class="doc__source">EDUCATIONAL SIMULATION · fictional outlets and transport authority</p>') +
          doc("news", "TRANSIT WEEKLY — 10:40", '<p>Transit Weekly reports that the Metro Transit Board approved a hydrogen pilot. The article links directly to the board agenda published at 09:00 and to the approved minutes.</p><p>It quotes Resolution 2026-14: a feasibility study and a three-route pilot, subject to procurement and safety review.</p>') +
          doc("social", "MOBILITY DAILY — 11:05", '<p>“CityPulse reports that the entire fleet will be hydrogen by 2028.” The post links to CityPulse, not to any official document.</p>') +
          doc("post", "URBAN FUTURES BLOG — 12:00", '<p>The blog repeats Transit Weekly, then adds its own estimate that 400 buses will be replaced. The estimate is labelled “analysis”, but no calculation is shown.</p>') +
          doc("official", "PRIMARY DOCUMENT — METRO TRANSIT BOARD", '<p><strong>Resolution 2026-14, published 09:00:</strong> “Approve a feasibility study and a three-route hydrogen pilot, subject to procurement and safety review.”</p><p>The document contains no commitment to replace the entire fleet by 2028.</p><p class="doc__source">Municipal board agenda and minutes · educational simulation</p>'),
          doc("post", "CITYPULSE NOW — 10:12", '<p class="doc__headline">«Город полностью заменит автобусный парк на водородный к 2028 году»</p><p>CityPulse ссылается на «документ, полученный нашей редакцией». Ссылки на документ, имени чиновника и прямой цитаты нет.</p><p class="doc__source">УЧЕБНАЯ СИМУЛЯЦИЯ · вымышленные издания и транспортное управление</p>') +
          doc("news", "TRANSIT WEEKLY — 10:40", '<p>Transit Weekly сообщает, что совет Metro Transit утвердил водородный пилот. Статья напрямую ссылается на повестку совета, опубликованную в 09:00, и на утверждённый протокол.</p><p>Приводится резолюция 2026-14: технико-экономическое обоснование и пилот на трёх маршрутах при условии закупок и проверки безопасности.</p>') +
          doc("social", "MOBILITY DAILY — 11:05", '<p>«CityPulse сообщает, что весь парк станет водородным к 2028 году». Пост ссылается на CityPulse, а не на официальный документ.</p>') +
          doc("post", "URBAN FUTURES BLOG — 12:00", '<p>Блог повторяет материал Transit Weekly и добавляет собственную оценку: будто бы заменят 400 автобусов. Оценка названа «анализом», но расчёт не показан.</p>') +
          doc("official", "ПЕРВОИСТОЧНИК — СОВЕТ METRO TRANSIT", '<p><strong>Резолюция 2026-14, опубликована в 09:00:</strong> «Утвердить технико-экономическое обоснование и пилот на трёх маршрутах с водородными автобусами при условии закупок и проверки безопасности».</p><p>В документе нет обязательства заменить весь парк к 2028 году.</p><p class="doc__source">Повестка и протокол муниципального совета · учебная симуляция</p>')
        ),
        B(
          "Which item is the original source, and which conclusion about the headline is best supported?",
          "Какой материал является первоисточником и какой вывод о заголовке лучше всего подтверждён?"
        ),
        [
          B("CityPulse is the original source because it published first.", "CityPulse — первоисточник, потому что опубликовал раньше всех."),
          B("The Metro Transit Board agenda and minutes are the primary source; Transit Weekly links to them, and the actual resolution supports only a feasibility study and a three-route pilot, not a complete fleet replacement.", "Первоисточник — повестка и протокол совета Metro Transit; Transit Weekly ссылается на них, а сама резолюция предполагает лишь технико-экономическое обоснование и пилот на трёх маршрутах, а не полную замену парка."),
          B("The Urban Futures Blog is the best source because it contains the most detail, including a fleet estimate.", "Блог Urban Futures — лучший источник, потому что содержит больше всего деталей, включая оценку парка."),
          B("All four publications are independent originals because each adds a new sentence.", "Все четыре публикации — независимые первоисточники, потому что каждая добавляет новое предложение.")
        ],
        1,
        B(
          "An early timestamp shows who published first, not who discovered or authorised the information. CityPulse is an early secondary report: it describes a document without exposing it. Transit Weekly points to a board agenda published at 09:00, before any news coverage, and to approved minutes. Those are primary documents that can be inspected independently. The resolution authorises a feasibility study and a small pilot; it does not promise a complete hydrogen fleet by 2028. The blog’s extra detail is downstream speculation, not independent confirmation. The strongest answer therefore traces the chain to the primary document and checks whether even that document supports the headline. Good source work does not stop at the earliest article; it asks what the earliest evidence actually says.",
          "Ранняя отметка времени показывает, кто опубликовал первым, а не кто обнаружил или утвердил информацию. CityPulse — ранний вторичный материал: он описывает документ, не показывая его. Transit Weekly ссылается на повестку совета, опубликованную в 09:00, до любых публикаций, и на утверждённый протокол. Это первичные документы, которые можно независимо изучить. Резолюция разрешает технико-экономическое обоснование и небольшой пилот; она не обещает полную замену парка на водород к 2028 году. Дополнительные детали блога — вторичная спекуляция, а не независимое подтверждение. Самый сильный ответ прослеживает цепочку до первичного документа и проверяет, подтверждает ли заголовок хотя бы он. Хорошая проверка источников не останавливается на самой ранней статье: она спрашивает, что на самом деле говорят самые ранние доказательства."
        ),
        [
          B("Publication time establishes priority, not origin. An early article that does not expose its document is still a secondary report.", "Время публикации устанавливает первенство, но не происхождение. Ранняя статья, не показывающая документ, остаётся вторичным материалом."),
          B("This answer distinguishes report from evidence, follows the link to a pre-publication primary document and checks whether the document supports the headline. It is the strongest option because it can be independently verified.", "Этот ответ отличает сообщение от доказательства, прослеживает ссылку к первичному документу, опубликованному до новостей, и проверяет, подтверждает ли документ заголовок. Это сильнейший вариант, поскольку его можно независимо проверить."),
          B("Extra detail is not automatically independent evidence. The blog may be repeating the same chain and adding unsupported estimates.", "Дополнительные детали не являются автоматически независимым доказательством. Блог может повторять ту же цепочку и добавлять необоснованные оценки."),
          B("Adding new sentences does not create a new original source. Aggregation and commentary remain downstream of the evidence chain.", "Новые предложения не создают новый первоисточник. Агрегация и комментарии остаются ниже по цепочке доказательств.")
        ]
      ),
      task(
        "L2-2",
        B("Check the Credibility", "Проверьте надёжность"),
        B(
          "Two articles describe the same blue-light study. One is designed to sell a product; the other exposes its methods and limitations. Credibility is not a yes-or-no property of a brand: it depends on authorship, evidence, transparency and independent checkability.",
          "Две статьи описывают одно и то же исследование синего света. Одна создана для продажи продукта, другая раскрывает методы и ограничения. Надёжность — не бинарное свойство бренда: она зависит от авторства, доказательств, прозрачности и возможности независимой проверки."
        ),
        B(
          doc("post", "HEALTHBUZZ — “WELLNESS NEWS”", '<p class="doc__headline">“Blue light before bed is silently destroying your sleep”</p><p>By “HealthBuzz Newsroom”. The article says “a new study proves” filters are essential, but gives no sample size, method, effect size or link to the research.</p><p>A shopping link for blue-light glasses appears above the article. A small footer says HealthBuzz may earn a commission from purchases.</p>') +
          doc("official", "NORTHFIELD UNIVERSITY — RESEARCH NEWS", '<p class="doc__headline">“Blue-light filters shift sleep timing by about six minutes in a four-week crossover trial”</p><p>By named science journalist A. Rahman. The page links to the full preprint, the protocol and the statistical analysis plan.</p><ul><li>312 adults; randomised crossover; filter versus neutral lens.</li><li>Sleep-onset latency: 6 minutes shorter with the filter (95% CI 1 to 11 minutes).</li><li>No statistically detectable difference in total sleep time or next-day alertness.</li><li>Public research funding; authors report no financial conflicts.</li><li>Preprint: not yet peer reviewed; one university setting.</li></ul><p class="doc__source">EDUCATIONAL SIMULATION · fictional university, outlet and trial</p>'),
          doc("post", "HEALTHBUZZ — «НОВОСТИ ЗДОРОВЬЯ»", '<p class="doc__headline">«Синий свет перед сном незаметно разрушает ваш сон»</p><p>Автор — «редакция HealthBuzz». Статья утверждает, что «новое исследование доказывает» необходимость фильтров, но не приводит размер выборки, метод, величину эффекта или ссылку на исследование.</p><p>Над статьёй размещена ссылка на покупку очков с защитой от синего света. В небольшом примечании сказано, что HealthBuzz может получать комиссию с покупок.</p>') +
          doc("official", "УНИВЕРСИТЕТ НОРТФИЛД — НОВОСТИ НАУКИ", '<p class="doc__headline">«Фильтры синего света сдвигают время засыпания примерно на шесть минут в четырёхнедельном перекрёстном исследовании»</p><p>Автор — научный журналист А. Рахман. Страница ссылается на полный препринт, протокол и план статистического анализа.</p><ul><li>312 взрослых; рандомизированный перекрёстный дизайн; фильтр против нейтральной линзы.</li><li>Латентность засыпания: на 6 минут короче с фильтром (95% ДИ от 1 до 11 минут).</li><li>Статистически обнаружимой разницы в общем времени сна и дневной бодрости нет.</li><li>Государственное финансирование; авторы сообщают об отсутствии финансовых конфликтов.</li><li>Препринт: ещё не прошёл рецензирование; одно университетское учреждение.</li></ul><p class="doc__source">УЧЕБНАЯ СИМУЛЯЦИЯ · вымышленные университет, издание и исследование</p>')
        ),
        B(
          "Which source is more credible for the specific claim, and why?",
          "Какой источник более надёжен для данного конкретного утверждения и почему?"
        ),
        [
          B("HealthBuzz, because it is shorter and easier for a general audience to understand.", "HealthBuzz, потому что материал короче и понятнее широкой аудитории."),
          B("The university report, because it names the author and journalist, links to methods and data, reports effect size and uncertainty, discloses limitations and can be independently checked — while still correctly labelling the evidence as a preliminary preprint.", "Отчёт университета, потому что названы автор и журналист, есть ссылки на методы и данные, указаны величина эффекта и неопределённость, раскрыты ограничения и возможна независимая проверка, при этом доказательство корректно названо предварительным препринтом."),
          B("Both are equally credible because they discuss the same topic and both use numbers.", "Оба одинаково надёжны, потому что обсуждают одну тему и используют числа."),
          B("Neither is credible because a preprint has not yet been peer reviewed.", "Ни один не заслуживает доверия, потому что препринт ещё не прошёл рецензирование.")
        ],
        1,
        B(
          "Credibility is specific to a claim and supported by inspectable evidence. The university report is more credible here because it identifies who wrote it, links to the protocol and data, reports a six-minute effect with a confidence interval, admits that other outcomes showed no detectable difference and states that the paper is a preprint. The commercial article gives no denominator, method or document, and it has a direct financial incentive in the product it promotes. That does not automatically make its claim false, but it makes the claim much harder to verify. A preprint is not worthless: it can be examined, criticised and replicated. The strongest choice rewards transparency and checkability rather than confident language or simplicity.",
          "Надёжность привязана к конкретному утверждению и подтверждается проверяемыми доказательствами. Отчёт университета здесь надёжнее: указано, кто его написал, есть ссылки на протокол и данные, сообщается эффект в шесть минут с доверительным интервалом, признаётся отсутствие обнаружимой разницы по другим исходам и статус препринта. Коммерческая статья не даёт знаменателя, метода и документа, а у издания есть прямой финансовый интерес в продвигаемом продукте. Это не делает утверждение автоматически ложным, но сильно затрудняет проверку. Препринт не бесполезен: его можно изучить, критиковать и воспроизвести. Сильнейший выбор поощряет прозрачность и проверяемость, а не уверенный тон или простоту."
        ),
        [
          B("Accessibility is a writing virtue, not evidence of reliability. Short texts can omit the information needed to test a claim.", "Доступность — достоинство текста, а не доказательство надёжности. Короткий текст может опускать сведения, необходимые для проверки."),
          B("This answer rewards named authorship, methods, uncertainty, disclosed limitations and checkability, while acknowledging the preprint limitation. It is the strongest option because it evaluates the evidence rather than the brand.", "Этот ответ учитывает названное авторство, методы, неопределённость, раскрытые ограничения и проверяемость, одновременно признавая ограничение препринта. Это сильнейший вариант, потому что оценивает доказательства, а не бренд."),
          B("A shared topic and the presence of numbers do not equal equal credibility. The two articles provide very different levels of verifiable information.", "Общая тема и наличие чисел не означают равной надёжности. Статьи дают совершенно разный объём проверяемой информации."),
          B("Peer review is valuable, but it is not the only test of credibility. A transparent preprint with data can be assessed and may be stronger than an opaque commercial claim.", "Рецензирование ценно, но это не единственный критерий надёжности. Прозрачный препринт с данными можно оценить, и он может быть сильнее непрозрачного коммерческого утверждения.")
        ]
      ),
      task(
        "L2-3",
        B("Context Matters", "Контекст решает"),
        B(
          "A scientist’s sentence is cropped and turned into a slogan. The team must reconstruct the question, the surrounding explanation and the evidence needed to understand what was actually said.",
          "Фразу учёного обрезают и превращают в лозунг. Команде нужно восстановить вопрос, окружающее объяснение и доказательства, необходимые для понимания сказанного."
        ),
        B(
          doc("quote", "FULL PRESS-CONFERENCE EXCERPT — 12 SEPTEMBER 2026", '<p><strong>Reporter:</strong> “Should a positive rapid test be treated as proof that someone is contagious?”</p><p><strong>Dr. Lena Ortiz:</strong> “We should not treat every positive test as proof of infectiousness. In a low-prevalence setting, even a good test can produce more false positives than true positives. That is why a positive result needs confirmatory testing and clinical context.”</p><p class="doc__source">Transcript published by the regional health authority · educational simulation</p>') +
          doc("post", "VIRAL POST — 780K VIEWS", '<p class="doc__headline">“Top scientist says positive tests are MEANINGLESS.”</p><p>— Dr. Lena Ortiz</p><p>The quote card stops after the word “infectiousness”. The question, the explanation about prevalence and the recommendation for confirmatory testing are omitted.</p>') +
          doc("note", "WHAT THE CROP REMOVES", '<ul><li>The reporter’s question.</li><li>The distinction between a positive test and proof of infectiousness.</li><li>The role of disease prevalence and false positives.</li><li>The scientist’s recommendation: confirmatory testing and clinical context.</li></ul>'),
          doc("quote", "ФРАГМЕНТ ПРЕСС-КОНФЕРЕНЦИИ — 12 СЕНТЯБРЯ 2026", '<p><strong>Журналист:</strong> «Следует ли считать положительный экспресс-тест доказательством того, что человек заразен?»</p><p><strong>Д-р Лена Ортис:</strong> «Не каждый положительный тест следует считать доказательством заразности. При низкой распространённости даже хороший тест может давать больше ложноположительных результатов, чем истинноположительных. Поэтому положительный результат требует подтверждающего теста и клинического контекста».</p><p class="doc__source">Расшифровка регионального органа здравоохранения · учебная симуляция</p>') +
          doc("post", "ВИРУСНЫЙ ПОСТ — 780 ТЫС. ПРОСМОТРОВ", '<p class="doc__headline">«Ведущий учёный: положительные тесты БЕССМЫСЛЕННЫ».</p><p>— Д-р Лена Ортис</p><p>Цитата обрывается после слова «заразности». Вопрос, объяснение о распространённости и рекомендация подтверждающего тестирования опущены.</p>') +
          doc("note", "ЧТО УБРАЛО КАДРИРОВАНИЕ", '<ul><li>Вопрос журналиста.</li><li>Различие между положительным тестом и доказательством заразности.</li><li>Роль распространённости болезни и ложноположительных результатов.</li><li>Рекомендацию учёного: подтверждающий тест и клинический контекст.</li></ul>')
        ),
        B(
          "What information is necessary to interpret the quotation correctly?",
          "Какая информация необходима для корректной интерпретации цитаты?"
        ),
        [
          B("The scientist’s age and political affiliation.", "Возраст и политическая принадлежность учёного."),
          B("The reporter’s question, the full surrounding explanation about prevalence and test accuracy, the distinction between infection and infectiousness, and the recommendation for confirmatory testing.", "Вопрос журналиста, полное объяснение о распространённости и точности теста, различие между инфицированностью и заразностью, а также рекомендация подтверждающего тестирования."),
          B("The number of followers on the account that published the quote card.", "Количество подписчиков у аккаунта, опубликовавшего карточку с цитатой."),
          B("Nothing else: the first sentence is sufficient by itself.", "Ничего больше: первого предложения достаточно самого по себе.")
        ],
        1,
        B(
          "The cropped card preserves a sentence but removes its function. Dr. Ortiz was answering a specific question about whether a positive test proves infectiousness, not whether tests are useful. Her explanation depends on prevalence: when few people are infected, false positives can form a larger share of positive results even if the test performs well. The omitted recommendation is confirmatory testing and clinical context. To interpret the quote, a reader needs the question, the full answer, the distinction between being infected and being infectious, and the evidence and definitions behind those claims. The scientist’s demographics are irrelevant to the logic of the statement, and popularity is not evidence. Restoring context does not mean automatically accepting the claim; it means giving the claim its actual meaning before evaluating it.",
          "Обрезанная карточка сохраняет предложение, но убирает его функцию. Д-р Ортис отвечала на конкретный вопрос о том, доказывает ли положительный тест заразность, а не о том, полезны ли тесты. Её объяснение зависит от распространённости: когда инфицированных мало, ложноположительные результаты могут составлять большую долю положительных даже при хорошем тесте. Опущенная рекомендация — подтверждающий тест и клинический контекст. Для интерпретации цитаты читателю нужны вопрос, полный ответ, различие между инфицированностью и заразностью, а также доказательства и определения, стоящие за утверждениями. Демографические характеристики учёного не относятся к логике высказывания, а популярность не является доказательством. Восстановление контекста не означает автоматического принятия утверждения; оно означает возвращение утверждению его реального смысла до оценки."
        ),
        [
          B("Personal characteristics do not resolve what the sentence meant. Relevance, not identity, determines which context is needed.", "Личные характеристики не объясняют смысл фразы. Для контекста важна релевантность, а не идентичность."),
          B("This answer restores the question, the explanatory mechanism and the recommendation that the quote card removed. It is the strongest option because it makes the statement interpretable without assuming it is true.", "Этот ответ восстанавливает вопрос, механизм объяснения и рекомендацию, удалённые карточкой. Это сильнейший вариант, потому что делает высказывание интерпретируемым, не предполагая его истинности."),
          B("Audience size measures attention, not accuracy or meaning. A popular crop can still distort a quotation.", "Размер аудитории измеряет внимание, а не точность или смысл. Популярный фрагмент всё равно может искажать цитату."),
          B("The first sentence explicitly warns against treating a test as proof of infectiousness; it does not say tests are meaningless. The omitted qualification is the point.", "Первое предложение прямо предостерегает от трактовки теста как доказательства заразности; оно не говорит, что тесты бессмысленны. Опущенное уточнение и есть суть.")
        ]
      )
    ]
  });

  levels.push({
    number: 3,
    xp: 170,
    taskXp: [60, 60, 50],
    minutes: 6,
    title: B("IMAGE VERIFICATION", "ПРОВЕРКА ИЗОБРАЖЕНИЙ"),
    description: B(
      "A real photograph can still tell a false story. Test the caption, locate the image in time and space, and separate what is visible from what requires additional evidence.",
      "Настоящая фотография всё равно может рассказывать ложную историю. Проверьте подпись, установите время и место съёмки и отделите видимое от того, что требует дополнительных доказательств."
    ),
    tasks: [
      task(
        "L3-1",
        B("Real Photo or Wrong Context?", "Настоящее фото или ложный контекст?"),
        B(
          "A dramatic flood photograph spreads with a “breaking news” caption. The image itself may be authentic. The team must decide whether it proves the event described in the post.",
          "Драматичная фотография наводнения распространяется с подписью «срочно». Само изображение может быть подлинным. Команде нужно решить, доказывает ли оно событие, описанное в посте."
        ),
        B(
          doc("post", "SOCIAL POST — 09:14", '<p class="doc__headline">“BREAKING: Massive flood hits Riverdale today — streets underwater”</p><p>“Authorities are overwhelmed. Do not travel. Share to warn your family.”</p><p class="doc__source">@riverdale_now · no date, photographer or location tag</p>') +
          photo("assets/images/flood-street.svg", "Simulated photograph of a flooded street with a stranded car and a Riverdale Avenue sign", "Screenshot from @riverdale_now · water covers Riverdale Avenue and a red car") +
          doc("forensic", "REVERSE IMAGE SEARCH — RESULTS", '<ul><li>The identical image is first indexed on 14 July 2019 in a Riverdale Gazette article about a storm that produced 80 mm of rain.</li><li>The 2019 article credits photographer M. Alvarez and identifies the same intersection.</li><li>A footbridge installed in 2022 is absent from the photograph, consistent with an earlier date.</li><li>The social platform has removed the original file metadata.</li></ul><p class="doc__source">Reverse-search result · educational simulation</p>') +
          doc("data", "CURRENT WEATHER — RIVERDALE, TODAY", '<p>Rainfall in the last 24 hours: <strong>4.2 mm</strong>. No flood warning is active. The river gauge is <strong>1.1 m below</strong> its alert level.</p>'),
          doc("post", "ПОСТ В СОЦСЕТИ — 09:14", '<p class="doc__headline">«СРОЧНО: сегодня на Ривердейл обрушилось сильное наводнение — улицы под водой»</p><p>«Власти не справляются. Не выезжайте. Поделитесь, чтобы предупредить близких».</p><p class="doc__source">@riverdale_now · нет даты, автора и геометки</p>') +
          photo("assets/images/flood-street.svg", "Учебная фотография затопленной улицы с заглохшим автомобилем и указателем Riverdale Avenue", "Скриншот от @riverdale_now · вода на Ривердейл-авеню и красный автомобиль") +
          doc("forensic", "ОБРАТНЫЙ ПОИСК ИЗОБРАЖЕНИЯ — РЕЗУЛЬТАТЫ", '<ul><li>Идентичное изображение впервые проиндексировано 14 июля 2019 года в статье Riverdale Gazette о шторме, принёсшем 80 мм осадков.</li><li>В статье 2019 года указан фотограф М. Альварес и тот же перекрёсток.</li><li>Пешеходный мост, установленный в 2022 году, на фотографии отсутствует, что согласуется с более ранней датой.</li><li>Социальная платформа удалила исходные метаданные файла.</li></ul><p class="doc__source">Результат обратного поиска · учебная симуляция</p>') +
          doc("data", "ТЕКУЩАЯ ПОГОДА — РИВЕРДЕЙЛ, СЕГОДНЯ", '<p>Осадки за последние 24 часа: <strong>4,2 мм</strong>. Предупреждение о наводнении не действует. Уровень реки <strong>на 1,1 м ниже</strong> порога тревоги.</p>')
        ),
        B(
          "What conclusion is best supported by the combined evidence?",
          "Какой вывод лучше всего подтверждается совокупностью доказательств?"
        ),
        [
          B("The photograph proves that a major flood occurred today.", "Фотография доказывает, что сегодня произошло сильное наводнение."),
          B("The photograph is authentic but the “today” claim is unsupported: it appears to document an earlier event and cannot serve as current evidence without independent confirmation.", "Фотография подлинная, но утверждение «сегодня» не подтверждено: она, по-видимому, относится к более раннему событию и не может служить доказательством текущего события без независимого подтверждения."),
          B("The photograph must be AI-generated because its metadata is missing.", "Фотография наверняка сгенерирована ИИ, потому что метаданные отсутствуют."),
          B("The photograph is fake because Riverdale does not experience floods.", "Фотография поддельная, потому что в Ривердейле не бывает наводнений.")
        ],
        1,
        B(
          "The image is probably a genuine 2019 photograph reused in a new context. A reverse search finds an earlier publication, the same intersection and a landmark absent after 2022. Current weather data also conflicts with the “massive flood” caption. That combination makes the photograph stale evidence, not proof of a present event. It does not prove the image was generated or manipulated: removing metadata is common on social platforms and is not evidence of fabrication. Nor does one weather station prove that no localised flooding could occur somewhere; the stronger point is that this image does not establish today’s event. The correct verdict separates three questions: Is the image authentic? What does it show? Does it support the claim attached to it? Here the answers are probably yes, an earlier flood, and no.",
          "Изображение, вероятно, является подлинной фотографией 2019 года, повторно использованной в новом контексте. Обратный поиск находит более раннюю публикацию, тот же перекрёсток и ориентир, отсутствовавший после 2022 года. Текущие погодные данные также противоречат подписи о «сильном наводнении». В совокупности это делает фотографию устаревшим доказательством, а не доказательством текущего события. Это не доказывает, что изображение сгенерировано или изменено: удаление метаданных на соцплатформах — обычное дело и не является доказательством подделки. И одна метеостанция не доказывает, что локального затопления не могло быть где-то ещё; сильный вывод в том, что данное изображение не устанавливает сегодняшнее событие. Правильный вердикт разделяет три вопроса: подлинно ли изображение, что оно показывает и подтверждает ли оно прикреплённое утверждение. Здесь ответы: вероятно да, более раннее наводнение, нет."
        ),
        [
          B("A real image can be real and still irrelevant. The photograph is old; it does not show today’s conditions.", "Настоящее изображение может быть подлинным, но не относиться к делу. Фотография старая и не показывает сегодняшнюю ситуацию."),
          B("This answer separates authenticity from context, uses independent reverse-search and weather evidence, and avoids overclaiming manipulation. It is the strongest option because it matches the evidence without treating uncertainty as proof of fraud.", "Этот ответ отделяет подлинность от контекста, использует независимые данные обратного поиска и погоды и не спешит объявлять манипуляцию. Это сильнейший вариант, потому что соответствует доказательствам и не превращает неопределённость в доказательство мошенничества."),
          B("Missing metadata is common and does not prove synthetic generation. The earlier publication makes an AI explanation unnecessary.", "Отсутствие метаданных встречается часто и не доказывает синтетическое происхождение. Более ранняя публикация делает объяснение через ИИ излишним."),
          B("Floods can occur in many places, so this is not a valid reason to reject the image. The claim fails because of timing and context, not geography.", "Наводнения возможны во многих местах, поэтому это не основание отвергать изображение. Утверждение рушится из-за времени и контекста, а не географии.")
        ]
      ),
      task(
        "L3-2",
        B("The Viral Image", "Вирусное изображение"),
        B(
          "A photograph of a shark fin in a flooded motorway spreads without a date, place or original uploader. The team must choose the most defensible verification route, not the most entertaining comment.",
          "Фотография акульего плавника на затопленной автомагистрали распространяется без даты, места и автора. Команде нужно выбрать наиболее обоснованный путь проверки, а не самое интересное объяснение."
        ),
        B(
          doc("post", "VIRAL REPOST — 4.2M VIEWS", '<p class="doc__headline">“Sharks swimming on I-95 after Hurricane Lila. Nature is healing.”</p><p>“This is why I am never driving again.” The post has no date, location tag, photographer credit or link to an original upload.</p><p class="doc__source">Account created 48 hours ago · no earlier posts</p>') +
          photo("assets/images/shark-highway.svg", "Simulated viral image of a shark fin in floodwater on an interstate motorway", "Reposted image · a fin appears in floodwater on Interstate 95") +
          doc("forensic", "WHAT IS VISIBLE — AND WHAT IS MISSING", '<ul><li>Visible: a motorway sign reading INTERSTATE 95 / MIAMI; palm trees; multiple flooded lanes; a partially submerged car.</li><li>Missing: capture time, exact location, original uploader, original file and any independent witness.</li><li>The account was created two days ago and gives no source for the image.</li></ul><p>The image is marked as an educational simulation.</p>'),
          doc("post", "ВИРУСНЫЙ РЕПОСТ — 4,2 МЛН ПРОСМОТРОВ", '<p class="doc__headline">«Акулы плавают по I-95 после урагана Лила. Природа исцеляется».</p><p>«Вот почему я больше никогда не сяду за руль». В посте нет даты, геометки, автора и ссылки на первоисточник.</p><p class="doc__source">Аккаунт создан 48 часов назад · предыдущих публикаций нет</p>') +
          photo("assets/images/shark-highway.svg", "Учебное вирусное изображение акульего плавника в воде на автомагистрали", "Републикация · плавник в воде на Interstate 95") +
          doc("forensic", "ЧТО ВИДНО — И ЧЕГО НЕ ХВАТАЕТ", '<ul><li>Видно: дорожный знак INTERSTATE 95 / MIAMI; пальмы; несколько затопленных полос; частично погружённый автомобиль.</li><li>Отсутствует: время и точное место съёмки, автор, исходный файл и независимые свидетели.</li><li>Аккаунт создан два дня назад и не указывает источник изображения.</li></ul><p>Изображение помечено как учебная симуляция.</p>')
        ),
        B(
          "Which verification approach is most defensible?",
          "Какой способ проверки наиболее обоснован?"
        ),
        [
          B("Share it immediately with the label “unverified” and ask followers to identify the location.", "Сразу поделиться с пометкой «не проверено» и попросить подписчиков определить место."),
          B("Run a reverse image search, find the earliest occurrence, compare visible landmarks with maps, check weather and flood records for the claimed date and try to identify the original photographer.", "Выполнить обратный поиск изображения, найти самую раннюю публикацию, сравнить видимые ориентиры с картами, проверить погодные и гидрологические данные за указанную дату и попытаться найти автора оригинала."),
          B("Check the number of likes and comments; a large engaged audience is strong evidence that the image is real.", "Проверить количество лайков и комментариев: большая вовлечённая аудитория — сильное доказательство подлинности."),
          B("Inspect the colours and shadows visually and decide whether the image “looks edited”.", "Визуально изучить цвета и тени и решить, «выглядит ли изображение отредактированным».")
        ],
        1,
        B(
          "Verification is a chain of independent checks. Reverse image search can reveal whether the image circulated before the claimed event. Comparison with maps can test whether the visible motorway, palms and sign match the stated location. Weather and flood records can test whether the claimed conditions existed at that time. Finding the original photographer or uploader can establish provenance. Social engagement measures attention, not authenticity; visual intuition can raise questions but cannot prove manipulation. Posting an unverified image to a large audience can amplify harm even with a warning label, and crowd replies are not a controlled verification method. The strongest approach combines provenance, geolocation and independent records before making a claim.",
          "Проверка — это цепочка независимых действий. Обратный поиск может показать, циркулировало ли изображение до заявленного события. Сравнение с картами проверяет, соответствуют ли видимые автомагистраль, пальмы и знак указанному месту. Погодные и гидрологические данные проверяют, были ли заявленные условия в то время. Поиск автора или исходной загрузки устанавливает происхождение. Вовлечённость аудитории измеряет внимание, а не подлинность; визуальная интуиция может поставить вопросы, но не доказать манипуляцию. Публикация непроверенного изображения большой аудитории может усилить вред даже с предупреждением, а ответы толпы не являются контролируемым методом проверки. Сильнейший подход объединяет происхождение, геолокацию и независимые записи до заявления."
        ),
        [
          B("A warning label reduces but does not remove amplification risk, and crowd sourcing is not a reliable verification chain.", "Предупреждение снижает, но не устраняет риск усиления, а краудсорсинг не является надёжной цепочкой проверки."),
          B("This answer uses provenance, geolocation and independent records, the standard evidence chain for visual verification. It is the strongest option because each step can confirm or falsify the claim.", "Этот ответ использует происхождение, геолокацию и независимые записи — стандартную цепочку доказательств для проверки изображений. Это сильнейший вариант, потому что каждый шаг может подтвердить или опровергнуть утверждение."),
          B("Engagement is a popularity signal. Coordinated or emotional content can spread rapidly even when false.", "Вовлечённость — сигнал популярности. Скоординированный или эмоциональный контент может быстро распространяться, даже будучи ложным."),
          B("Visual inspection alone cannot establish provenance or rule out a real photo used in a false context. It is a hypothesis-generating step, not a verdict.", "Визуальный осмотр сам по себе не устанавливает происхождение и не исключает настоящую фотографию в ложном контексте. Это шаг для гипотез, а не вердикт.")
        ]
      ),
      task(
        "L3-3",
        B("Visual Evidence Limits", "Пределы визуальных доказательств"),
        B(
          "A photograph of a damaged civic building circulates with several claims. The team must separate what the image directly shows from claims that require records, expert inspection or metadata.",
          "Фотография повреждённого гражданского здания распространяется с несколькими утверждениями. Команде нужно отделить то, что изображение показывает напрямую, от утверждений, требующих документов, экспертизы или метаданных."
        ),
        B(
          doc("post", "NORTHBRIDGE DAILY — 18:20", '<p class="doc__headline">“After today’s earthquake: Civic Hall cracked”</p><p>“The building is a school, and the crack was caused by the quake. The photo was taken today at 14:05.”</p><p class="doc__source">@northbridge_daily · photo metadata removed by the platform</p>') +
          photo("assets/images/civic-hall.svg", "Simulated photograph of a cracked civic hall building with a sign reading Civic Hall", "Civic Hall facade after the reported earthquake") +
          doc("claims", "FOUR CLAIMS CIRCULATING", '<ol><li>The building’s front facade has a large crack.</li><li>The building is a school.</li><li>The crack was caused by the earthquake.</li><li>The photograph was taken on 14 May 2026 at 14:05.</li></ol>') +
          doc("record", "CITY PROPERTY RECORD", '<p>The building is listed as <strong>Civic Hall</strong>, a public administrative building. The entrance sign in the photograph also reads CIVIC HALL.</p><p>No structural inspection report has been released. The photograph’s metadata was stripped when it was uploaded.</p>'),
          doc("post", "NORTHBRIDGE DAILY — 18:20", '<p class="doc__headline">«После сегодняшнего землетрясения: в Civic Hall трещина»</p><p>«Здание — школа, а трещина возникла из-за землетрясения. Фото сделано сегодня в 14:05».</p><p class="doc__source">@northbridge_daily · платформа удалила метаданные фотографии</p>') +
          photo("assets/images/civic-hall.svg", "Учебная фотография повреждённого здания Civic Hall с трещиной и вывеской Civic Hall", "Фасад Civic Hall после предполагаемого землетрясения") +
          doc("claims", "ЧЕТЫРЕ УТВЕРЖДЕНИЯ В ОБОРОТЕ", '<ol><li>На переднем фасаде здания есть большая трещина.</li><li>Здание является школой.</li><li>Трещина возникла из-за землетрясения.</li><li>Фотография сделана 14 мая 2026 года в 14:05.</li></ol>') +
          doc("record", "ГОРОДСКАЯ КАРТОТЕКА НЕДВИЖИМОСТИ", '<p>Здание числится как <strong>Civic Hall</strong> — общественное административное здание. Вывеска у входа на фотографии также гласит CIVIC HALL.</p><p>Отчёт о техническом обследовании не опубликован. Метаданные фотографии были удалены при загрузке.</p>')
        ),
        B(
          "Which conclusions are directly supported by the image and the available record?",
          "Какие выводы напрямую подтверждаются изображением и доступными данными?"
        ),
        [
          B("Claim 1 is directly visible; claim 2 conflicts with the building sign and property record; claims 3 and 4 require structural, seismic and metadata evidence that is not present.", "Утверждение 1 видно напрямую; утверждение 2 противоречит вывеске и городской картотеке; утверждения 3 и 4 требуют структурных, сейсмических данных и метаданных, которых нет."),
          B("All four claims are supported because they appear together in the same post.", "Все четыре утверждения подтверждены, потому что опубликованы вместе в одном посте."),
          B("None of the claims can be assessed because any image can be edited.", "Ни одно утверждение нельзя оценить, потому что любое изображение можно отредактировать."),
          B("Only claim 4 is supported because photographs carry timestamps.", "Подтверждено только утверждение 4, потому что у фотографий есть отметки времени.")
        ],
        0,
        B(
          "The image directly shows a large crack on the facade, so claim 1 is visually supported. The same image shows the words CIVIC HALL, and the property record identifies a public administrative building, so claim 2 is contradicted rather than supported. Whether the earthquake caused the crack requires a structural assessment, comparison with pre-event images and engineering evidence; a photograph alone cannot establish causation. The exact capture time also requires reliable metadata or a source chain, and the platform removed the metadata. “Any image can be edited” is true in general but does not make visual evidence useless; it means claims must match the strength of the evidence. The strongest answer assigns the right burden of proof to each claim.",
          "Изображение напрямую показывает большую трещину на фасаде, поэтому утверждение 1 визуально подтверждено. На том же изображении видны слова CIVIC HALL, а городская картотека определяет здание как общественное административное, поэтому утверждение 2 скорее опровергается. Чтобы установить, возникла ли трещина из-за землетрясения, нужны техническое обследование, сравнение с фото до события и инженерные данные; фотография сама по себе не устанавливает причинность. Точное время съёмки также требует надёжных метаданных или цепочки происхождения, а платформа метаданные удалила. «Любое изображение можно отредактировать» верно в общем, но не делает визуальные доказательства бесполезными; это означает, что утверждения должны соответствовать силе доказательств. Сильнейший ответ распределяет бремя доказательства для каждого утверждения."
        ),
        [
          B("This answer separates direct observation from causal and temporal inference, and checks the visible sign against the record. It is the strongest option because it neither overreads nor dismisses the image.", "Этот ответ отделяет прямое наблюдение от причинного и временного вывода и сверяет видимую вывеску с картотекой. Это сильнейший вариант: он не переоценивает и не отвергает изображение целиком."),
          B("Co-publication is not confirmation. A post can contain a mix of visible facts, errors and unsupported inferences.", "Совместная публикация не является подтверждением. Пост может сочетать видимые факты, ошибки и необоснованные выводы."),
          B("The possibility of editing does not make all images unreadable. It sets a higher standard for provenance and corroboration, but visible features can still be assessed.", "Возможность редактирования не делает все изображения нечитаемыми. Она повышает требования к происхождению и подтверждению, но видимые признаки всё равно можно оценивать."),
          B("A timestamp can be altered or stripped. Claim 4 needs a reliable source chain, not simply the existence of timestamps in general.", "Отметку времени можно изменить или удалить. Утверждение 4 требует надёжной цепочки происхождения, а не просто существования отметок времени.")
        ]
      )
    ]
  });

  levels.push({
    number: 4,
    xp: 180,
    taskXp: [60, 60, 60],
    minutes: 6,
    title: B("EXPERT OR IMPOSTOR", "ЭКСПЕРТ ИЛИ САМОЗВАНЕЦ"),
    description: B(
      "Credentials, funding and fame are signals to investigate, not verdicts. Decide when expertise is relevant, when a conflict of interest matters and why authority never replaces evidence.",
      "Регалии, финансирование и известность — сигналы для проверки, а не готовые вердикты. Определите, когда экспертиза релевантна, когда важен конфликт интересов и почему авторитет не заменяет доказательства."
    ),
    tasks: [
      task(
        "L4-1",
        B("Who Is the Real Expert?", "Кто настоящий эксперт?"),
        B(
          "Two authors comment on the same scientific claim. The team must compare domain-specific training, research record, transparency and conflicts of interest — not simply count degrees or followers.",
          "Два автора комментируют одно научное утверждение. Команде нужно сравнить профильную подготовку, исследовательский опыт, прозрачность и конфликты интересов, а не просто считать дипломы или подписчиков."
        ),
        B(
          doc("bio", "DR. MAYA CHEN — ENVIRONMENTAL TOXICOLOGIST", '<ul><li>PhD in environmental toxicology; postdoctoral work on particle exposure.</li><li>Twelve peer-reviewed papers on microplastics, including two studies of intestinal cell models.</li><li>Director of a public university exposure laboratory; methods and data are publicly archived.</li><li>No relevant financial conflicts declared.</li></ul>') +
          doc("bio", "DR. VICTOR HALE — SCIENCE COMMUNICATOR", '<ul><li>PhD in Renaissance literature.</li><li>Bestselling author of “The Toxin-Free Life” and a frequent podcast guest.</li><li>No peer-reviewed publications on microplastics, toxicology or gastroenterology.</li><li>Founder of a supplement company; paid speaking and affiliate links are disclosed on his website.</li></ul>') +
          doc("claim", "CLAIM UNDER REVIEW", '<p>“Microplastics are almost certainly the main cause of rising gut inflammation in young adults.”</p><p>Both authors are asked to evaluate the evidence for this specific causal claim.</p>'),
          doc("bio", "Д-Р МАЙЯ ЧЕН — ЭКОЛОГИЧЕСКИЙ ТОКСИКОЛОГ", '<ul><li>Степень PhD по экологической токсикологии; постдокторантура по воздействию частиц.</li><li>Двенадцать рецензируемых работ о микропластике, включая два исследования моделей кишечных клеток.</li><li>Руководит лабораторией экспозиции в государственном университете; методы и данные публично архивируются.</li><li>Релевантных финансовых конфликтов не заявлено.</li></ul>') +
          doc("bio", "Д-Р ВИКТОР ХЕЙЛ — НАУЧНЫЙ КОММУНИКАТОР", '<ul><li>Степень PhD по литературе Возрождения.</li><li>Автор бестселлера «Жизнь без токсинов» и частый гость подкастов.</li><li>Нет рецензируемых публикаций о микропластике, токсикологии или гастроэнтерологии.</li><li>Основатель компании по производству добавок; платные выступления и партнёрские ссылки раскрыты на его сайте.</li></ul>') +
          doc("claim", "УТВЕРЖДЕНИЕ НА ПРОВЕРКЕ", '<p>«Микропластик почти наверняка является главной причиной роста воспаления кишечника у молодых взрослых».</p><p>Обоих авторов просят оценить доказательства именно этого причинного утверждения.</p>')
        ),
        B(
          "Who is the more credible source for this specific claim, and why?",
          "Кто более надёжный источник для данного конкретного утверждения и почему?"
        ),
        [
          B("Dr. Hale, because his book was a bestseller and he communicates confidently.", "Д-р Хейл, потому что его книга стала бестселлером и он уверенно говорит."),
          B("Dr. Chen, because her training and peer-reviewed record are directly relevant to microplastics and exposure science, her methods are open to inspection and no relevant financial conflict is declared — although her expertise alone still does not prove the causal claim.", "Д-р Чен, потому что её подготовка и рецензируемые работы напрямую относятся к микропластику и науке об экспозиции, методы открыты для проверки, а релевантных финансовых конфликтов не заявлено, хотя сама экспертиза всё равно не доказывает причинное утверждение."),
          B("Both are equally credible because both hold a PhD.", "Оба одинаково надёжны, потому что у обоих есть степень PhD."),
          B("Neither is credible because only medical doctors can discuss gut health.", "Ни один не заслуживает доверия, потому что о здоровье кишечника могут говорить только врачи.")
        ],
        1,
        B(
          "Expertise is domain-specific. Dr. Chen’s doctoral training, postdoctoral work and peer-reviewed record concern environmental exposure and microplastics, which makes her better positioned to evaluate the relevant toxicology and study quality. Her methods and data are inspectable, and no relevant financial conflict is declared. Dr. Hale has a doctorate, but in Renaissance literature; neither his degree nor his bestselling book establishes competence in microplastics or gastroenterology, and he sells supplements that may benefit from alarm about toxins. That conflict does not make him dishonest, but it is a relevant incentive. Even Chen’s expertise is not proof: the phrase “almost certainly the main cause” is a strong causal claim that requires robust human evidence, not merely a credible author. The best answer uses expertise as a guide to evidence, not as a substitute for it.",
          "Экспертиза привязана к области. Докторская подготовка, постдокторантура и рецензируемые работы д-ра Чен касаются экологической экспозиции и микропластика, поэтому она лучше подготовлена к оценке соответствующей токсикологии и качества исследований. Её методы и данные проверяемы, релевантных финансовых конфликтов не заявлено. У д-ра Хейла есть докторская степень, но по литературе Возрождения; ни диплом, ни бестселлер не устанавливают компетентность в микропластике или гастроэнтерологии, а он продаёт добавки, которым может быть выгодна тревога о токсинах. Этот конфликт не делает его нечестным, но это релевантный стимул. Даже экспертиза Чен не является доказательством: формулировка «почти наверняка главная причина» — сильное причинное утверждение, требующее надёжных человеческих данных, а не только авторитетного автора. Лучший ответ использует экспертизу как ориентир к доказательствам, а не как их замену."
        ),
        [
          B("A bestselling book and confident delivery are communication signals, not evidence of domain competence. Popularity does not make a causal claim true.", "Бестселлер и уверенная подача — сигналы коммуникации, а не доказательство компетентности в области. Популярность не делает причинное утверждение истинным."),
          B("This answer matches expertise to the specific claim, checks transparency and conflicts, and still refuses to treat the expert as proof. It is the strongest option because it respects both relevance and the limits of authority.", "Этот ответ сопоставляет экспертизу с конкретным утверждением, проверяет прозрачность и конфликты и всё равно не превращает эксперта в доказательство. Это сильнейший вариант, потому что учитывает и релевантность, и пределы авторитета."),
          B("A PhD is not a generic licence to speak on every topic. The field of the degree matters for the claim being evaluated.", "Степень PhD не является универсальной лицензией на любые темы. Область степени важна для оцениваемого утверждения."),
          B("Relevant expertise can come from toxicology, epidemiology and related fields, not only clinical medicine. The question is whether the person has the specific competence required.", "Релевантная экспертиза может быть в токсикологии, эпидемиологии и смежных областях, а не только в клинической медицине. Вопрос в наличии конкретной необходимой компетенции.")
        ]
      ),
      task(
        "L4-2",
        B("Follow the Funding", "Проследите финансирование"),
        B(
          "An industry-funded study reports a positive result. The team must evaluate the design and the conflict of interest without making the common mistake of treating funding as proof of fraud.",
          "Исследование, финансируемое отраслью, сообщает положительный результат. Команде нужно оценить дизайн и конфликт интересов, не совершая распространённую ошибку — не считать финансирование доказательством фальсификации."
        ),
        B(
          doc("release", "SWEETLIFE FOUNDATION — PRESS RELEASE", '<p class="doc__headline">“Focus beverage improves concentration in university students”</p><p>“A rigorous eight-week study shows a six-point improvement. The results speak for themselves.”</p><p>The SweetLife Beverage Association funded the study, supplied the drinks and reviewed the manuscript before submission. One author reports consulting fees from the association.</p>') +
          doc("study", "STUDY SUMMARY — 120 STUDENTS", '<ul><li>120 university students; 60 assigned to the drink, 60 to a matching-tasting control.</li><li>Participants and outcome assessors were not blinded to group assignment.</li><li>Registered primary outcome: sleep duration. The paper reports concentration instead; sleep duration is reported as a secondary outcome.</li><li>Concentration score after eight weeks: 64 vs 58 on a 100-point task, difference +6 points (95% CI 1 to 11; p = 0.02).</li><li>Fifteen per cent of participants did not complete follow-up. Nine secondary outcomes were tested without adjustment.</li><li>Authors state: “Findings require independent replication.”</li></ul>') +
          doc("disclosure", "DISCLOSURES AND REGISTRATION", '<p>Funding: SweetLife Beverage Association. Funder reviewed the manuscript but did not collect data. One author is a paid consultant.</p><p>The registered outcome was changed after recruitment began; the registry contains no explanation for the change.</p>') +
          doc("note", "WHAT WOULD NOT FOLLOW", '<p>Industry funding is a conflict of interest and a reason for scrutiny. It is not, by itself, proof that data were fabricated or that the result is false.</p>'),
          doc("release", "SWEETLIFE FOUNDATION — ПРЕСС-РЕЛИЗ", '<p class="doc__headline">«Напиток Focus улучшает концентрацию у студентов»</p><p>«Строгое восьминедельное исследование показывает улучшение на шесть баллов. Результаты говорят сами за себя».</p><p>Исследование финансировала Ассоциация напитков SweetLife, она предоставила напитки и просмотрела рукопись перед подачей. Один автор сообщает о консультационных вознаграждениях от ассоциации.</p>') +
          doc("study", "КРАТКОЕ ОПИСАНИЕ ИССЛЕДОВАНИЯ — 120 СТУДЕНТОВ", '<ul><li>120 студентов; 60 получали напиток, 60 — контрольный напиток со схожим вкусом.</li><li>Участники и оценщики исходов не были ослеплены относительно группы.</li><li>Зарегистрированный первичный исход: продолжительность сна. В статье сообщается о концентрации; продолжительность сна указана как вторичный исход.</li><li>Балл концентрации через восемь недель: 64 против 58 по 100-балльному заданию, разница +6 баллов (95% ДИ от 1 до 11; p = 0,02).</li><li>15% участников не завершили наблюдение. Проверялись девять вторичных исходов без поправки.</li><li>Авторы пишут: «Результаты требуют независимого воспроизведения».</li></ul>') +
          doc("disclosure", "РАСКРЫТИЕ И РЕГИСТРАЦИЯ", '<p>Финансирование: Ассоциация напитков SweetLife. Фонд просмотрел рукопись, но не собирал данные. Один автор — платный консультант.</p><p>Зарегистрированный исход был изменён после начала набора; в реестре нет объяснения изменения.</p>') +
          doc("note", "ЧТО НЕ СЛЕДУЕТ ИЗ ЭТОГО", '<p>Отраслевое финансирование — конфликт интересов и повод для тщательной проверки. Само по себе оно не доказывает фальсификацию данных и не делает результат ложным.</p>')
        ),
        B(
          "Which assessment of the study is best supported?",
          "Какая оценка исследования лучше всего подтверждена?"
        ),
        [
          B("The results are fraudulent because the study was funded by the beverage industry.", "Результаты сфальсифицированы, потому что исследование финансировала индустрия напитков."),
          B("The findings are not automatically false, but the conflict of interest, lack of blinding, unexplained outcome change, selective reporting and funder involvement require cautious interpretation and independent replication before strong claims are made.", "Результаты не являются автоматически ложными, но конфликт интересов, отсутствие ослепления, необъяснённая смена исхода, избирательное сообщение и участие финансирующей стороны требуют осторожной интерпретации и независимого воспроизведения до сильных заявлений."),
          B("Funding is irrelevant because the study reports a p-value and a confidence interval.", "Финансирование не имеет значения, потому что в исследовании есть p-значение и доверительный интервал."),
          B("The study is definitive because 120 participants is a large sample.", "Исследование окончательное, потому что 120 участников — большая выборка.")
        ],
        1,
        B(
          "Funding creates an incentive and should be disclosed, but it does not by itself prove misconduct. The study has several specific limitations: participants and assessors were not blinded, the registered primary outcome changed after recruitment, nine secondary outcomes were tested without adjustment, and 15% of participants were lost to follow-up. The reported six-point difference has a wide confidence interval from 1 to 11, compatible with a small benefit or a larger one, but the design makes bias plausible. A single industry-funded trial with these features is a signal to seek replication, not a verdict of fraud and not proof of effectiveness. The strongest answer names the mechanisms that could distort the result while preserving the distinction between conflict of interest and demonstrated falsification.",
          "Финансирование создаёт стимул и должно раскрываться, но само по себе не доказывает нарушение. У исследования есть конкретные ограничения: участники и оценщики не были ослеплены, зарегистрированный первичный исход изменился после набора, девять вторичных исходов проверялись без поправки, а 15% участников выбыли. Сообщённая разница в шесть баллов имеет широкий доверительный интервал от 1 до 11, совместимый и с небольшой, и с большей пользой, но дизайн допускает смещение. Одно отраслевое исследование с такими особенностями — сигнал искать воспроизведение, а не вердикт о мошенничестве и не доказательство эффективности. Сильнейший ответ называет механизмы, которые могли исказить результат, сохраняя различие между конфликтом интересов и доказанной фальсификацией."
        ),
        [
          B("Funding is a reason to scrutinise, not proof of fabrication. The data could still be genuine even when interests align with the result.", "Финансирование — повод для проверки, а не доказательство фальсификации. Данные могут быть подлинными, даже когда интересы совпадают с результатом."),
          B("This answer identifies concrete design problems and the conflict of interest without asserting fraud. It is the strongest option because it makes a proportionate, evidence-based judgement.", "Этот ответ называет конкретные проблемы дизайна и конфликт интересов, не утверждая фальсификацию. Это сильнейший вариант, потому что даёт соразмерную оценку на основе доказательств."),
          B("A p-value and interval do not neutralise selection, blinding or funding problems. Statistics describe the data; they do not repair a biased design.", "p-значение и интервал не устраняют проблемы отбора, ослепления или финансирования. Статистика описывает данные, но не исправляет смещённый дизайн."),
          B("Sample size alone does not establish validity. A large biased sample can produce a precise but misleading estimate, and 120 is modest for a broad health claim.", "Размер выборки сам по себе не обеспечивает валидность. Большая смещённая выборка может дать точную, но вводящую в заблуждение оценку, а 120 — скромный размер для широкого заявления о здоровье.")
        ]
      ),
      task(
        "L4-3",
        B("Authority Is Not Evidence", "Авторитет — не доказательство"),
        B(
          "A famous athlete endorses a supplement and describes a dramatic personal transformation. The team must separate celebrity, personal experience and commercial incentives from scientific evidence.",
          "Известный спортсмен рекламирует добавку и описывает драматическую личную трансформацию. Команде нужно отделить известность, личный опыт и коммерческие стимулы от научных доказательств."
        ),
        B(
          doc("post", "SPONSORED POST — 12M FOLLOWERS", '<p class="doc__headline">“This supplement rewired my metabolism. Doctors do not want you to know.”</p><p>“I have used it for three years. I train less and eat more, but my body has never looked better. Use my code MARA20.”</p><p class="doc__source">Mara Voss, Olympic champion · paid partnership · educational simulation</p>') +
          doc("record", "PRODUCT CLAIM AND EVIDENCE", '<ul><li>The post gives no ingredient doses, trial citation or mechanism.</li><li>The product website cites “thousands of satisfied customers” and three before-and-after photos.</li><li>No peer-reviewed trial of the finished product is supplied.</li><li>Mara Voss is an elite athlete with a large audience and a financial relationship with the seller.</li><li>Her athletic success does not establish expertise in metabolism or nutrition.</li></ul>') +
          doc("note", "ANECDOTE, NOT A TRIAL", '<p>A personal testimonial can be sincere and still be weak evidence. One person’s experience cannot separate the supplement from training, genetics, diet, recovery or expectation.</p>'),
          doc("post", "СПОНСОРСКИЙ ПОСТ — 12 МЛН ПОДПИСЧИКОВ", '<p class="doc__headline">«Эта добавка перестроила мой метаболизм. Врачи не хотят, чтобы вы об этом знали».</p><p>«Я принимаю её три года. Тренируюсь меньше, ем больше, но тело выглядит лучше, чем когда-либо. Используйте мой код MARA20».</p><p class="doc__source">Мара Восс, олимпийская чемпионка · платное партнёрство · учебная симуляция</p>') +
          doc("record", "ЗАЯВЛЕНИЕ О ПРОДУКТЕ И ДОКАЗАТЕЛЬСТВА", '<ul><li>В посте нет дозировок ингредиентов, ссылки на исследование или механизма действия.</li><li>Сайт продукта ссылается на «тысячи довольных клиентов» и три фото до/после.</li><li>Рецензируемое исследование готового продукта не предоставлено.</li><li>Мара Восс — элитная спортсменка с большой аудиторией и финансовыми отношениями с продавцом.</li><li>Её спортивный успех не делает её экспертом по метаболизму или питанию.</li></ul>') +
          doc("note", "ЛИЧНЫЙ ОПЫТ, А НЕ ИССЛЕДОВАНИЕ", '<p>Личное свидетельство может быть искренним и при этом слабым доказательством. Опыт одного человека не позволяет отделить добавку от тренировок, генетики, питания, восстановления или ожиданий.</p>')
        ),
        B(
          "What is the most defensible response to the post?",
          "Какой ответ на пост наиболее обоснован?"
        ),
        [
          B("Accept the claim because an Olympic champion has proven that the supplement works.", "Принять утверждение, потому что олимпийская чемпионка доказала эффективность добавки."),
          B("Treat it as a paid testimonial, not scientific evidence: sporting success does not establish metabolic expertise, a personal story cannot isolate the product’s effect, and a commercial incentive exists; controlled trials and independent evidence are needed.", "Считать это платным свидетельством, а не научным доказательством: спортивный успех не даёт экспертизы по метаболизму, личная история не позволяет выделить эффект продукта, а коммерческий стимул присутствует; нужны контролируемые исследования и независимые доказательства."),
          B("Reject everything the athlete says because athletes cannot know anything about health.", "Отвергать всё, что говорит спортсменка, потому что спортсмены не могут знать ничего о здоровье."),
          B("Accept the claim if the post has many shares and positive comments.", "Принять утверждение, если у поста много репостов и положительных комментариев.")
        ],
        1,
        B(
          "Testimony can be honest and still be weak evidence. Mara Voss’s athletic achievement is relevant to sport, not to the biochemistry of metabolism. Her personal experience is uncontrolled: training, diet, genetics, age, recovery, measurement and expectation may all explain the change, and the supplement may have contributed nothing. The paid partnership creates a financial incentive to promote the product. None of this proves the supplement is ineffective; it means the post cannot establish effectiveness. Reliable conclusions would require controlled trials with meaningful outcomes, independent replication and transparent conflicts. The strongest answer avoids both gullibility and the opposite error of dismissing every claim because the messenger is not a scientist.",
          "Свидетельство может быть честным и при этом слабым доказательством. Спортивные достижения Мары Восс относятся к спорту, а не к биохимии метаболизма. Её личный опыт неконтролируем: тренировки, питание, генетика, возраст, восстановление, измерения и ожидания могут объяснять изменения, а добавка могла не сыграть никакой роли. Платное партнёрство создаёт финансовый стимул продвигать продукт. Ничто из этого не доказывает неэффективность добавки; это означает, что пост не может установить эффективность. Для надёжных выводов нужны контролируемые исследования со значимыми исходами, независимое воспроизведение и прозрачные конфликты. Сильнейший ответ избегает и доверчивости, и противоположной ошибки — отвергать любое утверждение только потому, что автор не учёный."
        ),
        [
          B("Athletic success is not proof of a metabolic product’s effect. It is an appeal to authority combined with a personal anecdote.", "Спортивный успех не доказывает эффект метаболического продукта. Это апелляция к авторитету в сочетании с личным свидетельством."),
          B("This answer separates celebrity, anecdote and commercial interest from evidence, and names what would be needed to test the claim. It is the strongest option because it is sceptical without being dismissive.", "Этот ответ отделяет известность, личный опыт и коммерческий интерес от доказательств и называет, что нужно для проверки утверждения. Это сильнейший вариант: он скептичен, но не отвергает всё подряд."),
          B("Athletes can have useful knowledge about training and recovery, and some may be qualified in other fields. The problem is the specific claim and the evidence, not the identity alone.", "Спортсмены могут обладать полезными знаниями о тренировках и восстановлении, а некоторые имеют квалификацию в других областях. Проблема в конкретном утверждении и доказательствах, а не только в личности."),
          B("Popularity measures reach, not truth. Shares and positive comments can be bought, coordinated or driven by emotion.", "Популярность измеряет охват, а не истинность. Репосты и положительные комментарии могут быть куплены, скоординированы или вызваны эмоциями.")
        ]
      )
    ]
  });

  levels.push({
    number: 5,
    xp: 350,
    taskXp: [100, 100, 150],
    minutes: 7,
    title: B("DATA & SCIENCE DETECTIVES: FINAL INVESTIGATION", "ДЕТЕКТИВЫ ДАННЫХ И НАУКИ: ФИНАЛЬНОЕ РАССЛЕДОВАНИЕ"),
    description: B(
      "Move from a correlation to a causal claim, separate statistical significance from practical importance, and combine every verification skill in the final case. The last task is worth more because it integrates all five levels.",
      "Пройдите путь от корреляции к причинному утверждению, отделите статистическую значимость от практической важности и объедините все навыки проверки в финальном кейсе. Последнее задание весит больше, потому что интегрирует все пять уровней."
    ),
    tasks: [
      task(
        "L5-1",
        B("Correlation Is Not Causation", "Корреляция — не причинность"),
        B(
          "A regional analysis finds that districts with more rooftop solar also have higher electricity bills. The team must decide what the correlation can and cannot establish, and what evidence a causal claim would require.",
          "Региональный анализ обнаруживает, что районы с большим количеством солнечных панелей на крышах имеют более высокие счета за электричество. Команде нужно решить, что корреляция может и чего не может устанавливать и какие доказательства нужны для причинного утверждения."
        ),
        B(
          doc("news", "THE REGIONAL LEDGER — ENERGY DESK", '<p class="doc__headline">“Solar power is driving up your electricity bill”</p><p>“Across 40 districts, rooftop solar capacity and average household electricity bills rise together. The correlation is 0.68. The conclusion is obvious: more solar means higher prices.”</p><p class="doc__source">Observational district-level analysis · educational simulation</p>') +
          doc("data", "DISTRICT-LEVEL DATA — SELECTED ROWS", '<table><thead><tr><th>District</th><th>Rooftop solar (kW per 1,000 residents)</th><th>Average annual bill</th><th>Grid-upgrade spending per household</th></tr></thead><tbody><tr><td>Arden</td><td>12</td><td>€138</td><td>€55</td></tr><tr><td>Bello</td><td>28</td><td>€146</td><td>€61</td></tr><tr><td>Corvo</td><td>41</td><td>€153</td><td>€74</td></tr><tr><td>Dara</td><td>63</td><td>€181</td><td>€108</td></tr><tr><td>Esk</td><td>96</td><td>€199</td><td>€146</td></tr></tbody></table><p class="doc__source">Selected rows from 40 districts. Pearson r = 0.68 (95% CI 0.46 to 0.82).</p>') +
          doc("methods", "REGRESSION NOTE", '<p>An exploratory model adjusted for household income and grid-upgrade spending estimated an association of <strong>+€3.10 per additional kW</strong> of rooftop solar (95% CI −€1.80 to +€8.00). The model is observational and does not establish causal order.</p><p>Districts with more solar also tend to have older housing, higher incomes and larger grid-reliability programmes.</p>') +
          doc("note", "WHAT THE ANALYSIS CANNOT SHOW", '<p>District averages are not households. A district-level correlation cannot tell us whether any particular household with solar pays more, nor whether solar adoption occurred before or after prices rose.</p>'),
          doc("news", "THE REGIONAL LEDGER — ЭНЕРГЕТИКА", '<p class="doc__headline">«Солнечная энергетика повышает ваши счета за электричество»</p><p>«В 40 районах мощность солнечных панелей на крышах и средние счета домохозяйств растут вместе. Корреляция — 0,68. Вывод очевиден: больше солнца — выше цены».</p><p class="doc__source">Наблюдательное исследование на уровне районов · учебная симуляция</p>') +
          doc("data", "ДАННЫЕ ПО РАЙОНАМ — ИЗБРАННЫЕ СТРОКИ", '<table><thead><tr><th>Район</th><th>Солнечные панели (кВт на 1 000 жителей)</th><th>Средний годовой счёт</th><th>Расходы на модернизацию сети на домохозяйство</th></tr></thead><tbody><tr><td>Арден</td><td>12</td><td>€138</td><td>€55</td></tr><tr><td>Белло</td><td>28</td><td>€146</td><td>€61</td></tr><tr><td>Корво</td><td>41</td><td>€153</td><td>€74</td></tr><tr><td>Дара</td><td>63</td><td>€181</td><td>€108</td></tr><tr><td>Эск</td><td>96</td><td>€199</td><td>€146</td></tr></tbody></table><p class="doc__source">Избранные строки из 40 районов. Коэффициент Пирсона r = 0,68 (95% ДИ от 0,46 до 0,82).</p>') +
          doc("methods", "ПРИМЕЧАНИЕ К РЕГРЕССИИ", '<p>Поисковая модель с поправкой на доход домохозяйств и расходы на модернизацию сети оценила связь на уровне <strong>+€3,10 за каждый дополнительный кВт</strong> солнечных панелей (95% ДИ от −€1,80 до +€8,00). Модель наблюдательная и не устанавливает причинный порядок.</p><p>В районах с большей солнечной генерацией чаще встречаются старое жильё, более высокие доходы и крупные программы надёжности сети.</p>') +
          doc("note", "ЧЕГО АНАЛИЗ НЕ МОЖЕТ ПОКАЗАТЬ", '<p>Средние по району — не домохозяйства. Корреляция на уровне районов не говорит, платит ли больше какое-либо конкретное домохозяйство с панелями и возникли ли панели до или после роста цен.</p>')
        ),
        B(
          "Which interpretation is best supported?",
          "Какая интерпретация лучше всего подтверждена?"
        ),
        [
          B("The correlation of 0.68 proves that solar panels cause higher electricity bills.", "Корреляция 0,68 доказывает, что солнечные панели вызывают рост счетов."),
          B("The correlation is compatible with a causal relationship but does not prove one; the adjusted estimate is imprecise and may reflect confounding, reverse causation or district-level differences, so stronger designs are needed before a causal claim.", "Корреляция совместима с причинной связью, но не доказывает её; скорректированная оценка неточна и может отражать конфаундинг, обратную причинность или различия между районами, поэтому для причинного утверждения нужны более сильные дизайны."),
          B("Because correlation is not causation, there is no relationship at all between solar capacity and bills.", "Поскольку корреляция — не причинность, связи между солнечной мощностью и счетами вообще нет."),
          B("Higher bills must cause solar adoption, and no other explanation is possible.", "Высокие счета обязательно вызывают установку солнечных панелей, и других объяснений быть не может.")
        ],
        1,
        B(
          "A correlation describes co-variation, not the direction or mechanism of an effect. The observed r = 0.68 is compatible with several stories: higher grid-upgrade spending could raise both bills and solar incentives; wealthier districts could afford both panels and higher baseline prices; solar adoption could respond to existing prices; or some common factor could drive all three. The adjusted estimate is too imprecise to settle the question: its confidence interval includes no association and a fairly large positive one. The data are also district-level, so an ecological correlation cannot be applied automatically to individual households. The strongest answer neither denies the relationship nor turns it into proof. It states what would be needed for a causal claim: longitudinal data, natural experiments or policy discontinuities, measured confounders and a plausible mechanism.",
          "Корреляция описывает совместное изменение, а не направление или механизм эффекта. Наблюдаемое r = 0,68 совместимо с несколькими историями: более высокие расходы на модернизацию сети могут повышать и счета, и стимулы для солнечной генерации; более богатые районы могут позволить и панели, и более высокие базовые цены; установка панелей может реагировать на существующие цены; или общий фактор может двигать все три показателя. Скорректированная оценка слишком неточна, чтобы решить вопрос: её доверительный интервал включает и отсутствие связи, и довольно большую положительную связь. Данные также агрегированы по районам, поэтому экологическую корреляцию нельзя автоматически переносить на отдельные домохозяйства. Сильнейший ответ не отрицает связь и не превращает её в доказательство. Он говорит, что нужно для причинного утверждения: продольные данные, естественные эксперименты или разрывы в политике, измеренные конфаундеры и правдоподобный механизм."
        ),
        [
          B("A correlation coefficient measures association, not causation. A strong r can arise from confounders or reverse causation.", "Коэффициент корреляции измеряет связь, а не причинность. Сильный r может возникать из-за конфаундеров или обратной причинности."),
          B("This answer keeps the observed association, identifies the limitations of the adjusted estimate and specifies what a causal design would need. It is the strongest option because it is neither naive nor nihilistic.", "Этот ответ сохраняет наблюдаемую связь, указывает ограничения скорректированной оценки и определяет, что нужно причинному дизайну. Это сильнейший вариант: он не наивен и не нигилистичен."),
          B("Correlation is not proof of causation, but it can still reveal a real association worth investigating. The error is in the causal leap, not in noticing the pattern.", "Корреляция не доказывает причинность, но может выявлять реальную связь, достойную изучения. Ошибка в причинном скачке, а не в замечании закономерности."),
          B("Reverse causation is one possibility, not the only one. Confounding and common trends remain plausible and must be tested.", "Обратная причинность — одна из возможностей, а не единственная. Конфаундинг и общие тренды остаются правдоподобными и требуют проверки.")
        ]
      ),
      task(
        "L5-2",
        B("Statistical Trap", "Статистическая ловушка"),
        B(
          "A large trial reports a statistically significant improvement and a press release calls it transformative. The team must read the effect size, confidence interval, attrition and generalisability before accepting the marketing language.",
          "Большое исследование сообщает статистически значимое улучшение, а пресс-релиз называет его преобразующим. Команде нужно изучить величину эффекта, доверительный интервал, выбывание и обобщаемость до принятия маркетингового языка."
        ),
        B(
          doc("release", "UNIVERSITY NEWS — SLEEP LAB", '<p class="doc__headline">“FocusSleep app clinically proven to transform sleep”</p><p>“A randomised trial of 1,200 students found a highly significant improvement. The app is ready to change sleep health at scale.”</p>') +
          doc("study", "RANDOMISED CONTROLLED TRIAL — SUMMARY", '<ul><li>1,200 university students recruited through social media; app group (n = 600) versus waitlist control (n = 600).</li><li>Four-week intervention; sleep quality self-reported on a 0–10 scale.</li><li>Mean change: +0.18 points in the app group versus +0.02 in control. Difference 0.16 points (95% CI 0.04 to 0.28; p = 0.008).</li><li>Pre-registered clinically meaningful difference: 1.0 point. The observed difference is far below that threshold.</li><li>34% lost to follow-up; completers were more likely to be female, older and already interested in sleep apps.</li><li>No statistically detectable difference in daytime function, academic performance or healthcare use.</li></ul>') +
          doc("note", "REVIEWER COMMENT", '<p>“The result is statistically detectable because the sample is large. That does not make a 0.16-point difference clinically important. Attrition and self-selection also limit what can be generalised beyond motivated student volunteers.”</p>') +
          doc("note", "EDUCATIONAL SIMULATION", '<p>The trial, app and university are fictional. The numbers are constructed to be internally consistent for teaching.</p>'),
          doc("release", "НОВОСТИ УНИВЕРСИТЕТА — ЛАБОРАТОРИЯ СНА", '<p class="doc__headline">«Приложение FocusSleep клинически доказанно преобразует сон»</p><p>«Рандомизированное исследование 1 200 студентов обнаружило высокозначимое улучшение. Приложение готово изменить здоровье сна в масштабе».</p>') +
          doc("study", "РАНДОМИЗИРОВАННОЕ КОНТРОЛИРУЕМОЕ ИССЛЕДОВАНИЕ — КРАТКОЕ ОПИСАНИЕ", '<ul><li>1 200 студентов набраны через социальные сети; группа приложения (n = 600) против листа ожидания (n = 600).</li><li>Четырёхнедельное вмешательство; качество сна по самоотчёту по шкале 0–10.</li><li>Среднее изменение: +0,18 балла в группе приложения против +0,02 в контроле. Разница 0,16 балла (95% ДИ от 0,04 до 0,28; p = 0,008).</li><li>Предварительно зарегистрированная клинически значимая разница: 1,0 балла. Наблюдаемая разница значительно ниже порога.</li><li>34% выбыли из наблюдения; завершившие чаще были женщинами, старше и уже интересовались приложениями для сна.</li><li>Статистически обнаружимой разницы в дневном функционировании, успеваемости или использовании медицинской помощи нет.</li></ul>') +
          doc("note", "КОММЕНТАРИЙ РЕЦЕНЗЕНТА", '<p>«Результат статистически обнаружим, потому что выборка большая. Это не делает разницу в 0,16 балла клинически важной. Выбывание и самоотбор также ограничивают перенос результатов за пределы мотивированных студентов-добровольцев».</p>') +
          doc("note", "УЧЕБНАЯ СИМУЛЯЦИЯ", '<p>Исследование, приложение и университет вымышлены. Числа построены внутренне согласованно для обучения.</p>')
        ),
        B(
          "Which interpretation is most defensible?",
          "Какая интерпретация наиболее обоснована?"
        ),
        [
          B("Because p is below 0.01, the app is clinically transformative and should be recommended to all adults.", "Поскольку p меньше 0,01, приложение клинически преобразующее и его следует рекомендовать всем взрослым."),
          B("The improvement is statistically detectable but very small, below the pre-specified clinical threshold; high attrition and self-selection limit generalisability, so the result is hypothesis-generating at best, not proof of transformation.", "Улучшение статистически обнаружимо, но очень мало и ниже заранее заданного клинического порога; высокое выбывание и самоотбор ограничивают обобщаемость, поэтому результат в лучшем случае порождает гипотезу, а не доказывает преобразование."),
          B("The app has no effect because 34% of participants dropped out.", "Приложение не имеет эффекта, потому что 34% участников выбыли."),
          B("The trial proves the app works for every adult because the sample contained 1,200 people.", "Исследование доказывает, что приложение работает для всех взрослых, потому что выборка включала 1 200 человек.")
        ],
        1,
        B(
          "Statistical significance answers a narrow question: how compatible are the data with a specified null model? It does not measure importance, quality or generalisability. A difference of 0.16 points on a 0–10 scale has a confidence interval that excludes zero, but it is far below the one-point difference the authors themselves defined as clinically meaningful. The large sample makes a tiny difference detectable. Attrition of 34% and recruitment through social media mean the completers are a selected group, and the null result for daytime function reinforces caution. The app could still have a small benefit for some motivated users, but the evidence does not support “transformative” or universal claims. The strongest answer distinguishes statistical detectability from practical significance and describes the limits on generalisation.",
          "Статистическая значимость отвечает на узкий вопрос: насколько данные совместимы с заданной нулевой моделью? Она не измеряет важность, качество или обобщаемость. Разница 0,16 балла по шкале 0–10 имеет доверительный интервал, исключающий ноль, но она намного ниже одного балла, который сами авторы определили как клинически значимый. Большая выборка делает крошечную разницу обнаружимой. Выбывание 34% и набор через социальные сети означают, что завершившие — отобранная группа, а нулевой результат по дневному функционированию усиливает осторожность. Приложение может приносить небольшую пользу некоторым мотивированным пользователям, но данные не поддерживают «преобразующие» или универсальные заявления. Сильнейший ответ отличает статистическую обнаружимость от практической значимости и описывает ограничения обобщения."
        ),
        [
          B("A small p-value is not a measure of effect size or clinical importance. With a large sample, a trivial difference can be statistically significant.", "Малое p-значение не измеряет величину эффекта или клиническую важность. При большой выборке статистически значимой может стать тривиальная разница."),
          B("This answer uses the effect size, the pre-specified meaningful threshold, attrition and sample selection to make a proportionate judgement. It is the strongest option because it separates statistical from practical significance.", "Этот ответ использует величину эффекта, заранее заданный порог значимости, выбывание и отбор выборки для соразмерной оценки. Это сильнейший вариант, потому что отделяет статистическую значимость от практической."),
          B("Dropout weakens confidence and may bias the result, but it does not prove zero effect. The appropriate conclusion is uncertainty, not a reversed absolute claim.", "Выбывание ослабляет уверенность и может смещать результат, но не доказывает нулевой эффект. Правильный вывод — неопределённость, а не противоположное абсолютное утверждение."),
          B("A sample of students recruited online cannot automatically represent every adult. Generalisability depends on the population, setting and selection process.", "Выборка студентов, набранных онлайн, не может автоматически представлять всех взрослых. Обобщаемость зависит от популяции, условий и процесса отбора.")
        ]
      ),
      task(
        "L5-3",
        B("The Final Truth Hunt", "Финальная охота за правдой"),
        B(
          "A city press story combines a study, an expert quotation, a photograph and a drop in heat deaths. The team must audit every layer, identify what each source can support and choose the conclusion that survives the whole evidence trail.",
          "Городская новостная публикация объединяет исследование, цитату эксперта, фотографию и снижение смертности от жары. Команде нужно проверить каждый слой, определить, что может подтвердить каждый источник, и выбрать вывод, который выдерживает всю цепочку доказательств."
        ),
        B(
          doc("news", "THE NORTHBRIDGE POST — 07:30", '<p class="doc__headline">“Green roof mandate cuts city heat by 4°C and heat deaths by 30%, groundbreaking study finds”</p><p>“A new study proves the policy works. Officials should expand it immediately. The city’s heat deaths fell sharply after the first roofs were installed.”</p><p class="doc__source">No link to the study or to the mortality analysis · educational simulation</p>') +
          doc("study", "STUDY SUMMARY — GREEN ROOF MICROCLIMATE PROJECT", '<ul><li>36 buildings: 18 with green roofs and 18 matched comparison buildings.</li><li>One summer; rooftop <strong>surface temperature</strong> was 4.2°C lower on green roofs (95% CI 2.8 to 5.6).</li><li>No measurement of street-level air temperature or citywide temperature.</li><li>No mortality, hospital or health outcome data were collected.</li><li>Observational comparison, not a randomised trial. The authors write: “The design cannot establish citywide effects or health benefits.”</li></ul><p class="doc__source">EDUCATIONAL SIMULATION · fictional study and city</p>') +
          doc("quote", "EXPERT COMMENT — DR. PRIYA NAIR, URBAN CLIMATOLOGIST", '<p>“The rooftop surface-temperature difference is plausible and consistent with other work. This study cannot tell us whether green roofs reduce heat deaths, and it did not measure citywide air temperature.”</p><p class="doc__source">Simulated expert quotation for teaching</p>') +
          photo("assets/images/green-roof.svg", "Simulated aerial image of a building with a green roof and a palm-lined plaza", "“Northbridge’s new green roof, yesterday” — caption in the article") +
          doc("forensic", "IMAGE CHECK", '<ul><li>Reverse image search: first published in 2016 by the Porto Azul tourism board.</li><li>The palm-lined plaza and tower visible in the image are not in Northbridge.</li><li>The article presents the image as this week in Northbridge without credit.</li></ul>') +
          doc("data", "CITY STATISTICS — HEAT AND ROOF COVERAGE", '<table><thead><tr><th>Year</th><th>Heat-related deaths</th><th>Green roof coverage</th><th>Summer mean daily maximum</th></tr></thead><tbody><tr><td>2024</td><td>210</td><td>2.1%</td><td>33.6°C</td></tr><tr><td>2025</td><td>190</td><td>3.0%</td><td>32.5°C</td></tr></tbody></table><p class="doc__source">Deaths fell by 20, or 9.5%, not 30%. The summer of 2025 was also 1.1°C cooler on average.</p>'),
          doc("news", "THE NORTHBRIDGE POST — 07:30", '<p class="doc__headline">«Программа зелёных крыш снижает городскую жару на 4°C, а смертность от жары — на 30%, показало прорывное исследование»</p><p>«Новое исследование доказывает, что политика работает. Властям следует немедленно её расширить. Смертность от жары резко снизилась после установки первых крыш».</p><p class="doc__source">Нет ссылки на исследование или анализ смертности · учебная симуляция</p>') +
          doc("study", "КРАТКОЕ ОПИСАНИЕ ИССЛЕДОВАНИЯ — ПРОЕКТ МИКРОКЛИМАТА ЗЕЛЁНЫХ КРЫШ", '<ul><li>36 зданий: 18 с зелёными крышами и 18 сопоставимых зданий без них.</li><li>Одно лето; <strong>температура поверхности</strong> крыши была на 4,2°C ниже на зелёных крышах (95% ДИ от 2,8 до 5,6).</li><li>Температура воздуха на уровне улицы и температура в масштабе города не измерялись.</li><li>Данные о смертности, госпитализациях или здоровье не собирались.</li><li>Наблюдательное сравнение, а не рандомизированное исследование. Авторы пишут: «Дизайн не позволяет установить эффекты в масштабе города или пользу для здоровья».</li></ul><p class="doc__source">УЧЕБНАЯ СИМУЛЯЦИЯ · вымышленные исследование и город</p>') +
          doc("quote", "КОММЕНТАРИЙ ЭКСПЕРТА — Д-Р ПРИЯ НАИР, ГОРОДСКОЙ КЛИМАТОЛОГ", '<p>«Разница температуры поверхности крыши правдоподобна и согласуется с другими работами. Это исследование не может сказать, снижают ли зелёные крыши смертность от жары, и оно не измеряло температуру воздуха в масштабе города».</p><p class="doc__source">Учебная симуляция цитаты эксперта</p>') +
          photo("assets/images/green-roof.svg", "Учебное аэрофото здания с зелёной крышей и площадью с пальмами", "«Новая зелёная крыша Нортбриджа, вчера» — подпись в статье") +
          doc("forensic", "ПРОВЕРКА ИЗОБРАЖЕНИЯ", '<ul><li>Обратный поиск: впервые опубликовано в 2016 году туристическим советом Порто-Асуль.</li><li>Площадь с пальмами и башня на изображении находятся не в Нортбридже.</li><li>Статья выдаёт изображение за нынешнюю неделю в Нортбридже без указания авторства.</li></ul>') +
          doc("data", "ГОРОДСКАЯ СТАТИСТИКА — ЖАРА И ОХВАТ КРЫШ", '<table><thead><tr><th>Год</th><th>Смерти, связанные с жарой</th><th>Покрытие зелёными крышами</th><th>Средний дневной максимум летом</th></tr></thead><tbody><tr><td>2024</td><td>210</td><td>2,1%</td><td>33,6°C</td></tr><tr><td>2025</td><td>190</td><td>3,0%</td><td>32,5°C</td></tr></tbody></table><p class="doc__source">Смертность снизилась на 20, или на 9,5%, а не на 30%. Лето 2025 года было в среднем на 1,1°C прохладнее.</p>')
        ),
        B(
          "Which conclusion is best supported by the combined evidence?",
          "Какой вывод лучше всего подтверждается совокупностью доказательств?"
        ),
        [
          B("The mandate has been proven to cut citywide temperature by 4°C and heat deaths by 30%; the story should be shared widely.", "Доказано, что программа снижает городскую температуру на 4°C и смертность от жары на 30%; историю следует широко распространить."),
          B("The evidence supports a modest rooftop surface-cooling effect, but the citywide temperature and mortality claims are unsupported; the image is miscontextualised, the statistic is wrong and causal conclusions require monitoring, controls and health data.", "Доказательства подтверждают умеренный эффект охлаждения поверхности крыш, но утверждения о городской температуре и смертности не подтверждены; изображение использовано в ложном контексте, статистика неверна, а для причинных выводов нужны мониторинг, контроль и данные о здоровье."),
          B("Green roofs have no effect because the study was observational.", "Зелёные крыши не дают эффекта, потому что исследование наблюдательное."),
          B("The expert quotation proves that the study is fraudulent.", "Цитата эксперта доказывает, что исследование сфальсифицировано.")
        ],
        1,
        B(
          "The final case fails at several levels at once. The study measured rooftop surface temperature, not citywide air temperature, and found a 4.2°C difference on 18 green roofs; that supports a local surface-cooling effect, not a 4°C reduction across the city. It collected no mortality data, so it cannot support a 30% reduction in heat deaths. The city data show a 20-death decline, or 9.5%, while green-roof coverage rose only modestly and the summer was 1.1°C cooler, so several explanations remain. The photograph is a real image from another place and time, used with a false local caption. The expert quote is consistent with the study’s limits; it does not prove fraud. The strongest conclusion preserves the supported local finding, rejects the unsupported citywide and health claims, flags the image and the misreported statistic, and asks for the monitoring and causal evidence that would be needed before scaling the policy.",
          "Финальный кейс рушится сразу на нескольких уровнях. Исследование измеряло температуру поверхности крыш, а не температуру воздуха в масштабе города, и обнаружило разницу 4,2°C на 18 зелёных крышах; это поддерживает локальный эффект охлаждения поверхности, а не снижение на 4°C по всему городу. Данные о смертности не собирались, поэтому исследование не может поддерживать снижение смертности от жары на 30%. Городские данные показывают снижение на 20 смертей, или на 9,5%, при умеренном росте покрытия крыш и лете на 1,1°C прохладнее, поэтому остаются несколько объяснений. Фотография — настоящее изображение из другого места и времени с ложной местной подписью. Цитата эксперта согласуется с ограничениями исследования; она не доказывает фальсификацию. Сильнейший вывод сохраняет подтверждённый локальный эффект, отвергает необоснованные городские и медицинские заявления, отмечает проблему изображения и неверную статистику и запрашивает мониторинг и причинные доказательства, необходимые до масштабирования политики."
        ),
        [
          B("This option repeats the story’s strongest overclaims. The study measured surface temperature on 18 roofs and collected no mortality data; citywide 4°C and 30% mortality claims are unsupported.", "Этот вариант повторяет самые сильные преувеличения статьи. Исследование измеряло температуру поверхности на 18 крышах и не собирало данные о смертности; заявления о 4°C по городу и 30% смертности не подтверждены."),
          B("This answer integrates the study design, the distinction between surface and air temperature, the actual city statistics, the image provenance and the expert’s limited role. It is the strongest option because it keeps what is supported and rejects what is not.", "Этот ответ объединяет дизайн исследования, различие между температурой поверхности и воздуха, реальную городскую статистику, происхождение изображения и ограниченную роль эксперта. Это сильнейший вариант: он сохраняет подтверждённое и отвергает необоснованное."),
          B("An observational study can still provide useful evidence. The problem is not that it is observational in principle, but that its measurements and design cannot support the specific citywide and mortality claims.", "Наблюдательное исследование всё равно может давать полезные доказательства. Проблема не в наблюдательном характере как таковом, а в том, что его измерения и дизайн не поддерживают конкретные городские и медицинские заявления."),
          B("The expert identifies limits; she does not allege fabrication. A critical comment is not proof of fraud, and the study may be honestly conducted within its scope.", "Эксперт указывает на ограничения, а не заявляет о фальсификации. Критический комментарий не доказывает мошенничество, и исследование может быть честно проведено в своих рамках.")
        ]
      )
    ]
  });

  const TRUTH_HUNTERS_CONFIG = {
    gameId: "truth",
    themeClass: "theme-a",
    gameLabel: "GAME 01",
    documentTitle: "THE TRUTH HUNTERS | FAKE NEWS: DIGITAL ARCADE",
    gameName: B("THE TRUTH HUNTERS", "THE TRUTH HUNTERS"),
    teamName: B("THE TRUTH HUNTERS", "THE TRUTH HUNTERS"),
    defaultTeamName: B("THE TRUTH HUNTERS", "THE TRUTH HUNTERS"),
    description: B(
      "A five-level collaborative investigation into fake news, sources, images, expertise and data. One team, one computer, fifteen evidence-based decisions.",
      "Командное расследование из пяти уровней: фейковые новости, источники, изображения, экспертиза и данные. Одна команда, один компьютер, пятнадцать решений на основе доказательств."
    ),
    levels: levels
  };

  window.TRUTH_HUNTERS_CONFIG = TRUTH_HUNTERS_CONFIG;
  document.addEventListener("DOMContentLoaded", function () {
    window.GameEngine.init(TRUTH_HUNTERS_CONFIG);
  });
})();
