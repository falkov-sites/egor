/* ============================================================
   СОСТОЯНИЕ
   ============================================================ */
const appState = {
  gradeId: null,
  grade: null,
  tab: "tasks",
  taskIndex: 0,
  selected: new Set(),
  checked: false,
  correct: 0,
  wrong: 0,
  answersDone: new Set(),
  topicStats: {},
  wrongStreak: 0,
  isTrainerMode: false,
};

/* ============================================================
   НАЗВАНИЯ ТЕМ
   ============================================================ */
const TOPIC_NAMES = {
  style: "Стиль текста",
  type: "Тип речи",
  lexics: "Лексика и тропы",
  morph: "Морфология",
  syntax: "Синтаксис",
};
const TOPIC_ORDER = ["style", "type", "lexics", "morph", "syntax"];

/* ============================================================
   DOM
   ============================================================ */
const screenEl = document.getElementById("screen");
const sidebarEl = document.getElementById("sidebar");
const gradeTabsEl = document.getElementById("gradeTabs");
const correctCountEl = document.getElementById("correctCount");
const wrongCountEl = document.getElementById("wrongCount");
const progressLabelEl = document.getElementById("progressLabel");
const progressPercentEl = document.getElementById("progressPercent");
const progressBarEl = document.getElementById("progressBar");
const rulesModal = document.getElementById("rulesModal");
const rulesBtn = document.getElementById("rulesBtn");
const modalClose = document.getElementById("modalClose");
const modalOk = document.getElementById("modalOk");
const themeBtn = document.getElementById("themeBtn");
const resetBtn = document.getElementById("resetBtn");
const diaryBtn = document.getElementById("diaryBtn");
const hintModal = document.getElementById("hintModal");
const hintClose = document.getElementById("hintClose");
const hintOkBtn = document.getElementById("hintOkBtn");
const hintTheoryBtn = document.getElementById("hintTheoryBtn");
const errorModal = document.getElementById("errorModal");
const errorClose = document.getElementById("errorClose");
const errorBody = document.getElementById("errorBody");

/* ============================================================
   ТЕМА
   ============================================================ */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeBtn.textContent = theme === "dark" ? "🌙" : "☀️";
  themeBtn.title = theme === "dark" ? "Светлая тема" : "Тёмная тема";
  localStorage.setItem("ege3_theme", theme);
}
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
}
const savedTheme = localStorage.getItem("ege3_theme") || "light";
applyTheme(savedTheme);
themeBtn.addEventListener("click", toggleTheme);

/* ============================================================
   LOCALSTORAGE — ПРОГРЕСС
   ============================================================ */
function loadProgressAll() {
  try { return JSON.parse(localStorage.getItem("ege3_progress") || "{}"); }
  catch { return {}; }
}
function saveProgress() {
  if (!appState.gradeId || appState.isTrainerMode) return;
  const all = loadProgressAll();
  all[appState.gradeId] = {
    taskIndex: appState.taskIndex,
    correct: appState.correct,
    wrong: appState.wrong,
    answersDone: [...appState.answersDone],
    topicStats: appState.topicStats,
  };
  localStorage.setItem("ege3_progress", JSON.stringify(all));
  updateGradeTabsProgress();
}
function loadProgress(gradeId) { return loadProgressAll()[gradeId] || null; }

function clearAllProgress() {
  localStorage.removeItem("ege3_progress");
  if (appState.gradeId && !appState.isTrainerMode) {
    appState.taskIndex = 0;
    appState.correct = 0;
    appState.wrong = 0;
    appState.answersDone.clear();
    appState.topicStats = {};
    appState.wrongStreak = 0;
    updateGradeTabsProgress();
    renderTask();
    updateProgress();
    correctCountEl.textContent = "0";
    wrongCountEl.textContent = "0";
  }
}

/* ============================================================
   ДНЕВНИК ОШИБОК
   ============================================================ */
const ERROR_LOG_KEY = "ege3_error_log";
function loadErrorLog() {
  try { return JSON.parse(localStorage.getItem(ERROR_LOG_KEY) || "[]"); }
  catch { return []; }
}
function saveErrorLog(log) {
  localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(log));
}
function appendErrors(entries) {
  const log = loadErrorLog();
  log.push(...entries);
  if (log.length > 500) log.splice(0, log.length - 500);
  saveErrorLog(log);
}
function clearErrorLog() { localStorage.removeItem(ERROR_LOG_KEY); }

