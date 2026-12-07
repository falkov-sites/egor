// ================================================================
//  СЦЕНАРИИ С ГОТОВЫМИ СЦЕНАМИ И ТЕКСТОВЫМИ РЕПЛИКАМИ
// ================================================================
const SCENARIOS = [
  {
    id: 1,
    hero: "Миша",
    title: "Фейковая новость",
    sceneImage: "./images/bg-stage-all-1.jpg",
    bubble1: {
      name: "Миша",
      speech:
        "Ура! В интернете пишут, что завтра отменяют школу! Надо всем рассказать!",
      pos: "talk-left",
    },
    bubble2: {
      name: "Маша",
      speech: "Подожди, Миша! Сначала проверь у учителя — вдруг это фейк?",
      pos: "talk-right",
    },
    cards: [
      'Задумался: "А правда ли это?"',
      "Увидел новость в интернете",
      "Проверил у учителя",
      "Узнал, что новость ложная",
      "Не стал распространять слух",
    ],
    correctOrder: [2, 1, 3, 4, 5],
    hint: "Лучше сначала проверить информацию, а потом рассказывать её другим!",
    skill: {
      title: "🧠 Критическое мышление",
      desc: 'Не верь всему подряд. Задавай вопросы: "Откуда это?", "Кто написал?", "Что говорят другие?"',
      tip: "💡 Проверяй информацию в 3 разных местах!",
    },
  },

  {
    id: 2,
    hero: "Алиса",
    title: "Подозрительное сообщение",
    sceneImage: "./images/bg-stage-all-2.jpg",
    bubble1: {
      name: "Алиса",
      speech:
        "Ой, мне написала подруга Маша! Она просит прислать пароль от аккаунта!",
      pos: "talk-left",
    },
    bubble2: {
      name: "Олег",
      speech:
        "Не спеши, Алиса! Позвони Маше по телефону — это могут быть мошенники!",
      pos: "talk-right",
    },
    cards: [
      "Получила сообщение от «подруги»",
      "Заподозрила неладное",
      "Позвонила подруге по телефону",
      "Узнала, что страницу взломали",
      "Заблокировала мошенника",
    ],
    correctOrder: [1, 2, 3, 4, 5],
    hint: "Настоящий друг не станет просить пароль! Проверь по телефону.",
    skill: {
      title: "🧠 Цифровая грамотность",
      desc: "Умение отличать реальных людей от мошенников в интернете. Проверяй через другой канал связи.",
      tip: "💡 Пароль — как ключ от дома. Никому его не давай!",
    },
  },

  {
    id: 3,
    hero: "Дима",
    title: "Поиск книги в библиотеке",
    sceneImage: "./images/bg-stage-all-3.jpg",
    bubble1: {
      name: "Дима",
      speech:
        "Мне нужна книга для доклада, но я не знаю, как её найти в этом каталоге...",
      pos: "talk-left",
    },
    bubble2: {
      name: "Ты",
      speech:
        "Не переживай, Дима! Давай воспользуемся электронным каталогом — я тебе помогу!",
      pos: "talk-right",
    },
    cards: [
      "Пришёл в библиотеку за книгой",
      "Увидел каталог и растерялся",
      "Попросил помощи у библиотекаря",
      "Нашёл книгу по теме",
      "Проверил достоверность источника",
    ],
    correctOrder: [1, 2, 3, 4, 5],
    hint: "Всегда проверяй автора и год издания книги!",
    skill: {
      title: "🧠 Информационная грамотность",
      desc: "Умение искать, оценивать и использовать информацию. Важно знать, где искать и как проверять источники.",
      tip: "💡 Используй проверенные источники: книги, научные статьи, сайты с хорошей репутацией.",
    },
  },

  {
    id: 4,
    hero: "Катя",
    title: "Подготовка к спектаклю",
    sceneImage: "./images/bg-stage-all-4.jpg",
    bubble1: {
      name: "Катя",
      speech:
        "Я хочу быть главной героиней! Но учитель сказал, что все роли важны...",
      pos: "talk-left",
    },
    bubble2: {
      name: "Никита",
      speech:
        "Катя, давай распределим роли так, чтобы каждый мог показать свои таланты!",
      pos: "talk-right",
    },
    cards: [
      "Узнала о предстоящем спектакле",
      "Расстроилась, что не главная роль",
      "Поговорила с режиссёром о ролях",
      "Предложила помощь другим актёрам",
      "Поняла, что командная работа — это круто",
    ],
    correctOrder: [1, 2, 3, 4, 5],
    hint: "В команде каждый важен! Помогая другим, ты помогаешь общему делу.",
    skill: {
      title: "🧠 Командная работа и эмпатия",
      desc: "Умение слушать, договариваться и уважать вклад каждого участника. Вместе можно сделать больше!",
      tip: "💡 Спрашивай мнение других и предлагай свою помощь — так вы достигнете лучшего результата.",
    },
  },

  {
    id: 5,
    hero: "Саша",
    title: "Конфликт с другом",
    sceneImage: "./images/bg-stage-all-5.jpg",
    bubble1: {
      name: "Саша",
      speech:
        "Мы с Петей поссорились из-за игрушки. Я думаю, он специально её сломал!",
      pos: "talk-left",
    },
    bubble2: {
      name: "Ты",
      speech:
        "Саша, не торопись с выводами. Давай спокойно поговорим и выясним, что произошло.",
      pos: "talk-right",
    },
    cards: [
      "Сделал глубокий вдох, чтобы успокоиться",
      "Почувствовал гнев и обиду",
      "Решил поговорить с Петей наедине",
      "Выслушал его версию",
      "Помирился с Петей",
    ],
    correctOrder: [1, 2, 3, 4, 5],
    hint: "Эмоции управляют нами, если мы позволяем им. Дыши глубже и слушай собеседника.",
    skill: {
      title: "🧠 Эмоциональный интеллект",
      desc: "Умение понимать свои чувства и чувства других, управлять эмоциями и находить решения в конфликтах.",
      tip: '💡 Прежде чем ответить, посчитай до трёх и спроси себя: "Как я себя чувствую и почему?"',
    },
  },

  // {
  //   id: 6,
  //   hero: "Саша",
  //   title: "Разработка проекта",
  //   sceneImage: "./images/bg-stage-all-6.jpg",
  //   bubble1: {
  //     name: "Заказчик",
  //     speech: "Мне нужно срочно сделать сайт! Сделай что-нибудь!",
  //     pos: "talk-left",
  //   },
  //   bubble2: {
  //     name: "Ты",
  //     speech:
  //       "Сначала нужно понять, что конкретно вы хотите получить от этого сайта",
  //     pos: "talk-right",
  //   },
  //   cards: [
  //     "3 Определить основные страницы и блоки сайта",
  //     "2 Выяснить аудиторию и цель сайта",
  //     "6 Начать разработку",
  //     "4 Согласовать стили, цвета, шрифты и др.",
  //     "1 Уточнить сроки, бюджет, технологии",
  //     "5 Сделать прототип и согласовать его",
  //   ],
  //   correctOrder: [5, 2, 1, 4, 6, 3],
  //   hint: "Эмоции управляют нами, если мы позволяем им. Дыши глубже и слушай собеседника.",
  //   skill: {
  //     title: "Разработка вебсайта",
  //     desc: "Следуй четкому плану и тогда ты не потратишь свое время впустую. Лучше сразу отказаться чем потом мучить себя и заказчика.",
  //     tip: "Прежде чем начинать разработку, сначала получи ответы на основные вопросы",
  //   },
  // },
];

