'use strict';

/* =========================================================================
   1. УТИЛИТЫ: ЧИСЛА, МНОГОЧЛЕНЫ, HTML
   ========================================================================= */

const MINUS = '−'; // типографский минус
const TIMES = '·';
const EPS = 1e-9;
const SUBSCRIPT = ['', '₁', '₂', '₃', '₄'];

/** НОД двух целых чисел. */
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const next = a % b;
    a = b;
    b = next;
  }
  return a || 1;
}

/** Убирает «минус ноль» и очень маленькие погрешности. */
function fixZero(value) {
  return Math.abs(value) < 1e-12 ? 0 : value;
}

/** Число с типографским минусом. */
function numHTML(value) {
  return String(value).replace('-', MINUS);
}

/** Число в скобках, если оно отрицательное. */
function parenNum(value) {
  return value < 0 ? `(${numHTML(value)})` : numHTML(value);
}

/** Слагаемое для суммы: отрицательное — в скобках. */
function addOperand(value) {
  return value < 0 ? `(${numHTML(value)})` : numHTML(value);
}

/** Множитель: отрицательный — в скобках. */
function mulOperand(value) {
  return value < 0 ? `(${numHTML(value)})` : numHTML(value);
}

/** Переменная с индексом: x, x₁, t и т. п. */
function labVar(name, subscript = '') {
  return `<i>${name}</i>${subscript}`;
}

/** Переменная в степени: x, x², x⁴. */
function varHTML(power, name = 'x') {
  const base = `<i>${name}</i>`;
  return power > 1 ? `${base}<sup>${power}</sup>` : base;
}

/**
 * Многочлен из пар [коэффициент, степень].
 * Нулевые коэффициенты пропускаются, единица перед переменной не пишется.
 */
function polyHTML(terms, name = 'x') {
  let html = '';
  let first = true;

  for (const [coefficient, power] of terms) {
    if (!coefficient) continue;

    const absolute = Math.abs(coefficient);
    let body;

    if (power === 0) {
      body = String(absolute);
    } else {
      body = (absolute === 1 ? '' : String(absolute)) + varHTML(power, name);
    }

    if (first) {
      html += (coefficient < 0 ? MINUS : '') + body;
      first = false;
    } else {
      html += (coefficient < 0 ? ` ${MINUS} ` : ' + ') + body;
    }
  }

  return html || '0';
}

/** Многочлен из массива коэффициентов по убыванию степеней. */
function coeffsToHTML(coefficients, name = 'x') {
  const count = coefficients.length;
  return polyHTML(
    coefficients.map((coefficient, index) => [coefficient, count - 1 - index]),
    name
  );
}

/** Обыкновенная дробь с сокращением: числитель и знаменатель — числа. */
function fracHTML(numerator, denominator) {
  if (!denominator) return '—';

  let top = numerator;
  let bottom = denominator;

  if (bottom < 0) {
    top = -top;
    bottom = -bottom;
  }

  const divisor = gcd(top, bottom);
  top /= divisor;
  bottom /= divisor;

  if (bottom === 1) return numHTML(top);

  const sign = top < 0 ? MINUS : '';
  return `${sign}<span class="frac"><span class="frac-top">${Math.abs(top)}</span><span class="frac-bottom">${bottom}</span></span>`;
}

/** Дробь, в которой числитель и знаменатель — готовые HTML-выражения. */
function fracExprHTML(top, bottom) {
  return `<span class="frac frac-expr"><span class="frac-top">${top}</span><span class="frac-bottom">${bottom}</span></span>`;
}

function inlineMath(html) {
  return `<span class="m">${html}</span>`;
}

function para(html) {
  return `<p>${html}</p>`;
}

function mathLine(html) {
  return `<div class="math-line">${html}</div>`;
}

/** Множитель (x − r), используемый при разложении знаменателя. */
function linearFactorHTML(root) {
  if (root === 0) return '<i>x</i>';
  return `(<i>x</i> ${root > 0 ? MINUS : '+'} ${Math.abs(root)})`;
}

function factorsHTML(roots) {
  return roots.map(linearFactorHTML).join(TIMES);
}

/** Сортирует и удаляет повторы (с учётом погрешности). */
function uniqueSorted(values) {
  const sorted = values.map(fixZero).sort((a, b) => a - b);
  const result = [];

  for (const value of sorted) {
    if (!result.length || Math.abs(result[result.length - 1] - value) > EPS) {
      result.push(value);
    }
  }

  return result;
}

/**
 * Подстановка числа в многочлен.
 * Возвращает три строки: выражение, значения слагаемых и итог.
 */
function substitutionHTML(coefficients, x) {
  const count = coefficients.length;
  const expressionParts = [];
  const valueParts = [];
  let total = 0;

  for (let index = 0; index < count; index += 1) {
    const coefficient = coefficients[index];
    if (!coefficient) continue;

    const power = count - 1 - index;
    const value = coefficient * Math.pow(x, power);
    total += value;

    const xPart = x < 0 ? `(${numHTML(x)})` : numHTML(x);
    let body;

    if (power === 0) {
      body = String(Math.abs(coefficient));
    } else {
      const coefficientPart = Math.abs(coefficient) === 1 ? '' : `${Math.abs(coefficient)}${TIMES}`;
      body = coefficientPart + (power === 1 ? xPart : `${xPart}<sup>${power}</sup>`);
    }

    expressionParts.push({ sign: coefficient < 0 ? MINUS : '+', body });
    valueParts.push({ sign: value < 0 ? MINUS : '+', body: String(Math.abs(value)) });
  }

  if (!expressionParts.length) {
    return { expression: '0', values: '0', total: 0 };
  }

  const join = (parts) => parts
    .map((part, index) => {
      if (index === 0) return (part.sign === MINUS ? MINUS : '') + part.body;
      return ` ${part.sign} ${part.body}`;
    })
    .join('');

  return {
    expression: join(expressionParts),
    values: join(valueParts),
    total
  };
}

/** Короткая запись подстановки: без повторов для постоянного многочлена. */
function substitutionText(coefficients, x) {
  const substitution = substitutionHTML(coefficients, x);

  if (substitution.expression === substitution.values) {
    if (String(substitution.total) === substitution.values) return substitution.expression;
    return `${substitution.expression} = ${numHTML(substitution.total)}`;
  }

  return `${substitution.expression} = ${substitution.values} = ${numHTML(substitution.total)}`;
}

