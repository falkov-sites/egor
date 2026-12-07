# FAKE NEWS: DIGITAL ARCADE — GAME 02
# VIRAL CRISIS

> **CONTROL THE CRISIS. STOP THE SPREAD.**
>
> A bilingual, single-team strategic simulation in information-crisis management for master's students. The team runs a virtual **DIGITAL CRISIS RESPONSE TEAM** and must manage a developing information crisis across five stages and fifteen operational episodes.

**EDUCATIONAL SIMULATION / УЧЕБНАЯ СИМУЛЯЦИЯ.** Every event, organisation and person in this game is fictional. The scenario is designed for teaching crisis communication, verification discipline, resource management and public trust recovery. It is not real news and does not accuse any real person or organisation.

---

## 1. What this game is — and what it is not

**VIRAL CRISIS** is a standalone game in the **FAKE NEWS: DIGITAL ARCADE** project. It is included alongside **THE TRUTH HUNTERS** and **THE RESEARCH LAB**, but it has its own:

- entry page (`viral-crisis.html`);
- visual design and responsive layout;
- JavaScript engine, scoring system and report;
- localStorage keys;
- scenario, data, mechanics and final report.

It does **not** modify or reuse the gameplay of **THE TRUTH HUNTERS**.

### It is not a quiz

There is no ordinary sequence of test questions, no four-option answer cards, no mandatory essay after every action and no XP system. The team works with:

- drag-and-drop signal triage;
- interactive chronology reconstruction;
- budget sliders with real constraints;
- an interactive network map;
- a **NEWS WINDOW** with the public information stream;
- analytics and message-evolution dashboards;
- an evidence board and a claim-evidence case board;
- a public statement editor;
- a channel-allocation strategy;
- an action planner;
- parallel crisis management;
- a live strategy update;
- a final strategy canvas;
- a changing game world with deterministic consequences.

Every decision changes the state of the simulation. The same decisions at the same state produce the same result.

---

## 2. Quick start

### Recommended: a local static server

Browsers may isolate `localStorage` for `file://` documents. For reliable save/restore, serve the folder over HTTP:

```bash
# Python
python -m http.server 8000

# PHP
php -S localhost:8000

# Node.js, if installed
npx serve .
```

Then open one of these, depending on which folder you serve:

```text
# serving the fake-news-digital-arcade project root
http://localhost:8000/viral-crisis/viral-crisis.html

# serving the viral-crisis folder itself
http://localhost:8000/viral-crisis.html
```

### Opening the file directly

The game still runs if `viral-crisis/viral-crisis.html` is opened directly, but some browsers isolate storage per local file. In that case the browser may not restore progress after a reload. Use the local server or a static host when progress continuity matters.

### GitHub Pages / Netlify

Upload the folder contents as a static site. No build step is required. The existing `.nojekyll` file prevents GitHub Pages from applying Jekyll processing.

---

## 3. Files

```text
fake-news-digital-arcade/
└── viral-crisis/
    ├── viral-crisis.html              # Game entry page
    ├── css/
    │   └── viral-crisis.css           # Standalone crisis-console design system
    ├── js/
    │   ├── crisis-language.js         # EN / RU interface dictionary and formatting
    │   ├── crisis-data.js             # All fictional scenario content and 15 episodes
    │   ├── crisis-storage.js          # Isolated localStorage layer and validation
    │   ├── crisis-engine.js           # Metrics, scoring, budget, consequences, reports
    │   ├── crisis-report.js           # Final report, CSV, JSON, print/PDF
    │   └── viral-crisis.js            # Interface controller and all event workspaces
    ├── assets/images/
    │   └── viral-crisis-favicon.svg
    ├── VIRAL_CRISIS_README.md
    └── VIRAL_CRISIS_ANSWER_KEY_RU.md   # instructor-only answer key
```

No backend, server database, framework, CDN, account, API or build step is used. The game is plain **HTML5, CSS3 and Vanilla JavaScript**.

---

## 4. Registration, team profile and rules

1. **TEAM NAME** is required.
2. **NUMBER OF PARTICIPANTS** can be 1–10; the default is 3.
3. Participant name fields are generated dynamically. Every full name is required.
4. **CONTINUE TO TEAM PROFILE** remains disabled until the team name and every participant field are complete.
5. The **TEAM PROFILE** shows the team name, participant count, full roster and registration date/time. The team can edit the roster or reset the game.
6. **CONFIRM TEAM** opens the mandatory **GAME RULES** briefing.
7. The rules window cannot be dismissed by clicking the backdrop, pressing Escape or using a close button.
8. Each rule is displayed in **English and Russian**.
9. **START CRISIS** unlocks only after the checkbox **“I HAVE READ AND ACCEPT THE GAME RULES.”** is selected.
10. Registration, profile confirmation, rules acceptance and the selected language are persisted.

