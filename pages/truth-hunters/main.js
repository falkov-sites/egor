/* FAKE NEWS: DIGITAL ARCADE — THE TRUTH HUNTERS landing page controller. */
(function () {
  "use strict";

  function setTeamStatus(summary) {
    const node = document.querySelector('[data-team-status="truth"]');
    const note = document.getElementById("resume-note");
    if (node) {
      node.classList.remove("is-ready", "is-progress", "is-complete", "is-error");
    }

    if (!summary || summary.status === "empty" || summary.status === "unavailable") {
      if (node) node.textContent = I18n.t("home.card.newProfile");
      if (note) note.hidden = true;
      return;
    }

    if (summary.status === "error") {
      if (node) {
        node.textContent = I18n.t("home.card.error");
        node.classList.add("is-error");
      }
      if (note) note.hidden = true;
      return;
    }

    if (summary.status !== "ok") {
      if (node) node.textContent = I18n.t("home.card.newProfile");
      if (note) note.hidden = true;
      return;
    }

    if (summary.completed) {
      if (node) {
        node.textContent = I18n.t("home.card.completed", { xp: summary.xp });
        node.classList.add("is-complete");
      }
    } else if (summary.startedAt) {
      if (node) {
        node.textContent = I18n.t("home.card.inProgress", { xp: summary.xp });
        node.classList.add("is-progress");
      }
    } else {
      if (node) {
        node.textContent = I18n.t("home.card.notStarted");
        node.classList.add("is-ready");
      }
    }

    if (note) {
      note.textContent = I18n.t("home.resume", { team: summary.name, xp: summary.xp });
      note.hidden = false;
    }
  }

  function refreshStatus() {
    if (!window.AppStorage) return;
    setTeamStatus(AppStorage.teamSummary("truth"));
  }

  function setupReveal() {
    const nodes = document.querySelectorAll(".game-card, .briefing__steps li, .briefing__intro, .hero__hud");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(function (node) { node.classList.add("is-revealed"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    nodes.forEach(function (node) {
      node.classList.add("reveal");
      observer.observe(node);
    });
  }

  function init() {
    refreshStatus();
    setupReveal();
    document.addEventListener("app:languagechange", refreshStatus);
  }

  if (document.readyState === "complete") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
