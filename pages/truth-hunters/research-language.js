/* FAKE NEWS: DIGITAL ARCADE — GAME 02
   THE RESEARCH LAB — bilingual interface layer.
   Independent of THE TRUTH HUNTERS: separate namespace and storage keys. */
(function () {
  "use strict";

  const LANG_KEY = "fnda_research_lab_lang_v1";
  const SUPPORTED = ["en", "ru"];

  const translations = {
    en: {
      "brand.arcade": "FAKE NEWS: DIGITAL ARCADE",
      "brand.game": "THE RESEARCH LAB",
      "brand.slogan": "THINK LIKE A RESEARCHER. SOLVE LIKE AN EXPERT.",

      "nav.reset": "RESET",
      "nav.arcade": "ARCADE",
      "nav.rules": "RULES",

      "a11y.skip": "Skip to content",
      "a11y.language": "Language / Язык",
      "a11y.close": "Close dialog",
      "a11y.reset": "Reset Research Lab data",
      "a11y.missionNav": "Mission navigation",

      "hud.xp": "XP",
      "hud.time": "TIME",
      "hud.team": "TEAM",

      "footer.sim": "EDUCATIONAL SIMULATION · All studies, teams, institutions and data are fictional",
      "footer.meta": "NO SERVER · LOCAL STORAGE ONLY · 1000 XP MAX",

      "common.of": "OF",
      "common.level": "LEVEL",
      "common.mission": "MISSION",
      "common.xp": "XP",
      "common.required": "REQUIRED",
      "common.cancel": "CANCEL",
      "common.confirm": "CONFIRM",
      "common.back": "BACK",
      "common.next": "NEXT",
      "common.close": "CLOSE",
      "common.min": "MIN",
      "common.max": "MAX",
      "common.minutes": "MIN",
      "common.optional": "OPTIONAL",
      "common.none": "—",

      "reg.kicker": "TEAM REGISTRATION // INITIALIZE LAB ACCESS",
      "reg.title": "REGISTER YOUR RESEARCH TEAM",
      "reg.lead": "One team, one workstation. Register every researcher by full name before the lab session begins. All fields are required.",
      "reg.teamName": "TEAM NAME",
      "reg.teamNamePh": "e.g. Cohort Analysis Group",
      "reg.teamNameHint": "Use the name your team will be assessed under.",
      "reg.count": "NUMBER OF PARTICIPANTS",
      "reg.countHint": "Minimum 1 · Maximum 10 · Default 3",
      "reg.roster": "PARTICIPANT ROSTER",
      "reg.rosterHint": "Every participant must be registered by full name.",
      "reg.participant": "PARTICIPANT {n}",
      "reg.participantPh": "First name and surname",
      "reg.continue": "REGISTER TEAM",
      "reg.errorName": "Enter a team name.",
      "reg.errorCount": "Choose between 1 and 10 participants.",
      "reg.errorParticipant": "Enter the full name of participant {n}.",
      "reg.protocol1Title": "Register the team",
      "reg.protocol1Text": "Team name and 1–10 named participants.",
      "reg.protocol2Title": "Confirm the roster",
      "reg.protocol2Text": "Check names and participant count on the team profile.",
      "reg.protocol3Title": "Accept the protocol",
      "reg.protocol3Text": "Eight mandatory rules unlock the research session.",
      "reg.protocol4Title": "Run 15 missions",
      "reg.protocol4Text": "Five levels, three research missions each. 1000 XP maximum.",
      "reg.terminalTitle": "LAB TERMINAL // STATUS",
      "reg.terminal1": "initializing research environment",
      "reg.terminal2": "loading methodology toolkit",
      "reg.terminal3": "ethics protocol: mandatory",
      "reg.terminal4": "scoring matrix: 70% decision / 30% reasoning",
      "reg.terminal5": "waiting for team registration",
      "reg.terminalStatus": "SYSTEM NOMINAL",
      "reg.localOnly": "LOCAL SESSION",
      "reg.noServer": "NO SERVER · NO UPLOAD",

      "profile.kicker": "TEAM PROFILE // VERIFY ROSTER",
      "profile.title": "TEAM PROFILE",
      "profile.lead": "Confirm that the team name and every participant are correct. This roster will appear in the final research report and in all exports.",
      "profile.teamName": "TEAM NAME",
      "profile.count": "PARTICIPANTS",
      "profile.registered": "REGISTERED",
      "profile.members": "PARTICIPANT ROSTER",
      "profile.confirm": "CONFIRM TEAM",
      "profile.edit": "EDIT REGISTRATION",
      "profile.readyTitle": "PROFILE READY",
      "profile.readyText": "After confirmation the mandatory game rules open. The research session starts only after you accept them.",
      "profile.rosterNote": "All names are stored only in this browser.",
      "profile.rulesTitle": "WHAT HAPPENS NEXT",
      "profile.rulesText": "CONFIRM TEAM opens the eight mandatory rules. START RESEARCH stays locked until the rules checkbox is selected.",
      "profile.verifyTitle": "CHECK BEFORE CONFIRMING",
      "profile.verifyText": "The roster cannot be changed after the session begins. Use EDIT REGISTRATION if a name is missing or misspelled.",

      "rules.kicker": "MANDATORY PROTOCOL // READ BEFORE START",
      "rules.title": "GAME RULES",
      "rules.lead": "These rules govern the research session. The window cannot be closed until the protocol is accepted.",
      "rules.rule1Title": "RULE 1 — TEAMWORK",
      "rules.rule1Text": "All team members must contribute to research discussions and decisions.",
      "rules.rule2Title": "RULE 2 — THINK SCIENTIFICALLY",
      "rules.rule2Text": "Use logical reasoning, research methods and evidence-based approaches.",
      "rules.rule3Title": "RULE 3 — JUSTIFY YOUR DECISIONS",
      "rules.rule3Text": "Every submitted decision must include a written explanation of at least 100 characters.",
      "rules.rule4Title": "RULE 4 — 15 RESEARCH MISSIONS",
      "rules.rule4Text": "Complete all 15 missions in five consecutive levels.",
      "rules.rule5Title": "RULE 5 — SCORING",
      "rules.rule5Text": "Points are awarded for correct decisions, methodological quality and reasoning.",
      "rules.rule6Title": "RULE 6 — TIME MANAGEMENT",
      "rules.rule6Text": "Recommended playing time is approximately 30 minutes.",
      "rules.rule7Title": "RULE 7 — RESEARCH ETHICS",
      "rules.rule7Text": "Respect research participants, data privacy, academic integrity and ethical standards.",
      "rules.rule8Title": "RULE 8 — COLLABORATION",
      "rules.rule8Text": "Discuss alternative solutions and choose the most scientifically justified approach.",
      "rules.accept": "I HAVE READ AND ACCEPT THE GAME RULES.",
      "rules.start": "START RESEARCH",
      "rules.locked": "SELECT THE CHECKBOX TO UNLOCK THE LAB",
      "rules.acceptedOn": "Protocol accepted {date}",
      "rules.reviewClose": "BACK TO LAB",
      "rules.footerNote": "Educational simulation. No data leaves this browser.",

      "dash.kicker": "RESEARCH LAB // SESSION CONTROL",
      "dash.title": "MISSION CONTROL",
      "dash.lead": "Five research levels, three missions each. Every decision requires a written scientific justification. Levels unlock sequentially.",
      "dash.metricXp": "TOTAL XP",
      "dash.metricDone": "MISSIONS",
      "dash.metricCorrect": "STRONGEST DECISIONS",
      "dash.metricTime": "ELAPSED",
      "dash.levelsTitle": "RESEARCH PROGRAMME",
      "dash.current": "CURRENT",
      "dash.completed": "COMPLETED",
      "dash.locked": "LOCKED",
      "dash.open": "OPEN",
      "dash.reportReady": "REPORT READY",
      "dash.levelXp": "{xp} XP",
      "dash.answered": "{done}/{total} ANSWERED",
      "dash.missions": "MISSIONS",
      "dash.resume": "CONTINUE RESEARCH",
      "dash.start": "START FIRST MISSION",
      "dash.viewReport": "VIEW FINAL REPORT",
      "dash.ctaLabel": "NEXT ACTION",
      "dash.ctaCurrent": "Continue at Level {level}, Mission {mission}",
      "dash.ctaReport": "All 15 missions are complete. Open the final research report.",
      "dash.ctaCompleted": "Research programme complete",
      "dash.openMission": "Open mission: {title}",
      "dash.rules": "GAME RULES",
      "dash.progressLabel": "PROGRAMME PROGRESS",
      "dash.missionShort": "M{n}",

      "mission.kicker": "RESEARCH MISSION",
      "mission.level": "LEVEL {level}",
      "mission.missionOf": "MISSION {n} OF 3",
      "mission.overall": "M{n} / 15",
      "mission.xpStake": "XP AT STAKE",
      "mission.xpSplit": "{correct} decision + {reasoning} reasoning",
      "mission.context": "RESEARCH CONTEXT",
      "mission.materials": "RESEARCH MATERIALS",
      "mission.materialsHint": "SOURCE DATA",
      "mission.problem": "THE PROBLEM",
      "mission.task": "TASK",
      "mission.decisionTitle": "SUBMIT YOUR RESEARCH DECISION",
      "mission.decisionSub": "Select one option, then justify it as a research team.",
      "mission.option": "OPTION",
      "mission.reasoning": "TEAM REASONING",
      "mission.reasoningPh": "Explain why this decision is scientifically stronger. Refer to the design, variables, evidence, limitations and ethics where relevant. Minimum 100 characters.",
      "mission.reasoningHint": "Minimum 100 characters · saved as you type",
      "mission.selfTitle": "TEAM REASONING QUALITY",
      "mission.selfHint": "Self-assessment · the instructor may adjust the final grade",
      "mission.weak": "WEAK",
      "mission.good": "GOOD",
      "mission.excellent": "EXCELLENT",
      "mission.weakDesc": "The decision is given without sufficient scientific justification.",
      "mission.goodDesc": "The decision is logical and addresses part of the methodological requirements.",
      "mission.excellentDesc": "The decision uses evidence, methodology, limitations, alternatives and ethical aspects.",
      "mission.submit": "SUBMIT DECISION",
      "mission.checkOption": "OPTION SELECTED",
      "mission.checkReasoning": "100+ CHARACTERS",
      "mission.checkSelf": "QUALITY RATED",
      "mission.lockedNotice": "This mission is locked. Complete the previous missions first.",
      "mission.reviewTitle": "DECISION LOCKED",
      "mission.reviewNote": "A submitted decision cannot be changed.",
      "mission.yourDecision": "YOUR DECISION",
      "mission.bestDecision": "MOST DEFENSIBLE DECISION",
      "mission.explanation": "SCIENTIFIC EXPLANATION",
      "mission.whyWeaker": "WHY THE OTHER OPTIONS ARE WEAKER",
      "mission.xpEarned": "XP EARNED",
      "mission.correctness": "DECISION",
      "mission.reasoningXp": "REASONING",
      "mission.selfScore": "SELF-ASSESSED QUALITY",
      "mission.submittedAt": "SUBMITTED {date}",
      "mission.next": "NEXT MISSION",
      "mission.viewLevel": "LEVEL REPORT",
      "mission.backLab": "LAB OVERVIEW",
      "mission.correct": "STRONG DECISION",
      "mission.incorrect": "DECISION NEEDS REVISION",
      "mission.verdictCorrect": "Your team selected the most defensible decision.",
      "mission.verdictPartial": "The decision is not the strongest option, but your reasoning still earned points.",
      "mission.reviewedTitle": "DECISION REVIEW",
      "mission.reviewedText": "This mission is complete. The full debrief is shown below.",
      "mission.readOnly": "READ-ONLY DEBRIEF",
      "mission.noOption": "No option selected",
      "mission.correctTag": "CORRECT",
      "mission.incorrectTag": "SELECTED BY TEAM",
      "mission.qualityExcellent": "EXCELLENT",
      "mission.qualityGood": "GOOD",
      "mission.qualityWeak": "WEAK",
      "mission.position": "MISSION {n}/15",
      "mission.notesHeading": "TEAM JUSTIFICATION",
      "mission.missionDone": "COMPLETE",
      "mission.answerLabel": "ANSWER",
      "mission.stake": "{xp} XP",

      "quality.weak": "WEAK",
      "quality.good": "GOOD",
      "quality.excellent": "EXCELLENT",

      "level.kicker": "RESEARCH LEVEL COMPLETED",
      "level.title": "LEVEL {level} COMPLETE",
      "level.sub": "Three missions closed. The next research level is now available.",
      "level.subFinal": "All three missions are closed. The research programme is ready for its final report.",
      "level.xp": "LEVEL XP",
      "level.correct": "STRONG DECISIONS",
      "level.quality": "REASONING QUALITY",
      "level.feedbackHigh": "Strong methodological control. The team selected defensible designs and justified them with evidence. Continue with the same precision.",
      "level.feedbackMid": "The level is complete, but several decisions were only partly defensible. Before the next level, re-read the debriefs and check how variables, sampling and inference were handled.",
      "level.feedbackLow": "The level is complete, but the scientific rationale needs more work. Review the explanations and rewrite the team's reasoning in your notes before continuing.",
      "level.list": "MISSION RESULTS",
      "level.next": "NEXT LEVEL",
      "level.final": "OPEN FINAL REPORT",
      "level.done": "LEVEL COMPLETE",
      "level.saved": "Level result saved to this browser.",
      "level.ofTotal": "{xp} / {total} XP",
      "level.missionsDone": "{done}/3 COMPLETE",

      "final.kicker": "THE RESEARCH LAB // FINAL REPORT",
      "final.title": "RESEARCH PROGRAMME COMPLETE",
      "final.lead": "The full research programme is closed. This report is stored locally and can be exported for assessment.",
      "final.team": "TEAM",
      "final.count": "PARTICIPANTS",
      "final.completed": "MISSIONS COMPLETED",
      "final.xp": "TOTAL RESULT",
      "final.correct": "MOST DEFENSIBLE DECISIONS",
      "final.reasoning": "REASONING QUALITY",
      "final.time": "TIME ON TASK",
      "final.levels": "LEVEL BREAKDOWN",
      "final.achievements": "ACHIEVEMENTS",
      "final.members": "REGISTERED RESEARCHERS",
      "final.exportCsv": "EXPORT CSV",
      "final.exportJson": "EXPORT JSON",
      "final.print": "PRINT FINAL REPORT",
      "final.status": "FINAL STATUS",
      "final.reportDate": "REPORT GENERATED",
      "final.breakdown": "MISSION-BY-MISSION RECORD",
      "final.qualitySummary": "{excellent} excellent · {good} good · {weak} weak",
      "final.unlocked": "UNLOCKED",
      "final.locked": "NOT YET",
      "final.correctOf": "{correct} of 15",
      "final.note": "Achievements are calculated from the recorded decisions and self-assessments. The instructor may adjust the final grade.",
      "final.reset": "NEW SESSION",
      "final.mission": "MISSION",
      "final.result": "RESULT",
      "final.quality": "QUALITY",
      "final.xpCol": "XP",
      "final.completedOn": "Completed {date}",
      "final.inProgress": "IN PROGRESS",
      "final.complete": "COMPLETE",
      "final.correctTag": "CORRECT",
      "final.incorrectTag": "REVISE",
      "final.submittedCol": "SUBMITTED",
      "final.notAvailable": "—",
      "final.downloadNote": "CSV and JSON contain the full team record and every reasoning text.",
      "dash.viewReportShort": "VIEW REPORT",

      "ach.research.name": "RESEARCH ARCHITECT",
      "ach.research.desc": "Awarded for successful research design: at least 5 of the 6 decisions in Levels 1–2 are the most defensible option.",
      "ach.method.name": "METHOD MASTER",
      "ach.method.desc": "Awarded for methodological quality: at least 2 of the 3 design missions (4–6) are correct.",
      "ach.data.name": "DATA INTERPRETER",
      "ach.data.desc": "Awarded for correct interpretation: at least 2 of the 3 data missions (7–9) are correct.",
      "ach.ethics.name": "ETHICS GUARDIAN",
      "ach.ethics.desc": "Awarded for ethical judgement: both the ethics and the data-privacy missions (10–11) are correct.",
      "ach.innovation.name": "INNOVATION LEADER",
      "ach.innovation.desc": "Awarded for the final challenge: the integrated research plan in Mission 15 is the most defensible option.",

      "reset.title": "RESET THE RESEARCH LAB?",
      "reset.text": "This deletes the team profile, every decision, all reasoning, XP and the final report stored by THE RESEARCH LAB in this browser. THE TRUTH HUNTERS is not affected.",
      "reset.warning": "This action cannot be undone.",
      "reset.cancel": "KEEP MY PROGRESS",
      "reset.confirm": "DELETE RESEARCH LAB DATA",
      "reset.done": "Research Lab data deleted. The Truth Hunters profile is untouched.",

      "storage.unavailableTitle": "LOCAL STORAGE UNAVAILABLE",
      "storage.unavailableText": "This browser blocks localStorage, so progress cannot be saved. The game still runs for this session. Open the site through a local HTTP server or allow site data to enable recovery.",
      "storage.corruptTitle": "SAVED DATA COULD NOT BE READ",
      "storage.corruptText": "The stored Research Lab record is invalid or from an incompatible version. Reset the game to start a clean session. The Truth Hunters record is separate and safe.",
      "storage.corruptAction": "RESET RESEARCH LAB",

      "toast.saved": "Progress saved locally.",
      "toast.exported": "Report downloaded.",
      "toast.storageError": "Progress could not be saved. Check browser storage permissions.",
      "toast.printHint": "Use the print dialog to save the final report as PDF.",
      "toast.lang": "Language switched. Progress preserved.",
      "toast.copy": "Copied to clipboard.",

      "chart.legendPre": "PRE-TEST",
      "chart.legendPost": "POST-TEST",
      "chart.legendRate": "RESPONSE RATE",
      "chart.legendRetained": "RETAINED",
      "chart.legendWithdrawn": "WITHDREW",
      "chart.axisScore": "SCORE / 20",
      "chart.axisPercent": "%",
      "chart.caption": "Figure built strictly from the data in the table.",

      "table.total": "TOTAL",
      "csv.level": "LEVEL",
      "csv.xpAvailable": "XP AVAILABLE",
      "csv.optionChosen": "OPTION CHOSEN",
      "csv.correctOption": "CORRECT OPTION",
      "csv.decision": "DECISION",
      "csv.selfAssessment": "SELF-ASSESSMENT",
      "csv.reasoningXp": "REASONING XP",
      "csv.totalXp": "TOTAL XP"
    },

    ru: {
      "brand.arcade": "FAKE NEWS: DIGITAL ARCADE",
      "brand.game": "THE RESEARCH LAB",
      "brand.slogan": "ДУМАЙ КАК ИССЛЕДОВАТЕЛЬ. РЕШАЙ КАК ЭКСПЕРТ.",

      "nav.reset": "СБРОС",
      "nav.arcade": "АРКАДА",
      "nav.rules": "ПРАВИЛА",

      "a11y.skip": "Перейти к содержанию",
      "a11y.language": "Язык / Language",
      "a11y.close": "Закрыть окно",
      "a11y.reset": "Сбросить данные Research Lab",
      "a11y.missionNav": "Навигация по миссиям",

      "hud.xp": "ОПЫТ",
      "hud.time": "ВРЕМЯ",
      "hud.team": "КОМАНДА",

      "footer.sim": "УЧЕБНАЯ СИМУЛЯЦИЯ · Все исследования, команды, организации и данные вымышлены",
      "footer.meta": "БЕЗ СЕРВЕРА · ТОЛЬКО ЛОКАЛЬНОЕ ХРАНИЛИЩЕ · МАКСИМУМ 1000 XP",

      "common.of": "ИЗ",
      "common.level": "УРОВЕНЬ",
      "common.mission": "МИССИЯ",
      "common.xp": "XP",
      "common.required": "ОБЯЗАТЕЛЬНО",
      "common.cancel": "ОТМЕНА",
      "common.confirm": "ПОДТВЕРДИТЬ",
      "common.back": "НАЗАД",
      "common.next": "ДАЛЕЕ",
      "common.close": "ЗАКРЫТЬ",
      "common.min": "МИН",
      "common.max": "МАКС",
      "common.minutes": "МИН",
      "common.optional": "НЕОБЯЗАТЕЛЬНО",
      "common.none": "—",

      "reg.kicker": "РЕГИСТРАЦИЯ КОМАНДЫ // ДОСТУП К ЛАБОРАТОРИИ",
      "reg.title": "ЗАРЕГИСТРИРУЙТЕ ИССЛЕДОВАТЕЛЬСКУЮ КОМАНДУ",
      "reg.lead": "Одна команда — один компьютер. Зарегистрируйте каждого исследователя по полному имени до начала сессии. Все поля обязательны.",
      "reg.teamName": "НАЗВАНИЕ КОМАНДЫ",
      "reg.teamNamePh": "например, Группа анализа когорты",
      "reg.teamNameHint": "Укажите название, под которым команда будет оцениваться.",
      "reg.count": "КОЛИЧЕСТВО УЧАСТНИКОВ",
      "reg.countHint": "Минимум 1 · Максимум 10 · По умолчанию 3",
      "reg.roster": "СПИСОК УЧАСТНИКОВ",
      "reg.rosterHint": "Каждый участник регистрируется по полному имени.",
      "reg.participant": "УЧАСТНИК {n}",
      "reg.participantPh": "Имя и фамилия",
      "reg.continue": "ЗАРЕГИСТРИРОВАТЬ КОМАНДУ",
      "reg.errorName": "Введите название команды.",
      "reg.errorCount": "Выберите от 1 до 10 участников.",
      "reg.errorParticipant": "Введите полное имя участника {n}.",
      "reg.protocol1Title": "Регистрация команды",
      "reg.protocol1Text": "Название команды и от 1 до 10 участников с именами.",
      "reg.protocol2Title": "Проверка состава",
      "reg.protocol2Text": "Проверьте имена и количество участников в профиле.",
      "reg.protocol3Title": "Принятие протокола",
      "reg.protocol3Text": "Восемь обязательных правил открывают исследовательскую сессию.",
      "reg.protocol4Title": "15 миссий",
      "reg.protocol4Text": "Пять уровней по три исследовательские миссии. Максимум 1000 XP.",
      "reg.terminalTitle": "ТЕРМИНАЛ ЛАБОРАТОРИИ // СТАТУС",
      "reg.terminal1": "инициализация исследовательской среды",
      "reg.terminal2": "загрузка методологического инструментария",
      "reg.terminal3": "этический протокол: обязателен",
      "reg.terminal4": "матрица оценки: 70% решение / 30% аргументация",
      "reg.terminal5": "ожидание регистрации команды",
      "reg.terminalStatus": "СИСТЕМА В НОРМЕ",
      "reg.localOnly": "ЛОКАЛЬНАЯ СЕССИЯ",
      "reg.noServer": "БЕЗ СЕРВЕРА · БЕЗ ЗАГРУЗКИ ДАННЫХ",

      "profile.kicker": "ПРОФИЛЬ КОМАНДЫ // ПРОВЕРКА СОСТАВА",
      "profile.title": "ПРОФИЛЬ КОМАНДЫ",
      "profile.lead": "Подтвердите, что название команды и все участники указаны верно. Этот состав попадёт в итоговый отчёт и во все экспортируемые файлы.",
      "profile.teamName": "НАЗВАНИЕ КОМАНДЫ",
      "profile.count": "УЧАСТНИКОВ",
      "profile.registered": "ДАТА РЕГИСТРАЦИИ",
      "profile.members": "СПИСОК УЧАСТНИКОВ",
      "profile.confirm": "ПОДТВЕРДИТЬ КОМАНДУ",
      "profile.edit": "ИЗМЕНИТЬ РЕГИСТРАЦИЮ",
      "profile.readyTitle": "ПРОФИЛЬ ГОТОВ",
      "profile.readyText": "После подтверждения откроются обязательные правила игры. Сессия начнётся только после их принятия.",
      "profile.rosterNote": "Все имена хранятся только в этом браузере.",
      "profile.rulesTitle": "ЧТО БУДЕТ ДАЛЬШЕ",
      "profile.rulesText": "Кнопка ПОДТВЕРДИТЬ КОМАНДУ открывает восемь обязательных правил. Кнопка НАЧАТЬ ИССЛЕДОВАНИЕ активируется только после установки флажка.",
      "profile.verifyTitle": "ПРОВЕРЬТЕ ДО ПОДТВЕРЖДЕНИЯ",
      "profile.verifyText": "После начала сессии состав изменить нельзя. Используйте ИЗМЕНИТЬ РЕГИСТРАЦИЮ, если имя пропущено или указано с ошибкой.",

      "rules.kicker": "ОБЯЗАТЕЛЬНЫЙ ПРОТОКОЛ // ПРОЧИТАЙТЕ ПЕРЕД СТАРТОМ",
      "rules.title": "ПРАВИЛА ИГРЫ",
      "rules.lead": "Эти правила регулируют исследовательскую сессию. Окно нельзя закрыть до принятия протокола.",
      "rules.rule1Title": "ПРАВИЛО 1 — КОМАНДНАЯ РАБОТА",
      "rules.rule1Text": "Все участники команды должны участвовать в обсуждении и принятии исследовательских решений.",
      "rules.rule2Title": "ПРАВИЛО 2 — НАУЧНОЕ МЫШЛЕНИЕ",
      "rules.rule2Text": "Используйте логические рассуждения, исследовательские методы и обоснованные подходы.",
      "rules.rule3Title": "ПРАВИЛО 3 — ОБОСНОВАНИЕ РЕШЕНИЙ",
      "rules.rule3Text": "Каждое решение должно сопровождаться письменным обоснованием не менее 100 символов.",
      "rules.rule4Title": "ПРАВИЛО 4 — 15 ИССЛЕДОВАТЕЛЬСКИХ МИССИЙ",
      "rules.rule4Text": "Пройдите все 15 миссий, распределённых между пятью последовательными уровнями.",
      "rules.rule5Title": "ПРАВИЛО 5 — ОЦЕНКА",
      "rules.rule5Text": "Баллы начисляются за правильные решения, качество методологии и аргументацию.",
      "rules.rule6Title": "ПРАВИЛО 6 — УПРАВЛЕНИЕ ВРЕМЕНЕМ",
      "rules.rule6Text": "Рекомендуемое время прохождения — около 30 минут.",
      "rules.rule7Title": "ПРАВИЛО 7 — ИССЛЕДОВАТЕЛЬСКАЯ ЭТИКА",
      "rules.rule7Text": "Соблюдайте права участников, конфиденциальность данных и академическую добросовестность.",
      "rules.rule8Title": "ПРАВИЛО 8 — СОТРУДНИЧЕСТВО",
      "rules.rule8Text": "Обсуждайте альтернативные решения и выбирайте наиболее научно обоснованный подход.",
      "rules.accept": "Я ПРОЧИТАЛ(А) И ПРИНИМАЮ ПРАВИЛА ИГРЫ.",
      "rules.start": "НАЧАТЬ ИССЛЕДОВАНИЕ",
      "rules.locked": "ПОСТАВЬТЕ ФЛАЖОК, ЧТОБЫ ОТКРЫТЬ ЛАБОРАТОРИЮ",
      "rules.acceptedOn": "Протокол принят {date}",
      "rules.reviewClose": "ВЕРНУТЬСЯ В ЛАБОРАТОРИЮ",
      "rules.footerNote": "Учебная симуляция. Данные не покидают этот браузер.",

      "dash.kicker": "ЛАБОРАТОРИЯ // УПРАВЛЕНИЕ СЕССИЕЙ",
      "dash.title": "ЦЕНТР МИССИЙ",
      "dash.lead": "Пять исследовательских уровней по три миссии. Каждое решение требует письменного научного обоснования. Уровни открываются последовательно.",
      "dash.metricXp": "ВСЕГО XP",
      "dash.metricDone": "МИССИИ",
      "dash.metricCorrect": "СИЛЬНЕЙШИЕ РЕШЕНИЯ",
      "dash.metricTime": "ВРЕМЯ",
      "dash.levelsTitle": "ИССЛЕДОВАТЕЛЬСКАЯ ПРОГРАММА",
      "dash.current": "ТЕКУЩИЙ",
      "dash.completed": "ЗАВЕРШЁН",
      "dash.locked": "ЗАКРЫТ",
      "dash.open": "ОТКРЫТ",
      "dash.reportReady": "ОТЧЁТ ГОТОВ",
      "dash.levelXp": "{xp} XP",
      "dash.answered": "{done}/{total} ОТВЕЧЕНО",
      "dash.missions": "МИССИИ",
      "dash.resume": "ПРОДОЛЖИТЬ ИССЛЕДОВАНИЕ",
      "dash.start": "НАЧАТЬ ПЕРВУЮ МИССИЮ",
      "dash.viewReport": "ОТКРЫТЬ ИТОГОВЫЙ ОТЧЁТ",
      "dash.ctaLabel": "СЛЕДУЮЩЕЕ ДЕЙСТВИЕ",
      "dash.ctaCurrent": "Продолжить: уровень {level}, миссия {mission}",
      "dash.ctaReport": "Все 15 миссий завершены. Откройте итоговый отчёт.",
      "dash.ctaCompleted": "Исследовательская программа завершена",
      "dash.openMission": "Открыть миссию: {title}",
      "dash.rules": "ПРАВИЛА ИГРЫ",
      "dash.progressLabel": "ПРОГРЕСС ПРОГРАММЫ",
      "dash.missionShort": "М{n}",

      "mission.kicker": "ИССЛЕДОВАТЕЛЬСКАЯ МИССИЯ",
      "mission.level": "УРОВЕНЬ {level}",
      "mission.missionOf": "МИССИЯ {n} ИЗ 3",
      "mission.overall": "М{n} / 15",
      "mission.xpStake": "XP НА КОНУ",
      "mission.xpSplit": "{correct} решение + {reasoning} аргументация",
      "mission.context": "ИССЛЕДОВАТЕЛЬСКИЙ КОНТЕКСТ",
      "mission.materials": "ИССЛЕДОВАТЕЛЬСКИЕ МАТЕРИАЛЫ",
      "mission.materialsHint": "ИСХОДНЫЕ ДАННЫЕ",
      "mission.problem": "ПРОБЛЕМА",
      "mission.task": "ЗАДАЧА",
      "mission.decisionTitle": "ПРИМИТЕ ИССЛЕДОВАТЕЛЬСКОЕ РЕШЕНИЕ",
      "mission.decisionSub": "Выберите один вариант и обоснуйте его всей командой.",
      "mission.option": "ВАРИАНТ",
      "mission.reasoning": "ОБОСНОВАНИЕ КОМАНДЫ",
      "mission.reasoningPh": "Объясните, почему это решение научно сильнее. Опирайтесь на дизайн, переменные, данные, ограничения и этику. Минимум 100 символов.",
      "mission.reasoningHint": "Минимум 100 символов · сохраняется по мере ввода",
      "mission.selfTitle": "КАЧЕСТВО АРГУМЕНТАЦИИ КОМАНДЫ",
      "mission.selfHint": "Самооценка · преподаватель может изменить итоговую оценку",
      "mission.weak": "СЛАБО",
      "mission.good": "ХОРОШО",
      "mission.excellent": "ОТЛИЧНО",
      "mission.weakDesc": "Решение дано без достаточного научного обоснования.",
      "mission.goodDesc": "Решение логично и учитывает часть методологических требований.",
      "mission.excellentDesc": "Решение учитывает доказательства, методологию, ограничения, альтернативы и этические аспекты.",
      "mission.submit": "ОТПРАВИТЬ РЕШЕНИЕ",
      "mission.checkOption": "ВАРИАНТ ВЫБРАН",
      "mission.checkReasoning": "100+ СИМВОЛОВ",
      "mission.checkSelf": "КАЧЕСТВО ОЦЕНЕНО",
      "mission.lockedNotice": "Эта миссия закрыта. Сначала завершите предыдущие миссии.",
      "mission.reviewTitle": "РЕШЕНИЕ ЗАФИКСИРОВАНО",
      "mission.reviewNote": "Отправленное решение нельзя изменить.",
      "mission.yourDecision": "ВАШЕ РЕШЕНИЕ",
      "mission.bestDecision": "НАИБОЛЕЕ ОБОСНОВАННОЕ РЕШЕНИЕ",
      "mission.explanation": "НАУЧНОЕ ОБЪЯСНЕНИЕ",
      "mission.whyWeaker": "ПОЧЕМУ ДРУГИЕ ВАРИАНТЫ СЛАБЕЕ",
      "mission.xpEarned": "ПОЛУЧЕНО XP",
      "mission.correctness": "РЕШЕНИЕ",
      "mission.reasoningXp": "АРГУМЕНТАЦИЯ",
      "mission.selfScore": "САМООЦЕНКА КАЧЕСТВА",
      "mission.submittedAt": "ОТПРАВЛЕНО {date}",
      "mission.next": "СЛЕДУЮЩАЯ МИССИЯ",
      "mission.viewLevel": "ОТЧЁТ УРОВНЯ",
      "mission.backLab": "ОБЗОР ЛАБОРАТОРИИ",
      "mission.correct": "СИЛЬНОЕ РЕШЕНИЕ",
      "mission.incorrect": "РЕШЕНИЕ ТРЕБУЕТ ПЕРЕСМОТРА",
      "mission.verdictCorrect": "Команда выбрала наиболее обоснованное решение.",
      "mission.verdictPartial": "Выбрано не самое сильное решение, но аргументация всё равно принесла баллы.",
      "mission.reviewedTitle": "РАЗБОР РЕШЕНИЯ",
      "mission.reviewedText": "Миссия завершена. Полный разбор приведён ниже.",
      "mission.readOnly": "РАЗБОР ТОЛЬКО ДЛЯ ЧТЕНИЯ",
      "mission.noOption": "Вариант не выбран",
      "mission.correctTag": "ВЕРНО",
      "mission.incorrectTag": "ВЫБРАНО КОМАНДОЙ",
      "mission.qualityExcellent": "ОТЛИЧНО",
      "mission.qualityGood": "ХОРОШО",
      "mission.qualityWeak": "СЛАБО",
      "mission.position": "МИССИЯ {n}/15",
      "mission.notesHeading": "ОБОСНОВАНИЕ КОМАНДЫ",
      "mission.missionDone": "ЗАВЕРШЕНА",
      "mission.answerLabel": "ОТВЕТ",
      "mission.stake": "{xp} XP",

      "quality.weak": "СЛАБО",
      "quality.good": "ХОРОШО",
      "quality.excellent": "ОТЛИЧНО",

      "level.kicker": "ИССЛЕДОВАТЕЛЬСКИЙ УРОВЕНЬ ЗАВЕРШЁН",
      "level.title": "УРОВЕНЬ {level} ЗАВЕРШЁН",
      "level.sub": "Три миссии закрыты. Следующий исследовательский уровень доступен.",
      "level.subFinal": "Все три миссии закрыты. Исследовательская программа готова к итоговому отчёту.",
      "level.xp": "XP УРОВНЯ",
      "level.correct": "СИЛЬНЫЕ РЕШЕНИЯ",
      "level.quality": "КАЧЕСТВО АРГУМЕНТАЦИИ",
      "level.feedbackHigh": "Сильный методологический контроль. Команда выбирала обоснованные дизайны и подкрепляла их доказательствами. Продолжайте с той же точностью.",
      "level.feedbackMid": "Уровень завершён, но часть решений была обоснована лишь частично. Перед следующим уровнем перечитайте разборы и проверьте работу с переменными, выборкой и выводами.",
      "level.feedbackLow": "Уровень завершён, но научная аргументация требует доработки. Изучите объяснения и перепишите обоснования в своих заметках, прежде чем продолжать.",
      "level.list": "РЕЗУЛЬТАТЫ МИССИЙ",
      "level.next": "СЛЕДУЮЩИЙ УРОВЕНЬ",
      "level.final": "ОТКРЫТЬ ИТОГОВЫЙ ОТЧЁТ",
      "level.done": "УРОВЕНЬ ЗАВЕРШЁН",
      "level.saved": "Результат уровня сохранён в этом браузере.",
      "level.ofTotal": "{xp} / {total} XP",
      "level.missionsDone": "{done}/3 ЗАВЕРШЕНО",

      "final.kicker": "THE RESEARCH LAB // ИТОГОВЫЙ ОТЧЁТ",
      "final.title": "ИССЛЕДОВАТЕЛЬСКАЯ ПРОГРАММА ЗАВЕРШЕНА",
      "final.lead": "Программа полностью завершена. Отчёт хранится локально и может быть экспортирован для оценки.",
      "final.team": "КОМАНДА",
      "final.count": "УЧАСТНИКОВ",
      "final.completed": "МИССИЙ ЗАВЕРШЕНО",
      "final.xp": "ОБЩИЙ РЕЗУЛЬТАТ",
      "final.correct": "НАИБОЛЕЕ ОБОСНОВАННЫХ РЕШЕНИЙ",
      "final.reasoning": "КАЧЕСТВО АРГУМЕНТАЦИИ",
      "final.time": "ВРЕМЯ ПРОХОЖДЕНИЯ",
      "final.levels": "РЕЗУЛЬТАТЫ ПО УРОВНЯМ",
      "final.achievements": "ДОСТИЖЕНИЯ",
      "final.members": "ЗАРЕГИСТРИРОВАННЫЕ ИССЛЕДОВАТЕЛИ",
      "final.exportCsv": "ЭКСПОРТ CSV",
      "final.exportJson": "ЭКСПОРТ JSON",
      "final.print": "ПЕЧАТЬ ОТЧЁТА",
      "final.status": "ИТОГОВЫЙ СТАТУС",
      "final.reportDate": "ОТЧЁТ СФОРМИРОВАН",
      "final.breakdown": "ПОМИССИОННЫЙ ЖУРНАЛ",
      "final.qualitySummary": "{excellent} отлично · {good} хорошо · {weak} слабо",
      "final.unlocked": "ПОЛУЧЕНО",
      "final.locked": "НЕ ПОЛУЧЕНО",
      "final.correctOf": "{correct} из 15",
      "final.note": "Достижения рассчитываются по зафиксированным решениям и самооценкам. Преподаватель может изменить итоговую оценку.",
      "final.reset": "НОВАЯ СЕССИЯ",
      "final.mission": "МИССИЯ",
      "final.result": "ИТОГ",
      "final.quality": "КАЧЕСТВО",
      "final.xpCol": "XP",
      "final.completedOn": "Завершено {date}",
      "final.inProgress": "В ПРОЦЕССЕ",
      "final.complete": "ЗАВЕРШЕНО",
      "final.correctTag": "ВЕРНО",
      "final.incorrectTag": "ДОРАБОТАТЬ",
      "final.submittedCol": "ОТПРАВЛЕНО",
      "final.notAvailable": "—",
      "final.downloadNote": "CSV и JSON содержат полный отчёт команды и все тексты обоснований.",
      "dash.viewReportShort": "ОТКРЫТЬ ОТЧЁТ",

      "ach.research.name": "АРХИТЕКТОР ИССЛЕДОВАНИЯ",
      "ach.research.desc": "За успешное проектирование: не менее 5 из 6 решений уровней 1–2 являются наиболее обоснованным вариантом.",
      "ach.method.name": "МАСТЕР МЕТОДОЛОГИИ",
      "ach.method.desc": "За качественный выбор методологии: не менее 2 из 3 дизайнерских миссий (4–6) решены верно.",
      "ach.data.name": "ИНТЕРПРЕТАТОР ДАННЫХ",
      "ach.data.desc": "За корректную интерпретацию: не менее 2 из 3 миссий по данным (7–9) решены верно.",
      "ach.ethics.name": "ХРАНИТЕЛЬ ЭТИКИ",
      "ach.ethics.desc": "За этические решения: обе миссии по этике и приватности данных (10–11) решены верно.",
      "ach.innovation.name": "ЛИДЕР ИННОВАЦИЙ",
      "ach.innovation.desc": "За финальную миссию: интегрированный исследовательский план в миссии 15 является наиболее обоснованным.",

      "reset.title": "СБРОСИТЬ THE RESEARCH LAB?",
      "reset.text": "Будут удалены профиль команды, все решения, обоснования, XP и итоговый отчёт THE RESEARCH LAB, сохранённые в этом браузере. THE TRUTH HUNTERS это не затронет.",
      "reset.warning": "Действие нельзя отменить.",
      "reset.cancel": "СОХРАНИТЬ ПРОГРЕСС",
      "reset.confirm": "УДАЛИТЬ ДАННЫЕ RESEARCH LAB",
      "reset.done": "Данные Research Lab удалены. Профиль The Truth Hunters не изменён.",

      "storage.unavailableTitle": "ЛОКАЛЬНОЕ ХРАНИЛИЩЕ НЕДОСТУПНО",
      "storage.unavailableText": "Браузер блокирует localStorage, поэтому прогресс нельзя сохранить. Игра работает в рамках текущей сессии. Откройте сайт через локальный HTTP-сервер или разрешите данные сайта, чтобы включить восстановление.",
      "storage.corruptTitle": "НЕ УДАЛОСЬ ПРОЧИТАТЬ СОХРАНЕНИЕ",
      "storage.corruptText": "Сохранённая запись Research Lab повреждена или создана несовместимой версией. Сбросьте игру, чтобы начать чистую сессию. Запись The Truth Hunters хранится отдельно и в безопасности.",
      "storage.corruptAction": "СБРОСИТЬ RESEARCH LAB",

      "toast.saved": "Прогресс сохранён локально.",
      "toast.exported": "Отчёт скачан.",
      "toast.storageError": "Не удалось сохранить прогресс. Проверьте разрешения браузера.",
      "toast.printHint": "Используйте диалог печати, чтобы сохранить отчёт в PDF.",
      "toast.lang": "Язык переключён. Прогресс сохранён.",
      "toast.copy": "Скопировано в буфер обмена.",

      "chart.legendPre": "ДО ТЕСТА",
      "chart.legendPost": "ПОСЛЕ ТЕСТА",
      "chart.legendRate": "ДОЛЯ ОТВЕТОВ",
      "chart.legendRetained": "ОСТАЛИСЬ",
      "chart.legendWithdrawn": "ОТЧИСЛИЛИСЬ",
      "chart.axisScore": "БАЛЛ / 20",
      "chart.axisPercent": "%",
      "chart.caption": "График построен строго по данным таблицы.",

      "table.total": "ИТОГО",
      "csv.level": "УРОВЕНЬ",
      "csv.xpAvailable": "ДОСТУПНО XP",
      "csv.optionChosen": "ВЫБРАННЫЙ ВАРИАНТ",
      "csv.correctOption": "ВЕРНЫЙ ВАРИАНТ",
      "csv.decision": "РЕШЕНИЕ",
      "csv.selfAssessment": "САМООЦЕНКА",
      "csv.reasoningXp": "XP ЗА АРГУМЕНТАЦИЮ",
      "csv.totalXp": "ВСЕГО XP"
    }
  };

  function safeGetLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return SUPPORTED.includes(saved) ? saved : "en";
    } catch (error) {
      return "en";
    }
  }

  let current = safeGetLang();

  function translate(lang, key, vars) {
    const dict = translations[lang] || translations.en;
    let value = dict[key];
    if (value === undefined) value = translations.en[key];
    if (value === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        value = value.replace(new RegExp("\\{" + name + "\\}", "g"), String(vars[name]));
      });
    }
    return value;
  }

  function t(key, vars) {
    return translate(current, key, vars);
  }

  function tOther(key, vars) {
    return translate(current === "ru" ? "en" : "ru", key, vars);
  }

  function localize(value) {
    if (value === null || value === undefined) return "";
    if (typeof value === "string" || typeof value === "number") return String(value);
    if (typeof value === "object") {
      return value[current] || value.en || value.ru || "";
    }
    return String(value);
  }

  function localizeOther(value) {
    if (!value || typeof value !== "object") return "";
    return value[current === "ru" ? "en" : "ru"] || "";
  }

  function formatDate(iso, withTime) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    const options = {
      day: "2-digit",
      month: "short",
      year: "numeric"
    };
    if (withTime !== false) {
      options.hour = "2-digit";
      options.minute = "2-digit";
    }
    try {
      return new Intl.DateTimeFormat(current === "ru" ? "ru-RU" : "en-GB", options).format(date);
    } catch (error) {
      return date.toLocaleString();
    }
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (current === "ru") {
      if (hours > 0) {
        return hours + " ч " + String(minutes).padStart(2, "0") + " мин";
      }
      return minutes + " мин " + String(seconds).padStart(2, "0") + " с";
    }
    if (hours > 0) {
      return hours + "h " + String(minutes).padStart(2, "0") + "m";
    }
    return minutes + "m " + String(seconds).padStart(2, "0") + "s";
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (hours > 0) {
      return String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
    }
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
  }

  function applyTranslations(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach(function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
    scope.querySelectorAll("[data-i18n-placeholder]").forEach(function (node) {
      node.setAttribute("placeholder", t(node.getAttribute("data-i18n-placeholder")));
    });
    scope.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
      node.setAttribute("aria-label", t(node.getAttribute("data-i18n-aria")));
    });
    document.documentElement.lang = current;
    document.querySelectorAll("[data-lang]").forEach(function (button) {
      const active = button.getAttribute("data-lang") === current;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    if (lang === current) {
      applyTranslations(document);
      return;
    }
    current = lang;
    try {
      localStorage.setItem(LANG_KEY, current);
    } catch (error) {
      /* The interface still switches for this session. */
    }
    applyTranslations(document);
    document.dispatchEvent(new CustomEvent("research:languagechange", { detail: { lang: current } }));
  }

  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-lang]");
    if (!button) return;
    const lang = button.getAttribute("data-lang");
    if (SUPPORTED.includes(lang)) setLang(lang);
  });

  document.addEventListener("DOMContentLoaded", function () {
    applyTranslations(document);
  });

  window.ResearchI18n = {
    key: LANG_KEY,
    t: t,
    tOther: tOther,
    localize: localize,
    localizeOther: localizeOther,
    getLang: function () { return current; },
    setLang: setLang,
    apply: applyTranslations,
    formatDate: formatDate,
    formatDuration: formatDuration,
    formatClock: formatClock,
    supported: SUPPORTED.slice()
  };
})();