/* ============================================================
   УТИЛИТЫ
   ============================================================ */
function escapeHtml(v) {
  return String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function getGrade(id) { return window.EGE_DATA.grades.find((g) => g.id === id); }

function analyzeStatement(stmtText) {
  const tags = [];
  const t = stmtText.toLowerCase();
  if (/стил[ья]|публицист|художествен|научн[оы]|разговорн|официально-делов|канцеляр/.test(t)) tags.push("style");
  if (/тип речи|повествовани|описани|рассуждени|события в их временной/.test(t)) tags.push("type");
  if (/термин|лексик|эпитет|метафор|сравнени|уменьшительн|синоним|антоним|устаревш|просторечн|разговорн[ыо][ех]|жаргон|книжн/.test(t)) tags.push("lexics");
  if (/глагол|существительн|прилагательн|морфолог|настоящего времени|прошедшего времени|инфинитив|причастие|деепричастие|местоимени/.test(t)) tags.push("morph");
  if (/синтаксис|предложени|обособлен|вводн[ыо]|вставн|неполн|сложн|однородн|восклицательн|вопросительн|побудительн/.test(t)) tags.push("syntax");
  return tags;
}

/* ============================================================
   МОДАЛКИ
   ============================================================ */
function openRules() { rulesModal.classList.remove("hidden"); }
function closeRules() { rulesModal.classList.add("hidden"); }
rulesBtn.addEventListener("click", openRules);
modalClose.addEventListener("click", closeRules);
modalOk.addEventListener("click", closeRules);
rulesModal.addEventListener("click", (e) => { if (e.target === rulesModal) closeRules(); });

function openHint() { hintModal.classList.remove("hidden"); }
function closeHint() { hintModal.classList.add("hidden"); }
hintClose.addEventListener("click", closeHint);
hintOkBtn.addEventListener("click", closeHint);
hintTheoryBtn.addEventListener("click", () => {
  closeHint();
  if (appState.grade && appState.grade.theory) {
    appState.tab = "theory";
    renderSidebar();
    renderContent();
  }
});
hintModal.addEventListener("click", (e) => { if (e.target === hintModal) closeHint(); });

function openErrorDiary() { renderErrorDiary(); errorModal.classList.remove("hidden"); }
function closeErrorDiary() { errorModal.classList.add("hidden"); }
diaryBtn.addEventListener("click", openErrorDiary);
errorClose.addEventListener("click", closeErrorDiary);
errorModal.addEventListener("click", (e) => { if (e.target === errorModal) closeErrorDiary(); });

/* ============================================================
   ГОРЯЧИЕ КЛАВИШИ
   ============================================================ */
document.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;

  if (e.key === "Escape") {
    if (!rulesModal.classList.contains("hidden")) { closeRules(); return; }
    if (!hintModal.classList.contains("hidden")) { closeHint(); return; }
    if (!errorModal.classList.contains("hidden")) { closeErrorDiary(); return; }
    return;
  }

  if (e.key === "Enter") {
    if (appState.tab !== "tasks") return;
    const nextBtn = document.getElementById("nextBtn");
    if (nextBtn && nextBtn.offsetParent !== null) {
      e.preventDefault();
      nextBtn.click();
      return;
    }
    const checkBtn = document.getElementById("checkBtn");
    if (checkBtn && !checkBtn.disabled) {
      e.preventDefault();
      checkBtn.click();
    }
    return;
  }

  if (/^[1-5]$/.test(e.key)) {
    if (appState.tab !== "tasks" || appState.checked) return;
    const num = Number(e.key);
    const btn = screenEl.querySelector(`.statement[data-num="${num}"]`);
    if (btn && !btn.disabled) {
      e.preventDefault();
      toggleStatement(btn);
    }
  }
});

/* ============================================================
   СБРОС
   ============================================================ */
resetBtn.addEventListener("click", () => {
  if (confirm("Сбросить прогресс по всем классам? Это действие нельзя отменить.")) {
    clearAllProgress();
    renderGradeSelect();
  }
});

