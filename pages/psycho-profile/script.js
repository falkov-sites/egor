(() => {
  "use strict";

  /* ============================================================
     ДАННЫЕ ИГРЫ
     ============================================================ */

  const EMOTIONS = {
    fear: { label: "Страх", emoji: "😨" },
    greed: { label: "Жадность", emoji: "🤑" },
    envy: { label: "Зависть", emoji: "😒" },
    guilt: { label: "Чувство вины", emoji: "😔" },
    anger: { label: "Гнев", emoji: "😡" },
    pity: { label: "Жалость", emoji: "🥺" }
  };

  const POSTS = [
    {
      author: "Марина Орлова",
      avatar: "🚨",
      avatarColor: "linear-gradient(145deg, #f87171, #991b1b)",
      meta: "сегодня в 14:32 · рекомендуемое",
      text: "ВНИМАНИЕ! В нашем районе орудует банда, которая вскрывает квартиры днём. Узнай, как защитить свой дом, пока не стало поздно!",
      emotion: "fear",
      triggers: ["ВНИМАНИЕ", "вскрывает", "пока не стало поздно"],
      explanation:
        "Пост создаёт ощущение непосредственной угрозы. Слово «ВНИМАНИЕ» захватывает внимание, «вскрывает квартиры» рисует конкретную пугающую картину, а «пока не стало поздно» искусственно сжимает время. Автор не приводит фактов или источника, зато сразу предлагает решение. Страх отключает проверку информации: хочется действовать немедленно."
    },
    {
      author: "Артём Белов",
      avatar: "💸",
      avatarColor: "linear-gradient(145deg, #fbbf24, #b45309)",
      meta: "сегодня в 11:05 · реклама",
      text: "🔥 Только сегодня! Курс «Как заработать 100к за месяц» со скидкой 90%. Осталось всего 3 места! Не упусти свой шанс!",
      emotion: "greed",
      triggers: ["только сегодня", "скидка 90%", "3 места"],
      explanation:
        "Здесь работают дефицит и страх упустить выгоду. «Только сегодня» и «3 места» создают искусственную срочность, «скидка 90%» делает предложение почти бесплатным, а обещание 100к за месяц выглядит нереалистично высоким. Внимание переключается с вопроса «чему и как учат?» на мысль «надо успеть»."
    },
    {
      author: "Соня Лебедева",
      avatar: "💅",
      avatarColor: "linear-gradient(145deg, #f472b6, #9d174d)",
      meta: "вчера в 20:18 · рекомендуемое",
      text: "Почему у неё уже есть новый iPhone, а ты всё ещё ходишь с этим старьём? Смотри, как она живёт, и плачь.",
      emotion: "envy",
      triggers: ["старьё", "смотри и плачь"],
      explanation:
        "Пост сравнивает читателя с «успешной» героиней и заранее ставит его в позицию проигравшего. «Старьё» обесценивает то, что у него есть, а «смотри и плачь» усиливает стыд и зависть. Цель — не рассказать о жизни, а заставить почувствовать себя хуже и захотеть догнать."
    },
    {
      author: "Кирилл Смирнов",
      avatar: "🎉",
      avatarColor: "linear-gradient(145deg, #a78bfa, #6d28d9)",
      meta: "сегодня в 09:47 · личное",
      text: "Ты правда собираешься пропустить вечеринку лучшего друга? Он так на тебя рассчитывал. Не будь предателем.",
      emotion: "guilt",
      triggers: ["правда собираешься", "предателем"],
      explanation:
        "Манипуляция строится на долге и страхе отвержения. Вопрос «ты правда собираешься…» ставит под сомнение право на личный выбор, «он так рассчитывал» вызывает вину, а «не будь предателем» превращает обычный отказ в моральное преступление. Границы другого человека здесь игнорируются."
    },
    {
      author: "Даша Соколова",
      avatar: "📰",
      avatarColor: "linear-gradient(145deg, #fb923c, #9a3412)",
      meta: "сегодня в 16:20 · новости",
      text: "Эти негодяи снова подняли цены на бензин! Хватит это терпеть! Читай нашу статью, почему их нужно наказать!",
      emotion: "anger",
      triggers: ["негодяи", "терпеть", "наказать"],
      explanation:
        "Автор называет оппонентов «негодяями» и предлагает готовую эмоцию — гнев. «Снова» создаёт ощущение постоянной несправедливости, «хватит терпеть» подталкивает к действию, а «наказать» обещает выход агрессии. При этом нет ни цифр, ни объяснения, кто именно и почему виноват."
    },
    {
      author: "Лиза Кузнецова",
      avatar: "🐾",
      avatarColor: "linear-gradient(145deg, #2dd4bf, #0f766e)",
      meta: "сегодня в 12:08 · помощь животным",
      text: "Маленький котёнок ищет дом уже 3 месяца. Каждый день он плачет у окна. Ты можешь спасти ему жизнь, просто сделав репост.",
      emotion: "pity",
      triggers: ["3 месяца", "плачет", "спасти жизнь"],
      explanation:
        "Жалость вызывают уменьшительное «котёнок», беспомощность и драматичные детали: «3 месяца», «плачет у окна». Фраза «спасти ему жизнь» сильно преувеличивает эффект репоста, а «просто сделав» снимает ответственность и подталкивает к действию без проверки. Эмоция сострадания здесь используется как рычаг."
    },
    {
      author: "Никита Волков",
      avatar: "🚀",
      avatarColor: "linear-gradient(145deg, #4ade80, #166534)",
      meta: "сегодня в 08:12 · реклама",
      text: "Заработай на криптовалюте, пока другие спят! Вложи 1000 рублей и получи 10000. Это твой билет в новую жизнь!",
      emotion: "greed",
      triggers: ["пока другие спят", "твой билет"],
      explanation:
        "Обещание десятикратной прибыли за короткий срок — классический признак финансовой манипуляции. «Пока другие спят» льстит читателю и создаёт ощущение исключительной возможности, «твой билет в новую жизнь» обещает мгновенное преображение. Вопрос о рисках и механизме заработка остаётся за кадром."
    },
    {
      author: "Полина Зайцева",
      avatar: "🛡️",
      avatarColor: "linear-gradient(145deg, #60a5fa, #1e40af)",
      meta: "сегодня в 18:41 · срочно",
      text: "Срочно! Новая утечка данных: твой пароль уже в открытом доступе. Скачай наш антивирус, иначе аккаунт взломают через 5 минут!",
      emotion: "fear",
      triggers: ["срочно", "утечка", "через 5 минут"],
      explanation:
        "Пост бьёт по страху потери контроля. «Срочно» и «через 5 минут» не оставляют времени на проверку, «твой пароль уже в открытом доступе» звучит как персональная угроза, хотя доказательств нет. Единственное «спасение» — скачать программу от неизвестного автора, что само по себе может быть опасно."
    },
    {
      author: "Рома Крылов",
      avatar: "🌍",
      avatarColor: "linear-gradient(145deg, #34d399, #065f46)",
      meta: "вчера в 19:55 · благотворительность",
      text: "Сколько можно думать только о себе? В мире столько голодающих, а ты тратишь деньги на новые кроссовки. Сделай пожертвование сейчас!",
      emotion: "guilt",
      triggers: ["только о себе", "голодающих", "сделай сейчас"],
      explanation:
        "Чувство вины создаётся через противопоставление «голодающие — ты и кроссовки». «Сколько можно» и «только о себе» обесценивают обычные желания, а «сделай сейчас» требует немедленного поступка. Настоящая помощь начинается с проверки фонда и осознанного решения, а не с давления и стыда."
    },
    {
      author: "Алиса Морозова",
      avatar: "🏆",
      avatarColor: "linear-gradient(145deg, #facc15, #a16207)",
      meta: "вчера в 22:30 · рекомендуемое",
      text: "Твой одноклассник заработал миллион за лето на крипте. А ты что сделал? Всё лето играл в компьютер? Смотри, как добиваются успеха.",
      emotion: "envy",
      triggers: ["одноклассник", "а ты что сделал", "добиваются успеха"],
      explanation:
        "Пост сравнивает читателя со сверстником и превращает чужой (возможно, вымышленный) успех в мерило собственной ценности. «А ты что сделал?» и «играл в компьютер?» вызывают стыд, а «смотри, как добиваются успеха» подталкивает к зависти. Автор продаёт не стратегию, а ощущение отставания."
    },
    {
      author: "Светлана Гордеева",
      avatar: "🚪",
      avatarColor: "linear-gradient(145deg, #fb7185, #7f1d1d)",
      meta: "сегодня в 07:48 · рекомендуемое",
      text: "В подъездах орудуют «газовщики»: под предлогом проверки плиты они проникают в квартиры. Откроешь дверь — и уже не сможешь её закрыть. Проверь, не звонят ли они к тебе прямо сейчас!",
      emotion: "fear",
      triggers: ["орудуют", "проникают в квартиры", "прямо сейчас"],
      explanation:
        "Тревога строится на бытовой ситуации, которую легко представить: звонок в дверь. Кавычки вокруг «газовщиков» намекают на угрозу, «откроешь дверь — и уже не сможешь её закрыть» рисует пугающий сценарий без деталей, а «прямо сейчас» переносит опасность в твою квартиру. Ни одного подтверждённого случая, зато есть готовый страх и призыв действовать немедленно."
    },
    {
      author: "Максим Гончаров",
      avatar: "🪙",
      avatarColor: "linear-gradient(145deg, #fcd34d, #92400e)",
      meta: "сегодня в 13:26 · реклама",
      text: "Вложи 500 рублей в новый токен — и уже к утру сможешь купить тот самый телефон. Таких возможностей больше не будет: умные люди не думают дважды.",
      emotion: "greed",
      triggers: ["уже к утру", "больше не будет", "умные люди"],
      explanation:
        "Обещание приумножить деньги за одну ночь — типичный признак финансовой манипуляции. Маленькая сумма входа («500 рублей») снижает страх потери, «уже к утру» создаёт иллюзию лёгкой и быстрой прибыли, а «умные люди не думают дважды» льстит и одновременно стыдит сомневающихся. О рисках, авторе проекта и механизме дохода не сказано ничего."
    },
    {
      author: "Кристина Ветрова",
      avatar: "🌅",
      avatarColor: "linear-gradient(145deg, #fda4af, #9f1239)",
      meta: "вчера в 21:04 · рекомендуемое",
      text: "Пока ты листаешь ленту в пижаме, она уже сняла квартиру с видом на море. Посмотри на её сторис и честно ответь: сколько можно откладывать свою жизнь?",
      emotion: "envy",
      triggers: ["пока ты листаешь", "с видом на море", "сколько можно откладывать"],
      explanation:
        "Пост выстраивает контраст между «пижамой» и «квартирой с видом на море», хотя сравнивает несопоставимые вещи. «Пока ты…» превращает обычный отдых в отставание, «честно ответь» давит на самооценку, а «сколько можно откладывать свою жизнь» обесценивает любой другой путь. Цель — не показать чужую жизнь, а вызвать зависть и ощущение, что ты уже опоздал."
    },
    {
      author: "Антон Грибов",
      avatar: "📵",
      avatarColor: "linear-gradient(145deg, #818cf8, #3730a3)",
      meta: "вчера в 23:12 · личное",
      text: "Я два месяца ждал твоего звонка, а мама плакала на праздник. Мог бы хотя бы написать. Но тебе, видимо, всё равно.",
      emotion: "guilt",
      triggers: ["два месяца ждал", "мог бы хотя бы", "всё равно"],
      explanation:
        "Здесь работают долг и обесценивание: «два месяца ждал» и «мама плакала» делают виноватым за обычную занятость, «мог бы хотя бы написать» превращает любое поведение в недостаточное. Финал «тебе, видимо, всё равно» заранее закрывает возможность объясниться. Чувство вины должно подтолкнуть к оправданию и уступке, а не к разговору о реальных потребностях."
    },
    {
      author: "Голос района",
      avatar: "🚘",
      avatarColor: "linear-gradient(145deg, #f97316, #7c2d12)",
      meta: "сегодня в 17:39 · новости",
      text: "Эти наглецы паркуются на газоне и плевать хотели на всех! Хватит молчать! Делитесь постом, пока их не наказали по-настоящему!",
      emotion: "anger",
      triggers: ["наглецы", "плевать хотели", "наказали"],
      explanation:
        "Пост не сообщает, где и кто это сделал, зато сразу даёт ярлык: «наглецы». «Плевать хотели на всех» приписывает оппонентам злой умысел, «хватит молчать» стыдит за бездействие, а «наказали по-настоящему» намекает на расправу. Гнев здесь не побочный эффект, а главный продукт: он подталкивает делиться постом, не проверяя ни одного факта."
    },
    {
      author: "Приют «Добрый дом»",
      avatar: "🐕",
      avatarColor: "linear-gradient(145deg, #22d3ee, #155e75)",
      meta: "сегодня в 10:15 · помощь животным",
      text: "Этот пёс Тимка живёт в клетке уже два года. Он перестал вилять хвостом — просто сидит и ждёт. Один клик, и Тимка не проведёт остаток жизни за решёткой.",
      emotion: "pity",
      triggers: ["два года", "перестал вилять", "один клик"],
      explanation:
        "Жалость вызывают имя «Тимка», безнадёжность («два года», «перестал вилять хвостом») и образ «остатка жизни за решёткой». «Один клик» обещает серьёзное спасение за минимальное действие и снимает вопрос, куда пойдут деньги и что произойдёт дальше. Сострадание — сильная и нужная эмоция, но решение о помощи стоит принимать, проверив, кому и как вы помогаете."
    }
  ];

  /* ============================================================
     ЭЛЕМЕНТЫ И СОСТОЯНИЕ
     ============================================================ */

  const els = {
    startScreen: document.getElementById("startScreen"),
    gameScreen: document.getElementById("gameScreen"),
    resultScreen: document.getElementById("resultScreen"),

    startBtn: document.getElementById("startBtn"),
    rulesBtn: document.getElementById("rulesBtn"),
    gameRulesBtn: document.getElementById("gameRulesBtn"),
    brandBtn: document.getElementById("brandBtn"),

    profileChip: document.getElementById("profileChip"),
    profileChipAvatar: document.getElementById("profileChipAvatar"),
    profileChipName: document.getElementById("profileChipName"),

    playerCardAvatar: document.getElementById("playerCardAvatar"),
    playerCardName: document.getElementById("playerCardName"),
    playerCardRecord: document.getElementById("playerCardRecord"),
    editProfileBtn: document.getElementById("editProfileBtn"),

    startPostsCount: document.getElementById("startPostsCount"),
    heroPostsCount: document.getElementById("heroPostsCount"),
    startMinutes: document.getElementById("startMinutes"),

    postCounter: document.getElementById("postCounter"),
    scoreCounter: document.getElementById("scoreCounter"),
    progressTrack: document.getElementById("progressTrack"),
    progressBar: document.getElementById("progressBar"),

    postAvatar: document.getElementById("postAvatar"),
    postAuthor: document.getElementById("postAuthor"),
    postMeta: document.getElementById("postMeta"),
    postText: document.getElementById("postText"),

    emotionGrid: document.getElementById("emotionGrid"),
    emotionButtons: Array.from(document.querySelectorAll(".emotion-btn")),
    answerStatus: document.getElementById("answerStatus"),

    review: document.getElementById("review"),
    answerChip: document.getElementById("answerChip"),
    explanation: document.getElementById("explanation"),
    nextBtn: document.getElementById("nextBtn"),
    nextBtnText: document.getElementById("nextBtnText"),

    resultRingScore: document.getElementById("resultRingScore"),
    resultRingTotal: document.getElementById("resultRingTotal"),
    resultScoreText: document.getElementById("resultScoreText"),
    resultTotalText: document.getElementById("resultTotalText"),
    postsDoneText: document.getElementById("postsDoneText"),
    resultPlayerAvatar: document.getElementById("resultPlayerAvatar"),
    resultPlayerName: document.getElementById("resultPlayerName"),
    resultPlayerRecord: document.getElementById("resultPlayerRecord"),
    resultGrade: document.getElementById("resultGrade"),
    accuracyText: document.getElementById("accuracyText"),
    scoreRing: document.getElementById("scoreRing"),
    replayBtn: document.getElementById("replayBtn"),
    menuBtn: document.getElementById("menuBtn"),

    rulesModal: document.getElementById("rulesModal"),
    rulesDialog: document.getElementById("rulesDialog"),
    closeRulesBtn: document.getElementById("closeRulesBtn"),
    acceptRulesBtn: document.getElementById("acceptRulesBtn"),

    profileModal: document.getElementById("profileModal"),
    profileDialog: document.getElementById("profileDialog"),
    closeProfileBtn: document.getElementById("closeProfileBtn"),
    profileNameInput: document.getElementById("profileNameInput"),
    emojiGrid: document.getElementById("emojiGrid"),
    profileNote: document.getElementById("profileNote"),
    saveProfileBtn: document.getElementById("saveProfileBtn"),
    resetProfileBtn: document.getElementById("resetProfileBtn"),
    toast: document.getElementById("toast")
  };

  const state = {
    deck: [],
    index: 0,
    score: 0,
    answered: false,
    locked: false,
    firstTry: true,
    lockTimer: null,
    lastFocused: null,
    profile: null,
    draftEmoji: null,
    toastTimer: null
  };

  const BASE_TITLE = "Психологический профиль — игра о медиаграмотности";
  const TOTAL_POSTS = POSTS.length;
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============================================================
     ПРОФИЛЬ ИГРОКА
     ============================================================ */

  const PROFILE_KEY = "media-profile-v1";
  const MAX_NAME_LENGTH = 18;

  // Только неживотные эмодзи: профиль не должен выглядеть как питомец.
  const PROFILE_EMOJIS = [
    "🕵️", "😎", "🤓", "🧠", "🚀", "🎯", "🔥", "⚡", "🌟", "💡",
    "🎓", "🎧", "🎮", "🌈", "🎨", "📚", "☕", "🔍", "⭐", "🛸"
  ];
  const DEFAULT_EMOJI = PROFILE_EMOJIS[0];
  const STORAGE_ERROR_TEXT =
    "Не удалось сохранить профиль: браузер блокирует локальное хранилище.";

  /* ============================================================
     ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
     ============================================================ */

  function shuffle(items) {
    const copy = items.slice();

    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
  }

  function currentPost() {
    return state.deck[state.index];
  }

  function clearLockTimer() {
    if (state.lockTimer !== null) {
      window.clearTimeout(state.lockTimer);
      state.lockTimer = null;
    }
  }

  function showScreen(name) {
    const screens = {
      start: els.startScreen,
      game: els.gameScreen,
      result: els.resultScreen
    };

    Object.entries(screens).forEach(([key, screen]) => {
      const isActive = key === name;
      screen.hidden = !isActive;
      screen.classList.toggle("is-active", isActive);
    });

    window.scrollTo({
      top: 0,
      behavior: REDUCED_MOTION ? "auto" : "smooth"
    });

    const activeScreen = screens[name];
    if (activeScreen) {
      window.requestAnimationFrame(() => {
        activeScreen.focus({ preventScroll: true });
      });
    }
  }

  function updateScoreLabel() {
    els.scoreCounter.textContent = `Точно: ${state.score} / ${TOTAL_POSTS}`;
  }

  function updateProgress() {
    const postNumber = state.index + 1;
    const percent = (postNumber / TOTAL_POSTS) * 100;

    els.postCounter.textContent = `Пост ${postNumber} из ${TOTAL_POSTS}`;
    els.progressBar.style.width = `${percent}%`;
    els.progressTrack.setAttribute("aria-valuenow", String(postNumber));
    updateScoreLabel();
  }

  function resetEmotionButtons() {
    els.emotionButtons.forEach((button) => {
      button.classList.remove("is-correct", "is-wrong");
      button.disabled = false;
      button.setAttribute("aria-pressed", "false");
    });
  }

  function setStatus(message, type = "") {
    els.answerStatus.textContent = message;
    els.answerStatus.classList.toggle("is-error", type === "error");
    els.answerStatus.classList.toggle("is-success", type === "success");
  }

  /* ============================================================
     ПРОФИЛЬ: ХРАНЕНИЕ И ОТОБРАЖЕНИЕ
     ============================================================ */

  function loadProfile() {
    let raw = null;

    try {
      raw = window.localStorage.getItem(PROFILE_KEY);
    } catch (error) {
      return null;
    }

    if (!raw) {
      return null;
    }

    try {
      const data = JSON.parse(raw);

      if (!data || typeof data !== "object") {
        return null;
      }

      const name =
        typeof data.name === "string"
          ? data.name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH)
          : "";

      if (!name) {
        return null;
      }

      const emoji = PROFILE_EMOJIS.includes(data.emoji) ? data.emoji : DEFAULT_EMOJI;
      const games = Number.isFinite(data.games) ? Math.max(0, Math.round(data.games)) : 0;

      let best = null;

      if (data.best && Number.isFinite(data.best.score) && Number.isFinite(data.best.total)) {
        const total = Math.max(1, Math.round(data.best.total));
        const score = Math.min(total, Math.max(0, Math.round(data.best.score)));
        best = { score, total };
      }

      return { name, emoji, best, games };
    } catch (error) {
      return null;
    }
  }

  function persistProfile(profile) {
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      return true;
    } catch (error) {
      return false;
    }
  }

  function clearStoredProfile() {
    try {
      window.localStorage.removeItem(PROFILE_KEY);
    } catch (error) {
      // Хранилище недоступно — профиль просто останется пустым.
    }
  }

  function profileRecordText(profile) {
    if (!profile) {
      return "Создай профиль, чтобы сохранить рекорд";
    }

    if (!profile.best) {
      return "Рекорд ещё не записан";
    }

    const gamesWord = profile.games === 1 ? "игра" : "игр";
    return `Рекорд: ${profile.best.score} / ${profile.best.total} · ${profile.games} ${gamesWord}`;
  }

  function applyProfile() {
    const profile = state.profile;
    const emoji = profile ? profile.emoji : DEFAULT_EMOJI;

    els.profileChipAvatar.textContent = emoji;
    els.profileChipName.textContent = profile ? profile.name : "Профиль";
    els.profileChip.classList.toggle("is-empty", !profile);
    els.profileChip.setAttribute(
      "aria-label",
      profile ? `Профиль игрока: ${profile.name}. Открыть настройки` : "Создать профиль игрока"
    );

    els.playerCardAvatar.textContent = emoji;
    els.playerCardName.textContent = profile ? profile.name : "Профиль не создан";
    els.playerCardRecord.textContent = profileRecordText(profile);
    els.editProfileBtn.textContent = profile ? "Изменить" : "Создать";

    els.resultPlayerAvatar.textContent = emoji;
    els.resultPlayerName.textContent = profile ? profile.name : "Гость";
  }

  function renderEmojiGrid() {
    const fragment = document.createDocumentFragment();

    PROFILE_EMOJIS.forEach((emoji) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "emoji-option";
      button.dataset.emoji = emoji;
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", "false");
      button.setAttribute("aria-label", `Аватар ${emoji}`);
      button.textContent = emoji;
      fragment.appendChild(button);
    });

    els.emojiGrid.replaceChildren(fragment);
  }

  function selectEmoji(emoji) {
    state.draftEmoji = PROFILE_EMOJIS.includes(emoji) ? emoji : DEFAULT_EMOJI;

    els.emojiGrid.querySelectorAll(".emoji-option").forEach((button) => {
      const isSelected = button.dataset.emoji === state.draftEmoji;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  function setProfileNote(message, type = "") {
    els.profileNote.textContent = message;
    els.profileNote.classList.toggle("is-error", type === "error");
    els.profileNote.classList.toggle("is-success", type === "success");
  }

  function showToast(message) {
    if (!els.toast) {
      return;
    }

    els.toast.textContent = message;
    els.toast.classList.add("is-visible");

    if (state.toastTimer !== null) {
      window.clearTimeout(state.toastTimer);
    }

    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
      state.toastTimer = null;
    }, 3200);
  }

  function openProfile() {
    if (!els.profileModal.hidden) {
      return;
    }

    state.lastFocused = document.activeElement;
    els.profileNameInput.value = state.profile ? state.profile.name : "";
    selectEmoji(state.profile ? state.profile.emoji : DEFAULT_EMOJI);
    setProfileNote("");

    els.profileModal.hidden = false;
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(() => {
      els.profileNameInput.focus({ preventScroll: true });
    });
  }

  function closeProfile() {
    if (els.profileModal.hidden) {
      return;
    }

    els.profileModal.hidden = true;

    if (els.rulesModal.hidden) {
      document.body.classList.remove("modal-open");
    }

    const target = state.lastFocused;
    state.lastFocused = null;

    if (target && typeof target.focus === "function" && target.isConnected) {
      target.focus({ preventScroll: true });
    }
  }

  function saveProfileFromForm() {
    const name = els.profileNameInput.value
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, MAX_NAME_LENGTH);

    if (!name) {
      setProfileNote("Напиши имя — так профиль будет твоим.", "error");
      els.profileNameInput.focus();
      return;
    }

    const profile = {
      name,
      emoji: PROFILE_EMOJIS.includes(state.draftEmoji) ? state.draftEmoji : DEFAULT_EMOJI,
      best: state.profile ? state.profile.best : null,
      games: state.profile ? state.profile.games : 0
    };

    if (!persistProfile(profile)) {
      setProfileNote(STORAGE_ERROR_TEXT, "error");
      return;
    }

    state.profile = profile;
    applyProfile();
    closeProfile();
    showToast(`Профиль сохранён: ${profile.emoji} ${profile.name}`);
  }

  function resetProfile() {
    clearStoredProfile();
    state.profile = null;
    applyProfile();
    closeProfile();
    showToast("Профиль удалён");
  }

  function updateResultProfile(score) {
    const profile = state.profile;

    if (!profile) {
      els.resultPlayerRecord.textContent =
        "Профиль не создан — результат не сохранится";
      return;
    }

    const previous = profile.best;
    const isBetter =
      !previous ||
      score * previous.total > previous.score * TOTAL_POSTS ||
      (score * previous.total === previous.score * TOTAL_POSTS && score > previous.score);

    profile.games += 1;

    if (isBetter) {
      profile.best = { score, total: TOTAL_POSTS };
    }

    persistProfile(profile);
    applyProfile();

    els.resultPlayerName.textContent = profile.name;
    els.resultPlayerAvatar.textContent = profile.emoji;
    els.resultPlayerRecord.textContent = isBetter
      ? "🏆 Новый рекорд — сохранён в профиле"
      : `Рекорд: ${profile.best.score} / ${profile.best.total}`;
  }

  /* ============================================================
     ПОДСВЕТКА ТРИГГЕРОВ
     ============================================================ */

  function findExactMatches(text, needle, ranges) {
    if (!needle) {
      return false;
    }

    let from = 0;
    let found = false;

    while (from < text.length) {
      const index = text.indexOf(needle, from);

      if (index === -1) {
        break;
      }

      ranges.push([index, index + needle.length]);
      from = index + needle.length;
      found = true;
    }

    return found;
  }

  function collectTriggerRanges(text, triggers) {
    const lowerText = text.toLocaleLowerCase("ru-RU");
    const ranges = [];
    const stopWords = new Set([
      "и", "как", "что", "в", "на", "а", "о", "с", "не", "уже",
      "же", "это", "ты", "твой", "твоя", "твоё", "все", "всё"
    ]);

    triggers.forEach((trigger) => {
      const needle = trigger.toLocaleLowerCase("ru-RU");
      const exactMatch = findExactMatches(lowerText, needle, ranges);

      if (exactMatch) {
        return;
      }

      // Некоторые триггеры в задании описывают смысловой фрагмент,
      // а не точную цитату. Тогда подсвечиваем отдельные ключевые слова.
      const words = trigger.match(/[A-Za-zА-Яа-яЁё0-9%]+/g) || [];

      words.forEach((word) => {
        const normalized = word.toLocaleLowerCase("ru-RU");

        if (normalized.length >= 4 && !stopWords.has(normalized)) {
          findExactMatches(lowerText, normalized, ranges);
        }
      });
    });

    ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    const merged = [];

    ranges.forEach(([start, end]) => {
      const previous = merged[merged.length - 1];

      if (previous && start <= previous[1]) {
        previous[1] = Math.max(previous[1], end);
      } else {
        merged.push([start, end]);
      }
    });

    return merged;
  }

  function highlightTriggers(text, triggers) {
    const ranges = collectTriggerRanges(text, triggers);
    const fragment = document.createDocumentFragment();
    let cursor = 0;

    ranges.forEach(([start, end], index) => {
      if (start > cursor) {
        fragment.appendChild(document.createTextNode(text.slice(cursor, start)));
      }

      // Восклицательный или вопросительный знак сразу после слова
      // подсвечиваем вместе с ним — так фраза выглядит естественнее.
      let visibleEnd = end;
      if (/[!?…]/.test(text.charAt(visibleEnd))) {
        visibleEnd += 1;
      }

      const mark = document.createElement("mark");
      mark.className = "trigger";
      mark.textContent = text.slice(start, visibleEnd);
      mark.style.animationDelay = REDUCED_MOTION ? "0ms" : `${index * 55}ms`;
      fragment.appendChild(mark);
      cursor = visibleEnd;
    });

    if (cursor < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(cursor)));
    }

    els.postText.replaceChildren(fragment);
  }

  /* ============================================================
     ИГРОВОЙ ЦИКЛ
     ============================================================ */

  function startGame() {
    clearLockTimer();

    const randomAuthors = shuffle(POSTS.map((post) => post.author));

    state.deck = POSTS.map((post, index) => ({
      ...post,
      author: randomAuthors[index]
    }));
    state.index = 0;
    state.score = 0;
    state.answered = false;
    state.locked = false;
    state.firstTry = true;

    document.title = BASE_TITLE;
    showScreen("game");
    renderPost();
  }

  function renderPost() {
    const post = currentPost();

    clearLockTimer();
    state.answered = false;
    state.locked = false;
    state.firstTry = true;

    updateProgress();
    resetEmotionButtons();
    setStatus("");

    els.postAvatar.textContent = post.avatar;
    els.postAvatar.style.background = post.avatarColor;
    els.postAuthor.textContent = post.author;
    els.postMeta.textContent = post.meta;
    els.postText.textContent = post.text;

    els.review.hidden = true;
    els.answerChip.textContent = "";
    els.explanation.textContent = "";
    els.nextBtnText.textContent =
      state.index === TOTAL_POSTS - 1 ? "Смотреть результат" : "Дальше";

    if (window.matchMedia("(max-width: 920px)").matches) {
      window.scrollTo({
        top: 0,
        behavior: REDUCED_MOTION ? "auto" : "smooth"
      });
    }
  }

  function handleCorrectAnswer(button, post) {
    state.answered = true;
    clearLockTimer();

    if (state.firstTry) {
      state.score += 1;
    }

    els.emotionButtons.forEach((emotionButton) => {
      emotionButton.disabled = true;
      emotionButton.setAttribute(
        "aria-pressed",
        emotionButton === button ? "true" : "false"
      );
    });

    button.classList.remove("is-wrong");
    button.classList.add("is-correct");

    updateScoreLabel();
    highlightTriggers(post.text, post.triggers);

    const emotion = EMOTIONS[post.emotion];
    els.answerChip.textContent = `${emotion.emoji} ${emotion.label}`;
    els.explanation.textContent = post.explanation;
    els.review.hidden = false;

    setStatus("Точно. Ты распознал основную эмоцию поста.", "success");

    if (window.matchMedia("(max-width: 920px)").matches) {
      window.setTimeout(() => {
        els.review.scrollIntoView({
          behavior: REDUCED_MOTION ? "auto" : "smooth",
          block: "nearest"
        });
      }, 120);
    }
  }

  function handleWrongAnswer(button) {
    state.firstTry = false;
    state.locked = true;

    button.classList.add("is-wrong");
    els.emotionButtons.forEach((emotionButton) => {
      emotionButton.disabled = true;
    });

    setStatus("Не совсем. Это не главная эмоция поста. Попробуй ещё раз.", "error");

    clearLockTimer();
    state.lockTimer = window.setTimeout(() => {
      state.locked = false;
      state.lockTimer = null;

      button.classList.remove("is-wrong");
      els.emotionButtons.forEach((emotionButton) => {
        emotionButton.disabled = false;
      });

      setStatus("Выбери другую эмоцию — на какой одной держится весь текст?");
    }, 1000);
  }

  function onEmotionClick(event) {
    const button = event.target.closest(".emotion-btn");

    if (!button || state.answered || state.locked) {
      return;
    }

    const post = currentPost();

    if (button.dataset.emotion === post.emotion) {
      handleCorrectAnswer(button, post);
    } else {
      handleWrongAnswer(button);
    }
  }

  function goToNextPost() {
    if (!state.answered) {
      return;
    }

    if (state.index >= state.deck.length - 1) {
      showResults();
      return;
    }

    state.index += 1;
    renderPost();
  }

  function getGrade(score) {
    const percent = (score / TOTAL_POSTS) * 100;

    if (score === TOTAL_POSTS) {
      return "Ты — эмоциональный экстрасенс. Тебя невозможно обмануть.";
    }

    if (percent >= 70) {
      return "Отличный результат! Ты замечаешь манипуляции.";
    }

    if (percent >= 40) {
      return "Неплохо, но некоторые эмоции тебя обманули.";
    }

    return "Твои эмоции легко контролировать. Будь внимательнее.";
  }

  function showResults() {
    clearLockTimer();

    const score = state.score;
    const percent = Math.round((score / TOTAL_POSTS) * 100);

    els.resultRingScore.textContent = String(score);
    els.resultScoreText.textContent = String(score);
    els.resultGrade.textContent = getGrade(score);
    els.accuracyText.textContent = `${percent}%`;

    updateResultProfile(score);

    els.scoreRing.style.setProperty("--score-angle", `${(score / TOTAL_POSTS) * 360}deg`);
    els.scoreRing.classList.remove(
      "score-ring--great",
      "score-ring--good",
      "score-ring--medium",
      "score-ring--low"
    );

    if (percent >= 85) {
      els.scoreRing.classList.add("score-ring--great");
    } else if (percent >= 65) {
      els.scoreRing.classList.add("score-ring--good");
    } else if (percent >= 40) {
      els.scoreRing.classList.add("score-ring--medium");
    } else {
      els.scoreRing.classList.add("score-ring--low");
    }

    showScreen("result");
  }

  function goToMenu() {
    clearLockTimer();
    state.answered = false;
    state.locked = false;
    state.firstTry = true;
    state.index = 0;
    state.score = 0;

    document.title = BASE_TITLE;
    showScreen("start");
  }

  /* ============================================================
     МОДАЛЬНОЕ ОКНО «ПРАВИЛА»
     ============================================================ */

  function openRules() {
    if (!els.rulesModal.hidden) {
      return;
    }

    state.lastFocused = document.activeElement;
    els.rulesModal.hidden = false;
    document.body.classList.add("modal-open");

    window.requestAnimationFrame(() => {
      els.rulesDialog.focus({ preventScroll: true });
    });
  }

  function closeRules() {
    if (els.rulesModal.hidden) {
      return;
    }

    els.rulesModal.hidden = true;

    if (els.profileModal.hidden) {
      document.body.classList.remove("modal-open");
    }

    const target = state.lastFocused;
    state.lastFocused = null;

    if (target && typeof target.focus === "function" && target.isConnected) {
      target.focus({ preventScroll: true });
    }
  }

  function activeDialog() {
    if (!els.profileModal.hidden) {
      return els.profileDialog;
    }

    if (!els.rulesModal.hidden) {
      return els.rulesDialog;
    }

    return null;
  }

  function trapModalFocus(event) {
    const dialog = activeDialog();

    if (!dialog || event.key !== "Tab") {
      return;
    }

    const focusable = Array.from(
      dialog.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );

    if (focusable.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ============================================================
     СОБЫТИЯ
     ============================================================ */

  els.startBtn.addEventListener("click", startGame);
  els.replayBtn.addEventListener("click", startGame);
  els.menuBtn.addEventListener("click", goToMenu);
  els.brandBtn.addEventListener("click", goToMenu);

  els.rulesBtn.addEventListener("click", openRules);
  els.gameRulesBtn.addEventListener("click", openRules);
  els.closeRulesBtn.addEventListener("click", closeRules);
  els.acceptRulesBtn.addEventListener("click", closeRules);

  els.rulesModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-rules]")) {
      closeRules();
    }
  });

  els.emotionGrid.addEventListener("click", onEmotionClick);
  els.nextBtn.addEventListener("click", goToNextPost);

  els.profileChip.addEventListener("click", openProfile);
  els.editProfileBtn.addEventListener("click", openProfile);
  els.closeProfileBtn.addEventListener("click", closeProfile);
  els.saveProfileBtn.addEventListener("click", saveProfileFromForm);
  els.resetProfileBtn.addEventListener("click", resetProfile);

  els.profileModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-profile]")) {
      closeProfile();
    }
  });

  els.emojiGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".emoji-option");

    if (button) {
      selectEmoji(button.dataset.emoji);
    }
  });

  els.profileNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      saveProfileFromForm();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!els.profileModal.hidden) {
        closeProfile();
        return;
      }

      if (!els.rulesModal.hidden) {
        closeRules();
        return;
      }
    }

    trapModalFocus(event);
  });

  function syncStaticCounts() {
    const minutes = Math.max(3, Math.round(TOTAL_POSTS * 0.5));

    if (els.startPostsCount) {
      els.startPostsCount.textContent = String(TOTAL_POSTS);
    }
    if (els.heroPostsCount) {
      els.heroPostsCount.textContent = String(TOTAL_POSTS);
    }
    if (els.startMinutes) {
      els.startMinutes.textContent = `≈${minutes}`;
    }
    if (els.resultRingTotal) {
      els.resultRingTotal.textContent = `из ${TOTAL_POSTS}`;
    }
    if (els.resultTotalText) {
      els.resultTotalText.textContent = String(TOTAL_POSTS);
    }
    if (els.postsDoneText) {
      els.postsDoneText.textContent = `${TOTAL_POSTS} / ${TOTAL_POSTS}`;
    }

    els.progressTrack.setAttribute("aria-valuemax", String(TOTAL_POSTS));
    els.postCounter.textContent = `Пост 1 из ${TOTAL_POSTS}`;
  }

  /* ============================================================
     ИНИЦИАЛИЗАЦИЯ
     ============================================================ */

  state.profile = loadProfile();
  renderEmojiGrid();
  selectEmoji(state.profile ? state.profile.emoji : DEFAULT_EMOJI);
  applyProfile();

  els.startScreen.hidden = false;
  els.gameScreen.hidden = true;
  els.resultScreen.hidden = true;
  syncStaticCounts();
  updateScoreLabel();
})();
