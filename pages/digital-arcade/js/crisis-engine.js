/* FAKE NEWS: DIGITAL ARCADE — VIRAL CRISIS
   Deterministic crisis engine: scoring, consequences, budget, reports. */
(function () {
  "use strict";

  var CATS = ["evidence", "strategy", "communication", "resources", "recovery"];
  var METRIC_KEYS = ["virality", "trust", "accuracy", "capacity"];

  function clamp(value, min, max) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = min;
    return Math.min(max, Math.max(min, n));
  }

  function round(value) {
    return Math.round(Number(value) || 0);
  }

  function sum(values) {
    return Object.keys(values || {}).reduce(function (total, key) {
      return total + (Number(values[key]) || 0);
    }, 0);
  }

  function unique(list) {
    return Array.from(new Set(list || []));
  }

  function deepClone(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (error) {
      return value;
    }
  }

  function seedFrom(text) {
    var seed = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      seed ^= text.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    return seed >>> 0;
  }

  function seededShuffle(ids, seedText) {
    var arr = ids.slice();
    var seed = seedFrom(seedText || "viral-crisis");
    for (var i = arr.length - 1; i > 0; i -= 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      var j = seed % (i + 1);
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function shuffleForEvent(eventId, ids) {
    return seededShuffle(ids, "viral-crisis:" + eventId);
  }

  function bilingual(en, ru) {
    return { en: en, ru: ru };
  }

  function reason(en, ru) {
    return bilingual(en, ru);
  }

  function impact(key, delta, en, ru) {
    return { key: key, delta: round(delta), reason: reason(en, ru) };
  }

  function notification(type, titleKey, bodyKey, vars, dedupeKey, eventId) {
    return {
      id: "n_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
      type: type,
      titleKey: titleKey,
      bodyKey: bodyKey,
      vars: vars || {},
      dedupeKey: dedupeKey || null,
      eventId: eventId || null,
      at: new Date().toISOString()
    };
  }

  function pushNotification(state, note) {
    if (!note) return null;
    if (note.dedupeKey) {
      var exists = state.notifications.some(function (item) {
        return item.dedupeKey === note.dedupeKey;
      });
      if (exists) return null;
    }
    state.notifications.push(note);
    if (state.notifications.length > 80) {
      state.notifications = state.notifications.slice(-80);
    }
    return note;
  }

  function initialDraft(event) {
    var draft = window.VCStorage.emptyDraftFor(event.type);
    if (event.type === "timeline") {
      draft.order = shuffleForEvent(event.id, event.events.map(function (item) { return item.id; }));
    } else if (event.type === "evolution") {
      draft.order = shuffleForEvent(event.id, event.versions.map(function (item) { return item.id; }));
    } else if (event.type === "planner") {
      draft.order = shuffleForEvent(event.id, event.actions.map(function (item) { return item.id; }));
    } else if (event.type === "multicrisis") {
      draft.order = shuffleForEvent(event.id, event.crises.map(function (item) { return item.id; }));
      draft.allocations = {};
      event.crises.forEach(function (item) { draft.allocations[item.id] = 0; });
    } else if (event.type === "allocation" || event.type === "monitoring" || event.type === "channels") {
      draft.allocations = {};
      var items = event.items || event.tracks || [];
      items.forEach(function (item) { draft.allocations[item.id] = 0; });
    } else if (event.type === "finalbuilder") {
      draft.plan = {};
      draft.allocations = {};
      event.sections.forEach(function (section) { draft.plan[section.id] = []; });
      event.budgetAreas.forEach(function (area) { draft.allocations[area.id] = 0; });
    }
    return draft;
  }

  function ensureEventState(state, eventId) {
    var event = window.VCData.getEvent(eventId);
    if (!event) return null;
    if (!state.events[eventId]) {
      state.events[eventId] = {
        id: eventId,
        status: "active",
        draft: initialDraft(event),
        result: null,
        startedAt: new Date().toISOString(),
        completedAt: null
      };
    }
    var record = state.events[eventId];
    if (!record.draft || typeof record.draft !== "object") {
      record.draft = initialDraft(event);
    }
    if (!record.startedAt) record.startedAt = new Date().toISOString();
    if (event.type === "timeline" && (!Array.isArray(record.draft.order) || !record.draft.order.length)) {
      record.draft.order = shuffleForEvent(event.id, event.events.map(function (item) { return item.id; }));
    }
    if (event.type === "evolution" && (!Array.isArray(record.draft.order) || !record.draft.order.length)) {
      record.draft.order = shuffleForEvent(event.id, event.versions.map(function (item) { return item.id; }));
    }
    if (event.type === "planner" && (!Array.isArray(record.draft.order) || !record.draft.order.length)) {
      record.draft.order = shuffleForEvent(event.id, event.actions.map(function (item) { return item.id; }));
    }
    if (event.type === "multicrisis" && (!Array.isArray(record.draft.order) || !record.draft.order.length)) {
      record.draft.order = shuffleForEvent(event.id, event.crises.map(function (item) { return item.id; }));
    }
    return record;
  }

  function getCurrentEvent(state) {
    var level = window.VCData.getLevel(state.currentLevel);
    if (!level) return null;
    return level.events[state.currentEventIndex] || level.events[0] || null;
  }

  function getEventRecord(state, eventId) {
    ensureEventState(state, eventId);
    return state.events[eventId];
  }

  function levelCompleted(state, levelId) {
    var level = window.VCData.getLevel(levelId);
    if (!level) return false;
    return level.events.every(function (event) {
      return state.events[event.id] && state.events[event.id].status === "complete";
    });
  }

  function allLevelsCompleted(state) {
    return window.VCData.levels.every(function (level) { return levelCompleted(state, level.id); });
  }

  function completedEventCount(state) {
    return Object.keys(state.events).filter(function (id) {
      return state.events[id] && state.events[id].status === "complete";
    }).length;
  }

  function eventCountForLevel(state, levelId) {
    var level = window.VCData.getLevel(levelId);
    if (!level) return 0;
    return level.events.filter(function (event) {
      return state.events[event.id] && state.events[event.id].status === "complete";
    }).length;
  }

  function getBudgetRemaining(state) {
    return Math.max(0, state.budget.total - state.budget.spent);
  }

  function getEventCap(state, event) {
    if (!event.cap) return 0;
    return Math.max(0, Math.min(event.cap, getBudgetRemaining(state)));
  }

  function validateAllocation(state, event, draft) {
    if (!event.cap) return { ok: true, total: 0, cap: 0 };
    var cap = getEventCap(state, event);
    var allocations = draft.allocations || {};
    var total = 0;
    Object.keys(allocations).forEach(function (id) {
      total += Math.max(0, Number(allocations[id]) || 0);
    });
    if (total > cap) return { ok: false, errorKey: "event.budgetExcess", total: total, cap: cap, excess: total - cap };
    if (cap > 0 && total <= 0) return { ok: false, errorKey: "event.budgetZero", total: total, cap: cap };
    return { ok: true, total: total, cap: cap };
  }

  function spendBudget(state, total, byArea, label, eventId) {
    var amount = Math.max(0, round(total));
    if (amount <= 0) return null;
    if (amount > getBudgetRemaining(state)) return null;
    state.budget.spent += amount;
    var cleanAreas = {};
    Object.keys(byArea || {}).forEach(function (area) {
      var value = Math.max(0, round(byArea[area]));
      if (value > 0) {
        cleanAreas[area] = (cleanAreas[area] || 0) + value;
        state.budget.byArea[area] = (state.budget.byArea[area] || 0) + value;
      }
    });
    var entry = {
      id: "b_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      at: new Date().toISOString(),
      eventId: eventId || null,
      label: label,
      total: amount,
      byArea: cleanAreas
    };
    state.budget.ledger.push(entry);
    return entry;
  }

  function buildAreaBreakdown(items, allocations, amountKey) {
    var areas = {};
    items.forEach(function (item) {
      var amount = Math.max(0, round(allocations[item.id] || 0));
      if (amount > 0) {
        var area = item.area || amountKey || "communication";
        areas[area] = (areas[area] || 0) + amount;
      }
    });
    return areas;
  }

  function categoryRatios(ratio, overrides) {
    var ratios = {};
    CATS.forEach(function (cat) { ratios[cat] = clamp(ratio, 0, 1); });
    if (overrides) {
      Object.keys(overrides).forEach(function (cat) {
        ratios[cat] = clamp(overrides[cat], 0, 1);
      });
    }
    return ratios;
  }

  function scoreResult(event, result) {
    var points = {};
    var total = 0;
    CATS.forEach(function (cat) {
      var max = Number(event.max && event.max[cat]) || 0;
      var ratio = clamp(result.categoryRatios && result.categoryRatios[cat], 0, 1);
      points[cat] = Math.round(max * ratio);
      total += points[cat];
    });
    result.points = points;
    result.totalPoints = total;
    result.categoryMax = Object.assign({}, event.max || {});
    result.maxPoints = CATS.reduce(function (acc, cat) { return acc + (Number(event.max && event.max[cat]) || 0); }, 0);
    return result;
  }

  function applyImpacts(state, impacts) {
    var before = {};
    METRIC_KEYS.forEach(function (key) { before[key] = state.metrics[key]; });
    var applied = [];
    impacts.forEach(function (item) {
      if (!item || METRIC_KEYS.indexOf(item.key) < 0) return;
      var from = state.metrics[item.key];
      var to = clamp(from + item.delta, 0, 100);
      if (to === from) return;
      state.metrics[item.key] = to;
      applied.push({
        key: item.key,
        from: from,
        to: to,
        delta: to - from,
        requested: item.delta,
        reason: item.reason
      });
    });
    state.lastDeltas = {};
    applied.forEach(function (item) { state.lastDeltas[item.key] = item.delta; });
    return { before: before, after: deepClone(state.metrics), applied: applied };
  }

  function addDelayImpact(state, eventRecord, impacts) {
    if (!eventRecord || !eventRecord.startedAt) return;
    var minutes = (Date.now() - new Date(eventRecord.startedAt).getTime()) / 60000;
    if (minutes > 12) {
      impacts.push(impact("virality", 4, "A long verification cycle allowed the claim to keep spreading while the team worked.", "Длительный цикл проверки позволил утверждению распространяться, пока команда работала."));
      impacts.push(impact("trust", -1, "The public waited without a clear update during a long response cycle.", "Публика ждала без ясного обновления во время длительного цикла ответа."));
    } else if (minutes > 6) {
      impacts.push(impact("virality", 2, "The response took longer than the first spread window, adding pressure to the information environment.", "Ответ занял больше времени, чем первое окно распространения, усилив давление на информационную среду."));
    }
  }

  function evaluateClassify(event, draft) {
    var assignments = draft.assignments || {};
    var correct = 0;
    var detail = event.items.map(function (item) {
      var chosen = assignments[item.id] || null;
      var ok = chosen === item.correct;
      if (ok) correct += 1;
      return { id: item.id, chosen: chosen, correct: item.correct, ok: ok };
    });
    var total = event.items.length;
    var ratio = total ? correct / total : 0;
    var result = {
      ratio: ratio,
      correct: correct,
      total: total,
      categoryRatios: categoryRatios(ratio),
      summaryKey: event.id === "e1" ? "summary.e1" : "summary.e7",
      summaryVars: { correct: correct, total: total },
      feedbackKey: event.id === "e1" ? "feedback.e1" : "feedback.e7",
      feedbackVars: { correct: correct, total: total },
      detail: { items: detail }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", ratio * 8, "Clear signal triage increased the share of verified information.", "Четкий триаж сигналов повысил долю проверенной информации."),
      impact("trust", ratio >= 0.75 ? 2 : (ratio < 0.4 ? -2 : 0), "Consistent classification supported public confidence in the crisis desk.", "Последовательная классификация поддержала доверие публики к кризисному штабу."),
      impact("virality", ratio >= 0.6 ? -2 : (ratio < 0.4 ? 2 : 0), "Fast separation of verified and unverified claims slowed the spread of confusion.", "Быстрое разделение проверенных и непроверенных утверждений замедлило распространение путаницы."),
      impact("capacity", -1, "The triage consumed analytical time and attention.", "Триаж потребовал аналитического времени и внимания.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateTimeline(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var correct = 0;
    var detail = event.correctOrder.map(function (id, index) {
      var ok = order[index] === id;
      if (ok) correct += 1;
      return { index: index, expected: id, chosen: order[index] || null, ok: ok };
    });
    var total = event.correctOrder.length;
    var ratio = total ? correct / total : 0;
    var result = {
      ratio: ratio,
      correct: correct,
      total: total,
      categoryRatios: { evidence: ratio, strategy: ratio, communication: 0, resources: 0, recovery: 0 },
      summaryKey: "summary.e2",
      summaryVars: { correct: correct, total: total },
      feedbackKey: "feedback.e2",
      feedbackVars: { correct: correct, total: total },
      detail: { order: order, correctOrder: event.correctOrder, positions: detail }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", ratio * 5, "A correct chronology improves the explanation of how the claim changed.", "Верная хронология улучшает объяснение того, как изменилось утверждение."),
      impact("virality", ratio >= 0.7 ? -3 : 0, "Understanding the sequence allowed the team to target the amplification points.", "Понимание последовательности позволило команде нацелиться на точки усиления."),
      impact("trust", ratio >= 0.8 ? 1 : 0, "A clear factual timeline supports credible public communication.", "Ясная фактическая хронология поддерживает достоверную публичную коммуникацию."),
      impact("capacity", -1, "Reconstructing the first wave consumed response capacity.", "Восстановление первой волны потребовало части ресурсов реагирования.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateAllocation(state, event, draft, ctx) {
    var validation = validateAllocation(state, event, draft);
    if (!validation.ok) return { errorKey: validation.errorKey, validation: validation };
    var allocations = draft.allocations || {};
    var items = event.items;
    var cap = validation.cap || event.cap;
    var total = validation.total;
    var ideal = {};
    items.forEach(function (item) { ideal[item.id] = (item.targetPct / 100) * cap; });
    var distance = 0;
    items.forEach(function (item) {
      distance += Math.abs((Number(allocations[item.id]) || 0) - ideal[item.id]);
    });
    var alignment = cap > 0 ? clamp(1 - distance / (2 * cap), 0, 1) : 0;
    var coverage = cap > 0 ? clamp(total / cap, 0, 1) : 0;
    var resourceRatio = alignment * (0.5 + 0.5 * coverage);
    var largest = items.slice().sort(function (a, b) {
      return (Number(allocations[b.id]) || 0) - (Number(allocations[a.id]) || 0);
    })[0];
    var strategyRatio = 0.25;
    if (largest && largest.id === "a" && total >= cap * 0.6) strategyRatio = 1;
    else if (largest && largest.id === "a") strategyRatio = 0.6;
    var cAlloc = Number(allocations.c) || 0;
    var recoveryRatio = cAlloc >= cap * 0.2 ? 1 : clamp(cAlloc / (cap * 0.2), 0, 1);
    var a = Number(allocations.a) || 0;
    var b = Number(allocations.b) || 0;
    var c = Number(allocations.c) || 0;
    var result = {
      ratio: (strategyRatio + resourceRatio + recoveryRatio) / 3,
      categoryRatios: { evidence: 0, strategy: strategyRatio, communication: 0, resources: resourceRatio, recovery: recoveryRatio },
      summaryKey: "summary.e3",
      summaryVars: { a: a, b: b, c: c },
      feedbackKey: "feedback.e3",
      feedbackVars: {},
      detail: { allocations: allocations, total: total, cap: cap, ideal: ideal, alignment: alignment, coverage: coverage }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("virality", -(a / 1000) * 0.4, "Funding the citywide claim reduced its amplification.", "Финансирование ответа на общегородское утверждение снизило его усиление."),
      impact("accuracy", (b / 1000) * 0.5, "Visual verification improved factual accuracy.", "Проверка изображения повысила фактическую точность."),
      impact("trust", (c / 1000) * 0.5, "District clarification supported public trust.", "Разъяснение для района поддержало доверие публики."),
      impact("capacity", -(total / 1000) * 0.2, "Committing the first budget reduced available operational capacity.", "Распределение первого бюджета снизило доступную оперативную способность.")
    ];
    if (total < cap * 0.6) {
      impacts.push(impact("virality", 3, "A large part of the first response was left unfunded.", "Значительная часть первого ответа осталась без финансирования."));
      impacts.push(impact("trust", -2, "The public saw a slow response to a fast-moving claim.", "Публика увидела медленный ответ на быстро распространяющееся утверждение."));
    }
    if (a < cap * 0.2) impacts.push(impact("virality", 2, "The fastest-growing claim was under-resourced.", "Самое быстрорастущее утверждение получило недостаточно ресурсов."));
    if (c < cap * 0.12) impacts.push(impact("trust", -1, "The district clarification gap remained visible.", "Пробел в разъяснении для района остался заметным."));
    if (b < cap * 0.08) impacts.push(impact("accuracy", -1, "The visual claim received too little verification.", "Визуальное утверждение получило слишком мало проверки."));
    var byArea = buildAreaBreakdown(items, allocations);
    return { result: result, impacts: impacts, budget: { total: total, byArea: byArea, label: bilingual("Priority response allocation", "Приоритетное распределение ресурсов") } };
  }

  function evaluateNetwork(event, draft) {
    var edges = Array.isArray(draft.edges) ? draft.edges.filter(function (edge) { return Array.isArray(edge) && edge.length === 2; }) : [];
    var correctSet = event.correctEdges.map(function (edge) { return edge[0] + ">" + edge[1]; });
    var yourSet = edges.map(function (edge) { return edge[0] + ">" + edge[1]; });
    var tp = yourSet.filter(function (edge) { return correctSet.indexOf(edge) >= 0; }).length;
    var fp = yourSet.length - tp;
    var fn = correctSet.length - tp;
    var f1 = (2 * tp) / (2 * tp + fp + fn) || 0;
    var result = {
      ratio: f1,
      categoryRatios: { evidence: f1, strategy: f1, communication: 0, resources: 0, recovery: 0 },
      summaryKey: "summary.e4",
      summaryVars: { correct: tp, total: correctSet.length },
      feedbackKey: "feedback.e4",
      feedbackVars: { correct: tp, total: correctSet.length },
      detail: {
        yourEdges: edges,
        correctEdges: event.correctEdges,
        missing: event.correctEdges.filter(function (edge) { return yourSet.indexOf(edge[0] + ">" + edge[1]) < 0; }),
        extra: edges.filter(function (edge) { return correctSet.indexOf(edge[0] + ">" + edge[1]) < 0; }),
        tp: tp,
        fp: fp,
        fn: fn
      }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", f1 * 6, "A more accurate network model improves the explanation of the spread.", "Более точная модель сети улучшает объяснение распространения."),
      impact("virality", f1 >= 0.7 ? -2 : 0, "Correct amplification points allowed the team to target the response.", "Верные точки усиления позволили нацелить ответ."),
      impact("trust", f1 >= 0.85 ? 2 : 0, "A proportionate model avoided unsupported accusations and protected credibility.", "Соразмерная модель позволила избежать необоснованных обвинений и сохранить доверие."),
      impact("capacity", -1, "Network reconstruction consumed analytical capacity.", "Реконструкция сети потребовала аналитических ресурсов.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateMonitoring(state, event, draft) {
    var validation = validateAllocation(state, event, draft);
    if (!validation.ok) return { errorKey: validation.errorKey, validation: validation };
    var allocations = draft.allocations || {};
    var items = event.tracks;
    var cap = validation.cap || event.cap;
    var total = validation.total;
    var ideal = {};
    items.forEach(function (item) { ideal[item.id] = (item.targetPct / 100) * cap; });
    var distance = 0;
    items.forEach(function (item) { distance += Math.abs((Number(allocations[item.id]) || 0) - ideal[item.id]); });
    var alignment = clamp(1 - distance / (2 * cap), 0, 1);
    var coverage = clamp(total / cap, 0, 1);
    var resourceRatio = alignment * (0.5 + 0.5 * coverage);
    var velocity = Number(allocations.velocity) || 0;
    var reposts = Number(allocations.reposts) || 0;
    var overlap = Number(allocations.overlap) || 0;
    var drift = Number(allocations.drift) || 0;
    var strategyRatio = velocity >= cap * 0.25 ? 1 : 0.5;
    var result = {
      ratio: (alignment + resourceRatio + strategyRatio) / 3,
      categoryRatios: { evidence: alignment, strategy: strategyRatio, communication: 0, resources: resourceRatio, recovery: 0 },
      summaryKey: "summary.e5",
      summaryVars: { total: total, velocity: velocity },
      feedbackKey: "feedback.e5",
      feedbackVars: { coverage: Math.round(coverage * 100) },
      detail: { allocations: allocations, total: total, cap: cap, ideal: ideal, alignment: alignment, coverage: coverage }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("virality", -(velocity / 1000) * 0.5, "Velocity monitoring improved early detection of new amplification.", "Мониторинг скорости улучшил раннее обнаружение нового усиления."),
      impact("accuracy", ((reposts + drift) / 1000) * 0.4, "Repost-chain and context analysis improved the accuracy of the spread model.", "Анализ цепочек репостов и контекста повысил точность модели распространения."),
      impact("trust", (overlap / 1000) * 0.4, "Audience-overlap analysis helped avoid contradictory messages.", "Анализ пересечения аудиторий помог избежать противоречивых сообщений."),
      impact("capacity", -2, "Monitoring operations consumed team capacity.", "Операции мониторинга потребовали ресурсов команды.")
    ];
    if (total < cap * 0.5) impacts.push(impact("accuracy", -2, "Low monitoring coverage left important signals unobserved.", "Низкий охват мониторинга оставил важные сигналы без наблюдения."));
    if (velocity < cap * 0.15) impacts.push(impact("virality", 2, "The fastest-changing signal was under-monitored.", "Самый быстро меняющийся сигнал недостаточно отслеживался."));
    var byArea = buildAreaBreakdown(items, allocations);
    return { result: result, impacts: impacts, budget: { total: total, byArea: byArea, label: bilingual("Monitoring allocation", "Распределение мониторинга") } };
  }

  function evaluateEvolution(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var orderCorrect = event.correctOrder.filter(function (id, index) { return order[index] === id; }).length;
    var orderRatio = event.correctOrder.length ? orderCorrect / event.correctOrder.length : 0;
    var selected = unique(draft.signals || []);
    var correctSignals = event.signals.filter(function (signal) { return signal.correct; }).map(function (signal) { return signal.id; });
    var tp = selected.filter(function (id) { return correctSignals.indexOf(id) >= 0; }).length;
    var fp = selected.length - tp;
    var fn = correctSignals.length - tp;
    var signalF1 = (2 * tp) / (2 * tp + fp + fn) || 0;
    var combined = 0.6 * orderRatio + 0.4 * signalF1;
    var result = {
      ratio: combined,
      categoryRatios: { evidence: orderRatio, strategy: combined, communication: signalF1, resources: 0, recovery: 0 },
      summaryKey: "summary.e6",
      summaryVars: { order: Math.round(orderRatio * 100), signals: Math.round(signalF1 * 100) },
      feedbackKey: "feedback.e6",
      feedbackVars: { order: Math.round(orderRatio * 100), signals: Math.round(signalF1 * 100) },
      detail: { order: order, correctOrder: event.correctOrder, selected: selected, correctSignals: correctSignals, orderCorrect: orderCorrect, signalF1: signalF1 }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", combined * 7, "Recognising the distortion mechanisms improved the accuracy of the public explanation.", "Распознавание механизмов искажения повысило точность публичного объяснения."),
      impact("trust", combined >= 0.8 ? 2 : 0, "A clear explanation of how meaning changed supports public understanding.", "Ясное объяснение изменения смысла поддерживает понимание публики."),
      impact("virality", combined >= 0.7 ? -2 : 0, "Naming the amplification mechanisms helped disrupt the chain.", "Называние механизмов усиления помогло разорвать цепочку."),
      impact("capacity", -1, "Reconstructing the message chain consumed analytical time.", "Восстановление цепочки сообщения потребовало аналитического времени.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateCaseboard(event, draft) {
    var statuses = draft.statuses || {};
    var links = draft.links || {};
    var statusCorrect = 0;
    var linkScores = [];
    var detailClaims = event.claims.map(function (claim) {
      var chosen = statuses[claim.id] || null;
      var ok = chosen === claim.status;
      if (ok) statusCorrect += 1;
      var chosenLinks = unique(links[claim.id] || []);
      var needed = claim.evidence;
      var tp = chosenLinks.filter(function (id) { return needed.indexOf(id) >= 0; }).length;
      var fp = chosenLinks.length - tp;
      var fn = needed.length - tp;
      var f1 = (2 * tp) / (2 * tp + fp + fn) || 0;
      linkScores.push(f1);
      return { id: claim.id, chosen: chosen, correct: claim.status, ok: ok, links: chosenLinks, needed: needed, linkF1: f1 };
    });
    var statusRatio = event.claims.length ? statusCorrect / event.claims.length : 0;
    var linkF1 = linkScores.length ? linkScores.reduce(function (a, b) { return a + b; }, 0) / linkScores.length : 0;
    var combined = 0.4 * statusRatio + 0.6 * linkF1;
    var result = {
      ratio: combined,
      categoryRatios: { evidence: combined, strategy: combined, communication: 0, resources: 0, recovery: 0 },
      summaryKey: "summary.e8",
      summaryVars: { status: Math.round(statusRatio * 100), total: event.claims.length, links: Math.round(linkF1 * 100) },
      feedbackKey: "feedback.e8",
      feedbackVars: { status: Math.round(statusRatio * 100), links: Math.round(linkF1 * 100) },
      detail: { claims: detailClaims, statusCorrect: statusCorrect, statusRatio: statusRatio, linkF1: linkF1 }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", combined * 9, "A defensible case board improved the accuracy of the investigation.", "Защитимая доска дела повысила точность расследования."),
      impact("trust", statusRatio >= 0.8 ? 2 : 0, "Clear distinctions between fact, inference and uncertainty supported credibility.", "Четкое различие факта, вывода и неопределенности поддержало доверие."),
      impact("virality", linkF1 >= 0.7 ? -2 : 0, "Correct evidence links weakened the unsupported narrative.", "Верные связи с доказательствами ослабили неподтвержденный нарратив."),
      impact("capacity", -1, "Building the case consumed investigative capacity.", "Построение дела потребовало следственных ресурсов.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateReport(event, draft) {
    var placements = draft.placements || {};
    var correct = 0;
    var wrong = 0;
    var tileResults = event.tiles.map(function (tile) {
      var section = placements[tile.id] || null;
      var ok = !tile.trap && section === tile.section;
      if (ok) correct += 1;
      else if (section) wrong += 1;
      return { id: tile.id, section: section, correctSection: tile.section, trap: Boolean(tile.trap), ok: ok };
    });
    var required = event.sections.length * event.slotsPerSection;
    var ratio = clamp((correct - wrong * 0.5) / required, 0, 1);
    var knowIds = ["k1", "k2", "u1", "u2"];
    var commIds = ["m1", "m2", "v1", "v2"];
    var actionIds = ["a1", "a2"];
    var evidenceCorrect = tileResults.filter(function (r) { return knowIds.indexOf(r.id) >= 0 && r.ok; }).length;
    var commCorrect = tileResults.filter(function (r) { return commIds.indexOf(r.id) >= 0 && r.ok; }).length;
    var actionCorrect = tileResults.filter(function (r) { return actionIds.indexOf(r.id) >= 0 && r.ok; }).length;
    var result = {
      ratio: ratio,
      categoryRatios: { evidence: evidenceCorrect / 4, strategy: actionCorrect / 2, communication: commCorrect / 4, resources: 0, recovery: 0 },
      summaryKey: "summary.e9",
      summaryVars: { correct: correct, required: required },
      feedbackKey: "feedback.e9",
      feedbackVars: { correct: correct, required: required },
      detail: { tiles: tileResults, correct: correct, wrong: wrong, required: required, note: draft.note || "" }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", ratio * 8, "A well-built report clarified what is known and unknown.", "Хорошо построенный отчет прояснил, что известно и что нет."),
      impact("trust", ratio >= 0.7 ? 3 : 0, "Transparent reporting supported public confidence.", "Прозрачный отчет поддержал доверие публики."),
      impact("virality", ratio >= 0.6 ? -2 : 0, "A clear correction reduced the space for misleading interpretation.", "Ясное исправление сократило пространство для вводящей в заблуждение интерпретации."),
      impact("capacity", -2, "The investigation report required analytical work.", "Отчет о расследовании потребовал аналитической работы.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateStatement(event, draft) {
    var choices = draft.choices || {};
    var correct = 0;
    var selectedRisk = 0;
    event.sections.forEach(function (section) {
      var chosen = choices[section.id] || null;
      var option = section.options.find(function (item) { return item.id === chosen; });
      if (option && option.quality === "correct") correct += 1;
      if (option && option.quality === "risk") selectedRisk += 1;
    });
    var text = typeof draft.text === "string" ? draft.text.trim() : "";
    var riskPhrases = (event.riskPhrases.en || []).concat(event.riskPhrases.ru || []);
    var foundRisks = riskPhrases.filter(function (phrase) {
      return text.toLowerCase().indexOf(phrase.toLowerCase()) >= 0;
    });
    var riskCount = foundRisks.length + selectedRisk;
    var safetyScore = clamp(1 - riskCount * 0.25, 0, 1);
    if (text.length < event.minChars) safetyScore = Math.min(safetyScore, 0.4);
    var blockRatio = event.sections.length ? correct / event.sections.length : 0;
    var combined = 0.7 * blockRatio + 0.3 * safetyScore;
    var result = {
      ratio: combined,
      categoryRatios: { evidence: safetyScore, strategy: 0, communication: combined, resources: 0, recovery: 0 },
      summaryKey: "summary.e10",
      summaryVars: { correct: correct, safety: Math.round(safetyScore * 100) },
      feedbackKey: "feedback.e10",
      feedbackVars: { correct: correct, safety: Math.round(safetyScore * 100) },
      detail: { correct: correct, riskCount: riskCount, risks: foundRisks, text: text, blockRatio: blockRatio, safetyScore: safetyScore }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("trust", combined * 7, "A responsible statement improved confidence in official communication.", "Ответственное заявление повысило доверие к официальной коммуникации."),
      impact("accuracy", safetyScore >= 0.8 ? 3 : 1, "Clear sourcing and explicit uncertainty improved informational accuracy.", "Ясные источники и явная неопределенность повысили информационную точность."),
      impact("virality", combined >= 0.7 ? -2 : 0, "A clear public statement reduced the space for speculation.", "Ясное публичное заявление сократило пространство для домыслов."),
      impact("capacity", -2, "Preparing and checking the statement consumed communication capacity.", "Подготовка и проверка заявления потребовали коммуникационных ресурсов.")
    ];
    if (riskCount > 0) {
      impacts.push(impact("trust", -Math.min(4, riskCount * 2), "Risky or unsupported wording reduced public trust.", "Рискованные или неподтвержденные формулировки снизили доверие публики."));
    }
    return { result: result, impacts: impacts };
  }

  function evaluateChannels(state, event, draft) {
    var validation = validateAllocation(state, event, draft);
    if (!validation.ok) return { errorKey: validation.errorKey, validation: validation };
    var allocations = draft.allocations || {};
    var cap = validation.cap || event.cap;
    var total = validation.total;
    var items = event.items;
    var ideal = {};
    items.forEach(function (item) { ideal[item.id] = (item.targetPct / 100) * cap; });
    var distance = 0;
    items.forEach(function (item) { distance += Math.abs((Number(allocations[item.id]) || 0) - ideal[item.id]); });
    var alignment = clamp(1 - distance / (2 * cap), 0, 1);
    var coverage = clamp(total / cap, 0, 1);
    var resourceRatio = alignment * (0.5 + 0.5 * coverage);
    var funded = items.filter(function (item) { return (Number(allocations[item.id]) || 0) > 0; }).length;
    var maxShare = total > 0 ? Math.max.apply(null, items.map(function (item) { return Number(allocations[item.id]) || 0; })) / total : 1;
    var strategyRatio = funded >= 4 && maxShare <= 0.4 ? 1 : (funded >= 3 ? 0.6 : 0.3);
    var faq = Number(allocations.faq) || 0;
    var outreach = Number(allocations.outreach) || 0;
    var press = Number(allocations.press) || 0;
    var social = Number(allocations.social) || 0;
    var website = Number(allocations.website) || 0;
    var commRatio = clamp((faq + outreach) / (cap * 0.4), 0, 1);
    var result = {
      ratio: (resourceRatio + strategyRatio + commRatio) / 3,
      categoryRatios: { evidence: 0, strategy: strategyRatio, communication: commRatio, resources: resourceRatio, recovery: 0 },
      summaryKey: "summary.e11",
      summaryVars: { total: total, channels: funded, channelsCount: funded },
      feedbackKey: "feedback.e11",
      feedbackVars: { channels: funded },
      detail: { allocations: allocations, total: total, cap: cap, ideal: ideal, alignment: alignment, funded: funded, maxShare: maxShare }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("trust", ((press + outreach) / 1000) * 0.4, "Press and community outreach strengthened public trust.", "Пресс-брифинг и работа с сообществом укрепили доверие."),
      impact("virality", -(social / 1000) * 0.5, "Social updates reduced the reach of the false narrative.", "Обновления в соцсетях сократили охват ложного нарратива."),
      impact("accuracy", ((faq + website) / 1000) * 0.4, "The FAQ and reference page improved access to verified information.", "FAQ и справочная страница улучшили доступ к проверенной информации."),
      impact("capacity", -2, "Coordinating five channels consumed operational capacity.", "Координация пяти каналов потребовала оперативных ресурсов.")
    ];
    if (social < cap * 0.12) impacts.push(impact("virality", 2, "The fast-moving social channel was under-funded.", "Быстрый социальный канал получил недостаточно средств."));
    if (outreach < cap * 0.08) impacts.push(impact("trust", -2, "The affected community received too little direct outreach.", "Пострадавшее сообщество получило слишком мало прямого контакта."));
    if (total < cap * 0.6) impacts.push(impact("trust", -2, "A partial channel strategy left visible gaps.", "Частичная стратегия каналов оставила заметные пробелы."));
    var byArea = buildAreaBreakdown(items, allocations);
    return { result: result, impacts: impacts, budget: { total: total, byArea: byArea, label: bilingual("Communication channel allocation", "Распределение коммуникационных каналов") } };
  }

  function evaluatePlanner(event, draft) {
    var order = Array.isArray(draft.order) ? draft.order : [];
    var roles = draft.roles || {};
    var orderCorrect = event.actions.filter(function (action, index) { return order[index] === action.id; }).length;
    var orderRatio = event.actions.length ? orderCorrect / event.actions.length : 0;
    var roleCorrect = 0;
    event.actions.forEach(function (action) {
      var role = roles[action.id] || null;
      if (action.roles.indexOf(role) >= 0) roleCorrect += 1;
    });
    var rolesRatio = event.actions.length ? roleCorrect / event.actions.length : 0;
    var complete = event.actions.every(function (action) { return Boolean(roles[action.id]); });
    var combined = 0.5 * orderRatio + 0.4 * rolesRatio + (complete ? 0.1 : 0);
    var result = {
      ratio: combined,
      categoryRatios: { evidence: 0, strategy: combined, communication: rolesRatio, resources: 0, recovery: combined },
      summaryKey: "summary.e12",
      summaryVars: { order: Math.round(orderRatio * 100), roles: Math.round(rolesRatio * 100) },
      feedbackKey: "feedback.e12",
      feedbackVars: { order: Math.round(orderRatio * 100), roles: Math.round(rolesRatio * 100) },
      detail: { order: order, roles: roles, orderCorrect: orderCorrect, roleCorrect: roleCorrect, complete: complete }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("trust", combined * 9, "A coherent recovery plan improved confidence in the team.", "Согласованный план восстановления повысил доверие к команде."),
      impact("accuracy", combined >= 0.8 ? 3 : 1, "Evidence publication and clarification improved the accuracy of public understanding.", "Публикация доказательств и разъяснение повысили точность понимания."),
      impact("virality", combined >= 0.7 ? -3 : 0, "A clear sequence of responses reduced the space for speculation.", "Ясная последовательность ответов сократила пространство для домыслов."),
      impact("capacity", -3, "Coordinating five recovery actions consumed response capacity.", "Координация пяти действий по восстановлению потребовала ресурсов.")
    ];
    return { result: result, impacts: impacts };
  }

  function evaluateMultiCrisis(state, event, draft) {
    var validation = validateAllocation(state, event, draft);
    if (!validation.ok) return { errorKey: validation.errorKey, validation: validation };
    var allocations = draft.allocations || {};
    var cap = validation.cap || event.cap;
    var total = validation.total;
    var items = event.crises;
    var ideal = {};
    items.forEach(function (item) { ideal[item.id] = (item.targetPct / 100) * cap; });
    var distance = 0;
    items.forEach(function (item) { distance += Math.abs((Number(allocations[item.id]) || 0) - ideal[item.id]); });
    var alignment = clamp(1 - distance / (2 * cap), 0, 1);
    var order = Array.isArray(draft.order) ? draft.order : [];
    var orderRatio = 0.2;
    if (order[0] === "b" && order[1] === "a" && order[2] === "c") orderRatio = 1;
    else if (order[0] === "a" && order[1] === "b" && order[2] === "c") orderRatio = 0.85;
    else if (order[2] === "c") orderRatio = 0.5;
    var combined = 0.5 * orderRatio + 0.5 * alignment;
    var a = Number(allocations.a) || 0;
    var b = Number(allocations.b) || 0;
    var c = Number(allocations.c) || 0;
    var result = {
      ratio: combined,
      categoryRatios: { evidence: combined, strategy: 0, communication: orderRatio, resources: alignment, recovery: combined },
      summaryKey: "summary.e13",
      summaryVars: { order: Math.round(orderRatio * 100), total: total },
      feedbackKey: "feedback.e13",
      feedbackVars: { order: Math.round(orderRatio * 100), allocation: Math.round(alignment * 100) },
      detail: { order: order, allocations: allocations, total: total, cap: cap, ideal: ideal, orderRatio: orderRatio, alignment: alignment }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("virality", -(b / 1000) * 0.5, "Prioritising the misinterpreted official message reduced its amplification.", "Приоритет неверно понятого официального сообщения снизил его усиление."),
      impact("accuracy", ((a + c) / 1000) * 0.4, "Scientific and visual corrections improved informational accuracy.", "Научное и визуальное исправление повысили информационную точность."),
      impact("trust", ((a + b) / 1000) * 0.3, "A visible triage process supported public confidence.", "Заметный процесс триажа поддержал доверие публики."),
      impact("capacity", -2, "Managing three parallel crises consumed capacity.", "Управление тремя параллельными кризисами потребовало ресурсов.")
    ];
    if (order[2] !== "c") impacts.push(impact("accuracy", -2, "The old image was not left for the later correction window.", "Старое изображение не было отложено на более позднее окно исправления."));
    if (b < cap * 0.2) impacts.push(impact("virality", 2, "The fastest-growing official-message problem was under-funded.", "Самая быстрорастущая проблема официального сообщения получила мало средств."));
    if (total < cap * 0.5) impacts.push(impact("trust", -2, "The parallel response was visibly under-resourced.", "Параллельный ответ был заметно недофинансирован."));
    var byArea = buildAreaBreakdown(items, allocations);
    return { result: result, impacts: impacts, budget: { total: total, byArea: byArea, label: bilingual("Multi-crisis triage allocation", "Распределение при триаже нескольких кризисов") } };
  }

  function evaluateUpdate(state, event, draft) {
    var revisions = unique(draft.revisions || []);
    var mustRevise = event.revisionItems.filter(function (item) { return item.mustRevise; }).map(function (item) { return item.id; });
    var tp = revisions.filter(function (id) { return mustRevise.indexOf(id) >= 0; }).length;
    var fp = revisions.length - tp;
    var fn = mustRevise.length - tp;
    var revisionF1 = (2 * tp) / (2 * tp + fp + fn) || 0;
    var correction = event.corrections.find(function (item) { return item.id === draft.correction; }) || null;
    var correctionRatio = correction ? (correction.id === "transparent" ? 1 : correction.id === "quiet" ? 0.4 : 0.2) : 0;
    var priority = event.priorities.find(function (item) { return item.id === draft.priority; }) || null;
    var priorityRatio = priority ? (priority.id === "citywide" ? 0.3 : 1) : 0;
    var combined = 0.4 * revisionF1 + 0.4 * correctionRatio + 0.2 * priorityRatio;
    var remaining = getBudgetRemaining(state);
    var cost = correction ? correction.cost : 0;
    var budgetBlocked = cost > remaining;
    var actualCost = Math.min(cost, remaining);
    if (budgetBlocked) correctionRatio = Math.min(correctionRatio, 0.3);
    combined = 0.4 * revisionF1 + 0.4 * correctionRatio + 0.2 * priorityRatio;
    var result = {
      ratio: combined,
      categoryRatios: {
        evidence: 0,
        strategy: combined,
        communication: (revisionF1 + correctionRatio) / 2,
        resources: actualCost > 0 ? 1 : 0.6,
        recovery: combined
      },
      summaryKey: "summary.e14",
      summaryVars: {
        revisions: Math.round(revisionF1 * 100),
        correction: correction ? correction.id : "—"
      },
      feedbackKey: "feedback.e14",
      feedbackVars: { revisions: Math.round(revisionF1 * 100) },
      detail: {
        revisions: revisions,
        mustRevise: mustRevise,
        revisionF1: revisionF1,
        correction: correction ? correction.id : null,
        correctionRatio: correctionRatio,
        priority: priority ? priority.id : null,
        priorityRatio: priorityRatio,
        cost: actualCost,
        budgetBlocked: budgetBlocked
      }
    };
    result = scoreResult(event, result);
    var impacts = [];
    if (correction && correction.id === "transparent") {
      impacts.push(impact("trust", 6, "A timestamped correction demonstrated transparency and preserved credibility.", "Исправление с отметкой времени продемонстрировало прозрачность и сохранило доверие."));
      impacts.push(impact("accuracy", 7, "The public record now reflects the new evidence.", "Публичная запись теперь отражает новые доказательства."));
      impacts.push(impact("capacity", -4, "Preparing and publishing a correction consumed capacity.", "Подготовка и публикация исправления потребовали ресурсов."));
    } else if (correction && correction.id === "quiet") {
      impacts.push(impact("trust", -5, "A quiet edit hid the change and damaged trust.", "Тихое редактирование скрыло изменение и повредило доверию."));
      impacts.push(impact("accuracy", -2, "The public record became less transparent.", "Публичная запись стала менее прозрачной."));
      impacts.push(impact("capacity", -1, "The quiet edit required limited operational work.", "Тихое редактирование потребовало небольших оперативных усилий."));
    } else if (correction) {
      impacts.push(impact("trust", -8, "Deleting the original statement created a second credibility problem.", "Удаление исходного заявления создало вторую проблему доверия."));
      impacts.push(impact("accuracy", -5, "The record of what was originally said disappeared.", "Запись о том, что было сказано изначально, исчезла."));
      impacts.push(impact("capacity", -3, "Republishing and managing the reaction consumed capacity.", "Повторная публикация и управление реакцией потребовали ресурсов."));
    }
    impacts.push(impact("accuracy", revisionF1 * 4, "Correctly identifying the revised statements improved the accuracy of the record.", "Верное определение исправляемых утверждений повысило точность отчета."));
    impacts.push(impact("trust", revisionF1 >= 0.8 ? 2 : 0, "Accurate revision avoided repeating claims that no longer held.", "Точное исправление позволило не повторять утратившие силу утверждения."));
    if (priority && priority.id === "private_line") {
      impacts.push(impact("accuracy", 2, "The new priority focused on the localized private-line risk.", "Новый приоритет сосредоточился на локальном риске частной линии."));
      impacts.push(impact("trust", 1, "Residents received practical guidance for the new risk.", "Жители получили практические рекомендации по новому риску."));
    } else if (priority && priority.id === "memo_context") {
      impacts.push(impact("trust", 1, "Correcting the memo narrative reduced the credibility of the cover-up claim.", "Исправление нарратива о записке снизило убедительность утверждения о сокрытии."));
      impacts.push(impact("accuracy", 1, "The memo's real context was restored.", "Реальный контекст записки был восстановлен."));
    } else if (priority && priority.id === "citywide") {
      impacts.push(impact("virality", 2, "Refocusing on the citywide claim amplified an unsupported narrative.", "Возврат к общегородскому утверждению усилил неподтвержденный нарратив."));
      impacts.push(impact("trust", -1, "The public saw the team return to a claim the evidence did not support.", "Публика увидела, что команда вернулась к утверждению, не подтвержденному доказательствами."));
    }
    if (budgetBlocked) impacts.push(impact("trust", -2, "The transparent correction could not be fully funded.", "Прозрачное исправление не удалось полностью профинансировать."));
    var budget = actualCost > 0 ? {
      total: actualCost,
      byArea: correction && correction.id === "transparent"
        ? { verification: Math.round(actualCost / 2), communication: Math.round(actualCost / 2) }
        : { communication: actualCost },
      label: bilingual("Correction approach", "Подход к исправлению")
    } : null;
    return { result: result, impacts: impacts, budget: budget };
  }

  function evaluateFinal(state, event, draft) {
    var validation = validateAllocation(state, event, draft);
    if (!validation.ok) return { errorKey: validation.errorKey, validation: validation };
    var plan = draft.plan || {};
    var sectionRatios = {};
    var sectionDetails = [];
    event.sections.forEach(function (section) {
      var selected = unique(plan[section.id] || []);
      var strongOptions = section.options.filter(function (option) { return option.strong; });
      var strongSelected = selected.filter(function (id) {
        return strongOptions.some(function (option) { return option.id === id; });
      }).length;
      var bestPossible = Math.min(2, strongOptions.length);
      var ratio = bestPossible ? clamp(strongSelected / bestPossible, 0, 1) : 0;
      sectionRatios[section.id] = ratio;
      sectionDetails.push({ id: section.id, selected: selected, strongSelected: strongSelected, ratio: ratio });
    });
    var sectionIds = event.sections.map(function (section) { return section.id; });
    var planRatio = sectionIds.reduce(function (acc, id) { return acc + sectionRatios[id]; }, 0) / sectionIds.length;
    var communicationIds = ["communication", "updates"];
    var recoveryIds = ["risks", "trust"];
    var commRatio = communicationIds.reduce(function (acc, id) { return acc + (sectionRatios[id] || 0); }, 0) / communicationIds.length;
    var recoveryRatio = recoveryIds.reduce(function (acc, id) { return acc + (sectionRatios[id] || 0); }, 0) / recoveryIds.length;
    var allocations = draft.allocations || {};
    var cap = validation.cap || event.cap;
    var total = validation.total;
    var areas = event.budgetAreas;
    var ideal = {};
    areas.forEach(function (area) { ideal[area.id] = (area.targetPct / 100) * cap; });
    var distance = 0;
    areas.forEach(function (area) { distance += Math.abs((Number(allocations[area.id]) || 0) - ideal[area.id]); });
    var alignment = clamp(1 - distance / (2 * cap), 0, 1);
    var coverage = clamp(total / cap, 0, 1);
    var resourceRatio = alignment * (0.5 + 0.5 * coverage);
    var combined = 0.5 * planRatio + 0.2 * commRatio + 0.2 * recoveryRatio + 0.1 * resourceRatio;
    var traps = 0;
    event.sections.forEach(function (section) {
      var selected = plan[section.id] || [];
      selected.forEach(function (id) {
        var option = section.options.find(function (item) { return item.id === id; });
        if (option && !option.strong) traps += 1;
      });
    });
    var result = {
      ratio: combined,
      categoryRatios: { evidence: 0, strategy: planRatio, communication: commRatio, resources: resourceRatio, recovery: combined },
      summaryKey: "summary.e15",
      summaryVars: { plan: Math.round(planRatio * 100), total: total },
      feedbackKey: "feedback.e15",
      feedbackVars: {
        plan: Math.round(planRatio * 100),
        communication: Math.round(commRatio * 100),
        recovery: Math.round(recoveryRatio * 100)
      },
      detail: {
        plan: plan,
        allocations: allocations,
        sections: sectionDetails,
        planRatio: planRatio,
        commRatio: commRatio,
        recoveryRatio: recoveryRatio,
        resourceRatio: resourceRatio,
        total: total,
        cap: cap,
        traps: traps
      }
    };
    result = scoreResult(event, result);
    var impacts = [
      impact("accuracy", planRatio * 8, "A complete verification and evidence plan improved informational accuracy.", "Полный план проверки и доказательств повысил информационную точность."),
      impact("trust", ((commRatio + recoveryRatio) / 2) * 7, "Clear communication and recovery commitments strengthened public trust.", "Ясная коммуникация и обязательства по восстановлению укрепили доверие."),
      impact("virality", -((planRatio + commRatio) / 2) * 7, "A coordinated final response reduced the space for the false narrative.", "Скоординированный финальный ответ сократил пространство для ложного нарратива."),
      impact("capacity", -4, "The final command consumed the remaining operational capacity.", "Финальное командование потребовало оставшихся оперативных ресурсов.")
    ];
    if (total < cap * 0.5) {
      impacts.push(impact("trust", -2, "The final response was visibly under-resourced.", "Финальный ответ был заметно недофинансирован."));
      impacts.push(impact("virality", 2, "Under-funding left part of the final plan unexecuted.", "Недофинансирование оставило часть финального плана невыполненной."));
    }
    if (traps > 0) {
      impacts.push(impact("trust", -Math.min(4, traps * 2), "Some selected actions conflicted with responsible communication.", "Некоторые выбранные действия противоречили ответственной коммуникации."));
      impacts.push(impact("accuracy", -Math.min(2, traps), "Some selected actions did not meet the evidence standard.", "Некоторые выбранные действия не соответствовали стандарту доказательств."));
    }
    var byArea = buildAreaBreakdown(areas, allocations);
    return { result: result, impacts: impacts, budget: { total: total, byArea: byArea, label: bilingual("Final response allocation", "Распределение финального ответа") } };
  }

  function evaluate(state, event, draft) {
    switch (event.type) {
      case "classify":
        return evaluateClassify(event, draft);
      case "timeline":
        return evaluateTimeline(event, draft);
      case "allocation":
        return evaluateAllocation(state, event, draft);
      case "network":
        return evaluateNetwork(event, draft);
      case "monitoring":
        return evaluateMonitoring(state, event, draft);
      case "evolution":
        return evaluateEvolution(event, draft);
      case "caseboard":
        return evaluateCaseboard(event, draft);
      case "reportbuilder":
        return evaluateReport(event, draft);
      case "statement":
        return evaluateStatement(event, draft);
      case "channels":
        return evaluateChannels(state, event, draft);
      case "planner":
        return evaluatePlanner(event, draft);
      case "multicrisis":
        return evaluateMultiCrisis(state, event, draft);
      case "update":
        return evaluateUpdate(state, event, draft);
      case "finalbuilder":
        return evaluateFinal(state, event, draft);
      default:
        return { errorKey: "error.generic" };
    }
  }

  function buildStateNotifications(state, event, applied) {
    var notes = [];
    var remaining = getBudgetRemaining(state);
    var status = getCrisisStatus(state.metrics);

    var completeNote = notification(
      "system",
      "notification.eventComplete",
      "notification.eventCompleteBody",
      { event: event.title },
      "event:" + event.id,
      event.id
    );
    if (pushNotification(state, completeNote)) notes.push(completeNote);

    if (state.metrics.trust <= 40) {
      var trustNote = notification("trust", "notification.trustLow", "notification.trustLowBody", { value: state.metrics.trust }, "trust:40", event.id);
      if (pushNotification(state, trustNote)) notes.push(trustNote);
    }
    if (remaining <= 20000) {
      var resourceNote = notification("resource", "notification.resourceLow", "notification.resourceLowBody", { value: window.VCLang.money(remaining) }, "resource:20000", event.id);
      if (pushNotification(state, resourceNote)) notes.push(resourceNote);
    }
    if (state.metrics.virality >= 80) {
      var viralNote = notification("breaking", "notification.viralityHigh", "notification.viralityHighBody", { value: state.metrics.virality }, "virality:80", event.id);
      if (pushNotification(state, viralNote)) notes.push(viralNote);
    }
    if (state.metrics.accuracy >= 70) {
      var accNote = notification("evidence", "notification.accuracyHigh", "notification.accuracyHighBody", { value: state.metrics.accuracy }, "accuracy:70", event.id);
      if (pushNotification(state, accNote)) notes.push(accNote);
    }
    if (status.id === "critical") {
      var criticalNote = notification("breaking", "notification.critical", "notification.criticalBody", {}, "critical:status", event.id);
      if (pushNotification(state, criticalNote)) notes.push(criticalNote);
    }
    if (status.id === "underControl") {
      var controlNote = notification("control", "notification.underControl", "notification.underControlBody", {}, "control:status", event.id);
      if (pushNotification(state, controlNote)) notes.push(controlNote);
    }
    return notes;
  }

  function submitEvent(state, eventId, draftOverride) {
    var event = window.VCData.getEvent(eventId);
    if (!event) return { status: "error", errorKey: "error.generic" };
    var record = ensureEventState(state, eventId);
    if (record.status === "complete") return { status: "error", errorKey: "event.locked" };

    var draft = draftOverride ? deepClone(draftOverride) : deepClone(record.draft);
    var evaluation = evaluate(state, event, draft);
    if (evaluation.errorKey) {
      return { status: "error", errorKey: evaluation.errorKey, validation: evaluation.validation };
    }

    var result = evaluation.result;
    var impacts = evaluation.impacts.slice();
    addDelayImpact(state, record, impacts);
    var effect = applyImpacts(state, impacts);
    var budgetEntry = null;
    if (evaluation.budget && evaluation.budget.total > 0) {
      budgetEntry = spendBudget(state, evaluation.budget.total, evaluation.budget.byArea, evaluation.budget.label, eventId);
      if (!budgetEntry) {
        return { status: "error", errorKey: "event.budgetExcess" };
      }
    }

    record.status = "complete";
    record.completedAt = new Date().toISOString();
    record.draft = draft;
    result.metricsBefore = effect.before;
    result.metricsAfter = effect.after;
    result.appliedImpacts = effect.applied;
    result.budget = budgetEntry;
    result.completedAt = record.completedAt;
    record.result = result;

    state.decisions.push({
      eventId: eventId,
      at: record.completedAt,
      ratio: result.ratio,
      totalPoints: result.totalPoints,
      points: result.points,
      summaryKey: result.summaryKey,
      summaryVars: result.summaryVars
    });
    state.impactLog.push({
      eventId: eventId,
      at: record.completedAt,
      impacts: effect.applied,
      budget: budgetEntry
    });

    if (levelCompleted(state, state.currentLevel)) {
      state.levelSnapshots[state.currentLevel] = {
        at: new Date().toISOString(),
        metrics: deepClone(state.metrics),
        budget: {
          spent: state.budget.spent,
          remaining: getBudgetRemaining(state)
        }
      };
    }

    var notes = buildStateNotifications(state, event, effect.applied);
    return {
      status: "ok",
      result: result,
      effect: effect,
      notifications: notes,
      budget: budgetEntry
    };
  }

  function advanceAfterEvent(state) {
    var level = window.VCData.getLevel(state.currentLevel);
    if (!level) return state;
    if (state.currentEventIndex < 2) {
      state.currentEventIndex += 1;
    }
    return state;
  }

  function advanceAfterLevel(state) {
    var current = state.currentLevel;
    state.levelCompleteSeen[current] = true;
    if (current < 5) {
      state.currentLevel = current + 1;
      state.currentEventIndex = 0;
      state.levelIntroSeen[state.currentLevel] = false;
      return { status: "nextLevel", level: state.currentLevel };
    }
    state.phase = "complete";
    state.completedAt = new Date().toISOString();
    return { status: "complete" };
  }

  function applyContingency(state, allocations) {
    if (state.phase === "complete" || allLevelsCompleted(state)) return { status: "error", errorKey: "resources.contingencyLocked" };
    if (state.budget.contingencyUsed) return { status: "error", errorKey: "resources.contingencyUsed" };
    var remaining = getBudgetRemaining(state);
    var cap = Math.min(window.VCData.game.contingencyCap, remaining);
    var total = 0;
    var byArea = {};
    var validAreas = ["verification", "analysis", "communication", "monitoring", "outreach"];
    Object.keys(allocations || {}).forEach(function (area) {
      if (validAreas.indexOf(area) < 0) return;
      var value = Math.max(0, round(allocations[area]));
      if (value > 0) {
        total += value;
        byArea[area] = (byArea[area] || 0) + value;
      }
    });
    if (total <= 0) return { status: "error", errorKey: "resources.contingencyZero" };
    if (total > cap) return { status: "error", errorKey: "resources.contingencyExcess" };
    var entry = spendBudget(state, total, byArea, bilingual("Contingency allocation", "Резервное распределение"), null);
    if (!entry) return { status: "error", errorKey: "resources.contingencyExcess" };
    state.budget.contingencyUsed = true;
    state.budget.contingencyAllocations = byArea;
    var impacts = [
      impact("accuracy", ((byArea.verification || 0) + (byArea.analysis || 0)) / 1000 * 0.5, "Standing verification and analytical capacity improved accuracy.", "Постоянные возможности проверки и анализа повысили точность."),
      impact("trust", ((byArea.communication || 0) + (byArea.outreach || 0)) / 1000 * 0.4, "Communication and outreach capacity supported public trust.", "Коммуникационные возможности и работа с сообществом поддержали доверие."),
      impact("virality", -((byArea.monitoring || 0) / 1000) * 0.5, "Monitoring capacity improved early detection of amplification.", "Возможности мониторинга улучшили раннее обнаружение усиления."),
      impact("capacity", 2, "The standing reserve increased the team's response capacity.", "Постоянный резерв повысил способность команды реагировать.")
    ];
    var effect = applyImpacts(state, impacts);
    return { status: "ok", effect: effect, budget: entry };
  }

  function getCrisisStatus(metrics) {
    var virality = metrics.virality;
    var trust = metrics.trust;
    var accuracy = metrics.accuracy;
    if (virality >= 80 || trust <= 25) {
      return { id: "critical", labelKey: "status.critical", descKey: "status.criticalDesc", tone: "critical" };
    }
    if (virality >= 65 || trust <= 40) {
      return { id: "high", labelKey: "status.high", descKey: "status.highDesc", tone: "high" };
    }
    if (virality >= 45) {
      return { id: "developing", labelKey: "status.developing", descKey: "status.developingDesc", tone: "developing" };
    }
    if (virality <= 25 && trust >= 65 && accuracy >= 65) {
      return { id: "underControl", labelKey: "status.underControl", descKey: "status.underControlDesc", tone: "control" };
    }
    return { id: "stable", labelKey: "status.stable", descKey: "status.stableDesc", tone: "stable" };
  }

  function getCpi(state) {
    var scores = {};
    CATS.forEach(function (cat) { scores[cat] = 0; });
    Object.keys(state.events).forEach(function (id) {
      var record = state.events[id];
      if (!record || record.status !== "complete" || !record.result) return;
      CATS.forEach(function (cat) {
        scores[cat] += Number(record.result.points && record.result.points[cat]) || 0;
      });
    });
    var total = 0;
    CATS.forEach(function (cat) {
      scores[cat] = Math.min(window.VCData.game.categoryMax[cat], Math.round(scores[cat]));
      total += scores[cat];
    });
    return {
      total: Math.min(window.VCData.game.maxCpi, total),
      max: window.VCData.game.maxCpi,
      percent: Math.round((Math.min(window.VCData.game.maxCpi, total) / window.VCData.game.maxCpi) * 100),
      categories: scores
    };
  }

  function getLevelResults(state) {
    return window.VCData.levels.map(function (level) {
      var completed = 0;
      var points = 0;
      var maxPoints = 0;
      var ratioTotal = 0;
      level.events.forEach(function (event) {
        var record = state.events[event.id];
        maxPoints += CATS.reduce(function (acc, cat) { return acc + (Number(event.max && event.max[cat]) || 0); }, 0);
        if (record && record.status === "complete" && record.result) {
          completed += 1;
          points += record.result.totalPoints || 0;
          ratioTotal += record.result.ratio || 0;
        }
      });
      return {
        id: level.id,
        title: level.title,
        completed: completed,
        total: level.events.length,
        points: points,
        maxPoints: maxPoints,
        ratio: completed ? ratioTotal / completed : 0,
        metrics: state.levelSnapshots[level.id] ? state.levelSnapshots[level.id].metrics : deepClone(state.metrics)
      };
    });
  }

  function getFinalStatus(state) {
    var cpi = getCpi(state);
    var allDone = allLevelsCompleted(state);
    var metrics = state.metrics;
    if (allDone && cpi.total >= 850 && metrics.virality <= 30 && metrics.trust >= 70 && metrics.accuracy >= 70) {
      return { id: "mastered", labelKey: "status.mastered", descKey: "status.masteredDesc", tone: "mastered" };
    }
    if (allDone && cpi.total >= 650 && metrics.virality <= 50 && metrics.trust >= 50) {
      return { id: "contained", labelKey: "status.contained", descKey: "status.containedDesc", tone: "contained" };
    }
    if (!allDone && cpi.total < 250) {
      return { id: "unresolved", labelKey: "status.unresolved", descKey: "status.unresolvedDesc", tone: "unresolved" };
    }
    if (cpi.total >= 400 || metrics.virality <= 65) {
      return { id: "partial", labelKey: "status.partial", descKey: "status.partialDesc", tone: "partial" };
    }
    return { id: "unresolved", labelKey: "status.unresolved", descKey: "status.unresolvedDesc", tone: "unresolved" };
  }

  function describeDecision(state, eventId) {
    var record = state.events[eventId];
    var event = window.VCData.getEvent(eventId);
    if (!record || !record.result || !event) return "";
    var vars = Object.assign({}, record.result.summaryVars || {});
    if (eventId === "e14" && vars.correction) {
      vars.correction = window.VCLang.t("correction." + vars.correction);
    }
    return window.VCLang.t(record.result.summaryKey, vars);
  }

  function getSuccesses(state) {
    if (completedEventCount(state) === 0) {
      return [bilingual("No decisions have been submitted yet.", "Решения пока не отправлены.")];
    }
    var cpi = getCpi(state);
    var successes = [];
    var labels = {
      evidence: bilingual("Strong evidence discipline: verified facts were separated from assumptions.", "Сильная доказательная дисциплина: проверенные факты отделены от предположений."),
      strategy: bilingual("Strategic consistency: decisions formed a coherent response across all stages.", "Стратегическая последовательность: решения образовали связный ответ на всех этапах."),
      communication: bilingual("Responsible public communication: uncertainty was stated openly.", "Ответственная публичная коммуникация: неопределенность признавалась открыто."),
      resources: bilingual("Efficient resource management: funds targeted the highest-risk problems.", "Эффективное управление ресурсами: средства направлялись на самые рискованные проблемы."),
      recovery: bilingual("Trust recovery: the plan addressed affected communities and transparency.", "Восстановление доверия: план учитывал пострадавшие сообщества и прозрачность.")
    };
    CATS.forEach(function (cat) {
      var max = window.VCData.game.categoryMax[cat];
      if (max && cpi.categories[cat] / max >= 0.8) successes.push(labels[cat]);
    });
    Object.keys(state.events).forEach(function (id) {
      var record = state.events[id];
      if (record && record.status === "complete" && record.result && record.result.ratio >= 0.85) {
        var event = window.VCData.getEvent(id);
        if (event) {
          successes.push(bilingual(
            "Strong decision in " + window.VCData.getEventMeta(id).event.title.en + ".",
            "Сильное решение в эпизоде «" + window.VCData.getEventMeta(id).event.title.ru + "»."
          ));
        }
      }
    });
    if (getBudgetRemaining(state) >= 10000) {
      successes.push(bilingual("A financial reserve was preserved for late-stage uncertainty.", "Финансовый резерв был сохранен для неопределенности поздних этапов."));
    }
    if (!successes.length) {
      successes.push(bilingual("The simulation was completed and a full decision record is available for review.", "Симуляция завершена, доступна полная запись решений для разбора."));
    }
    return successes.slice(0, 6);
  }

  function getImprovements(state) {
    var cpi = getCpi(state);
    var improvements = [];
    var labels = {
      evidence: bilingual("Strengthen evidence discipline: separate verified facts, inference and absence of evidence.", "Усильте доказательную дисциплину: отделяйте проверенные факты, выводы и отсутствие доказательств."),
      strategy: bilingual("Review strategic consistency: several decisions pulled the response in different directions.", "Проверьте стратегическую последовательность: некоторые решения тянули ответ в разные стороны."),
      communication: bilingual("Improve public communication: state what is known, unknown and under verification.", "Улучшите публичную коммуникацию: указывайте, что известно, неизвестно и проверяется."),
      resources: bilingual("Reconsider resource management: budget allocation and impact were not aligned.", "Пересмотрите управление ресурсами: распределение бюджета и эффект не совпали."),
      recovery: bilingual("Develop trust recovery: include affected communities, corrections and follow-up.", "Развивайте восстановление доверия: включайте пострадавшие сообщества, исправления и последующую коммуникацию.")
    };
    CATS.forEach(function (cat) {
      var max = window.VCData.game.categoryMax[cat];
      if (max && cpi.categories[cat] / max < 0.6) improvements.push(labels[cat]);
    });
    Object.keys(state.events).forEach(function (id) {
      var record = state.events[id];
      if (record && record.status === "complete" && record.result && record.result.ratio < 0.6) {
        var meta = window.VCData.getEventMeta(id);
        if (meta) {
          improvements.push(bilingual(
            "Review " + meta.event.title.en + ": the decision left a significant gap.",
            "Разберите «" + meta.event.title.ru + "»: решение оставило значительный пробел."
          ));
        }
      }
    });
    if (state.metrics.trust < 50) improvements.push(bilingual("Public trust remained low. Prioritise transparency and direct community contact.", "Доверие публики осталось низким. Приоритет — прозрачность и прямой контакт с сообществом."));
    if (state.metrics.accuracy < 50) improvements.push(bilingual("Information accuracy remained low. Verification must precede publication.", "Информационная точность осталась низкой. Проверка должна предшествовать публикации."));
    if (state.metrics.virality > 60) improvements.push(bilingual("Virality remained high. Target the fastest amplification points earlier.", "Виральность осталась высокой. Раньше воздействуйте на самые быстрые точки усиления."));
    if (!improvements.length) improvements.push(bilingual("No major structural gaps were detected. Continue monitoring and preserve the correction log.", "Крупных структурных пробелов не обнаружено. Продолжайте мониторинг и сохраняйте журнал исправлений."));
    return improvements.slice(0, 6);
  }

  function getFinalReportData(state) {
    var cpi = getCpi(state);
    var status = getFinalStatus(state);
    var started = state.startedAt ? new Date(state.startedAt).getTime() : null;
    var ended = state.completedAt ? new Date(state.completedAt).getTime() : Date.now();
    var durationMs = started ? Math.max(0, ended - started - (state.pausedMs || 0)) : 0;
    var eventResults = [];
    window.VCData.levels.forEach(function (level) {
      level.events.forEach(function (event) {
        var record = state.events[event.id];
        if (record && record.status === "complete" && record.result) {
          eventResults.push({
            id: event.id,
            level: level.id,
            title: event.title,
            ratio: record.result.ratio,
            points: record.result.totalPoints,
            summary: describeDecision(state, event.id),
            completedAt: record.completedAt
          });
        }
      });
    });
    var successful = eventResults.filter(function (item) { return item.ratio >= 0.7; }).length;
    var review = eventResults.filter(function (item) { return item.ratio < 0.5; }).length;
    var completed = completedEventCount(state);
    return {
      generatedAt: new Date().toISOString(),
      team: {
        name: state.profile.name,
        participantsCount: state.profile.participants.length,
        participants: state.profile.participants.slice(),
        registeredAt: state.profile.registeredAt
      },
      startedAt: state.startedAt,
      completedAt: state.completedAt,
      durationMs: durationMs,
      completedEvents: completed,
      totalEvents: 15,
      allComplete: allLevelsCompleted(state),
      cpi: cpi,
      metrics: {
        initial: deepClone(state.initialMetrics),
        final: deepClone(state.metrics)
      },
      budget: {
        total: state.budget.total,
        spent: state.budget.spent,
        remaining: getBudgetRemaining(state),
        byArea: deepClone(state.budget.byArea),
        ledger: deepClone(state.budget.ledger),
        efficiency: state.budget.total ? Math.round((getBudgetRemaining(state) / state.budget.total) * 100) : 0
      },
      levels: getLevelResults(state),
      events: eventResults,
      successes: getSuccesses(state),
      improvements: getImprovements(state),
      status: status,
      successful: successful,
      review: review,
      statement: state.events.e10 && state.events.e10.result && state.events.e10.result.detail ? state.events.e10.result.detail.text : "",
      decisions: state.decisions.slice()
    };
  }

  function getNotificationText(note) {
    var vars = Object.assign({}, note.vars || {});
    if (note.eventId) {
      var event = window.VCData.getEvent(note.eventId);
      if (event) vars.event = window.VCLang.pick(event.title);
    }
    return {
      title: window.VCLang.t(note.titleKey, vars),
      body: window.VCLang.t(note.bodyKey, vars)
    };
  }

  function getEventScoreLabel(event, result) {
    if (!result) return "";
    return window.VCLang.t("event.pointsEarned", { points: result.totalPoints || 0, max: result.maxPoints || 0 });
  }

  window.VCEngine = {
    CATS: CATS,
    clamp: clamp,
    shuffleForEvent: shuffleForEvent,
    ensureEventState: ensureEventState,
    getCurrentEvent: getCurrentEvent,
    getEventRecord: getEventRecord,
    levelCompleted: levelCompleted,
    allLevelsCompleted: allLevelsCompleted,
    completedEventCount: completedEventCount,
    eventCountForLevel: eventCountForLevel,
    getBudgetRemaining: getBudgetRemaining,
    getEventCap: getEventCap,
    validateAllocation: validateAllocation,
    submitEvent: submitEvent,
    advanceAfterEvent: advanceAfterEvent,
    advanceAfterLevel: advanceAfterLevel,
    applyContingency: applyContingency,
    getCrisisStatus: getCrisisStatus,
    getCpi: getCpi,
    getLevelResults: getLevelResults,
    getFinalStatus: getFinalStatus,
    describeDecision: describeDecision,
    getFinalReportData: getFinalReportData,
    getNotificationText: getNotificationText,
    getEventScoreLabel: getEventScoreLabel,
    deepClone: deepClone
  };
})();