/* ============================================================
   ВЫБОР КЛАССА
   ============================================================ */
function renderGradeSelect() {
  appState.gradeId = null;
  appState.grade = null;
  appState.tab = "tasks";
  appState.taskIndex = 0;
  appState.selected.clear();
  appState.checked = false;
  appState.correct = 0;
  appState.wrong = 0;
  appState.answersDone.clear();
  appState.topicStats = {};
  appState.wrongStreak = 0;
  appState.isTrainerMode = false;

  sidebarEl.innerHTML = "";
  progressLabelEl.textContent = "Выбор класса";
  progressPercentEl.textContent = "0%";
  progressBarEl.style.width = "0%";
  correctCountEl.textContent = "0";
  wrongCountEl.textContent = "0";

  renderGradeTabs();

  const weakInfo = getWeakTopicsInfo();

  screenEl.innerHTML = `
    <div class="doc">
      <h3>Выбери класс</h3>
      <p>Нажми на одну из вкладок сверху — и загрузится свой набор текстов и заданий.</p>

      ${weakInfo.weakTopics.length ? `
        <div class="weak-trainer-block">
          <div class="weak-trainer-icon">🎯</div>
          <div class="weak-trainer-content">
            <h4>Тренажёр слабых тем</h4>
            <p>Ты ошибаешься чаще всего в этих темах:</p>
            <div class="weak-trainer-tags">
              ${weakInfo.weakTopics.map(t => {
                const s = weakInfo.stats[t];
                const pct = Math.round((s.correct / s.total) * 100);
                return `<span class="weak-tag">${TOPIC_NAMES[t]} — ${pct}%</span>`;
              }).join("")}
            </div>
            <p style="color:var(--muted);font-size:.92rem;">
              Собрано заданий для тренировки: <b>${weakInfo.tasks.length}</b>
            </p>
            <button class="primary-btn gold" id="startWeakTrainerBtn" type="button">Запустить тренажёр</button>
          </div>
        </div>
      ` : ""}

      <div class="tip">
        <b>В конце каждого класса</b> ты увидишь отчёт по темам: где сильнее, где стоит повторить.
      </div>

      <div class="hotkeys-hint">
        <b>⌨ Горячие клавиши:</b>
        <span><kbd>1</kbd>–<kbd>5</kbd> — выбрать утверждение</span>
        <span><kbd>Enter</kbd> — проверить / далее</span>
        <span><kbd>Esc</kbd> — закрыть окно</span>
      </div>
    </div>
  `;

  const trainerBtn = document.getElementById("startWeakTrainerBtn");
  if (trainerBtn) trainerBtn.addEventListener("click", startWeakTrainer);
}

function renderGradeTabs() {
  const all = loadProgressAll();
  gradeTabsEl.innerHTML = window.EGE_DATA.grades
    .map((g) => {
      const total = g.tasks.length;
      const done = all[g.id]?.answersDone?.length || 0;
      const isComplete = done >= total;
      const progressText = done > 0
        ? `${done} из ${total}${isComplete ? " ✓" : ""}`
        : `${total} заданий`;
      const isActive = appState.gradeId === g.id;
      return `
        <button class="grade-tab ${isActive ? "active" : ""}" data-grade="${g.id}" type="button">
          <span class="grade-name">${g.name}</span>
          <span class="grade-progress">${progressText}</span>
        </button>
      `;
    })
    .join("");

  gradeTabsEl.querySelectorAll(".grade-tab").forEach((btn) => {
    btn.addEventListener("click", () => selectGrade(btn.dataset.grade));
  });
}

function updateGradeTabsProgress() { renderGradeTabs(); }

