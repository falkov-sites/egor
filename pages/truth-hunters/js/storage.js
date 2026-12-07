/* FAKE NEWS: DIGITAL ARCADE — resilient localStorage layer.
   THE TRUTH HUNTERS uses one local profile. No data is ever transmitted. */
(function () {
  "use strict";

  const KEYS = {
    truth: "fnda_truth_hunters_v1",
    lang: "fnda_lang_v1"
  };

  const GAME_ID = "truth";
  const MAX_LEVEL = 5;
  const VALID_SELF = [null, "weak", "good", "excellent"];

  function isStorageAvailable() {
    try {
      const probe = "__fnda_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  const storageAvailable = isStorageAvailable();

  function keyFor(gameId) {
    return gameId === GAME_ID ? KEYS.truth : null;
  }

  function readRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeRaw(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      document.dispatchEvent(new CustomEvent("app:storageerror", {
        detail: { key: key, message: error && error.message ? error.message : "Storage write failed" }
      }));
      return false;
    }
  }

  function isValidDateString(value) {
    return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
  }

  function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function validateProfile(profile) {
    if (!profile || typeof profile !== "object") return "Missing profile.";
    if (!isNonEmptyString(profile.name)) return "Missing team name.";
    if (!Array.isArray(profile.participants)) return "Missing participant list.";
    if (profile.participants.length < 1 || profile.participants.length > 10) return "Invalid participant count.";
    if (!profile.participants.every(isNonEmptyString)) return "Invalid participant name.";
    if (!Number.isInteger(profile.participantsCount)) return "Invalid participant count.";
    if (profile.participantsCount !== profile.participants.length) return "Participant count mismatch.";
    if (!isValidDateString(profile.registeredAt)) return "Invalid registration date.";
    if (profile.compositionChanges !== undefined && !Array.isArray(profile.compositionChanges)) {
      return "Invalid composition history.";
    }
    return null;
  }

  function validateAnswer(answer) {
    if (!answer || typeof answer !== "object") return "Invalid answer.";
    if (!Number.isInteger(answer.optionIndex) || answer.optionIndex < 0 || answer.optionIndex > 3) return "Invalid option.";
    if (typeof answer.text !== "string" || answer.text.trim().length < 100) return "Invalid argumentation.";
    if (!VALID_SELF.includes(answer.selfAssessment)) return "Invalid self-assessment.";
    if (typeof answer.correct !== "boolean") return "Invalid correctness flag.";
    if (typeof answer.awarded !== "number" || !Number.isFinite(answer.awarded) || answer.awarded < 0) return "Invalid score.";
    if (!isValidDateString(answer.submittedAt)) return "Invalid submission date.";
    return null;
  }

  function normalizeState(gameId, data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: "Stored data is not an object." };
    }
    if (data.gameId !== gameId) return { error: "Stored game identifier does not match this page." };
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

    const answerIds = Object.keys(data.answers);
    for (let i = 0; i < answerIds.length; i += 1) {
      const answerError = validateAnswer(data.answers[answerIds[i]]);
      if (answerError) return { error: answerError };
    }

    if (!Array.isArray(data.completedLevels)) return { error: "Invalid completed levels." };
    if (!data.completedLevels.every(function (level) {
      return Number.isInteger(level) && level >= 1 && level <= MAX_LEVEL;
    })) {
      return { error: "Invalid completed level entry." };
    }

    const normalized = {
      version: 1,
      gameId: gameId,
      profile: {
        name: data.profile.name.trim(),
        participantsCount: data.profile.participants.length,
        participants: data.profile.participants.map(function (name) { return name.trim(); }),
        registeredAt: data.profile.registeredAt,
        compositionChanges: Array.isArray(data.profile.compositionChanges)
          ? data.profile.compositionChanges.filter(function (change) {
              return change && typeof change === "object" && isValidDateString(change.at);
            }).map(function (change) {
              return {
                at: change.at,
                beforeName: isNonEmptyString(change.beforeName) ? change.beforeName : "",
                afterName: isNonEmptyString(change.afterName) ? change.afterName : "",
                beforeParticipants: Array.isArray(change.beforeParticipants)
                  ? change.beforeParticipants.filter(isNonEmptyString)
                  : [],
                afterParticipants: Array.isArray(change.afterParticipants)
                  ? change.afterParticipants.filter(isNonEmptyString)
                  : []
              };
            })
          : []
      },
      profileConfirmed: Boolean(data.profileConfirmed),
      rulesAccepted: Boolean(data.rulesAccepted),
      rulesAcceptedAt: isValidDateString(data.rulesAcceptedAt) ? data.rulesAcceptedAt : null,
      startedAt: isValidDateString(data.startedAt) ? data.startedAt : null,
      currentLevel: currentLevel,
      completedLevels: Array.from(new Set(data.completedLevels)).sort(function (a, b) { return a - b; }),
      answers: data.answers,
      drafts: data.drafts && typeof data.drafts === "object" && !Array.isArray(data.drafts) ? data.drafts : {},
      xp: Math.round(xp),
      gameComplete: Boolean(data.gameComplete),
      completedAt: isValidDateString(data.completedAt) ? data.completedAt : null,
      lastSavedAt: isValidDateString(data.lastSavedAt) ? data.lastSavedAt : null
    };

    if (normalized.gameComplete && !normalized.completedAt) {
      return { error: "Completed game is missing a completion date." };
    }

    if (normalized.xp > 1000) return { error: "XP exceeds maximum." };

    return { state: normalized };
  }

  function createTeamState(gameId, profile) {
    const now = new Date().toISOString();
    return {
      version: 1,
      gameId: gameId,
      profile: {
        name: profile.name.trim(),
        participantsCount: profile.participants.length,
        participants: profile.participants.map(function (name) { return name.trim(); }),
        registeredAt: now,
        compositionChanges: []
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

  function loadTeam(gameId) {
    const key = keyFor(gameId);
    if (!key) return { status: "error", error: "Unknown game." };
    if (!storageAvailable) {
      return { status: "unavailable", error: "localStorage is unavailable." };
    }
    const raw = readRaw(key);
    if (raw === null) return { status: "empty" };
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return { status: "error", error: "Stored JSON is invalid." };
    }
    const result = normalizeState(gameId, parsed);
    if (result.error) return { status: "error", error: result.error };
    return { status: "ok", state: result.state };
  }

  function saveTeam(gameId, state) {
    const key = keyFor(gameId);
    if (!key || !storageAvailable) return false;
    const payload = Object.assign({}, state, {
      version: 1,
      gameId: gameId,
      lastSavedAt: new Date().toISOString()
    });
    return writeRaw(key, JSON.stringify(payload));
  }

  function clearTeam(gameId) {
    const key = keyFor(gameId);
    if (!key || !storageAvailable) return false;
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  function teamSummary(gameId) {
    const result = loadTeam(gameId);
    if (result.status !== "ok") return result;
    return {
      status: "ok",
      name: result.state.profile.name,
      participantsCount: result.state.profile.participantsCount,
      xp: result.state.xp,
      rulesAccepted: result.state.rulesAccepted,
      startedAt: result.state.startedAt,
      completed: result.state.gameComplete,
      currentLevel: result.state.currentLevel
    };
  }

  window.AppStorage = {
    keys: KEYS,
    gameId: GAME_ID,
    available: storageAvailable,
    loadTeam: loadTeam,
    saveTeam: saveTeam,
    clearTeam: clearTeam,
    createTeamState: createTeamState,
    teamSummary: teamSummary
  };
})();
