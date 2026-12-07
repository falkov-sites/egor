(function () {
  'use strict';

  /* =========================================================
     DATA
     ========================================================= */
  const STORAGE_KEY = 'beeRating5v.v1';
  const MAX_ACHIEVEMENTS = 10;
  const MAX_PENALTIES = 5;
  const YEAR_START = '2026-12-04';
  const YEAR_END = '2027-05-28';

  // Однократно обнуляем страницу достижений, сохраняя штрафы и посещаемость.
  // Повторно данные не очищаются: после первого запуска отметка сохраняется.
  (function resetAchievementsOnce() {
    const resetKey = 'beeRating5v.achievementsReset.2026-12-06';
    try {
      if (localStorage.getItem(resetKey)) return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && typeof saved === 'object') {
          if (saved.achievements && typeof saved.achievements === 'object') {
            Object.keys(saved.achievements).forEach(function (studentId) {
              saved.achievements[studentId] = Array(MAX_ACHIEVEMENTS).fill(null);
            });
          }
          if (Array.isArray(saved.history)) {
            saved.history = saved.history.filter(function (event) {
              return !event || event.type !== 'achievement';
            });
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        }
      }
      localStorage.setItem(resetKey, '1');
    } catch (error) {
      console.warn('Не удалось обнулить достижения:', error);
    }
  })();

  const STUDENTS = [
    { id: 's01', fullName: 'Амоян Артур' },
    { id: 's02', fullName: 'Бережная Вера' },
    { id: 's03', fullName: 'Варлашин Максим' },
    { id: 's04', fullName: 'Григорьев Георгий' },
    { id: 's05', fullName: 'Гринемайер Алиса' },
    { id: 's06', fullName: 'Гусева Анастасия' },
    { id: 's07', fullName: 'Защихина София' },
    { id: 's08', fullName: 'Зеленщикова Анастасия' },
    { id: 's09', fullName: 'Иванов Григорий' },
    { id: 's10', fullName: 'Изолевский Илья' },
    { id: 's11', fullName: 'Кабаева Милана' },
    { id: 's12', fullName: 'Ляшенко Виктория' },
    { id: 's13', fullName: 'Михалкина Марья' },
    { id: 's14', fullName: 'Писарев Кирилл' },
    { id: 's15', fullName: 'Сафаров Абдулло' },
    { id: 's16', fullName: 'Свешникова Диана' },
    { id: 's17', fullName: 'Семёнова Дарья' },
    { id: 's18', fullName: 'Тарасова Дарья' },
    { id: 's19', fullName: 'Туровинина Алиса' },
    { id: 's20', fullName: 'Тютюнников Данил' },
    { id: 's21', fullName: 'Хамнуев Павел' },
    { id: 's22', fullName: 'Ширнина Алиса' }
  ];

  const MONTHS = [
    { key: '2026-12', label: 'Декабрь', short: 'дек' },
    { key: '2027-01', label: 'Январь', short: 'янв' },
    { key: '2027-02', label: 'Февраль', short: 'фев' },
    { key: '2027-03', label: 'Март', short: 'мар' },
    { key: '2027-04', label: 'Апрель', short: 'апр' },
    { key: '2027-05', label: 'Май', short: 'май' }
  ];

  const MONTH_SHORT = {
    '01': 'янв', '02': 'фев', '03': 'мар', '04': 'апр', '05': 'май', '06': 'июн',
    '07': 'июл', '08': 'авг', '09': 'сен', '10': 'окт', '11': 'ноя', '12': 'дек'
  };

  const ui = {
    tab: 'achievements',
    achSearch: '',
    achSort: 'list',
    penSearch: '',
    penSort: 'list',
    attendanceMonth: 'all'
  };

  let appState = null;
  let confirmResolver = null;
  let lastFocusedElement = null;
  let toastTimer = null;
  let toastUndoCallback = null;
  let storageAvailable = true;
  let appStarted = false;

  /* =========================================================
     HELPERS
     ========================================================= */
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function dateKeyFromDate(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function parseDateKey(key) {
    const parts = String(key).split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function todayKey() {
    return dateKeyFromDate(new Date());
  }

  function validDateKey(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    const d = parseDateKey(value);
    return !Number.isNaN(d.getTime()) && dateKeyFromDate(d) === value;
  }

  function isSchoolFriday(value) {
    if (!validDateKey(value) || value < YEAR_START || value > YEAR_END) return false;
    return parseDateKey(value).getDay() === 5;
  }

  function formatFullDate(key) {
    try {
      return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
        .format(parseDateKey(key));
    } catch (error) {
      return key;
    }
  }

  function formatShortDate(key) {
    const d = parseDateKey(key);
    return d.getDate() + ' ' + (MONTH_SHORT[pad2(d.getMonth() + 1)] || '');
  }

  function formatEventTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(d);
  }

  function initials(fullName) {
    const parts = String(fullName).trim().split(/\s+/);
    return ((parts[0] || '')[0] || '') + ((parts[1] || '')[0] || '');
  }

  function avatarClass(studentId) {
    const index = STUDENTS.findIndex((student) => student.id === studentId);
    return 'av-' + (Math.max(index, 0) % 4);
  }

  function normalizeText(value) {
    return String(value || '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim();
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function makeId(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function studentById(id) {
    return STUDENTS.find((student) => student.id === id) || null;
  }

  function countTrue(values) {
    return Array.isArray(values) ? values.filter(Boolean).length : 0;
  }

  function sumCounts(map) {
    return Object.keys(map || {}).reduce((sum, key) => sum + countTrue(map[key]), 0);
  }

  function scrollIntoViewIfNeeded(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > window.innerHeight - 20) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* =========================================================
     STATE
     ========================================================= */
  function generateSessions() {
    const sessions = [];
    const current = new Date(2026, 11, 4);
    const end = new Date(2027, 4, 28);
    while (current <= end) {
      if (current.getDay() === 5) {
        sessions.push({ date: dateKeyFromDate(current), custom: false });
      }
      current.setDate(current.getDate() + 1);
    }
    return sessions;
  }

  function createDefaultState() {
    const achievements = {};
    const penalties = {};
    STUDENTS.forEach((student) => {
      achievements[student.id] = Array(MAX_ACHIEVEMENTS).fill(null);
      penalties[student.id] = Array(MAX_PENALTIES).fill(null);
    });
    return {
      version: 1,
      achievements,
      penalties,
      attendance: {
        sessions: generateSessions(),
        marks: {}
      },
      history: []
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    const source = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) ? raw.data : raw;

    STUDENTS.forEach((student) => {
      const ach = source.achievements && source.achievements[student.id];
      const pen = source.penalties && source.penalties[student.id];
      base.achievements[student.id] = normalizeMarks(ach, MAX_ACHIEVEMENTS);
      base.penalties[student.id] = normalizeMarks(pen, MAX_PENALTIES);
    });

    let sessions = null;
    if (source.attendance && typeof source.attendance === 'object' && Array.isArray(source.attendance.sessions)) {
      const seen = new Set();
      sessions = [];
      source.attendance.sessions.forEach((item) => {
        const date = typeof item === 'string' ? item : (item && item.date);
        if (isSchoolFriday(date) && !seen.has(date)) {
          seen.add(date);
          sessions.push({ date: date, custom: Boolean(item && typeof item === 'object' && item.custom) });
        }
      });
      sessions.sort((a, b) => a.date.localeCompare(b.date));
    } else {
      sessions = generateSessions();
    }

    const marks = {};
    if (source.attendance && source.attendance.marks && typeof source.attendance.marks === 'object' && !Array.isArray(source.attendance.marks)) {
      sessions.forEach((session) => {
        const record = source.attendance.marks[session.date];
        if (!record || typeof record !== 'object' || Array.isArray(record)) return;
        const clean = {};
        STUDENTS.forEach((student) => {
          const value = record[student.id];
          if (value === 'absent' || value === 'present') clean[student.id] = value;
        });
        if (Object.keys(clean).length) marks[session.date] = clean;
      });
    }

    const history = [];
    const sessionDateSet = new Set(sessions.map((session) => session.date));
    if (Array.isArray(source.history)) {
      source.history.slice(0, 1000).forEach((event) => {
        if (!event || typeof event !== 'object') return;
        if (!['achievement', 'penalty', 'attendance'].includes(event.type)) return;
        if (!studentById(event.studentId)) return;
        const action = String(event.action || '');
        if (!action) return;
        if (event.type === 'attendance' && !sessionDateSet.has(event.date)) return;
        history.push({
          id: typeof event.id === 'string' ? event.id : makeId('evt'),
          type: event.type,
          studentId: event.studentId,
          action: action,
          index: Number.isInteger(event.index) ? event.index : null,
          date: validDateKey(event.date) ? event.date : null,
          at: typeof event.at === 'string' ? event.at : new Date().toISOString()
        });
      });
    }

    return {
      version: 1,
      achievements: base.achievements,
      penalties: base.penalties,
      attendance: { sessions: sessions, marks: marks },
      history: history
    };
  }

  function normalizeMarks(value, length) {
    const result = Array(length).fill(null);
    if (!Array.isArray(value)) return result;
    for (let index = 0; index < length; index += 1) {
      const item = value[index];
      if (item) result[index] = typeof item === 'string' ? item : new Date().toISOString();
    }
    return result;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch (error) {
      console.warn('Не удалось прочитать сохранённые данные:', error);
      return createDefaultState();
    }
  }

  function saveState(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      storageAvailable = true;
      setSaveStatus(true);
    } catch (error) {
      storageAvailable = false;
      console.warn('Не удалось сохранить данные:', error);
      setSaveStatus(false);
      if (!silent) {
        showToast('Не удалось сохранить данные в браузере. Проверьте настройки памяти.', { tone: 'warning' });
      }
    }
  }

  function setSaveStatus(ok) {
    const status = $('#saveStatus');
    const text = $('#saveStatusText');
    if (!status || !text) return;
    status.classList.toggle('is-error', !ok);
    text.textContent = ok ? 'Сохранено' : 'Не сохранено';
  }

  function addHistory(event) {
    appState.history.unshift(Object.assign({
      id: makeId('evt'),
      at: new Date().toISOString()
    }, event));
    if (appState.history.length > 800) {
      appState.history.length = 800;
    }
  }

  /* =========================================================
     CALCULATIONS
     ========================================================= */
  function achievementCount(studentId) {
    return countTrue(appState.achievements[studentId]);
  }

  function penaltyCount(studentId) {
    return countTrue(appState.penalties[studentId]);
  }

  function totalAchievements() {
    return sumCounts(appState.achievements);
  }

  function totalPenalties() {
    return sumCounts(appState.penalties);
  }

  function conductedSessions() {
    const today = todayKey();
    return appState.attendance.sessions.filter((session) => session.date <= today);
  }

  function attendanceFor(studentId) {
    const conducted = conductedSessions();
    let absences = 0;
    const absentDates = [];
    conducted.forEach((session) => {
      const record = appState.attendance.marks[session.date];
      if (record && record[studentId] === 'absent') {
        absences += 1;
        absentDates.push(session.date);
      }
    });
    const total = conducted.length;
    const percent = total ? Math.round(((total - absences) / total) * 100) : null;
    return { conducted: total, absences: absences, percent: percent, absentDates: absentDates };
  }

  function totalAbsences() {
    return conductedSessions().reduce((sum, session) => {
      const record = appState.attendance.marks[session.date];
      if (!record) return sum;
      return sum + Object.keys(record).filter((studentId) => record[studentId] === 'absent').length;
    }, 0);
  }

  function classAttendancePercent() {
    const conducted = conductedSessions().length;
    if (!conducted) return null;
    const absences = totalAbsences();
    return Math.max(0, Math.round(((conducted * STUDENTS.length - absences) / (conducted * STUDENTS.length)) * 100));
  }

  function achievementRank(studentId) {
    const score = achievementCount(studentId);
    const better = STUDENTS.filter((student) => achievementCount(student.id) > score).length;
    return better + 1;
  }

  function updateStats() {
    const totalAch = totalAchievements();
    const totalPen = totalPenalties();
    const conducted = conductedSessions().length;
    const absences = totalAbsences();
    const statStudents = $('#statStudents');
    const statAchievements = $('#statAchievements');
    const statPenalties = $('#statPenalties');
    const statLessons = $('#statLessons');
    const statAbsences = $('#statAbsences');
    const badgeAchievements = $('#badgeAchievements');
    const badgePenalties = $('#badgePenalties');
    const badgeAttendance = $('#badgeAttendance');
    if (statStudents) statStudents.textContent = STUDENTS.length;
    if (statAchievements) statAchievements.textContent = totalAch;
    if (statPenalties) statPenalties.textContent = totalPen;
    if (statLessons) statLessons.textContent = conducted;
    if (statAbsences) statAbsences.textContent = absences;
    if (badgeAchievements) badgeAchievements.textContent = totalAch;
    if (badgePenalties) badgePenalties.textContent = totalPen;
    if (badgeAttendance) badgeAttendance.textContent = absences;
  }

  /* =========================================================
     TOAST / MODAL
     ========================================================= */
  function showToast(message, options) {
    const settings = Object.assign({ tone: 'default', undo: null, duration: 6000 }, options || {});
    const toast = $('#toast');
    const toastMessage = $('#toastMessage');
    const toastIcon = $('#toastIcon');
    const toastUndo = $('#toastUndo');
    if (!toast || !toastMessage) return;

    if (toastTimer) clearTimeout(toastTimer);
    toastUndoCallback = typeof settings.undo === 'function' ? settings.undo : null;
    toastMessage.textContent = message;
    toast.classList.toggle('is-warning', settings.tone === 'warning');
    toast.classList.add('is-visible');
    toastUndo.classList.toggle('hidden', !toastUndoCallback);

    if (settings.tone === 'warning') {
      toastIcon.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-warning"></use></svg>';
    } else {
      toastIcon.innerHTML = '<svg class="bee-mini" viewBox="0 0 64 64" aria-hidden="true"><use href="#bee-icon"></use></svg>';
    }

    toastTimer = setTimeout(hideToast, settings.duration);
  }

  function hideToast() {
    const toast = $('#toast');
    if (!toast) return;
    toast.classList.remove('is-visible', 'is-warning');
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastUndoCallback = null;
    const undo = $('#toastUndo');
    if (undo) undo.classList.add('hidden');
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    setTimeout(() => {
      const focused = modal.querySelector('[data-autofocus]') || modal.querySelector('.modal-close') || modal.querySelector('button, input');
      if (focused) focused.focus({ preventScroll: true });
    }, 30);
  }

  function closeModal(modalId, restoreFocus) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.is-open')) {
      document.body.classList.remove('modal-open');
    }
    if (restoreFocus !== false && lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      try { lastFocusedElement.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
      lastFocusedElement = null;
    }
  }

  function askConfirm(options) {
    return new Promise((resolve) => {
      const settings = Object.assign({
        title: 'Вы уверены?',
        message: 'Это действие нельзя отменить.',
        confirmText: 'Подтвердить',
        cancelText: 'Отмена',
        danger: true,
        eyebrow: 'Подтверждение'
      }, options || {});

      confirmResolver = resolve;
      const title = $('#confirmTitle');
      const message = $('#confirmMessage');
      const eyebrow = $('#confirmEyebrow');
      const ok = $('#confirmOk');
      const cancel = $('#confirmCancel');
      if (title) title.textContent = settings.title;
      if (message) message.textContent = settings.message;
      if (eyebrow) eyebrow.textContent = settings.eyebrow;
      if (ok) {
        ok.textContent = settings.confirmText;
        ok.className = 'btn ' + (settings.danger ? 'btn-danger' : 'btn-black');
      }
      if (cancel) cancel.textContent = settings.cancelText;
      openModal('confirmModal');
    });
  }

  function resolveConfirm(value) {
    if (!confirmResolver) {
      closeModal('confirmModal');
      return;
    }
    const resolver = confirmResolver;
    confirmResolver = null;
    closeModal('confirmModal');
    resolver(Boolean(value));
  }

  /* =========================================================
     VIEW RENDERING
     ========================================================= */
  function setTab(tab, options) {
    if (!['achievements', 'penalties', 'attendance'].includes(tab)) return;
    ui.tab = tab;
    $$('.tab-btn').forEach((button) => {
      const isActive = button.dataset.tab === tab;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-selected', String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });
    renderView();
    if (options && options.scroll) {
      const tabs = $('.tabs-shell');
      if (tabs) window.scrollTo({ top: tabs.offsetTop - 8, behavior: 'smooth' });
    }
  }

  function renderView() {
    if (ui.tab === 'achievements') renderAchievementsView();
    else if (ui.tab === 'penalties') renderPenaltiesView();
    else renderAttendanceView();
    updateStats();
  }

  function renderAchievementsView() {
    const view = $('#view');
    if (!view) return;
    const panel = $('#tabAchievements');
    if (panel) view.setAttribute('aria-labelledby', panel.id);
    view.innerHTML = [
      '<section class="panel-head">',
      '  <div>',
      '    <p class="eyebrow">Достижения · 2026/2027</p>',
      '    <h1>Пчёлы за успехи</h1>',
      '    <p>Нажмите на пчелу, чтобы отметить достижение ученика. Повторное нажатие снимает отметку — это удобно, если нужно исправить ошибку.</p>',
      '  </div>',
      '  <div class="head-stat">',
      '    <span class="head-stat-icon"><svg class="bee-mini" viewBox="0 0 64 64" aria-hidden="true"><use href="#bee-icon"></use></svg></span>',
      '    <div><strong id="headAchValue">' + totalAchievements() + '</strong><span>из 220 пчёл</span></div>',
      '  </div>',
      '</section>',
      '<div class="toolbar">',
      '  <label class="search-box" for="achSearch">',
      '    <svg class="icon" aria-hidden="true"><use href="#icon-search"></use></svg>',
      '    <input id="achSearch" type="search" autocomplete="off" placeholder="Поиск по имени или фамилии" value="' + escapeHTML(ui.achSearch) + '">',
      '    <button class="search-clear' + (ui.achSearch ? '' : ' hidden') + '" id="achClear" type="button" aria-label="Очистить поиск"><svg class="icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>',
      '  </label>',
      '  <label class="sort-box" for="achSort">',
      '    <svg class="icon" aria-hidden="true"><use href="#icon-sort"></use></svg>',
      '    <select id="achSort" aria-label="Сортировка достижений">',
      '      <option value="list"' + (ui.achSort === 'list' ? ' selected' : '') + '>По списку</option>',
      '      <option value="count-desc"' + (ui.achSort === 'count-desc' ? ' selected' : '') + '>Пчёлы: больше</option>',
      '      <option value="count-asc"' + (ui.achSort === 'count-asc' ? ' selected' : '') + '>Пчёлы: меньше</option>',
      '      <option value="name"' + (ui.achSort === 'name' ? ' selected' : '') + '>По имени</option>',
      '    </select>',
      '  </label>',
      '</div>',
      '<div class="result-meta"><span id="achVisibleMeta"></span><span class="hint-inline"><i></i> пустая пчела — достижение не отмечено</span></div>',
      '<div class="student-list" id="achList"></div>'
    ].join('');
    renderAchievementRows();
  }

  function renderPenaltiesView() {
    const view = $('#view');
    if (!view) return;
    const panel = $('#tabPenalties');
    if (panel) view.setAttribute('aria-labelledby', panel.id);
    view.innerHTML = [
      '<section class="panel-head">',
      '  <div>',
      '    <p class="eyebrow">Штрафы · учитываются отдельно</p>',
      '    <h1>Красные пчёлы</h1>',
      '    <p>Штрафы помогают заметить проблему, но не отнимают достижения. При пяти штрафах у ученика появляется предупреждение для учителя.</p>',
      '  </div>',
      '  <div class="head-stat">',
      '    <span class="head-stat-icon is-red"><svg class="icon" aria-hidden="true"><use href="#icon-warning"></use></svg></span>',
      '    <div><strong id="headPenValue">' + totalPenalties() + '</strong><span>из 110 штрафов</span></div>',
      '  </div>',
      '</section>',
      '<div class="toolbar">',
      '  <label class="search-box" for="penSearch">',
      '    <svg class="icon" aria-hidden="true"><use href="#icon-search"></use></svg>',
      '    <input id="penSearch" type="search" autocomplete="off" placeholder="Поиск по имени или фамилии" value="' + escapeHTML(ui.penSearch) + '">',
      '    <button class="search-clear' + (ui.penSearch ? '' : ' hidden') + '" id="penClear" type="button" aria-label="Очистить поиск"><svg class="icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>',
      '  </label>',
      '  <label class="sort-box" for="penSort">',
      '    <svg class="icon" aria-hidden="true"><use href="#icon-sort"></use></svg>',
      '    <select id="penSort" aria-label="Сортировка штрафов">',
      '      <option value="list"' + (ui.penSort === 'list' ? ' selected' : '') + '>По списку</option>',
      '      <option value="count-desc"' + (ui.penSort === 'count-desc' ? ' selected' : '') + '>Штрафы: больше</option>',
      '      <option value="count-asc"' + (ui.penSort === 'count-asc' ? ' selected' : '') + '>Штрафы: меньше</option>',
      '      <option value="name"' + (ui.penSort === 'name' ? ' selected' : '') + '>По имени</option>',
      '    </select>',
      '  </label>',
      '</div>',
      '<div class="result-meta"><span id="penVisibleMeta"></span><span class="hint-inline"><i></i> достижения и штрафы не пересекаются</span></div>',
      '<div class="student-list" id="penList"></div>'
    ].join('');
    renderPenaltyRows();
  }

  function listStudents(kind, search, sort) {
    const query = normalizeText(search);
    let list = STUDENTS.map((student, originalIndex) => ({
      student: student,
      originalIndex: originalIndex,
      score: kind === 'achievement' ? achievementCount(student.id) : penaltyCount(student.id)
    }));

    if (query) {
      list = list.filter((item) => normalizeText(item.student.fullName).includes(query));
    }

    if (sort === 'count-desc') {
      list.sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);
    } else if (sort === 'count-asc') {
      list.sort((a, b) => a.score - b.score || a.originalIndex - b.originalIndex);
    } else if (sort === 'name') {
      list.sort((a, b) => a.student.fullName.localeCompare(b.student.fullName, 'ru'));
    }

    return list;
  }

  function studentRowHTML(item, kind, displayIndex) {
    const student = item.student;
    const isAchievement = kind === 'achievement';
    const marks = isAchievement ? appState.achievements[student.id] : appState.penalties[student.id];
    const score = countTrue(marks);
    const max = isAchievement ? MAX_ACHIEVEMENTS : MAX_PENALTIES;
    const warning = !isAchievement && score >= MAX_PENALTIES;
    const avClass = avatarClass(student.id);
    const scoreClass = score ? ' has-score' : '';
    const warningClass = warning ? ' is-max' : '';
    const rowClass = warning ? ' is-warning' : '';
    const sub = warning ? 'Внимание: 5 штрафов' : (isAchievement ? 'Достижения' : 'Штрафы');
    const buttonLabel = isAchievement ? 'достижение' : 'штраф';

    const bees = marks.map((active, index) => {
      const label = student.fullName + ': ' + buttonLabel + ' ' + (index + 1) + ' из ' + max + ', ' + (active ? 'включено' : 'выключено');
      return '<button class="bee-btn' + (active ? ' is-active' : '') + (isAchievement ? '' : ' penalty') + '"' +
        ' type="button" data-kind="' + kind + '" data-student="' + student.id + '" data-index="' + index + '"' +
        ' aria-pressed="' + (active ? 'true' : 'false') + '" aria-label="' + escapeHTML(label) + '">' +
        '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#bee-icon"></use></svg></button>';
    }).join('');

    return '<article class="student-row' + rowClass + '" data-row-kind="' + kind + '" data-row-student="' + student.id + '">' +
      '<span class="row-number' + (score > 0 && displayIndex <= 3 ? ' is-top' : '') + '" aria-hidden="true">' + String(displayIndex).padStart(2, '0') + '</span>' +
      '<button class="student-identity" type="button" data-open-student="' + student.id + '" aria-label="Открыть карточку: ' + escapeHTML(student.fullName) + '">' +
        '<span class="avatar ' + avClass + '" aria-hidden="true">' + escapeHTML(initials(student.fullName)) + '</span>' +
        '<span class="identity-text"><span class="student-name">' + escapeHTML(student.fullName) + '</span><span class="student-sub">' + sub + '</span></span>' +
      '</button>' +
      '<span class="score-pill ' + (isAchievement ? 'achievement' : 'penalty') + scoreClass + warningClass + '" aria-label="' + score + ' из ' + max + '">' +
        '<strong data-row-score>' + score + '</strong><span>/' + max + '</span></span>' +
      '<div class="bee-grid ' + (isAchievement ? '' : 'penalty-grid') + '" role="group" aria-label="' + (isAchievement ? 'Достижения' : 'Штрафы') + ': ' + escapeHTML(student.fullName) + '">' + bees + '</div>' +
    '</article>';
  }

  function renderAchievementRows() {
    const list = $('#achList');
    if (!list) return;
    const items = listStudents('achievement', ui.achSearch, ui.achSort);
    if (!items.length) {
      list.innerHTML = emptySearchHTML();
    } else {
      list.innerHTML = items.map((item, index) => studentRowHTML(item, 'achievement', index + 1)).join('');
    }
    const meta = $('#achVisibleMeta');
    if (meta) {
      if (ui.achSearch) {
        meta.innerHTML = 'Найдено: <strong>' + items.length + '</strong> из ' + STUDENTS.length + ' учеников';
      } else {
        const total = totalAchievements();
        meta.innerHTML = STUDENTS.length + ' учеников · <strong>' + total + '</strong> пчёл всего';
      }
    }
    const clear = $('#achClear');
    if (clear) clear.classList.toggle('hidden', !ui.achSearch);
    const head = $('#headAchValue');
    if (head) head.textContent = totalAchievements();
  }

  function renderPenaltyRows() {
    const list = $('#penList');
    if (!list) return;
    const items = listStudents('penalty', ui.penSearch, ui.penSort);
    if (!items.length) {
      list.innerHTML = emptySearchHTML();
    } else {
      list.innerHTML = items.map((item, index) => studentRowHTML(item, 'penalty', index + 1)).join('');
    }
    const meta = $('#penVisibleMeta');
    if (meta) {
      if (ui.penSearch) {
        meta.innerHTML = 'Найдено: <strong>' + items.length + '</strong> из ' + STUDENTS.length + ' учеников';
      } else {
        const total = totalPenalties();
        const flagged = STUDENTS.filter((student) => penaltyCount(student.id) >= MAX_PENALTIES).length;
        meta.innerHTML = STUDENTS.length + ' учеников · <strong>' + total + '</strong> штрафов' + (flagged ? ' · ' + flagged + ' на пределе' : '');
      }
    }
    const clear = $('#penClear');
    if (clear) clear.classList.toggle('hidden', !ui.penSearch);
    const head = $('#headPenValue');
    if (head) head.textContent = totalPenalties();
  }

  function emptySearchHTML() {
    return '<div class="empty-state">' +
      '<span class="empty-icon"><svg class="icon" aria-hidden="true"><use href="#icon-search"></use></svg></span>' +
      '<strong>Никого не нашли</strong>' +
      '<p>Попробуйте изменить запрос или очистить поиск.</p>' +
      '</div>';
  }

  function updateStudentRow(studentId, kind) {
    const row = document.querySelector('.student-row[data-row-kind="' + kind + '"][data-row-student="' + studentId + '"]');
    if (!row) return;
    const marks = kind === 'achievement' ? appState.achievements[studentId] : appState.penalties[studentId];
    const score = countTrue(marks);
    const max = kind === 'achievement' ? MAX_ACHIEVEMENTS : MAX_PENALTIES;
    const scorePill = row.querySelector('.score-pill');
    const scoreStrong = row.querySelector('[data-row-score]');
    if (scoreStrong) scoreStrong.textContent = score;
    if (scorePill) {
      scorePill.classList.toggle('has-score', score > 0);
      scorePill.classList.toggle('is-max', kind === 'penalty' && score >= MAX_PENALTIES);
    }
    row.classList.toggle('is-warning', kind === 'penalty' && score >= MAX_PENALTIES);
    const sub = row.querySelector('.student-sub');
    if (sub) {
      sub.textContent = (kind === 'penalty' && score >= MAX_PENALTIES) ? 'Внимание: 5 штрафов' : (kind === 'achievement' ? 'Достижения' : 'Штрафы');
    }
    $$('.bee-btn', row).forEach((button) => {
      const index = Number(button.dataset.index);
      const active = Boolean(marks[index]);
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      const student = studentById(studentId);
      if (student) {
        button.setAttribute('aria-label', student.fullName + ': ' + (kind === 'achievement' ? 'достижение' : 'штраф') + ' ' + (index + 1) + ' из ' + max + ', ' + (active ? 'включено' : 'выключено'));
      }
    });
  }

  function updateHeadValues() {
    const ach = $('#headAchValue');
    const pen = $('#headPenValue');
    if (ach) ach.textContent = totalAchievements();
    if (pen) pen.textContent = totalPenalties();
  }

  /* =========================================================
     ATTENDANCE VIEW
     ========================================================= */
  function sessionsForMonth(monthKey) {
    if (monthKey === 'all') return appState.attendance.sessions.slice();
    return appState.attendance.sessions.filter((session) => session.date.slice(0, 7) === monthKey);
  }

  function monthCount(monthKey) {
    return appState.attendance.sessions.filter((session) => session.date.slice(0, 7) === monthKey).length;
  }

  function renderAttendanceView() {
    const view = $('#view');
    if (!view) return;
    const panel = $('#tabAttendance');
    if (panel) view.setAttribute('aria-labelledby', panel.id);

    const allSessions = appState.attendance.sessions;
    const sessions = sessionsForMonth(ui.attendanceMonth);
    const conducted = conductedSessions().length;
    const absences = totalAbsences();
    const classPercent = classAttendancePercent();
    const today = todayKey();
    const currentMonthKey = today.slice(0, 7);

    const monthChips = [
      '<button class="month-chip' + (ui.attendanceMonth === 'all' ? ' is-active' : '') + '" type="button" data-month="all" aria-pressed="' + (ui.attendanceMonth === 'all') + '">' +
        'Весь год <span>' + allSessions.length + '</span></button>'
    ].concat(MONTHS.map((month) => {
      const active = ui.attendanceMonth === month.key;
      const current = currentMonthKey === month.key;
      return '<button class="month-chip' + (active ? ' is-active' : '') + (current ? ' is-current' : '') + '" type="button" data-month="' + month.key + '" aria-pressed="' + active + '">' +
        month.label + ' <span>' + monthCount(month.key) + '</span></button>';
    })).join('');

    let tableHTML = '';
    if (!sessions.length) {
      tableHTML = '<div class="attendance-empty">' +
        '<span class="empty-icon" style="width:52px;height:52px;border-radius:16px;background:var(--orange-soft);display:grid;place-items:center;color:var(--orange-deep)"><svg class="icon" aria-hidden="true"><use href="#icon-calendar"></use></svg></span>' +
        '<strong>В этом месяце пока нет занятий</strong>' +
        '<p>Добавьте дату пятницы вручную или выберите другой месяц.</p>' +
        '<button class="btn btn-primary btn-sm" type="button" data-add-date><svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg> Добавить дату</button>' +
      '</div>';
    } else {
      const headerCells = sessions.map((session) => {
        const d = parseDateKey(session.date);
        const isToday = session.date === today;
        return '<th class="session-col' + (isToday ? ' is-today' : '') + '" scope="col">' +
          '<div class="session-weekday">ПТ</div>' +
          '<div class="session-day">' + d.getDate() + '</div>' +
          '<div class="session-month">' + (MONTH_SHORT[pad2(d.getMonth() + 1)] || '') + '</div>' +
          '<button class="session-delete" type="button" data-delete-session="' + session.date + '" aria-label="Удалить занятие ' + escapeHTML(formatFullDate(session.date)) + '" title="Удалить дату">' +
            '<svg class="icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>' +
        '</th>';
      }).join('');

      const rows = STUDENTS.map((student) => {
        const stats = attendanceFor(student.id);
        const percentText = stats.percent === null ? '—' : stats.percent + '%';
        const low = stats.percent !== null && stats.percent < 75;
        const cells = sessions.map((session) => {
          const record = appState.attendance.marks[session.date] || {};
          const mark = record[student.id] || '';
          const isToday = session.date === today;
          const text = mark === 'absent' ? 'Н' : (mark === 'present' ? '+' : '');
          const stateLabel = mark === 'absent' ? 'отсутствовал' : (mark === 'present' ? 'присутствовал' : 'не отмечено');
          const label = student.fullName + ', ' + formatFullDate(session.date) + ': ' + stateLabel + '. Нажмите, чтобы изменить отметку.';
          return '<td class="session-cell' + (isToday ? ' is-today' : '') + '">' +
            '<button class="att-cell' + (mark === 'absent' ? ' is-absent' : '') + (mark === 'present' ? ' is-present' : '') + '"' +
              ' type="button" data-att-student="' + student.id + '" data-att-date="' + session.date + '"' +
              ' aria-label="' + escapeHTML(label) + '">' +
              text +
            '</button></td>';
        }).join('');
        return '<tr data-att-row="' + student.id + '">' +
          '<th class="student-cell" scope="row">' +
            '<div class="student-cell-inner">' +
              '<span class="avatar ' + avatarClass(student.id) + '" aria-hidden="true">' + escapeHTML(initials(student.fullName)) + '</span>' +
              '<span><button class="student-cell-name" type="button" data-open-student="' + student.id + '">' + escapeHTML(student.fullName) + '</button>' +
                '<span class="row-att-meta"><span>' + stats.absences + ' проп.</span><span class="dot-sep"></span><span class="att-pct' + (low ? ' is-low' : '') + '">' + percentText + '</span></span>' +
              '</span>' +
            '</div>' +
          '</th>' + cells +
        '</tr>';
      }).join('');

      tableHTML = '<div class="attendance-table-wrap" id="attScroll">' +
        '<table class="attendance-table">' +
          '<thead><tr><th class="student-col" scope="col">Ученик <span style="color:var(--muted);font-weight:650">· 22</span></th>' + headerCells + '</tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>';
    }

    view.innerHTML = [
      '<section class="attendance-head">',
      '  <div>',
      '    <p class="eyebrow">Посещаемость · только пятницы</p>',
      '    <h1>Календарь пятниц</h1>',
      '    <p>Даты открыты с 4 декабря 2026 по 28 мая 2027. Нажмите на клетку, чтобы поставить «Н», затем «+» или снова очистить.</p>',
      '  </div>',
      '  <div class="attendance-actions"><button class="btn btn-primary" type="button" data-add-date><svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg> Добавить дату</button></div>',
      '</section>',
      '<div class="attendance-summary">',
      '  <div class="mini-stat"><span class="mini-stat-icon is-orange"><svg class="icon" aria-hidden="true"><use href="#icon-calendar"></use></svg></span><div><strong>' + conducted + '</strong><span>занятий проведено</span></div></div>',
      '  <div class="mini-stat"><span class="mini-stat-icon"><svg class="icon" aria-hidden="true"><use href="#icon-clipboard"></use></svg></span><div><strong>' + allSessions.length + '</strong><span>пятниц в журнале</span></div></div>',
      '  <div class="mini-stat"><span class="mini-stat-icon is-red"><svg class="icon" aria-hidden="true"><use href="#icon-warning"></use></svg></span><div><strong>' + absences + '</strong><span>пропусков всего</span></div></div>',
      '  <div class="mini-stat"><span class="mini-stat-icon is-yellow"><svg class="icon" aria-hidden="true"><use href="#icon-percent"></use></svg></span><div><strong>' + (classPercent === null ? '—' : classPercent + '%') + '</strong><span>посещаемость класса</span></div></div>',
      '</div>',
      '<div class="month-strip" role="group" aria-label="Фильтр по месяцам">' + monthChips + '</div>',
      '<div class="attendance-legend">',
      '  <span class="legend-item"><span class="legend-mark absent">Н</span> отсутствовал</span>',
      '  <span class="legend-item"><span class="legend-mark present">+</span> присутствовал</span>',
      '  <span class="legend-item"><span class="legend-mark empty"></span> пусто = присутствовал</span>',
      '</div>',
      tableHTML,
      '<p class="attendance-hint"><svg class="icon" aria-hidden="true"><use href="#icon-info"></use></svg><span>Все даты открыты для отметок. Процент считается только по проведённым занятиям: пустая клетка и «+» — присутствие, «Н» — пропуск. Дату можно удалить по крестику в заголовке столбца.</span></p>'
    ].join('');
  }

  function updateAttendanceCell(studentId, date, mark) {
    const cell = document.querySelector('[data-att-student="' + studentId + '"][data-att-date="' + date + '"]');
    if (!cell) return;
    cell.classList.toggle('is-absent', mark === 'absent');
    cell.classList.toggle('is-present', mark === 'present');
    cell.textContent = mark === 'absent' ? 'Н' : (mark === 'present' ? '+' : '');
    const student = studentById(studentId);
    if (student) {
      const stateLabel = mark === 'absent' ? 'отсутствовал' : (mark === 'present' ? 'присутствовал' : 'не отмечено');
      cell.setAttribute('aria-label', student.fullName + ', ' + formatFullDate(date) + ': ' + stateLabel + '. Нажмите, чтобы изменить отметку.');
    }
  }

  function updateAttendanceRowStats(studentId) {
    const row = document.querySelector('tr[data-att-row="' + studentId + '"]');
    if (!row) return;
    const stats = attendanceFor(studentId);
    const meta = row.querySelector('.row-att-meta');
    if (!meta) return;
    meta.innerHTML = '<span>' + stats.absences + ' проп.</span><span class="dot-sep"></span><span class="att-pct' + (stats.percent !== null && stats.percent < 75 ? ' is-low' : '') + '">' + (stats.percent === null ? '—' : stats.percent + '%') + '</span>';
  }

  function updateAttendanceSummary() {
    const conducted = conductedSessions().length;
    const absences = totalAbsences();
    const classPercent = classAttendancePercent();
    const values = $$('.attendance-summary .mini-stat strong');
    if (values.length >= 4) {
      values[0].textContent = conducted;
      values[1].textContent = appState.attendance.sessions.length;
      values[2].textContent = absences;
      values[3].textContent = classPercent === null ? '—' : classPercent + '%';
    }
    const chipAll = document.querySelector('.month-chip[data-month="all"] span');
    if (chipAll) chipAll.textContent = appState.attendance.sessions.length;
  }

  /* =========================================================
     ACTIONS
     ========================================================= */
  function toggleBee(studentId, kind, index) {
    const student = studentById(studentId);
    const marks = kind === 'achievement' ? appState.achievements[studentId] : appState.penalties[studentId];
    if (!student || !Array.isArray(marks) || index < 0 || index >= marks.length) return;
    const wasActive = Boolean(marks[index]);
    const previous = marks[index];
    const max = kind === 'achievement' ? MAX_ACHIEVEMENTS : MAX_PENALTIES;

    marks[index] = wasActive ? null : new Date().toISOString();
    addHistory({
      type: kind,
      studentId: studentId,
      action: wasActive ? 'remove' : 'add',
      index: index
    });
    saveState();
    updateStudentRow(studentId, kind);
    updateStats();
    updateHeadValues();

    const count = countTrue(marks);
    const label = kind === 'achievement' ? 'Достижение' : 'Штраф';
    const message = wasActive
      ? label + ' снят: ' + student.fullName + ' · ' + count + '/' + max
      : label + ' отмечен: ' + student.fullName + ' · ' + count + '/' + max;

    const applyRestore = function () {
      marks[index] = previous;
      addHistory({
        type: kind,
        studentId: studentId,
        action: previous ? 'add' : 'remove',
        index: index
      });
      saveState();
      refreshAfterExternalChange();
      showToast('Изменение отменено.', { duration: 3500 });
    };

    if (!wasActive && kind === 'penalty' && count >= MAX_PENALTIES) {
      showToast('Внимание: ' + student.fullName + ' — 5 штрафов. Стоит обсудить ситуацию с учеником.', {
        tone: 'warning',
        undo: applyRestore,
        duration: 7500
      });
    } else {
      showToast(message, { undo: applyRestore });
    }
  }

  function refreshAfterExternalChange() {
    updateStats();
    updateHeadValues();
    if (ui.tab === 'achievements' || ui.tab === 'penalties') {
      if (ui.tab === 'achievements') renderAchievementRows();
      else renderPenaltyRows();
    } else {
      renderAttendanceView();
    }
  }

  function toggleAttendance(studentId, date) {
    const student = studentById(studentId);
    const session = appState.attendance.sessions.find((item) => item.date === date);
    if (!student || !session) return;

    const record = appState.attendance.marks[date] || {};
    const previous = record[studentId] || '';
    let next = '';
    if (!previous) next = 'absent';
    else if (previous === 'absent') next = 'present';
    else next = '';

    const previousRecord = Object.assign({}, record);
    if (next) {
      record[studentId] = next;
      appState.attendance.marks[date] = record;
    } else {
      delete record[studentId];
      if (!Object.keys(record).length) delete appState.attendance.marks[date];
    }

    addHistory({
      type: 'attendance',
      studentId: studentId,
      action: next || 'clear',
      date: date
    });
    saveState();
    updateAttendanceCell(studentId, date, next);
    updateAttendanceRowStats(studentId);
    updateAttendanceSummary();
    updateStats();

    const text = next === 'absent'
      ? 'Пропуск отмечен: ' + student.fullName + ' · ' + formatShortDate(date)
      : next === 'present'
        ? 'Присутствие отмечено: ' + student.fullName + ' · ' + formatShortDate(date)
        : 'Отметка снята: ' + student.fullName + ' · ' + formatShortDate(date);
    const futureNote = date > todayKey() ? ' В статистике появится после даты занятия.' : '';

    showToast(text + futureNote, {
      undo: function () {
        if (Object.keys(previousRecord).length) appState.attendance.marks[date] = previousRecord;
        else delete appState.attendance.marks[date];
        addHistory({
          type: 'attendance',
          studentId: studentId,
          action: previous || 'clear',
          date: date
        });
        saveState();
        refreshAfterExternalChange();
        showToast('Изменение отменено.', { duration: 3500 });
      }
    });
  }

  async function deleteSession(date) {
    const session = appState.attendance.sessions.find((item) => item.date === date);
    if (!session) return;
    const markRecord = appState.attendance.marks[date] ? Object.assign({}, appState.attendance.marks[date]) : null;
    const confirmed = await askConfirm({
      eyebrow: 'Календарь',
      title: 'Удалить дату занятия?',
      message: 'Занятие ' + formatFullDate(date) + ' и все отметки посещаемости за эту дату будут удалены. При необходимости действие можно будет отменить.',
      confirmText: 'Удалить',
      danger: true
    });
    if (!confirmed) return;

    appState.attendance.sessions = appState.attendance.sessions.filter((item) => item.date !== date);
    delete appState.attendance.marks[date];
    saveState();
    renderAttendanceView();
    updateStats();
    showToast('Занятие ' + formatShortDate(date) + ' удалено.', {
      undo: function () {
        if (!appState.attendance.sessions.some((item) => item.date === date)) {
          appState.attendance.sessions.push(session);
          appState.attendance.sessions.sort((a, b) => a.date.localeCompare(b.date));
        }
        if (markRecord && Object.keys(markRecord).length) {
          appState.attendance.marks[date] = markRecord;
        }
        saveState();
        refreshAfterExternalChange();
        showToast('Дата занятия восстановлена.', { duration: 3500 });
      }
    });
  }

  function nextAvailableFriday() {
    const today = todayKey();
    let start = new Date();
    if (today < YEAR_START) {
      start = parseDateKey(YEAR_START);
    } else if (today > YEAR_END) {
      start = parseDateKey(YEAR_START);
    } else {
      start = parseDateKey(today);
    }
    const existing = new Set(appState.attendance.sessions.map((session) => session.date));
    const end = parseDateKey(YEAR_END);
    let candidate = new Date(start.getTime());
    while (candidate <= end) {
      if (candidate.getDay() === 5) {
        const key = dateKeyFromDate(candidate);
        if (!existing.has(key)) return key;
      }
      candidate.setDate(candidate.getDate() + 1);
    }
    for (let index = 0; index < MONTHS.length; index += 1) {
      const month = MONTHS[index];
      const first = parseDateKey(month.key + '-01');
      while (first.getMonth() === Number(month.key.slice(5, 7)) - 1) {
        if (first.getDay() === 5) {
          const key = dateKeyFromDate(first);
          if (!existing.has(key)) return key;
        }
        first.setDate(first.getDate() + 1);
      }
    }
    return YEAR_START;
  }

  function openDateModal() {
    const input = $('#newDateInput');
    const error = $('#dateError');
    const hint = $('#dateHint');
    const submit = $('#dateSubmitBtn');
    const freeCount = generateSessions().length - appState.attendance.sessions.length;

    if (error) {
      error.textContent = '';
      error.classList.add('hidden');
    }

    if (freeCount <= 0) {
      if (input) input.value = '';
      if (hint) hint.textContent = 'Все ' + generateSessions().length + ' пятниц уже есть в календаре. Чтобы изменить расписание, сначала удалите дату, а затем добавьте её снова.';
      if (submit) submit.disabled = true;
    } else {
      if (input) input.value = nextAvailableFriday();
      if (hint) hint.textContent = 'Свободных пятниц: ' + freeCount + '. Можно добавить только пятницу, которой ещё нет в календаре.';
      if (submit) submit.disabled = false;
    }
    openModal('dateModal');
  }

  function addSession(date) {
    if (!isSchoolFriday(date)) {
      const error = $('#dateError');
      if (error) {
        error.textContent = 'Выберите пятницу в периоде с 4 декабря 2026 по 28 мая 2027.';
        error.classList.remove('hidden');
      }
      return false;
    }
    if (appState.attendance.sessions.some((session) => session.date === date)) {
      const error = $('#dateError');
      if (error) {
        error.textContent = 'Эта дата уже есть в календаре.';
        error.classList.remove('hidden');
      }
      return false;
    }

    appState.attendance.sessions.push({ date: date, custom: true });
    appState.attendance.sessions.sort((a, b) => a.date.localeCompare(b.date));
    saveState();
    ui.attendanceMonth = date.slice(0, 7);
    closeModal('dateModal');
    renderAttendanceView();
    updateStats();
    showToast('Дата ' + formatShortDate(date) + ' добавлена в календарь.', {
      undo: function () {
        appState.attendance.sessions = appState.attendance.sessions.filter((session) => session.date !== date);
        delete appState.attendance.marks[date];
        saveState();
        refreshAfterExternalChange();
        showToast('Дата занятия удалена.', { duration: 3500 });
      }
    });
    return true;
  }

  function openStudentCard(studentId) {
    const student = studentById(studentId);
    if (!student) return;
    const ach = achievementCount(studentId);
    const pen = penaltyCount(studentId);
    const stats = attendanceFor(studentId);
    const rank = achievementRank(studentId);
    const rankText = totalAchievements() > 0 ? rank + ' место в рейтинге класса' : 'Рейтинг пока не начат';
    const achMarks = appState.achievements[studentId];
    const penMarks = appState.penalties[studentId];
    const events = appState.history
      .filter((event) => event.studentId === studentId)
      .slice()
      .sort((a, b) => String(b.at).localeCompare(String(a.at)))
      .slice(0, 30);

    const achMini = achMarks.map((active, index) => '<svg class="mini-bee' + (active ? ' is-on' : '') + '" viewBox="0 0 64 64" aria-label="Достижение ' + (index + 1) + ': ' + (active ? 'есть' : 'нет') + '"><use href="#bee-icon"></use></svg>').join('');
    const penMini = penMarks.map((active, index) => '<svg class="mini-bee penalty' + (active ? ' is-on' : '') + '" viewBox="0 0 64 64" aria-label="Штраф ' + (index + 1) + ': ' + (active ? 'есть' : 'нет') + '"><use href="#bee-icon"></use></svg>').join('');

    const historyHTML = events.length ? events.map((event) => {
      let icon = '<svg class="icon" aria-hidden="true"><use href="#icon-info"></use></svg>';
      let title = 'Изменение';
      let iconClass = 'attendance';
      if (event.type === 'achievement') {
        iconClass = 'achievement';
        icon = '<svg class="bee-mini" viewBox="0 0 64 64" aria-hidden="true"><use href="#bee-icon"></use></svg>';
        title = event.action === 'add' ? 'Достижение +1' : 'Достижение снято';
      } else if (event.type === 'penalty') {
        iconClass = 'penalty';
        icon = '<svg class="bee-mini" viewBox="0 0 64 64" aria-hidden="true"><use href="#bee-icon"></use></svg>';
        title = event.action === 'add' ? 'Штраф +1' : 'Штраф снят';
      } else if (event.type === 'attendance') {
        iconClass = 'attendance';
        icon = '<svg class="icon" aria-hidden="true"><use href="#icon-calendar"></use></svg>';
        if (event.action === 'absent') title = 'Пропуск: ' + formatShortDate(event.date || '');
        else if (event.action === 'present') title = 'Присутствие: ' + formatShortDate(event.date || '');
        else title = 'Отметка снята: ' + formatShortDate(event.date || '');
      }
      return '<div class="history-item">' +
        '<span class="history-icon ' + iconClass + '">' + icon + '</span>' +
        '<span class="history-copy"><strong>' + escapeHTML(title) + '</strong><span>' + escapeHTML(formatEventTime(event.at)) + '</span></span>' +
      '</div>';
    }).join('') : '<div class="history-empty">История появится после первой отметки.</div>';

    const absentHTML = stats.absentDates.length
      ? stats.absentDates.slice(-5).reverse().map((date) => '<span style="display:inline-flex;align-items:center;gap:5px;margin:0 5px 5px 0;padding:5px 8px;border-radius:7px;background:var(--red-soft);color:var(--red);font-size:9px;font-weight:800">' + escapeHTML(formatShortDate(date)) + '</span>').join('')
      : '<span style="font-size:10px;color:var(--muted);font-weight:650">Пропусков нет</span>';

    const content = $('#studentModalContent');
    if (!content) return;
    content.innerHTML = [
      '<div class="profile-hero">',
      '  <div class="profile-top">',
      '    <span class="profile-avatar ' + avatarClass(student.id) + '">' + escapeHTML(initials(student.fullName)) + '</span>',
      '    <div class="profile-title-wrap">',
      '      <div class="profile-kicker">Карточка ученика · 5 «В»</div>',
      '      <h2 id="studentModalTitle">' + escapeHTML(student.fullName) + '</h2>',
      '      <span class="profile-rank"><svg class="bee-mini" viewBox="0 0 64 64" style="width:13px;height:13px" aria-hidden="true"><use href="#bee-icon"></use></svg> ' + rankText + '</span>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div class="profile-body">',
      '  <div class="profile-stats">',
      '    <div class="profile-stat is-yellow"><strong>' + ach + '</strong><span>достижений</span></div>',
      '    <div class="profile-stat is-red"><strong>' + pen + '</strong><span>штрафов</span></div>',
      '    <div class="profile-stat"><strong>' + stats.absences + '</strong><span>пропусков</span></div>',
      '    <div class="profile-stat"><strong>' + (stats.percent === null ? '—' : stats.percent + '%') + '</strong><span>посещаемость</span></div>',
      '  </div>',
      '  <div class="profile-section">',
      '    <div class="profile-section-title"><h3>Текущие отметки</h3><span>' + ach + '/10 · ' + pen + '/5</span></div>',
      '    <div class="current-marks">',
      '      <div class="mark-line"><span class="mark-line-label">Достижения</span><span class="mini-bees">' + achMini + '</span></div>',
      '      <div class="mark-line"><span class="mark-line-label">Штрафы</span><span class="mini-bees">' + penMini + '</span></div>',
      '    </div>',
      '  </div>',
      '  <div class="profile-section">',
      '    <div class="profile-section-title"><h3>История отметок</h3><span>' + (events.length > 30 ? 'последние 30' : events.length + ' событий') + '</span></div>',
      '    <div class="history-list">' + historyHTML + '</div>',
      '  </div>',
      '  <div class="profile-section">',
      '    <div class="profile-section-title"><h3>Пропущенные занятия</h3><span>' + stats.absentDates.length + ' за год</span></div>',
      '    <div>' + absentHTML + '</div>',
      '  </div>',
      '  <div class="profile-actions"><button class="btn btn-black" type="button" data-close-modal="studentModal"><svg class="icon" aria-hidden="true"><use href="#icon-arrow-left"></use></svg> Вернуться к журналу</button></div>',
      '</div>'
    ].join('');
    openModal('studentModal');
  }

  /* =========================================================
     EXPORT / IMPORT / RESET
     ========================================================= */
  function exportJournal() {
    const payload = {
      app: 'bee-rating-5v',
      version: 1,
      exportedAt: new Date().toISOString(),
      schoolYear: '2026/2027',
      students: STUDENTS,
      data: appState
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pchelinyy-reyting-5v-' + todayKey() + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    showToast('Журнал экспортирован в JSON.', { duration: 4000 });
  }

  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast('Файл слишком большой. Выберите JSON журнала.', { tone: 'warning' });
      return;
    }
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object') throw new Error('empty');
        const rawData = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!rawData.achievements && !rawData.penalties && !rawData.attendance) throw new Error('format');
        const imported = normalizeState(rawData);
        const confirmed = await askConfirm({
          eyebrow: 'Импорт журнала',
          title: 'Заменить текущие данные?',
          message: 'Импортированный журнал заменит достижения, штрафы и посещаемость, которые сейчас сохранены в этом браузере.',
          confirmText: 'Импортировать',
          danger: true
        });
        if (!confirmed) return;
        appState = imported;
        ui.attendanceMonth = 'all';
        saveState();
        renderView();
        showToast('Журнал успешно импортирован.', { duration: 5000 });
      } catch (error) {
        console.warn('Ошибка импорта:', error);
        showToast('Не удалось прочитать файл. Убедитесь, что это JSON, экспортированный из журнала.', { tone: 'warning', duration: 6000 });
      }
    };
    reader.onerror = function () {
      showToast('Не удалось прочитать выбранный файл.', { tone: 'warning' });
    };
    reader.readAsText(file, 'utf-8');
  }

  async function resetJournal() {
    const confirmed = await askConfirm({
      eyebrow: 'Полный сброс',
      title: 'Сбросить весь журнал?',
      message: 'Будут удалены все достижения, штрафы и отметки посещаемости. Вернуть данные можно только из заранее сделанного экспорта.',
      confirmText: 'Сбросить всё',
      danger: true
    });
    if (!confirmed) return;
    appState = createDefaultState();
    ui.attendanceMonth = 'all';
    ui.achSearch = '';
    ui.penSearch = '';
    ui.achSort = 'list';
    ui.penSort = 'list';
    saveState();
    renderView();
    showToast('Журнал сброшен. Все отметки удалены.', { duration: 5000 });
  }

  /* =========================================================
     EVENT BINDING
     ========================================================= */
  function bindEvents() {
    const startBtn = $('#startBtn');
    if (startBtn) startBtn.addEventListener('click', enterApp);

    const brandHome = $('#brandHome');
    if (brandHome) {
      brandHome.addEventListener('click', function () {
        setTab('achievements', { scroll: true });
      });
    }

    $$('.tab-btn').forEach((button) => {
      button.addEventListener('click', function () {
        setTab(button.dataset.tab);
      });
      button.addEventListener('keydown', function (event) {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const tabs = $$('.tab-btn');
        const currentIndex = tabs.indexOf(button);
        let nextIndex = currentIndex;
        if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabs.length - 1;
        const next = tabs[nextIndex];
        if (next) {
          setTab(next.dataset.tab);
          next.focus();
        }
      });
    });

    const view = $('#view');
    if (view) {
      view.addEventListener('click', function (event) {
        const bee = event.target.closest('.bee-btn');
        if (bee) {
          toggleBee(bee.dataset.student, bee.dataset.kind, Number(bee.dataset.index));
          return;
        }
        const studentButton = event.target.closest('[data-open-student]');
        if (studentButton) {
          openStudentCard(studentButton.dataset.openStudent);
          return;
        }
        const attCell = event.target.closest('[data-att-student][data-att-date]');
        if (attCell && !attCell.disabled) {
          toggleAttendance(attCell.dataset.attStudent, attCell.dataset.attDate);
          return;
        }
        const addDate = event.target.closest('[data-add-date]');
        if (addDate) {
          openDateModal();
          return;
        }
        const monthChip = event.target.closest('[data-month]');
        if (monthChip) {
          ui.attendanceMonth = monthChip.dataset.month;
          renderAttendanceView();
          return;
        }
        const deleteButton = event.target.closest('[data-delete-session]');
        if (deleteButton) {
          deleteSession(deleteButton.dataset.deleteSession);
          return;
        }
        const clearAch = event.target.closest('#achClear');
        if (clearAch) {
          ui.achSearch = '';
          const input = $('#achSearch');
          if (input) input.value = '';
          renderAchievementRows();
          return;
        }
        const clearPen = event.target.closest('#penClear');
        if (clearPen) {
          ui.penSearch = '';
          const input = $('#penSearch');
          if (input) input.value = '';
          renderPenaltyRows();
        }
      });

      view.addEventListener('input', function (event) {
        if (event.target.matches('#achSearch')) {
          ui.achSearch = event.target.value;
          renderAchievementRows();
          const newInput = $('#achSearch');
          if (newInput && document.activeElement !== newInput) {
            newInput.focus();
            newInput.setSelectionRange(newInput.value.length, newInput.value.length);
          }
        }
        if (event.target.matches('#penSearch')) {
          ui.penSearch = event.target.value;
          renderPenaltyRows();
          const newInput = $('#penSearch');
          if (newInput && document.activeElement !== newInput) {
            newInput.focus();
            newInput.setSelectionRange(newInput.value.length, newInput.value.length);
          }
        }
      });

      view.addEventListener('change', function (event) {
        if (event.target.matches('#achSort')) {
          ui.achSort = event.target.value;
          renderAchievementRows();
        }
        if (event.target.matches('#penSort')) {
          ui.penSort = event.target.value;
          renderPenaltyRows();
        }
      });
    }

    document.addEventListener('click', function (event) {
      const closeButton = event.target.closest('[data-close-modal]');
      if (closeButton) {
        closeModal(closeButton.dataset.closeModal);
      }
      const confirmCancel = event.target.closest('[data-confirm-cancel]');
      if (confirmCancel) {
        resolveConfirm(false);
      }
    });

    const confirmOk = $('#confirmOk');
    if (confirmOk) confirmOk.addEventListener('click', function () { resolveConfirm(true); });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (document.getElementById('confirmModal').classList.contains('is-open')) {
        resolveConfirm(false);
        return;
      }
      const open = document.querySelector('.modal.is-open');
      if (open) {
        closeModal(open.id);
        return;
      }
      hideToast();
    });

    const exportBtn = $('#exportBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportJournal);

    const importBtn = $('#importBtn');
    const importFile = $('#importFile');
    if (importBtn && importFile) {
      importBtn.addEventListener('click', function () { importFile.click(); });
      importFile.addEventListener('change', function () {
        const file = importFile.files && importFile.files[0];
        if (file) handleImportFile(file);
        importFile.value = '';
      });
    }

    const resetBtn = $('#resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetJournal);

    const dateForm = $('#dateForm');
    if (dateForm) {
      dateForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const input = $('#newDateInput');
        const value = input ? input.value : '';
        addSession(value);
      });
    }

    const toastUndo = $('#toastUndo');
    if (toastUndo) {
      toastUndo.addEventListener('click', function () {
        const callback = toastUndoCallback;
        hideToast();
        if (callback) callback();
      });
    }
    const toastClose = $('#toastClose');
    if (toastClose) toastClose.addEventListener('click', hideToast);

    window.addEventListener('storage', function (event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const incoming = normalizeState(JSON.parse(event.newValue));
        appState = incoming;
        renderView();
        showToast('Журнал обновлён в другой вкладке.', { duration: 4000 });
      } catch (error) {
        console.warn('Не удалось синхронизировать данные из другой вкладки:', error);
      }
    });

    const dateInput = $('#newDateInput');
    if (dateInput) {
      dateInput.addEventListener('input', function () {
        const error = $('#dateError');
        if (error) error.classList.add('hidden');
      });
    }
  }

  function enterApp() {
    if (appStarted) return;
    appStarted = true;
    const splash = $('#splash');
    const app = $('#app');
    if (splash) splash.classList.add('is-leaving');
    if (app) {
      app.classList.add('is-ready');
      app.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.remove('splash-active');
    setTimeout(function () {
      if (splash) splash.style.display = 'none';
    }, 650);
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    appState = loadState();
    bindEvents();
    saveState(true);
    renderView();
    updateStats();

    const saveStatus = $('#saveStatus');
    if (saveStatus) saveStatus.title = storageAvailable ? 'Все изменения автоматически сохраняются в браузере' : 'Сохранение недоступно';

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alreadyShown = (function () {
      try { return sessionStorage.getItem('beeSplashShown') === '1'; } catch (error) { return false; }
    })();
    try { sessionStorage.setItem('beeSplashShown', '1'); } catch (error) { /* ignore */ }

    if (!alreadyShown) {
      setTimeout(enterApp, reducedMotion ? 900 : 2800);
    } else {
      setTimeout(enterApp, reducedMotion ? 500 : 1400);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


/* =========================================================
   ПЕРЕКЛЮЧАТЕЛЬ РАЗДЕЛОВ: ПРЕСС-ЦЕНТР 5В
   Открывает полноценный дашборд редакции поверх журнала.
   ========================================================= */

(function () {
  'use strict';

  const overlay = document.getElementById('pressModuleOverlay');
  const openButton = document.getElementById('openPressModuleBtn');
  const closeButton = document.getElementById('closePressModuleBtn');
  const frame = document.getElementById('pressModuleFrame');
  const loading = document.getElementById('pressModuleLoading');

  if (!overlay || !openButton || !closeButton || !frame || !loading) return;

  let lastFocused = null;
  let moduleLoaded = false;

  function openModule() {
    lastFocused = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('press-module-open');

    if (!moduleLoaded) {
      moduleLoaded = true;
      loading.hidden = false;
      frame.src = 'press-center/index.html';
    }

    setTimeout(() => {
      closeButton.focus({ preventScroll: true });
    }, 80);
  }

  function closeModule() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('press-module-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
    lastFocused = null;
  }

  openButton.addEventListener('click', openModule);
  closeButton.addEventListener('click', closeModule);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeModule();
    }
  });

  frame.addEventListener('load', function () {
    if (frame.getAttribute('src') && frame.getAttribute('src') !== 'about:blank') {
      loading.hidden = true;
    }
  });

  // Страховка: не держим бесконечный индикатор, если в iframe что-то пошло не так.
  window.setTimeout(function () {
    if (overlay.classList.contains('is-open')) loading.hidden = true;
  }, 8000);
})();