// ================================================================
//  ОСТАЛЬНАЯ ЛОГИКА (та же, что и в предыдущей версии)
// ================================================================
let currentScenario = 0;
let currentStep = 1;
let cards = [];
let isCompleted = false;
let isFlipping = false;
let completedScenarios = new Set();

const dropZone = document.getElementById("dropZone");
const cardsRow = document.getElementById("cardsRow");
const hintBox = document.getElementById("hintBox");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const winContainer = document.getElementById("winContainer");
const stationsContainer = document.getElementById("stationsContainer");
const softSkillBox = document.getElementById("softSkillBox");
const skillTitle = document.getElementById("skillTitle");
const skillDesc = document.getElementById("skillDesc");
const skillTip = document.getElementById("skillTip");
const heroName = document.getElementById("heroName");
const sceneContent = document.getElementById("sceneContent");
const comicScene = document.getElementById("comicScene");
const arrowLeft = document.getElementById("arrowLeft");
const arrowRight = document.getElementById("arrowRight");
const counterNumber = document.getElementById("counterNumber");
const progressFill = document.getElementById("progressFill");

function updateCounter() {
  const done = completedScenarios.size;
  const total = SCENARIOS.length;
  counterNumber.textContent = done + "/" + total;
  progressFill.style.width = (done / total) * 100 + "%";
}

