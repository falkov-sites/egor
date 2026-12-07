// ==================== УРОВНИ ====================
const LEVELS = [
  {
    id: 1,
    name: "Академия для чайников",
    description: "Простые новости и очевидные фейки. Отличный старт.",
  },
  {
    id: 2,
    name: "Золотая Середина",
    description: "Правдоподобные фейки и обычные новости. Нужно внимание.",
  },
  {
    id: 3,
    name: "Царство Хаоса",
    description: "Тонкие фейки и скучные реальные новости. Для смелых.",
  },
];

// ==================== СОСТОЯНИЕ ИГРЫ ====================
const appState = {
  level: null,
  order: [],
  index: 0,
  correct: 0,
  wrong: 0,
  answered: false,
};

const screen = document.getElementById("screen");
const correctCountEl = document.getElementById("correctCount");
const wrongCountEl = document.getElementById("wrongCount");
const progressLabelEl = document.getElementById("progressLabel");
const progressPercentEl = document.getElementById("progressPercent");
const progressBarEl = document.getElementById("progressBar");

// ==================== УТИЛИТЫ ====================
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function getRating(percent) {
  if (percent >= 90) return "Мастер медиаграмотности";
  if (percent >= 70) return "Фактчекер";
  if (percent >= 50) return "Внимательный читатель";
  if (percent >= 30) return "Есть над чем поработать";
  return "Осторожно, вас легко обмануть";
}

// ==================== АНИМАЦИИ ====================
function animateScreen() {
  const current = screen.firstElementChild;
  if (!current) return;
  const isFinal = current.classList.contains("final-screen");
  current.classList.remove("screen", "final-screen");
  void current.offsetWidth;
  current.classList.add(isFinal ? "final-screen" : "screen");
}