/** Значение многочлена в точке. */
function evalPoly(coefficients, x) {
  return coefficients.reduce(
    (sum, coefficient, index) => sum + coefficient * Math.pow(x, coefficients.length - 1 - index),
    0
  );
}

/** Ответ в виде x = ..., x₁ = ..., x₂ = ... */
function rootsAnswerHTML(roots, name = 'x') {
  if (!roots.length) return 'действительных корней нет';
  if (roots.length === 1) return `${labVar(name)} = ${numHTML(roots[0])}`;

  return roots
    .map((root, index) => `${labVar(name, SUBSCRIPT[index + 1] || '')} = ${numHTML(root)}`)
    .join(', ');
}

/** Выражение b² − 4ac с подстановкой чисел. */
function discriminantHTML(a, b, c) {
  const bSquared = b * b;
  const fourAC = 4 * a * c;
  const bTerm = b < 0 ? `(${numHTML(b)})<sup>2</sup>` : `${b}<sup>2</sup>`;
  const secondTerm = fourAC < 0 ? `+ ${Math.abs(fourAC)}` : `${MINUS} ${fourAC}`;

  return `${bTerm} ${MINUS} 4${TIMES}${parenNum(a)}${TIMES}${parenNum(c)} = ${bSquared} ${secondTerm} = ${numHTML(bSquared - fourAC)}`;
}

/* =========================================================================
   2. ГЕНЕРАТОРЫ КОЭФФИЦИЕНТОВ
   ========================================================================= */

/** Детерминированный генератор случайных чисел: варианты не меняются при перезагрузке. */
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

function choice(random, items) {
  return items[Math.floor(random() * items.length)];
}

/**
 * Линейные уравнения.
 * Пять вариантов имеют вид ax + b = 0, остальные — ax + b = cx + d.
 * Корень всегда целый.
 */