function selectGrade(gradeId, { restore = true } = {}) {
  const grade = getGrade(gradeId);
  if (!grade) return;

  appState.isTrainerMode = false;
  appState.gradeId = gradeId;
  appState.grade = grade;
  appState.tab = "tasks";
  appState.wrongStreak = 0;

  const saved = restore ? loadProgress(gradeId) : null;
  if (saved && saved.taskIndex < grade.tasks.length) {
    appState.taskIndex = saved.taskIndex;
    appState.correct = saved.correct;
    appState.wrong = saved.wrong;
    appState.answersDone = new Set(saved.answersDone);
    appState.topicStats = saved.topicStats || {};
  } else {
    appState.taskIndex = 0;
    appState.correct = 0;
    appState.wrong = 0;
    appState.answersDone.clear();
    appState.topicStats = {};
  }

  appState.selected.clear();
  appState.checked = false;

  renderGradeTabs();
  correctCountEl.textContent = String(appState.correct);
  wrongCountEl.textContent = String(appState.wrong);

  renderSidebar();
  renderContent();
  updateProgress();
}

/* ============================================================
   ТРЕНАЖЁР СЛАБЫХ ТЕМ
   ============================================================ */
function getWeakTopicsInfo() {
  const all = loadProgressAll();
  const aggregated = {};

  Object.values(all).forEach((g) => {
    if (!g.topicStats) return;
    Object.entries(g.topicStats).forEach(([tag, s]) => {
      if (!TOPIC_ORDER.includes(tag)) return;
      if (!aggregated[tag]) aggregated[tag] = { correct: 0, total: 0 };
      aggregated[tag].correct += s.correct;
      aggregated[tag].total += s.total;
    });
  });

  const weakTopics = Object.entries(aggregated)
    .filter(([, s]) => s.total >= 2 && (s.correct / s.total) < 0.7)
    .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))
    .map(([tag]) => tag);

  if (!weakTopics.length) {
    return { tasks: [], weakTopics: [], stats: aggregated };
  }

  const seen = new Set();
  const tasks = [];

  window.EGE_DATA.grades.forEach((grade) => {
    grade.tasks.forEach((task) => {
      if (seen.has(task.id)) return;
      const hasWeak = task.statements.some((s) => {
        const tags = analyzeStatement(s.text);
        return tags.some((t) => weakTopics.includes(t));
      });
      if (hasWeak) {
        seen.add(task.id);
        tasks.push({ ...task, __gradeName: grade.name });
      }
    });
  });

  return { tasks, weakTopics, stats: aggregated };
}

function startWeakTrainer() {
  const { tasks, weakTopics } = getWeakTopicsInfo();
  if (!tasks.length) {
    alert("Слабых тем пока нет. Сначала пройди несколько заданий.");
    return;
  }

  const shuffled = tasks.slice().sort(() => Math.random() - 0.5);

  const syntheticGrade = {
    id: "__trainer__",
    name: "🎯 Тренажёр слабых тем",
    theory: `
      <div class="doc">
        <h3>Тренажёр слабых тем</h3>
        <p>Этот режим собирает задания только по темам, где ты чаще всего ошибался.</p>
        <p><b>Слабые темы:</b></p>
        <ul>
          ${weakTopics.map(t => `<li>${TOPIC_NAMES[t]}</li>`).join("")}
        </ul>
        <div class="tip">
          <b>Совет:</b> перед прохождением загляни в теорию обычного класса, чтобы освежить знания.
        </div>
      </div>
    `,
    lifehack: null,
    tasks: shuffled,
    __isTrainer: true,
  };

  appState.gradeId = syntheticGrade.id;
  appState.grade = syntheticGrade;
  appState.tab = "tasks";
  appState.taskIndex = 0;
  appState.selected.clear();
  appState.checked = false;
  appState.correct = 0;
  appState.wrong = 0;
  appState.answersDone.clear();
  appState.topicStats = {};
  appState.wrongStreak = 0;
  appState.isTrainerMode = true;

  correctCountEl.textContent = "0";
  wrongCountEl.textContent = "0";

  renderGradeTabs();
  renderSidebar();
  renderContent();
  updateProgress();
}

function exitTrainer() {
  appState.isTrainerMode = false;
  renderGradeSelect();
}

/* ============================================================
   БОКОВАЯ ПАНЕЛЬ
   ============================================================ */