function animatePanel(panel) {
  panel.animate(
    [
      { opacity: 0, transform: "translateY(8px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 220, easing: "ease-out" },
  );
}

// ==================== СТАРТ / ВЫБОР УРОВНЯ ====================
function startGame() {
  appState.level = null;
  appState.order = [];
  appState.index = 0;
  appState.correct = 0;
  appState.wrong = 0;
  appState.answered = false;
  renderLevelSelect();
  updateStats();
}

function renderLevelSelect() {
  const allCards = Array.isArray(window.NEWS_CARDS) ? window.NEWS_CARDS : [];

  screen.innerHTML = `
    <section class="screen">
      <div>
        <p class="eyebrow">Секретный архив</p>
        <h2 class="question-title">Выбери уровень сложности</h2>
        <p class="question-meta">На каждом уровне свой набор новостей и фейков.</p>
      </div>
      <div class="level-grid">
        ${LEVELS.map((lvl) => {
          const count = allCards.filter((c) => c.level === lvl.id).length;
          return `
            <button class="level-btn" data-level="${lvl.id}" type="button">
              <span class="level-name">Уровень ${lvl.id}: ${lvl.name}</span>
              <span class="level-desc">${lvl.description}</span>
              <span class="level-count">${count} вопросов</span>
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `;

  screen.querySelectorAll(".level-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      startLevel(Number(btn.dataset.level));
    });
  });

  animateScreen();
}

function startLevel(level) {
  const cards = Array.isArray(window.NEWS_CARDS)
    ? window.NEWS_CARDS.filter((c) => c.level === level)
    : [];

  if (!cards.length) {
    renderErrorScreen();
    return;
  }

  appState.level = level;
  appState.order = shuffle(cards);
  appState.index = 0;
  appState.correct = 0;
  appState.wrong = 0;
  appState.answered = false;
  renderCurrentScreen();
  updateStats();
}

// ==================== ЭКРАН ВОПРОСА ====================
function renderCurrentScreen() {
  if (!appState.order.length) {
    renderErrorScreen();
    return;
  }

  if (appState.index >= appState.order.length) {
    renderFinalScreen();
    return;
  }

  const news = appState.order[appState.index];
  const positionText = `Вопрос ${appState.index + 1} из ${appState.order.length}`;
  const progress = Math.round((appState.index / appState.order.length) * 100);

  progressLabelEl.textContent = positionText;
  progressPercentEl.textContent = `${progress}%`;
  progressBarEl.style.width = `${progress}%`;

  screen.innerHTML = `
    <article class="screen">
      <div>
        <p class="question-number">${positionText} · Уровень ${appState.level}</p>
        <h2 class="question-title">${escapeHtml(news.title)}</h2>
        <p class="question-meta">Определи, настоящая это новость или выдуманный фейк.</p>
      </div>

      <div class="answer-grid" role="group" aria-label="Ответ">
        <button class="answer-btn" data-answer="real" type="button">Реальная новость</button>
        <button class="answer-btn" data-answer="fake" type="button">Фейк</button>
      </div>

      <section class="result-panel hidden" id="resultPanel" aria-live="polite"></section>

      <div class="actions hidden" id="actionsRow">
        <button class="primary-btn" id="nextBtn" type="button">Следующая новость</button>
      </div>
    </article>
  `;

  appState.answered = false;
  animateScreen();
  wireAnswerButtons();
}

function wireAnswerButtons() {
  screen.querySelectorAll(".answer-btn").forEach((button) => {
    button.addEventListener("click", handleAnswer);
  });
}

function handleAnswer(event) {
  if (appState.answered) return;

  const selected = event.currentTarget;
  const chosenAnswer = selected.dataset.answer === "real";
  const current = appState.order[appState.index];
  const isCorrect = chosenAnswer === current.real;
  appState.answered = true;

  if (isCorrect) appState.correct += 1;
  else appState.wrong += 1;

  const buttons = Array.from(screen.querySelectorAll(".answer-btn"));
  buttons.forEach((button) => {
    button.disabled = true;
    button.classList.add("revealed");
  });

  const correctButton = screen.querySelector(
    `[data-answer="${current.real ? "real" : "fake"}"]`,
  );
  if (correctButton) {
    correctButton.classList.add("correct");
    correctButton.classList.remove("revealed");
  }

  selected.classList.add(isCorrect ? "correct" : "wrong");

  renderResult(current, isCorrect);
  updateStats();
}

function renderResult(news, isCorrect) {
  const resultPanel = document.getElementById("resultPanel");
  const actionsRow = document.getElementById("actionsRow");
  const resultClass = isCorrect ? "success" : "fail";

  resultPanel.classList.remove("hidden");
  actionsRow.classList.remove("hidden");

  resultPanel.innerHTML = `
    <p class="result-message ${resultClass}">${isCorrect ? "✔ Правильно!" : "✖ Неверно!"}</p>
    <div>
      <span class="detail-label">Правильный ответ: </span>
      <span class="detail-text">${news.real ? "Это реальная новость." : "Это фейк."}</span>
    </div>
    <div>
      <span class="detail-label">Источник: </span>
      <span class="detail-text">${escapeHtml(news.source)}</span>
    </div>
    <div>
      <span class="detail-label">Ссылка: </span>
      <span class="detail-text"><a class="source-link" href="${escapeAttribute(news.url)}" target="_blank" rel="noreferrer noopener">${escapeHtml(news.url)}</a></span>
    </div>
    <div class="detail-group">
      <span class="detail-label">Историческая справка:</span>
      <p class="detail-text">${escapeHtml(news.history)}</p>
    </div>
  `;

  document
    .getElementById("nextBtn")
    .addEventListener("click", goNext, { once: true });
  animatePanel(resultPanel);
}

function goNext() {
  appState.index += 1;
  if (appState.index >= appState.order.length) {
    renderFinalScreen();
    return;
  }
  renderCurrentScreen();
  updateStats();
}

// ==================== ФИНАЛ ====================
function renderFinalScreen() {
  const total = appState.order.length;
  const percent = total ? Math.round((appState.correct / total) * 100) : 0;
  const rating = getRating(percent);

  progressLabelEl.textContent = `Вопрос ${total} из ${total}`;
  progressPercentEl.textContent = "100%";
  progressBarEl.style.width = "100%";

  screen.innerHTML = `
    <section class="final-screen">
      <div>
        <p class="eyebrow">Уровень ${appState.level} пройден</p>
        <h2>Игра завершена</h2>
      </div>
      <p class="final-score">
        Правильных ответов: <strong>${appState.correct}</strong> из <strong>${total}</strong>.<br />
        Ошибок: <strong>${appState.wrong}</strong>.<br />
        Процент правильных: <strong>${percent}%</strong>.
      </p>
      <p class="rating">${rating}</p>
      <div class="actions" style="justify-content: center; flex-wrap: wrap;">
        <button class="primary-btn" id="restartBtn" type="button">Пройти уровень заново</button>
        <button class="primary-btn secondary" id="changeLevelBtn" type="button">Выбрать другой уровень</button>
      </div>
    </section>
  `;

  document.getElementById("restartBtn").addEventListener("click", () => {
    startLevel(appState.level);
  });
  document.getElementById("changeLevelBtn").addEventListener("click", startGame);
  animateScreen();
}

function renderErrorScreen() {
  screen.innerHTML = `
    <section class="final-screen">
      <h2>Нет данных для игры</h2>
      <p class="final-score">Файл <code>news.js</code> не загрузился или в нём нет карточек.</p>
    </section>
  `;
}

// ==================== СТАТИСТИКА ====================
function updateStats() {
  correctCountEl.textContent = String(appState.correct);
  wrongCountEl.textContent = String(appState.wrong);

  if (!appState.level) {
    progressLabelEl.textContent = "Выбор уровня";
    progressPercentEl.textContent = "0%";
    progressBarEl.style.width = "0%";
    return;
  }

  const total = appState.order.length || 1;
  const shownIndex = Math.min(
    appState.index + (appState.answered ? 1 : 0),
    appState.order.length,
  );
  const progress = Math.round((shownIndex / total) * 100);

  progressLabelEl.textContent = `Вопрос ${Math.min(appState.index + 1, appState.order.length)} из ${appState.order.length}`;
  progressPercentEl.textContent = `${progress}%`;
  progressBarEl.style.width = `${progress}%`;
}

// ==================== ПРАВИЛА ИГРЫ ====================
const rulesBtn = document.getElementById("rulesBtn");
const rulesModal = document.getElementById("rulesModal");
const rulesClose = document.getElementById("rulesClose");
const rulesStart = document.getElementById("rulesStart");

function openRules() {
  if (rulesModal) rulesModal.classList.remove("hidden");
}

function closeRules() {
  if (rulesModal) rulesModal.classList.add("hidden");
}

if (rulesBtn) rulesBtn.addEventListener("click", openRules);
if (rulesClose) rulesClose.addEventListener("click", closeRules);
if (rulesStart) rulesStart.addEventListener("click", closeRules);

if (rulesModal) {
  rulesModal.addEventListener("click", (event) => {
    if (event.target === rulesModal) closeRules();
  });
}

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    rulesModal &&
    !rulesModal.classList.contains("hidden")
  ) {
    closeRules();
  }
});

// ==================== СТАРТ ====================
document.addEventListener("DOMContentLoaded", startGame);