function generateLinearSpecs() {
  const random = mulberry32(0x1a2b3c4d);
  const specs = [];
  const seen = new Set();

  while (specs.length < 25) {
    let a;
    let b;
    let c;
    let d;
    let root;

    if (specs.length % 6 === 0) {
      // Простейший вид ax + b = 0.
      a = choice(random, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      root = randInt(random, -7, 7) || 3;
      b = -a * root;
      c = 0;
      d = 0;
    } else {
      root = randInt(random, -7, 7) || 2;
      a = choice(random, [-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
      c = choice(random, [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);

      if (c === a) c = a + 1;

      b = randInt(random, -12, 12);
      d = (a - c) * root + b;

      if (Math.abs(d) > 35) continue;
    }

    const key = `${a}:${b}:${c}:${d}`;
    if (seen.has(key)) continue;

    seen.add(key);
    specs.push({ a, b, c, d });
  }

  return specs;
}

/**
 * Квадратные уравнения.
 * 18 вариантов с двумя разными целыми корнями, 4 — с D = 0, 3 — с D < 0.
 */
function generateQuadraticSpecs() {
  const random = mulberry32(0x5eed2026);
  const specs = [];
  const seen = new Set();

  while (specs.length < 18) {
    const firstRoot = randInt(random, -7, 7);
    const secondRoot = randInt(random, -7, 7);

    if (firstRoot === secondRoot) continue;

    const a = choice(random, [1, 1, 1, 1, 2, 2, 3, 4]);
    const b = -a * (firstRoot + secondRoot);
    const c = a * firstRoot * secondRoot;

    if (Math.abs(b) > 42 || Math.abs(c) > 84) continue;

    const key = `${a}:${b}:${c}`;
    if (seen.has(key)) continue;

    seen.add(key);
    specs.push({
      a,
      b,
      c,
      kind: 'two',
      builtRoots: uniqueSorted([firstRoot, secondRoot])
    });
  }

  while (specs.length < 22) {
    const root = choice(random, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const a = choice(random, [1, 1, 2, 3]);
    const b = -2 * a * root;
    const c = a * root * root;
    const key = `${a}:${b}:${c}`;

    if (seen.has(key)) continue;

    seen.add(key);
    specs.push({ a, b, c, kind: 'double', builtRoots: [root] });
  }

  // Специально подобранные уравнения без действительных корней.
  const noRoots = [
    [1, 2, 5],
    [1, -1, 3],
    [2, -3, 4]
  ];

  for (const [a, b, c] of noRoots) {
    specs.push({ a, b, c, kind: 'none', builtRoots: [] });
  }

  return specs;
}

/**
 * Биквадратные уравнения.
 * 16 вариантов с двумя положительными t, 4 — с одним отрицательным t,
 * 2 — с D = 0, 1 — с t = 0, 1 — с двумя отрицательными t, 1 — с D < 0.
 */
function generateBiquadraticSpecs() {
  const random = mulberry32(0xb19ad1e5);
  const specs = [];
  const seen = new Set();
  const squares = [1, 4, 9, 16, 25, 36];

  while (specs.length < 16) {
    const first = choice(random, squares);
    const second = choice(random, squares);

    if (first === second) continue;

    const a = choice(random, [1, 1, 1, 1, 2, 2, 3]);
    if (a !== 1 && Math.max(first, second) > 9) continue;

    const b = -a * (first + second);
    const c = a * first * second;

    if (Math.abs(b) > 80 || Math.abs(c) > 300) continue;

    const key = `${a}:${b}:${c}`;
    if (seen.has(key)) continue;

    seen.add(key);
    specs.push({
      a,
      b,
      c,
      kind: 'two-positive',
      builtT: uniqueSorted([first, second])
    });
  }

  const negatives = [-1, -4, -9, -16];

  while (specs.length < 20) {
    const positive = choice(random, squares);
    const negative = choice(random, negatives);
    const a = choice(random, [1, 1, 1, 2]);
    const b = -a * (positive + negative);
    const c = a * positive * negative;

    if (Math.abs(b) > 80 || Math.abs(c) > 300) continue;

    const key = `${a}:${b}:${c}`;
    if (seen.has(key)) continue;

    seen.add(key);
    specs.push({
      a,
      b,
      c,
      kind: 'one-negative',
      builtT: uniqueSorted([positive, negative])
    });
  }

  // D = 0 относительно t.
  for (const t of [4, 9]) {
    const a = t === 9 ? 1 : choice(random, [1, 2]);
    const b = -2 * a * t;
    const c = a * t * t;

    const key = `${a}:${b}:${c}`;
    if (seen.has(key)) continue;

    seen.add(key);
    specs.push({ a, b, c, kind: 'double-t', builtT: [t] });
  }

  // t = 0 и t = 9: корни 0, ±3.
  specs.push({ a: 1, b: -9, c: 0, kind: 'zero-t', builtT: [0, 9] });

  // Оба t отрицательны: действительных x нет.
  specs.push({ a: 1, b: 13, c: 36, kind: 'negative-t', builtT: [-9, -4] });

  // D < 0 относительно t: корней нет.
  specs.push({ a: 1, b: 1, c: 1, kind: 'none', builtT: [] });

  return specs;
}

/** Многочлен с единичным старшим коэффициентом по его корням. */
function polyFromRoots(roots) {
  if (roots.length === 1) {
    return [1, -roots[0]];
  }

  const [first, second] = roots;
  return [1, -(first + second), first * second];
}

/**
 * Дробно-рациональные уравнения вида P(x)/Q(x) = 0.
 * Набор подобран так, чтобы встречались:
 * - оба корня числителя допустимые;
 * - один корень посторонний;
 * - все корни посторонние (решений нет);
 * - числитель без действительных корней.
 */
function generateRationalSpecs() {
  const numeratorQuadratic = [
    { pr: [1, 2], qr: [3] },
    { pr: [-2, 3], qr: [-2] },
    { pr: [0, 4], qr: [2] },
    { pr: [-1, 5], qr: [5] },
    { pr: [2, 2], qr: [3] },
    { pr: [-4, 1], qr: [-1] },
    { pr: [3, 6], qr: [6] },
    { pr: [-3, 0], qr: [-3] },
    { pr: [1, 4], qr: [-2] },
    { pr: [-5, -2], qr: [1] }
  ];

  const numeratorLinear = [
    { pr: [2], qr: [1, 3] },
    { pr: [-1], qr: [2, 4] },
    { pr: [3], qr: [3, -2] },
    { pr: [0], qr: [-1, 5] },
    { pr: [4], qr: [-4, 1] },
    { pr: [-3], qr: [-3, 2] },
    { pr: [5], qr: [0, 2] }
  ];

  const bothQuadratic = [
    { pr: [1, 2], qr: [1, 3] },
    { pr: [-1, 4], qr: [2, -1] },
    { pr: [2, 5], qr: [3, 7] },
    { pr: [-2, 3], qr: [4, 5] },
    { pr: [1, 1], qr: [1, -2] },
    { pr: [0, 6], qr: [6, -6] },
    { pr: [-4, 2], qr: [-4, 4] },
    { pr: null, qr: [1, -3] }
  ];

  return [...numeratorQuadratic, ...numeratorLinear, ...bothQuadratic].map((item) => {
    const P = item.pr ? polyFromRoots(item.pr) : [1, 2, 5];
    const Q = polyFromRoots(item.qr);
    const expectedRoots = item.pr
      ? uniqueSorted(item.pr.filter((root) => !item.qr.includes(root)))
      : [];

    return { P, Q, expectedRoots };
  });
}

/* =========================================================================
   3. РЕШАТЕЛИ И ПОШАГОВЫЕ ОБЪЯСНЕНИЯ
   ========================================================================= */

/** Квадратное уравнение по массиву [a, b, c]. */
function solveQuadraticCore(coefficients) {
  const [a, b, c] = coefficients;
  const discriminant = b * b - 4 * a * c;
  let sqrtDiscriminant = null;
  let roots = [];

  if (discriminant > 0) {
    sqrtDiscriminant = Math.sqrt(discriminant);
    roots = [
      (-b - sqrtDiscriminant) / (2 * a),
      (-b + sqrtDiscriminant) / (2 * a)
    ].map(fixZero).sort((first, second) => first - second);
  } else if (discriminant === 0) {
    sqrtDiscriminant = 0;
    roots = [fixZero(-b / (2 * a))];
  }

  return {
    a,
    b,
    c,
    discriminant,
    sqrtDiscriminant,
    roots
  };
}

/** Проверка квадратных корней подстановкой. */
function quadraticCheckHTML(equation, name = 'x') {
  const { a, b, c, roots } = equation;

  if (!roots.length) {
    return para(
      `Дискриминант отрицательный, поэтому квадратный трёхчлен не обращается в ноль ни при одном действительном значении ${inlineMath(labVar(name))}. Корней действительно нет. <span class="ok">✓</span>`
    );
  }

  return roots
    .map((root, index) => {
      const substitution = substitutionHTML([a, b, c], root);
      const label = roots.length === 1
        ? labVar(name)
        : labVar(name, SUBSCRIPT[index + 1]);

      return `<p><strong>${label} = ${numHTML(root)}:</strong> ${inlineMath(`${substitution.expression} = ${substitution.values} = ${numHTML(substitution.total)}`)} <span class="ok">✓</span></p>`;
    })
    .join('');
}

/** Проверка корней квадратного уравнения по теореме Виета. */
function vietaStepHTML(equation, name = 'x') {
  const [first, second] = equation.roots;
  const sum = first + second;
  const product = first * second;

  return para(
    `По теореме Виета для уравнения ${inlineMath(`<i>a</i>${varHTML(2, name)} + <i>b</i>${labVar(name)} + <i>c</i> = 0`)} должны выполняться равенства ${inlineMath(`${labVar(name, '₁')} + ${labVar(name, '₂')} = −b/a = ${fracHTML(-equation.b, equation.a)}`)} и ${inlineMath(`${labVar(name, '₁')} · ${labVar(name, '₂')} = c/a = ${fracHTML(equation.c, equation.a)}`)}. Проверим:`
  ) +
    mathLine(`${labVar(name, '₁')} + ${labVar(name, '₂')} = ${numHTML(first)} + ${addOperand(second)} = ${numHTML(sum)} <span class="ok">✓</span>`) +
    mathLine(`${labVar(name, '₁')} · ${labVar(name, '₂')} = ${numHTML(first)}${TIMES}${mulOperand(second)} = ${numHTML(product)} <span class="ok">✓</span>`) +
    para('Оба равенства выполняются, значит корни найдены верно.');
}

/** Левая часть после переноса слагаемых в линейном уравнении. */
function movedEquationHTML(a, b, c, d) {
  let left = polyHTML([[a, 1]]);

  if (c !== 0) {
    const cPart = (Math.abs(c) === 1 ? '' : Math.abs(c)) + varHTML(1);
    left += c > 0 ? ` ${MINUS} ${cPart}` : ` + ${cPart}`;
  }

  let right;

  if (d === 0) {
    right = b === 0 ? '0' : b > 0 ? `${MINUS}${b}` : String(Math.abs(b));
  } else {
    right = numHTML(d);
    if (b !== 0) {
      right += b > 0 ? ` ${MINUS} ${b}` : ` + ${Math.abs(b)}`;
    }
  }

  return `${left} = ${right}`;
}

/** Линейное уравнение: решение и объяснение. */
function solveLinearTask(spec) {
  const { a, b, c, d } = spec;
  const coefficient = a - c;
  const constant = d - b;
  const root = fixZero(constant / coefficient);

  const steps = [
    {
      title: 'Перенесём слагаемые',
      html: para(
        `Соберём все члены с ${inlineMath(labVar('x'))} в левой части, а числа — в правой. При переносе через знак равенства знак слагаемого меняется.`
      ) + mathLine(movedEquationHTML(a, b, c, d))
    },
    {
      title: 'Приведём подобные слагаемые',
      html: para(
        `Сложим коэффициенты при ${inlineMath(labVar('x'))} и вычислим значение справа:`
      ) + mathLine(`${polyHTML([[coefficient, 1]])} = ${numHTML(constant)}`)
    }
  ];

  let introduction;
  let resultLine;

  if (coefficient === 1) {
    introduction = `Коэффициент при ${inlineMath(labVar('x'))} равен 1, поэтому корень уже виден:`;
    resultLine = `${labVar('x')} = ${numHTML(constant)}`;
  } else if (coefficient === -1) {
    introduction = `Коэффициент при ${inlineMath(labVar('x'))} равен −1. Умножим обе части уравнения на −1:`;
    resultLine = `${labVar('x')} = ${MINUS}(${numHTML(constant)}) = ${numHTML(-constant)}`;
  } else {
    introduction = `Разделим обе части на коэффициент при ${inlineMath(labVar('x'))}, то есть на ${inlineMath(numHTML(coefficient))}:`;
    resultLine = `${labVar('x')} = ${numHTML(constant)} : ${coefficient < 0 ? `(${numHTML(coefficient)})` : numHTML(coefficient)} = ${numHTML(root)}`;
  }

  steps.push({
    title: 'Найдём x',
    html: para(introduction) + mathLine(resultLine)
  });

  const left = substitutionHTML([a, b], root);
  const right = substitutionHTML([c, d], root);

  const checkHTML =
    para(`Подставим ${inlineMath(`${labVar('x')} = ${numHTML(root)}`)} в исходное уравнение.`) +
    para(`Левая часть: ${inlineMath(substitutionText([a, b], root))}.`) +
    para(`Правая часть: ${inlineMath(substitutionText([c, d], root))}.`) +
    para(`Получили ${inlineMath(`${numHTML(left.total)} = ${numHTML(right.total)}`)} — верное равенство. <span class="ok">✓</span>`);

  return {
    equationHTML: `${polyHTML([[a, 1], [b, 0]])} = ${polyHTML([[c, 1], [d, 0]])}`,
    roots: [root],
    answerHTML: `${labVar('x')} = ${numHTML(root)}`,
    steps,
    checkHTML,
    residual: (value) => a * value + b - (c * value + d),
    debug: { a, b, c, d, expectedRoots: [root] }
  };
}

/** Квадратное уравнение: решение и объяснение. */
function solveQuadraticTask(spec) {
  const equation = solveQuadraticCore([spec.a, spec.b, spec.c]);
  const { a, b, c, discriminant, sqrtDiscriminant, roots } = equation;

  const steps = [
    {
      title: 'Выпишем коэффициенты',
      html: para(
        `Уравнение записано в стандартном виде ${inlineMath(`<i>a</i>${varHTML(2)} + <i>b</i>${labVar('x')} + <i>c</i> = 0`)}. Выпишем коэффициенты:`
      ) + mathLine(`<i>a</i> = ${numHTML(a)}, &nbsp; <i>b</i> = ${numHTML(b)}, &nbsp; <i>c</i> = ${numHTML(c)}`)
    },
    {
      title: 'Вычислим дискриминант',
      html: para(
        `Дискриминант находим по формуле ${inlineMath(`<i>D</i> = <i>b</i><sup>2</sup> ${MINUS} 4<i>a</i><i>c</i>`)}:`
      ) + mathLine(`<i>D</i> = ${discriminantHTML(a, b, c)}`)
    }
  ];

  if (discriminant > 0) {
    steps.push({
      title: 'Найдём корни',
      html: para(
        `${inlineMath(`D = ${numHTML(discriminant)} > 0`)} — уравнение имеет два различных действительных корня. Подставим коэффициенты в формулу:`
      ) +
        mathLine(
          `${labVar('x', '₁,₂')} = ${fracExprHTML(`${MINUS}<i>b</i> ± √<i>D</i>`, `2<i>a</i>`)} = ${fracExprHTML(`${numHTML(-b)} ± ${numHTML(sqrtDiscriminant)}`, numHTML(2 * a))}`
        ) +
        mathLine(
          `${labVar('x', '₁')} = ${fracExprHTML(`${numHTML(-b)} ${MINUS} ${numHTML(sqrtDiscriminant)}`, numHTML(2 * a))} = ${numHTML(roots[0])}`
        ) +
        mathLine(
          `${labVar('x', '₂')} = ${fracExprHTML(`${numHTML(-b)} + ${numHTML(sqrtDiscriminant)}`, numHTML(2 * a))} = ${numHTML(roots[1])}`
        )
    });

    steps.push({
      title: 'Проверим по теореме Виета',
      html: vietaStepHTML(equation, 'x')
    });
  } else if (discriminant === 0) {
    steps.push({
      title: 'Найдём корень',
      html: para(
        `${inlineMath('D = 0')} — уравнение имеет один действительный корень (два совпадающих корня). Используем формулу:`
      ) +
        mathLine(
          `${labVar('x')} = ${fracExprHTML(`${MINUS}<i>b</i>`, `2<i>a</i>`)} = ${fracExprHTML(numHTML(-b), numHTML(2 * a))} = ${numHTML(roots[0])}`
        )
    });
  } else {
    steps.push({
      title: 'Сделаем вывод',
      html: para(
        `${inlineMath(`D = ${numHTML(discriminant)} < 0`)}. Квадратный корень из отрицательного числа не извлекается, поэтому уравнение не имеет действительных корней.`
      )
    });
  }

  return {
    equationHTML: `${coeffsToHTML([a, b, c])} = 0`,
    roots,
    answerHTML: roots.length ? rootsAnswerHTML(roots) : 'действительных корней нет',
    steps,
    checkHTML: quadraticCheckHTML(equation, 'x'),
    residual: (value) => a * value * value + b * value + c,
    debug: { a, b, c, expectedRoots: spec.builtRoots }
  };
}

/** Биквадратное уравнение: решение и объяснение. */
function solveBiquadraticTask(spec) {
  const { a, b, c } = spec;
  const equationInT = solveQuadraticCore([a, b, c]);

  const steps = [
    {
      title: 'Сделаем замену переменной',
      html: para(
        `В уравнении есть только ${inlineMath(`<i>x</i><sup>4</sup>`)} и ${inlineMath(`<i>x</i><sup>2</sup>`)}. Обозначим ${inlineMath('<i>t</i> = <i>x</i><sup>2</sup>')}. Так как квадрат действительного числа неотрицателен, ${inlineMath('<i>t</i> ≥ 0')}.`
      ) +
        para(`Получим квадратное уравнение относительно ${inlineMath('<i>t</i>')}:`) +
        mathLine(`${coeffsToHTML([a, b, c], 't')} = 0`)
    }
  ];

  let secondStep = para('Найдём дискриминант:') +
    mathLine(`<i>D</i> = ${discriminantHTML(a, b, c)}`);

  if (equationInT.discriminant < 0) {
    secondStep += para(
      `${inlineMath(`D = ${numHTML(equationInT.discriminant)} < 0`)}. Уравнение для ${inlineMath('<i>t</i>')} не имеет действительных корней, поэтому и исходное уравнение не имеет действительных корней.`
    );
  } else if (equationInT.discriminant === 0) {
    secondStep += para(`Так как ${inlineMath('D = 0')}, получаем один корень:`) +
      mathLine(
        `${labVar('t')} = ${fracExprHTML(`${MINUS}<i>b</i>`, `2<i>a</i>`)} = ${fracExprHTML(numHTML(-b), numHTML(2 * a))} = ${numHTML(equationInT.roots[0])}`
      );
  } else {
    secondStep += para(`Так как ${inlineMath('D > 0')}, корней два:`) +
      mathLine(
        `${labVar('t', '₁')} = ${fracExprHTML(`${numHTML(-b)} ${MINUS} ${numHTML(equationInT.sqrtDiscriminant)}`, numHTML(2 * a))} = ${numHTML(equationInT.roots[0])}, &nbsp; ${labVar('t', '₂')} = ${fracExprHTML(`${numHTML(-b)} + ${numHTML(equationInT.sqrtDiscriminant)}`, numHTML(2 * a))} = ${numHTML(equationInT.roots[1])}`
      );
  }

  steps.push({ title: 'Решим уравнение относительно t', html: secondStep });

  const branches = [];

  if (equationInT.discriminant >= 0) {
    for (const t of equationInT.roots) {
      if (t > EPS) {
        const squareRoot = fixZero(Math.sqrt(t));
        branches.push({
          t,
          kind: 'positive',
          squareRoot,
          roots: uniqueSorted([-squareRoot, squareRoot])
        });
      } else if (Math.abs(t) <= EPS) {
        branches.push({ t: 0, kind: 'zero', roots: [0] });
      } else {
        branches.push({ t, kind: 'negative', roots: [] });
      }
    }
  }

  const roots = uniqueSorted(branches.flatMap((branch) => branch.roots));

  if (equationInT.discriminant >= 0) {
    const branchItems = branches
      .map((branch) => {
        if (branch.kind === 'positive') {
          return `<li>${inlineMath(`${labVar('x')}<sup>2</sup> = ${numHTML(branch.t)}`)}. Так как ${inlineMath(`${numHTML(branch.t)} > 0`)}, получаем ${inlineMath(`${labVar('x')} = ±√${numHTML(branch.t)} = ±${numHTML(branch.squareRoot)}`)}.</li>`;
        }

        if (branch.kind === 'zero') {
          return `<li>${inlineMath(`${labVar('x')}<sup>2</sup> = 0`)}, значит ${inlineMath(`${labVar('x')} = 0`)}.</li>`;
        }

        return `<li>${inlineMath(`${labVar('x')}<sup>2</sup> = ${numHTML(branch.t)}`)} — квадрат числа не может быть отрицательным, поэтому эта ветвь решений не даёт.</li>`;
      })
      .join('');

    steps.push({
      title: 'Сделаем обратную замену',
      html: para(
        `Вернёмся к переменной ${inlineMath('<i>x</i>')}. Для каждого значения ${inlineMath('<i>t</i>')} решим уравнение ${inlineMath('<i>x</i><sup>2</sup> = <i>t</i>')}:`
      ) + `<ul class="branch-list">${branchItems}</ul>`
    });

    if (roots.length) {
      steps.push({
        title: 'Объединим корни',
        html: para('Объединим все найденные значения:') + mathLine(rootsAnswerHTML(roots))
      });
    } else {
      steps.push({
        title: 'Сделаем вывод',
        html: para(
          `Ни одно значение ${inlineMath('<i>t</i>')} не дало действительных корней, поэтому исходное уравнение решений не имеет.`
        )
      });
    }
  }

  if (equationInT.discriminant < 0) {
    steps.push({
      title: 'Сделаем вывод',
      html: para(
        'Уравнение относительно t не имеет действительных корней, значит обратная замена невозможна. Исходное биквадратное уравнение не имеет действительных корней.'
      )
    });
  }

  let checkHTML;

  if (!roots.length) {
    checkHTML = equationInT.discriminant < 0
      ? para(
        `Дискриминант уравнения для ${inlineMath('<i>t</i>')} отрицательный, значит ${inlineMath('<i>t</i>')} не существует, а вместе с ним нет и действительных ${inlineMath('<i>x</i>')}. <span class="ok">✓</span>`
      )
      : para(
        `Оба значения ${inlineMath('<i>t</i>')} отрицательны, а ${inlineMath('<i>x</i><sup>2</sup>')} не может быть отрицательным. Поэтому действительных корней нет. <span class="ok">✓</span>`
      );
  } else {
    const absoluteRoots = uniqueSorted(roots.map(Math.abs));

    checkHTML = absoluteRoots
      .map((absoluteRoot) => {
        const substitution = substitutionHTML([a, 0, b, 0, c], absoluteRoot);
        const label = absoluteRoot === 0 ? `${labVar('x')} = 0` : `${labVar('x')} = ±${numHTML(absoluteRoot)}`;

        return `<p><strong>${label}:</strong> ${inlineMath(`${substitution.expression} = ${substitution.values} = ${numHTML(substitution.total)}`)} <span class="ok">✓</span></p>`;
      })
      .join('');
  }

  return {
    equationHTML: `${coeffsToHTML([a, 0, b, 0, c])} = 0`,
    roots,
    answerHTML: roots.length ? rootsAnswerHTML(roots) : 'действительных корней нет',
    steps,
    checkHTML,
    residual: (value) => a * Math.pow(value, 4) + b * value * value + c,
    debug: { a, b, c, expectedT: spec.builtT, expectedRoots: spec.builtT.flatMap((t) => (t > 0 ? [-Math.sqrt(t), Math.sqrt(t)] : t === 0 ? [0] : [])) }
  };
}

/** Дробно-рациональное уравнение P(x)/Q(x) = 0: решение и объяснение. */
function solveRationalTask(spec) {
  const { P, Q } = spec;

  const numeratorEquation = P.length === 3 ? solveQuadraticCore(P) : null;
  const numeratorRoots = numeratorEquation
    ? numeratorEquation.roots
    : [fixZero(-P[1] / P[0])];

  const denominatorEquation = Q.length === 3 ? solveQuadraticCore(Q) : null;
  const domain = uniqueSorted(
    denominatorEquation
      ? denominatorEquation.roots
      : [fixZero(-Q[1] / Q[0])]
  );

  const validRoots = uniqueSorted(
    numeratorRoots.filter(
      (root) => !domain.some((forbidden) => Math.abs(forbidden - root) < EPS)
    )
  );

  const steps = [];

  // Шаг 1. ОДЗ.
  let domainHTML;

  if (Q.length === 2) {
    const forbidden = domain[0];

    domainHTML = para(
      `Дробь имеет смысл только тогда, когда знаменатель не равен нулю. Решим уравнение ${inlineMath(`${coeffsToHTML(Q)} = 0`)}:`
    ) +
      mathLine(`${coeffsToHTML(Q)} = 0 ⟹ ${labVar('x')} = ${numHTML(forbidden)}`) +
      para(`Значит, ОДЗ: ${inlineMath(`${labVar('x')} ≠ ${numHTML(forbidden)}`)}.`);
  } else {
    domainHTML = para(
      'Знаменатель не должен быть равен нулю. Разложим его на множители:'
    ) +
      mathLine(`${factorsHTML(domain)} ≠ 0`) +
      para(
        'Произведение равно нулю, если хотя бы один множитель равен нулю. Поэтому ОДЗ:'
      ) +
      mathLine(domain.map((root) => `${labVar('x')} ≠ ${numHTML(root)}`).join(', &nbsp; '));
  }

  steps.push({ title: 'Найдём ОДЗ', html: domainHTML });

  // Шаг 2. Числитель равен нулю.
  let numeratorHTML = para(
    `Дробь равна нулю тогда и только тогда, когда её числитель равен нулю, а знаменатель при этом не равен нулю. Приравняем числитель к нулю:`
  ) + mathLine(`${coeffsToHTML(P)} = 0`);

  if (P.length === 2) {
    const root = numeratorRoots[0];

    numeratorHTML += para(
      `Это линейное уравнение. Перенесём свободный член вправо и разделим на коэффициент при ${inlineMath('<i>x</i>')}:`
    ) + mathLine(`${coeffsToHTML(P)} = 0 ⟹ ${labVar('x')} = ${numHTML(root)}`);
  } else {
    numeratorHTML += para('Это квадратное уравнение. Найдём его дискриминант:') +
      mathLine(`<i>D</i> = ${discriminantHTML(P[0], P[1], P[2])}`);

    if (numeratorEquation.discriminant > 0) {
      numeratorHTML += mathLine(
        `${labVar('x', '₁')} = ${fracExprHTML(`${numHTML(-P[1])} ${MINUS} ${numHTML(numeratorEquation.sqrtDiscriminant)}`, numHTML(2 * P[0]))} = ${numHTML(numeratorRoots[0])}, &nbsp; ${labVar('x', '₂')} = ${fracExprHTML(`${numHTML(-P[1])} + ${numHTML(numeratorEquation.sqrtDiscriminant)}`, numHTML(2 * P[0]))} = ${numHTML(numeratorRoots[1])}`
      );
    } else if (numeratorEquation.discriminant === 0) {
      numeratorHTML += mathLine(
        `${labVar('x')} = ${fracExprHTML(numHTML(-P[1]), numHTML(2 * P[0]))} = ${numHTML(numeratorRoots[0])}`
      );
    } else {
      numeratorHTML += para(
        `${inlineMath(`D = ${numHTML(numeratorEquation.discriminant)} < 0`)} — числитель не имеет действительных корней. Значит, и дробь не может быть равна нулю.`
      );
    }
  }

  steps.push({ title: 'Приравняем числитель к нулю', html: numeratorHTML });

  // Шаг 3. Проверка корней по ОДЗ.
  if (numeratorRoots.length) {
    const checkItems = numeratorRoots
      .map((root) => {
        const denominatorValue = evalPoly(Q, root);
        const excluded = Math.abs(denominatorValue) < EPS;

        return `<li>${inlineMath(`${labVar('x')} = ${numHTML(root)}`)}: знаменатель ${inlineMath(substitutionText(Q, root))}. ${excluded ? 'Знаменатель равен нулю — это посторонний корень, отбрасываем.' : 'Знаменатель не равен нулю — корень подходит.'}</li>`;
      })
      .join('');

    steps.push({
      title: 'Проверим корни по ОДЗ',
      html: para('Сравним найденные значения с запрещёнными значениями из ОДЗ:') +
        `<ul class="check-list">${checkItems}</ul>`
    });
  }

  if (!validRoots.length) {
    steps.push({
      title: 'Сделаем вывод',
      html: para(
        numeratorRoots.length
          ? 'Все найденные корни числителя оказались посторонними, поэтому уравнение не имеет корней.'
          : 'Числитель не обращается в ноль ни при одном действительном значении x, поэтому дробь не может быть равна нулю. Уравнение не имеет корней.'
      )
    });
  }

  let checkHTML;

  if (validRoots.length) {
    checkHTML = validRoots
      .map((root) => {
        return `<p><strong>${labVar('x')} = ${numHTML(root)}:</strong> числитель ${inlineMath(substitutionText(P, root))}; знаменатель ${inlineMath(substitutionText(Q, root))} ≠ 0. Дробь равна нулю. <span class="ok">✓</span></p>`;
      })
      .join('');
  } else if (!numeratorRoots.length) {
    checkHTML = para(
      `Числитель не имеет действительных корней, поэтому дробь не может быть равна нулю. <span class="ok">✓</span>`
    );
  } else {
    checkHTML = para(
      `Все корни числителя обращают знаменатель в ноль, поэтому они посторонние. Допустимых корней нет. <span class="ok">✓</span>`
    );
  }

  return {
    equationHTML: `${fracExprHTML(coeffsToHTML(P), coeffsToHTML(Q))} = 0`,
    roots: validRoots,
    answerHTML: validRoots.length ? rootsAnswerHTML(validRoots) : 'корней нет',
    steps,
    checkHTML,
    residual: (value) => {
      const denominator = evalPoly(Q, value);
      if (Math.abs(denominator) < EPS) return NaN;
      return evalPoly(P, value) / denominator;
    },
    debug: { P, Q, expectedRoots: spec.expectedRoots }
  };
}

/* =========================================================================
   4. СБОРКА БАНКА ЗАДАНИЙ
   ========================================================================= */

function makeLinearTasks() {
  return generateLinearSpecs().map((spec, index) => {
    const solved = solveLinearTask(spec);
    return { id: index + 1, type: 'linear', ...solved };
  });
}

function makeQuadraticTasks() {
  return generateQuadraticSpecs().map((spec, index) => {
    const solved = solveQuadraticTask(spec);
    return { id: index + 1, type: 'quadratic', ...solved };
  });
}

function makeBiquadraticTasks() {
  return generateBiquadraticSpecs().map((spec, index) => {
    const solved = solveBiquadraticTask(spec);
    return { id: index + 1, type: 'biquadratic', ...solved };
  });
}

function makeRationalTasks() {
  return generateRationalSpecs().map((spec, index) => {
    const solved = solveRationalTask(spec);
    return { id: index + 1, type: 'rational', ...solved };
  });
}

/** Все 100 заданий: 4 типа по 25 вариантов. */
function buildBank() {
  return {
    linear: makeLinearTasks(),
    quadratic: makeQuadraticTasks(),
    biquadratic: makeBiquadraticTasks(),
    rational: makeRationalTasks()
  };
}

/* =========================================================================
   5. ИНТЕРФЕЙС
   ========================================================================= */

const TYPE_INFO = {
  linear: {
    singular: 'Линейное уравнение',
    formula: 'ax + b = 0',
    hint: 'Уравнение первой степени'
  },
  quadratic: {
    singular: 'Квадратное уравнение',
    formula: 'ax² + bx + c = 0',
    hint: 'Дискриминант и формула корней'
  },
  biquadratic: {
    singular: 'Биквадратное уравнение',
    formula: 'ax⁴ + bx² + c = 0',
    hint: 'Замена t = x²'
  },
  rational: {
    singular: 'Дробно-рациональное уравнение',
    formula: 'P(x) / Q(x) = 0',
    hint: 'ОДЗ и отбор корней'
  }
};

const CHEVRON_ICON = `
  <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="m6 9 6 6 6-6"></path>
  </svg>`;

const state = {
  bank: null,
  type: 'linear',
  variant: 1,
  showSolution: false,
  viewed: {
    linear: new Set(),
    quadratic: new Set(),
    biquadratic: new Set(),
    rational: new Set()
  },
  lastVariant: {
    linear: 1,
    quadratic: 1,
    biquadratic: 1,
    rational: 1
  }
};

const els = {};

function getCurrentTask() {
  return state.bank[state.type][state.variant - 1];
}

function buildSolutionHTML(task) {
  const steps = task.steps
    .map(
      (step) => `
        <li>
          <h3 class="step-title">${step.title}</h3>
          <div class="step-body">${step.html}</div>
        </li>`
    )
    .join('');

  return `
    <ol class="solution-steps">${steps}</ol>
    <div class="answer">
      <span class="answer-label">Ответ</span>
      <div class="answer-value">${task.answerHTML}</div>
    </div>
    <div class="check">
      <span class="check-icon" aria-hidden="true">✓</span>
      <div class="check-body">
        <h3 class="check-title">Проверка</h3>
        ${task.checkHTML}
      </div>
    </div>`;
}

function updateProgress() {
  els.progressText.textContent = `Просмотрено ${state.viewed[state.type].size} из 25`;
}

function renderVariantGrid() {
  const fragment = document.createDocumentFragment();

  for (let variant = 1; variant <= 25; variant += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'variant-chip';
    button.textContent = String(variant);
    button.dataset.variant = String(variant);
    button.setAttribute('aria-label', `Вариант ${variant}`);
    button.setAttribute('aria-pressed', String(variant === state.variant));

    if (state.viewed[state.type].has(variant)) {
      button.classList.add('is-viewed');
    }

    fragment.appendChild(button);
  }

  els.variantGrid.replaceChildren(fragment);
}

function renderTask(animate) {
  const task = getCurrentTask();
  const info = TYPE_INFO[state.type];

  state.viewed[state.type].add(state.variant);
  updateProgress();

  const hiddenAttribute = state.showSolution ? '' : ' hidden';
  const toggleLabel = state.showSolution ? 'Скрыть решение' : 'Показать решение';

  els.taskPanel.innerHTML = `
    <article class="task-card${animate ? ' is-new' : ''}">
      <div class="task-meta">
        <div class="task-badges">
          <span class="badge badge-accent">${info.singular}</span>
          <span class="badge">${info.formula}</span>
        </div>
        <span class="task-counter">Вариант ${state.variant} <span class="counter-sep">/</span> 25</span>
      </div>

      <div class="equation-wrap">
        <div class="equation">${task.equationHTML}</div>
      </div>

      <p class="task-tip">Сначала попробуйте решить самостоятельно — затем откройте подробное решение.</p>

      <div class="task-actions">
        <button class="btn btn-accent" id="solutionToggle" type="button"
                aria-expanded="${state.showSolution}" aria-controls="solutionPanel">
          ${CHEVRON_ICON}
          <span id="solutionToggleText">${toggleLabel}</span>
        </button>
      </div>

      <section class="solution" id="solutionPanel" aria-label="Подробное решение"${hiddenAttribute}>
        ${buildSolutionHTML(task)}
      </section>
    </article>`;

  document.getElementById('solutionToggle').addEventListener('click', toggleSolution);
}

function toggleSolution() {
  state.showSolution = !state.showSolution;

  const panel = document.getElementById('solutionPanel');
  const button = document.getElementById('solutionToggle');
  const label = document.getElementById('solutionToggleText');

  if (!panel || !button || !label) return;

  panel.hidden = !state.showSolution;
  button.setAttribute('aria-expanded', String(state.showSolution));
  label.textContent = state.showSolution ? 'Скрыть решение' : 'Показать решение';
}

function selectVariant(variant) {
  if (variant === state.variant) return;

  state.variant = variant;
  state.lastVariant[state.type] = variant;
  state.showSolution = false;

  renderVariantGrid();
  renderTask(true);
}

function setType(type) {
  if (!state.bank[type] || type === state.type) return;

  state.type = type;
  state.variant = state.lastVariant[type] || 1;
  state.showSolution = false;

  els.typeTabs.querySelectorAll('.type-tab').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.type === type));
  });

  els.typeHint.textContent = TYPE_INFO[type].hint;

  renderVariantGrid();
  renderTask(true);
}

function generateRandom() {
  const viewed = state.viewed[state.type];
  let pool = [];

  for (let variant = 1; variant <= 25; variant += 1) {
    if (variant !== state.variant && !viewed.has(variant)) {
      pool.push(variant);
    }
  }

  if (!pool.length) {
    viewed.clear();
    for (let variant = 1; variant <= 25; variant += 1) {
      if (variant !== state.variant) pool.push(variant);
    }
  }

  const nextVariant = pool[Math.floor(Math.random() * pool.length)];

  state.variant = nextVariant;
  state.lastVariant[state.type] = nextVariant;
  state.showSolution = false;

  renderVariantGrid();
  renderTask(true);

  els.generateBtn.classList.remove('is-spinning');
  void els.generateBtn.offsetWidth;
  els.generateBtn.classList.add('is-spinning');
  window.setTimeout(() => els.generateBtn.classList.remove('is-spinning'), 600);
}

function setupTheme() {
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme, persist) => {
    root.dataset.theme = theme;
    const isDark = theme === 'dark';

    els.themeToggle.setAttribute('aria-label', isDark ? 'Светлая тема' : 'Тёмная тема');
    els.themeLabel.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';

    if (themeColor) {
      themeColor.setAttribute('content', isDark ? '#0b101b' : '#f3f5fb');
    }

    if (persist) {
      try {
        localStorage.setItem('math-theme', theme);
      } catch (error) {
        // Если localStorage недоступен, тема всё равно переключится.
      }
    }
  };

  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);

  els.themeToggle.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  // Если пользователь ещё не выбирал тему, следуем системной настройке.
  if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleSystemTheme = (event) => {
      let savedTheme = null;
      try {
        savedTheme = localStorage.getItem('math-theme');
      } catch (error) {
        // ignore
      }

      if (!savedTheme) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemTheme);
    }
  }
}