function renderSidebar() {
  if (!appState.grade) return;
  const hasLifehack = Boolean(appState.grade.lifehack);
  const isTrainer = appState.isTrainerMode;

  sidebarEl.innerHTML = `
    <nav class="side-nav">
      <button class="side-btn ${appState.tab === "tasks" ? "active" : ""}" data-tab="tasks" type="button">Задания</button>
      ${!isTrainer ? `<button class="side-btn ${appState.tab === "theory" ? "active" : ""}" data-tab="theory" type="button">Теория</button>` : ""}
      ${!isTrainer && hasLifehack ? `<button class="side-btn ${appState.tab === "lifehack" ? "active" : ""}" data-tab="lifehack" type="button">Лайфхак</button>` : ""}
      ${isTrainer ? `<button class="side-btn trainer-exit" id="exitTrainerBtn" type="button">← Выйти из тренажёра</button>` : ""}
    </nav>
  `;

  sidebarEl.querySelectorAll(".side-btn").forEach((btn) => {
    if (btn.id === "exitTrainerBtn") {
      btn.addEventListener("click", exitTrainer);
      return;
    }
    btn.addEventListener("click", () => {
      appState.tab = btn.dataset.tab;
      renderSidebar();
      renderContent();
    });
  });
}

/* ============================================================
   КОНТЕНТ
   ============================================================ */
function renderContent() {
  if (appState.tab === "theory" && appState.grade.theory) return renderDoc(appState.grade.theory);
  if (appState.tab === "lifehack" && appState.grade.lifehack) return renderDoc(appState.grade.lifehack);
  return renderTask();
}
function renderDoc(html) { screenEl.innerHTML = html; }

/* ============================================================
   ЗАДАНИЕ
   ============================================================ */
function renderTask() {
  const grade = appState.grade;
  if (!grade) return;

  const task = grade.tasks[appState.taskIndex];
  if (!task) return renderFinal();

  appState.selected.clear();
  appState.checked = false;

  const posText = `Задание ${appState.taskIndex + 1} из ${grade.tasks.length}`;
  const isTrainer = appState.isTrainerMode;
  const fromGrade = task.__gradeName ? ` · ${task.__gradeName}` : "";

  screenEl.innerHTML = `
    <div class="task">
      <div>
        <span class="task-pos">${posText}${isTrainer ? fromGrade : ""}</span>
        <h2 class="task-title">${escapeHtml(task.title)}</h2>
      </div>

      <div class="text-fragment" id="textFragment">${escapeHtml(task.text)}</div>

      <p class="task-instruction">Укажите варианты ответов, в которых даны верные характеристики фрагмента текста. Запишите номера этих ответов.</p>

      <div class="statements" id="statements">
        ${task.statements.map((s) => `
          <button class="statement" data-num="${s.num}" type="button">
            <span class="stmt-num">${s.num}</span>
            <span class="stmt-text">${escapeHtml(s.text)}</span>
          </button>
        `).join("")}
      </div>

      <p class="hotkey-inline-hint">💡 <kbd>1</kbd>–<kbd>5</kbd> — выбрать, <kbd>Enter</kbd> — проверить</p>

      <div class="task-actions">
        <button class="primary-btn" id="checkBtn" type="button" disabled>Проверить</button>
      </div>

      <div class="breakdown hidden" id="breakdown"></div>
    </div>
  `;

  screenEl.querySelectorAll(".statement").forEach((btn) => {
    btn.addEventListener("click", () => toggleStatement(btn));
  });

  document.getElementById("checkBtn").addEventListener("click", checkAnswer);
}

function toggleStatement(btn) {
  if (appState.checked) return;
  const num = Number(btn.dataset.num);
  if (appState.selected.has(num)) {
    appState.selected.delete(num);
    btn.classList.remove("selected");
  } else {
    appState.selected.add(num);
    btn.classList.add("selected");
  }
  updateCheckButtonState();
}

function updateCheckButtonState() {
  const checkBtn = document.getElementById("checkBtn");
  if (!checkBtn) return;
  checkBtn.disabled = appState.selected.size === 0 || appState.checked;
}

/* ============================================================
   ПРОВЕРКА
   ============================================================ */
