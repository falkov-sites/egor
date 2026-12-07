/* FAKE NEWS: DIGITAL ARCADE — VIRAL CRISIS
   Final report rendering and CSV / JSON / print exports. */
(function () {
  "use strict";

  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pick(value) {
    return esc(window.VCLang.pick(value));
  }

  function metricClass(key, delta) {
    if (!delta) return "is-flat";
    var good = key === "virality" ? delta < 0 : delta > 0;
    return good ? "is-good" : "is-bad";
  }

  function metricDelta(key, initial, final) {
    var delta = Math.round((Number(final) || 0) - (Number(initial) || 0));
    var sign = delta > 0 ? "+" : "";
    return '<span class="report-delta ' + metricClass(key, delta) + '">' + sign + delta + '</span>';
  }

  function categoryBar(id, score, max) {
    var pct = max ? Math.round((score / max) * 100) : 0;
    return (
      '<div class="report-cat">' +
        '<div class="report-cat__top">' +
          '<span>' + esc(window.VCLang.t("event." + id)) + '</span>' +
          '<strong>' + score + ' <span>/ ' + max + '</span></strong>' +
        '</div>' +
        '<div class="report-cat__bar"><span style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></div>' +
        '<div class="report-cat__pct">' + pct + '%</div>' +
      '</div>'
    );
  }

  function impactChips(impacts) {
    if (!impacts || !impacts.length) {
      return '<span class="report-muted">' + esc(window.VCLang.t("timeline.noImpact")) + '</span>';
    }
    return impacts.map(function (item) {
      var label = window.VCLang.t("dashboard." + (item.key === "virality" ? "virality" : item.key === "trust" ? "trust" : item.key === "accuracy" ? "accuracy" : "capacity"));
      var sign = item.delta > 0 ? "+" : "";
      return '<span class="impact-chip ' + metricClass(item.key, item.delta) + '">' + esc(label) + ' ' + sign + item.delta + '</span>';
    }).join(" ");
  }

  function buildReportHtml(state) {
    var data = window.VCEngine.getFinalReportData(state);
    var team = data.team;
    var status = data.status;
    var cpi = data.cpi;
    var initial = data.metrics.initial;
    var final = data.metrics.final;
    var categories = window.VCData.scoringCategories;
    var metrics = window.VCData.metrics;

    var roster = team.participants.map(function (name, index) {
      return '<li><span>' + esc(index + 1 < 10 ? "0" + (index + 1) : index + 1) + '</span>' + esc(name) + '</li>';
    }).join("");

    var categoriesHtml = categories.map(function (cat) {
      return categoryBar(cat.id, cpi.categories[cat.id] || 0, cat.max);
    }).join("");

    var metricsRows = metrics.map(function (metric) {
      var valueInitial = initial[metric.id];
      var valueFinal = final[metric.id];
      return (
        '<tr>' +
          '<td><span class="report-metric-name">' + esc(window.VCLang.t(metric.labelKey)) + '</span></td>' +
          '<td class="report-num">' + valueInitial + '</td>' +
          '<td class="report-num">' + valueFinal + '</td>' +
          '<td class="report-num">' + metricDelta(metric.id, valueInitial, valueFinal) + '</td>' +
        '</tr>'
      );
    }).join("");

    var levelsHtml = data.levels.map(function (level) {
      return (
        '<div class="report-level">' +
          '<div class="report-level__head">' +
            '<span class="report-level__code">L' + level.id + '</span>' +
            '<strong>' + pick(level.title) + '</strong>' +
            '<span class="report-level__points">' + level.points + ' / ' + level.maxPoints + '</span>' +
          '</div>' +
          '<div class="report-level__bar"><span style="width:' + Math.round((level.points / Math.max(1, level.maxPoints)) * 100) + '%"></span></div>' +
          '<div class="report-level__meta">' +
            '<span>' + level.completed + ' / ' + level.total + ' ' + esc(window.VCLang.t("report.events")) + '</span>' +
            '<span>' + esc(window.VCLang.t("common.points")) + ': ' + level.points + '</span>' +
            '<span>' + esc(window.VCLang.t("dashboard.virality")) + ': ' + level.metrics.virality + ' · ' + esc(window.VCLang.t("dashboard.trust")) + ': ' + level.metrics.trust + ' · ' + esc(window.VCLang.t("dashboard.accuracy")) + ': ' + level.metrics.accuracy + ' · ' + esc(window.VCLang.t("dashboard.capacity")) + ': ' + level.metrics.capacity + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    var decisionsHtml = data.events.length ? data.events.map(function (item) {
      var record = state.events[item.id];
      var impacts = record && record.result ? record.result.appliedImpacts : [];
      return (
        '<article class="report-decision">' +
          '<div class="report-decision__head">' +
            '<span class="report-decision__level">L' + item.level + '</span>' +
            '<strong>' + pick(item.title) + '</strong>' +
            '<span class="report-decision__score">' + item.points + ' ' + esc(window.VCLang.t("common.points")) + '</span>' +
          '</div>' +
          '<p>' + esc(item.summary) + '</p>' +
          '<div class="report-decision__impact">' + impactChips(impacts) + '</div>' +
        '</article>'
      );
    }).join("") : '<p class="report-muted">' + esc(window.VCLang.t("report.noDecisions")) + '</p>';

    var ledgerHtml = data.budget.ledger.length ? data.budget.ledger.map(function (entry) {
      var areas = Object.keys(entry.byArea || {}).map(function (area) {
        return esc(window.VCLang.t("resources." + area)) + ': ' + esc(window.VCLang.money(entry.byArea[area]));
      }).join(" · ");
      return (
        '<tr>' +
          '<td>' + esc(window.VCLang.formatDate(entry.at)) + '</td>' +
          '<td>' + esc(window.VCLang.pick(entry.label)) + '</td>' +
          '<td>' + areas + '</td>' +
          '<td class="report-num">' + esc(window.VCLang.money(entry.total)) + '</td>' +
        '</tr>'
      );
    }).join("") : '<tr><td colspan="4" class="report-muted">' + esc(window.VCLang.t("resources.noLedger")) + '</td></tr>';

    var successes = data.successes.map(function (item) { return '<li>' + pick(item) + '</li>'; }).join("");
    var improvements = data.improvements.map(function (item) { return '<li>' + pick(item) + '</li>'; }).join("");

    var strategyHtml = "";
    var finalRecord = state.events.e15;
    var finalEvent = window.VCData.getEvent("e15");
    if (finalRecord && finalRecord.status === "complete" && finalRecord.draft && finalRecord.draft.plan && finalEvent) {
      var sectionParts = finalEvent.sections.map(function (section) {
        var selected = finalRecord.draft.plan[section.id] || [];
        var options = selected.map(function (id) {
          var option = section.options.find(function (item) { return item.id === id; });
          return option ? pick(option.text) : esc(id);
        });
        return '<div class="report-strategy__row"><span>' + pick(section.label) + '</span><ul>' + (options.length ? options.map(function (text) { return '<li>' + text + '</li>'; }).join("") : '<li class="report-muted">—</li>') + '</ul></div>';
      });
      var budgetBlock = '<div class="report-strategy__budget"><span>' + esc(window.VCLang.t("report.strategyBudget")) + '</span><div>' + finalEvent.budgetAreas.map(function (area) {
        var amount = finalRecord.draft.allocations && finalRecord.draft.allocations[area.id] || 0;
        return '<span>' + esc(window.VCLang.pick(area.label)) + ': <strong>' + esc(window.VCLang.money(amount)) + '</strong></span>';
      }).join("") + '</div></div>';
      strategyHtml = '<div class="report-strategy">' + sectionParts.slice(0, 2).join("") + budgetBlock + sectionParts.slice(2).join("") + '</div>';
    } else {
      strategyHtml = '<p class="report-muted">' + esc(window.VCLang.t("report.strategyEmpty")) + '</p>';
    }

    return (
      '<article class="final-report" id="final-report">' +
        '<header class="final-report__hero">' +
          '<div class="final-report__brand">' +
            '<span class="sim-label">' + esc(window.VCLang.t("brand.simulationLong")) + '</span>' +
            '<span class="final-report__arcade">' + esc(window.VCLang.t("brand.arcade")) + '</span>' +
          '</div>' +
          '<p class="final-report__kicker">' + esc(window.VCLang.t("report.kicker")) + '</p>' +
          '<h1>' + esc(window.VCLang.t("report.title")) + '</h1>' +
          '<p class="final-report__slogan">' + esc(window.VCLang.t("brand.slogan")) + '</p>' +
          '<div class="final-status final-status--' + esc(status.tone) + '">' +
            '<span class="final-status__label">' + esc(window.VCLang.t("report.status")) + '</span>' +
            '<strong>' + esc(window.VCLang.t(status.labelKey)) + '</strong>' +
            '<p>' + esc(window.VCLang.t(status.descKey)) + '</p>' +
          '</div>' +
          (data.allComplete ? "" : '<p class="final-report__early">' + esc(window.VCLang.t("report.early")) + '</p>') +
        '</header>' +

        '<section class="final-report__section report-team">' +
          '<h2>' + esc(window.VCLang.t("report.team")) + '</h2>' +
          '<div class="report-team__grid">' +
            '<div class="report-team__main">' +
              '<span class="report-label">' + esc(window.VCLang.t("report.team")) + '</span>' +
              '<strong class="report-team__name">' + esc(team.name || "—") + '</strong>' +
              '<span class="report-label">' + esc(window.VCLang.t("report.registered")) + '</span>' +
              '<span>' + esc(window.VCLang.formatDate(team.registeredAt)) + '</span>' +
            '</div>' +
            '<div class="report-team__roster">' +
              '<span class="report-label">' + esc(window.VCLang.t("report.roster")) + ' · ' + team.participantsCount + '</span>' +
              '<ol>' + roster + '</ol>' +
            '</div>' +
            '<div class="report-team__time">' +
              '<span class="report-label">' + esc(window.VCLang.t("report.start")) + '</span>' +
              '<span>' + esc(window.VCLang.formatDate(data.startedAt)) + '</span>' +
              '<span class="report-label">' + esc(window.VCLang.t("report.end")) + '</span>' +
              '<span>' + esc(window.VCLang.formatDate(data.completedAt)) + '</span>' +
              '<span class="report-label">' + esc(window.VCLang.t("report.duration")) + '</span>' +
              '<strong>' + esc(window.VCLang.formatDuration(data.durationMs)) + '</strong>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="final-report__section report-score">' +
          '<div class="report-score__head">' +
            '<h2>' + esc(window.VCLang.t("report.cpi")) + '</h2>' +
            '<div class="report-score__total"><strong>' + cpi.total + '</strong><span>/ 1000</span></div>' +
          '</div>' +
          '<div class="report-score__bar"><span style="width:' + Math.min(100, cpi.percent) + '%"></span></div>' +
          '<div class="report-score__grid">' + categoriesHtml + '</div>' +
          '<div class="report-score__meta">' +
            '<span>' + esc(window.VCLang.t("report.completed")) + ': <strong>' + data.completedEvents + ' / 15</strong></span>' +
            '<span>' + esc(window.VCLang.t("report.successful")) + ': <strong>' + data.successful + '</strong></span>' +
            '<span>' + esc(window.VCLang.t("report.errors")) + ': <strong>' + data.review + '</strong></span>' +
          '</div>' +
        '</section>' +

        '<section class="final-report__section">' +
          '<h2>' + esc(window.VCLang.t("report.metrics")) + '</h2>' +
          '<div class="report-table-wrap">' +
            '<table class="report-table">' +
              '<thead><tr><th>' + esc(window.VCLang.t("report.category")) + '</th><th>' + esc(window.VCLang.t("report.initial")) + '</th><th>' + esc(window.VCLang.t("report.final")) + '</th><th>' + esc(window.VCLang.t("report.change")) + '</th></tr></thead>' +
              '<tbody>' + metricsRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        '<section class="final-report__section">' +
          '<h2>' + esc(window.VCLang.t("report.budget")) + '</h2>' +
          '<div class="report-budget__grid">' +
            '<div><span class="report-label">' + esc(window.VCLang.t("report.budgetTotal")) + '</span><strong>' + esc(window.VCLang.money(data.budget.total)) + '</strong></div>' +
            '<div><span class="report-label">' + esc(window.VCLang.t("report.budgetSpent")) + '</span><strong>' + esc(window.VCLang.money(data.budget.spent)) + '</strong></div>' +
            '<div><span class="report-label">' + esc(window.VCLang.t("report.budgetLeft")) + '</span><strong>' + esc(window.VCLang.money(data.budget.remaining)) + '</strong></div>' +
            '<div><span class="report-label">' + esc(window.VCLang.t("report.budgetEfficiency")) + '</span><strong>' + data.budget.efficiency + '%</strong></div>' +
          '</div>' +
          '<div class="report-table-wrap">' +
            '<table class="report-table report-table--ledger">' +
              '<thead><tr><th>' + esc(window.VCLang.t("resources.date")) + '</th><th>' + esc(window.VCLang.t("resources.event")) + '</th><th>' + esc(window.VCLang.t("report.category")) + '</th><th>' + esc(window.VCLang.t("resources.amount")) + '</th></tr></thead>' +
              '<tbody>' + ledgerHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +

        '<section class="final-report__section">' +
          '<h2>' + esc(window.VCLang.t("report.levels")) + '</h2>' +
          '<div class="report-levels">' + levelsHtml + '</div>' +
        '</section>' +

        '<section class="final-report__section">' +
          '<h2>' + esc(window.VCLang.t("report.strategy")) + '</h2>' +
          strategyHtml +
        '</section>' +

        '<section class="final-report__section">' +
          '<h2>' + esc(window.VCLang.t("report.decisions")) + '</h2>' +
          '<div class="report-decisions">' + decisionsHtml + '</div>' +
        '</section>' +

        (data.statement ? (
          '<section class="final-report__section">' +
            '<h2>' + esc(window.VCLang.t("event.statementPreview")) + '</h2>' +
            '<div class="report-statement">' + esc(data.statement) + '</div>' +
          '</section>'
        ) : "") +

        '<section class="final-report__section report-two-col">' +
          '<div>' +
            '<h2>' + esc(window.VCLang.t("report.successes")) + '</h2>' +
            '<ul class="report-list report-list--good">' + successes + '</ul>' +
          '</div>' +
          '<div>' +
            '<h2>' + esc(window.VCLang.t("report.improvements")) + '</h2>' +
            '<ul class="report-list report-list--warn">' + improvements + '</ul>' +
          '</div>' +
        '</section>' +

        '<footer class="final-report__footer">' +
          '<strong>' + esc(window.VCLang.t("report.footer")) + '</strong>' +
          '<span>' + esc(window.VCLang.t("report.footerNote")) + '</span>' +
        '</footer>' +
      '</article>'
    );
  }

  function csvEscape(value) {
    var text = String(value === null || value === undefined ? "" : value);
    if (/[",\n\r]/.test(text)) {
      return '"' + text.replace(/"/g, '""') + '"';
    }
    return text;
  }

  function csvRow(values) {
    return values.map(csvEscape).join(",");
  }

  function buildCsv(state) {
    var data = window.VCEngine.getFinalReportData(state);
    var lines = [];
    lines.push(csvRow([window.VCLang.t("report.csv.summary"), window.VCLang.t("report.csv.value")]));
    lines.push(csvRow([window.VCLang.t("report.team"), data.team.name]));
    lines.push(csvRow([window.VCLang.t("report.participants"), data.team.participantsCount]));
    data.team.participants.forEach(function (name, index) {
      lines.push(csvRow([window.VCLang.t("registration.participant") + " " + (index + 1), name]));
    });
    lines.push(csvRow([window.VCLang.t("report.start"), window.VCLang.formatDate(data.startedAt)]));
    lines.push(csvRow([window.VCLang.t("report.end"), window.VCLang.formatDate(data.completedAt)]));
    lines.push(csvRow([window.VCLang.t("report.duration"), window.VCLang.formatDuration(data.durationMs)]));
    lines.push(csvRow([window.VCLang.t("report.status"), window.VCLang.t(data.status.labelKey)]));
    lines.push(csvRow([window.VCLang.t("report.cpi"), data.cpi.total + " / 1000"]));
    lines.push(csvRow([window.VCLang.t("report.budgetTotal"), data.budget.total]));
    lines.push(csvRow([window.VCLang.t("report.budgetSpent"), data.budget.spent]));
    lines.push(csvRow([window.VCLang.t("report.budgetLeft"), data.budget.remaining]));
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.category"), window.VCLang.t("report.score"), window.VCLang.t("report.max"), window.VCLang.t("report.share")]));
    window.VCData.scoringCategories.forEach(function (cat) {
      var score = data.cpi.categories[cat.id] || 0;
      lines.push(csvRow([window.VCLang.t("event." + cat.id), score, cat.max, Math.round((score / cat.max) * 100) + "%"]));
    });
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.csv.metrics"), window.VCLang.t("report.initial"), window.VCLang.t("report.final"), window.VCLang.t("report.change")]));
    window.VCData.metrics.forEach(function (metric) {
      var initial = data.metrics.initial[metric.id];
      var final = data.metrics.final[metric.id];
      lines.push(csvRow([window.VCLang.t(metric.labelKey), initial, final, final - initial]));
    });
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.csv.levels")]));
    lines.push(csvRow([window.VCLang.t("common.stage"), window.VCLang.t("report.events"), window.VCLang.t("report.score"), window.VCLang.t("report.max")]));
    data.levels.forEach(function (level) {
      lines.push(csvRow([window.VCLang.pick(level.title), level.completed + "/" + level.total, level.points, level.maxPoints]));
    });
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.csv.events")]));
    lines.push(csvRow([window.VCLang.t("common.level"), window.VCLang.t("report.csv.event"), window.VCLang.t("report.score"), window.VCLang.t("report.max"), window.VCLang.t("report.csv.decision")]));
    data.events.forEach(function (item) {
      var record = state.events[item.id];
      var max = record && record.result ? record.result.maxPoints : "";
      lines.push(csvRow(["L" + item.level, window.VCLang.pick(item.title), item.points, max, item.summary]));
    });
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.csv.decisions")]));
    lines.push(csvRow([window.VCLang.t("report.csv.event"), window.VCLang.t("report.csv.decision"), window.VCLang.t("report.csv.impact")]));
    data.events.forEach(function (item) {
      var record = state.events[item.id];
      var impacts = record && record.result ? (record.result.appliedImpacts || []).map(function (impact) {
        var sign = impact.delta > 0 ? "+" : "";
        return window.VCLang.t("dashboard." + impact.key) + " " + sign + impact.delta;
      }).join("; ") : "";
      lines.push(csvRow(["L" + item.level + " " + window.VCLang.pick(item.title), item.summary, impacts]));
    });
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.csv.budget")]));
    lines.push(csvRow([window.VCLang.t("resources.date"), window.VCLang.t("resources.event"), window.VCLang.t("resources.amount"), window.VCLang.t("report.category")]));
    data.budget.ledger.forEach(function (entry) {
      lines.push(csvRow([
        window.VCLang.formatDate(entry.at),
        window.VCLang.pick(entry.label),
        entry.total,
        Object.keys(entry.byArea || {}).map(function (area) {
          return window.VCLang.t("resources." + area) + ": " + entry.byArea[area];
        }).join(" | ")
      ]));
    });
    lines.push("");

    lines.push(csvRow([window.VCLang.t("report.successes")]));
    data.successes.forEach(function (item) { lines.push(csvRow([window.VCLang.pick(item)])); });
    lines.push("");
    lines.push(csvRow([window.VCLang.t("report.improvements")]));
    data.improvements.forEach(function (item) { lines.push(csvRow([window.VCLang.pick(item)])); });

    return "\uFEFF" + lines.join("\r\n");
  }

  function buildJson(state) {
    var data = window.VCEngine.getFinalReportData(state);
    return JSON.stringify({
      game: "VIRAL CRISIS",
      gameId: "viral-crisis",
      generatedAt: new Date().toISOString(),
      report: data,
      decisions: state.decisions,
      budget: state.budget,
      eventResults: state.events
    }, null, 2);
  }

  function safeFileName(value) {
    return String(value || "team")
      .toLowerCase()
      .replace(/[^a-z0-9\u0400-\u04FF]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "team";
  }

  function download(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      return true;
    } catch (error) {
      return false;
    }
  }

  function downloadCsv(state) {
    var name = safeFileName(state.profile.name);
    var date = new Date().toISOString().slice(0, 10);
    return download("viral-crisis-" + name + "-" + date + ".csv", buildCsv(state), "text/csv;charset=utf-8");
  }

  function downloadJson(state) {
    var name = safeFileName(state.profile.name);
    var date = new Date().toISOString().slice(0, 10);
    return download("viral-crisis-" + name + "-" + date + ".json", buildJson(state), "application/json;charset=utf-8");
  }

  function printReport() {
    try {
      window.print();
      return true;
    } catch (error) {
      return false;
    }
  }

  window.VCReport = {
    buildReportHtml: buildReportHtml,
    buildCsv: buildCsv,
    buildJson: buildJson,
    downloadCsv: downloadCsv,
    downloadJson: downloadJson,
    printReport: printReport
  };
})();