function bindTypeTabs() {
  els.typeTabs.addEventListener('click', (event) => {
    const button = event.target.closest('.type-tab');
    if (button) setType(button.dataset.type);
  });

  els.typeTabs.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    const tabs = Array.from(els.typeTabs.querySelectorAll('.type-tab'));
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + direction + tabs.length) % tabs.length;

    tabs[nextIndex].focus();
    setType(tabs[nextIndex].dataset.type);
  });
}

function bindControls() {
  els.variantGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.variant-chip');
    if (button) selectVariant(Number(button.dataset.variant));
  });

  els.generateBtn.addEventListener('click', generateRandom);
}

function init() {
  els.typeTabs = document.getElementById('typeTabs');
  els.variantGrid = document.getElementById('variantGrid');
  els.progressText = document.getElementById('progressText');
  els.typeHint = document.getElementById('typeHint');
  els.taskPanel = document.getElementById('taskPanel');
  els.generateBtn = document.getElementById('generateBtn');
  els.themeToggle = document.getElementById('themeToggle');
  els.themeLabel = document.getElementById('themeLabel');

  state.bank = buildBank();
  state.type = 'linear';
  state.variant = 1;
  state.showSolution = false;

  els.typeHint.textContent = TYPE_INFO.linear.hint;

  setupTheme();
  bindTypeTabs();
  bindControls();
  renderVariantGrid();
  renderTask(false);
}

/* =========================================================================
   6. ЭКСПОРТ ДЛЯ АВТОПРОВЕРКИ И ЗАПУСК
   ========================================================================= */

if (typeof window !== 'undefined') {
  window.MathSite = {
    buildBank,
    generateLinearSpecs,
    generateQuadraticSpecs,
    generateBiquadraticSpecs,
    generateRationalSpecs,
    TYPE_INFO
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    buildBank,
    generateLinearSpecs,
    generateQuadraticSpecs,
    generateBiquadraticSpecs,
    generateRationalSpecs,
    solveLinearTask,
    solveQuadraticTask,
    solveBiquadraticTask,
    solveRationalTask,
    solveQuadraticCore,
    evalPoly
  };
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