function checkAnswer() {
  if (appState.checked) return;
  if (appState.selected.size === 0) return;
  appState.checked = true;

  const task = appState.grade.tasks[appState.taskIndex];
  const selected = appState.selected;
  const correctSet = new Set(task.statements.filter((s) => s.correct).map((s) => s.num));

  let fullyCorrect = true;
  correctSet.forEach((n) => { if (!selected.has(n)) fullyCorrect = false; });
  selected.forEach((n) => { if (!correctSet.has(n)) fullyCorrect = false; });

  if (fullyCorrect) {
    appState.correct += 1;
    // Верный ответ — счётчик ошибок подряд сбрасывается
    appState.wrongStreak = 0;
  } else {
    appState.wrong += 1;
    appState.wrongStreak += 1;

    // Каждые 3 ошибки подряд — показываем модалку
    // (на 3-й, 6-й, 9-й и т.д.)
    if (appState.wrongStreak % 3 === 0) {
      const streak = appState.wrongStreak;
      setTimeout(() => {
        // Обновляем текст модалки в зависимости от streak
        const titleEl = hintModal.querySelector(".modal-body p b");
        if (titleEl) {
          titleEl.textContent = streak >= 6
            ? streak + " ошибок подряд!"
            : "Три ошибки подряд.";
        }
        openHint();
      }, 600);
    }

    const errors = [];
    task.statements.forEach((s) => {
      const isUserRight = s.correct === selected.has(s.num);
      if (!isUserRight) {
        errors.push({
          gradeId: appState.gradeId,
          gradeName: appState.isTrainerMode ? "Тренажёр" : appState.grade.name,
          taskId: task.id,
          taskTitle: task.title,
          stmtNum: s.num,
          stmtText: s.text,
          why: s.why,
          timestamp: Date.now(),
        });
      }
    });
    if (errors.length) appendErrors(errors);
  }

  correctCountEl.textContent = String(appState.correct);
  wrongCountEl.textContent = String(appState.wrong);

  // Статистика по темам
  task.statements.forEach((s) => {
    const isUserRight = s.correct === selected.has(s.num);
    const tags = analyzeStatement(s.text);
    tags.forEach((tag) => {
      if (!appState.topicStats[tag]) appState.topicStats[tag] = { correct: 0, total: 0 };
      appState.topicStats[tag].total += 1;
      if (isUserRight) appState.topicStats[tag].correct += 1;
    });
  });

  // Подсветка утверждений
  screenEl.querySelectorAll(".statement").forEach((btn) => {
    const num = Number(btn.dataset.num);
    const isCorrect = correctSet.has(num);
    const isSelected = selected.has(num);
    btn.classList.remove("selected");
    btn.disabled = true;
    if (isSelected && isCorrect) btn.classList.add("correct");
    else if (isSelected && !isCorrect) btn.classList.add("wrong");
    else if (!isSelected && isCorrect) btn.classList.add("missed");
  });

  const checkBtn = document.getElementById("checkBtn");
  if (checkBtn) checkBtn.disabled = true;

  const bd = document.getElementById("breakdown");
  bd.classList.remove("hidden");

  bd.innerHTML = `
    <h3>
      ${fullyCorrect ? "✔ Верно!" : "✖ Есть ошибки."} Разбор утверждений
      <span class="bd-hint">нажми на пункт — раскроется объяснение</span>
    </h3>

    ${task.statements.map((s) => {
      const cls = s.correct ? "ok" : "no";
      const icon = s.correct ? "✔" : "✖";
      return `
        <div class="bd-item ${cls} collapsed" data-bdnum="${s.num}" role="button" tabindex="0">
          <div class="bd-item-head">
            <span class="bd-icon">${icon}</span>
            <span class="bd-item-text"><b>${s.num}.</b> ${s.correct ? "Верное утверждение." : "Неверное утверждение."}</span>
            <span class="bd-toggle">+</span>
          </div>
          <div class="bd-why">${escapeHtml(s.why)}</div>
        </div>
      `;
    }).join("")}

    <div class="bd-item bd-summary">
      <div><b>${task.summary}</b></div>
    </div>

    <div class="task-actions">
      <button class="primary-btn gold" id="nextBtn" type="button">
        ${appState.taskIndex + 1 < appState.grade.tasks.length ? "Следующее задание" : "Итоги"}
      </button>
    </div>
  `;

  bd.querySelectorAll(".bd-item[data-bdnum]").forEach((item) => {
    const toggle = () => { item.classList.toggle("collapsed"); };
    item.addEventListener("click", toggle);
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  document.getElementById("nextBtn").addEventListener("click", () => {
    appState.answersDone.add(appState.taskIndex);
    appState.taskIndex += 1;
    saveProgress();
    updateProgress();
    if (appState.taskIndex >= appState.grade.tasks.length) {
      renderFinal();
    } else {
      renderTask();
    }
  });

  updateProgress(true);
}

/* ============================================================
   ПРОГРЕСС
   ============================================================ */
function updateProgress(afterCheck = false) {
  if (!appState.grade) {
    progressLabelEl.textContent = "Выбор класса";
    progressPercentEl.textContent = "0%";
    progressBarEl.style.width = "0%";
    return;
  }
  const total = appState.grade.tasks.length;
  const done = appState.answersDone.size + (afterCheck ? 1 : 0);
  const shown = Math.min(done, total);
  const pct = Math.round((shown / total) * 100);

  progressLabelEl.textContent = `Задание ${Math.min(appState.taskIndex + 1, total)} из ${total}`;
  progressPercentEl.textContent = `${pct}%`;
  progressBarEl.style.width = `${pct}%`;
}

/* ============================================================
   СТАТИСТИКА ПО ТЕМАМ
   ============================================================ */
function buildTopicStatsHTML() {
  const entries = TOPIC_ORDER
    .filter((tag) => appState.topicStats[tag] && appState.topicStats[tag].total > 0)
    .map((tag) => ({ tag, ...appState.topicStats[tag] }));

  const totalTasks = appState.grade.tasks.length;
  const totalCorrect = appState.correct;
  const totalPct = totalTasks ? Math.round((totalCorrect / totalTasks) * 100) : 0;

  let totalColorClass = "tag-mid";
  let totalNote = "Уверенно";
  if (totalPct >= 80) { totalColorClass = "tag-good"; totalNote = "Отлично"; }
  else if (totalPct < 50) { totalColorClass = "tag-bad"; totalNote = "Стоит повторить"; }

  const rows = entries.map((e) => {
    const pct = Math.round((e.correct / e.total) * 100);
    let colorClass = "tag-mid";
    let note = "Уверенно";
    if (pct >= 80) { colorClass = "tag-good"; note = "Отлично"; }
    else if (pct < 50) { colorClass = "tag-bad"; note = "Стоит повторить"; }
    return `
      <tr>
        <td class="tag-name">${TOPIC_NAMES[e.tag] || e.tag}</td>
        <td class="tag-bar-cell"><div class="tag-bar"><div class="tag-bar-inner" style="width:${pct}%"></div></div></td>
        <td class="${colorClass}">${pct}%</td>
        <td style="color:var(--muted);font-size:0.88rem;">${e.correct} из ${e.total}</td>
        <td class="tag-note">${note}</td>
      </tr>
    `;
  }).join("");

  const totalRow = `
    <tr style="background:var(--yellow-soft);">
      <td class="tag-name" style="font-weight:800;color:var(--yellow);">🏆 Итоговый процент</td>
      <td class="tag-bar-cell"><div class="tag-bar"><div class="tag-bar-inner" style="width:${totalPct}%"></div></div></td>
      <td class="${totalColorClass}" style="font-size:1.05rem;">${totalPct}%</td>
      <td style="color:var(--muted);font-size:0.88rem;">${totalCorrect} из ${totalTasks}</td>
      <td class="tag-note" style="font-weight:700;">${totalNote}</td>
    </tr>
  `;

  return `
    <p class="stats-block-title">📊 Статистика по темам</p>
    <table class="topic-stats">
      <thead><tr><th>Тема</th><th>Прогресс</th><th>%</th><th>Верно</th><th>Оценка</th></tr></thead>
      <tbody>${rows}${totalRow}</tbody>
    </table>
  `;
}

/* ============================================================
   ФИНАЛ
   ============================================================ */
function renderFinal() {
  const total = appState.grade.tasks.length;
  const pct = total ? Math.round((appState.correct / total) * 100) : 0;
  const rating =
    pct >= 90 ? "Эксперт задания 3" :
    pct >= 70 ? "Уверенный уровень" :
    pct >= 50 ? "Есть над чем поработать" :
    pct >= 30 ? "Слабо, повтори теорию" :
                "Начни с теории заново";

  progressLabelEl.textContent = `Задание ${total} из ${total}`;
  progressPercentEl.textContent = "100%";
  progressBarEl.style.width = "100%";

  const isTrainer = appState.isTrainerMode;
  sidebarEl.innerHTML = "";

  screenEl.innerHTML = `
    <div class="final">
      <h2>${isTrainer ? "Тренажёр пройден" : "Игра завершена"}</h2>
      <p class="final-score">
        Верных ответов: <b>${appState.correct}</b> из <b>${total}</b><br>
        Ошибок: <b>${appState.wrong}</b><br>
        Процент: <b>${pct}%</b>
      </p>
      <p class="final-score" style="color:var(--neon);font-weight:800;">${rating}</p>

      ${buildTopicStatsHTML()}

      <div class="task-actions" style="margin-top:10px;flex-wrap:wrap;justify-content:center;">
        <button class="primary-btn" id="retryBtn" type="button">Пройти заново</button>
        ${isTrainer
          ? `<button class="primary-btn gold" id="changeGradeBtn" type="button">К выбору класса</button>`
          : `<button class="primary-btn gold" id="changeGradeBtn" type="button">Сменить класс</button>`}
        <button class="rules-btn" id="finalDiaryBtn" type="button">📝 Дневник ошибок</button>
      </div>
    </div>
  `;

  document.getElementById("retryBtn").addEventListener("click", () => {
    if (isTrainer) startWeakTrainer();
    else selectGrade(appState.gradeId, { restore: false });
  });
  document.getElementById("changeGradeBtn").addEventListener("click", renderGradeSelect);
  document.getElementById("finalDiaryBtn").addEventListener("click", openErrorDiary);
}

/* ============================================================
   ДНЕВНИК ОШИБОК — рендер
   ============================================================ */
function renderErrorDiary() {
  const log = loadErrorLog();
  if (!log.length) {
    errorBody.innerHTML = `
      <div class="error-empty">
        <div class="error-empty-icon">🎉</div>
        <p>Ошибок пока нет. Отличная работа!</p>
      </div>
    `;
    return;
  }

  const byGrade = {};
  log.forEach((e) => {
    const key = e.gradeName || "Другое";
    if (!byGrade[key]) byGrade[key] = [];
    byGrade[key].push(e);
  });

  let html = `<p class="error-diary-intro">Всего записей: <b>${log.length}</b>. Клик на карточку — раскрыть объяснение.</p>`;

  Object.entries(byGrade).forEach(([gradeName, items]) => {
    const sorted = items.slice().sort((a, b) => b.timestamp - a.timestamp);
    html += `<h3 class="error-diary-grade">${escapeHtml(gradeName)} <span class="error-diary-count">${items.length}</span></h3>`;
    html += `<div class="error-list">`;
    sorted.slice(0, 100).forEach((e) => {
      html += `
        <div class="error-item collapsed">
          <div class="error-item-head">
            <span class="error-item-task">${escapeHtml(e.taskTitle)}</span>
            <span class="error-item-num">Утв. ${e.stmtNum}</span>
            <span class="error-item-toggle">+</span>
          </div>
          <div class="error-item-stmt">${escapeHtml(e.stmtText)}</div>
          <div class="error-item-why">${escapeHtml(e.why)}</div>
        </div>
      `;
    });
    html += `</div>`;
  });

  html += `
    <div class="modal-actions">
      <button class="primary-btn danger" id="clearErrorLogBtn" type="button">Очистить дневник</button>
    </div>
  `;

  errorBody.innerHTML = html;

  errorBody.querySelectorAll(".error-item").forEach((item) => {
    item.addEventListener("click", (ev) => {
      if (ev.target.id === "clearErrorLogBtn") return;
      item.classList.toggle("collapsed");
    });
  });

  const clearBtn = document.getElementById("clearErrorLogBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Очистить дневник ошибок? Это действие нельзя отменить.")) {
        clearErrorLog();
        renderErrorDiary();
      }
    });
  }
}

/* ============================================================
   СТАРТ
   ============================================================ */
document.addEventListener("DOMContentLoaded", renderGradeSelect);