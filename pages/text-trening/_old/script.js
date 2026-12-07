/* =========================================================================
   Игра-тренажёр «Верные характеристики текста»
   • Профиль игрока (аватар + цвет + имя + возраст)
   • Прогресс в localStorage
   • «Отправить другу» — ссылка с вызовом
   • «Получить сертификат» — только за полностью пройденный класс,
     печатает твою картинку-шаблон + данные поверх неё.
   ========================================================================= */
(() => {
  "use strict";

  if (typeof GAME_DATA === "undefined") {
    document.body.innerHTML =
      "<h1 style='padding:20px;color:red'>Не загружен data.js</h1>";
    return;
  }
  const { characters: CHARACTERS, levels: LEVELS } = GAME_DATA;

  /* ===================== DOM ===================== */
  const el = {
    progressFill: document.getElementById("progressFill"),
    progressTrack: document.getElementById("progressTrack"),
    progressCounter: document.getElementById("progressCounter"),
    gradeRow: document.getElementById("gradeRow"),
    taskRow: document.getElementById("taskRow"),
    taskHint: document.getElementById("taskHint"),
    themeBtn: document.getElementById("themeBtn"),
    themeIcon: document.getElementById("themeIcon"),
    rulesBtn: document.getElementById("rulesBtn"),
    theoryBtn: document.getElementById("theoryBtn"),
    levelBadge: document.getElementById("levelBadge"),
    levelTitle: document.getElementById("levelTitle"),
    textCard: document.getElementById("textCard"),
    charFigure: document.querySelector(".character-figure"),
    charImg: document.getElementById("charImg"),
    charEmoji: document.getElementById("charEmoji"),
    charName: document.getElementById("charName"),
    charSpeech: document.getElementById("charSpeech"),
    sourceZone: document.getElementById("sourceZone"),
    targetZone: document.getElementById("targetZone"),
    sourceCards: document.getElementById("sourceCards"),
    targetCards: document.getElementById("targetCards"),
    sourceCount: document.getElementById("sourceCount"),
    targetCount: document.getElementById("targetCount"),
    sourceEmpty: document.getElementById("sourceEmpty"),
    targetEmpty: document.getElementById("targetEmpty"),
    feedback: document.getElementById("feedback"),
    resetBtn: document.getElementById("resetBtn"),
    checkBtn: document.getElementById("checkBtn"),
    whyBtn: document.getElementById("whyBtn"),
    nextBtn: document.getElementById("nextBtn"),
    startBtn: document.getElementById("startBtn"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    endScore: document.getElementById("endScore"),
    endDetail: document.getElementById("endDetail"),
    theoryToc: document.getElementById("theoryToc"),
    theoryContent: document.getElementById("theoryContent"),
    toast: document.getElementById("toast"),

    shareBtn: document.getElementById("shareBtn"),
    printArea: document.getElementById("printArea"),
    printReportBtn: document.getElementById("printReportBtn"),

    profileBtn: document.getElementById("profileBtn"),
    profileBtnEmoji: document.getElementById("profileBtnEmoji"),
    profileModal: document.getElementById("profileModal"),
    profileAvatarBig: document.getElementById("profileAvatarBig"),
    profileAvatarEmoji: document.getElementById("profileAvatarEmoji"),
    profileName: document.getElementById("profileName"),
    profileAge: document.getElementById("profileAge"),
    emojiGrid: document.getElementById("emojiGrid"),
    colorGrid: document.getElementById("colorGrid"),
    profileSave: document.getElementById("profileSave"),
  };

  /* ===================== Состояние ===================== */
  const state = {
    index: 0,
    checked: false,
    whyOpen: false,
    dragged: null,
    passed: new Set(),
    failed: new Set(),
    openGrade: null,
  };
  const activeHandlers = [];

  const storage = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
  };

  const STORAGE_THEME = "theme";
  const STORAGE_RULES = "rulesSeen";
  const STORAGE_PROFILE = "ege3_profile";
  const STORAGE_PASSED = "ege3_passed";

  /* ===================== Тема ===================== */
  function applyTheme(theme) {
    const v = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", v);
    if (el.themeIcon) el.themeIcon.textContent = v === "dark" ? "☀️" : "🌙";
  }
  function initTheme() {
    const saved = storage.get(STORAGE_THEME);
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (sysDark ? "dark" : "light"));
  }
  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    storage.set(STORAGE_THEME, next);
  }

  /* ===================== Профиль ===================== */
  const profile = {
    name: "",
    age: "",
    avatar: "🐰",
    color: "#6d28d9",
    onboarded: false,
  };
  function loadProfile() {
    try {
      const raw = storage.get(STORAGE_PROFILE);
      if (!raw) return;
      const o = JSON.parse(raw);
      profile.name = String(o.name || "").slice(0, 20);
      profile.age = String(o.age || "");
      profile.avatar = String(o.avatar || "🐰");
      profile.color = String(o.color || "#6d28d9");
      profile.onboarded = !!o.onboarded;
    } catch (e) {}
  }
  function saveProfile() { storage.set(STORAGE_PROFILE, JSON.stringify(profile)); }
  function applyProfileToHeader() {
    if (!el.profileBtnEmoji || !el.profileBtn) return;
    el.profileBtnEmoji.textContent = profile.avatar || "👤";
    el.profileBtn.style.background = profile.color;
    el.profileBtn.style.borderColor = profile.color;
  }
  function renderProfileModal() {
    if (!el.profileModal) return;
    if (el.profileAvatarEmoji) el.profileAvatarEmoji.textContent = profile.avatar;
    if (el.profileAvatarBig) el.profileAvatarBig.style.background = profile.color;
    if (el.profileName) el.profileName.value = profile.name;
    if (el.profileAge) el.profileAge.value = profile.age;
    if (el.emojiGrid) {
      el.emojiGrid.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("selected", b.dataset.emoji === profile.avatar);
      });
    }
    if (el.colorGrid) {
      el.colorGrid.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("selected", b.dataset.color === profile.color);
      });
    }
    if (el.profileSave) {
      el.profileSave.textContent = profile.onboarded ? "💾 Сохранить" : "🚀 Начать игру";
    }
  }

  /* ===================== Прогресс ===================== */
  function loadPassed() {
    try {
      const raw = storage.get(STORAGE_PASSED);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) arr.forEach((i) => state.passed.add(Number(i)));
    } catch (e) {}
  }
  function savePassed() {
    storage.set(STORAGE_PASSED, JSON.stringify(Array.from(state.passed)));
  }

  /* ===================== Очки и время (на один уровень) ===================== */
  const levelStats = { startTime: 0, duration: 0, score: 0, maxScore: 0, correct: 0, wrong: 0 };
  function startLevelTimer() { levelStats.startTime = Date.now(); levelStats.duration = 0; }
  function stopLevelTimer() {
    if (levelStats.startTime) levelStats.duration = Math.round((Date.now() - levelStats.startTime) / 1000);
  }
  function formatDuration(sec) {
    if (sec < 60) return `${sec} сек`;
    return `${Math.floor(sec / 60)} мин ${sec % 60} сек`;
  }

  /* ===================== Вспомогательное ===================== */
  function pickRandom(list) { return list[Math.floor(Math.random() * list.length)]; }
  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2400);
  }
  function setSpeech(text) { if (el.charSpeech) el.charSpeech.textContent = text; }
  function setCharacter(ch) {
    if (!ch) return;
    if (el.charName) el.charName.textContent = ch.name;
    if (el.charEmoji) el.charEmoji.textContent = ch.emoji;
    if (el.charImg) el.charImg.alt = ch.name;
  }

  /* ===================== Классы ===================== */
  const GRADES = LEVELS.reduce((groups, level, index) => {
    let g = groups.find((item) => item.name === level.grade);
    if (!g) { g = { name: level.grade, indices: [] }; groups.push(g); }
    g.indices.push(index);
    return groups;
  }, []);

  function updateProgress() {
    const total = LEVELS.length;
    const done = state.passed.size;
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (el.progressCounter) el.progressCounter.textContent = `${done} / ${total}`;
    if (el.progressFill) el.progressFill.style.width = `${pct}%`;
    if (el.progressTrack) el.progressTrack.setAttribute("aria-valuenow", String(pct));
  }

  function gradeIndexOf(li) { return GRADES.findIndex((g) => g.indices.includes(li)); }
  function currentGradeIndex() { return gradeIndexOf(state.index); }
  function toggleGrade(gi) {
    state.openGrade = state.openGrade === gi ? null : gi;
    renderLevelNav();
  }

  function isGradeComplete(gi) {
    if (gi < 0) return false;
    const group = GRADES[gi];
    return group.indices.every((i) => state.passed.has(i));
  }

  function renderLevelNav() {
    if (!el.gradeRow || !el.taskRow) return;

    el.gradeRow.textContent = "";
    GRADES.forEach((group, gi) => {
      const done = group.indices.filter((i) => state.passed.has(i)).length;
      const complete = done === group.indices.length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "grade-btn";
      if (gi === state.openGrade) btn.classList.add("open");
      if (complete) btn.classList.add("complete");

      const name = document.createElement("span");
      name.className = "grade-name";
      name.textContent = group.name;
      const count = document.createElement("span");
      count.className = "grade-count";
      count.textContent = `${done} / ${group.indices.length}`;
      btn.append(name, count);
      btn.addEventListener("click", () => toggleGrade(gi));
      el.gradeRow.appendChild(btn);
    });

    el.taskRow.textContent = "";
    if (state.openGrade === null) {
      el.taskRow.hidden = true;
      if (el.taskHint) el.taskHint.hidden = false;
      return;
    }
    el.taskRow.hidden = false;
    if (el.taskHint) el.taskHint.hidden = true;

    const group = GRADES[state.openGrade];
    group.indices.forEach((li, pos) => {
      const level = LEVELS[li];
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "station";
      dot.textContent = String(pos + 1);
      dot.title = level.title;

      if (state.passed.has(li)) dot.classList.add("done");
      else if (state.failed.has(li)) dot.classList.add("failed");
      if (li === state.index) dot.classList.add("active");
      if (li !== state.index && !state.passed.has(li) && !state.failed.has(li)) {
        dot.classList.add("future");
      }
      dot.addEventListener("click", () => goToLevel(li));
      el.taskRow.appendChild(dot);
    });
  }

  /* ===================== Карточки ===================== */
  function createCard(text, index) {
    const card = document.createElement("div");
    card.className = "card";
    card.draggable = true;
    card.tabIndex = 0;
    card.dataset.id = String(index);

    const num = document.createElement("span");
    num.className = "card-num";
    num.textContent = String(index + 1);
    const body = document.createElement("span");
    body.className = "card-text";
    body.textContent = text;

    card.append(num, body);
    return card;
  }
  function onDragStart(e) {
    if (state.checked) { e.preventDefault(); return; }
    const card = e.target.closest(".card");
    if (!card) return;
    state.dragged = card;
    card.classList.add("dragging");
    try { e.dataTransfer.setData("text/plain", card.dataset.id); } catch (err) {}
  }
  function onDragEnd() {
    if (state.dragged) state.dragged.classList.remove("dragging");
    state.dragged = null;
    if (el.sourceZone) el.sourceZone.classList.remove("drag-over");
    if (el.targetZone) el.targetZone.classList.remove("drag-over");
  }
  function onDragOver(e) {
    if (state.checked || !state.dragged) return;
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");
  }
  function onDragLeave(e) {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    e.currentTarget.classList.remove("drag-over");
  }
  function onDrop(e) {
    if (state.checked) return;
    e.preventDefault();
    const zone = e.currentTarget;
    zone.classList.remove("drag-over");
    const card = state.dragged;
    if (!card) return;
    const list = zone.querySelector(".zone-cards");
    if (!list || list.contains(card)) {
      state.dragged = null; card.classList.remove("dragging"); refreshZones(); return;
    }
    list.appendChild(card);
    card.classList.remove("dragging");
    state.dragged = null;
    refreshZones();
  }
  function onCardKeydown(e) {
    if (state.checked || (e.key !== "Enter" && e.key !== " ")) return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    const to = card.parentElement === el.sourceCards ? el.targetCards : el.sourceCards;
    to.appendChild(card);
    refreshZones();
  }
  function bindDropZones() {
    const handlers = [
      ["dragstart", onDragStart], ["dragend", onDragEnd],
      ["dragover", onDragOver], ["dragleave", onDragLeave],
      ["drop", onDrop], ["keydown", onCardKeydown],
    ];
    [el.sourceZone, el.targetZone].forEach((zone) => {
      if (!zone) return;
      handlers.forEach(([t, h]) => {
        zone.addEventListener(t, h);
        activeHandlers.push([zone, t, h]);
      });
    });
  }
  function unbindDropZones() {
    activeHandlers.forEach(([z, t, h]) => z.removeEventListener(t, h));
    activeHandlers.length = 0;
  }
  function refreshZones() {
    if (!el.sourceCards || !el.targetCards) return;
    const sc = el.sourceCards.children.length;
    const tc = el.targetCards.children.length;
    if (el.sourceCount) el.sourceCount.textContent = String(sc);
    if (el.targetCount) el.targetCount.textContent = String(tc);
    if (el.sourceEmpty) el.sourceEmpty.hidden = sc > 0;
    if (el.targetEmpty) el.targetEmpty.hidden = tc > 0;
    if (el.checkBtn) el.checkBtn.disabled = state.checked || tc === 0;
  }

  /* ===================== Кнопка «Получить сертификат» ===================== */
  function updateCertButton() {
    if (!el.printReportBtn) return;
    const gi = currentGradeIndex();
    if (gi >= 0 && isGradeComplete(gi)) {
      el.printReportBtn.hidden = false;
    } else {
      el.printReportBtn.hidden = true;
    }
  }

  /* ===================== Загрузка уровня ===================== */
  function loadLevel(index) {
    unbindDropZones();
    state.index = index;
    state.checked = false;
    state.whyOpen = false;
    state.dragged = null;
    state.openGrade = gradeIndexOf(index);

    startLevelTimer();

    const level = LEVELS[index];
    const ch = CHARACTERS[index % CHARACTERS.length];

    if (el.levelBadge) el.levelBadge.textContent = level.grade;
    if (el.levelTitle) el.levelTitle.textContent = level.title;
    if (el.textCard) el.textCard.textContent = level.text;

    setCharacter(ch);
    setSpeech(level.hint);

    if (el.sourceCards) el.sourceCards.textContent = "";
    if (el.targetCards) el.targetCards.textContent = "";
    (level.statements || []).forEach((text, i) => {
      el.sourceCards.appendChild(createCard(text, i));
    });

    if (el.feedback) {
      el.feedback.hidden = true;
      el.feedback.className = "feedback";
      el.feedback.textContent = "";
    }
    if (el.whyBtn) { el.whyBtn.hidden = true; el.whyBtn.textContent = "🤔 Почему?"; }
    if (el.nextBtn) {
      el.nextBtn.hidden = true;
      el.nextBtn.textContent = index === LEVELS.length - 1 ? "🏁 Завершить" : "➡️ Далее";
    }
    if (el.checkBtn) el.checkBtn.hidden = false;

    if (el.sourceZone) el.sourceZone.classList.remove("locked", "drag-over");
    if (el.targetZone) el.targetZone.classList.remove("locked", "drag-over");

    bindDropZones();
    refreshZones();
    renderLevelNav();
    updateProgress();
    updateCertButton();
  }

  /* ===================== Проверка ===================== */
  function lockCard(c) {
    c.classList.add("locked");
    c.draggable = false;
    c.tabIndex = -1;
  }
  function showFeedback(success, hit, total, wrong, missed) {
    if (!el.feedback) return;
    el.feedback.className = `feedback ${success ? "ok" : "bad"}`;
    el.feedback.hidden = false;
    el.feedback.textContent = "";
    const title = document.createElement("span");
    title.className = "feedback-title";
    const text = document.createElement("p");
    text.style.margin = "0";
    if (success) {
      title.textContent = "🎉 Верно!";
      text.textContent = `Найдено все верные (${total} из ${total}).`;
    } else {
      title.textContent = "🤔 Почти!";
      const parts = [`Верных: ${hit} из ${total}.`];
      if (wrong > 0) parts.push(`Лишних: ${wrong}.`);
      if (missed > 0) parts.push(`Пропущено: ${missed}.`);
      text.textContent = parts.join(" ");
    }
    el.feedback.append(title, text);
  }

  function checkAnswers() {
    if (state.checked) return;
    const level = LEVELS[state.index];
    const correctSet = new Set(level.correct.map((n) => n - 1));
    state.checked = true;
    unbindDropZones();

    const placed = [];
    Array.from(el.targetCards.children).forEach((card) => {
      const id = Number(card.dataset.id);
      placed.push(id);
      card.classList.add(correctSet.has(id) ? "correct" : "incorrect");
      lockCard(card);
    });

    const missed = [];
    Array.from(el.sourceCards.children).forEach((card) => {
      const id = Number(card.dataset.id);
      if (correctSet.has(id)) { card.classList.add("missed"); missed.push(id); }
      lockCard(card);
    });

    const wrong = placed.filter((id) => !correctSet.has(id));
    const hit = placed.filter((id) => correctSet.has(id));
    const success = wrong.length === 0 && missed.length === 0;

    stopLevelTimer();
    const totalWrong = wrong.length + missed.length;
    const score = Math.max(0, hit.length * 10 - totalWrong * 5);
    levelStats.score = score;
    levelStats.maxScore = level.correct.length * 10;
    levelStats.correct = hit.length;
    levelStats.wrong = totalWrong;

    showFeedback(success, hit.length, correctSet.size, wrong.length, missed.length);

    if (success) {
      state.passed.add(state.index);
      state.failed.delete(state.index);
      savePassed();
      setSpeech(pickRandom([
        "Отлично! Ты хорошо чувствуешь текст. 🎉",
        "Верно! Все характеристики найдены правильно. 👏",
        "Здорово! Ты настоящий знаток текста. ⭐",
      ]));
      showToast("Уровень пройден! 🎉");
    } else {
      state.passed.delete(state.index);
      state.failed.add(state.index);
      savePassed();
      setSpeech(pickRandom([
        "Почти получилось! Посмотри разбор и попробуй ещё. 🤔",
        "Есть неточности. Загляни в «Почему?». 📖",
        "Не расстраивайся: главное — разобраться. 💪",
      ]));
    }

    if (el.checkBtn) el.checkBtn.disabled = true;
    if (el.whyBtn) el.whyBtn.hidden = false;
    if (el.nextBtn) el.nextBtn.hidden = false;
    if (el.sourceZone) el.sourceZone.classList.add("locked");
    if (el.targetZone) el.targetZone.classList.add("locked");

    renderLevelNav();
    updateProgress();
    updateCertButton();

    // Если только что прошли последний уровень класса — поздравляем
    if (success) {
      const gi = currentGradeIndex();
      if (gi >= 0 && isGradeComplete(gi)) {
        setTimeout(() => {
          showToast("🏆 Класс пройден! Забери свой сертификат!");
        }, 800);
      }
    }
  }

  /* ===================== Почему ===================== */
  function toggleWhy() {
    if (!state.checked) return;
    state.whyOpen = !state.whyOpen;
    const level = LEVELS[state.index];
    const correctSet = new Set(level.correct.map((n) => n - 1));
    document.querySelectorAll(".card").forEach((card) => {
      const existing = card.querySelector(".card-why");
      if (state.whyOpen && !existing) {
        const id = Number(card.dataset.id);
        const box = document.createElement("div");
        box.className = "card-why";
        const ul = document.createElement("ul");
        ul.className = "why-list";
        const li = document.createElement("li");
        const icon = document.createElement("span");
        icon.textContent = correctSet.has(id) ? "✅" : "❌";
        const span = document.createElement("span");
        span.textContent = level.why[id + 1] || "";
        li.append(icon, span);
        ul.appendChild(li);
        box.appendChild(ul);
        card.appendChild(box);
      } else if (!state.whyOpen && existing) {
        existing.remove();
      }
    });
    if (el.whyBtn) el.whyBtn.textContent = state.whyOpen ? "🙈 Скрыть" : "🤔 Почему?";
  }

  /* ===================== Переходы ===================== */
  function goToLevel(index) {
    if (index === state.index) return;
    const hasUnchecked = !state.checked && el.targetCards && el.targetCards.children.length > 0;
    if (hasUnchecked && !window.confirm("Перейти, не проверив ответ?")) return;
    loadLevel(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function resetLevel() { loadLevel(state.index); }
  function goNext() {
    if (!state.checked) return;
    if (state.index === LEVELS.length - 1) { showEndScreen(); return; }
    loadLevel(state.index + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showEndScreen() {
    const total = LEVELS.length;
    const done = state.passed.size;
    if (el.endScore) el.endScore.textContent = `${done} / ${total}`;
    if (el.endDetail) el.endDetail.textContent = done === total ? "Идеально! 🏅" : "Хорошо! 💪";
    openModal("endModal");
  }

  /* ===================== Модалки ===================== */
  function openModal(id) { const m = document.getElementById(id); if (m) m.hidden = false; }
  function closeModal(id) { const m = document.getElementById(id); if (m) m.hidden = true; }
  function closeTopModal() {
    const opened = Array.from(document.querySelectorAll(".modal-overlay")).filter((o) => !o.hidden);
    if (opened.length > 0) opened[opened.length - 1].hidden = true;
  }

  /* ===================== Шпаргалка ===================== */
  const theorySections = Array.from(document.querySelectorAll(".theory-section"));
  function setActiveToc(id) {
    if (!el.theoryToc) return;
    el.theoryToc.querySelectorAll(".toc-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.target === id);
    });
  }
  function buildTheoryToc() {
    if (!el.theoryToc) return;
    el.theoryToc.textContent = "";
    theorySections.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "toc-btn";
      b.dataset.target = s.id;
      b.textContent = s.dataset.title || s.id;
      b.addEventListener("click", () => {
        s.scrollIntoView({ block: "start", behavior: "smooth" });
        setActiveToc(s.id);
      });
      el.theoryToc.appendChild(b);
    });
    if (theorySections.length > 0) setActiveToc(theorySections[0].id);
  }
  function openTheory() {
    openModal("theoryModal");
    if (el.theoryContent) el.theoryContent.scrollTop = 0;
  }

  /* ===================== Сертификат за класс ===================== */
  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function printReport() {
    if (!el.printArea) return;

    const gi = currentGradeIndex();
    if (gi < 0 || !isGradeComplete(gi)) {
      showToast("Сертификат выдаётся за полностью пройденный класс");
      return;
    }
    const group = GRADES[gi];
    const totalLevelsInGrade = group.indices.length;

    const today = new Date();
    const dateStr = today.toLocaleDateString("ru-RU", {
      day: "2-digit", month: "long", year: "numeric",
    });

    const userName = esc(profile.name || "Игрок");
    const ageStr = profile.age ? `${esc(profile.age)} лет` : "";
    const avatar = esc(profile.avatar || "🐰");

    el.printArea.innerHTML = `
      <div class="cert">
        <img class="cert-bg" src="./images/certificate.png" alt="">
        <div class="cert-field cert-field--avatar">${avatar}</div>
        <div class="cert-field cert-field--name">${userName}</div>
        <div class="cert-field cert-field--age">${ageStr}</div>
        <div class="cert-field cert-field--grade">${esc(group.name)}</div>
        <div class="cert-field cert-field--date">${dateStr}</div>
        <div class="cert-field cert-field--levels">${totalLevelsInGrade} из ${totalLevelsInGrade}</div>
        <div class="cert-field cert-field--percent">100%</div>
      </div>
    `;

    window.print();
  }

  /* ===================== Отправить другу ===================== */
  function encodeLevelLink(levelIndex) {
    try {
      const payload = { v: 1, l: levelIndex };
      const json = JSON.stringify(payload);
      const b64 = btoa(unescape(encodeURIComponent(json)))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      const url = new URL(window.location.href);
      url.hash = "";
      url.search = "?challenge=" + b64;
      return url.toString();
    } catch (e) { return window.location.href; }
  }
  function decodeLevelFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("challenge");
      if (!raw) return null;
      let b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const json = decodeURIComponent(escape(atob(b64)));
      const data = JSON.parse(json);
      if (!data || typeof data.l !== "number") return null;
      if (data.l < 0 || data.l >= LEVELS.length) return null;
      return { levelIndex: data.l };
    } catch (e) { return null; }
  }
  function openShareModal() {
    const modal = document.getElementById("shareModal");
    if (!modal) return;
    const link = encodeLevelLink(state.index);
    const input = document.getElementById("shareLink");
    if (input) input.value = link;
    const text = document.getElementById("shareMessage");
    if (text) {
      const level = LEVELS[state.index];
      text.textContent = `Брось вызов другу: пройди уровень «${level.title}» (${level.grade}).`;
    }
    openModal("shareModal");
  }
  async function copyShareLink() {
    const input = document.getElementById("shareLink");
    if (!input) return;
    input.select();
    input.setSelectionRange(0, 99999);
    try {
      await navigator.clipboard.writeText(input.value);
      showToast("Ссылка скопирована 📋");
    } catch (e) {
      document.execCommand("copy");
      showToast("Ссылка скопирована 📋");
    }
  }

  /* ===================== Инициализация ===================== */
  function init() {
    initTheme();

    if (el.charImg) {
      el.charImg.addEventListener("load", () => {
        if (el.charFigure) {
          el.charFigure.classList.add("has-image");
          el.charFigure.classList.remove("has-emoji");
        }
      });
      el.charImg.addEventListener("error", () => {
        if (el.charFigure) {
          el.charFigure.classList.add("has-emoji");
          el.charFigure.classList.remove("has-image");
        }
      });
    }

    if (el.checkBtn) el.checkBtn.addEventListener("click", checkAnswers);
    if (el.resetBtn) el.resetBtn.addEventListener("click", resetLevel);
    if (el.whyBtn) el.whyBtn.addEventListener("click", toggleWhy);
    if (el.nextBtn) el.nextBtn.addEventListener("click", goNext);
    if (el.themeBtn) el.themeBtn.addEventListener("click", toggleTheme);

    if (el.shareBtn) el.shareBtn.addEventListener("click", openShareModal);
    const shareCopy = document.getElementById("shareCopyBtn");
    if (shareCopy) shareCopy.addEventListener("click", copyShareLink);

    if (el.printReportBtn) el.printReportBtn.addEventListener("click", printReport);

    if (el.theoryBtn) el.theoryBtn.addEventListener("click", openTheory);
    if (el.theoryContent) {
      el.theoryContent.addEventListener("scroll", () => {
        if (!el.theoryContent) return;
        const content = el.theoryContent;
        const contentTop = content.getBoundingClientRect().top;
        const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 2;
        let current = theorySections[0];
        theorySections.forEach((s) => {
          if (s.getBoundingClientRect().top - contentTop <= 48) current = s;
        });
        if (atBottom) current = theorySections[theorySections.length - 1];
        if (current) setActiveToc(current.id);
      });
    }
    if (el.rulesBtn) el.rulesBtn.addEventListener("click", () => openModal("rulesModal"));
    if (el.startBtn) el.startBtn.addEventListener("click", () => {
      closeModal("rulesModal");
      storage.set(STORAGE_RULES, "1");
    });
    if (el.playAgainBtn) el.playAgainBtn.addEventListener("click", () => window.location.reload());

    /* Профиль */
    if (el.profileBtn) {
      el.profileBtn.addEventListener("click", () => {
        renderProfileModal();
        openModal("profileModal");
      });
    }
    if (el.emojiGrid) {
      el.emojiGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-emoji]");
        if (!btn) return;
        profile.avatar = btn.dataset.emoji;
        if (el.profileAvatarEmoji) el.profileAvatarEmoji.textContent = profile.avatar;
        el.emojiGrid.querySelectorAll("button").forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
      });
    }
    if (el.colorGrid) {
      el.colorGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-color]");
        if (!btn) return;
        profile.color = btn.dataset.color;
        if (el.profileAvatarBig) el.profileAvatarBig.style.background = profile.color;
        el.colorGrid.querySelectorAll("button").forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
      });
    }
    if (el.profileSave) {
      el.profileSave.addEventListener("click", () => {
        profile.name = (el.profileName.value || "").trim().slice(0, 20);
        profile.age = el.profileAge.value || "";
        profile.onboarded = true;
        saveProfile();
        applyProfileToHeader();
        closeModal("profileModal");
        showToast(profile.name ? `Привет, ${profile.name}! 👋` : "Профиль сохранён");
      });
    }

    buildTheoryToc();

    document.querySelectorAll("[data-close]").forEach((b) => {
      b.addEventListener("click", () => closeModal(b.dataset.close));
    });
    document.querySelectorAll(".modal-overlay").forEach((o) => {
      o.addEventListener("click", (e) => {
        if (e.target === o) o.hidden = true;
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeTopModal();
    });

    /* Старт */
    loadProfile();
    loadPassed();
    applyProfileToHeader();
    loadLevel(0);

    const challenge = decodeLevelFromUrl();
    if (challenge) {
      setTimeout(() => {
        loadLevel(challenge.levelIndex);
        showToast("Тебе вызов! Пройди этот уровень 🎯");
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, "", window.location.pathname);
        }
      }, 300);
    }

    if (!storage.get(STORAGE_RULES)) {
      openModal("rulesModal");
    }
  }

  init();
})();