/* FAKE NEWS: DIGITAL ARCADE — GAME 02
   THE RESEARCH LAB — resilient localStorage layer.
   Uses its own key: THE TRUTH HUNTERS data is never read, changed or deleted. */
(function () {
  "use strict";

  const KEY = "fnda_research_lab_v1";
  const GAME_ID = "research-lab";
  const MAX_LEVEL = 5;
  const VALID_SELF = ["weak", "good", "excellent"];

  function isStorageAvailable() {
    try {
      const probe = "__fnda_research_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  const storageAvailable = isStorageAvailable();

  function readRaw() {
    try {
      return localStorage.getItem(KEY);
    } catch (error) {
      return null;
    }
  }

  function writeRaw(value) {
    try {
      localStorage.setItem(KEY, value);
      return true;
    } catch (error) {
      document.dispatchEvent(new CustomEvent("research:storageerror", {
        detail: { message: error && error.message ? error.message : "Storage write failed" }
      }));
      return false;
    }
  }

  function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function isValidDate(value) {
    return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
  }

  function validateProfile(profile) {
    if (!profile || typeof profile !== "object") return "Missing team profile.";
    if (!isNonEmptyString(profile.name)) return "Missing team name.";
    if (!Array.isArray(profile.participants)) return "Missing participant list.";
    if (profile.participants.length < 1 || profile.participants.length > 10) return "Invalid participant count.";
    if (!profile.participants.every(isNonEmptyString)) return "Invalid participant name.";
    if (!Number.isInteger(profile.participantsCount)) return "Invalid participant count.";
    if (profile.participantsCount !== profile.participants.length) return "Participant count mismatch.";
    if (!isValidDate(profile.registeredAt)) return "Invalid registration date.";
    return null;
  }

  function validateAnswer(answer) {
    if (!answer || typeof answer !== "object") return "Invalid answer record.";
    if (!Number.isInteger(answer.optionIndex) || answer.optionIndex < 0 || answer.optionIndex > 3) return "Invalid option index.";
    if (typeof answer.text !== "string" || answer.text.trim().length < 100) return "Invalid reasoning.";
    if (!VALID_SELF.includes(answer.selfAssessment)) return "Invalid self-assessment.";
    if (typeof answer.correct !== "boolean") return "Invalid correctness flag.";
    if (typeof answer.correctnessXp !== "number" || !Number.isFinite(answer.correctnessXp) || answer.correctnessXp < 0) return "Invalid correctness score.";
    if (typeof answer.reasoningXp !== "number" || !Number.isFinite(answer.reasoningXp) || answer.reasoningXp < 0) return "Invalid reasoning score.";
    if (typeof answer.awarded !== "number" || !Number.isFinite(answer.awarded) || answer.awarded < 0) return "Invalid total score.";
    if (answer.awarded > 120) return "Score exceeds mission maximum.";
    if (!isValidDate(answer.submittedAt)) return "Invalid submission date.";
    return null;
  }

  function normalizeDraft(draft) {
    if (!draft || typeof draft !== "object") return null;
    const optionIndex = Number.isInteger(draft.optionIndex) && draft.optionIndex >= 0 && draft.optionIndex <= 3
      ? draft.optionIndex
      : null;
    return {
      optionIndex: optionIndex,
      text: typeof draft.text === "string" ? draft.text.slice(0, 1600) : "",
      selfAssessment: VALID_SELF.includes(draft.selfAssessment) ? draft.selfAssessment : null
    };
  }

  function normalizeState(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: "Stored data is not an object." };
    }
    if (data.gameId !== GAME_ID) return { error: "Stored game identifier does not match." };
    if (data.version !== 1) return { error: "Unsupported data version." };

    const profileError = validateProfile(data.profile);
    if (profileError) return { error: profileError };

    const currentLevel = Number(data.currentLevel);
    if (!Number.isInteger(currentLevel) || currentLevel < 1 || currentLevel > MAX_LEVEL) {
      return { error: "Invalid current level." };
    }

    const xp = Number(data.xp);
    if (!Number.isFinite(xp) || xp < 0 || xp > 1000) return { error: "Invalid XP value." };

    if (!data.answers || typeof data.answers !== "object" || Array.isArray(data.answers)) {
      return { error: "Invalid answers store." };
    }

    const answers = {};
    Object.keys(data.answers).forEach(function (missionId) {
      const answer = data.answers[missionId];
      if (!/^m(1[0-5]|[1-9])$/.test(missionId)) return;
      const answerError = validateAnswer(answer);
      if (answerError) return;
      answers[missionId] = {
        optionIndex: answer.optionIndex,
        text: answer.text,
        selfAssessment: answer.selfAssessment,
        correct: answer.correct,
        correctnessXp: Math.round(answer.correctnessXp),
        reasoningXp: Math.round(answer.reasoningXp),
        awarded: Math.round(answer.awarded),
        submittedAt: answer.submittedAt
      };
    });

    if (!Array.isArray(data.completedLevels)) return { error: "Invalid completed levels." };
    const completedLevels = Array.from(new Set(data.completedLevels.filter(function (level) {
      return Number.isInteger(level) && level >= 1 && level <= MAX_LEVEL;
    }))).sort(function (a, b) { return a - b; });

    if (!data.drafts || typeof data.drafts !== "object" || Array.isArray(data.drafts)) {
      return { error: "Invalid drafts store." };
    }

    const drafts = {};
    Object.keys(data.drafts).forEach(function (missionId) {
      if (!/^m(1[0-5]|[1-9])$/.test(missionId)) return;
      const draft = normalizeDraft(data.drafts[missionId]);
      if (draft) drafts[missionId] = draft;
    });

    const totalXp = Object.keys(answers).reduce(function (sum, id) {
      return sum + answers[id].awarded;
    }, 0);
    if (totalXp > 1000) return { error: "XP exceeds maximum." };

    const normalized = {
      version: 1,
      gameId: GAME_ID,
      profile: {
        name: data.profile.name.trim(),
        participants: data.profile.participants.map(function (name) { return name.trim(); }),
        participantsCount: data.profile.participants.length,
        registeredAt: data.profile.registeredAt
      },
      profileConfirmed: Boolean(data.profileConfirmed),
      rulesAccepted: Boolean(data.rulesAccepted),
      rulesAcceptedAt: isValidDate(data.rulesAcceptedAt) ? data.rulesAcceptedAt : null,
      startedAt: isValidDate(data.startedAt) ? data.startedAt : null,
      currentLevel: currentLevel,
      completedLevels: completedLevels,
      answers: answers,
      drafts: drafts,
      xp: Math.min(1000, Math.round(xp)),
      gameComplete: Boolean(data.gameComplete),
      completedAt: isValidDate(data.completedAt) ? data.completedAt : null,
      lastSavedAt: isValidDate(data.lastSavedAt) ? data.lastSavedAt : null
    };

    if (normalized.gameComplete && !normalized.completedAt) {
      return { error: "Completed game is missing a completion date." };
    }

    return { state: normalized };
  }

  function createState(profile) {
    const now = new Date().toISOString();
    return {
      version: 1,
      gameId: GAME_ID,
      profile: {
        name: profile.name.trim(),
        participants: profile.participants.map(function (name) { return name.trim(); }),
        participantsCount: profile.participants.length,
        registeredAt: now
      },
      profileConfirmed: false,
      rulesAccepted: false,
      rulesAcceptedAt: null,
      startedAt: null,
      currentLevel: 1,
      completedLevels: [],
      answers: {},
      drafts: {},
      xp: 0,
      gameComplete: false,
      completedAt: null,
      lastSavedAt: now
    };
  }

  function load() {
    if (!storageAvailable) {
      return { status: "unavailable", error: "localStorage is unavailable." };
    }
    const raw = readRaw();
    if (raw === null) return { status: "empty" };
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return { status: "error", error: "Stored JSON is invalid." };
    }
    const result = normalizeState(parsed);
    if (result.error) return { status: "error", error: result.error };
    return { status: "ok", state: result.state };
  }

  function save(state) {
    if (!storageAvailable) return false;
    const payload = Object.assign({}, state, {
      version: 1,
      gameId: GAME_ID,
      xp: Math.min(1000, Math.round(state.xp || 0)),
      lastSavedAt: new Date().toISOString()
    });
    return writeRaw(JSON.stringify(payload));
  }

  function clear() {
    if (!storageAvailable) return false;
    try {
      localStorage.removeItem(KEY);
      return true;
    } catch (error) {
      return false;
    }
  }

  function summary() {
    const result = load();
    if (result.status !== "ok") return result;
    const state = result.state;
    return {
      status: "ok",
      name: state.profile.name,
      participantsCount: state.profile.participantsCount,
      xp: state.xp,
      rulesAccepted: state.rulesAccepted,
      startedAt: state.startedAt,
      completed: state.gameComplete,
      currentLevel: state.currentLevel
    };
  }

  window.ResearchStorage = {
    key: KEY,
    gameId: GAME_ID,
    available: storageAvailable,
    load: load,
    save: save,
    clear: clear,
    createState: createState,
    summary: summary
  };
})();