The eight rules cover teamwork, strategic thinking, evidence before action, resource management, responsible communication, the five-stage structure, respect and ethics, and time management.

---

## 5. The five stages and fifteen episodes

| Stage | Episode | Title | Main mechanic |
|---|---|---|---|
| 1 — THE VIRAL OUTBREAK | 01 | BREAKING NEWS | Drag-and-drop signal triage into CONFIRMED / UNVERIFIED / MISLEADING CONTEXT / NEEDS INVESTIGATION |
| 1 | 02 | THE FIRST WAVE | Interactive chronology: arrange seven signals from earliest to latest |
| 1 | 03 | PRIORITY ALERT | Resource prioritization: allocate €25,000 across three competing problems |
| 2 — TRACE THE SPREAD | 04 | NETWORK CONNECTIONS | Interactive network map: draw only the supported directional links |
| 2 | 05 | HOW FAR HAS IT SPREAD? | Analytics dashboard + €20,000 monitoring allocation |
| 2 | 06 | THE AMPLIFICATION EFFECT | Reconstruct five message versions and mark distortion mechanisms |
| 3 — INVESTIGATION UNIT | 07 | EVIDENCE COLLECTION | Evidence board: strong / supporting / unverified / contradictory |
| 3 | 08 | BUILD THE CASE | Claim–evidence case board with status assessments and drag/connect links |
| 3 | 09 | INVESTIGATION REPORT | Report builder: what we know, do not know, what was misrepresented, what needs verification, recommended action |
| 4 — PUBLIC RESPONSE | 10 | PRESS ROOM | Public statement builder with five required elements and an editable final text |
| 4 | 11 | MEDIA STRATEGY | €25,000 channel allocation across website, press, social, FAQ and outreach |
| 4 | 12 | TRUST RECOVERY | Action planner: sequence five recovery actions and assign responsible roles |
| 5 — SAVE THE INFORMATION SPACE | 13 | MULTIPLE CRISES | Triage order + €15,000 allocation across three parallel crises |
| 5 | 14 | THE UNEXPECTED UPDATE | Identify required revisions, choose a correction approach and set a new priority |
| 5 | 15 | FINAL CRISIS COMMAND | Final strategy canvas: risks, verification, budget, evidence, communication, updates, trust recovery and evaluation indicators |

Each stage has its own stage briefing. A stage completes only after all three episodes are submitted. The team can return to the **Crisis Control Center** between decisions.

### News window

The **NEWS WINDOW** is available from the top bar, the left navigation and the Control Center quick links. It helps the team recall the public context without turning the game into a memory test.

- It shows only public news and claims already unlocked at the current stage and episode.
- Items can be filtered by source: **OFFICIAL**, **MEDIA**, **SOCIAL**, **FIELD**, **CRISIS DESK**.
- Exact timestamps are hidden until the first-wave chronology (Episode 02) is reconstructed. After that, the team can switch between **LATEST FIRST** and **CHRONOLOGICAL** order.
- The window is a recap of public information, not an answer key. It does not reveal the correct classifications, evidence links or future events.

---

## 6. Metrics and crisis status

Four indicators, each from **0 to 100**:

| Indicator | Initial value | Meaning |
|---|---:|---|
| **VIRALITY INDEX** | 55 | Intensity of the spread of unreliable information. Lower is better. |
| **PUBLIC TRUST** | 55 | Audience confidence in official communication. Higher is better. |
| **INFORMATION ACCURACY** | 35 | Share of claims correctly verified and explained. Higher is better. |
| **RESPONSE CAPACITY** | 100 | Available response capability. Higher is better. |

**CRISIS STATUS** is calculated from the current environment, not from elapsed time:

- STABLE
- DEVELOPING
- HIGH RISK
- CRITICAL
- UNDER CONTROL

Every meaningful action shows a **DECISION IMPACT** panel with the indicator change and a short explanation. Metrics never change randomly. They are clamped to 0–100.

---

## 7. Budget

The team starts with **€100,000** (educational simulation).

| Operation | Maximum allocation |
|---|---:|
| Priority Alert (Episode 03) | €25,000 |
| Monitoring (Episode 05) | €20,000 |
| Media Strategy (Episode 11) | €25,000 |
| Multiple Crises (Episode 13) | €15,000 |
| Final Crisis Command (Episode 15) | €10,000 |
| Contingency allocation (one-time) | €5,000 |
| Transparent correction in Episode 14 | €4,000 |
| Quiet edit / delete-and-republish in Episode 14 | €0 / €2,000 |

