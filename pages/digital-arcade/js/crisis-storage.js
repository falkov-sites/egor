/* FAKE NEWS: DIGITAL ARCADE — VIRAL CRISIS
   Isolated localStorage layer. It never reads or writes the storage keys
   used by THE TRUTH HUNTERS or THE RESEARCH LAB. */
(function () {
  "use strict";

  var KEYS = {
    state: "fnda_viral_crisis_v1",
    lang: "fnda_viral_crisis_lang_v1"
  };

  function storageAvailable() {
    try {
      var probe = "__fnda_vc_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  var available = storageAvailable();

  function readRaw() {
    try {
      return localStorage.getItem(KEYS.state);
    } catch (error) {
      return null;
    }
  }

  function writeRaw(value) {
    try {
      localStorage.setItem(KEYS.state, value);
      return true;
    } catch (error) {
      document.dispatchEvent(new CustomEvent("vc:storageerror", {
        detail: { message: error && error.message ? error.message : "Storage write failed" }
      }));
      return false;
    }
  }

  function isObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function clampNumber(value, min, max, fallback) {
    var number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, number));
  }

  function validDate(value) {
    return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
  }

  function emptyDraftFor(type) {
    switch (type) {
      case "classify":
        return { assignments: {}, selected: null };
      case "timeline":
        return { order: [], selected: null };
      case "allocation":
        return { allocations: {}, selected: null };
      case "network":
        return { edges: [], selectedNode: null };
      case "monitoring":
        return { allocations: {}, selected: null };
      case "evolution":
        return { order: [], signals: [], selected: null };
      case "caseboard":
        return { statuses: {}, links: {}, selectedEvidence: null };
      case "reportbuilder":
        return { placements: {}, selectedTile: null, note: "" };
      case "statement":
        return { choices: {}, text: "", safetyRun: false };
      case "channels":
        return { allocations: {}, selected: null };
      case "planner":
        return { order: [], roles: {}, selected: null };
      case "multicrisis":
        return { order: [], allocations: {}, selected: null };
      case "update":
        return { revisions: [], correction: null, priority: null };
      case "finalbuilder":
        return { plan: {}, allocations: {}, initialized: false };
      default:
        return {};
    }
  }

  function createInitialState() {
    var now = new Date().toISOString();
    return {
      version: 1,
      gameId: "viral-crisis",
      phase: "registration",
      profile: {
        name: "",
        participants: [],
        participantsCount: 3,
        registeredAt: null
      },
      profileConfirmed: false,
      rulesAccepted: false,
      rulesAcceptedAt: null,
      startedAt: null,
      completedAt: null,
      paused: false,
      pausedAt: null,
      pausedMs: 0,
      currentLevel: 1,
      currentEventIndex: 0,
      levelIntroSeen: {},
      levelCompleteSeen: {},
      metrics: {
        virality: 55,
        trust: 55,
        accuracy: 35,
        capacity: 100
      },
      initialMetrics: {
        virality: 55,
        trust: 55,
        accuracy: 35,
        capacity: 100
      },
      budget: {
        total: 100000,
        spent: 0,
        byArea: {
          verification: 0,
          analysis: 0,
          communication: 0,
          monitoring: 0,
          outreach: 0
        },
        ledger: [],
        contingencyUsed: false,
        contingencyAllocations: null
      },
      events: {},
      decisions: [],
      impactLog: [],
      notifications: [],
      lastDeltas: {},
      levelSnapshots: {},
      finalReport: null,
      ui: {
        screen: "center"
      },
      lastSavedAt: now
    };
  }

  function normalizeEventState(id, value) {
    var event = window.VCData ? window.VCData.getEvent(id) : null;
    var base = {
      id: id,
      status: "active",
      draft: event ? emptyDraftFor(event.type) : {},
      result: null,
      startedAt: null,
      completedAt: null
    };
    if (!isObject(value)) return base;
    base.status = value.status === "complete" ? "complete" : "active";
    base.draft = isObject(value.draft) ? value.draft : base.draft;
    base.result = isObject(value.result) ? value.result : null;
    base.startedAt = validDate(value.startedAt) ? value.startedAt : null;
    base.completedAt = validDate(value.completedAt) ? value.completedAt : null;
    if (base.status === "complete" && !base.result) base.status = "active";
    return base;
  }

  function normalizeState(raw) {
    if (!isObject(raw)) return { error: "Stored data is not an object." };
    if (raw.gameId !== "viral-crisis") return { error: "Stored data belongs to another game." };
    if (raw.version !== 1) return { error: "Unsupported data version." };

    var base = createInitialState();
    var profile = isObject(raw.profile) ? raw.profile : {};
    var participants = Array.isArray(profile.participants)
      ? profile.participants.filter(function (name) { return typeof name === "string" && name.trim().length > 0; }).slice(0, 10)
      : [];
    var phase = ["registration", "profile", "rules", "playing", "complete"].indexOf(raw.phase) >= 0 ? raw.phase : "registration";

    var state = {
      version: 1,
      gameId: "viral-crisis",
      phase: phase,
      profile: {
        name: typeof profile.name === "string" ? profile.name.slice(0, 80) : "",
        participants: participants,
        participantsCount: clampNumber(profile.participantsCount, 1, 10, Math.max(1, participants.length || 3)),
        registeredAt: validDate(profile.registeredAt) ? profile.registeredAt : null
      },
      profileConfirmed: Boolean(raw.profileConfirmed),
      rulesAccepted: Boolean(raw.rulesAccepted),
      rulesAcceptedAt: validDate(raw.rulesAcceptedAt) ? raw.rulesAcceptedAt : null,
      startedAt: validDate(raw.startedAt) ? raw.startedAt : null,
      completedAt: validDate(raw.completedAt) ? raw.completedAt : null,
      paused: Boolean(raw.paused),
      pausedAt: validDate(raw.pausedAt) ? raw.pausedAt : null,
      pausedMs: clampNumber(raw.pausedMs, 0, 1000 * 60 * 60 * 24, 0),
      currentLevel: clampNumber(raw.currentLevel, 1, 5, 1),
      currentEventIndex: clampNumber(raw.currentEventIndex, 0, 2, 0),
      levelIntroSeen: isObject(raw.levelIntroSeen) ? raw.levelIntroSeen : {},
      levelCompleteSeen: isObject(raw.levelCompleteSeen) ? raw.levelCompleteSeen : {},
      metrics: {
        virality: clampNumber(raw.metrics && raw.metrics.virality, 0, 100, 55),
        trust: clampNumber(raw.metrics && raw.metrics.trust, 0, 100, 55),
        accuracy: clampNumber(raw.metrics && raw.metrics.accuracy, 0, 100, 35),
        capacity: clampNumber(raw.metrics && raw.metrics.capacity, 0, 100, 100)
      },
      initialMetrics: Object.assign({}, base.initialMetrics),
      budget: {
        total: 100000,
        spent: clampNumber(raw.budget && raw.budget.spent, 0, 100000, 0),
        byArea: {
          verification: clampNumber(raw.budget && raw.budget.byArea && raw.budget.byArea.verification, 0, 100000, 0),
          analysis: clampNumber(raw.budget && raw.budget.byArea && raw.budget.byArea.analysis, 0, 100000, 0),
          communication: clampNumber(raw.budget && raw.budget.byArea && raw.budget.byArea.communication, 0, 100000, 0),
          monitoring: clampNumber(raw.budget && raw.budget.byArea && raw.budget.byArea.monitoring, 0, 100000, 0),
          outreach: clampNumber(raw.budget && raw.budget.byArea && raw.budget.byArea.outreach, 0, 100000, 0)
        },
        ledger: Array.isArray(raw.budget && raw.budget.ledger) ? raw.budget.ledger.filter(isObject) : [],
        contingencyUsed: Boolean(raw.budget && raw.budget.contingencyUsed),
        contingencyAllocations: isObject(raw.budget && raw.budget.contingencyAllocations) ? raw.budget.contingencyAllocations : null
      },
      events: {},
      decisions: Array.isArray(raw.decisions) ? raw.decisions.filter(isObject) : [],
      impactLog: Array.isArray(raw.impactLog) ? raw.impactLog.filter(isObject) : [],
      notifications: Array.isArray(raw.notifications) ? raw.notifications.filter(isObject).slice(-80) : [],
      lastDeltas: isObject(raw.lastDeltas) ? raw.lastDeltas : {},
      levelSnapshots: isObject(raw.levelSnapshots) ? raw.levelSnapshots : {},
      finalReport: isObject(raw.finalReport) ? raw.finalReport : null,
      ui: {
        screen: raw.ui && ["center", "event", "report"].indexOf(raw.ui.screen) >= 0 ? raw.ui.screen : "center"
      },
      lastSavedAt: validDate(raw.lastSavedAt) ? raw.lastSavedAt : new Date().toISOString()
    };

    if (isObject(raw.events)) {
      Object.keys(raw.events).forEach(function (id) {
        if (window.VCData && window.VCData.getEvent(id)) {
          state.events[id] = normalizeEventState(id, raw.events[id]);
        }
      });
    }

    if (state.phase === "playing" && !state.startedAt) state.phase = "rules";
    if (state.phase === "playing" && !state.rulesAccepted) state.phase = "rules";
    if (state.phase === "complete" && !state.completedAt) state.completedAt = new Date().toISOString();

    return { state: state };
  }

  function load() {
    if (!available) return { status: "unavailable" };
    var raw = readRaw();
    if (raw === null) return { status: "empty" };
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return { status: "error", error: "Stored JSON is invalid." };
    }
    var result = normalizeState(parsed);
    if (result.error) return { status: "error", error: result.error };
    return { status: "ok", state: result.state };
  }

  function save(state) {
    if (!available) return false;
    var payload = Object.assign({}, state, {
      version: 1,
      gameId: "viral-crisis",
      lastSavedAt: new Date().toISOString()
    });
    return writeRaw(JSON.stringify(payload));
  }

  function clear() {
    if (!available) return false;
    try {
      localStorage.removeItem(KEYS.state);
      return true;
    } catch (error) {
      return false;
    }
  }

  function exportState() {
    var loaded = load();
    return loaded.status === "ok" ? loaded.state : null;
  }

  window.VCStorage = {
    keys: KEYS,
    available: available,
    createInitialState: createInitialState,
    normalizeState: normalizeState,
    load: load,
    save: save,
    clear: clear,
    emptyDraftFor: emptyDraftFor,
    exportState: exportState
  };
})();