// Определяем класс волос по персонажу
function renderComic(index, direction) {
  const s = SCENARIOS[index];
  sceneContent.innerHTML = `
            <div class="scene-media">
                <img class="scene-background" src="${s.sceneImage}" alt="" aria-hidden="true" />
            </div>

            <!-- Облака -->
            <div class="comic-bubble ${s.bubble1.pos}">
                <span class="speaker-name">${s.bubble1.name}</span>
                ${s.bubble1.speech}
            </div>
            <div class="comic-bubble ${s.bubble2.pos}">
                <span class="speaker-name">${s.bubble2.name}</span>
                ${s.bubble2.speech}
            </div>
        `;

  // Анимация входа
  comicScene.classList.remove(
    "flipping-in-left",
    "flipping-in-right",
    "flipping-out-left",
    "flipping-out-right",
  );
  comicScene.classList.add("active");
  if (direction === "left") {
    comicScene.classList.add("flipping-in-left");
    requestAnimationFrame(() => comicScene.classList.add("active"));
  } else if (direction === "right") {
    comicScene.classList.add("flipping-in-right");
    requestAnimationFrame(() => comicScene.classList.add("active"));
  }
}

function navigateTo(delta) {
  if (isFlipping) return;
  const newIndex = currentScenario + delta;
  if (newIndex < 0 || newIndex >= SCENARIOS.length) return;
  isFlipping = true;
  if (delta === -1) {
    comicScene.classList.remove("active");
    comicScene.classList.add("flipping-out-right");
  } else {
    comicScene.classList.remove("active");
    comicScene.classList.add("flipping-out-left");
  }
  setTimeout(() => {
    currentScenario = newIndex;
    comicScene.classList.remove(
      "flipping-out-left",
      "flipping-out-right",
      "active",
    );
    loadScenario(currentScenario, delta === -1 ? "left" : "right");
    renderStations();
    updateCounter();
    isFlipping = false;
  }, 500);
}

function loadScenario(index, direction) {
  const s = SCENARIOS[index];
  currentStep = 1;
  isCompleted = completedScenarios.has(index);
  nextBtn.disabled = !isCompleted;

  if (isCompleted) {
    softSkillBox.classList.add("show");
    skillTitle.textContent = s.skill.title;
    skillDesc.textContent = s.skill.desc;
    skillTip.textContent = s.skill.tip;
    dropZone.innerHTML = "";
    s.cards.forEach((text) => {
      const el = document.createElement("div");
      el.className = "card correct";
      el.textContent = text;
      el.style.cursor = "default";
      dropZone.appendChild(el);
    });
    cardsRow.innerHTML = "";
  } else {
    softSkillBox.classList.remove("show");
    cards = s.cards.map((text, idx) => ({
      text: text,
      placed: false,
      id: idx + 1,
      correctIndex: s.correctOrder.indexOf(idx + 1) + 1,
    }));
    shuffleArray(cards);
    renderCards();
    dropZone.innerHTML = `<span style="color:#BCAAA4;font-weight:600;">⬇️ Перетащи по порядку</span>`;
    dropZone.classList.remove("drag-over");
  }

  heroName.textContent = s.hero;
  renderComic(index, direction);
  hintBox.classList.remove("show");
  winContainer.innerHTML = "";
  updateArrows();
}

function updateArrows() {
  arrowLeft.classList.toggle("disabled", currentScenario === 0);
  arrowRight.classList.toggle(
    "disabled",
    currentScenario === SCENARIOS.length - 1,
  );
}