- Sliders show the allocated amount, remaining budget, percentage distribution and an explicit warning when the total exceeds the available operation budget.
- Submission is blocked if the allocation exceeds the available budget or if funds are needed but nothing is allocated.
- A one-time **CONTINGENCY ALLOCATION** in the Resources panel lets the team commit up to €5,000 of the remaining budget to standing capabilities. This is a genuine trade-off: money committed there is unavailable for later operations.
- The final report shows the initial budget, used budget, remaining budget and the full budget ledger.

---

## 8. Crisis Performance Index

The final **CRISIS PERFORMANCE INDEX** is scored out of **1000 points**:

| Category | Maximum |
|---|---:|
| Evidence Quality | 250 |
| Strategic Decisions | 250 |
| Public Communication | 200 |
| Resource Management | 150 |
| Crisis Recovery | 150 |
| **Total** | **1000** |

Points are awarded from the quality of the team's decisions, not from the number of clicks or the speed of play. The engine includes partial credit for defensible but imperfect decisions.

Final status is based on the actual indicators and the completed actions:

- **CRISIS MASTERED** — all stages complete, high CPI, low virality, strong trust and accuracy.
- **CRISIS CONTAINED** — all stages complete, the crisis is under meaningful control.
- **PARTIAL RECOVERY** — some progress, but the information environment or trust still needs repair.
- **CRISIS UNRESOLVED** — the response did not contain the crisis.

---

## 9. Session flow and pause

- Recommended duration: **30–40 minutes**, but the simulation has **no countdown timer** and no enforced time limit.
- There is no **TIME IS UP** state and no time-based loss of progress.
- The team works at its own pace and can pause at any moment.
- **PAUSE GAME** opens a pause overlay and saves the current state. It does not change metrics, decisions or budget.
- Registration, start, completion and duration are stored as report metadata; they are not used to pressure the team during play.
- An early report can be opened at any time and is clearly marked as incomplete.

---

## 10. Language switching

- English is the default language.
- English / Russian can be switched on the registration screen, team profile, rules briefing, Crisis Control Center, event workspaces, modals and final report.
- Switching language does **not** reset the team, progress, drafts, metrics, budget, decisions or report.
- All scenario content, interface labels, rules, feedback, notifications and report labels are bilingual.
- The selected language is stored in `localStorage`.

---

## 11. Saving progress

The game uses two keys, completely separate from the other games:

| Key | Purpose |
|---|---|
| `fnda_viral_crisis_v1` | Team profile, language-independent game state, decisions, budget, drafts, metrics, report data |
| `fnda_viral_crisis_lang_v1` | Selected language (`en` or `ru`) |

The following are saved:

- team name, participant count, full roster and registration date/time;
- rules acceptance and acceptance time;
- selected language;
- current stage and episode;
- every event's draft and submitted result;
- every decision, score and impact;
- budget allocations and the budget ledger;
- notification history;
- metrics and level snapshots;
- start time, completion time and duration for the final report;
- final report data.

After a page reload in the **same browser and on the same device**, the team continues from the same point.

### Important storage limitation

`localStorage` belongs to **one browser on one device**. It is not synchronised between browsers, devices, incognito sessions or separate user profiles. Clearing browser data removes the game record. 

Use **EXPORT CSV** or **EXPORT JSON** to preserve results. The **DOWNLOAD REPORT PDF** button uses the browser's print dialog; choose “Save as PDF”.

### Reset

**RESET GAME** asks for explicit confirmation and deletes the saved game record:

```text
fnda_viral_crisis_v1
```

The selected interface language (`fnda_viral_crisis_lang_v1`) may remain as a convenience preference. It does **not** touch:

- `fnda_truth_hunters_v1` or `fnda_lang_v1` from **THE TRUTH HUNTERS**;
- the storage keys used by **THE RESEARCH LAB**;
- any other project data.

---

## 12. Final report and exports

The final **VIRAL CRISIS — FINAL CRISIS REPORT** includes:

- team name and full participant roster;
- registration date, start time, end time and duration;
- final **CRISIS PERFORMANCE INDEX** and all five category scores;
- initial and final values of all four indicators;
- initial, used and remaining budget plus the complete ledger;
- results for all five stages;
- every episode decision and its impact;
- the final crisis strategy (selected actions and final budget allocation);
- the public statement assembled in Episode 10;
- successful actions and actions needing review;
- errors, gaps and opportunities for improvement;
- the final status: **CRISIS MASTERED**, **CRISIS CONTAINED**, **PARTIAL RECOVERY** or **CRISIS UNRESOLVED**;
- export controls: **CSV**, **JSON**, **PRINT** and **DOWNLOAD REPORT PDF** (via the browser print dialog).

