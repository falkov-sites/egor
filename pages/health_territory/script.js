'use strict';

/* ========== КАСТОМНЫЙ КУРСОР ========== */
(function initCustomCursor() {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX = mouseX;
    let curY = mouseY;

    function animate() {
        curX += (mouseX - curX) * 0.25;
        curY += (mouseY - curY) * 0.25;
        cursor.style.left = curX + 'px';
        cursor.style.top = curY + 'px';
        requestAnimationFrame(animate);
    }
    animate();

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    const hoverSelector = 'button, .btn, .judgment-card, .mode-card, .award-badge, a';
    document.addEventListener('mouseover', (e) => {
        if (e.target.closest(hoverSelector)) cursor.classList.add('hover');
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest(hoverSelector)) cursor.classList.remove('hover');
    });
    document.addEventListener('mousedown', () => cursor.classList.add('click'));
    document.addEventListener('mouseup', () => cursor.classList.remove('click'));
    document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
    document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
})();

/* ============================================================
   ДАННЫЕ: 10 суждений о РПП
   ============================================================ */

const ORIGINAL_JUDGMENTS = [
    {
        text: 'РПП — это психические расстройства, зафиксированные в классификаторах (МКБ), а не просто «плохая привычка» или вопрос силы воли.',
        isTrue: true,
        explanation: 'Верно. Расстройства пищевого поведения включены в МКБ и DSM как самостоятельные психические расстройства. Это не вопрос «собранности» — у них есть биологические и психологические механизмы.'
    },
    {
        text: 'Причины РПП обычно комплексные: генетика, особенности работы мозга, психологические черты (перфекционизм, тревожность) и социальное давление.',
        isTrue: true,
        explanation: 'Верно. Современная наука рассматривает РПП как биопсихосоциальное явление: наследственность, нейробиология, личностные особенности и социокультурные факторы.'
    },
    {
        text: 'Люди с РПП могут иметь любой вес — нормальный, избыточный или недостаточный. Диагноз ставят не по цифре на весах, а по характеру мышления и поведения.',
        isTrue: true,
        explanation: 'Верно. При булимии и компульсивном переедании вес часто нормальный или избыточный. Ключевые критерии — искажённое восприятие тела и патологическая озабоченность едой, а не ИМТ.'
    },
    {
        text: 'РПП часто сопровождаются другими психическими нарушениями — депрессией, тревожными или обсессивно-компульсивными расстройствами.',
        isTrue: true,
        explanation: 'Верно. Коморбидность очень высока: депрессия, тревожные расстройства, ОКР, ПТСР и зависимости встречаются у значительной части пациентов.'
    },
    {
        text: 'При РПП человек нередко использует еду или её ограничение как способ справиться со стрессом, подавленными эмоциями или ощущением потери контроля над жизнью.',
        isTrue: true,
        explanation: 'Верно. Это одна из ключевых психологических функций симптома: еда, голодание или приступы выступают как дисфункциональный механизм регуляции эмоций.'
    },
    {
        text: 'Если человек просто сядет на диету, РПП пройдёт.',
        isTrue: false,
        explanation: 'Миф. Диеты не лечат расстройство, а в некоторых случаях могут даже усугубить ситуацию. Ограничительные диеты — фактор риска развития и обострения РПП.'
    },
    {
        text: 'Во всём виноват кто-то один: родители, общество, соцсети.',
        isTrue: false,
        explanation: 'Миф. Нет одной причины — срабатывает комплекс факторов. Обвинение одной стороны искажает картину и мешает помощи.'
    },
    {
        text: 'Достижение нормального веса означает полное выздоровление.',
        isTrue: false,
        explanation: 'Миф. Нормализация веса — лишь один из шагов. При РПП часто сохраняются искажённые мысли о теле и паттерны поведения, поэтому требуется комплексная работа.'
    },
    {
        text: 'По человеку сразу видно, что у него РПП.',
        isTrue: false,
        explanation: 'Миф. На самом деле расстройство часто протекает скрыто, люди стыдятся его и тщательно маскируют.'
    },
    {
        text: 'РПП бывают только у женщин или только у подростков.',
        isTrue: false,
        explanation: 'Миф. Расстройство встречается и у мужчин, и у людей разных возрастов (есть случаи даже у детей 6–8 лет и у людей старше 80 лет).'
    }
];

let JUDGMENTS = [];

// Функция перемешивания (Fisher-Yates)
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/* ============================================================
   СОСТОЯНИЕ
   ============================================================ */

const state = {
    mode: null,
    stage: 1,
    score: 0,
    answered: false
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $('#' + id).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateHeader() {
    const total = JUDGMENTS.length;
    $('#progress-indicator').textContent = `Суждение ${state.stage} из ${total}`;
    $('#score-display').textContent = `Очки: ${state.score}`;
    $('#stage-progress-fill').style.width = `${((state.stage - 1) / total) * 100}%`;
}

/* ============================================================
   ПРАВИЛА
   ============================================================ */

const RULES = {
    rpp: `
        <p><strong>Цель игры:</strong> отличить научные факты о РПП от распространённых мифов.</p>
        <ul>
            <li>На экране появится утверждение.</li>
            <li>Внизу слева — красная кнопка <strong>«Миф»</strong>, справа — лаймовая <strong>«Правда»</strong>.</li>
            <li>Выбери один вариант. После ответа появится объяснение: зелёное — если ты ответил верно, красное — если ошибся.</li>
            <li>За каждый верный ответ начисляется 1 очко. Всего 10 суждений.</li>
            <li>В конце — награды: 🌱 Новичок, 💡 Знаток, 🏆 Эксперт.</li>
        </ul>
        <p>Помни: РПП — это реальные психические расстройства, и мифы о них мешают людям вовремя получать помощь.</p>
    `
};

let pendingMode = null;

$$('.start-game-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        pendingMode = btn.dataset.mode;
        showRules(pendingMode);
    });
});

