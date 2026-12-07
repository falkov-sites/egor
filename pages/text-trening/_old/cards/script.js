/* =========================================================================
   Игра-тренажёр «Верные характеристики текста»
   Чистый Vanilla JS. Код обёрнут в IIFE — глобальных переменных нет.
   ========================================================================= */
(() => {
  "use strict";

  /* =======================================================================
     1. ДАННЫЕ ИЗ data.js
     Объект GAME_DATA объявлен в data.js, который подключён раньше.
     ======================================================================= */
  if (typeof GAME_DATA === "undefined") {
    document.body.textContent =
      "Не найден файл data.js. Подключите его в index.html перед script.js.";
    return;
  }
  const { characters: CHARACTERS, levels: LEVELS } = GAME_DATA;

  /* =======================================================================
     2. КОНСТАНТЫ И ССЫЛКИ НА DOM
     ======================================================================= */
  const STORAGE_THEME = "theme";
  const STORAGE_RULES = "rulesSeen";

  const SUCCESS_LINES = [
    "Отлично! Ты хорошо чувствуешь текст. 🎉",
    "Верно! Все характеристики найдены правильно. 👏",
    "Здорово! Ты настоящий знаток текста. ⭐",
  ];

  const FAIL_LINES = [
    "Почти получилось! Посмотри разбор и попробуй ещё. 🤔",
    "Есть неточности. Загляни в «Почему?» — там всё объяснено. 📖",
    "Не расстраивайся: главное — разобраться. 💪",
  ];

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
  };

  /* =======================================================================
     3. СОСТОЯНИЕ ИГРЫ
     ======================================================================= */
  const state = {
    index: 0,
    checked: false,
    whyOpen: false,
    dragged: null,
    passed: new Set(),
    failed: new Set(), // уровни, где последняя проверка была с ошибкой
    openGrade: null, // индекс класса, задания которого раскрыты
  };

  // Список активных обработчиков drag-and-drop: снимаем их при смене уровня.
  const activeHandlers = [];

  /* =======================================================================
     4. БЕЗОПАСНАЯ РАБОТА С LOCALSTORAGE
     ======================================================================= */
  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        /* localStorage может быть недоступен при открытии файла */
      }
    },
  };

  /* =======================================================================
     5. ТЕМА ОФОРМЛЕНИЯ
     ======================================================================= */
  function applyTheme(theme) {
    const value = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", value);
    el.themeIcon.textContent = value === "dark" ? "☀️" : "🌙";
    el.themeBtn.title = value === "dark" ? "Светлая тема" : "Тёмная тема";
  }

  function initTheme() {
    const saved = storage.get(STORAGE_THEME);
    const systemDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (systemDark ? "dark" : "light"));
  }

  function toggleTheme() {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    storage.set(STORAGE_THEME, next);
  }

  /* =======================================================================
     6. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
     ======================================================================= */
  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 2600);
  }

  function setSpeech(text) {
    el.charSpeech.textContent = text;
    // Перезапускаем анимацию облачка.
    const bubble = el.charSpeech.closest(".bubble");
    if (bubble) {
      bubble.style.animation = "none";
      void bubble.offsetWidth;
      bubble.style.animation = "";
    }
  }

  function setCharacter(character) {
    el.charName.textContent = character.name;
    el.charEmoji.textContent = character.emoji;
    el.charImg.alt = character.name;

    if (character.img) {
      // Картинка задана: показываем её, а при ошибке загрузки сработает emoji.
      el.charImg.src = character.img;
    } else {
      // Картинки нет — сразу показываем emoji.
      el.charImg.removeAttribute("src");
      el.charFigure.classList.add("has-emoji");
      el.charFigure.classList.remove("has-image");
    }
  }

  /* =======================================================================
     7. ПРОГРЕСС И ВЫБОР ЗАДАНИЯ
     Сначала игрок выбирает класс, затем номер задания внутри класса.
     ======================================================================= */
  // Группируем уровни по классам: [{ name, indices }, ...]
  const GRADES = LEVELS.reduce((groups, level, index) => {
    let group = groups.find((item) => item.name === level.grade);
    if (!group) {
      group = { name: level.grade, indices: [] };
      groups.push(group);
    }
    group.indices.push(index);
    return groups;
  }, []);

  function updateProgress() {
    const total = LEVELS.length;
    const done = state.passed.size;
    const percent = total ? Math.round((done / total) * 100) : 0;
    el.progressCounter.textContent = `${done} / ${total}`;
    el.progressFill.style.width = `${percent}%`;
    el.progressTrack.setAttribute("aria-valuenow", String(percent));
  }

  // Раскрыть или свернуть список заданий выбранного класса.
  function toggleGrade(gradeIndex) {
    // Повторный клик по тому же классу сворачивает список заданий.
    state.openGrade = state.openGrade === gradeIndex ? null : gradeIndex;
    renderLevelNav();
  }

  // Индекс класса, к которому относится уровень.
  function gradeIndexOf(levelIndex) {
    return GRADES.findIndex((group) => group.indices.includes(levelIndex));
  }

  function renderLevelNav() {
    // 1. Кнопки классов — видны всегда.
    el.gradeRow.textContent = "";
    GRADES.forEach((group, gradeIndex) => {
      const done = group.indices.filter((index) => state.passed.has(index)).length;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "grade-btn";
      button.setAttribute("aria-expanded", String(state.openGrade === gradeIndex));
      button.setAttribute("aria-controls", "taskRow");
      if (gradeIndex === state.openGrade) {
        button.classList.add("open");
      }

      const name = document.createElement("span");
      name.className = "grade-name";
      name.textContent = group.name;

      const count = document.createElement("span");
      count.className = "grade-count";
      count.textContent = `${done} / ${group.indices.length}`;

      button.append(name, count);
      button.addEventListener("click", () => toggleGrade(gradeIndex));
      el.gradeRow.appendChild(button);
    });

    // 2. Кнопки заданий — нумерация внутри класса начинается с 1.
    el.taskRow.textContent = "";
    if (state.openGrade === null) {
      el.taskRow.hidden = true;
      el.taskHint.hidden = false;
      return;
    }

    el.taskRow.hidden = false;
    el.taskHint.hidden = true;
    const group = GRADES[state.openGrade];

    group.indices.forEach((levelIndex, position) => {
      const level = LEVELS[levelIndex];
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "station";
      dot.textContent = String(position + 1);
      dot.title = level.title;
      dot.setAttribute("aria-label", `Задание ${position + 1}. ${level.title}`);

      if (state.passed.has(levelIndex)) {
        dot.classList.add("done");
      } else if (state.failed.has(levelIndex)) {
        dot.classList.add("failed");
      }
      if (levelIndex === state.index) {
        dot.classList.add("active");
      }
      if (
        levelIndex !== state.index &&
        !state.passed.has(levelIndex) &&
        !state.failed.has(levelIndex)
      ) {
        dot.classList.add("future");
      }

      dot.addEventListener("click", () => goToLevel(levelIndex));
      el.taskRow.appendChild(dot);
    });
  }

  /* =======================================================================
     8. DRAG-AND-DROP
     Карточки можно свободно перетаскивать между зонами туда и обратно.
     ======================================================================= */
  function createCard(text, index) {
    const card = document.createElement("div");
    card.className = "card";
    card.draggable = true;
    card.tabIndex = 0;
    card.dataset.id = String(index);
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-label", `Утверждение ${index + 1}: ${text}`);

    const number = document.createElement("span");
    number.className = "card-num";
    number.textContent = String(index + 1);

    const body = document.createElement("span");
    body.className = "card-text";
    body.textContent = text; // textContent защищает от XSS

    card.append(number, body);
    return card;
  }

  function onDragStart(event) {
    if (state.checked) {
      event.preventDefault();
      return;
    }
    const card = event.target.closest(".card");
    if (!card) {
      return;
    }
    state.dragged = card;
    card.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    try {
      event.dataTransfer.setData("text/plain", card.dataset.id);
    } catch (error) {
      /* некоторые браузеры не дают писать в dataTransfer */
    }
  }

  function onDragEnd() {
    if (state.dragged) {
      state.dragged.classList.remove("dragging");
    }
    state.dragged = null;
    el.sourceZone.classList.remove("drag-over");
    el.targetZone.classList.remove("drag-over");
  }

  function onDragOver(event) {
    if (state.checked || !state.dragged) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    event.currentTarget.classList.add("drag-over");
  }

  function onDragLeave(event) {
    // Убираем подсветку только когда курсор реально покинул зону.
    if (event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    event.currentTarget.classList.remove("drag-over");
  }

  function onDrop(event) {
    if (state.checked) {
      return;
    }
    event.preventDefault();
    const zone = event.currentTarget;
    zone.classList.remove("drag-over");

    const card = state.dragged;
    if (!card) {
      return;
    }
    const list = zone.querySelector(".zone-cards");
    if (!list || list.contains(card)) {
      state.dragged = null;
      card.classList.remove("dragging");
      refreshZones();
      return;
    }

    list.appendChild(card);
    card.classList.remove("dragging");
    state.dragged = null;
    refreshZones();
  }

  // Доступность: Enter или пробел переносят карточку в другую зону.
  function onCardKeydown(event) {
    if (state.checked || (event.key !== "Enter" && event.key !== " ")) {
      return;
    }
    const card = event.target.closest(".card");
    if (!card) {
      return;
    }
    event.preventDefault();
    const from = card.parentElement;
    const to = from === el.sourceCards ? el.targetCards : el.sourceCards;
    to.appendChild(card);
    refreshZones();
    card.focus();
  }

  function bindDropZones() {
    const handlers = [
      ["dragstart", onDragStart],
      ["dragend", onDragEnd],
      ["dragover", onDragOver],
      ["dragleave", onDragLeave],
      ["drop", onDrop],
      ["keydown", onCardKeydown],
    ];
    [el.sourceZone, el.targetZone].forEach((zone) => {
      handlers.forEach(([type, handler]) => {
        zone.addEventListener(type, handler);
        activeHandlers.push([zone, type, handler]);
      });
    });
  }

  function unbindDropZones() {
    activeHandlers.forEach(([zone, type, handler]) => {
      zone.removeEventListener(type, handler);
    });
    activeHandlers.length = 0;
  }

  function refreshZones() {
    const sourceCount = el.sourceCards.children.length;
    const targetCount = el.targetCards.children.length;

    el.sourceCount.textContent = String(sourceCount);
    el.targetCount.textContent = String(targetCount);
    el.sourceEmpty.hidden = sourceCount > 0;
    el.targetEmpty.hidden = targetCount > 0;

    el.checkBtn.disabled = state.checked || targetCount === 0;
  }

  /* =======================================================================
     9. ЗАГРУЗКА УРОВНЯ
     ======================================================================= */
  function loadLevel(index) {
    unbindDropZones();

    state.index = index;
    state.checked = false;
    state.whyOpen = false;
    state.dragged = null;
    // Список заданий всегда открыт на классе текущего уровня.
    state.openGrade = gradeIndexOf(index);

    const level = LEVELS[index];
    const character = CHARACTERS[index % CHARACTERS.length];

    el.levelBadge.textContent = level.grade;
    el.levelTitle.textContent = level.title;
    el.textCard.textContent = level.text;
    el.textCard.scrollTop = 0;

    setCharacter(character);
    setSpeech(level.hint);

    el.sourceCards.textContent = "";
    el.targetCards.textContent = "";
    level.statements.forEach((text, statementIndex) => {
      el.sourceCards.appendChild(createCard(text, statementIndex));
    });

    el.feedback.hidden = true;
    el.feedback.className = "feedback";
    el.feedback.textContent = "";

    el.whyBtn.hidden = true;
    el.whyBtn.textContent = "🤔 Почему?";
    el.nextBtn.hidden = true;
    el.nextBtn.textContent = index === LEVELS.length - 1 ? "🏁 Завершить" : "➡️ Далее";
    el.checkBtn.hidden = false;

    el.sourceZone.classList.remove("locked", "drag-over");
    el.targetZone.classList.remove("locked", "drag-over");

    bindDropZones();
    refreshZones();
    renderLevelNav();
    updateProgress();
  }

  /* =======================================================================
     10. ПРОВЕРКА ОТВЕТОВ
     ======================================================================= */
  function lockCard(card) {
    card.classList.add("locked");
    card.draggable = false;
    card.tabIndex = -1;
  }

  function showFeedback(success, hit, total, wrongCount, missedCount) {
    el.feedback.className = `feedback ${success ? "ok" : "bad"}`;
    el.feedback.hidden = false;
    el.feedback.textContent = "";

    const title = document.createElement("span");
    title.className = "feedback-title";

    const text = document.createElement("p");
    text.className = "feedback-text";
    text.style.margin = "0";

    if (success) {
      title.textContent = "🎉 Верно!";
      text.textContent = `Ты нашёл все верные утверждения (${total} из ${total}). Нажми «Почему?», чтобы закрепить правило.`;
    } else {
      title.textContent = "🤔 Почти получилось!";
      const parts = [`Найдено верных: ${hit} из ${total}.`];
      if (wrongCount > 0) {
        parts.push(`Лишних утверждений: ${wrongCount}.`);
      }
      if (missedCount > 0) {
        parts.push(`Пропущено верных: ${missedCount}.`);
      }
      parts.push("Нажми «Почему?», чтобы увидеть объяснение к каждому утверждению.");
      text.textContent = parts.join(" ");
    }

    el.feedback.append(title, text);
  }

  function checkAnswers() {
    if (state.checked) {
      return;
    }
    const level = LEVELS[state.index];
    const correctSet = new Set(level.correct.map((number) => number - 1));

    state.checked = true;
    unbindDropZones();

    // 1. Проверяем карточки, которые игрок перенёс в ответы.
    const placed = [];
    Array.from(el.targetCards.children).forEach((card) => {
      const id = Number(card.dataset.id);
      placed.push(id);
      card.classList.add(correctSet.has(id) ? "correct" : "incorrect");
      lockCard(card);
    });

    // 2. Ищем пропущенные верные утверждения среди оставшихся.
    const missed = [];
    Array.from(el.sourceCards.children).forEach((card) => {
      const id = Number(card.dataset.id);
      if (correctSet.has(id)) {
        card.classList.add("missed");
        missed.push(id);
      }
      lockCard(card);
    });

    const wrong = placed.filter((id) => !correctSet.has(id));
    const hit = placed.filter((id) => correctSet.has(id));
    const success = wrong.length === 0 && missed.length === 0;

    showFeedback(success, hit.length, correctSet.size, wrong.length, missed.length);

    if (success) {
      state.passed.add(state.index);
      state.failed.delete(state.index);
      setSpeech(pickRandom(SUCCESS_LINES));
      showToast("Уровень пройден! Молодец 🎉");
    } else {
      state.passed.delete(state.index);
      state.failed.add(state.index);
      setSpeech(pickRandom(FAIL_LINES));
    }

    el.checkBtn.disabled = true;
    el.whyBtn.hidden = false;
    el.nextBtn.hidden = false;
    el.sourceZone.classList.add("locked");
    el.targetZone.classList.add("locked");
    el.sourceZone.classList.remove("drag-over");
    el.targetZone.classList.remove("drag-over");

    renderLevelNav();
    updateProgress();
  }

  /* =======================================================================
     11. КНОПКА «ПОЧЕМУ?»
     ======================================================================= */
  function buildWhyBlock(isCorrect, explanation) {
    const box = document.createElement("div");
    box.className = "card-why";

    const list = document.createElement("ul");
    list.className = "why-list";

    const item = document.createElement("li");

    const icon = document.createElement("span");
    icon.className = "why-icon";
    icon.textContent = isCorrect ? "✅" : "❌";

    const text = document.createElement("span");
    text.textContent = explanation;

    item.append(icon, text);
    list.appendChild(item);
    box.appendChild(list);
    return box;
  }

  function toggleWhy() {
    if (!state.checked) {
      return;
    }
    state.whyOpen = !state.whyOpen;

    const level = LEVELS[state.index];
    const correctSet = new Set(level.correct.map((number) => number - 1));

    document.querySelectorAll(".card").forEach((card) => {
      const existing = card.querySelector(".card-why");
      if (state.whyOpen && !existing) {
        const id = Number(card.dataset.id);
        const explanation = level.why[id + 1] || "";
        card.appendChild(buildWhyBlock(correctSet.has(id), explanation));
      } else if (!state.whyOpen && existing) {
        existing.remove();
      }
    });

    el.whyBtn.textContent = state.whyOpen ? "🙈 Скрыть пояснения" : "🤔 Почему?";
  }

  /* =======================================================================
     12. НАВИГАЦИЯ ПО УРОВНЯМ
     ======================================================================= */
  function goToLevel(index) {
    if (index === state.index) {
      return;
    }
    const hasUncheckedAnswer =
      !state.checked && el.targetCards.children.length > 0;
    if (
      hasUncheckedAnswer &&
      !window.confirm("Ответ на текущем уровне ещё не проверен. Перейти к другому уровню?")
    ) {
      return;
    }
    loadLevel(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetLevel() {
    loadLevel(state.index);
  }

  function goNext() {
    if (!state.checked) {
      return;
    }
    if (state.index === LEVELS.length - 1) {
      showEndScreen();
      return;
    }
    loadLevel(state.index + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* =======================================================================
     13. ЭКРАН ОКОНЧАНИЯ
     ======================================================================= */
  function showEndScreen() {
    const total = LEVELS.length;
    const done = state.passed.size;
    const ratio = total ? done / total : 0;

    el.endScore.textContent = `Твой результат: ${done} / ${total}`;

    let comment;
    if (ratio === 1) {
      comment = "Идеально! Ты разобрался во всех характеристиках текста. 🏅";
    } else if (ratio >= 0.7) {
      comment = "Отличный результат! Ещё немного практики — и будет максимум. 👏";
    } else if (ratio >= 0.4) {
      comment = "Хорошее начало! Загляни в «Почему?» и попробуй пройти уровни снова. 💪";
    } else {
      comment = "Не сдавайся! Прочитай шпаргалку и попробуй снова. 📖";
    }
    el.endDetail.textContent = comment;

    openModal("endModal");
  }

  /* =======================================================================
     14. МОДАЛЬНЫЕ ОКНА
     ======================================================================= */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) {
      return;
    }
    modal.hidden = false;
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) {
      return;
    }
    modal.hidden = true;
  }

  function closeTopModal() {
    const opened = Array.from(document.querySelectorAll(".modal-overlay")).filter(
      (overlay) => !overlay.hidden,
    );
    if (opened.length > 0) {
      opened[opened.length - 1].hidden = true;
    }
  }

  /* =======================================================================
     15. ШПАРГАЛКА: СОДЕРЖАНИЕ И ПЕРЕХОДЫ ПО РАЗДЕЛАМ
     Разделы берутся из index.html: <section class="theory-section">.
     ======================================================================= */
  const theorySections = Array.from(document.querySelectorAll(".theory-section"));

  function setActiveTocItem(id) {
    el.theoryToc.querySelectorAll(".toc-btn").forEach((button) => {
      button.classList.toggle("active", button.dataset.target === id);
    });
  }

  function buildTheoryToc() {
    el.theoryToc.textContent = "";
    theorySections.forEach((section) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toc-btn";
      button.dataset.target = section.id;
      button.textContent = section.dataset.title || section.id;
      button.addEventListener("click", () => {
        section.scrollIntoView({ block: "start", behavior: "smooth" });
        setActiveTocItem(section.id);
      });
      el.theoryToc.appendChild(button);
    });

    if (theorySections.length > 0) {
      setActiveTocItem(theorySections[0].id);
    }
  }

  // Подсвечиваем в содержании тот раздел, который сейчас виден.
  function syncTocOnScroll() {
    const content = el.theoryContent;
    const contentTop = content.getBoundingClientRect().top;
    const atBottom =
      content.scrollTop + content.clientHeight >= content.scrollHeight - 2;

    let current = theorySections[0];
    theorySections.forEach((section) => {
      if (section.getBoundingClientRect().top - contentTop <= 48) {
        current = section;
      }
    });
    // Последний раздел может не дойти до верха — тогда ориентируемся на низ.
    if (atBottom) {
      current = theorySections[theorySections.length - 1];
    }
    if (current) {
      setActiveTocItem(current.id);
    }
  }

  function openTheory() {
    openModal("theoryModal");
    el.theoryContent.scrollTop = 0;
    if (theorySections.length > 0) {
      setActiveTocItem(theorySections[0].id);
    }
  }

  /* =======================================================================
     16. ИНИЦИАЛИЗАЦИЯ И ОБРАБОТЧИКИ СОБЫТИЙ
     ======================================================================= */
  function init() {
    initTheme();

    // Картинка персонажа: если не загрузилась — показываем emoji.
    el.charImg.addEventListener("load", () => {
      el.charFigure.classList.add("has-image");
      el.charFigure.classList.remove("has-emoji");
    });
    el.charImg.addEventListener("error", () => {
      el.charFigure.classList.add("has-emoji");
      el.charFigure.classList.remove("has-image");
    });

    // Кнопки игры.
    el.checkBtn.addEventListener("click", checkAnswers);
    el.resetBtn.addEventListener("click", resetLevel);
    el.whyBtn.addEventListener("click", toggleWhy);
    el.nextBtn.addEventListener("click", goNext);
    el.themeBtn.addEventListener("click", toggleTheme);

    // Модальные окна.
    el.theoryBtn.addEventListener("click", openTheory);
    el.theoryContent.addEventListener("scroll", syncTocOnScroll);
    el.rulesBtn.addEventListener("click", () => openModal("rulesModal"));
    el.startBtn.addEventListener("click", () => {
      closeModal("rulesModal");
      storage.set(STORAGE_RULES, "1");
    });
    el.playAgainBtn.addEventListener("click", () => window.location.reload());

    // Содержание шпаргалки.
    buildTheoryToc();

    // Закрытие по крестику и по клику вне окна.
    document.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => closeModal(button.dataset.close));
    });
    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
          overlay.hidden = true;
        }
      });
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeTopModal();
      }
    });

    // Первый уровень и правила при первом запуске.
    loadLevel(0);
    if (!storage.get(STORAGE_RULES)) {
      openModal("rulesModal");
    }
  }

  init();
})();