---

## 13. Educational design notes

The game deliberately avoids common reasoning errors:

- **A real document can be misused.** The official notice is authentic; removing the district map changes its meaning.
- **A share is not proof of intent.** The resident who posts a cropped screenshot is an amplification node, not automatically an organiser of disinformation.
- **Absence of evidence is not evidence of absence.** The team can keep a serious claim “uncertain” without declaring it proven or false.
- **A correction is not a failure.** A timestamped public correction preserves trust better than a quiet edit or deletion.
- **A real image can have the wrong context.** The 2019 photograph is authentic but not current evidence.
- **Confidence is not accuracy.** A fast, confident statement can reduce trust when it turns out to be unsupported.
- **Resources are finite.** Monitoring, verification, communication and community outreach compete for the same budget.
- **Triage involves trade-offs.** The loudest claim is not always the most harmful one; the official-message misinterpretation can spread faster than the original claim.

The game never presents a real person or organisation as guilty. All names, institutions and events are fictional.

---

## 14. Accessibility and responsiveness

- Responsive layout for desktop, tablet and smartphone.
- Keyboard-operable buttons, sliders and form controls.
- Click-to-assign fallback for drag-and-drop interactions.
- Visible focus states.
- Semantic headings, labels and status regions.
- `prefers-reduced-motion` support.
- No external fonts, trackers or APIs.
- Print-specific styles for the final report.

---

## 15. Quality checklist

- [x] Team registration with 1–10 participants and dynamically generated fields.
- [x] All participant names required; duplicate names rejected.
- [x] Team profile with roster and registration date/time.
- [x] Mandatory bilingual eight-rule briefing; cannot close before acceptance.
- [x] START CRISIS unlocked only after the rules checkbox.
- [x] Five stages, three episodes each, fifteen functional episodes.
- [x] No ordinary four-option quiz and no compulsory essay after every action.
- [x] Drag-and-drop signal triage with a click fallback.
- [x] Interactive chronology and message-evolution ordering.
- [x] Interactive network map with directional connections.
- [x] Analytics dashboard and monitoring allocation.
- [x] Evidence board and claim-evidence case board.
- [x] Investigation report builder.
- [x] Editable public statement builder with safety review.
- [x] Channel allocation with projections.
- [x] Trust-recovery action planner with roles.
- [x] Multi-crisis triage and budget allocation.
- [x] Live strategy update with correction cost and revision checklists.
- [x] Final eight-part strategy canvas with budget controls.
- [x] Deterministic metric changes with explanations.
- [x] Budget limits and over-budget warnings.
- [x] Optional pause overlay with no countdown timer and no time-based data loss.
- [x] Full `localStorage` save and restore.
- [x] Language switching without resetting the game.
- [x] Crisis map, event timeline, news window, resources, team profile and notification center.
- [x] News window with source filters, hidden timestamps before Episode 02 and chronological sorting afterwards.
- [x] Final report with five category scores and final status.
- [x] CSV, JSON, print and PDF-via-print export.
- [x] Separate storage keys; other games untouched.
- [x] No JavaScript errors in the tested flows.

---

## 16. Instructor note

The game is designed for one team at one computer. The instructor can ask the team to explain each allocation and each public statement aloud. The final report is suitable for a debrief: compare the team's **CRISIS PERFORMANCE INDEX** with the actual indicators, then discuss which decisions created the largest trade-offs.

The strongest learning moments are usually:

- Episode 03: whether the fastest-growing claim receives the largest share;
- Episode 08: whether the team marks a serious claim **uncertain** instead of “proven” or “false”;
- Episode 10: whether the statement names what is **not** known;
- Episode 11: whether community outreach is funded;
- Episode 14: whether the correction is public and timestamped;
- Episode 15: whether budget, verification, communication, updates and evaluation form one coherent plan.

## 17. Instructor answer key

The full correct answers, recommended allocations, role assignments and explanations for all 15 episodes are in:

```text
VIRAL_CRISIS_ANSWER_KEY_RU.md
```

It is intentionally **not linked from the game interface**. Keep it out of the classroom display while the team is playing. The game itself reveals expert feedback and decision impacts after each submitted episode, so teams receive formative feedback without seeing the complete answer key.

> **FAKE NEWS: DIGITAL ARCADE — VIRAL CRISIS**
>
> *One team. One computer. Fifteen decisions. Control the crisis. Stop the spread.*