function showRules(mode) {
    $('#rules-title').textContent = '🌿 Правила: РПП — правда или миф';
    $('#rules-content').innerHTML = RULES[mode];
    showScreen('rules-screen');
}

$('#rules-back-btn').addEventListener('click', () => showScreen('main-menu'));

$('#rules-start-btn').addEventListener('click', () => {
    if (pendingMode) startMode(pendingMode);
});

/* ============================================================
   СТАРТ
   ============================================================ */

function startMode(mode) {
    state.mode = mode;
    state.stage = 1;
    state.score = 0;
    state.answered = false;
    
    // Перемешиваем суждения при каждом новом старте
    JUDGMENTS = shuffle(ORIGINAL_JUDGMENTS);

    $('#game-title').textContent = '🌿 РПП: правда или миф';
    updateHeader();
    showScreen('game-screen');
    renderStage();
}

$('#back-to-menu-btn').addEventListener('click', () => {
    if (confirm('Выйти в главное меню? Прогресс будет потерян.')) showScreen('main-menu');
});

function renderStage() {
    state.answered = false;
    updateHeader();

    const content = $('#game-content');
    const item = JUDGMENTS[state.stage - 1];
    if (!item) return;

    content.innerHTML = `
        <h2 class="task-title">Суждение ${state.stage}</h2>
        <div class="judgment-card">«${item.text}»</div>
        <div class="truth-buttons">
            <button class="btn btn-fake" id="btn-fake">Миф</button>
            <button class="btn btn-true" id="btn-true">Правда</button>
        </div>
        <div id="feedback-area"></div>`;

    $('#btn-fake').addEventListener('click', () => answer(false, item));
    $('#btn-true').addEventListener('click', () => answer(true, item));
}

/* ============================================================
   ОТВЕТ И ОБЪЯСНЕНИЕ
   ============================================================ */

function answer(userSaysTrue, item) {
    if (state.answered) return;
    state.answered = true;

    const isCorrect = userSaysTrue === item.isTrue;
    if (isCorrect) {
        state.score += 1;
        updateHeader();
    }

    const feedback = $('#feedback-area');
    feedback.className = 'feedback ' + (isCorrect ? 'correct' : 'incorrect');

    const verdict = item.isTrue ? 'Это правда.' : 'Это миф.';
    const head = isCorrect ? '✅ Верно!' : '❌ Неверно.';
    feedback.innerHTML = `<strong>${head}</strong> ${verdict} ${item.explanation}`;

    // Блокируем кнопки ответа
    $('#btn-fake').disabled = true;
    $('#btn-true').disabled = true;
    $('#btn-fake').classList.add('locked');
    $('#btn-true').classList.add('locked');

    if (state.stage < JUDGMENTS.length) {
        addNextButton(feedback, () => { state.stage++; renderStage(); });
    } else {
        addNextButton(feedback, showResults, 'Показать результаты');
    }
}

/* ============================================================
   ВСПОМОГАТЕЛЬНОЕ И РЕЗУЛЬТАТЫ
   ============================================================ */

function addNextButton(container, onClick, label = 'Далее →') {
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.style.marginTop = '15px';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    container.appendChild(btn);
}

function showResults() {
    showScreen('result-screen');
    const maxPossible = JUDGMENTS.length;
    const percent = Math.round((state.score / maxPossible) * 100);

    $('#result-title').textContent = '🌿 Игра завершена!';
    $('#result-score').textContent = `Очки: ${state.score} из ${maxPossible}`;

    let message = '';
    if (percent >= 80) message = '🌟 Отличный результат! Ты хорошо отличаешь научные факты о РПП от мифов.';
    else if (percent >= 50) message = '👍 Хороший результат! Основы ты знаешь, но некоторые мифы ещё стоит разобрать.';
    else message = '💡 Есть куда расти! Перечитай объяснения и попробуй снова — это поможет лучше понять тему.';
    $('#result-message').textContent = message;

    const box = $('#awards-box');
    box.innerHTML = '';
    const awards = [
        { min: 0, emoji: '🌱', label: 'Новичок', cls: 'bronze' },
        { min: 5, emoji: '💡', label: 'Знаток', cls: 'silver' },
        { min: 8, emoji: '🏆', label: 'Эксперт', cls: 'gold' }
    ];
    awards.forEach(a => {
        if (state.score >= a.min) {
            const badge = document.createElement('div');
            badge.className = 'award-badge ' + a.cls;
            badge.innerHTML = `<span class="award-emoji">${a.emoji}</span><span>${a.label}</span>`;
            box.appendChild(badge);
        }
    });

    $('#play-again-btn').onclick = () => startMode(state.mode);
    $('#result-to-menu-btn').onclick = () => showScreen('main-menu');
}