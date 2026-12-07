(() => {
  "use strict";

  /* ============================================================
     Данные
     ============================================================ */

  const STORAGE_KEYS = {
    player: "svetofor.player.v1",
    history: "svetofor.history.v1",
    theme: "svetofor.theme.v1"
  };

  const AVATARS = [
    "🦊", "🐼", "🐨", "🐯", "🦁", "🐸", "🐙", "🦄",
    "🐧", "🐢", "🐝", "🦋", "🐬", "🦉", "🐰", "🐱"
  ];

  const ANSWER_META = {
    green: { label: "Верить", icon: "🟢" },
    yellow: { label: "Надо проверить", icon: "🟡" },
    red: { label: "Это обман", icon: "🔴" }
  };

  const QUESTIONS = [
    /* 🟢 Верить — 9 вопросов */
    {
      emoji: "🏛️",
      text: "Сайт детского музея: расписание экскурсий, адрес, телефон и покупка билетов.",
      answer: "green",
      why: "У сайта есть конкретные контакты и подробности. Это похоже на официальный сайт музея."
    },
    {
      emoji: "📚",
      text: "Онлайн-библиотека показывает автора книги, иллюстратора и возрастную рекомендацию.",
      answer: "green",
      why: "Создатели не скрывают автора и дают понятные сведения о книге. Это хороший признак."
    },
    {
      emoji: "📰",
      text: "Новость на сайте известного новостного агентства: указаны автор, дата и источники.",
      answer: "green",
      why: "Автор, дата и ссылки на источники помогают проверить новость. Это надёжные признаки."
    },
    {
      emoji: "🏫",
      text: "На официальном сайте школы опубликовано расписание уроков и список учителей.",
      answer: "green",
      why: "Школа указывает официальные сведения на своём сайте. Их можно использовать для проверки."
    },
    {
      emoji: "🐼",
      text: "Страница фонда защиты животных рассказывает о пандах, а внизу есть контакты и отчёты.",
      answer: "green",
      why: "Контакты и отчёты делают информацию прозрачнее. Так обычно поступают настоящие фонды."
    },
    {
      emoji: "🎧",
      text: "Детский подкаст: ведущие представились, а в описании выпуска указаны темы и гости.",
      answer: "green",
      why: "Понятно, кто говорит и о чём. Открытая информация о создателях вызывает доверие."
    },
    {
      emoji: "🧪",
      text: "Научный музей выложил инструкцию для опыта: пошаговые действия и правила безопасности.",
      answer: "green",
      why: "Инструкция подробная и напоминает о безопасности. Это ответственный и надёжный источник."
    },
    {
      emoji: "🗺️",
      text: "Приложение-карта показывает маршрут от дома до библиотеки и время в пути.",
      answer: "green",
      why: "Карта помогает сориентироваться на местности. Маршрут можно проверить в другом приложении."
    },
    {
      emoji: "🏫",
      text: "В разделе «Домашнее задание» на сайте школы указано задание на завтра.",
      answer: "green",
      why: "Это официальный школьный сайт с понятным разделом. Задание стоит сверить с записью в дневнике."
    },

    /* 🟡 Надо проверить — 7 вопросов */
    {
      emoji: "🍫",
      text: "В статье написано: «Шоколад полезнее яблок». Ссылок на исследование нет.",
      answer: "yellow",
      why: "Без ссылки на исследование и подробностей утверждение может быть ошибкой. Проверь в надёжном источнике."
    },
    {
      emoji: "💬",
      text: "В чате пишут, что завтра отменят уроки. Сообщение переслали уже 20 раз.",
      answer: "yellow",
      why: "Много пересылок — не доказательство. Уточни информацию на сайте школы или у учителя."
    },
    {
      emoji: "🐱",
      text: "Видео с говорящим котом подписано: «100% реально, без монтажа».",
      answer: "yellow",
      why: "Видео легко изменить с помощью компьютера. Надпись «реально» сама по себе ничего не доказывает."
    },
    {
      emoji: "🎁",
      text: "Незнакомый магазин обещает робота в подарок за покупку. Условия написаны мелким шрифтом.",
      answer: "yellow",
      why: "Сначала стоит прочитать все условия и поискать отзывы о магазине. Слишком щедрое обещание требует проверки."
    },
    {
      emoji: "📸",
      text: "В мессенджере пришло фото с подписью «Срочно! Смотрите!», но источника нет.",
      answer: "yellow",
      why: "Без автора и источника непонятно, откуда фото. Поищи эту же новость в проверенных источниках."
    },
    {
      emoji: "🎬",
      text: "В чате говорят, что в пятницу выйдет новый мультфильм. Официального анонса пока нет.",
      answer: "yellow",
      why: "Слух может оказаться правдой, а может нет. Загляни на сайт кинотеатра или студии."
    },
    {
      emoji: "🏷️",
      text: "Промокод на большую скидку прислал незнакомый аккаунт.",
      answer: "yellow",
      why: "Промокод стоит проверить на официальном сайте магазина. Не переходи по ссылке из незнакомого сообщения."
    },

    /* 🔴 Это обман — 14 вопросов */
    {
      emoji: "📦",
      text: "«Ты выиграл новый телефон! Оплати доставку 300 рублей по этой ссылке».",
      answer: "red",
      why: "Настоящие розыгрыши не требуют оплату за приз. Так мошенники забирают деньги."
    },
    {
      emoji: "🔐",
      text: "«Твой аккаунт заблокируют через 5 минут. Введи пароль, чтобы его спасти».",
      answer: "red",
      why: "Пароль нельзя вводить по чужой ссылке. Настоящий сервис не просит пароль в сообщении."
    },
    {
      emoji: "👵",
      text: "«Бабушка, я попал в беду! Срочно переведи деньги на этот счёт».",
      answer: "red",
      why: "Мошенники часто пугают и торопят. Позвони близкому человеку по знакомому номеру и проверь."
    },
    {
      emoji: "🎮",
      text: "«Скачай крутую игру бесплатно и отключи антивирус».",
      answer: "red",
      why: "Отключать защиту ради файла из интернета опасно. Так на устройство может попасть вирус."
    },
    {
      emoji: "🔢",
      text: "«Срочно пришли код из SMS, это мама», — пишет незнакомый номер.",
      answer: "red",
      why: "Код из SMS — это ключ к аккаунтам и деньгам. Его нельзя сообщать даже тому, кто называет себя родным."
    },
    {
      emoji: "🗳️",
      text: "«Проголосуй за мой рисунок и получи 1000 рублей».",
      answer: "red",
      why: "За простой голос не платят крупные суммы. Это уловка, чтобы заманить тебя на опасный сайт."
    },
    {
      emoji: "💳",
      text: "«Чтобы получить приз, введи номер карты родителей и код с обратной стороны».",
      answer: "red",
      why: "Данные банковской карты — секрет. Никакой приз не стоит того, чтобы их кому-то отправлять."
    },
    {
      emoji: "🎅",
      text: "«Я Дед Мороз! Пришли данные карты, и получишь подарок».",
      answer: "red",
      why: "Настоящий Дед Мороз не просит данные карты. Это обман, замаскированный под праздник."
    },
    {
      emoji: "💰",
      text: "«Ты победил в лотерее! Оплати налог, и мы перечислим выигрыш».",
      answer: "red",
      why: "Если просят сначала заплатить, чтобы получить деньги, это почти всегда мошенничество."
    },
    {
      emoji: "📲",
      text: "«На телефоне вирус! Установи приложение по ссылке и позвони по этому номеру».",
      answer: "red",
      why: "Незнакомое приложение может украсть данные. Не переходи по ссылке и покажи сообщение взрослому."
    },
    {
      emoji: "💊",
      text: "«Волшебное средство: выпей на ночь и станешь выше на 20 сантиметров».",
      answer: "red",
      why: "Чудесных таблеток для быстрого роста не существует. Это опасная реклама обмана."
    },
    {
      emoji: "🪪",
      text: "«Отправь фото паспорта родителей — получишь скидку на робота».",
      answer: "red",
      why: "Паспорт — очень важный документ. Его фото нельзя отправлять незнакомцам ни за какую скидку."
    },
    {
      emoji: "🎁",
      text: "«Друг» в мессенджере просит купить подарочные карты и прислать коды.",
      answer: "red",
      why: "Аккаунт друга могли взломать. Позвони другу и проверь просьбу голосом или встреться лично."
    },
    {
      emoji: "🎟️",
      text: "«Перейди по ссылке и введи код из SMS, чтобы получить подарок».",
      answer: "red",
      why: "Код из SMS нужен мошенникам для входа в аккаунт. Подарки за секретный код не раздают."
    }
  ];

  /* ============================================================
     Элементы
     ============================================================ */

  const elements = {
    screens: {
      start: document.getElementById("start-screen"),
      game: document.getElementById("game-screen"),
      result: document.getElementById("result-screen"),
      profile: document.getElementById("profile-screen")
    },
    startForm: document.getElementById("start-form"),
    nameInput: document.getElementById("player-name"),
    nameError: document.getElementById("name-error"),
    ageError: document.getElementById("age-error"),
    ageOptions: document.getElementById("age-options"),
    avatarGrid: document.getElementById("avatar-grid"),
    startProfileBtn: document.getElementById("start-profile-btn"),
    rulesBtn: document.getElementById("rules-btn"),
    rulesModal: document.getElementById("rules-modal"),
    shareModal: document.getElementById("share-modal"),
    themeButtons: Array.from(document.querySelectorAll("[data-theme-toggle]")),
    modals: Array.from(document.querySelectorAll(".modal")),

    gameAvatar: document.getElementById("game-avatar"),
    gameName: document.getElementById("game-name"),
    gameAge: document.getElementById("game-age"),
    progressText: document.getElementById("progress-text"),
    progressTrack: document.getElementById("progress-track"),
    progressBar: document.getElementById("progress-bar"),
    questionCard: document.getElementById("question-card"),
    questionNumber: document.getElementById("question-number"),
    questionEmoji: document.getElementById("question-emoji"),
    questionText: document.getElementById("question-text"),
    answers: document.getElementById("answers"),
    answerButtons: Array.from(document.querySelectorAll(".answer")),
    liveScore: document.getElementById("live-score"),
    feedback: document.getElementById("feedback"),
    feedbackIcon: document.getElementById("feedback-icon"),
    feedbackTitle: document.getElementById("feedback-title"),
    feedbackText: document.getElementById("feedback-text"),
    nextBtn: document.getElementById("next-btn"),
    nextBtnLabel: document.getElementById("next-btn-label"),

    resultAvatar: document.getElementById("result-avatar"),
    resultTitle: document.getElementById("result-title"),
    resultEval: document.getElementById("result-eval"),
    resultScore: document.getElementById("result-score"),
    resultTotal: document.getElementById("result-total"),
    resultPercent: document.getElementById("result-percent"),
    resultMeter: document.getElementById("result-meter"),
    playAgainBtn: document.getElementById("play-again-btn"),
    resultProfileBtn: document.getElementById("result-profile-btn"),
    shareBtn: document.getElementById("share-btn"),

    profileAvatar: document.getElementById("profile-avatar"),
    profileTitle: document.getElementById("profile-title"),
    profileAge: document.getElementById("profile-age"),
    statGames: document.getElementById("stat-games"),
    statBest: document.getElementById("stat-best"),
    statAverage: document.getElementById("stat-average"),
    historyList: document.getElementById("history-list"),
    historyEmpty: document.getElementById("history-empty"),
    profileBackBtn: document.getElementById("profile-back-btn"),
    profilePlayBtn: document.getElementById("profile-play-btn"),
    resetProfileBtn: document.getElementById("reset-profile-btn"),

    shareAvatar: document.getElementById("share-avatar"),
    shareName: document.getElementById("share-name"),
    shareScore: document.getElementById("share-score"),
    shareLink: document.getElementById("share-link"),
    copyLinkBtn: document.getElementById("copy-link-btn"),
    copyStatus: document.getElementById("copy-status"),

    sharedBanner: document.getElementById("shared-banner"),
    sharedName: document.getElementById("shared-name"),
    sharedScore: document.getElementById("shared-score"),
    sharedClose: document.getElementById("shared-close")
  };

  const state = {
    player: null,
    history: [],
    theme: "light",
    selectedAge: null,
    selectedAvatar: AVATARS[0],
    game: null,
    lastResult: null
  };

  let lastFocusedElement = null;
  let copyStatusTimer = 0;

  /* ============================================================
     Инициализация
     ============================================================ */

  loadStoredData();
  populateStartForm();
  applyTheme(state.theme, false);
  setupBindings();
  initSharedBanner();

  /* ============================================================
     Хранилище
     ============================================================ */

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Игра продолжает работать, даже если хранилище недоступно. */
    }
  }

  function storageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* Ничего страшного: просто не сможем удалить сохранение. */
    }
  }

  function readJSON(key, fallback) {
    const raw = storageGet(key);
    if (!raw) return fallback;

    try {
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function loadStoredData() {
    const storedTheme = storageGet(STORAGE_KEYS.theme);
    if (storedTheme === "dark" || storedTheme === "light") {
      state.theme = storedTheme;
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      state.theme = "dark";
    }

    const savedPlayer = readJSON(STORAGE_KEYS.player, null);
    if (isValidPlayer(savedPlayer)) {
      state.player = {
        name: savedPlayer.name.trim().slice(0, 20),
        age: Number(savedPlayer.age),
        avatar: savedPlayer.avatar
      };
      state.selectedAge = state.player.age;
      state.selectedAvatar = state.player.avatar;
    }

    const savedHistory = readJSON(STORAGE_KEYS.history, []);
    if (Array.isArray(savedHistory)) {
      state.history = savedHistory
        .filter(isValidHistoryItem)
        .map((item) => ({
          score: Number(item.score),
          total: Number(item.total),
          date: item.date
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  }

  function isValidPlayer(player) {
    return Boolean(
      player &&
      typeof player.name === "string" &&
      player.name.trim().length > 0 &&
      Number.isInteger(Number(player.age)) &&
      Number(player.age) >= 7 &&
      Number(player.age) <= 12 &&
      AVATARS.includes(player.avatar)
    );
  }

  function isValidHistoryItem(item) {
    if (!item || typeof item !== "object") return false;

    const score = Number(item.score);
    const total = Number(item.total);
    const date = new Date(item.date);

    return (
      Number.isInteger(score) &&
      Number.isInteger(total) &&
      total > 0 &&
      score >= 0 &&
      score <= total &&
      !Number.isNaN(date.getTime())
    );
  }

  function savePlayer() {
    if (!state.player) return;
    storageSet(STORAGE_KEYS.player, JSON.stringify(state.player));
  }

  function saveHistory() {
    storageSet(STORAGE_KEYS.history, JSON.stringify(state.history));
  }

  /* ============================================================
     Стартовый экран
     ============================================================ */

  function populateStartForm() {
    if (state.player) {
      elements.nameInput.value = state.player.name;
    }

    elements.startProfileBtn.hidden = !state.player;
    updateAgeSelection();
    updateAvatarSelection();
  }

  function updateAgeSelection() {
    const ageButtons = elements.ageOptions.querySelectorAll("[data-age]");
    ageButtons.forEach((button) => {
      const isSelected = Number(button.dataset.age) === state.selectedAge;
      button.setAttribute("aria-checked", String(isSelected));
    });
  }

  function updateAvatarSelection() {
    const avatarButtons = elements.avatarGrid.querySelectorAll("[data-avatar]");
    avatarButtons.forEach((button) => {
      const isSelected = button.dataset.avatar === state.selectedAvatar;
      button.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function selectAge(age) {
    if (!Number.isInteger(age) || age < 7 || age > 12) return;
    state.selectedAge = age;
    updateAgeSelection();
    clearFieldError(elements.ageError, elements.ageOptions);
  }

  function selectAvatar(avatar) {
    if (!AVATARS.includes(avatar)) return;
    state.selectedAvatar = avatar;
    updateAvatarSelection();
  }

  function handleStartSubmit(event) {
    event.preventDefault();

    const name = elements.nameInput.value.trim().replace(/\s+/g, " ");
    let isValid = true;

    if (!name) {
      showFieldError(elements.nameError, elements.nameInput);
      isValid = false;
    } else {
      clearFieldError(elements.nameError, elements.nameInput);
    }

    if (!state.selectedAge) {
      showFieldError(elements.ageError, elements.ageOptions);
      isValid = false;
    } else {
      clearFieldError(elements.ageError, elements.ageOptions);
    }

    if (!isValid) {
      if (!name) {
        elements.nameInput.focus();
      } else {
        elements.ageOptions.querySelector("[data-age]")?.focus();
      }
      return;
    }

    state.player = {
      name,
      age: state.selectedAge,
      avatar: state.selectedAvatar
    };

    elements.nameInput.value = name;
    elements.startProfileBtn.hidden = false;
    savePlayer();
    startGame();
  }

  function showFieldError(errorElement, fieldElement) {
    errorElement.hidden = false;
    fieldElement.classList.add("is-invalid");
    fieldElement.setAttribute("aria-invalid", "true");
    restartShake(fieldElement);
  }

  function clearFieldError(errorElement, fieldElement) {
    errorElement.hidden = true;
    fieldElement.classList.remove("is-invalid");
    fieldElement.removeAttribute("aria-invalid");
  }

  function restartShake(element) {
    element.classList.remove("is-shaking");
    void element.offsetWidth;
    element.classList.add("is-shaking");
    window.setTimeout(() => element.classList.remove("is-shaking"), 420);
  }

  /* ============================================================
     Игра
     ============================================================ */

  function shuffle(items) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
    }
    return result;
  }

  function startGame() {
    if (!state.player) return;

    state.lastResult = null;
    state.game = {
      questions: shuffle(QUESTIONS),
      index: 0,
      score: 0,
      answered: false
    };

    updateGameHeader();
    showScreen("game");
    renderQuestion();
  }

  function updateGameHeader() {
    if (!state.player) return;

    elements.gameAvatar.textContent = state.player.avatar;
    elements.gameName.textContent = state.player.name;
    elements.gameAge.textContent = formatAge(state.player.age);
  }

  function renderQuestion() {
    if (!state.game) return;

    const game = state.game;
    const total = game.questions.length;
    const question = game.questions[game.index];
    if (!question) return;

    game.answered = false;

    elements.questionCard.className = "question-card";
    void elements.questionCard.offsetWidth;
    elements.questionCard.classList.add("is-changing");

    elements.questionNumber.textContent = String(game.index + 1).padStart(2, "0");
    elements.questionEmoji.textContent = question.emoji;
    elements.questionEmoji.setAttribute("aria-label", `Иллюстрация: ${question.emoji}`);
    elements.questionText.textContent = question.text;
    elements.liveScore.textContent = String(game.score);

    elements.progressText.textContent = `${game.index + 1} / ${total}`;
    elements.progressTrack.setAttribute("aria-valuenow", String(game.index + 1));
    elements.progressTrack.setAttribute("aria-valuemax", String(total));
    elements.progressBar.style.width = `${((game.index + 1) / total) * 100}%`;

    elements.feedback.hidden = true;
    elements.feedbackIcon.textContent = "";
    elements.feedbackTitle.textContent = "";
    elements.feedbackText.textContent = "";
    elements.nextBtnLabel.textContent = game.index === total - 1 ? "К результату" : "Дальше";

    elements.answers.classList.remove("is-locked");
    elements.answerButtons.forEach((button) => {
      button.disabled = false;
      button.classList.remove("is-correct", "is-wrong");
      button.removeAttribute("aria-pressed");
    });
  }

  function handleAnswer(selectedAnswer) {
    if (!state.game || state.game.answered) return;

    const question = state.game.questions[state.game.index];
    if (!question || !ANSWER_META[selectedAnswer]) return;

    state.game.answered = true;
    const isCorrect = selectedAnswer === question.answer;

    if (isCorrect) {
      state.game.score += 1;
      elements.liveScore.textContent = String(state.game.score);
    }

    elements.answerButtons.forEach((button) => {
      button.disabled = true;
      button.setAttribute("aria-pressed", String(button.dataset.answer === selectedAnswer));
      button.classList.remove("is-correct", "is-wrong");

      if (button.dataset.answer === question.answer) {
        button.classList.add("is-correct");
      }

      if (!isCorrect && button.dataset.answer === selectedAnswer) {
        button.classList.add("is-wrong");
      }
    });

    elements.answers.classList.add("is-locked");
    elements.questionCard.classList.add(`state-${question.answer}`);

    const answerMeta = ANSWER_META[question.answer];
    elements.feedbackIcon.textContent = isCorrect ? "✅" : "🧠";
    elements.feedbackTitle.textContent = isCorrect
      ? `Верно! ${answerMeta.icon} ${answerMeta.label}`
      : `Правильный ответ: ${answerMeta.icon} ${answerMeta.label}`;
    elements.feedbackText.textContent = question.why;
    elements.feedback.hidden = false;

    const isLastQuestion = state.game.index === state.game.questions.length - 1;
    elements.nextBtnLabel.textContent = isLastQuestion ? "К результату" : "Дальше";
  }

  function goToNextQuestion() {
    if (!state.game) return;

    if (state.game.index < state.game.questions.length - 1) {
      state.game.index += 1;
      renderQuestion();
      scrollToTop();
    } else {
      finishGame();
    }
  }

  function finishGame() {
    if (!state.game || !state.player) return;

    const score = state.game.score;
    const total = state.game.questions.length;
    const record = {
      score,
      total,
      date: new Date().toISOString()
    };

    state.history.unshift(record);
    state.lastResult = { score, total };
    saveHistory();

    const percent = renderResult(score, total);
    showScreen("result");
    window.requestAnimationFrame(() => {
      elements.resultMeter.style.width = `${percent}%`;
    });
  }

  /* ============================================================
     Результат
     ============================================================ */

  function renderResult(score, total) {
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    const verdict = getVerdict(percent);

    elements.resultAvatar.textContent = state.player ? state.player.avatar : "🦊";
    elements.resultTitle.textContent = verdict.title;
    elements.resultEval.textContent = verdict.description;
    elements.resultScore.textContent = String(score);
    elements.resultTotal.textContent = String(total);
    elements.resultPercent.textContent = `${percent}% правильных ответов`;
    elements.resultMeter.style.width = "0%";

    elements.resultTitle.classList.remove("is-pop");
    void elements.resultTitle.offsetWidth;
    elements.resultTitle.classList.add("is-pop");

    return percent;
  }

  function getVerdict(percent) {
    if (percent >= 90) {
      return {
        title: "Ты — мастер медиадетектива! 🏆",
        description: "Почти все сигналы верные. Теперь ты легко замечаешь ловушки в интернете."
      };
    }

    if (percent >= 70) {
      return {
        title: "Отличный результат! 🎉",
        description: "Ты уверенно различаешь надёжную информацию и сомнительные сообщения."
      };
    }

    if (percent >= 50) {
      return {
        title: "Хороший старт! 🚀",
        description: "Многие сигналы верные. Загляни в правила и попробуй ещё раз — результат вырастет."
      };
    }

    return {
      title: "Есть чему поучиться 🌱",
      description: "Непросто, но всё получится! Прочитай правила и попробуй снова — ты станешь внимательнее."
    };
  }

  /* ============================================================
     Профиль
     ============================================================ */

  function renderProfile() {
    const player = state.player;

    elements.profileAvatar.textContent = player ? player.avatar : "👤";
    elements.profileTitle.textContent = player ? player.name : "Гость";
    elements.profileAge.textContent = player ? formatAge(player.age) : "Возраст не указан";
    elements.statGames.textContent = String(state.history.length);

    if (state.history.length === 0) {
      elements.statBest.textContent = "—";
      elements.statAverage.textContent = "—";
    } else {
      const scores = state.history.map((item) => item.score);
      const totals = state.history.map((item) => item.total);
      const bestScore = Math.max(...scores);
      const bestTotal = totals[scores.indexOf(bestScore)] || 30;
      const averageScore = Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length);
      const averageTotal = Math.round(totals.reduce((sum, value) => sum + value, 0) / totals.length) || 30;

      elements.statBest.textContent = `${bestScore} / ${bestTotal}`;
      elements.statAverage.textContent = `${averageScore} / ${averageTotal}`;
    }

    renderHistory();
  }

  function renderHistory() {
    elements.historyList.replaceChildren();

    const recentGames = state.history.slice(0, 5);
    elements.historyEmpty.hidden = recentGames.length > 0;

    recentGames.forEach((item, index) => {
      const listItem = document.createElement("li");
      listItem.className = "history-item";

      const icon = document.createElement("span");
      icon.className = "history-item__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = ["🚦", "🧠", "🔍", "⭐", "🎯"][index % 5];

      const info = document.createElement("span");
      info.className = "history-item__info";

      const date = document.createElement("span");
      date.className = "history-item__date";
      date.textContent = formatDate(item.date);

      const label = document.createElement("span");
      label.className = "history-item__label";
      label.textContent = "Результат игры";

      info.append(date, label);

      const score = document.createElement("span");
      score.className = "history-item__score";
      score.textContent = `${item.score} / ${item.total}`;

      listItem.append(icon, info, score);
      elements.historyList.append(listItem);
    });
  }

  function resetProfile() {
    const shouldReset = window.confirm(
      "Сбросить профиль и всю историю игр? Это действие нельзя отменить."
    );

    if (!shouldReset) return;

    storageRemove(STORAGE_KEYS.player);
    storageRemove(STORAGE_KEYS.history);

    state.player = null;
    state.history = [];
    state.game = null;
    state.lastResult = null;
    state.selectedAge = null;
    state.selectedAvatar = AVATARS[0];

    elements.nameInput.value = "";
    elements.startProfileBtn.hidden = true;
    clearFieldError(elements.nameError, elements.nameInput);
    clearFieldError(elements.ageError, elements.ageOptions);
    updateAgeSelection();
    updateAvatarSelection();
    renderProfile();
    showScreen("start");
  }

  /* ============================================================
     Поделиться
     ============================================================ */

  function openShareModal() {
    const result = state.lastResult;
    if (!result) return;

    const player = state.player;

    elements.shareAvatar.textContent = player ? player.avatar : "🦊";
    elements.shareName.textContent = player ? player.name : "Игрок";
    elements.shareScore.textContent = `${result.score} из ${result.total}`;
    elements.shareLink.value = buildShareLink(result.score, result.total, player ? player.name : "Игрок");
    elements.copyStatus.textContent = "";
    elements.copyStatus.classList.remove("is-error");

    openModal(elements.shareModal);
  }

  function buildShareLink(score, total, name) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("s", String(score));
    url.searchParams.set("t", String(total));
    url.searchParams.set("n", name);
    return url.href;
  }

  async function copyShareLink() {
    const link = elements.shareLink.value;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        fallbackCopy();
      }
      showCopyStatus("Ссылка скопирована! Отправь её другу 🎉", false);
    } catch (error) {
      try {
        fallbackCopy();
        showCopyStatus("Ссылка скопирована! Отправь её другу 🎉", false);
      } catch (fallbackError) {
        showCopyStatus("Не получилось скопировать. Выдели ссылку и скопируй вручную.", true);
      }
    }
  }

  function fallbackCopy() {
    elements.shareLink.focus();
    elements.shareLink.select();
    elements.shareLink.setSelectionRange(0, elements.shareLink.value.length);

    if (!document.execCommand("copy")) {
      throw new Error("Copy command failed");
    }
  }

  function showCopyStatus(message, isError) {
    window.clearTimeout(copyStatusTimer);
    elements.copyStatus.textContent = message;
    elements.copyStatus.classList.toggle("is-error", isError);

    copyStatusTimer = window.setTimeout(() => {
      elements.copyStatus.textContent = "";
      elements.copyStatus.classList.remove("is-error");
    }, 4000);
  }

  function initSharedBanner() {
    const params = new URLSearchParams(window.location.search);
    const score = Number.parseInt(params.get("s") || "", 10);
    const total = Number.parseInt(params.get("t") || "", 10);
    const rawName = (params.get("n") || "").trim().slice(0, 20);

    const isValid =
      Number.isInteger(score) &&
      Number.isInteger(total) &&
      total > 0 &&
      total <= 1000 &&
      score >= 0 &&
      score <= total;

    if (!isValid) return;

    elements.sharedName.textContent = rawName || "Друг";
    elements.sharedScore.textContent = `${score} из ${total}`;
    elements.sharedBanner.hidden = false;
  }

  function closeSharedBanner() {
    elements.sharedBanner.hidden = true;

    try {
      const url = new URL(window.location.href);
      url.search = "";
      window.history.replaceState(null, "", url.href);
    } catch (error) {
      /* В некоторых браузерах file:// не разрешает менять URL. */
    }
  }

  /* ============================================================
     Навигация, тема и модальные окна
     ============================================================ */

  function showScreen(screenName) {
    Object.entries(elements.screens).forEach(([name, screen]) => {
      screen.hidden = name !== screenName;
    });
    scrollToTop();
  }

  function scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth"
    });
  }

  function applyTheme(theme, persist) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = state.theme;

    const nextIsDark = state.theme !== "dark";
    const icon = nextIsDark ? "🌙" : "☀️";
    const label = nextIsDark ? "Тёмная тема" : "Светлая тема";
    const ariaLabel = nextIsDark ? "Включить тёмную тему" : "Включить светлую тему";

    elements.themeButtons.forEach((button) => {
      const iconElement = button.querySelector("[data-theme-icon]");
      const labelElement = button.querySelector("[data-theme-label]");
      if (iconElement) iconElement.textContent = icon;
      if (labelElement) labelElement.textContent = label;
      button.setAttribute("aria-label", ariaLabel);
    });

    if (persist) {
      storageSet(STORAGE_KEYS.theme, state.theme);
    }
  }

  function toggleTheme() {
    applyTheme(state.theme === "dark" ? "light" : "dark", true);
  }

  function openModal(modal) {
    if (!modal || !modal.hidden) return;

    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    const focusTarget = modal.querySelector("[data-close-modal]") || modal.querySelector("button");
    window.requestAnimationFrame(() => {
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;

    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");

    const openModals = elements.modals.filter((item) => !item.hidden);
    if (openModals.length === 0) {
      document.body.classList.remove("modal-open");
    }

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus({ preventScroll: true });
    }
    lastFocusedElement = null;
  }

  function handleModalKeydown(event) {
    const openModalElement = elements.modals.find((modal) => !modal.hidden);
    if (!openModalElement) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal(openModalElement);
      return;
    }

    if (event.key !== "Tab") return;

    const focusableElements = Array.from(
      openModalElement.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null);

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  /* ============================================================
     Обработчики
     ============================================================ */

  function setupBindings() {
    elements.startForm.addEventListener("submit", handleStartSubmit);

    elements.nameInput.addEventListener("input", () => {
      if (elements.nameInput.value.trim()) {
        clearFieldError(elements.nameError, elements.nameInput);
      }
    });

    elements.ageOptions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-age]");
      if (button) selectAge(Number(button.dataset.age));
    });

    elements.avatarGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-avatar]");
      if (button) selectAvatar(button.dataset.avatar);
    });

    elements.startProfileBtn.addEventListener("click", () => {
      renderProfile();
      showScreen("profile");
    });

    elements.rulesBtn.addEventListener("click", () => {
      openModal(elements.rulesModal);
    });

    elements.answers.addEventListener("click", (event) => {
      const button = event.target.closest("[data-answer]");
      if (button) handleAnswer(button.dataset.answer);
    });

    elements.nextBtn.addEventListener("click", goToNextQuestion);

    elements.playAgainBtn.addEventListener("click", startGame);

    elements.resultProfileBtn.addEventListener("click", () => {
      renderProfile();
      showScreen("profile");
    });

    elements.shareBtn.addEventListener("click", openShareModal);
    elements.copyLinkBtn.addEventListener("click", copyShareLink);

    elements.shareLink.addEventListener("click", () => {
      elements.shareLink.select();
    });

    elements.profileBackBtn.addEventListener("click", () => {
      showScreen("start");
    });

    elements.profilePlayBtn.addEventListener("click", () => {
      if (state.player) {
        startGame();
      } else {
        showScreen("start");
      }
    });

    elements.resetProfileBtn.addEventListener("click", resetProfile);
    elements.sharedClose.addEventListener("click", closeSharedBanner);

    elements.themeButtons.forEach((button) => {
      button.addEventListener("click", toggleTheme);
    });

    elements.modals.forEach((modal) => {
      modal.addEventListener("click", (event) => {
        if (event.target === modal || event.target.closest("[data-close-modal]")) {
          closeModal(modal);
        }
      });
    });

    document.addEventListener("keydown", handleModalKeydown);
  }

  /* ============================================================
     Форматирование
     ============================================================ */

  function formatAge(age) {
    return `${age} лет`;
  }

  function formatDate(isoDate) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return "Дата неизвестна";

    try {
      return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(date);
    } catch (error) {
      return date.toLocaleDateString("ru-RU");
    }
  }
})();
