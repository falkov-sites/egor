/* FAKE NEWS: DIGITAL ARCADE — VIRAL CRISIS
   All fictional scenario content and bilingual copy.
   The scenario is an educational simulation. Every person, organisation and event is fictional. */
(function () {
  "use strict";

  var GAME = {
    id: "viral-crisis",
    version: 1,
    title: "VIRAL CRISIS",
    slogan: "CONTROL THE CRISIS. STOP THE SPREAD.",
    initialMetrics: { virality: 55, trust: 55, accuracy: 35, capacity: 100 },
    initialBudget: 100000,
    contingencyCap: 5000,
    eventBudgetCaps: { e3: 25000, e5: 20000, e11: 25000, e13: 15000, e15: 10000 },
    maxCpi: 1000,
    categoryMax: { evidence: 250, strategy: 250, communication: 200, resources: 150, recovery: 150 }
  };

  var RULES = [
    {
      n: 1,
      enTitle: "TEAMWORK",
      ruTitle: "КОМАНДНАЯ РАБОТА",
      en: "All team members must participate in crisis analysis and decision-making.",
      ru: "Все участники должны принимать участие в анализе кризиса и принятии решений."
    },
    {
      n: 2,
      enTitle: "STRATEGIC THINKING",
      ruTitle: "СТРАТЕГИЧЕСКОЕ МЫШЛЕНИЕ",
      en: "Every decision influences the development of the information crisis.",
      ru: "Каждое решение влияет на дальнейшее развитие информационного кризиса."
    },
    {
      n: 3,
      enTitle: "EVIDENCE BEFORE ACTION",
      ruTitle: "ДОКАЗАТЕЛЬСТВА ДО ДЕЙСТВИЯ",
      en: "Do not publish unverified conclusions. Distinguish confirmed facts from assumptions and uncertainty.",
      ru: "Не публикуйте неподтверждённые выводы. Отличайте установленные факты от предположений и неопределённости."
    },
    {
      n: 4,
      enTitle: "RESOURCE MANAGEMENT",
      ruTitle: "УПРАВЛЕНИЕ РЕСУРСАМИ",
      en: "The team has limited resources. Allocate them carefully.",
      ru: "Команда располагает ограниченными ресурсами. Распределяйте их рационально."
    },
    {
      n: 5,
      enTitle: "RESPONSIBLE COMMUNICATION",
      ruTitle: "ОТВЕТСТВЕННАЯ КОММУНИКАЦИЯ",
      en: "Avoid exaggeration, unsupported accusations and misleading statements.",
      ru: "Избегайте преувеличений, необоснованных обвинений и вводящих в заблуждение заявлений."
    },
    {
      n: 6,
      enTitle: "FIVE CRISIS STAGES",
      ruTitle: "ПЯТЬ ЭТАПОВ КРИЗИСА",
      en: "Complete all five stages of the simulation.",
      ru: "Пройдите все пять этапов симуляции."
    },
    {
      n: 7,
      enTitle: "RESPECT AND ETHICS",
      ruTitle: "УВАЖЕНИЕ И ЭТИКА",
      en: "Protect privacy, respect individuals and follow ethical communication principles.",
      ru: "Соблюдайте конфиденциальность, уважайте людей и придерживайтесь этических принципов коммуникации."
    },
    {
      n: 8,
      enTitle: "TIME MANAGEMENT",
      ruTitle: "УПРАВЛЕНИЕ ВРЕМЕНЕМ",
      en: "The recommended game duration is 30–40 minutes.",
      ru: "Рекомендуемая продолжительность игры — 30–40 минут."
    }
  ];

  var ROLES = [
    { id: "verification", label: { en: "Verification lead", ru: "Руководитель проверки" } },
    { id: "communications", label: { en: "Communications lead", ru: "Руководитель коммуникации" } },
    { id: "community", label: { en: "Community liaison", ru: "Связь с сообществом" } },
    { id: "data", label: { en: "Data analyst", ru: "Аналитик данных" } },
    { id: "coordinator", label: { en: "Team coordinator", ru: "Координатор команды" } }
  ];

  var CASE_STATUSES = [
    {
      id: "confirmed",
      label: { en: "CONFIRMED FACT", ru: "ПОДТВЕРЖДЕННЫЙ ФАКТ" },
      desc: { en: "Verified by a primary source and consistent with other records.", ru: "Подтверждено первоисточником и согласуется с другими записями." }
    },
    {
      id: "indirect",
      label: { en: "INDIRECT INDICATION", ru: "КОСВЕННОЕ УКАЗАНИЕ" },
      desc: { en: "A relevant signal that does not establish the full claim.", ru: "Релевантный сигнал, который не подтверждает утверждение полностью." }
    },
    {
      id: "uncertain",
      label: { en: "UNCERTAIN", ru: "НЕОПРЕДЕЛЕННОСТЬ" },
      desc: { en: "The available evidence is insufficient to confirm or reject the claim.", ru: "Доступных доказательств недостаточно, чтобы подтвердить или опровергнуть утверждение." }
    },
    {
      id: "contradicted",
      label: { en: "CONTRADICTED", ru: "ОПРОВЕРГНУТО" },
      desc: { en: "A reliable source directly conflicts with the claim.", ru: "Надежный источник прямо противоречит утверждению." }
    }
  ];

  var LEVELS = [
    {
      id: 1,
      code: "L1",
      title: { en: "THE VIRAL OUTBREAK", ru: "ВИРУСНАЯ ВСПЫШКА" },
      subtitle: { en: "Detect the scale, nature and urgency of the information crisis.", ru: "Определите характер, масштаб и срочность информационного кризиса." },
      objective: {
        en: "Separate confirmed information from unverified narratives, reconstruct the first wave and decide where the first response funds must go.",
        ru: "Отделите подтвержденную информацию от непроверенных нарративов, восстановите первую волну и решите, куда направить первые средства реагирования."
      },
      briefing: {
        en: "A routine maintenance notice has escaped its original context. Conflicting claims are spreading across social media, and public concern is rising. The team enters the information environment before the full picture is known.",
        ru: "Обычное уведомление о техническом обслуживании вышло за пределы исходного контекста. В социальных сетях распространяются противоречивые утверждения, общественная тревога растет. Команда входит в информационную среду до того, как полная картина известна."
      },
      events: [
        {
          id: "e1",
          type: "classify",
          code: "EVENT 01",
          title: { en: "BREAKING NEWS", ru: "СРОЧНЫЕ НОВОСТИ" },
          kicker: { en: "SIGNAL TRIAGE", ru: "ТРИАЖ СИГНАЛОВ" },
          brief: {
            en: "A major public announcement is spreading across social media. Conflicting claims are appearing, and public concern is increasing. Nine signals have reached the crisis desk in the first hour.",
            ru: "Крупное публичное объявление распространяется в социальных сетях. Появляются противоречивые утверждения, общественная тревога растет. За первый час на кризисный стол поступило девять сигналов."
          },
          objective: {
            en: "Classify every signal by its evidentiary status and identify what requires urgent verification.",
            ru: "Классифицируйте каждый сигнал по доказательному статусу и определите, что требует срочной проверки."
          },
          instruction: {
            en: "Move all nine signals into one of the four categories. A real fact can still be misleading when its context is removed.",
            ru: "Переместите все девять сигналов в одну из четырех категорий. Реальный факт может вводить в заблуждение, если удален его контекст."
          },
          educationalNote: {
            en: "EDUCATIONAL SIMULATION. The Northbridge water scenario, organisations and people are fictional. The exercise trains source triage, not real-world accusation.",
            ru: "УЧЕБНАЯ СИМУЛЯЦИЯ. Сценарий с водоснабжением Northbridge, организации и люди вымышлены. Упражнение тренирует триаж источников, а не реальные обвинения."
          },
          max: { evidence: 45, strategy: 15, communication: 10, resources: 0, recovery: 0 },
          categories: [
            { id: "confirmed", label: { en: "CONFIRMED", ru: "ПОДТВЕРЖДЕНО" }, desc: { en: "Verified by a primary source and consistent with other records.", ru: "Подтверждено первоисточником и согласуется с другими записями." } },
            { id: "unverified", label: { en: "UNVERIFIED", ru: "НЕПРОВЕРЕНО" }, desc: { en: "A claim without a verifiable source or published evidence.", ru: "Утверждение без проверяемого источника или опубликованных доказательств." } },
            { id: "misleading", label: { en: "MISLEADING CONTEXT", ru: "ВВОДЯЩИЙ КОНТЕКСТ" }, desc: { en: "A real fact or image presented with missing or false context.", ru: "Реальный факт или изображение с отсутствующим или ложным контекстом." } },
            { id: "investigation", label: { en: "NEEDS INVESTIGATION", ru: "ТРЕБУЕТ ПРОВЕРКИ" }, desc: { en: "A specific, checkable lead that requires verification.", ru: "Конкретная проверяемая зацепка, требующая проверки." } }
          ],
          items: [
            {
              id: "m1",
              text: {
                en: "Northbridge Water Authority issued a 48-hour precautionary boil-water notice for the Harborline district.",
                ru: "Управление водоснабжения Northbridge выпустило предупредительное уведомление о кипячении воды на 48 часов для района Harborline."
              },
              source: { en: "Official notice, 08:15", ru: "Официальное уведомление, 08:15" },
              correct: "confirmed",
              why: {
                en: "The notice is a signed primary document with a time stamp and a district map. The measure is precautionary, not proof of contamination.",
                ru: "Уведомление — подписанный первоисточник с отметкой времени и картой района. Мера предупредительная, а не доказательство загрязнения."
              }
            },
            {
              id: "m2",
              text: {
                en: "The notice applies to all twelve districts of Northbridge.",
                ru: "Уведомление распространяется на все двенадцать районов Northbridge."
              },
              source: { en: "Repost, 09:12", ru: "Репост, 09:12" },
              correct: "misleading",
              why: {
                en: "The official notice covers Harborline only. Removing the district map changes the meaning of a real document.",
                ru: "Официальное уведомление касается только Harborline. Удаление карты района меняет смысл реального документа."
              }
            },
            {
              id: "m3",
              text: {
                en: "A viral post says the water contains industrial waste and that dozens of children are in hospital.",
                ru: "Вирусный пост утверждает, что вода содержит промышленные отходы, а десятки детей находятся в больнице."
              },
              source: { en: "Social post, 09:50", ru: "Пост в соцсети, 09:50" },
              correct: "unverified",
              why: {
                en: "No source, lab record or hospital statement supports the claim. The clinic later reports only three mild cases and no established link.",
                ru: "Ни источник, ни лабораторная запись, ни заявление больницы не подтверждают утверждение. Позже клиника сообщает лишь о трех легких случаях без установленной связи."
              }
            },
            {
              id: "m4",
              text: {
                en: "A photo of yellow-brown tap water is circulating with the caption “Harborline, today”.",
                ru: "Фотография желто-коричневой воды из-под крана распространяется с подписью «Harborline, сегодня»."
              },
              source: { en: "Image post, 11:00", ru: "Пост с изображением, 11:00" },
              correct: "misleading",
              why: {
                en: "The image is authentic but was taken in 2019 in another city. It is real visual material used with false context.",
                ru: "Изображение подлинное, но сделано в 2019 году в другом городе. Это реальный визуальный материал с ложным контекстом."
              }
            },
            {
              id: "m5",
              text: {
                en: "An anonymous screenshot of an internal utility memo says “do not inform residents”.",
                ru: "Анонимный скриншот внутренней служебной записки коммунального предприятия гласит «не сообщать жителям»."
              },
              source: { en: "Anonymous upload, 12:00", ru: "Анонимная загрузка, 12:00" },
              correct: "investigation",
              why: {
                en: "This is a specific, checkable document with a phrase that can be authenticated. Its date, author and context are unknown, so it needs forensic verification.",
                ru: "Это конкретный проверяемый документ с фразой, которую можно аутентифицировать. Дата, автор и контекст неизвестны, поэтому нужна экспертиза."
              }
            },
            {
              id: "m6",
              text: {
                en: "The Harborline Community Clinic reports three children with mild stomach illness and says no link to tap water has been established.",
                ru: "Общинная клиника Harborline сообщает о трех детях с легким расстройством желудка и заявляет, что связь с водопроводной водой не установлена."
              },
              source: { en: "Clinic statement, 10:10", ru: "Заявление клиники, 10:10" },
              correct: "confirmed",
              why: {
                en: "The clinic's statement is verified. It confirms three mild cases and explicitly does not confirm a causal link.",
                ru: "Заявление клиники проверено. Оно подтверждает три легких случая и прямо не подтверждает причинную связь."
              }
            },
            {
              id: "m7",
              text: {
                en: "The utility was fined in 2018 for a delay in reporting a separate maintenance issue.",
                ru: "В 2018 году предприятие оштрафовали за задержку сообщения о другом инциденте обслуживания."
              },
              source: { en: "Public records, 2018", ru: "Публичные записи, 2018" },
              correct: "misleading",
              why: {
                en: "The fine is real, but it concerns a different issue eight years ago. It is background context, not evidence of current contamination or concealment.",
                ru: "Штраф реальный, но относится к другому инциденту восьмилетней давности. Это фон, а не доказательство текущего загрязнения или сокрытия."
              }
            },
            {
              id: "m8",
              text: {
                en: "A tanker truck was seen near the East Harbor pumping station at 03:00.",
                ru: "В 03:00 возле насосной станции East Harbor видели автоцистерну."
              },
              source: { en: "Resident report, 09:20", ru: "Сообщение жителя, 09:20" },
              correct: "investigation",
              why: {
                en: "This is a specific observation that can be checked against site access logs and camera records. It does not by itself show what the truck was doing.",
                ru: "Это конкретное наблюдение, которое можно проверить по журналам доступа и записям камер. Само по себе оно не показывает, чем занималась цистерна."
              }
            },
            {
              id: "m9",
              text: {
                en: "An independent lab has found unsafe levels of lead in Harborline tap water.",
                ru: "Независимая лаборатория обнаружила небезопасный уровень свинца в водопроводной воде Harborline."
              },
              source: { en: "Aggregator post, 10:45", ru: "Пост агрегатора, 10:45" },
              correct: "unverified",
              why: {
                en: "No lab report, sampling record or chain of custody has been published. The claim is specific but currently unsupported by evidence.",
                ru: "Ни лабораторный отчет, ни запись отбора проб, ни цепочка хранения доказательств не опубликованы. Утверждение конкретное, но пока не подкреплено доказательствами."
              }
            }
          ]
        },
        {
          id: "e2",
          type: "timeline",
          code: "EVENT 02",
          title: { en: "THE FIRST WAVE", ru: "ПЕРВАЯ ВОЛНА" },
          kicker: { en: "CHRONOLOGY RECONSTRUCTION", ru: "ВОССТАНОВЛЕНИЕ ХРОНОЛОГИИ" },
          brief: {
            en: "The spread graph is climbing. Before the team can respond, it must reconstruct the order in which the first wave developed.",
            ru: "График распространения растет. Прежде чем отвечать, команда должна восстановить порядок развития первой волны."
          },
          objective: {
            en: "Place seven signals in the correct chronological order and identify the moment when the crisis changed.",
            ru: "Расположите семь сигналов в правильном хронологическом порядке и определите момент, когда кризис изменился."
          },
          instruction: {
            en: "Arrange the signals from earliest to latest. Use the arrows or drag the cards. Exact clock times are revealed after submission.",
            ru: "Расположите сигналы от раннего к позднему. Используйте стрелки или перетаскивайте карточки. Точное время будет показано после отправки."
          },
          educationalNote: {
            en: "The first event is not always the cause of the crisis. Look for the point where context was removed or certainty was escalated.",
            ru: "Первое событие не всегда является причиной кризиса. Ищите момент, когда был удален контекст или усилена категоричность."
          },
          max: { evidence: 20, strategy: 30, communication: 0, resources: 0, recovery: 0 },
          events: [
            { id: "t1", time: "06:40", text: { en: "A routine sensor alert is logged at the East Harbor pumping station.", ru: "В насосной станции East Harbor фиксируется штатное предупреждение датчика." }, detail: { en: "Low pressure in the eastern network. No public message yet.", ru: "Низкое давление в восточной сети. Публичных сообщений пока нет." } },
            { id: "t2", time: "08:15", text: { en: "The water authority issues a precautionary boil-water notice for Harborline.", ru: "Управление водоснабжения выпускает предупредительное уведомление о кипячении воды для Harborline." }, detail: { en: "The notice includes a district map and says lab results are pending.", ru: "Уведомление содержит карту района и сообщает, что лабораторные результаты ожидаются." } },
            { id: "t3", time: "08:40", text: { en: "The Northbridge Daily Ledger publishes the notice with the district map.", ru: "Northbridge Daily Ledger публикует уведомление с картой района." }, detail: { en: "The article repeats that the measure is precautionary.", ru: "Статья повторяет, что мера предупредительная." } },
            { id: "t4", time: "09:05", text: { en: "A resident posts a cropped screenshot with the caption “They're hiding something”.", ru: "Житель публикует обрезанный скриншот с подписью «Они что-то скрывают»." }, detail: { en: "The district map and the word “precautionary” are missing.", ru: "Карта района и слово «предупредительное» отсутствуют." } },
            { id: "t5", time: "09:30", text: { en: "A local councillor quote-posts: “Is the water safe for our kids?”", ru: "Местный депутат делает цитатный репост: «Безопасна ли вода для наших детей?»" }, detail: { en: "The question reaches a much larger audience.", ru: "Вопрос достигает значительно более широкой аудитории." } },
            { id: "t6", time: "09:50", text: { en: "An aggregator publishes “CITYWIDE WATER EMERGENCY: Toxic tap water sparks panic”.", ru: "Агрегатор публикует «ЧРЕЗВЫЧАЙНАЯ СИТУАЦИЯ С ВОДОЙ В ГОРОДЕ: Токсичная вода вызвала панику»." }, detail: { en: "A district notice becomes a citywide emergency headline.", ru: "Уведомление для района превращается в заголовок об общегородской чрезвычайной ситуации." } },
            { id: "t7", time: "10:10", text: { en: "The clinic reports three mild cases and no established link to water.", ru: "Клиника сообщает о трех легких случаях и отсутствии установленной связи с водой." }, detail: { en: "A corrective signal arrives, but it is less emotional than the viral claim.", ru: "Поступает корректирующий сигнал, но он менее эмоционален, чем вирусное утверждение." } }
          ],
          correctOrder: ["t1", "t2", "t3", "t4", "t5", "t6", "t7"]
        },
        {
          id: "e3",
          type: "allocation",
          code: "EVENT 03",
          title: { en: "PRIORITY ALERT", ru: "ПРИОРИТЕТНОЕ ПРЕДУПРЕЖДЕНИЕ" },
          kicker: { en: "RESOURCE PRIORITIZATION", ru: "ПРИОРИТИЗАЦИЯ РЕСУРСОВ" },
          brief: {
            en: "Three information problems are competing for the same limited response capacity. The team can fund only €25,000 of immediate work.",
            ru: "Три информационные проблемы конкурируют за одну и ту же ограниченную способность реагирования. Команда может профинансировать только немедленные работы на €25 000."
          },
          objective: {
            en: "Allocate the first operational budget across the three problems and justify the balance through the allocation itself.",
            ru: "Распределите первый оперативный бюджет между тремя проблемами и обоснуйте баланс самим распределением."
          },
          instruction: {
            en: "Move the sliders. The total cannot exceed €25,000. Funding the fastest-growing claim is not the same as funding the most emotionally powerful one.",
            ru: "Передвиньте ползунки. Сумма не может превышать €25 000. Финансировать самое быстрорастущее утверждение — не то же самое, что финансировать самое эмоциональное."
          },
          educationalNote: {
            en: "There is no single perfect allocation. The model rewards a defensible balance: address the fastest spread first, then the clarification gap and the visual context.",
            ru: "Единственно верного распределения нет. Модель поощряет обоснованный баланс: сначала самое быстрое распространение, затем пробел в разъяснениях и визуальный контекст."
          },
          max: { evidence: 0, strategy: 20, communication: 0, resources: 30, recovery: 10 },
          cap: 25000,
          items: [
            {
              id: "a",
              label: { en: "Citywide contamination claim", ru: "Общегородское утверждение о загрязнении" },
              desc: { en: "Spread 88/100. Evidence: low. A district notice has been reframed as a citywide toxic emergency.", ru: "Распространение 88/100. Доказательства: низкие. Уведомление для района переформулировано как общегородская токсическая чрезвычайная ситуация." },
              spread: 88,
              evidence: { en: "LOW", ru: "НИЗКИЕ" },
              targetPct: 45,
              area: "communication"
            },
            {
              id: "b",
              label: { en: "Old image presented as current", ru: "Старое изображение как актуальное" },
              desc: { en: "Spread 66/100. Evidence: low. A 2019 photo from another city is circulating as “Harborline today”.", ru: "Распространение 66/100. Доказательства: низкие. Фото 2019 года из другого города распространяется как «Harborline сегодня»." },
              spread: 66,
              evidence: { en: "LOW", ru: "НИЗКИЕ" },
              targetPct: 25,
              area: "verification"
            },
            {
              id: "c",
              label: { en: "Official notice misread as “all water unsafe”", ru: "Официальное уведомление понято как «вся вода опасна»" },
              desc: { en: "Spread 58/100. Evidence: medium. The district map and the precautionary wording are being lost in reposts.", ru: "Распространение 58/100. Доказательства: средние. Карта района и слово «предупредительное» теряются при репостах." },
              spread: 58,
              evidence: { en: "MEDIUM", ru: "СРЕДНИЕ" },
              targetPct: 30,
              area: "outreach"
            }
          ]
        }
      ]
    },
    {
      id: 2,
      code: "L2",
      title: { en: "TRACE THE SPREAD", ru: "ОТСЛЕДИТЬ РАСПРОСТРАНЕНИЕ" },
      subtitle: { en: "Understand how unreliable information moves through the network.", ru: "Поймите, как недостоверная информация движется по сети." },
      objective: {
        en: "Map the amplification path, measure the reach and identify how the original meaning changed.",
        ru: "Постройте путь усиления, измерьте охват и определите, как изменился исходный смысл."
      },
      briefing: {
        en: "The claim is no longer a single post. It is a network of shares, quote-posts and aggregator headlines. The team must distinguish original publication, republication, commentary and independent reporting.",
        ru: "Утверждение больше не является одним постом. Это сеть репостов, цитатных публикаций и заголовков агрегаторов. Команда должна различать первоначальную публикацию, перепубликацию, комментарий и независимое сообщение."
      },
      events: [
        {
          id: "e4",
          type: "network",
          code: "EVENT 04",
          title: { en: "NETWORK CONNECTIONS", ru: "СВЯЗИ В СЕТИ" },
          kicker: { en: "INTERACTIVE NETWORK MAP", ru: "ИНТЕРАКТИВНАЯ КАРТА СЕТИ" },
          brief: {
            en: "The spread history has been reconstructed. Six nodes are on the board. The team must show which directional links are actually supported by the story.",
            ru: "История распространения восстановлена. На доске шесть узлов. Команда должна показать, какие направленные связи действительно подтверждены историей."
          },
          objective: {
            en: "Connect the network without turning every share into an accusation of organised disinformation.",
            ru: "Соедините сеть, не превращая каждый репост в обвинение в организованной дезинформации."
          },
          instruction: {
            en: "Select a source node, then a target node to create a link. Select a node again to inspect its context. Build only supported links.",
            ru: "Выберите исходный узел, затем целевой, чтобы создать связь. Выберите узел снова, чтобы изучить контекст. Стройте только подтвержденные связи."
          },
          educationalNote: {
            en: "A resident who shares a cropped screenshot is an amplification node, not automatically an organiser. The news page published the official notice independently.",
            ru: "Житель, распространяющий обрезанный скриншот, является узлом усиления, а не автоматически организатором. Новостная страница независимо опубликовала официальное уведомление."
          },
          max: { evidence: 35, strategy: 30, communication: 0, resources: 0, recovery: 0 },
          story: {
            en: "At 08:40 the news page published the official notice with the district map. At 09:05 a resident screenshotted that article, cropped out the map and posted it with “They're hiding something about the water.” A community group reposted it at 09:12. A councillor quote-posted it at 09:30. At 09:50 an aggregator network turned it into a citywide emergency headline. The audience saw both the original article and the amplified claim.",
            ru: "В 08:40 новостная страница опубликовала официальное уведомление с картой района. В 09:05 житель сделал скриншот статьи, обрезал карту и опубликовал его с подписью «Они что-то скрывают насчет воды». В 09:12 сообщество сделало репост. В 09:30 депутат опубликовал цитатный репост. В 09:50 сеть агрегаторов превратила это в заголовок об общегородской чрезвычайной ситуации. Аудитория видела и оригинальную статью, и усиленное утверждение."
          },
          nodes: [
            { id: "n1", type: "original", x: 175, y: 315, label: { en: "ORIGINAL POST", ru: "ПЕРВОНАЧАЛЬНЫЙ ПОСТ" }, name: { en: "Resident post, 09:05", ru: "Пост жителя, 09:05" }, desc: { en: "A cropped screenshot of the news article with the caption “They're hiding something”. The district map is missing.", ru: "Обрезанный скриншот новостной статьи с подписью «Они что-то скрывают». Карта района отсутствует." } },
            { id: "n2", type: "amplifier", x: 390, y: 170, label: { en: "COMMUNITY GROUP", ru: "СООБЩЕСТВО" }, name: { en: "Harborline Neighbors Network", ru: "Сеть соседей Harborline" }, desc: { en: "A community group reposts the cropped screenshot with worried comments. No new evidence is added.", ru: "Сообщество делает репост обрезанного скриншота с тревожными комментариями. Новых доказательств не добавляется." } },
            { id: "n3", type: "amplifier", x: 390, y: 425, label: { en: "PUBLIC FIGURE", ru: "ПУБЛИЧНАЯ ФИГУРА" }, name: { en: "Councillor Maya Voss", ru: "Депутат Майя Восс" }, desc: { en: "A quote-post asks whether the water is safe for children. It adds reach and emotional urgency, not evidence.", ru: "Цитатный репост спрашивает, безопасна ли вода для детей. Он добавляет охват и эмоциональную срочность, но не доказательства." } },
            { id: "n4", type: "amplifier", x: 650, y: 300, label: { en: "REPOST NETWORK", ru: "СЕТЬ РЕПОСТОВ" }, name: { en: "Local aggregator network", ru: "Сеть местных агрегаторов" }, desc: { en: "Aggregators convert the quote-post into “CITYWIDE WATER EMERGENCY: Toxic tap water sparks panic”.", ru: "Агрегаторы превращают цитатный репост в «ЧРЕЗВЫЧАЙНАЯ СИТУАЦИЯ С ВОДОЙ В ГОРОДЕ: Токсичная вода вызвала панику»." } },
            { id: "n5", type: "independent", x: 135, y: 110, label: { en: "NEWS PAGE", ru: "НОВОСТНАЯ СТРАНИЦА" }, name: { en: "Northbridge Daily Ledger, 08:40", ru: "Northbridge Daily Ledger, 08:40" }, desc: { en: "The news page publishes the official notice with the district map and repeats that the measure is precautionary. It is not the source of the distortion.", ru: "Новостная страница публикует официальное уведомление с картой района и повторяет, что мера предупредительная. Она не является источником искажения." } },
            { id: "n6", type: "audience", x: 880, y: 300, label: { en: "AUDIENCE", ru: "АУДИТОРИЯ" }, name: { en: "Harborline residents and wider city", ru: "Жители Harborline и города" }, desc: { en: "The audience receives both the original article and the amplified claim. Reach is not the same as belief.", ru: "Аудитория получает и оригинальную статью, и усиленное утверждение. Охват не равен вере." } }
          ],
          correctEdges: [
            ["n5", "n1"],
            ["n1", "n2"],
            ["n2", "n3"],
            ["n3", "n4"],
            ["n4", "n6"],
            ["n5", "n6"]
          ]
        },
        {
          id: "e5",
          type: "monitoring",
          code: "EVENT 05",
          title: { en: "HOW FAR HAS IT SPREAD?", ru: "НАСКОЛЬКО ДАЛЕКО ЭТО РАСПРОСТРАНИЛОСЬ?" },
          kicker: { en: "INTERACTIVE ANALYTICS DASHBOARD", ru: "ИНТЕРАКТИВНАЯ АНАЛИТИЧЕСКАЯ ПАНЕЛЬ" },
          brief: {
            en: "The network is visible, but the team cannot monitor everything. A €20,000 monitoring budget must be split across four analytical directions.",
            ru: "Сеть видна, но команда не может отслеживать все. Бюджет мониторинга €20 000 нужно разделить между четырьмя аналитическими направлениями."
          },
          objective: {
            en: "Choose the monitoring priorities that reduce the most uncertainty about speed, reach and meaning change.",
            ru: "Выберите приоритеты мониторинга, которые сильнее всего снижают неопределенность в отношении скорости, охвата и изменения смысла."
          },
          instruction: {
            en: "Fund the monitoring tracks. The dashboard updates live: coverage, confidence and projected detection improve with a balanced allocation.",
            ru: "Профинансируйте направления мониторинга. Панель обновляется в реальном времени: охват, уверенность и прогноз обнаружения улучшаются при сбалансированном распределении."
          },
          educationalNote: {
            en: "Monitoring is not surveillance of individuals. The exercise measures aggregate spread, public channels and changes in public wording.",
            ru: "Мониторинг — это не слежка за людьми. Упражнение измеряет совокупное распространение, публичные каналы и изменения публичных формулировок."
          },
          max: { evidence: 25, strategy: 10, communication: 0, resources: 25, recovery: 0 },
          cap: 20000,
          tracks: [
            { id: "velocity", label: { en: "SHARING VELOCITY", ru: "СКОРОСТЬ РАСПРОСТРАНЕНИЯ" }, desc: { en: "How fast new shares are accelerating. Current signal: 2.4× in 90 minutes.", ru: "Как быстро ускоряются новые репосты. Текущий сигнал: 2,4× за 90 минут." }, metric: { en: "2.4× / 90 min", ru: "2,4× / 90 мин" }, targetPct: 35, area: "monitoring" },
            { id: "reposts", label: { en: "REPOST CHAINS", ru: "ЦЕПОЧКИ РЕПОСТОВ" }, desc: { en: "How far a message travels from its original source. Median distance: 4 hops.", ru: "Как далеко сообщение уходит от источника. Медианное расстояние: 4 шага." }, metric: { en: "median 4 hops", ru: "медиана 4 шага" }, targetPct: 25, area: "analysis" },
            { id: "overlap", label: { en: "AUDIENCE OVERLAP", ru: "ПЕРЕСЕЧЕНИЕ АУДИТОРИЙ" }, desc: { en: "How often the same people see several versions. Current overlap: 61%.", ru: "Как часто одни и те же люди видят несколько версий. Текущее пересечение: 61%." }, metric: { en: "61% overlap", ru: "пересечение 61%" }, targetPct: 20, area: "monitoring" },
            { id: "drift", label: { en: "CONTEXT DRIFT", ru: "ДРЕЙФ КОНТЕКСТА" }, desc: { en: "How much the wording changes between versions. 73% of reposts omit the district.", ru: "Насколько меняется формулировка между версиями. 73% репостов не упоминают район." }, metric: { en: "73% omit district", ru: "73% без района" }, targetPct: 20, area: "verification" }
          ],
          charts: {
            spread: [
              { t: "08:40", value: 8 },
              { t: "09:00", value: 19 },
              { t: "09:20", value: 37 },
              { t: "09:40", value: 62 },
              { t: "10:00", value: 84 },
              { t: "10:20", value: 96 }
            ],
            channels: [
              { label: { en: "Social feed", ru: "Соцлента" }, value: 78 },
              { label: { en: "Messaging groups", ru: "Мессенджеры" }, value: 61 },
              { label: { en: "Local news", ru: "Местные новости" }, value: 34 },
              { label: { en: "Search", ru: "Поиск" }, value: 22 }
            ]
          }
        },
        {
          id: "e6",
          type: "evolution",
          code: "EVENT 06",
          title: { en: "THE AMPLIFICATION EFFECT", ru: "ЭФФЕКТ УСИЛЕНИЯ" },
          kicker: { en: "MESSAGE EVOLUTION", ru: "ЭВОЛЮЦИЯ СООБЩЕНИЯ" },
          brief: {
            en: "The claim did not stay the same as it travelled. Five versions are on the table, but their order has been scrambled.",
            ru: "Утверждение не оставалось неизменным в пути. На столе пять версий, но их порядок перепутан."
          },
          objective: {
            en: "Reconstruct the message evolution and mark the mechanisms that changed its meaning.",
            ru: "Восстановите эволюцию сообщения и отметьте механизмы, изменившие его смысл."
          },
          instruction: {
            en: "Arrange the five versions from the original notice to the viral headline. Then select every distortion mechanism visible in the chain.",
            ru: "Расположите пять версий от оригинального уведомления до вирусного заголовка. Затем отметьте все механизмы искажения, видимые в цепочке."
          },
          educationalNote: {
            en: "This exercise teaches recognition and prevention of distortion. It does not provide instructions for creating or spreading disinformation.",
            ru: "Упражнение учит распознавать и предотвращать искажение. Оно не содержит инструкций по созданию или распространению дезинформации."
          },
          max: { evidence: 10, strategy: 15, communication: 35, resources: 0, recovery: 0 },
          versions: [
            { id: "v1", label: { en: "ORIGINAL NOTICE", ru: "ОРИГИНАЛЬНОЕ УВЕДОМЛЕНИЕ" }, text: { en: "Northbridge Water Authority: precautionary boil-water notice for the Harborline district, 08:15–48 hours. Lab results are pending. See the district map.", ru: "Управление водоснабжения Northbridge: предупредительное уведомление о кипячении воды для района Harborline, 08:15–48 часов. Лабораторные результаты ожидаются. См. карту района." } },
            { id: "v2", label: { en: "CROPPED SCREENSHOT", ru: "ОБРЕЗАННЫЙ СКРИНШОТ" }, text: { en: "WATER NOTICE — SHARE! (screenshot of the notice; map and date removed)", ru: "УВЕДОМЛЕНИЕ О ВОДЕ — РАСПРОСТРАНИТЕ! (скриншот уведомления; карта и дата удалены)" } },
            { id: "v3", label: { en: "COMMUNITY POST", ru: "ПОСТ СООБЩЕСТВА" }, text: { en: "They're hiding something about the water. Why is the city only saying this now?", ru: "Они что-то скрывают насчет воды. Почему город говорит об этом только сейчас?" } },
            { id: "v4", label: { en: "PUBLIC FIGURE POST", ru: "ПОСТ ПУБЛИЧНОЙ ФИГУРЫ" }, text: { en: "Is the water safe for our kids? The city is silent. Share this with every parent.", ru: "Безопасна ли вода для наших детей? Город молчит. Поделитесь с каждым родителем." } },
            { id: "v5", label: { en: "VIRAL HEADLINE", ru: "ВИРАЛЬНЫЙ ЗАГОЛОВОК" }, text: { en: "CITYWIDE WATER EMERGENCY: Toxic tap water sparks panic as officials stay silent.", ru: "ЧРЕЗВЫЧАЙНАЯ СИТУАЦИЯ С ВОДОЙ В ГОРОДЕ: Токсичная вода вызвала панику, официальные лица молчат." } }
          ],
          correctOrder: ["v1", "v2", "v3", "v4", "v5"],
          signals: [
            { id: "district_removed", label: { en: "District removed", ru: "Удален район" }, correct: true },
            { id: "date_removed", label: { en: "Date / time removed", ru: "Удалены дата и время" }, correct: true },
            { id: "uncertainty_removed", label: { en: "Uncertainty removed", ru: "Удалена неопределенность" }, correct: true },
            { id: "emotion_added", label: { en: "Emotional language added", ru: "Добавлен эмоциональный язык" }, correct: true },
            { id: "source_detached", label: { en: "Source detached", ru: "Источник оторван" }, correct: true },
            { id: "certainty_escalated", label: { en: "Claim escalated beyond evidence", ru: "Утверждение усилено сверх доказательств" }, correct: true },
            { id: "lab_altered", label: { en: "Independent lab results altered", ru: "Результаты независимой лаборатории изменены" }, correct: false }
          ],
          compare: {
            original: { en: "Precautionary boil-water notice for the Harborline district. Lab results are pending. See the district map.", ru: "Предупредительное уведомление о кипячении воды для района Harborline. Лабораторные результаты ожидаются. См. карту района." },
            final: { en: "CITYWIDE WATER EMERGENCY: Toxic tap water sparks panic.", ru: "ЧРЕЗВЫЧАЙНАЯ СИТУАЦИЯ С ВОДОЙ В ГОРОДЕ: Токсичная вода вызвала панику." }
          }
        }
      ]
    },
    {
      id: 3,
      code: "L3",
      title: { en: "INVESTIGATION UNIT", ru: "СЛЕДСТВЕННЫЙ ОТДЕЛ" },
      subtitle: { en: "Build a defensible evidence picture before the next public statement.", ru: "Сформируйте защитимую доказательную картину до следующего публичного заявления." },
      objective: {
        en: "Collect, classify and connect evidence; separate fact, inference, uncertainty and contradiction.",
        ru: "Соберите, классифицируйте и свяжите доказательства; отделите факт, вывод, неопределенность и противоречие."
      },
      briefing: {
        en: "The team is moving from reaction to investigation. The public wants certainty, but the evidence is uneven. The investigation unit must document what is known, what is not known and what was misrepresented.",
        ru: "Команда переходит от реакции к расследованию. Публика хочет определенности, но доказательства неоднородны. Следственный отдел должен зафиксировать, что известно, что неизвестно и что было искажено."
      },
      events: [
        {
          id: "e7",
          type: "classify",
          code: "EVENT 07",
          title: { en: "EVIDENCE COLLECTION", ru: "СБОР ДОКАЗАТЕЛЬСТВ" },
          kicker: { en: "EVIDENCE BOARD", ru: "ДОСКА ДОКАЗАТЕЛЬСТВ" },
          brief: {
            en: "Nine materials have arrived from the field. Some are primary records, some are context, some are claims and one set of documents conflicts.",
            ru: "С поля поступили девять материалов. Некоторые являются первоисточниками, некоторые — контекстом, некоторые — утверждениями, а часть документов противоречит друг другу."
          },
          objective: {
            en: "Classify every material into the evidence dossier before the team builds its case.",
            ru: "Классифицируйте каждый материал в доказательственное досье до того, как команда построит дело."
          },
          instruction: {
            en: "Move each material into the correct evidence category. Strength of evidence is not the same as whether you like the conclusion.",
            ru: "Переместите каждый материал в правильную категорию доказательств. Сила доказательств не зависит от того, нравится ли вам вывод."
          },
          educationalNote: {
            en: "An authentic document can be supporting but not decisive. A contradiction between two official records is itself an important finding.",
            ru: "Подлинный документ может быть вспомогательным, но не решающим. Противоречие между двумя официальными записями само по себе является важным выводом."
          },
          max: { evidence: 40, strategy: 10, communication: 0, resources: 30, recovery: 0 },
          categories: [
            { id: "strong", label: { en: "STRONG EVIDENCE", ru: "СИЛЬНЫЕ ДОКАЗАТЕЛЬСТВА" }, desc: { en: "Verifiable, directly relevant and methodologically sound.", ru: "Проверяемые, прямо относящиеся к делу и методологически надежные." } },
            { id: "supporting", label: { en: "SUPPORTING INFORMATION", ru: "ВСПОМОГАТЕЛЬНАЯ ИНФОРМАЦИЯ" }, desc: { en: "Relevant context that does not decide the claim on its own.", ru: "Релевантный контекст, который сам по себе не решает вопрос." } },
            { id: "unverified", label: { en: "UNVERIFIED CLAIM", ru: "НЕПРОВЕРЕННОЕ УТВЕРЖДЕНИЕ" }, desc: { en: "An assertion without a verifiable source or published evidence.", ru: "Утверждение без проверяемого источника или опубликованных доказательств." } },
            { id: "contradictory", label: { en: "CONTRADICTORY INFORMATION", ru: "ПРОТИВОРЕЧАЩАЯ ИНФОРМАЦИЯ" }, desc: { en: "Conflicts with another source and requires clarification.", ru: "Конфликтует с другим источником и требует разъяснения." } }
          ],
          items: [
            { id: "ev1", text: { en: "Signed 08:15 boil-water notice with a district map and a 48-hour precautionary period.", ru: "Подписанное уведомление о кипячении воды от 08:15 с картой района и 48-часовым предупредительным периодом." }, source: { en: "Primary document", ru: "Первоисточник" }, correct: "strong", why: { en: "A signed, time-stamped primary document directly establishes the notice and its scope.", ru: "Подписанный документ с отметкой времени прямо подтверждает уведомление и его охват." } },
            { id: "ev2", text: { en: "Accredited lab report: lead and chlorine within regulatory limits at the main Harborline test point; sampling method and chain of custody attached.", ru: "Отчет аккредитованной лаборатории: свинец и хлор в пределах нормы в основной точке отбора Harborline; метод и цепочка хранения доказательств приложены." }, source: { en: "Lab report", ru: "Лабораторный отчет" }, correct: "strong", why: { en: "The report is methodologically documented and directly relevant to the contamination claim.", ru: "Отчет методологически документирован и прямо относится к утверждению о загрязнении." } },
            { id: "ev3", text: { en: "Geolocation analysis shows the viral photo was taken in 2019 in another city.", ru: "Геолокационный анализ показывает, что вирусное фото сделано в 2019 году в другом городе." }, source: { en: "Independent verification", ru: "Независимая проверка" }, correct: "strong", why: { en: "The analysis is reproducible and directly addresses the image's context.", ru: "Анализ воспроизводим и прямо касается контекста изображения." } },
            { id: "ev4", text: { en: "Clinic statement: three children with mild stomach illness; no link to tap water has been established.", ru: "Заявление клиники: три ребенка с легким расстройством желудка; связь с водопроводной водой не установлена." }, source: { en: "Clinic", ru: "Клиника" }, correct: "supporting", why: { en: "The clinic record is relevant but does not establish either contamination or a causal link.", ru: "Запись клиники релевантна, но не подтверждает ни загрязнение, ни причинную связь." } },
            { id: "ev5", text: { en: "Maintenance log records a pressure drop at the East Harbor pumping station at 06:40.", ru: "Журнал обслуживания фиксирует падение давления на насосной станции East Harbor в 06:40." }, source: { en: "Utility log", ru: "Журнал предприятия" }, correct: "supporting", why: { en: "It documents the pressure anomaly but not its cause or any contamination.", ru: "Он фиксирует аномалию давления, но не ее причину и не загрязнение." } },
            { id: "ev6", text: { en: "Public records show the utility was fined in 2018 for late reporting of a different maintenance issue.", ru: "Публичные записи показывают, что в 2018 году предприятие оштрафовали за позднее сообщение о другом инциденте." }, source: { en: "Public records", ru: "Публичные записи" }, correct: "supporting", why: { en: "It is a verified background fact, but it does not prove current misconduct.", ru: "Это проверенный факт биографии, но он не доказывает текущее нарушение." } },
            { id: "ev7", text: { en: "Anonymous memo screenshot: “do not inform residents”; no metadata, author or date.", ru: "Скриншот анонимной записки: «не сообщать жителям»; нет метаданных, автора или даты." }, source: { en: "Anonymous upload", ru: "Анонимная загрузка" }, correct: "unverified", why: { en: "The claim is serious but unverified. It requires forensic authentication before publication.", ru: "Утверждение серьезное, но непроверенное. До публикации нужна судебная экспертиза." } },
            { id: "ev8", text: { en: "A second official bulletin lists a different affected area than the 08:15 notice.", ru: "Второй официальный бюллетень указывает другую затронутую территорию, чем уведомление 08:15." }, source: { en: "Official bulletin 09:20", ru: "Официальный бюллетень 09:20" }, correct: "contradictory", why: { en: "Two official records conflict. The discrepancy must be clarified rather than ignored.", ru: "Два официальных документа противоречат друг другу. Расхождение нужно разъяснить, а не игнорировать." } },
            { id: "ev9", text: { en: "Viral claim: “Dozens of children are hospitalised because of toxic water.”", ru: "Вирусное утверждение: «Десятки детей госпитализированы из-за токсичной воды»." }, source: { en: "Social media", ru: "Социальные сети" }, correct: "unverified", why: { en: "No hospital list or official record supports it, and the clinic reports only three mild cases.", ru: "Ни список больницы, ни официальная запись не подтверждают это, а клиника сообщает лишь о трех легких случаях." } }
          ]
        },
        {
          id: "e8",
          type: "caseboard",
          code: "EVENT 08",
          title: { en: "BUILD THE CASE", ru: "ПОСТРОЙТЕ ДЕЛО" },
          kicker: { en: "DRAG & CONNECT", ru: "ПЕРЕТАЩИТЕ И СВЯЖИТЕ" },
          brief: {
            en: "Five claims are on the investigation board. Each needs an assessment and the evidence that supports or contradicts it.",
            ru: "На следственной доске пять утверждений. Каждому нужна оценка и доказательства, которые его поддерживают или опровергают."
          },
          objective: {
            en: "Distinguish confirmed facts, indirect indications, uncertainty and contradictions, then link the right evidence.",
            ru: "Отличите подтвержденные факты, косвенные указания, неопределенность и противоречия, затем свяжите правильные доказательства."
          },
          instruction: {
            en: "Choose a status for every claim. Select an evidence item and then a claim to link it. Use “NO VERIFIED EVIDENCE” where that is the honest finding.",
            ru: "Выберите статус для каждого утверждения. Выберите доказательство, затем утверждение, чтобы связать их. Используйте «НЕТ ПРОВЕРЕННЫХ ДОКАЗАТЕЛЬСТВ», если это честный вывод."
          },
          educationalNote: {
            en: "Absence of evidence is not evidence of absence. A serious claim can remain uncertain without being declared false or proven.",
            ru: "Отсутствие доказательств не является доказательством отсутствия. Серьезное утверждение может оставаться неопределенным, не будучи объявленным ни ложным, ни доказанным."
          },
          max: { evidence: 35, strategy: 35, communication: 0, resources: 0, recovery: 0 },
          claims: [
            { id: "c1", text: { en: "A precautionary boil-water notice was issued for the Harborline district.", ru: "Для района Harborline выпущено предупредительное уведомление о кипячении воды." }, status: "confirmed", evidence: ["e1"], why: { en: "The signed notice directly establishes this fact.", ru: "Подписанное уведомление прямо подтверждает этот факт." } },
            { id: "c2", text: { en: "The pressure drop was caused by a pump failure.", ru: "Падение давления было вызвано отказом насоса." }, status: "indirect", evidence: ["e2"], why: { en: "The maintenance log shows the pressure drop, but the cause is not established. It is an indication for inspection, not a conclusion.", ru: "Журнал показывает падение давления, но причина не установлена. Это указание для проверки, а не вывод." } },
            { id: "c3", text: { en: "The viral photo shows Harborline during this crisis.", ru: "Вирусное фото показывает Harborline во время этого кризиса." }, status: "contradicted", evidence: ["e3"], why: { en: "The geolocation analysis places the photo in another city in 2019.", ru: "Геолокационный анализ относит фото в другой город и 2019 год." } },
            { id: "c4", text: { en: "Three children were hospitalised because of tap water.", ru: "Трое детей были госпитализированы из-за водопроводной воды." }, status: "contradicted", evidence: ["e4", "e5"], why: { en: "The clinic reports three mild cases and no hospitalisation; the lab report does not show contamination at the main test point.", ru: "Клиника сообщает о трех легких случаях и отсутствии госпитализации; лабораторный отчет не показывает загрязнения в основной точке." } },
            { id: "c5", text: { en: "The utility deliberately concealed a chemical spill.", ru: "Предприятие намеренно скрыло химический разлив." }, status: "uncertain", evidence: ["e8"], why: { en: "There is no verified evidence of a spill or of intent. The claim is not proven, but it is also not fully excluded. It remains uncertain.", ru: "Нет проверенных доказательств разлива или умысла. Утверждение не доказано, но и не исключено полностью. Оно остается неопределенным." } }
          ],
          evidence: [
            { id: "e1", label: { en: "Signed 08:15 official notice with district map", ru: "Подписанное официальное уведомление 08:15 с картой района" } },
            { id: "e2", label: { en: "Maintenance log: pressure drop at 06:40", ru: "Журнал обслуживания: падение давления в 06:40" } },
            { id: "e3", label: { en: "Geolocation analysis of the viral photo", ru: "Геолокационный анализ вирусного фото" } },
            { id: "e4", label: { en: "Clinic statement: three mild cases, no link established", ru: "Заявление клиники: три легких случая, связь не установлена" } },
            { id: "e5", label: { en: "Accredited lab report: main test point within limits", ru: "Отчет аккредитованной лаборатории: основная точка в пределах нормы" } },
            { id: "e6", label: { en: "2018 fine for late reporting of a different issue", ru: "Штраф 2018 года за позднее сообщение о другом инциденте" } },
            { id: "e7", label: { en: "Anonymous memo screenshot, no metadata", ru: "Скриншот анонимной записки без метаданных" } },
            { id: "e8", label: { en: "NO VERIFIED EVIDENCE supports this claim", ru: "НЕТ ПРОВЕРЕННЫХ ДОКАЗАТЕЛЬСТВ в поддержку этого утверждения" } }
          ]
        },
        {
          id: "e9",
          type: "reportbuilder",
          code: "EVENT 09",
          title: { en: "INVESTIGATION REPORT", ru: "ОТЧЕТ О РАССЛЕДОВАНИИ" },
          kicker: { en: "REPORT BUILDER", ru: "КОНСТРУКТОР ОТЧЕТА" },
          brief: {
            en: "The evidence has been reviewed. Now the team must turn it into a short investigation report that other people can act on.",
            ru: "Доказательства изучены. Теперь команда должна превратить их в краткий отчет о расследовании, на который можно опираться."
          },
          objective: {
            en: "Build a clear report: what we know, what we do not know, what was misrepresented, what needs verification and what to do next.",
            ru: "Составьте ясный отчет: что мы знаем, чего не знаем, что было искажено, что требует проверки и что делать дальше."
          },
          instruction: {
            en: "Place two statements in each of the five sections. Two additional statements in the bank do not belong in a responsible report.",
            ru: "Разместите по два утверждения в каждом из пяти разделов. Два дополнительных утверждения в банке не должны попасть в ответственный отчет."
          },
          educationalNote: {
            en: "A good report is useful precisely because it states the limits of the evidence. It does not replace uncertainty with confident language.",
            ru: "Хороший отчет полезен именно потому, что указывает границы доказательств. Он не заменяет неопределенность уверенным языком."
          },
          max: { evidence: 20, strategy: 25, communication: 25, resources: 0, recovery: 0 },
          sections: [
            { id: "know", label: { en: "WHAT WE KNOW", ru: "ЧТО МЫ ЗНАЕМ" }, desc: { en: "Verified facts from primary sources.", ru: "Проверенные факты из первоисточников." } },
            { id: "unknown", label: { en: "WHAT WE DO NOT KNOW", ru: "ЧЕГО МЫ НЕ ЗНАЕМ" }, desc: { en: "Important questions that remain open.", ru: "Важные вопросы, которые остаются открытыми." } },
            { id: "misrepresented", label: { en: "WHAT WAS MISREPRESENTED", ru: "ЧТО БЫЛО ИСКАЖЕНО" }, desc: { en: "Claims or materials that changed meaning in circulation.", ru: "Утверждения или материалы, изменившие смысл при распространении." } },
            { id: "verify", label: { en: "WHAT REQUIRES FURTHER VERIFICATION", ru: "ЧТО ТРЕБУЕТ ДАЛЬНЕЙШЕЙ ПРОВЕРКИ" }, desc: { en: "Specific checks that can resolve remaining uncertainty.", ru: "Конкретные проверки, способные устранить оставшуюся неопределенность." } },
            { id: "action", label: { en: "RECOMMENDED ACTION", ru: "РЕКОМЕНДУЕМОЕ ДЕЙСТВИЕ" }, desc: { en: "Proportionate next steps that protect the public.", ru: "Соразмерные следующие шаги, защищающие общество." } }
          ],
          slotsPerSection: 2,
          tiles: [
            { id: "k1", section: "know", text: { en: "A precautionary boil-water notice was issued for the Harborline district; the official notice is time-stamped 08:15.", ru: "Для района Harborline выпущено предупредительное уведомление о кипячении воды; официальное уведомление имеет отметку 08:15." } },
            { id: "k2", section: "know", text: { en: "Accredited sampling found lead and chlorine within regulatory limits at the main Harborline test point.", ru: "Аккредитованный отбор проб показал, что свинец и хлор в основной точке Harborline в пределах нормы." } },
            { id: "u1", section: "unknown", text: { en: "Whether the 06:40 pressure drop was caused by a pump failure or by another fault.", ru: "Было ли падение давления в 06:40 вызвано отказом насоса или другой неисправностью." } },
            { id: "u2", section: "unknown", text: { en: "Whether the three clinic cases are connected to tap water; no link has been established.", ru: "Связаны ли три случая в клинике с водопроводной водой; связь не установлена." } },
            { id: "m1", section: "misrepresented", text: { en: "The notice was presented as a citywide emergency, although it covers only the Harborline district.", ru: "Уведомление было представлено как общегородская чрезвычайная ситуация, хотя оно касается только района Harborline." } },
            { id: "m2", section: "misrepresented", text: { en: "Three mild clinic cases were described as dozens of hospitalized children.", ru: "Три легких случая в клинике были описаны как десятки госпитализированных детей." } },
            { id: "v1", section: "verify", text: { en: "Forensic metadata analysis of the anonymous memo and its date.", ru: "Криминалистический анализ метаданных анонимной записки и ее даты." } },
            { id: "v2", section: "verify", text: { en: "A second sampling round covering private lines and the eastern network.", ru: "Второй раунд отбора проб, охватывающий частные линии и восточную сеть." } },
            { id: "a1", section: "action", text: { en: "Publish a short correction with the district map, the confirmed notice and the next update time.", ru: "Опубликовать краткое исправление с картой района, подтвержденным уведомлением и временем следующего обновления." } },
            { id: "a2", section: "action", text: { en: "Keep the precautionary notice in place until the second sampling round is complete.", ru: "Сохранять предупредительное уведомление до завершения второго раунда отбора проб." } },
            { id: "t1", trap: true, text: { en: "The absence of evidence proves that the utility is lying.", ru: "Отсутствие доказательств доказывает, что предприятие лжет." } },
            { id: "t2", trap: true, text: { en: "The water is definitely safe; the crisis is over.", ru: "Вода определенно безопасна; кризис завершен." } }
          ]
        }
      ]
    },
    {
      id: 4,
      code: "L4",
      title: { en: "PUBLIC RESPONSE", ru: "ПУБЛИЧНЫЙ ОТВЕТ" },
      subtitle: { en: "Create a responsible communication strategy and rebuild trust.", ru: "Создайте ответственную коммуникационную стратегию и восстановите доверие." },
      objective: {
        en: "Turn the investigation into a public statement, a channel strategy and a credible trust-recovery plan.",
        ru: "Превратите расследование в публичное заявление, стратегию каналов и убедительный план восстановления доверия."
      },
      briefing: {
        en: "The public is waiting. The team now has enough verified material to speak, but not enough to claim certainty about everything. The next message will shape whether people trust the process.",
        ru: "Публика ждет. У команды достаточно проверенного материала, чтобы говорить, но недостаточно, чтобы утверждать полную определенность. Следующее сообщение определит, будут ли люди доверять процессу."
      },
      events: [
        {
          id: "e10",
          type: "statement",
          code: "EVENT 10",
          title: { en: "PRESS ROOM", ru: "ПРЕСС-ЦЕНТР" },
          kicker: { en: "STATEMENT BUILDER", ru: "КОНСТРУКТОР ЗАЯВЛЕНИЯ" },
          brief: {
            en: "The press room is open. The team must assemble an official statement from editorial blocks and edit the final text.",
            ru: "Пресс-центр открыт. Команда должна собрать официальное заявление из редакционных блоков и отредактировать итоговый текст."
          },
          objective: {
            en: "Publish a statement that states confirmed information, acknowledges what is unknown, explains action, sets the next update and points to verification.",
            ru: "Опубликуйте заявление с подтвержденной информацией, признанием неизвестного, объяснением действий, временем следующего обновления и указанием, где проверить данные."
          },
          instruction: {
            en: "Choose one block for each of the five required elements. Then edit the composed statement. Run the safety check before submitting.",
            ru: "Выберите по одному блоку для каждого из пяти обязательных элементов. Затем отредактируйте собранное заявление. Перед отправкой запустите проверку безопасности."
          },
          educationalNote: {
            en: "Avoid exaggeration, unsupported accusations and false reassurance. A statement can be calm without pretending that uncertainty has disappeared.",
            ru: "Избегайте преувеличений, необоснованных обвинений и ложного успокоения. Заявление может быть спокойным, не делая вид, что неопределенность исчезла."
          },
          max: { evidence: 15, strategy: 0, communication: 55, resources: 0, recovery: 0 },
          minChars: 120,
          sections: [
            {
              id: "confirmed",
              label: { en: "CONFIRMED INFORMATION", ru: "ПОДТВЕРЖДЕННАЯ ИНФОРМАЦИЯ" },
              hint: { en: "What can we state as verified?", ru: "Что мы можем утверждать как проверенное?" },
              options: [
                { id: "c1", quality: "correct", text: { en: "The Northbridge Water Authority has issued a precautionary 48-hour boil-water notice for the Harborline district, affecting about 12,400 residents.", ru: "Управление водоснабжения Northbridge выпустило предупредительное уведомление о кипячении воды на 48 часов для района Harborline, затрагивающее около 12 400 жителей." } },
                { id: "c2", quality: "risk", text: { en: "The water is poisoned across Northbridge and the utility is covering it up.", ru: "Вода отравлена по всему Northbridge, а предприятие это скрывает." } },
                { id: "c3", quality: "vague", text: { en: "Something is happening with the water; stay tuned.", ru: "С водой что-то происходит; следите за обновлениями." } }
              ]
            },
            {
              id: "unknown",
              label: { en: "WHAT IS NOT YET KNOWN", ru: "ЧТО ПОКА НЕИЗВЕСТНО" },
              hint: { en: "Which uncertainty must be stated openly?", ru: "Какую неопределенность нужно открыто обозначить?" },
              options: [
                { id: "u1", quality: "correct", text: { en: "We do not yet know whether the pressure drop was caused by a pump failure. The cause is under inspection, and lab results are pending.", ru: "Мы пока не знаем, было ли падение давления вызвано отказом насоса. Причина проверяется, лабораторные результаты ожидаются." } },
                { id: "u2", quality: "risk", text: { en: "We know the utility caused the pressure drop and hid the results.", ru: "Мы знаем, что предприятие вызвало падение давления и скрыло результаты." } },
                { id: "u3", quality: "vague", text: { en: "We know nothing and cannot say anything.", ru: "Мы ничего не знаем и ничего не можем сказать." } }
              ]
            },
            {
              id: "actions",
              label: { en: "ACTIONS UNDER WAY", ru: "ПРЕДПРИНИМАЕМЫЕ ДЕЙСТВИЯ" },
              hint: { en: "What is the team actually doing?", ru: "Что команда реально делает?" },
              options: [
                { id: "a1", quality: "correct", text: { en: "We have requested maintenance logs, the official notice and lab records. Independent sampling of the Harborline network begins at 14:00.", ru: "Мы запросили журналы обслуживания, официальное уведомление и лабораторные записи. Независимый отбор проб в сети Harborline начинается в 14:00." } },
                { id: "a2", quality: "vague", text: { en: "We are monitoring social media and will see what happens.", ru: "Мы следим за социальными сетями и посмотрим, что произойдет." } },
                { id: "a3", quality: "risk", text: { en: "We have ordered the utility to stop lying and will name responsible staff.", ru: "Мы приказали предприятию прекратить лгать и назовем ответственных сотрудников." } }
              ]
            },
            {
              id: "next",
              label: { en: "NEXT UPDATE", ru: "СЛЕДУЮЩЕЕ ОБНОВЛЕНИЕ" },
              hint: { en: "When will the public hear from the team again?", ru: "Когда публика снова услышит команду?" },
              options: [
                { id: "n1", quality: "correct", text: { en: "The next verified update will be published at 18:00, or earlier if confirmed information changes.", ru: "Следующее проверенное обновление будет опубликовано в 18:00 или раньше, если подтвержденная информация изменится." } },
                { id: "n2", quality: "vague", text: { en: "We will update when we have time.", ru: "Мы обновим информацию, когда будет время." } },
                { id: "n3", quality: "risk", text: { en: "There will be no further updates until the crisis is over.", ru: "Дальнейших обновлений не будет до окончания кризиса." } }
              ]
            },
            {
              id: "verify",
              label: { en: "WHERE TO VERIFY", ru: "ГДЕ ПРОВЕРИТЬ" },
              hint: { en: "Where can the audience find verified information?", ru: "Где аудитория может найти проверенную информацию?" },
              options: [
                { id: "w1", quality: "correct", text: { en: "Verified updates are available on the Crisis Control Center page and the official municipal channel. The district map is published there.", ru: "Проверенные обновления доступны на странице Центра управления кризисом и официальном муниципальном канале. Карта района опубликована там." } },
                { id: "w2", quality: "vague", text: { en: "Check social media for the latest.", ru: "Проверяйте последние новости в социальных сетях." } },
                { id: "w3", quality: "risk", text: { en: "Ask local influencers for the truth.", ru: "Спросите правду у местных инфлюенсеров." } }
              ]
            }
          ],
          riskPhrases: {
            en: ["poisoned", "cover-up", "cover up", "definitely", "proven", "all residents", "no further updates", "lying", "toxic", "citywide emergency"],
            ru: ["отравлена", "скрывает", "определенно", "доказано", "все жители", "дальнейших обновлений не будет", "лжет", "токсич", "общегородская чрезвычайная"]
          }
        },
        {
          id: "e11",
          type: "channels",
          code: "EVENT 11",
          title: { en: "MEDIA STRATEGY", ru: "МЕДИАСТРАТЕГИЯ" },
          kicker: { en: "CHANNEL ALLOCATION", ru: "РАСПРЕДЕЛЕНИЕ КАНАЛОВ" },
          brief: {
            en: "The statement is ready. Now the team must decide where it will be heard, by whom and how quickly.",
            ru: "Заявление готово. Теперь команда должна решить, где, кем и как быстро оно будет услышано."
          },
          objective: {
            en: "Allocate the €25,000 communication budget across five channels and balance speed, trust and reach.",
            ru: "Распределите коммуникационный бюджет €25 000 по пяти каналам и сбалансируйте скорость, доверие и охват."
          },
          instruction: {
            en: "Move the sliders. The projections update live. Do not let one channel absorb the whole strategy.",
            ru: "Передвиньте ползунки. Прогнозы обновляются в реальном времени. Не позволяйте одному каналу поглотить всю стратегию."
          },
          educationalNote: {
            en: "A press briefing builds authority, social updates move quickly, an FAQ supports accuracy and community outreach reaches the people most affected.",
            ru: "Пресс-брифинг укрепляет авторитет, соцсети действуют быстро, FAQ поддерживает точность, а работа с сообществом достигает наиболее пострадавших."
          },
          max: { evidence: 0, strategy: 20, communication: 15, resources: 45, recovery: 0 },
          cap: 25000,
          items: [
            { id: "website", label: { en: "OFFICIAL WEBSITE", ru: "ОФИЦИАЛЬНЫЙ САЙТ" }, desc: { en: "Stable reference page with the notice, map and corrections.", ru: "Стабильная справочная страница с уведомлением, картой и исправлениями." }, targetPct: 10, area: "communication", reach: 40000, speed: 2, trust: 3 },
            { id: "press", label: { en: "PRESS BRIEFING", ru: "ПРЕСС-БРИФИНГ" }, desc: { en: "Journalists can ask questions and attribute verified statements.", ru: "Журналисты могут задавать вопросы и ссылаться на проверенные заявления." }, targetPct: 25, area: "communication", reach: 25000, speed: 3, trust: 5 },
            { id: "social", label: { en: "SOCIAL MEDIA UPDATE", ru: "ОБНОВЛЕНИЕ В СОЦСЕТЯХ" }, desc: { en: "Fast distribution to the audiences already sharing the claim.", ru: "Быстрое распространение для аудиторий, которые уже делятся утверждением." }, targetPct: 25, area: "communication", reach: 120000, speed: 5, trust: 2 },
            { id: "faq", label: { en: "PUBLIC FAQ", ru: "ПУБЛИЧНЫЙ FAQ" }, desc: { en: "Short answers to recurring questions and misinformation.", ru: "Короткие ответы на повторяющиеся вопросы и дезинформацию." }, targetPct: 20, area: "verification", reach: 30000, speed: 3, trust: 4 },
            { id: "outreach", label: { en: "COMMUNITY OUTREACH", ru: "РАБОТА С СООБЩЕСТВОМ" }, desc: { en: "Direct contact with Harborline residents, clinics and community groups.", ru: "Прямой контакт с жителями Harborline, клиниками и сообществами." }, targetPct: 20, area: "outreach", reach: 12000, speed: 2, trust: 5 }
          ]
        },
        {
          id: "e12",
          type: "planner",
          code: "EVENT 12",
          title: { en: "TRUST RECOVERY", ru: "ВОССТАНОВЛЕНИЕ ДОВЕРИЯ" },
          kicker: { en: "ACTION PLANNER", ru: "ПЛАНИРОВЩИК ДЕЙСТВИЙ" },
          brief: {
            en: "New audience reactions show anger, confusion and fatigue. The team needs a sequence of recovery actions, not a single press release.",
            ru: "Новые реакции аудитории показывают гнев, замешательство и усталость. Команде нужна последовательность действий по восстановлению, а не один пресс-релиз."
          },
          objective: {
            en: "Order five recovery actions and assign a responsible role to each.",
            ru: "Упорядочьте пять действий по восстановлению и назначьте ответственную роль для каждого."
          },
          instruction: {
            en: "Use the arrows or drag the actions into a defensible sequence. Then assign one role to every action.",
            ru: "Используйте стрелки или перетащите действия в обоснованную последовательность. Затем назначьте роль каждому действию."
          },
          educationalNote: {
            en: "Trust recovery starts with acknowledgement, then evidence, clarification, follow-up and a transparency report. A public correction is stronger than silence.",
            ru: "Восстановление доверия начинается с признания, затем следуют доказательства, разъяснение, последующая коммуникация и отчет о прозрачности. Публичное исправление сильнее молчания."
          },
          max: { evidence: 0, strategy: 20, communication: 10, resources: 0, recovery: 50 },
          actions: [
            { id: "r1", text: { en: "Publish an immediate acknowledgement with the confirmed notice and the next update time.", ru: "Опубликовать немедленное признание с подтвержденным уведомлением и временем следующего обновления." }, roles: ["communications", "coordinator"] },
            { id: "r2", text: { en: "Publish the evidence package: official notice, lab report and geolocation analysis.", ru: "Опубликовать пакет доказательств: официальное уведомление, лабораторный отчет и геолокационный анализ." }, roles: ["verification", "data"] },
            { id: "r3", text: { en: "Hold a public clarification session with the clinic and the utility.", ru: "Провести публичную разъяснительную сессию с клиникой и предприятием." }, roles: ["community", "communications"] },
            { id: "r4", text: { en: "Send a follow-up update to Harborline residents and answer recurring questions.", ru: "Направить последующее обновление жителям Harborline и ответить на повторяющиеся вопросы." }, roles: ["community", "communications"] },
            { id: "r5", text: { en: "Publish a transparency report with decisions, errors and remaining uncertainties.", ru: "Опубликовать отчет о прозрачности с решениями, ошибками и оставшейся неопределенностью." }, roles: ["coordinator", "data"] }
          ]
        }
      ]
    },
    {
      id: 5,
      code: "L5",
      title: { en: "SAVE THE INFORMATION SPACE", ru: "СПАСТИ ИНФОРМАЦИОННОЕ ПРОСТРАНСТВО" },
      subtitle: { en: "Manage several crises at once, absorb a major update and command the final response.", ru: "Управляйте несколькими кризисами одновременно, примите крупное обновление и проведите финальный ответ." },
      objective: {
        en: "Coordinate parallel crises, correct the record when evidence changes and build a complete final strategy.",
        ru: "Координируйте параллельные кризисы, исправляйте отчет при изменении доказательств и постройте полную финальную стратегию."
      },
      briefing: {
        en: "The crisis has multiplied. A distorted scientific claim, a misinterpreted official message and an old image are competing for attention. Then new evidence changes part of the picture. The team must adapt without losing the public's trust.",
        ru: "Кризис размножился. Искаженное научное утверждение, неверно понятое официальное сообщение и старое изображение конкурируют за внимание. Затем новые доказательства меняют часть картины. Команда должна адаптироваться, не потеряв доверие публики."
      },
      events: [
        {
          id: "e13",
          type: "multicrisis",
          code: "EVENT 13",
          title: { en: "MULTIPLE CRISES", ru: "НЕСКОЛЬКО КРИЗИСОВ" },
          kicker: { en: "MULTI-CRISIS MANAGEMENT", ru: "УПРАВЛЕНИЕ НЕСКОЛЬКИМИ КРИЗИСАМИ" },
          brief: {
            en: "Three separate information problems are now active at the same time. The team has €15,000 and cannot give all three the same attention.",
            ru: "Три отдельные информационные проблемы активны одновременно. У команды €15 000, и она не может уделить всем трем одинаковое внимание."
          },
          objective: {
            en: "Set a triage order and allocate the limited budget across the three parallel crises.",
            ru: "Определите порядок триажа и распределите ограниченный бюджет между тремя параллельными кризисами."
          },
          instruction: {
            en: "Place the three crises in response order, then allocate the budget. Explain the trade-off through your choices.",
            ru: "Расположите три кризиса в порядке реагирования, затем распределите бюджет. Объясните компромисс своими выборами."
          },
          educationalNote: {
            en: "Triage is not only about the loudest claim. Consider spread speed, potential harm and whether the problem undermines an official source.",
            ru: "Триаж — это не только самое громкое утверждение. Учитывайте скорость распространения, потенциальный вред и подрыв официального источника."
          },
          max: { evidence: 5, strategy: 0, communication: 10, resources: 5, recovery: 10 },
          cap: 15000,
          crises: [
            { id: "a", label: { en: "DISTORTED SCIENTIFIC CLAIM", ru: "ИСКАЖЕННОЕ НАУЧНОЕ УТВЕРЖДЕНИЕ" }, desc: { en: "“A new study proves boiling water concentrates toxins.” The study is real but the claim is not supported by its methods or conclusions.", ru: "«Новое исследование доказывает, что кипячение концентрирует токсины». Исследование реально, но утверждение не подтверждается его методами и выводами." }, spread: 68, evidence: { en: "LOW", ru: "НИЗКИЕ" }, severity: { en: "HIGH", ru: "ВЫСОКАЯ" }, targetPct: 35, area: "verification" },
            { id: "b", label: { en: "MISINTERPRETED OFFICIAL MESSAGE", ru: "НЕВЕРНО ПОНЯТОЕ ОФИЦИАЛЬНОЕ СООБЩЕНИЕ" }, desc: { en: "“The boil notice means the water is toxic.” The notice is precautionary; the district map is being ignored.", ru: "«Уведомление о кипячении означает, что вода токсична». Уведомление предупредительное; карта района игнорируется." }, spread: 88, evidence: { en: "MEDIUM", ru: "СРЕДНИЕ" }, severity: { en: "CRITICAL", ru: "КРИТИЧЕСКАЯ" }, targetPct: 40, area: "communication" },
            { id: "c", label: { en: "OLD IMAGE AS CURRENT", ru: "СТАРОЕ ИЗОБРАЖЕНИЕ КАК АКТУАЛЬНОЕ" }, desc: { en: "The 2019 photo is still circulating as “Harborline today”. It is emotionally powerful and visually convincing.", ru: "Фото 2019 года все еще распространяется как «Harborline сегодня». Оно эмоционально сильное и визуально убедительное." }, spread: 61, evidence: { en: "LOW", ru: "НИЗКИЕ" }, severity: { en: "MEDIUM", ru: "СРЕДНЯЯ" }, targetPct: 25, area: "verification" }
          ]
        },
        {
          id: "e14",
          type: "update",
          code: "EVENT 14",
          title: { en: "THE UNEXPECTED UPDATE", ru: "НЕОЖИДАННОЕ ОБНОВЛЕНИЕ" },
          kicker: { en: "LIVE STRATEGY UPDATE", ru: "ОБНОВЛЕНИЕ СТРАТЕГИИ В РЕАЛЬНОМ ВРЕМЕНИ" },
          brief: {
            en: "New evidence has arrived. Part of the original picture is still correct; part must be revised. The team must update the record and decide how transparent the correction will be.",
            ru: "Поступили новые доказательства. Часть первоначальной картины верна; часть нужно исправить. Команда должна обновить отчет и решить, насколько прозрачным будет исправление."
          },
          objective: {
            en: "Identify what must be revised, choose a correction approach and set the new priority.",
            ru: "Определите, что нужно исправить, выберите подход к исправлению и установите новый приоритет."
          },
          instruction: {
            en: "Read the new evidence. Select every earlier statement that is no longer fully supported. Choose a correction approach and the new top priority.",
            ru: "Изучите новые доказательства. Отметьте каждое прежнее утверждение, которое больше не подтверждается полностью. Выберите подход к исправлению и новый главный приоритет."
          },
          educationalNote: {
            en: "A correction is not a failure. Quietly editing the record or deleting the original statement creates a second credibility problem.",
            ru: "Исправление — не провал. Тихое редактирование отчета или удаление исходного заявления создает вторую проблему доверия."
          },
          max: { evidence: 0, strategy: 10, communication: 15, resources: 5, recovery: 20 },
          newEvidence: {
            title: { en: "MEMO AUTHENTICATED — CONTEXT DIFFERENT", ru: "ЗАПИСКА ПОДТВЕРЖДЕНА — КОНТЕКСТ ДРУГОЙ" },
            points: [
              { en: "The anonymous memo is authentic, but it dates from 2021 and refers to a scheduled repair at a different facility.", ru: "Анонимная записка подлинная, но датируется 2021 годом и относится к плановому ремонту на другом объекте." },
              { en: "The phrase “do not inform residents” concerns a two-hour road closure, not contamination.", ru: "Фраза «не сообщать жителям» касается двухчасового перекрытия дороги, а не загрязнения." },
              { en: "A second sampling round finds a localized bacterial exceedance in one private line, not in the public main.", ru: "Второй раунд отбора проб обнаруживает локальное бактериальное превышение в одной частной линии, а не в публичной магистрали." }
            ]
          },
          revisionItems: [
            { id: "rev1", text: { en: "The memo is an unverified fake.", ru: "Записка — непроверенная подделка." }, mustRevise: true, why: { en: "It is authentic but from 2021 and about a different issue. The assessment must change without turning it into proof of a cover-up.", ru: "Она подлинная, но относится к 2021 году и другому вопросу. Оценку нужно изменить, не превращая записку в доказательство сокрытия." } },
            { id: "rev2", text: { en: "There is no localized contamination risk.", ru: "Локального риска загрязнения нет." }, mustRevise: true, why: { en: "A private-line bacterial exceedance has been found. The public main is still within limits, but the localized risk is real.", ru: "Обнаружено бактериальное превышение в частной линии. Публичная магистраль в норме, но локальный риск реален." } },
            { id: "rev3", text: { en: "The utility deliberately concealed a chemical spill.", ru: "Предприятие намеренно скрыло химический разлив." }, mustRevise: true, why: { en: "The memo does not support this claim. It should be withdrawn or marked unsupported, not repeated.", ru: "Записка не подтверждает это утверждение. Его нужно отозвать или пометить как неподтвержденное, а не повторять." } },
            { id: "rev4", text: { en: "The viral photo was taken in 2019 in another city.", ru: "Вирусное фото сделано в 2019 году в другом городе." }, mustRevise: false, why: { en: "The geolocation finding still stands. It does not need revision.", ru: "Результат геолокации остается в силе. Его не нужно исправлять." } },
            { id: "rev5", text: { en: "A precautionary boil-water notice covers the Harborline district.", ru: "Предупредительное уведомление о кипячении воды касается района Harborline." }, mustRevise: false, why: { en: "This remains verified by the official notice.", ru: "Это по-прежнему подтверждается официальным уведомлением." } },
            { id: "rev6", text: { en: "The main test point was within regulatory limits for lead and chlorine.", ru: "Основная точка отбора была в пределах нормы по свинцу и хлору." }, mustRevise: false, why: { en: "The accredited lab result still stands.", ru: "Результат аккредитованной лаборатории остается в силе." } }
          ],
          corrections: [
            { id: "transparent", cost: 4000, recommended: true, label: { en: "TIMESTAMPED PUBLIC CORRECTION", ru: "ПУБЛИЧНОЕ ИСПРАВЛЕНИЕ С ОТМЕТКОЙ ВРЕМЕНИ" }, desc: { en: "Publish what changed, what did not change and why. Preserve the original statement for the record.", ru: "Опубликуйте, что изменилось, что осталось прежним и почему. Сохраните исходное заявление в архиве." } },
            { id: "quiet", cost: 0, recommended: false, label: { en: "QUIET EDIT", ru: "ТИХОЕ РЕДАКТИРОВАНИЕ" }, desc: { en: "Update the page without a correction notice. Saves money, but hides the change from the public.", ru: "Обновите страницу без уведомления об исправлении. Экономит деньги, но скрывает изменение от публики." } },
            { id: "delete", cost: 2000, recommended: false, label: { en: "DELETE AND REPUBLISH", ru: "УДАЛИТЬ И ОПУБЛИКОВАТЬ ЗАНОВО" }, desc: { en: "Remove the original statement and publish a new one. The record of what was said disappears.", ru: "Удалите исходное заявление и опубликуйте новое. Запись о том, что было сказано, исчезает." } }
          ],
          priorities: [
            { id: "private_line", label: { en: "LOCALIZED PRIVATE-LINE SAMPLING", ru: "ЛОКАЛЬНЫЙ ОТБОР ПРОБ В ЧАСТНОЙ ЛИНИИ" }, desc: { en: "Protect residents on the affected private line and publish practical guidance.", ru: "Защитите жителей затронутой частной линии и опубликуйте практические рекомендации." }, correct: true },
            { id: "memo_context", label: { en: "CORRECT THE MEMO NARRATIVE", ru: "ИСПРАВИТЬ НАРРАТИВ О ЗАПИСКЕ" }, desc: { en: "Explain the memo's real date and context and withdraw the cover-up claim.", ru: "Объясните реальную дату и контекст записки и отзовите утверждение о сокрытии." }, correct: true },
            { id: "citywide", label: { en: "REFOCUS ON CITYWIDE CONTAMINATION", ru: "СНОВА СОСРЕДОТОЧИТЬСЯ НА ОБЩЕГОРОДСКОМ ЗАГРЯЗНЕНИИ" }, desc: { en: "Return attention to the original citywide claim, although the evidence does not support it.", ru: "Вернуть внимание к исходному общегородскому утверждению, хотя доказательства его не поддерживают." }, correct: false }
          ]
        },
        {
          id: "e15",
          type: "finalbuilder",
          code: "EVENT 15",
          title: { en: "FINAL CRISIS COMMAND", ru: "ФИНАЛЬНОЕ КОМАНДОВАНИЕ КРИЗИСОМ" },
          kicker: { en: "FINAL CRISIS STRATEGY BUILDER", ru: "КОНСТРУКТОР ФИНАЛЬНОЙ СТРАТЕГИИ" },
          brief: {
            en: "A final scenario combines a fast-spreading false claim, contradictory messages, incomplete evidence, public concern and limited resources. The team must produce a complete response plan.",
            ru: "Финальный сценарий объединяет быстро распространяющееся ложное утверждение, противоречивые сообщения, неполные доказательства, общественную тревогу и ограниченные ресурсы. Команда должна создать полный план реагирования."
          },
          objective: {
            en: "Build a final strategy covering risks, verification, budget, evidence, communication, updates, trust recovery and evaluation indicators.",
            ru: "Постройте финальную стратегию, охватывающую риски, проверку, бюджет, доказательства, коммуникацию, обновления, восстановление доверия и показатели оценки."
          },
          instruction: {
            en: "Select up to two actions in each of the eight sections. Allocate the final €10,000. The readiness meter reflects the completeness and balance of the plan.",
            ru: "Выберите до двух действий в каждом из восьми разделов. Распределите финальные €10 000. Индикатор готовности отражает полноту и сбалансированность плана."
          },
          educationalNote: {
            en: "A final plan is not a list of slogans. It must connect risks, evidence, resources, messages, update rules and measurable outcomes.",
            ru: "Финальный план — не список лозунгов. Он должен связывать риски, доказательства, ресурсы, сообщения, правила обновления и измеримые результаты."
          },
          max: { evidence: 0, strategy: 10, communication: 25, resources: 10, recovery: 60 },
          cap: 10000,
          sections: [
            {
              id: "risks",
              label: { en: "1. MAIN RISKS", ru: "1. ОСНОВНЫЕ РИСКИ" },
              desc: { en: "What could cause the most harm if unmanaged?", ru: "Что может нанести наибольший вред без управления?" },
              options: [
                { id: "r_citywide", strong: true, text: { en: "Continued citywide misinterpretation of the district notice.", ru: "Продолжение общегородского неверного понимания районного уведомления." } },
                { id: "r_local", strong: true, text: { en: "Localized private-line contamination affecting residents.", ru: "Локальное загрязнение частной линии, затрагивающее жителей." } },
                { id: "r_trust", strong: true, text: { en: "Erosion of trust in official channels after the correction.", ru: "Эрозия доверия к официальным каналам после исправления." } },
                { id: "r_harass", strong: true, text: { en: "Harassment of residents and staff who are wrongly blamed.", ru: "Преследование жителей и сотрудников, которых несправедливо обвиняют." } }
              ]
            },
            {
              id: "verification",
              label: { en: "2. VERIFICATION PRIORITIES", ru: "2. ПРИОРИТЕТЫ ПРОВЕРКИ" },
              desc: { en: "Which checks reduce the most uncertainty?", ru: "Какие проверки сильнее всего снижают неопределенность?" },
              options: [
                { id: "v_private", strong: true, text: { en: "Second sampling of private lines and the eastern network.", ru: "Повторный отбор проб в частных линиях и восточной сети." } },
                { id: "v_pressure", strong: true, text: { en: "Maintenance interviews about the 06:40 pressure drop.", ru: "Интервью с обслуживающим персоналом о падении давления в 06:40." } },
                { id: "v_memo", strong: true, text: { en: "Forensic context check of the 2021 memo.", ru: "Криминалистическая проверка контекста записки 2021 года." } },
                { id: "v_blame", strong: false, text: { en: "Identify which residents or influencers to blame.", ru: "Определить, кого из жителей или инфлюенсеров обвинить." } }
              ]
            },
            {
              id: "evidence",
              label: { en: "4. EVIDENCE COLLECTION", ru: "4. СБОР ДОКАЗАТЕЛЬСТВ" },
              desc: { en: "How will the team make the case defensible?", ru: "Как команда сделает дело защитимым?" },
              options: [
                { id: "ev_chain", strong: true, text: { en: "Chain-of-custody sampling with an accredited lab.", ru: "Отбор проб с цепочкой хранения доказательств в аккредитованной лаборатории." } },
                { id: "ev_interviews", strong: true, text: { en: "Structured interviews with maintenance and clinic staff.", ru: "Структурированные интервью с обслуживающим персоналом и клиникой." } },
                { id: "ev_records", strong: true, text: { en: "Public-records requests for logs, notices and inspections.", ru: "Запросы публичных записей: журналы, уведомления и проверки." } },
                { id: "ev_anon", strong: false, text: { en: "Rely on anonymous screenshots as primary evidence.", ru: "Полагаться на анонимные скриншоты как на основные доказательства." } }
              ]
            },
            {
              id: "communication",
              label: { en: "5. PUBLIC COMMUNICATION", ru: "5. ПУБЛИЧНАЯ КОММУНИКАЦИЯ" },
              desc: { en: "What will the public hear, and how?", ru: "Что и как услышит публика?" },
              options: [
                { id: "c_known", strong: true, text: { en: "A timestamped update separating confirmed facts, unknowns and actions.", ru: "Обновление с отметкой времени, отделяющее факты, неизвестное и действия." } },
                { id: "c_map", strong: true, text: { en: "A district map and a single verification page for every update.", ru: "Карта района и единая страница проверки для каждого обновления." } },
                { id: "c_brief", strong: true, text: { en: "A press briefing with named experts and a question log.", ru: "Пресс-брифинг с названными экспертами и журналом вопросов." } },
                { id: "c_reassure", strong: false, text: { en: "Reassure the public that everything is safe before sampling is complete.", ru: "Успокоить публику, что все безопасно, до завершения отбора проб." } }
              ]
            },
            {
              id: "updates",
              label: { en: "6. UPDATE MECHANISM", ru: "6. МЕХАНИЗМ ОБНОВЛЕНИЯ" },
              desc: { en: "How will the record stay current and correctable?", ru: "Как отчет будет оставаться актуальным и исправимым?" },
              options: [
                { id: "u_schedule", strong: true, text: { en: "Fixed update times plus trigger-based updates when evidence changes.", ru: "Фиксированное время обновлений плюс обновления при изменении доказательств." } },
                { id: "u_log", strong: true, text: { en: "A public correction log showing what changed and why.", ru: "Публичный журнал исправлений с указанием, что и почему изменилось." } },
                { id: "u_social", strong: false, text: { en: "Only post on social media when a post goes viral.", ru: "Публиковать в соцсетях только когда пост становится вирусным." } },
                { id: "u_wait", strong: false, text: { en: "Wait until the investigation is completely finished.", ru: "Ждать полного завершения расследования." } }
              ]
            },
            {
              id: "trust",
              label: { en: "7. TRUST RECOVERY", ru: "7. ВОССТАНОВЛЕНИЕ ДОВЕРИЯ" },
              desc: { en: "How will the team rebuild confidence with affected communities?", ru: "Как команда восстановит доверие пострадавших сообществ?" },
              options: [
                { id: "t_meeting", strong: true, text: { en: "A community meeting in Harborline with clinic and utility representatives.", ru: "Встреча с сообществом в Harborline с представителями клиники и предприятия." } },
                { id: "t_report", strong: true, text: { en: "A transparency report with decisions, errors and remaining uncertainty.", ru: "Отчет о прозрачности с решениями, ошибками и оставшейся неопределенностью." } },
                { id: "t_influencers", strong: false, text: { en: "Pay influencers to repeat the official message.", ru: "Заплатить инфлюенсерам за повторение официального сообщения." } },
                { id: "t_blame", strong: false, text: { en: "Publicly blame the utility for the entire crisis.", ru: "Публично возложить всю ответственность за кризис на предприятие." } }
              ]
            },
            {
              id: "evaluation",
              label: { en: "8. EVALUATION INDICATORS", ru: "8. ПОКАЗАТЕЛИ ОЦЕНКИ" },
              desc: { en: "How will the team know whether the response is working?", ru: "Как команда поймет, работает ли ответ?" },
              options: [
                { id: "e_metrics", strong: true, text: { en: "Virality, public trust, information accuracy and response capacity.", ru: "Виральность, доверие, информационная точность и способность реагирования." } },
                { id: "e_corrections", strong: true, text: { en: "Correction uptake, unresolved questions and community feedback.", ru: "Восприятие исправлений, нерешенные вопросы и обратная связь сообщества." } },
                { id: "e_shares", strong: false, text: { en: "Number of shares only.", ru: "Только количество репостов." } },
                { id: "e_spend", strong: false, text: { en: "How quickly the budget was spent.", ru: "Как быстро был потрачен бюджет." } }
              ]
            }
          ],
          budgetLabel: { en: "3. BUDGET ALLOCATION", ru: "3. РАСПРЕДЕЛЕНИЕ БЮДЖЕТА" },
          budgetAreas: [
            { id: "verification", label: { en: "VERIFICATION", ru: "ПРОВЕРКА" }, targetPct: 30, area: "verification" },
            { id: "communication", label: { en: "COMMUNICATION", ru: "КОММУНИКАЦИЯ" }, targetPct: 30, area: "communication" },
            { id: "monitoring", label: { en: "MONITORING", ru: "МОНИТОРИНГ" }, targetPct: 20, area: "monitoring" },
            { id: "community", label: { en: "COMMUNITY", ru: "СООБЩЕСТВО" }, targetPct: 20, area: "outreach" }
          ]
        }
      ]
    }
  ];

  var NEWS = [
    {
      id: "n01",
      level: 1,
      eventIndex: 0,
      type: "official",
      time: "08:15",
      source: { en: "Northbridge Water Authority", ru: "Управление водоснабжения Northbridge" },
      headline: { en: "Precautionary boil-water notice issued for Harborline", ru: "Для Harborline выпущено предупредительное уведомление о кипячении воды" },
      excerpt: {
        en: "The notice covers the Harborline district for 48 hours and says laboratory results are pending. A district map is attached to the official notice.",
        ru: "Уведомление действует в районе Harborline 48 часов; лабораторные результаты ожидаются. К официальному уведомлению приложена карта района."
      }
    },
    {
      id: "n02",
      level: 1,
      eventIndex: 0,
      type: "social",
      time: "09:05",
      source: { en: "Social media", ru: "Социальные сети" },
      headline: { en: "Cropped notice circulates with the caption “They're hiding something”", ru: "Обрезанное уведомление распространяется с подписью «Они что-то скрывают»" },
      excerpt: {
        en: "The screenshot is spreading in local groups. The district map and the word “precautionary” are not visible in the post.",
        ru: "Скриншот распространяется в местных группах. На публикации не видны карта района и слово «предупредительное»."
      }
    },
    {
      id: "n03",
      level: 1,
      eventIndex: 0,
      type: "media",
      time: "09:50",
      source: { en: "Local aggregators", ru: "Местные агрегаторы" },
      headline: { en: "Conflicting headlines describe a “citywide water emergency”", ru: "Противоречивые заголовки сообщают об «общегородской чрезвычайной ситуации с водой»" },
      excerpt: {
        en: "Some posts claim toxic tap water and widespread panic. The official notice covers the Harborline district only.",
        ru: "Некоторые публикации утверждают, что вода токсична и город охватила паника. Официальное уведомление касается только района Harborline."
      }
    },
    {
      id: "n04",
      level: 1,
      eventIndex: 0,
      type: "clinic",
      time: "10:10",
      source: { en: "Harborline Community Clinic", ru: "Общинная клиника Harborline" },
      headline: { en: "Clinic reports three mild cases; no link to tap water confirmed", ru: "Клиника сообщает о трех легких случаях; связь с водой не подтверждена" },
      excerpt: {
        en: "The clinic says the cause has not been established and that it is continuing to monitor the situation.",
        ru: "Клиника сообщает, что причина не установлена, и продолжает наблюдение за ситуацией."
      }
    },
    {
      id: "n05",
      level: 1,
      eventIndex: 0,
      type: "social",
      time: "11:00",
      source: { en: "Social media", ru: "Социальные сети" },
      headline: { en: "Yellow tap water photo shared as “Harborline today”", ru: "Фото желтой воды из-под крана распространяется как «Harborline сегодня»" },
      excerpt: {
        en: "The image is being shared widely. The post does not show when or where the photo was taken.",
        ru: "Изображение широко распространяется. В публикации не указано, когда и где сделано фото."
      }
    },
    {
      id: "n06",
      level: 1,
      eventIndex: 0,
      type: "social",
      time: "12:00",
      source: { en: "Anonymous upload", ru: "Анонимная загрузка" },
      headline: { en: "Anonymous memo screenshot says “do not inform residents”", ru: "Скриншот анонимной записки гласит «не сообщать жителям»" },
      excerpt: {
        en: "The circulating image shows no author, date or metadata. Its authenticity and context are unknown.",
        ru: "На распространяемом изображении нет автора, даты или метаданных. Подлинность и контекст неизвестны."
      }
    },
    {
      id: "n07",
      level: 2,
      eventIndex: 0,
      type: "update",
      time: "12:30",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "Amplification continues through community groups and aggregators", ru: "Усиление продолжается через сообщества и агрегаторы" },
      excerpt: {
        en: "The claim is moving through public reposts and quote-posts. The original notice is also still visible to audiences.",
        ru: "Утверждение движется через публичные репосты и цитатные публикации. Оригинальное уведомление также остается видимым для аудитории."
      }
    },
    {
      id: "n08",
      level: 2,
      eventIndex: 1,
      type: "update",
      time: "13:00",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "New versions of the claim circulate with different wording", ru: "Новые версии утверждения распространяются с другими формулировками" },
      excerpt: {
        en: "The same message is appearing in several forms. The wording differs between posts and channels.",
        ru: "Одно и то же сообщение появляется в нескольких формах. Формулировки различаются между публикациями и каналами."
      }
    },
    {
      id: "n09",
      level: 2,
      eventIndex: 2,
      type: "update",
      time: "13:30",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "The claim now reaches overlapping audiences", ru: "Утверждение достигает пересекающихся аудиторий" },
      excerpt: {
        en: "The same message is appearing in local news feeds, messaging groups and community pages.",
        ru: "Одно и то же сообщение появляется в местных новостных лентах, мессенджерах и сообществах."
      }
    },
    {
      id: "n10",
      level: 3,
      eventIndex: 1,
      type: "lab",
      time: "14:00",
      source: { en: "Meridian Analytical Lab", ru: "Аналитическая лаборатория Meridian" },
      headline: { en: "Accredited sampling: main Harborline test point within limits", ru: "Аккредитованный отбор проб: основная точка Harborline в пределах нормы" },
      excerpt: {
        en: "Lead and chlorine are within regulatory limits at the main test point. A second sampling round is planned.",
        ru: "Свинец и хлор в основной точке отбора в пределах нормы. Планируется второй раунд отбора проб."
      }
    },
    {
      id: "n11",
      level: 3,
      eventIndex: 1,
      type: "update",
      time: "14:20",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "Geolocation analysis places the viral photo in another city in 2019", ru: "Геолокационный анализ относит вирусное фото в другой город и 2019 год" },
      excerpt: {
        en: "The image is authentic but is not current evidence from Harborline.",
        ru: "Изображение подлинное, но не является актуальным доказательством из Harborline."
      }
    },
    {
      id: "n12",
      level: 3,
      eventIndex: 1,
      type: "official",
      time: "14:30",
      source: { en: "Official bulletin", ru: "Официальный бюллетень" },
      headline: { en: "Second official bulletin lists a different affected area", ru: "Второй официальный бюллетень указывает другую затронутую территорию" },
      excerpt: {
        en: "The discrepancy between the two official documents requires clarification.",
        ru: "Расхождение между двумя официальными документами требует разъяснения."
      }
    },
    {
      id: "n13",
      level: 5,
      eventIndex: 0,
      type: "update",
      time: "16:15",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "Three parallel information problems reported", ru: "Зафиксированы три параллельные информационные проблемы" },
      excerpt: {
        en: "A distorted scientific claim, a misinterpreted official message and an old image are competing for attention.",
        ru: "Искаженное научное утверждение, неверно понятое официальное сообщение и старое изображение конкурируют за внимание."
      }
    },
    {
      id: "n14",
      level: 5,
      eventIndex: 1,
      type: "update",
      time: "16:45",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "Memo authenticated; context differs from the viral claim", ru: "Записка подтверждена; контекст отличается от вирусного утверждения" },
      excerpt: {
        en: "The memo is authentic but dates from 2021 and concerns a different maintenance issue.",
        ru: "Записка подлинная, но датируется 2021 годом и относится к другому вопросу обслуживания."
      }
    },
    {
      id: "n15",
      level: 5,
      eventIndex: 1,
      type: "lab",
      time: "16:50",
      source: { en: "Meridian Analytical Lab", ru: "Аналитическая лаборатория Meridian" },
      headline: { en: "Localized private-line exceedance found; public main within limits", ru: "Обнаружено локальное превышение в частной линии; публичная магистраль в норме" },
      excerpt: {
        en: "The finding is localized and requires direct guidance for affected residents.",
        ru: "Обнаружение локальное и требует прямых рекомендаций для затронутых жителей."
      }
    },
    {
      id: "n16",
      level: 5,
      eventIndex: 2,
      type: "update",
      time: "17:00",
      source: { en: "Crisis desk", ru: "Кризисный штаб" },
      headline: { en: "Final crisis scenario active: multiple claims and limited resources", ru: "Финальный кризисный сценарий активен: множество утверждений и ограниченные ресурсы" },
      excerpt: {
        en: "The team must produce a complete response plan under continued public concern.",
        ru: "Команда должна подготовить полный план реагирования в условиях сохраняющейся общественной тревоги."
      }
    }
  ];

  var SCORING_CATEGORIES = [
    { id: "evidence", label: { en: "Evidence Quality", ru: "Качество доказательств" }, max: 250 },
    { id: "strategy", label: { en: "Strategic Decisions", ru: "Стратегические решения" }, max: 250 },
    { id: "communication", label: { en: "Public Communication", ru: "Публичная коммуникация" }, max: 200 },
    { id: "resources", label: { en: "Resource Management", ru: "Управление ресурсами" }, max: 150 },
    { id: "recovery", label: { en: "Crisis Recovery", ru: "Восстановление после кризиса" }, max: 150 }
  ];

  var METRICS = [
    { id: "virality", labelKey: "dashboard.virality", hintKey: "dashboard.viralityHint", good: "down" },
    { id: "trust", labelKey: "dashboard.trust", hintKey: "dashboard.trustHint", good: "up" },
    { id: "accuracy", labelKey: "dashboard.accuracy", hintKey: "dashboard.accuracyHint", good: "up" },
    { id: "capacity", labelKey: "dashboard.capacity", hintKey: "dashboard.capacityHint", good: "up" }
  ];

  function getLevel(id) {
    return LEVELS.find(function (level) { return level.id === Number(id); }) || null;
  }

  function getEvent(id) {
    for (var i = 0; i < LEVELS.length; i += 1) {
      var found = LEVELS[i].events.find(function (event) { return event.id === id; });
      if (found) return found;
    }
    return null;
  }

  function getEventMeta(id) {
    for (var i = 0; i < LEVELS.length; i += 1) {
      for (var j = 0; j < LEVELS[i].events.length; j += 1) {
        if (LEVELS[i].events[j].id === id) {
          return { level: LEVELS[i], event: LEVELS[i].events[j], levelIndex: i, eventIndex: j };
        }
      }
    }
    return null;
  }

  window.VCData = {
    game: GAME,
    rules: RULES,
    roles: ROLES,
    caseStatuses: CASE_STATUSES,
    levels: LEVELS,
    news: NEWS,
    scoringCategories: SCORING_CATEGORIES,
    metrics: METRICS,
    getLevel: getLevel,
    getEvent: getEvent,
    getEventMeta: getEventMeta
  };
})();