function renderCards() {
  const sorted = [...cards].sort((a, b) => a.id - b.id);
  cardsRow.innerHTML = "";
  sorted.forEach((c) => {
    if (c.placed) return;
    const el = document.createElement("div");
    el.className = "card";
    el.textContent = c.text;
    el.draggable = true;
    el.dataset.id = c.id;
    el.dataset.correct = c.correctIndex;
    el.addEventListener("dragstart", onDragStart);
    el.addEventListener("dragend", onDragEnd);
    cardsRow.appendChild(el);
  });
  if (cards.every((c) => c.placed) && !isCompleted) completeStation();
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let draggedCard = null;
function onDragStart(e) {
  if (isCompleted) {
    e.preventDefault();
    return;
  }
  draggedCard = e.target;
  e.target.classList.add("dragging");
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/plain", e.target.dataset.id);
  dropZone.addEventListener("dragover", onDragOver);
  dropZone.addEventListener("dragenter", onDragEnter);
  dropZone.addEventListener("dragleave", onDragLeave);
  dropZone.addEventListener("drop", onDrop);
}
function onDragEnd(e) {
  e.target.classList.remove("dragging");
  dropZone.removeEventListener("dragover", onDragOver);
  dropZone.removeEventListener("dragenter", onDragEnter);
  dropZone.removeEventListener("dragleave", onDragLeave);
  dropZone.removeEventListener("drop", onDrop);
  dropZone.classList.remove("drag-over");
}
function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
}
function onDragEnter(e) {
  e.preventDefault();
  dropZone.classList.add("drag-over");
}
function onDragLeave(e) {
  dropZone.classList.remove("drag-over");
}
function onDrop(e) {
  e.preventDefault();
  dropZone.classList.remove("drag-over");
  const id = parseInt(e.dataTransfer.getData("text/plain"));
  const card = cards.find((c) => c.id === id);
  if (!card || card.placed || isCompleted) return;

  if (card.correctIndex === currentStep) {
    card.placed = true;
    const el = document.querySelector(`.card[data-id="${id}"]`);
    if (el) el.remove();

    const placedEl = document.createElement("div");
    placedEl.className = "card correct";
    placedEl.textContent = card.text;
    placedEl.style.cursor = "default";
    const placeholder = dropZone.querySelector("span");
    if (placeholder) placeholder.remove();
    dropZone.appendChild(placedEl);

    currentStep++;
    hintBox.classList.remove("show");
    renderCards();
  } else {
    const el = document.querySelector(`.card[data-id="${id}"]`);
    if (el) {
      el.classList.add("wrong");
      setTimeout(() => el.classList.remove("wrong"), 500);
    }
    hintBox.textContent = "💡 " + SCENARIOS[currentScenario].hint;
    hintBox.classList.add("show");
  }
}

function completeStation() {
  isCompleted = true;
  completedScenarios.add(currentScenario);
  nextBtn.disabled = false;

  const s = SCENARIOS[currentScenario];
  skillTitle.textContent = s.skill.title;
  skillDesc.textContent = s.skill.desc;
  skillTip.textContent = s.skill.tip;
  softSkillBox.classList.add("show");

  renderStations();
  updateArrows();
  updateCounter();

  if (currentScenario === SCENARIOS.length - 1) {
    nextBtn.textContent = "🏆 Завершить историю";
  } else {
    nextBtn.textContent = "➡️ Следующая сцена";
  }
}

function renderStations() {
  stationsContainer.innerHTML = "";
  SCENARIOS.forEach((s, idx) => {
    const dot = document.createElement("div");
    dot.className = "station-dot";
    if (completedScenarios.has(idx)) dot.classList.add("done");
    else if (idx === currentScenario) dot.classList.add("active");
    else if (idx > currentScenario && !completedScenarios.has(idx))
      dot.classList.add("locked");
    dot.innerHTML = `${idx + 1}<span class="label">${s.title}</span>`;
    stationsContainer.appendChild(dot);
  });
}

nextBtn.addEventListener("click", () => {
  if (!isCompleted) return;
  if (currentScenario === SCENARIOS.length - 1) {
    winContainer.innerHTML = `
                <div class="celebration">
                    🎉🎊 ПОЗДРАВЛЯЕМ! 🎊🎉<br>
                    Ты прошёл все 5 историй!<br>
                    <span style="font-size:20px;">Ты — настоящий герой!</span>
                    <div style="font-size:48px; margin-top:8px;">🏅</div>
                </div>
            `;
    nextBtn.disabled = true;
    resetBtn.textContent = "🔄 Играть заново";
    return;
  }
  navigateTo(1);
});

resetBtn.addEventListener("click", () => {
  if (
    currentScenario === SCENARIOS.length - 1 &&
    isCompleted &&
    winContainer.innerHTML
  ) {
    completedScenarios.clear();
    currentScenario = 0;
    winContainer.innerHTML = "";
    nextBtn.textContent = "➡️ Далее";
    loadScenario(0);
    resetBtn.textContent = "🔄 Заново";
    renderStations();
    updateCounter();
    return;
  }
  if (completedScenarios.has(currentScenario)) {
    completedScenarios.delete(currentScenario);
  }
  loadScenario(currentScenario);
  renderStations();
  updateCounter();
});

arrowLeft.addEventListener("click", () => navigateTo(-1));
arrowRight.addEventListener("click", () => navigateTo(1));
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") navigateTo(-1);
  if (e.key === "ArrowRight") navigateTo(1);
});

// ================================================================
//  СТАРТ
// ================================================================
loadScenario(0);
renderStations();
updateCounter();
