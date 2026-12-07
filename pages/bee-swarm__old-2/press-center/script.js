/* =========================================================
   ПРЕСС-ЦЕНТР 5В
   Внутренний дашборд редакции.
   Все данные хранятся в localStorage.
   ========================================================= */

(function () {
  'use strict';

  // ---------------------------------------------------------
  // Константы и стартовые данные
  // ---------------------------------------------------------

  const STORAGE_KEY = 'pressCenter5v.pwa.v1';

  // IndexedDB используется только для вложений. Записи не попадают в localStorage.
  const IDB_NAME = 'pressCenter5vFiles';
  const IDB_VERSION = 1;
  const IDB_STORE = 'files';

  // Рубрики пока выключены. Когда список будет готов,
  // достаточно заменить false на true и наполнить state.rubrics.
  const RUBRICS_ENABLED = false;

  const PARTICIPANTS = [
    { id: 'p1', name: 'Бережная Вера' },
    { id: 'p2', name: 'Варлашин Максим' },
    { id: 'p3', name: 'Защихина Софья' },
    { id: 'p4', name: 'Иванов Григорий' },
    { id: 'p5', name: 'Изолевский Илья' },
    { id: 'p6', name: 'Михалкина Марья' },
    { id: 'p7', name: 'Писарев Кирилл' },
    { id: 'p8', name: 'Хамнуев Павел' }
  ];

  const TASK_STATUSES = {
    'in-progress': {
      label: 'В работе',
      icon: '🟡',
      className: 'badge--progress'
    },
    overdue: {
      label: 'Просрочено',
      icon: '🔴',
      className: 'badge--overdue'
    },
    'on-time': {
      label: 'Выполнено вовремя',
      icon: '✅',
      className: 'badge--ontime'
    },
    late: {
      label: 'Выполнено с опозданием',
      icon: '⏰',
      className: 'badge--late'
    }
  };

  const MATERIAL_FORMATS = {
    ok: { icon: '✅', label: 'Оформление ок', className: 'badge--ok' },
    warn: { icon: '⚠️', label: 'Есть замечания', className: 'badge--warn' },
    bad: { icon: '❌', label: 'Нужно доработать', className: 'badge--bad' }
  };

  // ---------------------------------------------------------
  // Состояние приложения и UI
  // ---------------------------------------------------------

  let state = null;
  let confirmResolver = null;
  let lastFocusedElement = null;
  let toastTimer = null;
  let startupNotice = '';
  let deferredInstallPrompt = null;

  // IndexedDB и вложения
  let idbDatabase = null;
  let idbAvailable = true;
  let idbInitPromise = null;
  let attachmentCache = new Map();
  let pendingTaskFiles = [];
  let pendingMaterialFiles = [];

  const ui = {
    activeTab: 'tasks',
    taskSearch: '',
    taskAssignee: 'all',
    taskStatus: 'all',
    taskPeriod: 'all',
    taskFavoritesOnly: false,
    ratingSort: 'score',
    archiveSearch: '',
    archiveAuthor: 'all',
    archiveDate: 'all',
    archiveFrom: '',
    archiveTo: '',
    archiveSort: 'date-desc',
    archiveFavoritesOnly: false
  };

  // ---------------------------------------------------------
  // Общие помощники
  // ---------------------------------------------------------

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function makeId(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalizeSearch(value) {
    return String(value || '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim();
  }

  function getParticipant(id) {
    return state.participants.find((participant) => participant.id === id) || null;
  }

  function participantName(id) {
    const participant = getParticipant(id);
    return participant ? participant.name : 'Без автора';
  }

  function participantIndex(id) {
    const index = state.participants.findIndex((participant) => participant.id === id);
    return index < 0 ? 0 : index;
  }

  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/);
    return ((parts[0] || '')[0] || '') + ((parts[1] || '')[0] || '');
  }

  function avatarHTML(participantId, extraClass) {
    const name = participantName(participantId);
    const avatarClass = 'avatar--' + (participantIndex(participantId) % 8);
    return '<span class="avatar ' + avatarClass + (extraClass ? ' ' + extraClass : '') + '" aria-hidden="true">' +
      escapeHTML(initials(name)) +
    '</span>';
  }

  function personHTML(participantId) {
    return '<span class="meta-person">' + avatarHTML(participantId) + '<span>' + escapeHTML(participantName(participantId)) + '</span></span>';
  }

  function safeHttpUrl(value) {
    try {
      const url = new URL(String(value || ''));
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (error) {
      return '';
    }
  }

  function localDateKey(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function todayDateKey() {
    return localDateKey(new Date());
  }

  function dateKeyFromValue(value) {
    if (!value) return '';
    const parts = String(value).slice(0, 10).split('-');
    return parts.length === 3 ? parts.join('-') : '';
  }

  function formatDateKey(key) {
    if (!key) return '—';
    const parts = String(key).split('-');
    if (parts.length !== 3) return key;
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  }

  function formatDateTime(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return pad2(date.getDate()) + '.' + pad2(date.getMonth() + 1) + '.' + date.getFullYear() +
      ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function toDateTimeLocalValue(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()) +
      'T' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
  }

  function defaultTaskDeadline() {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(18, 0, 0, 0);
    return toDateTimeLocalValue(date.toISOString());
  }

  function offsetDateTime(now, days, hours, minutes) {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(hours, minutes || 0, 0, 0);
    return date.toISOString();
  }

  function addHours(value, hours) {
    const date = new Date(value);
    date.setHours(date.getHours() + hours);
    return date.toISOString();
  }

  function offsetDateKey(now, days) {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    return localDateKey(date);
  }

  function offsetISO(now, hours) {
    const date = new Date(now);
    date.setHours(date.getHours() + hours);
    return date.toISOString();
  }

  function startOfWeek(date) {
    const value = new Date(date);
    const day = (value.getDay() + 6) % 7;
    value.setDate(value.getDate() - day);
    value.setHours(0, 0, 0, 0);
    return value;
  }

  function endOfWeek(date) {
    const value = startOfWeek(date);
    value.setDate(value.getDate() + 6);
    value.setHours(23, 59, 59, 999);
    return value;
  }

  function previousMonthKey(date) {
    return localDateKey(new Date(date.getFullYear(), date.getMonth() - 1, 1)).slice(0, 7);
  }

  function currentMonthKey(date) {
    return localDateKey(date).slice(0, 7);
  }

  function capitalize(value) {
    return value ? value.charAt(0).toLocaleUpperCase('ru-RU') + value.slice(1) : value;
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 Б';
    if (bytes < 1024) return bytes + ' Б';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).replace('.0', '') + ' КБ';
    return (bytes / (1024 * 1024)).toFixed(1).replace('.0', '') + ' МБ';
  }

  function fileTypeIcon(file) {
    const mime = String(file.type || '').toLowerCase();
    const name = String(file.name || '').toLowerCase();
    if (mime.startsWith('image/')) return '🖼️';
    if (mime === 'application/pdf' || name.endsWith('.pdf')) return '📄';
    if (/word|document|\.docx?$/.test(mime + ' ' + name)) return '📝';
    if (/excel|spreadsheet|\.xlsx?$/.test(mime + ' ' + name)) return '📊';
    if (/zip|rar|7z|архив/.test(mime + ' ' + name)) return '🗜️';
    if (mime.startsWith('audio/')) return '🎵';
    if (mime.startsWith('video/')) return '🎬';
    if (mime.startsWith('text/') || name.endsWith('.txt')) return '📃';
    return '📎';
  }

  // ---------------------------------------------------------
  // IndexedDB: вложения
  // ---------------------------------------------------------

  function openIDB() {
    if (idbDatabase) return Promise.resolve(idbDatabase);
    if (idbInitPromise) return idbInitPromise;

    idbInitPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB недоступен'));
        return;
      }

      let settled = false;
      let request;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error('Таймаут открытия IndexedDB'));
      }, 5000);

      try {
        request = indexedDB.open(IDB_NAME, IDB_VERSION);
      } catch (error) {
        clearTimeout(timer);
        reject(error);
        return;
      }

      request.onupgradeneeded = function (event) {
        const database = event.target.result;
        if (!database.objectStoreNames.contains(IDB_STORE)) {
          const store = database.createObjectStore(IDB_STORE, { keyPath: 'id' });
          store.createIndex('entityKey', 'entityKey', { unique: false });
        }
      };

      request.onsuccess = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        idbDatabase = request.result;
        resolve(idbDatabase);
      };

      request.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(request.error || new Error('Не удалось открыть IndexedDB'));
      };
    });

    return idbInitPromise;
  }

  async function initIDB() {
    try {
      await openIDB();
      idbAvailable = true;
    } catch (error) {
      console.warn('IndexedDB недоступен:', error);
      idbAvailable = false;
    }
    updateIDBWarning();
    return idbAvailable;
  }

  function updateIDBWarning() {
    const warning = $('#idbWarning');
    if (!warning) return;
    warning.hidden = idbAvailable;
    ['taskFiles', 'materialFiles'].forEach((id) => {
      const input = document.getElementById(id);
      if (input) input.disabled = !idbAvailable;
    });
  }

  async function saveFile(file, entityType, entityId) {
    if (!idbAvailable) throw new Error('Вложения недоступны');
    const database = await openIDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(IDB_STORE, 'readwrite');
      const store = transaction.objectStore(IDB_STORE);
      const record = {
        id: makeId('file'),
        entityKey: entityType + ':' + entityId,
        entityType: entityType,
        entityId: entityId,
        name: file.name || 'Файл',
        type: file.type || 'application/octet-stream',
        size: file.size || 0,
        blob: file,
        createdAt: new Date().toISOString()
      };
      store.add(record);
      transaction.oncomplete = function () { resolve(record); };
      transaction.onerror = function () { reject(transaction.error || new Error('Ошибка сохранения файла')); };
      transaction.onabort = function () { reject(transaction.error || new Error('Сохранение файла отменено')); };
    });
  }

  async function getFiles(entityType, entityId) {
    if (!idbAvailable) return [];
    const database = await openIDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(IDB_STORE, 'readonly');
      const store = transaction.objectStore(IDB_STORE);
      const index = store.index('entityKey');
      const request = index.getAll(entityType + ':' + entityId);
      request.onsuccess = function () { resolve(request.result || []); };
      request.onerror = function () { reject(request.error || new Error('Ошибка чтения файлов')); };
    });
  }

  async function getAllFiles() {
    if (!idbAvailable) return [];
    const database = await openIDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(IDB_STORE, 'readonly');
      const store = transaction.objectStore(IDB_STORE);
      const request = store.getAll();
      request.onsuccess = function () { resolve(request.result || []); };
      request.onerror = function () { reject(request.error || new Error('Ошибка чтения файлов')); };
    });
  }

  async function deleteFile(fileId) {
    if (!idbAvailable) throw new Error('Вложения недоступны');
    const database = await openIDB();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(IDB_STORE, 'readwrite');
      transaction.objectStore(IDB_STORE).delete(fileId);
      transaction.oncomplete = function () { resolve(true); };
      transaction.onerror = function () { reject(transaction.error || new Error('Ошибка удаления файла')); };
    });
  }

  async function deleteFilesForEntity(entityType, entityId) {
    if (!idbAvailable) return;
    try {
      const files = await getFiles(entityType, entityId);
      await Promise.all(files.map((file) => deleteFile(file.id)));
    } catch (error) {
      console.warn('Не удалось удалить вложения:', error);
    }
  }

  function downloadAttachment(fileId) {
    const file = attachmentCache.get(fileId);
    if (!file || !file.blob) {
      showToast('Файл не найден.', 'error');
      return;
    }
    const url = URL.createObjectURL(file.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name || 'file';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

  // ---------------------------------------------------------
  // Стартовое наполнение
  // ---------------------------------------------------------

  function createInitialState() {
    const now = new Date();

    // Стартовый список задач пуст — задачи добавляются вручную.
    const tasks = [];

    const materials = [
      {
        id: 'm1',
        title: 'Осенний выпуск школьной газеты',
        authorId: 'p1',
        rubric: '',
        submittedAt: offsetDateKey(now, -2),
        url: '',
        text: 'В выпуске: итоги школьного марафона, интервью с классным руководителем, подборка книг от библиотеки и небольшая фотогалерея с праздника осени.',
        format: 'ok',
        createdAt: offsetISO(now, -48),
        favorite: true
      },
      {
        id: 'm2',
        title: 'Репортаж с Дня учителя',
        authorId: 'p6',
        rubric: '',
        submittedAt: offsetDateKey(now, -6),
        url: 'https://example.com/school-day',
        text: '',
        format: 'ok',
        createdAt: offsetISO(now, -24 * 6),
        favorite: false
      },
      {
        id: 'm3',
        title: 'Фотоподборка «Наша перемена»',
        authorId: 'p3',
        rubric: '',
        submittedAt: offsetDateKey(now, -12),
        url: 'https://example.com/photo-story',
        text: '',
        format: 'warn',
        createdAt: offsetISO(now, -24 * 12),
        favorite: true
      },
      {
        id: 'm4',
        title: 'Интервью с руководителем театральной студии',
        authorId: 'p2',
        rubric: '',
        submittedAt: offsetDateKey(now, -34),
        url: '',
        text: 'Разговор о закулисье школьного театра, подготовке к премьере и о том, как рождаются роли. В тексте пока не согласованы две цитаты.',
        format: 'bad',
        createdAt: offsetISO(now, -24 * 34),
        favorite: false
      },
      {
        id: 'm5',
        title: 'Заметка о школьной олимпиаде',
        authorId: 'p5',
        rubric: '',
        submittedAt: offsetDateKey(now, -45),
        url: '',
        text: 'Короткая заметка о победителях школьного этапа олимпиады по русскому языку и литературе. Добавлены комментарии педагогов и список призёров.',
        format: 'ok',
        createdAt: offsetISO(now, -24 * 45),
        favorite: false
      }
    ];

    return {
      version: 2,
      participants: PARTICIPANTS.map((participant) => ({ id: participant.id, name: participant.name })),
      rubrics: [],
      tasks: tasks,
      materials: materials
    };
  }

  // ---------------------------------------------------------
  // Загрузка, проверка и сохранение состояния
  // ---------------------------------------------------------

  function isValidTask(task) {
    return task &&
      typeof task === 'object' &&
      typeof task.title === 'string' &&
      task.title.trim() &&
      task.deadline &&
      !Number.isNaN(new Date(task.deadline).getTime());
  }

  function isValidMaterial(material) {
    return material &&
      typeof material === 'object' &&
      typeof material.title === 'string' &&
      material.title.trim() &&
      material.submittedAt &&
      /^\d{4}-\d{2}-\d{2}$/.test(material.submittedAt);
  }

  function normalizeState(raw) {
    const fallback = createInitialState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;

    const participantIds = new Set(PARTICIPANTS.map((participant) => participant.id));
    // Версия 2: стартовые демонстрационные задачи удалены.
    // Старые данные из версии 1 очищаются один раз, материалы и избранное сохраняются.
    const shouldResetLegacyTasks = (Number(raw.version) || 0) < 2;

    const tasks = shouldResetLegacyTasks
      ? []
      : Array.isArray(raw.tasks)
      ? raw.tasks.filter(isValidTask).map((task) => ({
        id: typeof task.id === 'string' ? task.id : makeId('t'),
        title: String(task.title).trim(),
        assigneeId: participantIds.has(task.assigneeId) ? task.assigneeId : 'p1',
        description: String(task.description || ''),
        deadline: new Date(task.deadline).toISOString(),
        completedAt: task.completedAt && !Number.isNaN(new Date(task.completedAt).getTime())
          ? new Date(task.completedAt).toISOString()
          : null,
        createdAt: task.createdAt || new Date().toISOString(),
        favorite: Boolean(task.favorite)
      }))
      : fallback.tasks;

    const materials = Array.isArray(raw.materials)
      ? raw.materials.filter(isValidMaterial).map((material) => ({
        id: typeof material.id === 'string' ? material.id : makeId('m'),
        title: String(material.title).trim(),
        authorId: participantIds.has(material.authorId) ? material.authorId : 'p1',
        rubric: String(material.rubric || '').trim(),
        submittedAt: dateKeyFromValue(material.submittedAt),
        url: typeof material.url === 'string' ? material.url.trim() : '',
        text: typeof material.text === 'string' ? material.text : '',
        format: ['ok', 'warn', 'bad'].includes(material.format) ? material.format : 'ok',
        createdAt: material.createdAt || new Date().toISOString(),
        favorite: Boolean(material.favorite)
      }))
      : fallback.materials;

    const rubrics = Array.isArray(raw.rubrics)
      ? raw.rubrics.filter((rubric) => rubric && typeof rubric.name === 'string' && rubric.name.trim()).map((rubric) => ({
        id: typeof rubric.id === 'string' ? rubric.id : makeId('r'),
        name: String(rubric.name).trim(),
        description: String(rubric.description || '').trim(),
        createdAt: rubric.createdAt || new Date().toISOString()
      }))
      : [];

    return {
      version: 2,
      participants: PARTICIPANTS.map((participant) => ({ id: participant.id, name: participant.name })),
      rubrics: rubrics,
      tasks: tasks,
      materials: materials
    };
  }

  function loadState() {
    let isNew = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        isNew = true;
        return { state: createInitialState(), isNew: isNew };
      }
      return { state: normalizeState(JSON.parse(raw)), isNew: false };
    } catch (error) {
      console.warn('Не удалось прочитать данные пресс-центра:', error);
      startupNotice = 'Сохранённые данные не удалось прочитать. Показаны стартовые материалы.';
      isNew = true;
      return { state: createInitialState(), isNew: isNew };
    }
  }

  function saveState(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaveStatus(true);
      return true;
    } catch (error) {
      console.warn('Не удалось сохранить данные пресс-центра:', error);
      setSaveStatus(false);
      if (!silent) showToast('Не удалось сохранить изменения в браузере.', 'error');
      return false;
    }
  }

  function setSaveStatus(ok) {
    const status = $('#saveStatus');
    const text = $('#saveStatusText');
    if (!status || !text) return;
    status.classList.toggle('is-error', !ok);
    text.textContent = ok ? 'Данные сохранены' : 'Ошибка сохранения';
    status.title = ok
      ? 'Все изменения сохраняются в localStorage'
      : 'Браузер не разрешил сохранение данных';
  }

  // ---------------------------------------------------------
  // Уведомления и модальные окна
  // ---------------------------------------------------------

  function showToast(message, type, duration) {
    const toast = $('#toast');
    const toastText = $('#toastText');
    const toastIcon = $('#toastIcon');
    if (!toast || !toastText) return;

    if (toastTimer) clearTimeout(toastTimer);
    toastText.textContent = message;
    toastIcon.textContent = type === 'error' ? '!' : '✓';
    toast.classList.toggle('is-error', type === 'error');
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      toastTimer = null;
    }, duration || 3600);
  }

  function hideToast() {
    const toast = $('#toast');
    if (!toast) return;
    toast.classList.remove('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    setTimeout(() => {
      const focusable = modal.querySelector('[autofocus]') ||
        modal.querySelector('input:not([type="hidden"]), select, textarea') ||
        modal.querySelector('button');
      if (focusable) focusable.focus({ preventScroll: true });
    }, 50);
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.is-open')) {
      document.body.classList.remove('modal-open');
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      try {
        lastFocusedElement.focus({ preventScroll: true });
      } catch (error) {
        // Элемент мог исчезнуть после удаления — это нормально.
      }
    }
    lastFocusedElement = null;
  }

  function askConfirm(options) {
    return new Promise((resolve) => {
      const settings = Object.assign({
        title: 'Удалить запись?',
        message: 'Это действие нельзя отменить.',
        confirmLabel: 'Удалить'
      }, options || {});

      confirmResolver = resolve;
      $('#confirmTitle').textContent = settings.title;
      $('#confirmMessage').textContent = settings.message;
      $('#confirmOk').textContent = settings.confirmLabel;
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

  function showFormError(elementId, message) {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = message;
    element.hidden = false;
  }

  function clearFormError(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = '';
    element.hidden = true;
  }

  function resetFormErrors() {
    ['taskFormError', 'materialFormError', 'rubricFormError'].forEach(clearFormError);
  }

  // ---------------------------------------------------------
  // Статусы задач
  // ---------------------------------------------------------

  function taskStatus(task) {
    const deadline = new Date(task.deadline).getTime();
    if (task.completedAt) {
      const completed = new Date(task.completedAt).getTime();
      return completed <= deadline ? 'on-time' : 'late';
    }
    return Date.now() > deadline ? 'overdue' : 'in-progress';
  }

  function taskStatusMeta(task) {
    return TASK_STATUSES[taskStatus(task)] || TASK_STATUSES['in-progress'];
  }

  function taskStatusPriority(task) {
    const priorities = {
      overdue: 0,
      'in-progress': 1,
      late: 2,
      'on-time': 3
    };
    return priorities[taskStatus(task)] ?? 4;
  }

  // ---------------------------------------------------------
  // Рубрики
  // ---------------------------------------------------------

  function renderRubrics() {
    const root = $('#rubricsContent');
    const addButton = $('#addRubricBtn');
    if (!root) return;

    if (!RUBRICS_ENABLED) {
      if (addButton) addButton.hidden = true;
      root.innerHTML =
        '<div class="development-card">' +
          '<div class="development-icon" aria-hidden="true">🚧</div>' +
          '<span class="development-badge">Раздел в разработке</span>' +
          '<h1>Рубрики — в разработке</h1>' +
          '<p class="development-text">Скоро здесь появится список рубрик пресс-центра. Следите за обновлениями!</p>' +
          '<p class="development-footnote">Структура раздела уже подготовлена — его можно включить без переписывания приложения.</p>' +
        '</div>';
      return;
    }

    if (addButton) addButton.hidden = false;

    if (!state.rubrics.length) {
      root.innerHTML =
        '<div class="empty-state">' +
          '<span class="empty-icon" aria-hidden="true">🧩</span>' +
          '<h2 class="empty-title">Рубрик пока нет</h2>' +
          '<p class="empty-text">Добавьте первую рубрику пресс-центра.</p>' +
        '</div>';
      return;
    }

    root.innerHTML = '<div class="archive-grid">' + state.rubrics.map((rubric) =>
      '<article class="material-card">' +
        '<div class="material-card__head"><span class="badge badge--ok">Рубрика</span></div>' +
        '<h2 class="material-card__title">' + escapeHTML(rubric.name) + '</h2>' +
        (rubric.description ? '<p class="task-card__desc">' + escapeHTML(rubric.description) + '</p>' : '') +
      '</article>'
    ).join('') + '</div>';
  }

  // ---------------------------------------------------------
  // Задачи — вычисления и рендер
  // ---------------------------------------------------------

  function getFilteredTasks() {
    const weekStart = startOfWeek(new Date()).getTime();
    const weekEnd = endOfWeek(new Date()).getTime();
    const search = normalizeSearch(ui.taskSearch);

    return state.tasks
      .filter((task) => {
        const status = taskStatus(task);
        if (ui.taskAssignee !== 'all' && task.assigneeId !== ui.taskAssignee) return false;
        if (ui.taskStatus !== 'all' && status !== ui.taskStatus) return false;
        if (ui.taskPeriod === 'overdue' && status !== 'overdue') return false;
        if (ui.taskPeriod === 'week') {
          const deadline = new Date(task.deadline).getTime();
          if (deadline < weekStart || deadline > weekEnd) return false;
        }
        if (ui.taskFavoritesOnly && !task.favorite) return false;
        if (search && !normalizeSearch(task.title).includes(search)) return false;
        return true;
      })
      .sort((a, b) => {
        const priorityDiff = taskStatusPriority(a) - taskStatusPriority(b);
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(a.deadline) - new Date(b.deadline);
      });
  }

  function renderTaskStats() {
    const root = $('#taskStats');
    if (!root) return;

    const total = state.tasks.length;
    const inProgress = state.tasks.filter((task) => taskStatus(task) === 'in-progress').length;
    const overdue = state.tasks.filter((task) => taskStatus(task) === 'overdue').length;
    const completed = state.tasks.filter((task) => Boolean(task.completedAt)).length;

    root.innerHTML =
      '<div class="stat-card stat-card--slate"><span class="stat-icon" aria-hidden="true">📋</span><div class="stat-copy"><strong>' + total + '</strong><span>Всего задач</span></div></div>' +
      '<div class="stat-card stat-card--yellow"><span class="stat-icon" aria-hidden="true">🟡</span><div class="stat-copy"><strong>' + inProgress + '</strong><span>В работе</span></div></div>' +
      '<div class="stat-card stat-card--red"><span class="stat-icon" aria-hidden="true">🔴</span><div class="stat-copy"><strong>' + overdue + '</strong><span>Просрочено</span></div></div>' +
      '<div class="stat-card stat-card--green"><span class="stat-icon" aria-hidden="true">✅</span><div class="stat-copy"><strong>' + completed + '</strong><span>Выполнено</span></div></div>';
  }

  function taskCardHTML(task, index) {
    const status = taskStatus(task);
    const statusMeta = taskStatusMeta(task);
    const deadline = new Date(task.deadline).getTime();
    const isOverdue = status === 'overdue';
    const completedAt = task.completedAt;
    const hoursLeft = (deadline - Date.now()) / (60 * 60 * 1000);
    const isUrgent = !completedAt && hoursLeft > 0 && hoursLeft <= 24;
    const completeButton = !completedAt
      ? '<button class="btn-mini btn-mini--success" type="button" data-action="complete-task" data-id="' + escapeHTML(task.id) + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>Отметить выполненным' +
        '</button>'
      : '<button class="btn-mini" type="button" data-action="reopen-task" data-id="' + escapeHTML(task.id) + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-undo"></use></svg>Вернуть в работу' +
        '</button>';

    return '<article class="task-card status-' + status + (isUrgent ? ' is-urgent' : '') + '" style="--i:' + index + '">' +
      '<div class="task-card__head">' +
        '<h2 class="task-card__title">' + escapeHTML(task.title) + '</h2>' +
        '<div class="card-head-actions">' +
          '<button class="favorite-btn' + (task.favorite ? ' is-active' : '') + '" type="button" data-action="toggle-task-favorite" data-id="' + escapeHTML(task.id) + '" aria-label="' + (task.favorite ? 'Убрать из избранного' : 'Добавить в избранное') + '" aria-pressed="' + Boolean(task.favorite) + '">' +
            (task.favorite ? '★' : '☆') +
          '</button>' +
          '<span class="badge ' + statusMeta.className + '">' + statusMeta.icon + ' ' + statusMeta.label + '</span>' +
        '</div>' +
      '</div>' +
      (task.description ? '<p class="task-card__desc">' + escapeHTML(task.description) + '</p>' : '') +
      '<div class="task-card__meta">' +
        personHTML(task.assigneeId) +
        '<span class="meta-item ' + (isOverdue ? 'is-danger' : '') + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-clock"></use></svg>' +
          'Дедлайн: ' + escapeHTML(formatDateTime(task.deadline)) +
        '</span>' +
        (completedAt
          ? '<span class="meta-item is-success"><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>Сдано: ' + escapeHTML(formatDateTime(completedAt)) + '</span>'
          : '') +
        (isUrgent ? '<span class="meta-item is-danger"><svg class="icon" aria-hidden="true"><use href="#i-alert"></use></svg>Осталось меньше 24 часов</span>' : '') +
      '</div>' +
      '<div class="attachments-slot" data-attachments-for="task:' + escapeHTML(task.id) + '"></div>' +
      '<div class="task-card__actions">' +
        completeButton +
        '<span class="spacer"></span>' +
        '<button class="btn-mini" type="button" data-action="edit-task" data-id="' + escapeHTML(task.id) + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-edit"></use></svg>Редактировать' +
        '</button>' +
        '<button class="btn-mini btn-mini--danger" type="button" data-action="delete-task" data-id="' + escapeHTML(task.id) + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>Удалить' +
        '</button>' +
      '</div>' +
    '</article>';
  }

  function renderTasks() {
    renderTaskStats();
    const root = $('#tasksList');
    const info = $('#taskResultInfo');
    if (!root) return;

    const tasks = getFilteredTasks();
    if (info) {
      info.innerHTML = 'Показано <strong>' + tasks.length + '</strong> из ' + state.tasks.length + ' задач';
    }

    if (!tasks.length) {
      const filtersActive = ui.taskSearch || ui.taskAssignee !== 'all' || ui.taskStatus !== 'all' || ui.taskPeriod !== 'all' || ui.taskFavoritesOnly;
      root.innerHTML =
        '<div class="empty-state">' +
          '<span class="empty-icon" aria-hidden="true">' + (state.tasks.length ? '🔎' : '🗒️') + '</span>' +
          '<h2 class="empty-title">' + (state.tasks.length ? 'По фильтрам ничего не найдено' : 'Задач пока нет') + '</h2>' +
          '<p class="empty-text">' + (state.tasks.length
            ? 'Измените фильтры или сбросьте их, чтобы увидеть все задачи.'
            : 'Добавьте первую задачу, чтобы начать планировать работу редакции.') + '</p>' +
          (filtersActive
            ? '<button class="btn btn-secondary" type="button" data-action="reset-task-filters">Сбросить фильтры</button>'
            : '<button class="btn btn-primary" type="button" data-action="add-task">Добавить задачу</button>') +
        '</div>';
      return;
    }

    root.innerHTML = tasks.map(taskCardHTML).join('');
    hydrateAttachments();
  }

  // ---------------------------------------------------------
  // Рейтинг
  // ---------------------------------------------------------

  function getRatingData() {
    return state.participants.map((participant) => {
      const tasks = state.tasks.filter((task) => task.assigneeId === participant.id);
      let onTime = 0;
      let late = 0;
      let overdue = 0;
      let inProgress = 0;

      tasks.forEach((task) => {
        const status = taskStatus(task);
        if (status === 'on-time') onTime += 1;
        else if (status === 'late') late += 1;
        else if (status === 'overdue') overdue += 1;
        else inProgress += 1;
      });

      const total = tasks.length;
      const breaches = late + overdue;
      const discipline = total ? Math.round((onTime / total) * 100) : 0;
      const score = Math.max(0, onTime * 10 + late * 5 - overdue * 5);

      return {
        participant: participant,
        total: total,
        onTime: onTime,
        late: late,
        overdue: overdue,
        inProgress: inProgress,
        breaches: breaches,
        discipline: discipline,
        score: score
      };
    });
  }

  function sortRatingData(data) {
    return data.slice().sort((a, b) => {
      if (ui.ratingSort === 'discipline') {
        return (b.discipline - a.discipline) ||
          (b.onTime - a.onTime) ||
          (b.score - a.score) ||
          a.participant.name.localeCompare(b.participant.name, 'ru');
      }
      return (b.score - a.score) ||
        (b.discipline - a.discipline) ||
        (b.onTime - a.onTime) ||
        a.participant.name.localeCompare(b.participant.name, 'ru');
    });
  }

  function renderRatingSummary(data) {
    const root = $('#ratingSummary');
    if (!root) return;

    const totalTasks = state.tasks.length;
    const onTime = state.tasks.filter((task) => taskStatus(task) === 'on-time').length;
    const breaches = state.tasks.filter((task) => {
      const status = taskStatus(task);
      return status === 'late' || status === 'overdue';
    }).length;
    const average = data.length
      ? Math.round(data.reduce((sum, item) => sum + item.discipline, 0) / data.length)
      : 0;

    root.innerHTML =
      '<div class="stat-card stat-card--slate"><span class="stat-icon" aria-hidden="true">📋</span><div class="stat-copy"><strong>' + totalTasks + '</strong><span>Всего задач</span></div></div>' +
      '<div class="stat-card stat-card--green"><span class="stat-icon" aria-hidden="true">✅</span><div class="stat-copy"><strong>' + onTime + '</strong><span>Вовремя</span></div></div>' +
      '<div class="stat-card stat-card--red"><span class="stat-icon" aria-hidden="true">🔴</span><div class="stat-copy"><strong>' + breaches + '</strong><span>Просрочено</span></div></div>' +
      '<div class="stat-card stat-card--yellow"><span class="stat-icon" aria-hidden="true">📈</span><div class="stat-copy"><strong>' + average + '%</strong><span>Средняя дисциплина</span></div></div>';
  }

  function renderPodium(data) {
    const root = $('#ratingPodium');
    if (!root) return;

    if (!state.tasks.length) {
      root.innerHTML =
        '<div class="empty-state rating-empty-card">' +
          '<span class="empty-icon" aria-hidden="true">📊</span>' +
          '<h2 class="empty-title">Рейтинг пока пуст</h2>' +
          '<p class="empty-text">Добавьте первые задачи — рейтинг и медали появятся автоматически.</p>' +
          '<button class="btn btn-primary" type="button" data-action="add-task">Добавить задачу</button>' +
        '</div>';
      return;
    }

    const top = data.slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];
    const places = ['Первое место', 'Второе место', 'Третье место'];

    root.innerHTML = top.map((item, index) =>
      '<article class="podium-card podium-card--' + (index + 1) + '">' +
        '<div class="podium-top">' +
          '<span class="podium-medal" aria-hidden="true">' + medals[index] + '</span>' +
          '<span class="podium-place">' + places[index] + '</span>' +
        '</div>' +
        '<h3 class="podium-name">' + escapeHTML(item.participant.name) + '</h3>' +
        '<div class="podium-score"><strong>' + item.score + '</strong><span>баллов</span></div>' +
        '<div class="podium-meta">Дисциплина ' + item.discipline + '% · задач: ' + item.total + '</div>' +
      '</article>'
    ).join('');
  }

  function drawChart() {
    const root = $('#completionChart');
    if (!root) return;

    const now = new Date();
    const currentWeek = startOfWeek(now);
    const weeks = [];

    for (let index = 7; index >= 0; index -= 1) {
      const start = new Date(currentWeek);
      start.setDate(start.getDate() - index * 7);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      weeks.push({
        start: start,
        end: end,
        count: 0,
        label: pad2(start.getDate()) + '.' + pad2(start.getMonth() + 1)
      });
    }

    state.tasks.forEach((task) => {
      if (!task.completedAt || taskStatus(task) !== 'on-time') return;
      const completed = new Date(task.completedAt);
      const week = weeks.find((item) => completed >= item.start && completed <= item.end);
      if (week) week.count += 1;
    });

    const width = 720;
    const height = 270;
    const left = 42;
    const right = 22;
    const top = 34;
    const bottom = 44;
    const chartHeight = height - top - bottom;
    const chartWidth = width - left - right;
    const slot = chartWidth / weeks.length;
    const barWidth = Math.min(46, slot * 0.54);
    const maxValue = Math.max(4, ...weeks.map((week) => week.count));

    let svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Столбчатая диаграмма выполненных вовремя задач за последние 8 недель" preserveAspectRatio="xMidYMid meet">';

    // Сетка и подписи оси значений.
    for (let step = 0; step <= 4; step += 1) {
      const value = Math.round((maxValue / 4) * step);
      const y = top + chartHeight - (chartHeight / 4) * step;
      svg += '<line x1="' + left + '" y1="' + y + '" x2="' + (width - right) + '" y2="' + y + '" class="chart-grid-line" />';
      svg += '<text x="' + (left - 10) + '" y="' + (y + 4) + '" class="chart-axis-value" text-anchor="end">' + value + '</text>';
    }

    weeks.forEach((week, index) => {
      const x = left + slot * index + (slot - barWidth) / 2;
      const barHeight = week.count ? Math.max(4, (week.count / maxValue) * chartHeight) : 2;
      const y = top + chartHeight - barHeight;
      svg += '<rect x="' + x + '" y="' + y + '" width="' + barWidth + '" height="' + barHeight + '" rx="8" class="chart-bar' + (week.count ? '' : ' is-empty') + '" />';
      svg += '<text x="' + (x + barWidth / 2) + '" y="' + (y - 9) + '" class="chart-value" text-anchor="middle">' + week.count + '</text>';
      svg += '<text x="' + (x + barWidth / 2) + '" y="' + (height - 18) + '" class="chart-label" text-anchor="middle">' + week.label + '</text>';
    });

    svg += '<line x1="' + left + '" y1="' + (top + chartHeight) + '" x2="' + (width - right) + '" y2="' + (top + chartHeight) + '" class="chart-axis-line" />';
    svg += '</svg>';
    root.innerHTML = svg;
  }

  function renderRating() {
    const data = getRatingData();
    const sorted = sortRatingData(data);
    renderRatingSummary(data);
    drawChart();
    renderPodium(sorted);

    const body = $('#ratingBody');
    if (!body) return;

    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
    const hasTasks = state.tasks.length > 0;

    body.innerHTML = sorted.map((item, index) => {
      const place = index + 1;
      const medal = hasTasks ? medals[place] : null;
      const rank = medal
        ? '<span class="rank-badge"><span class="rank-medal" aria-hidden="true">' + medal + '</span><span class="visually-hidden">' + place + ' место</span></span>'
        : '<span class="rank-badge">' + String(place).padStart(2, '0') + '</span>';

      return '<tr>' +
        '<td class="rank-cell">' + rank + '</td>' +
        '<td class="member-cell"><div class="member-main">' + avatarHTML(item.participant.id) + '<span class="member-name">' + escapeHTML(item.participant.name) + '</span></div></td>' +
        '<td class="number-cell" data-label="Всего">' + item.total + '</td>' +
        '<td class="number-cell" data-label="Вовремя">' + item.onTime + '</td>' +
        '<td class="number-cell' + (item.breaches ? ' is-danger' : '') + '" data-label="Просрочено">' + item.breaches + '</td>' +
        '<td class="discipline-cell">' +
          '<div class="discipline-top"><span>Дисциплина</span><strong>' + item.discipline + '%</strong></div>' +
          '<div class="progress-track" aria-label="Дисциплина ' + item.discipline + '%"><div class="progress-fill' + (item.discipline < 60 ? ' is-low' : '') + '" style="width:' + item.discipline + '%"></div></div>' +
        '</td>' +
        '<td class="score-cell" data-label="Балл">' + item.score + '</td>' +
      '</tr>';
    }).join('');
  }

  // ---------------------------------------------------------
  // Архив материалов
  // ---------------------------------------------------------

  function getFilteredMaterials() {
    const search = normalizeSearch(ui.archiveSearch);
    const today = new Date();
    const currentMonth = currentMonthKey(today);
    const lastMonth = previousMonthKey(today);

    return state.materials
      .filter((material) => {
        if (ui.archiveAuthor !== 'all' && material.authorId !== ui.archiveAuthor) return false;

        const materialMonth = material.submittedAt.slice(0, 7);
        if (ui.archiveDate === 'current' && materialMonth !== currentMonth) return false;
        if (ui.archiveDate === 'last' && materialMonth !== lastMonth) return false;
        if (ui.archiveDate === 'custom') {
          if (ui.archiveFrom && material.submittedAt < ui.archiveFrom) return false;
          if (ui.archiveTo && material.submittedAt > ui.archiveTo) return false;
        }
        if (ui.archiveFavoritesOnly && !material.favorite) return false;

        if (search && !normalizeSearch(material.title).includes(search)) return false;
        return true;
      })
      .sort((a, b) => {
        if (ui.archiveSort === 'author') {
          return participantName(a.authorId).localeCompare(participantName(b.authorId), 'ru') ||
            b.submittedAt.localeCompare(a.submittedAt);
        }
        if (ui.archiveSort === 'title') {
          return a.title.localeCompare(b.title, 'ru');
        }
        return b.submittedAt.localeCompare(a.submittedAt) ||
          a.title.localeCompare(b.title, 'ru');
      });
  }

  function materialCardHTML(material, index) {
    const format = MATERIAL_FORMATS[material.format] || MATERIAL_FORMATS.ok;
    const url = safeHttpUrl(material.url);
    const hasText = Boolean(material.text && material.text.trim());
    const actionButtons = [];

    if (url) {
      actionButtons.push(
        '<a class="btn-mini" href="' + escapeHTML(url) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg>Открыть материал' +
        '</a>'
      );
    }

    if (hasText) {
      actionButtons.push(
        '<button class="btn-mini" type="button" data-action="toggle-material-text" aria-expanded="false">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-file"></use></svg><span class="js-text-label">Показать текст</span>' +
        '</button>'
      );
    }

    return '<article class="material-card" style="--i:' + index + '">' +
      '<div class="material-card__head">' +
        '<span class="badge ' + format.className + '">' + format.icon + ' ' + format.label + '</span>' +
        '<div class="card-head-actions">' +
          '<button class="favorite-btn' + (material.favorite ? ' is-active' : '') + '" type="button" data-action="toggle-material-favorite" data-id="' + escapeHTML(material.id) + '" aria-label="' + (material.favorite ? 'Убрать из избранного' : 'Добавить в избранное') + '" aria-pressed="' + Boolean(material.favorite) + '">' +
            (material.favorite ? '★' : '☆') +
          '</button>' +
          '<span class="material-date">' + escapeHTML(formatDateKey(material.submittedAt)) + '</span>' +
        '</div>' +
      '</div>' +
      '<h2 class="material-card__title">' + escapeHTML(material.title) + '</h2>' +
      '<div class="material-card__meta">' +
        personHTML(material.authorId) +
        '<span class="material-rubric">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-folder"></use></svg>' +
          escapeHTML(material.rubric || 'Без рубрики') +
        '</span>' +
      '</div>' +
      (hasText ? '<div class="material-text" hidden>' + escapeHTML(material.text) + '</div>' : '') +
      '<div class="attachments-slot" data-attachments-for="material:' + escapeHTML(material.id) + '"></div>' +
      '<div class="material-card__actions">' +
        actionButtons.join('') +
        '<span class="spacer"></span>' +
        '<button class="btn-mini" type="button" data-action="edit-material" data-id="' + escapeHTML(material.id) + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-edit"></use></svg>Редактировать' +
        '</button>' +
        '<button class="btn-mini btn-mini--danger" type="button" data-action="delete-material" data-id="' + escapeHTML(material.id) + '">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>Удалить' +
        '</button>' +
      '</div>' +
    '</article>';
  }

  function renderArchive() {
    const root = $('#archiveList');
    const info = $('#archiveResultInfo');
    const customRange = $('#archiveCustomRange');
    if (customRange) customRange.hidden = ui.archiveDate !== 'custom';
    if (!root) return;

    const materials = getFilteredMaterials();
    if (info) {
      info.innerHTML = 'Показано <strong>' + materials.length + '</strong> из ' + state.materials.length + ' материалов';
    }

    if (!materials.length) {
      const filtersActive = ui.archiveSearch || ui.archiveAuthor !== 'all' || ui.archiveDate !== 'all' || ui.archiveFavoritesOnly;
      root.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' +
          '<span class="empty-icon" aria-hidden="true">' + (state.materials.length ? '🔎' : '🗂️') + '</span>' +
          '<h2 class="empty-title">' + (state.materials.length ? 'Материалы не найдены' : 'Пока нет готовых материалов — добавьте первый') + '</h2>' +
          '<p class="empty-text">' + (state.materials.length
            ? 'Попробуйте изменить фильтры или выбрать другой период.'
            : 'Архив наполнится, когда редакция сдаст первые работы.') + '</p>' +
          (filtersActive
            ? '<button class="btn btn-secondary" type="button" data-action="reset-archive-filters">Сбросить фильтры</button>'
            : '<button class="btn btn-primary" type="button" data-action="add-material">Добавить материал</button>') +
        '</div>';
      return;
    }

    root.innerHTML = materials.map(materialCardHTML).join('');
    hydrateAttachments();
  }

  // ---------------------------------------------------------
  // Вложения: отрисовка и выбор файлов
  // ---------------------------------------------------------

  async function hydrateAttachments() {
    const slots = $$('.attachments-slot');
    if (!slots.length) return;

    if (!idbAvailable) {
      slots.forEach((slot) => {
        slot.innerHTML = '<div class="attachments-unavailable">📎 Вложения недоступны в этом браузере</div>';
      });
      return;
    }

    try {
      const files = await getAllFiles();
      attachmentCache = new Map(files.map((file) => [file.id, file]));
      const groups = new Map();
      files.forEach((file) => {
        if (!groups.has(file.entityKey)) groups.set(file.entityKey, []);
        groups.get(file.entityKey).push(file);
      });

      slots.forEach((slot) => {
        const key = slot.getAttribute('data-attachments-for');
        const list = (groups.get(key) || []).slice().sort((a, b) =>
          String(a.createdAt).localeCompare(String(b.createdAt))
        );

        if (!list.length) {
          slot.innerHTML = '';
          return;
        }

        slot.innerHTML =
          '<div class="attachments-title">📎 Вложения <span>' + list.length + '</span></div>' +
          '<div class="attachment-list">' +
            list.map((file) =>
              '<div class="attachment-item">' +
                '<span class="attachment-icon" aria-hidden="true">' + fileTypeIcon(file) + '</span>' +
                '<span class="attachment-info">' +
                  '<strong>' + escapeHTML(file.name) + '</strong>' +
                  '<small>' + escapeHTML(formatFileSize(file.size)) + '</small>' +
                '</span>' +
                '<button class="attachment-btn" type="button" data-action="download-file" data-file-id="' + escapeHTML(file.id) + '">Скачать</button>' +
                '<button class="attachment-remove" type="button" data-action="delete-file" data-file-id="' + escapeHTML(file.id) + '" aria-label="Удалить вложение ' + escapeHTML(file.name) + '">×</button>' +
              '</div>'
            ).join('') +
          '</div>';
      });
    } catch (error) {
      console.warn('Не удалось загрузить вложения:', error);
      slots.forEach((slot) => {
        slot.innerHTML = '<div class="attachments-unavailable">Не удалось загрузить вложения</div>';
      });
    }
  }

  function updatePendingFiles(type) {
    const files = type === 'task' ? pendingTaskFiles : pendingMaterialFiles;
    const root = document.getElementById(type + 'PendingFiles');
    if (!root) return;

    if (!files.length) {
      root.innerHTML = '';
      return;
    }

    root.innerHTML = '<span class="pending-files__label">Будут прикреплены:</span>' +
      files.map((file, index) =>
        '<span class="pending-file">' +
          '<span aria-hidden="true">' + fileTypeIcon(file) + '</span>' +
          '<span>' + escapeHTML(file.name) + '</span>' +
          '<button type="button" data-action="remove-pending-file" data-file-type="' + type + '" data-file-index="' + index + '" aria-label="Убрать файл ' + escapeHTML(file.name) + '">×</button>' +
        '</span>'
      ).join('');
  }

  function handleFileInput(type, input) {
    const limit = 25 * 1024 * 1024;
    const selected = Array.from(input.files || []);
    const accepted = selected.filter((file) => file.size <= limit);
    if (accepted.length !== selected.length) {
      showToast('Файлы больше 25 МБ не добавлены.', 'error');
    }
    if (type === 'task') pendingTaskFiles = accepted;
    else pendingMaterialFiles = accepted;
    updatePendingFiles(type);
  }

  async function attachPendingFiles(type, entityId) {
    const files = type === 'task' ? pendingTaskFiles.slice() : pendingMaterialFiles.slice();
    if (!files.length) return;
    if (!idbAvailable) {
      showToast('Вложения недоступны в этом браузере.', 'error');
      return;
    }

    let saved = 0;
    for (const file of files) {
      try {
        await saveFile(file, type, entityId);
        saved += 1;
      } catch (error) {
        console.warn('Не удалось сохранить вложение:', error);
      }
    }

    if (type === 'task') {
      pendingTaskFiles = [];
      const input = $('#taskFiles');
      if (input) input.value = '';
      updatePendingFiles('task');
    } else {
      pendingMaterialFiles = [];
      const input = $('#materialFiles');
      if (input) input.value = '';
      updatePendingFiles('material');
    }

    if (saved < files.length) showToast('Не все вложения удалось сохранить.', 'error');
  }

  // ---------------------------------------------------------
  // Общий рендер и вкладки
  // ---------------------------------------------------------

  function updateTodayLabel() {
    const label = $('#todayLabel');
    if (!label) return;
    const formatted = new Intl.DateTimeFormat('ru-RU', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date()).replace(' г.', '');
    label.textContent = capitalize(formatted);
  }

  function updateTabBadges() {
    const tasksBadge = $('#badgeTasks');
    const archiveBadge = $('#badgeArchive');
    if (tasksBadge) tasksBadge.textContent = state.tasks.length;
    if (archiveBadge) archiveBadge.textContent = state.materials.length;
  }

  function renderAll() {
    updateTodayLabel();
    renderRubrics();
    renderTasks();
    renderRating();
    renderArchive();
    updateTabBadges();
  }

  function setActiveTab(tab, options) {
    if (!['rubrics', 'tasks', 'rating', 'archive'].includes(tab)) return;
    ui.activeTab = tab;

    $$('.tab-btn').forEach((button) => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });

    $$('.panel').forEach((panel) => {
      const active = panel.dataset.panel === tab;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    if (tab === 'tasks') renderTasks();
    if (tab === 'rating') renderRating();
    if (tab === 'archive') renderArchive();
    if (tab === 'rubrics') renderRubrics();

    if (!options || options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // ---------------------------------------------------------
  // Заполнение списков участников
  // ---------------------------------------------------------

  function fillParticipantSelect(select, includeAll, allLabel) {
    if (!select) return;
    const currentValue = select.value;
    const options = [];
    if (includeAll) {
      options.push('<option value="all">' + escapeHTML(allLabel || 'Все участники') + '</option>');
    }
    state.participants.forEach((participant) => {
      options.push('<option value="' + escapeHTML(participant.id) + '">' + escapeHTML(participant.name) + '</option>');
    });
    select.innerHTML = options.join('');
    if (currentValue) select.value = currentValue;
    if (includeAll && !select.value) select.value = 'all';
  }

  function fillAllParticipantSelects() {
    fillParticipantSelect($('#taskAssigneeFilter'), true, 'Все участники');
    fillParticipantSelect($('#taskAssignee'), false);
    fillParticipantSelect($('#archiveAuthorFilter'), true, 'Все авторы');
    fillParticipantSelect($('#materialAuthor'), false);
  }

  // ---------------------------------------------------------
  // Модальные окна: задачи
  // ---------------------------------------------------------

  function openTaskModal(taskId) {
    const task = taskId ? state.tasks.find((item) => item.id === taskId) : null;
    const form = $('#taskForm');
    if (!form) return;

    resetFormErrors();
    form.reset();
    pendingTaskFiles = [];
    const fileInput = $('#taskFiles');
    if (fileInput) fileInput.value = '';
    updatePendingFiles('task');
    $('#taskId').value = task ? task.id : '';
    $('#taskModalTitle').textContent = task ? 'Редактировать задачу' : 'Новая задача';
    $('#taskTitle').value = task ? task.title : '';
    $('#taskAssignee').value = task ? task.assigneeId : (state.participants[0] && state.participants[0].id);
    $('#taskDeadline').value = task ? toDateTimeLocalValue(task.deadline) : defaultTaskDeadline();
    $('#taskDescription').value = task ? task.description : '';
    openModal('taskModal');
  }

  async function handleTaskSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormError('taskFormError');

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const id = $('#taskId').value;
    const title = $('#taskTitle').value.trim();
    const assigneeId = $('#taskAssignee').value;
    const deadlineValue = $('#taskDeadline').value;
    const description = $('#taskDescription').value.trim();
    const deadlineDate = new Date(deadlineValue);

    if (!title) {
      showFormError('taskFormError', 'Введите название задачи.');
      return;
    }
    if (!getParticipant(assigneeId)) {
      showFormError('taskFormError', 'Выберите ответственного.');
      return;
    }
    if (Number.isNaN(deadlineDate.getTime())) {
      showFormError('taskFormError', 'Укажите корректный дедлайн.');
      return;
    }

    let entityId = id;
    if (id) {
      const task = state.tasks.find((item) => item.id === id);
      if (!task) return;
      task.title = title;
      task.assigneeId = assigneeId;
      task.deadline = deadlineDate.toISOString();
      task.description = description;
      saveState();
      showToast('Задача обновлена.');
    } else {
      entityId = makeId('t');
      state.tasks.push({
        id: entityId,
        title: title,
        assigneeId: assigneeId,
        description: description,
        deadline: deadlineDate.toISOString(),
        completedAt: null,
        createdAt: new Date().toISOString(),
        favorite: false
      });
      saveState();
      showToast('Новая задача добавлена.');
    }

    await attachPendingFiles('task', entityId);
    closeModal('taskModal');
    renderAll();
  }

  function completeTask(taskId) {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task || task.completedAt) return;
    task.completedAt = new Date().toISOString();
    const status = taskStatus(task);
    saveState();
    renderAll();
    showToast(
      status === 'on-time'
        ? 'Задача выполнена вовремя.'
        : 'Задача выполнена с опозданием — дедлайн уже прошёл.',
      status === 'on-time' ? 'success' : 'error'
    );
  }

  function reopenTask(taskId) {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    task.completedAt = null;
    saveState();
    renderAll();
    showToast('Задача возвращена в работу.');
  }

  async function deleteTask(taskId) {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    const confirmed = await askConfirm({
      title: 'Удалить задачу?',
      message: 'Задача «' + task.title + '» и её отметка о выполнении будут удалены.',
      confirmLabel: 'Удалить задачу'
    });
    if (!confirmed) return;
    state.tasks = state.tasks.filter((item) => item.id !== taskId);
    await deleteFilesForEntity('task', taskId);
    saveState();
    renderAll();
    showToast('Задача удалена.');
  }

  // ---------------------------------------------------------
  // Модальные окна: материалы
  // ---------------------------------------------------------

  function openMaterialModal(materialId) {
    const material = materialId ? state.materials.find((item) => item.id === materialId) : null;
    const form = $('#materialForm');
    if (!form) return;

    resetFormErrors();
    form.reset();
    pendingMaterialFiles = [];
    const fileInput = $('#materialFiles');
    if (fileInput) fileInput.value = '';
    updatePendingFiles('material');
    $('#materialId').value = material ? material.id : '';
    $('#materialModalTitle').textContent = material ? 'Редактировать материал' : 'Новый материал';
    $('#materialTitle').value = material ? material.title : '';
    $('#materialAuthor').value = material ? material.authorId : (state.participants[0] && state.participants[0].id);
    $('#materialDate').value = material ? material.submittedAt : todayDateKey();
    $('#materialFormat').value = material ? material.format : 'ok';
    $('#materialRubric').value = material ? material.rubric : '';
    $('#materialUrl').value = material ? material.url : '';
    $('#materialText').value = material ? material.text : '';
    openModal('materialModal');
  }

  async function handleMaterialSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearFormError('materialFormError');

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const id = $('#materialId').value;
    const title = $('#materialTitle').value.trim();
    const authorId = $('#materialAuthor').value;
    const submittedAt = $('#materialDate').value;
    const format = $('#materialFormat').value;
    const rubric = $('#materialRubric').value.trim();
    const url = $('#materialUrl').value.trim();
    const text = $('#materialText').value.trim();

    if (!title) {
      showFormError('materialFormError', 'Введите название материала.');
      return;
    }
    if (!getParticipant(authorId)) {
      showFormError('materialFormError', 'Выберите автора материала.');
      return;
    }
    if (!submittedAt || !/^\d{4}-\d{2}-\d{2}$/.test(submittedAt)) {
      showFormError('materialFormError', 'Укажите дату сдачи.');
      return;
    }
    if (url && !safeHttpUrl(url)) {
      showFormError('materialFormError', 'Ссылка должна начинаться с http:// или https://.');
      return;
    }
    if (!url && !text) {
      showFormError('materialFormError', 'Добавьте ссылку на материал или вставьте текст.');
      return;
    }
    if (!MATERIAL_FORMATS[format]) {
      showFormError('materialFormError', 'Выберите оценку оформления.');
      return;
    }

    let entityId = id;
    if (id) {
      const material = state.materials.find((item) => item.id === id);
      if (!material) return;
      material.title = title;
      material.authorId = authorId;
      material.submittedAt = submittedAt;
      material.format = format;
      material.rubric = rubric;
      material.url = url;
      material.text = text;
      saveState();
      showToast('Материал обновлён.');
    } else {
      entityId = makeId('m');
      state.materials.push({
        id: entityId,
        title: title,
        authorId: authorId,
        submittedAt: submittedAt,
        format: format,
        rubric: rubric,
        url: url,
        text: text,
        createdAt: new Date().toISOString(),
        favorite: false
      });
      saveState();
      showToast('Материал добавлен в архив.');
    }

    await attachPendingFiles('material', entityId);
    closeModal('materialModal');
    renderAll();
  }

  async function deleteMaterial(materialId) {
    const material = state.materials.find((item) => item.id === materialId);
    if (!material) return;
    const confirmed = await askConfirm({
      title: 'Удалить материал?',
      message: 'Материал «' + material.title + '» будет удалён из архива.',
      confirmLabel: 'Удалить материал'
    });
    if (!confirmed) return;
    state.materials = state.materials.filter((item) => item.id !== materialId);
    await deleteFilesForEntity('material', materialId);
    saveState();
    renderAll();
    showToast('Материал удалён из архива.');
  }

  function toggleMaterialText(button) {
    const card = button.closest('.material-card');
    if (!card) return;
    const textBlock = card.querySelector('.material-text');
    const label = button.querySelector('.js-text-label');
    if (!textBlock) return;
    const willShow = textBlock.hidden;
    textBlock.hidden = !willShow;
    button.setAttribute('aria-expanded', String(willShow));
    if (label) label.textContent = willShow ? 'Скрыть текст' : 'Показать текст';
  }

  // ---------------------------------------------------------
  // Избранное и вложения
  // ---------------------------------------------------------

  function toggleTaskFavorite(taskId) {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;
    task.favorite = !task.favorite;
    saveState();
    renderTasks();
    showToast(task.favorite ? 'Задача добавлена в избранное.' : 'Задача убрана из избранного.');
  }

  function toggleMaterialFavorite(materialId) {
    const material = state.materials.find((item) => item.id === materialId);
    if (!material) return;
    material.favorite = !material.favorite;
    saveState();
    renderArchive();
    showToast(material.favorite ? 'Материал добавлен в избранное.' : 'Материал убран из избранного.');
  }

  async function deleteAttachment(fileId) {
    const file = attachmentCache.get(fileId);
    if (!file) return;
    const confirmed = await askConfirm({
      title: 'Удалить вложение?',
      message: 'Файл «' + file.name + '» будет удалён.',
      confirmLabel: 'Удалить файл'
    });
    if (!confirmed) return;

    try {
      await deleteFile(fileId);
      attachmentCache.delete(fileId);
      await hydrateAttachments();
      showToast('Вложение удалено.');
    } catch (error) {
      console.warn('Не удалось удалить вложение:', error);
      showToast('Не удалось удалить вложение.', 'error');
    }
  }

  function removePendingFile(type, index) {
    const files = type === 'task' ? pendingTaskFiles : pendingMaterialFiles;
    if (index < 0 || index >= files.length) return;
    files.splice(index, 1);
    if (type === 'task') pendingTaskFiles = files;
    else pendingMaterialFiles = files;
    updatePendingFiles(type);
  }

  // ---------------------------------------------------------
  // Модальное окно: рубрики (заготовка на будущее)
  // ---------------------------------------------------------

  function openRubricModal() {
    if (!RUBRICS_ENABLED) return;
    const form = $('#rubricForm');
    if (!form) return;
    resetFormErrors();
    form.reset();
    $('#rubricId').value = '';
    openModal('rubricModal');
  }

  function handleRubricSubmit(event) {
    event.preventDefault();
    if (!RUBRICS_ENABLED) return;
    const form = event.currentTarget;
    clearFormError('rubricFormError');
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const name = $('#rubricName').value.trim();
    if (!name) {
      showFormError('rubricFormError', 'Введите название рубрики.');
      return;
    }
    state.rubrics.push({
      id: makeId('r'),
      name: name,
      description: $('#rubricDescription').value.trim(),
      createdAt: new Date().toISOString()
    });
    saveState();
    closeModal('rubricModal');
    renderRubrics();
    showToast('Рубрика добавлена.');
  }

  // ---------------------------------------------------------
  // Сброс фильтров
  // ---------------------------------------------------------

  function resetTaskFilters() {
    ui.taskSearch = '';
    ui.taskAssignee = 'all';
    ui.taskStatus = 'all';
    ui.taskPeriod = 'all';
    ui.taskFavoritesOnly = false;
    $('#taskSearch').value = '';
    $('#taskAssigneeFilter').value = 'all';
    $('#taskStatusFilter').value = 'all';
    $('#taskPeriodFilter').value = 'all';
    $('#taskFavoritesFilter').checked = false;
    renderTasks();
  }

  function resetArchiveFilters() {
    ui.archiveSearch = '';
    ui.archiveAuthor = 'all';
    ui.archiveDate = 'all';
    ui.archiveFrom = '';
    ui.archiveTo = '';
    ui.archiveFavoritesOnly = false;
    $('#archiveSearch').value = '';
    $('#archiveAuthorFilter').value = 'all';
    $('#archiveDateFilter').value = 'all';
    $('#archiveFrom').value = '';
    $('#archiveTo').value = '';
    $('#archiveFavoritesFilter').checked = false;
    renderArchive();
  }

  // ---------------------------------------------------------
  // Обработчики событий
  // ---------------------------------------------------------

  function bindEvents() {
    // Вкладки
    const tabs = $('#tabs');
    if (tabs) {
      tabs.addEventListener('click', (event) => {
        const button = event.target.closest('.tab-btn');
        if (button) setActiveTab(button.dataset.tab);
      });

      tabs.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const buttons = $$('.tab-btn', tabs);
        const currentIndex = buttons.findIndex((button) => button.classList.contains('is-active'));
        let nextIndex = currentIndex;
        if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % buttons.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = buttons.length - 1;
        const nextButton = buttons[nextIndex];
        if (nextButton) {
          setActiveTab(nextButton.dataset.tab, { scroll: false });
          nextButton.focus();
        }
      });
    }

    // Поиск и фильтры задач
    $('#taskSearch').addEventListener('input', (event) => {
      ui.taskSearch = event.target.value;
      renderTasks();
    });
    $('#taskAssigneeFilter').addEventListener('change', (event) => {
      ui.taskAssignee = event.target.value;
      renderTasks();
    });
    $('#taskStatusFilter').addEventListener('change', (event) => {
      ui.taskStatus = event.target.value;
      renderTasks();
    });
    $('#taskPeriodFilter').addEventListener('change', (event) => {
      ui.taskPeriod = event.target.value;
      renderTasks();
    });
    $('#taskFavoritesFilter').addEventListener('change', (event) => {
      ui.taskFavoritesOnly = event.target.checked;
      renderTasks();
    });

    // Рейтинг
    $('#ratingSort').addEventListener('change', (event) => {
      ui.ratingSort = event.target.value;
      renderRating();
    });

    // Архив
    $('#archiveSearch').addEventListener('input', (event) => {
      ui.archiveSearch = event.target.value;
      renderArchive();
    });
    $('#archiveAuthorFilter').addEventListener('change', (event) => {
      ui.archiveAuthor = event.target.value;
      renderArchive();
    });
    $('#archiveDateFilter').addEventListener('change', (event) => {
      ui.archiveDate = event.target.value;
      renderArchive();
    });
    $('#archiveFrom').addEventListener('change', (event) => {
      ui.archiveFrom = event.target.value;
      renderArchive();
    });
    $('#archiveTo').addEventListener('change', (event) => {
      ui.archiveTo = event.target.value;
      renderArchive();
    });
    $('#archiveSort').addEventListener('change', (event) => {
      ui.archiveSort = event.target.value;
      renderArchive();
    });
    $('#archiveFavoritesFilter').addEventListener('change', (event) => {
      ui.archiveFavoritesOnly = event.target.checked;
      renderArchive();
    });

    // Вложения в формах
    $('#taskFiles').addEventListener('change', (event) => handleFileInput('task', event.target));
    $('#materialFiles').addEventListener('change', (event) => handleFileInput('material', event.target));

    // Формы
    $('#taskForm').addEventListener('submit', handleTaskSubmit);
    $('#materialForm').addEventListener('submit', handleMaterialSubmit);
    $('#rubricForm').addEventListener('submit', handleRubricSubmit);

    // Общий делегированный обработчик действий
    document.addEventListener('click', (event) => {
      const actionButton = event.target.closest('[data-action]');
      if (actionButton) {
        const action = actionButton.dataset.action;
        const id = actionButton.dataset.id;

        if (action === 'add-task') openTaskModal();
        else if (action === 'edit-task') openTaskModal(id);
        else if (action === 'complete-task') completeTask(id);
        else if (action === 'reopen-task') reopenTask(id);
        else if (action === 'delete-task') deleteTask(id);
        else if (action === 'toggle-task-favorite') toggleTaskFavorite(id);
        else if (action === 'reset-task-filters') resetTaskFilters();

        else if (action === 'add-material') openMaterialModal();
        else if (action === 'edit-material') openMaterialModal(id);
        else if (action === 'delete-material') deleteMaterial(id);
        else if (action === 'toggle-material-favorite') toggleMaterialFavorite(id);
        else if (action === 'toggle-material-text') toggleMaterialText(actionButton);
        else if (action === 'reset-archive-filters') resetArchiveFilters();

        else if (action === 'download-file') downloadAttachment(actionButton.dataset.fileId);
        else if (action === 'delete-file') deleteAttachment(actionButton.dataset.fileId);
        else if (action === 'remove-pending-file') removePendingFile(actionButton.dataset.fileType, Number(actionButton.dataset.fileIndex));

        else if (action === 'add-rubric') openRubricModal();

        return;
      }

      const closeButton = event.target.closest('[data-close-modal]');
      if (closeButton) {
        closeModal(closeButton.dataset.closeModal);
        return;
      }

      if (event.target.closest('[data-confirm-cancel]')) {
        resolveConfirm(false);
      }
    });

    // Кнопки подтверждения
    $('#confirmOk').addEventListener('click', () => resolveConfirm(true));
    $('#confirmCancel').addEventListener('click', () => resolveConfirm(false));

    // Уведомление
    $('#toastClose').addEventListener('click', hideToast);

    // Esc закрывает верхнее окно
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const confirmModal = $('#confirmModal');
      if (confirmModal && confirmModal.classList.contains('is-open')) {
        resolveConfirm(false);
        return;
      }
      const openModalElement = document.querySelector('.modal.is-open');
      if (openModalElement) {
        closeModal(openModalElement.id);
        return;
      }
      hideToast();
    });

    // Синхронизация между вкладками браузера
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        state = normalizeState(JSON.parse(event.newValue));
        fillAllParticipantSelects();
        renderAll();
        showToast('Данные обновлены в другой вкладке.');
      } catch (error) {
        console.warn('Не удалось синхронизировать данные:', error);
      }
    });

    // Статусы зависят от текущего времени — обновляем при возврате на страницу
    window.addEventListener('focus', () => {
      if (!state) return;
      if (ui.activeTab === 'tasks') renderTasks();
      if (ui.activeTab === 'rating') renderRating();
    });
  }

  // ---------------------------------------------------------
  // Инициализация
  // ---------------------------------------------------------

  function setupPWA() {
    const installButton = $('#installBtn');
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    if (standalone && installButton) {
      installButton.hidden = true;
    }

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      if (installButton && !standalone) installButton.hidden = false;
    });

    if (installButton) {
      installButton.addEventListener('click', async () => {
        if (!deferredInstallPrompt) {
          showToast('Установка недоступна в этом браузере.');
          return;
        }
        deferredInstallPrompt.prompt();
        try {
          await deferredInstallPrompt.userChoice;
        } catch (error) {
          console.warn('Не удалось показать установку PWA:', error);
        }
        deferredInstallPrompt = null;
        installButton.hidden = true;
      });
    }

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (installButton) installButton.hidden = true;
      showToast('Приложение установлено.');
    });

    if ('serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch((error) => {
          console.warn('Service worker не зарегистрирован:', error);
        });
      });
    }
  }

  async function init() {
    const loaded = loadState();
    state = loaded.state;

    fillAllParticipantSelects();
    bindEvents();
    setupPWA();
    updateTodayLabel();

    // Интерфейс рисуем сразу, не дожидаясь IndexedDB.
    renderAll();
    saveState(true);

    $$('.tab-btn').forEach((button) => {
      button.tabIndex = button.classList.contains('is-active') ? 0 : -1;
    });

    initIDB().then(() => {
      hydrateAttachments();
    });

    if (startupNotice) {
      setTimeout(() => showToast(startupNotice, 'error', 6000), 400);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
