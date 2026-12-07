/* =========================================================================
   КОНТЕНТ НОВЫХ ИНТЕРАКТИВНЫХ МЕХАНИК
   -------------------------------------------------------------------------
   4 класс  — мемо-пары «красивое слово ↔ его секрет»;
   5 класс  — кликабельный текст: найти средство выразительности;
   11 класс — экзаменационный цикл задания 3.

   Всё содержимое собрано здесь, чтобы тексты, карточки и вопросы можно было
   менять без правки логики. Разметка правильных фрагментов для 5 класса
   задаётся прямо в html: <span data-correct="true" data-term="…"
   data-definition="…">…</span>.
   ========================================================================= */
const INTERACTIVE_DATA = {
  /* ======================= 4 КЛАСС: МЕМО-ПАРЫ ======================= */
  memo: {
    /* Короткая сказка, из которой взяты «красивые слова». */
    story:
      "В волшебном лесу наступила золотая осень. На ветках блестел " +
      "серебряный иней, а на реке лежал хрустальный лёд. Скоро выпадет снег, " +
      "как пушистое одеяло. Весёлый ручей ещё бежит по камням, но сонный лес " +
      "уже готовится к зиме. Над деревьями горит огненный закат, а трава, как " +
      "шёлк, тихо шуршит под ногами.",
    /* Для каждой пары — средство выразительности и объяснение для 4 класса. */
    pairs: [
      {
        word: "золотая осень",
        secret: "осень цвета золота",
        term: "Эпитет",
        explanation:
          "Эпитет — яркое прилагательное, которое рисует картину. «Золотая» помогает увидеть цвет осени.",
      },
      {
        word: "серебряный иней",
        secret: "иней будто из серебра",
        term: "Эпитет",
        explanation:
          "Эпитет — яркое прилагательное, которое рисует картину. «Серебряный» помогает увидеть блеск инея.",
      },
      {
        word: "хрустальный лёд",
        secret: "лёд прозрачный, как хрусталь",
        term: "Эпитет",
        explanation:
          "Эпитет — яркое прилагательное, которое рисует картину. «Хрустальный» помогает представить прозрачный лёд.",
      },
      {
        word: "огненный закат",
        secret: "закат цвета огня",
        term: "Эпитет",
        explanation:
          "Эпитет — яркое прилагательное, которое рисует картину. «Огненный» помогает увидеть цвет заката.",
      },
      {
        word: "весёлый ручей",
        secret: "ручей будто радуется",
        term: "Олицетворение",
        explanation:
          "Олицетворение — неживой предмет ведёт себя как живой. Ручей будто радуется.",
      },
      {
        word: "сонный лес",
        secret: "лес будто спит",
        term: "Олицетворение",
        explanation:
          "Олицетворение — неживой предмет ведёт себя как живой. Лес будто спит.",
      },
      {
        word: "снег, как пушистое одеяло",
        secret: "снег мягкий, как пух",
        term: "Сравнение",
        explanation:
          "Сравнение — один предмет сравнивают с другим. Снег сравнивают с пушистым одеялом.",
      },
      {
        word: "трава, как шёлк",
        secret: "трава мягкая и гладкая",
        term: "Сравнение",
        explanation:
          "Сравнение — один предмет сравнивают с другим. Траву сравнивают с шёлком.",
      },
    ],
  },

  /* ================== 5 КЛАСС: КЛИКАБЕЛЬНЫЙ ТЕКСТ ================== */
  clickText: {
    maxMistakes: 3,
    items: [
      {
        title: "Золотая осень",
        task: "Найди в тексте эпитет — яркое прилагательное, образное определение. Нажми на нужные слова.",
        html: `
          <p>Наступила <span data-correct="true"
            data-term="Эпитет"
            data-definition="Эпитет — яркое прилагательное, образное определение. Слово «золотая» помогает увидеть цвет осени и почувствовать её красоту."
          >золотая осень</span>. Дни стали короче, часто идут дожди, птицы собираются в стаи.</p>
        `,
      },
      {
        title: "Тишина у клёна",
        task: "Найди олицетворение — приём, когда неживое описано как живое. Нажми на нужные слова.",
        html: `
          <p><span data-correct="true"
            data-term="Олицетворение"
            data-definition="Олицетворение — приём, когда неживой предмет или явление ведёт себя как живое существо. Ветер «уснул», будто он живой."
          >Ветер уснул</span> в ветвях старого клёна. Только листья тихо шелестят под ногами.</p>
        `,
      },
      {
        title: "Снежное одеяло",
        task: "Найди сравнение — приём, когда один предмет сравнивают с другим. Нажми на нужные слова.",
        html: `
          <p>Снег лежит на земле, <span data-correct="true"
            data-term="Сравнение"
            data-definition="Сравнение — приём, когда один предмет сопоставляют с другим. Снег сравнивается с одеялом, и помогает в этом слово «как»."
          >как пушистое одеяло</span>. Вокруг тихо и светло.</p>
        `,
      },
      {
        title: "Костёр рябины",
        task: "Найди метафору — скрытое сравнение без слов «как», «будто», «словно». Нажми на нужные слова.",
        html: `
          <p>Осенью в саду <span data-correct="true"
            data-term="Метафора"
            data-definition="Метафора — скрытое сравнение. Здесь рябина названа костром, будто она горит огнём."
          >горит костёр рябины красной</span>. Листья тихо падают на дорожки.</p>
        `,
      },
      {
        title: "Золотые руки",
        task: "Найди фразеологизм — устойчивое выражение, которое понимают не буквально. Нажми на нужные слова.",
        html: `
          <p>У нашего мастера <span data-correct="true"
            data-term="Фразеологизм"
            data-definition="Фразеологизм — устойчивое выражение. «Золотые руки» — не руки из золота, а умение хорошо работать."
          >золотые руки</span>. Он может починить старый велосипед за один вечер.</p>
        `,
      },
      {
        title: "Хрустальная тишина",
        task: "Найди эпитет — яркое прилагательное, образное определение. Нажми на нужные слова.",
        html: `
          <p>В зимнем лесу стоит <span data-correct="true"
            data-term="Эпитет"
            data-definition="Эпитет — яркое прилагательное, образное определение. «Хрустальная» помогает представить тишину прозрачной и звенящей."
          >хрустальная тишина</span>. Только снег скрипит под ногами.</p>
        `,
      },
      {
        title: "Река смеётся",
        task: "Найди олицетворение — приём, когда неживое описано как живое. Нажми на нужные слова.",
        html: `
          <p>Весной <span data-correct="true"
            data-term="Олицетворение"
            data-definition="Олицетворение — неживой предмет ведёт себя как живой. Река будто смеётся, поэтому она «оживает» в тексте."
          >река смеётся</span> и блестит на солнце. По берегам распускаются первые цветы.</p>
        `,
      },
      {
        title: "Лёд как стекло",
        task: "Найди сравнение — приём, когда один предмет сравнивают с другим. Нажми на нужные слова.",
        html: `
          <p>На лужах <span data-correct="true"
            data-term="Сравнение"
            data-definition="Сравнение — один предмет сопоставляют с другим. Лёд сравнивают со стеклом, и помогает в этом слово «словно»."
          >лёд, словно стекло</span>. Он хрустит под ногами.</p>
        `,
      },
      {
        title: "Золото волос",
        task: "Найди метафору — скрытое сравнение без слов «как», «будто», «словно». Нажми на нужные слова.",
        html: `
          <p>У девочки <span data-correct="true"
            data-term="Метафора"
            data-definition="Метафора — скрытое сравнение. Волосы названы золотом, потому что они светлые и блестящие."
          >золото волос</span>. Она любит гулять в парке.</p>
        `,
      },
      {
        title: "Бить баклуши",
        task: "Найди фразеологизм — устойчивое выражение, которое понимают не буквально. Нажми на нужные слова.",
        html: `
          <p>Летом мы не любим <span data-correct="true"
            data-term="Фразеологизм"
            data-definition="Фразеологизм — устойчивое выражение. «Бить баклуши» значит бездельничать, а не бить деревянные заготовки."
          >бить баклуши</span>: помогаем бабушке в саду.</p>
        `,
      },
    ],
  },

  /* ================= 10–11 КЛАСС: ЭКЗАМЕН ПО ТЕКСТУ ================= */
  exam: {
    timerSeconds: 15 * 60,
    tasks: [
      {
        title: "Театр теней",
        text: `В школьном зале погас свет, и на белом экране появились тени. Это был театр теней. За экраном стояли ребята с картонными фигурками, а перед нами оживали деревья, птицы и маленький принц.
Сначала я не понял, как удаётся создать такое чудо. Потом заметил тонкие палочки и лампу. Но волшебство не исчезло: тени двигались плавно, будто жили своей жизнью. После спектакля мы долго хлопали.`,
        statements: [
          "Текст представляет собой повествование с элементом описания: автор рассказывает о спектакле и описывает увиденное.",
          "В тексте есть сравнение («будто жили своей жизнью»), которое помогает передать впечатление от спектакля.",
          "Автор утверждает, что разгадал секрет театра и перестал восхищаться.",
          "В тексте есть глаголы прошедшего времени (погас, появились, стояли), которые передают последовательность событий.",
          "Текст написан в научном стиле, содержит формулы.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Автор рассказывает о спектакле и описывает увиденное, поэтому это повествование с элементом описания.",
          2: "«Будто жили своей жизнью» — сравнение, передающее впечатление.",
          3: "Автор, наоборот, говорит: «волшебство не исчезло».",
          4: "«Погас», «появились», «стояли» — прошедшее время, события идут по порядку.",
          5: "Формул и научных терминов в тексте нет.",
        },
      },
      {
        title: "Городской рынок",
        text: `Субботний рынок в нашем городе — это целый мир. Здесь пахнет свежим хлебом, яблоками и травами. Продавцы громко предлагают товар, покупатели торгуются, дети бегут к прилавку с игрушками.
Я люблю приходить сюда не только за продуктами. На рынке можно услышать разные истории, увидеть старые вещи и почувствовать, что город живёт. Особенно хорошо здесь ранним утром, когда ряды только открываются.`,
        statements: [
          "Текст представляет собой описание с элементом рассуждения: автор описывает рынок и объясняет, почему любит его.",
          "В тексте есть ряды однородных членов («хлебом, яблоками и травами»; «торгуются, бегут»), которые создают живую картину.",
          "Автор утверждает, что рынок нужен только для покупки продуктов.",
          "В тексте есть олицетворение «город живёт», которое делает описание выразительным.",
          "Текст написан в официально-деловом стиле.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Автор описывает рынок и объясняет, почему любит его, поэтому это описание с элементом рассуждения.",
          2: "«Хлебом, яблоками и травами», «торгуются, бегут» — ряды однородных членов.",
          3: "Автор говорит, что приходит сюда не только за продуктами.",
          4: "«Город живёт» — олицетворение.",
          5: "Официально-деловых клише и инструкций в тексте нет.",
        },
      },
      {
        title: "Поездка на электричке",
        text: `Летом мы с дедом поехали на электричке за город. Вагон был почти пуст, за окном мелькали поля, дачные участки и синие полоски рек. Дед рассказывал, как в молодости ходил в походы, а я слушал и представлял его молодым.
На станции мы вышли и долго шли по лесной дороге. Пахло соснами и земляникой. Тогда я понял: настоящее путешествие не зависит от расстояния. Важно, с кем ты едешь и что замечаешь вокруг.`,
        statements: [
          "Повествование ведётся от первого лица, что делает рассказ личным и искренним.",
          "В тексте есть описание природы (поля, дачные участки, синие полоски рек), которое помогает представить дорогу.",
          "Автор утверждает, что путешествие обязательно должно быть далёким.",
          "В тексте есть сравнение «синие полоски рек», которое создаёт зрительный образ.",
          "Текст написан в научном стиле, содержит термины.",
        ],
        correct: [1, 2],
        why: {
          1: "«Мы поехали», «я слушал», «я понял» — повествование от первого лица.",
          2: "Поля, дачные участки, полоски рек — описание дороги.",
          3: "Автор говорит обратное: «настоящее путешествие не зависит от расстояния».",
          4: "«Синие полоски рек» — метафора, а не сравнение: нет союзов «как», «словно».",
          5: "Научных терминов в тексте нет.",
        },
      },
      {
        title: "Старая яблоня",
        text: `В конце нашего сада растёт старая яблоня. Каждую весну она покрывается белыми цветами, а к осени дарит крупные кисло-сладкие яблоки. Кора на стволе потрескалась, ветки местами засохли, но дерево всё ещё живёт.
Бабушка говорит, что яблоню посадил ещё её дед. Я часто сажусь под ней с книгой и слушаю, как шумят листья. Мне кажется, что дерево помнит всех, кто когда-то отдыхал в его тени.`,
        statements: [
          "Текст представляет собой описание с элементом рассуждения: автор описывает яблоню и размышляет о её истории.",
          "В тексте есть олицетворение «дерево помнит всех», которое оживляет образ.",
          "Автор утверждает, что яблоня уже погибла.",
          "В тексте есть глаголы настоящего времени (растёт, покрывается, дарит), которые передают постоянные действия.",
          "Текст написан в официально-деловом стиле.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Автор описывает яблоню и размышляет о её истории.",
          2: "«Дерево помнит всех» — олицетворение.",
          3: "Автор говорит, что дерево «всё ещё живёт».",
          4: "«Растёт», «покрывается», «дарит» — настоящее время, постоянные действия.",
          5: "Официально-деловых клише и инструкций в тексте нет.",
        },
      },
      {
        title: "Письмо от друга",
        text: `Привет, Саша! Как у тебя дела? У нас уже выпал первый снег, и двор стал совсем белым. Я вспоминаю, как мы прошлым летом строили шалаш и пекли картошку на костре.
Сейчас я много читаю и готовлюсь к экзаменам. Иногда так хочется снова оказаться на той поляне! Напиши, когда сможешь приехать. Я очень жду нашей встречи.`,
        statements: [
          "Текст написан в эпистолярном жанре: это письмо, поэтому в нём есть обращение и слова приветствия.",
          "В тексте есть разговорные конструкции («Как у тебя дела?», «так хочется»), которые делают речь живой и доверительной.",
          "Автор использует только официально-деловую лексику.",
          "В тексте есть восклицательное предложение («Иногда так хочется снова оказаться на той поляне!»), которое передаёт эмоции.",
          "Цель письма — сообщить научные сведения о снеге.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Письмо начинается с обращения «Саша» и приветствия, поэтому это эпистолярный жанр.",
          2: "«Как у тебя дела?», «так хочется» — разговорные конструкции.",
          3: "Письмо написано в дружеском, разговорном стиле; официально-деловой лексики нет.",
          4: "Восклицательное предложение передаёт эмоции автора.",
          5: "Цель письма — общение с другом, а не научное сообщение.",
        },
      },
      {
        title: "Ночное небо",
        text: `Ночное небо кажется огромным и близким. В ясную погоду на нём можно увидеть тысячи звёзд, Млечный Путь и даже планеты. Свет от далёких звёзд идёт к нам много лет, поэтому мы смотрим в прошлое.
Но небо — это не только научная картина. Для поэтов и художников оно всегда было источником вдохновения. Люди складывали о звёздах легенды, а мореплаватели находили по ним дорогу.`,
        statements: [
          "Текст сочетает научные сведения и размышление о культуре: автор говорит о звёздах и о том, как люди воспринимали небо.",
          "В тексте есть метафора «мы смотрим в прошлое», которая помогает объяснить, что свет звёзд идёт много лет.",
          "Автор утверждает, что небо интересно только учёным.",
          "В тексте есть глаголы настоящего времени (кажется, идёт, смотрим), которые передают постоянные явления.",
          "Текст написан в разговорном стиле, содержит жаргонизмы.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Автор говорит и о научных фактах, и о том, как небо вдохновляло людей.",
          2: "«Мы смотрим в прошлое» — метафора, объясняющая, что свет идёт много лет.",
          3: "Автор говорит, что небо было источником вдохновения и для поэтов, и для мореплавателей.",
          4: "«Кажется», «идёт», «смотрим» — настоящее время, постоянные явления.",
          5: "Жаргонизмов и разговорных слов в тексте нет.",
        },
      },
      {
        title: "Школьная олимпиада",
        text: `Вчера я участвовал в школьной олимпиаде по литературе. Сначала я волновался: задания казались очень трудными. Но постепенно я втянулся и даже получил удовольствие от размышлений над текстами.
Когда объявили результаты, я занял второе место. Конечно, немного обидно, но я понял главное: важно не только победить, но и попробовать свои силы. Теперь я знаю, над чем работать дальше.`,
        statements: [
          "Текст представляет собой повествование с элементом рассуждения: автор рассказывает о событии и делает вывод.",
          "В тексте есть глаголы прошедшего времени (участвовал, волновался, занял), которые передают последовательность событий.",
          "Автор утверждает, что победа — единственное, что имеет значение.",
          "В тексте есть противопоставление («важно не только победить, но и попробовать свои силы»), которое помогает выразить главную мысль.",
          "Текст написан в научном стиле, содержит формулы.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Автор рассказывает о событии и в конце делает вывод.",
          2: "«Участвовал», «волновался», «занял» — прошедшее время, события идут по порядку.",
          3: "Автор говорит, что важно не только победить, но и попробовать свои силы.",
          4: "«Не только победить, но и попробовать свои силы» — противопоставление.",
          5: "Формул и научных терминов в тексте нет.",
        },
      },
      {
        title: "Волонтёры в приюте",
        text: `Каждую субботу мы с одноклассниками ходим в приют для животных. Там живут собаки и кошки, которые остались без дома. Мы гуляем с собаками, чистим клетки, приносим корм и игрушки.
Сначала я думал, что помогаю только животным. Но оказалось, что приют помогает и нам: учит ответственности, терпению и доброте. После каждого визита я возвращаюсь домой немного другим человеком.`,
        statements: [
          "Текст представляет собой рассуждение с элементами повествования: автор рассказывает о волонтёрстве и размышляет о его пользе.",
          "В тексте есть ряды однородных членов («гуляем, чистим, приносим»; «ответственности, терпению и доброте»), которые показывают деятельность волонтёров.",
          "Автор утверждает, что помощь нужна только животным, а людям она ничего не даёт.",
          "В тексте есть олицетворение «приют учит», которое делает мысль более выразительной.",
          "Главная мысль текста: помогая другим, человек меняется и сам.",
        ],
        correct: [1, 2, 4, 5],
        why: {
          1: "Автор рассказывает о волонтёрстве и размышляет о его пользе.",
          2: "«Гуляем, чистим, приносим», «ответственности, терпению и доброте» — ряды однородных членов.",
          3: "Автор говорит, что приют помогает и людям: учит ответственности и доброте.",
          4: "«Приют учит» — олицетворение.",
          5: "Автор возвращается домой «немного другим человеком», значит, помощь меняет и его.",
        },
      },
      {
        title: "Старый трамвай",
        text: `По нашему городу до сих пор ходит старый трамвай. Его вагоны выкрашены в красный цвет, а внутри пахнет деревом и пылью. Трамвай медленно ползёт по рельсам, звенит на поворотах и останавливается почти у каждого дома.
Для старшего поколения он — память о молодости. Для меня — машина времени: садишься у окна, и город проплывает мимо, как в кино. Жаль, что таких трамваев становится всё меньше.`,
        statements: [
          "Текст представляет собой описание с элементом рассуждения: автор описывает трамвай и размышляет о его значении.",
          "В тексте есть метафора «машина времени», которая помогает передать отношение автора к трамваю.",
          "Автор утверждает, что старые трамваи нужно немедленно убрать из города.",
          "В тексте есть сравнение «как в кино», которое усиливает впечатление от поездки.",
          "Текст написан в научном стиле, содержит точные формулы.",
        ],
        correct: [1, 2, 4],
        why: {
          1: "Автор описывает трамвай и размышляет о его значении для разных поколений.",
          2: "«Машина времени» — метафора.",
          3: "Автор, наоборот, жалеет, что таких трамваев становится меньше.",
          4: "«Как в кино» — сравнение.",
          5: "Формул и научных данных в тексте нет.",
        },
      },
      {
        title: "Дождь в городе",
        text: `Дождь в городе начинается незаметно. Сначала по асфальту разбегаются тёмные точки, потом появляются лужи, и улица становится похожа на зеркало. Люди открывают зонты, машины шуршат по мокрому асфальту.
Я люблю такие вечера. В шуме дождя есть что-то успокаивающее. Кажется, что город на время замедляется и становится добрее.`,
        statements: [
          "Текст представляет собой описание с элементом рассуждения: автор описывает дождь и говорит о своём отношении к нему.",
          "В тексте есть метафора «улица становится похожа на зеркало», которая помогает представить мокрый асфальт.",
          "Автор утверждает, что дождь вызывает у него раздражение.",
          "В тексте есть олицетворение «город замедляется и становится добрее», которое оживляет описание.",
          "Текст написан в официально-деловом стиле, содержит инструкции.",
        ],
        correct: [1, 4],
        why: {
          1: "Автор описывает дождь и говорит о своём отношении к нему.",
          2: "«Похожа на зеркало» — сравнение, а не метафора: есть слово «похожа».",
          3: "Автор говорит: «Я люблю такие вечера».",
          4: "«Город замедляется и становится добрее» — олицетворение.",
          5: "Официально-деловых инструкций в тексте нет.",
        },
      },
    ],
  },
};

/* Единый формат времени для новых механик: 65 → «01:05». */
function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const m = String(Math.floor(safe / 60)).padStart(2, "0");
  const s = String(safe % 60).padStart(2, "0");
  return `${m}:${s}`;
}

/* =========================================================================
   Игра-тренажёр «Верные характеристики текста»
   • Профиль игрока (аватар + цвет + имя + возраст)
   • Прогресс в localStorage
   • «Отправить другу» — ссылка с вызовом
   • «Получить сертификат» — только за полностью пройденный класс,
     печатает твою картинку-шаблон + данные поверх неё.
   ========================================================================= */
(() => {
  "use strict";

  if (typeof GAME_DATA === "undefined") {
    document.body.innerHTML =
      "<h1 style='padding:20px;color:red'>Не загружен data.js</h1>";
    return;
  }
  const { characters: CHARACTERS, levels: LEVELS } = GAME_DATA;

  /* ===================== DOM ===================== */
  const el = {
    progressFill: document.getElementById("progressFill"),
    progressTrack: document.getElementById("progressTrack"),
    progressCounter: document.getElementById("progressCounter"),
    gradeRow: document.getElementById("gradeRow"),
    taskRow: document.getElementById("taskRow"),
    taskHint: document.getElementById("taskHint"),
    themeBtn: document.getElementById("themeBtn"),
    themeIcon: document.getElementById("themeIcon"),
    rulesBtn: document.getElementById("rulesBtn"),
    theoryBtn: document.getElementById("theoryBtn"),
    levelBadge: document.getElementById("levelBadge"),
    levelTitle: document.getElementById("levelTitle"),
    textCard: document.getElementById("textCard"),
    charFigure: document.querySelector(".character-figure"),
    charImg: document.getElementById("charImg"),
    charEmoji: document.getElementById("charEmoji"),
    charName: document.getElementById("charName"),
    charSpeech: document.getElementById("charSpeech"),
    sourceZone: document.getElementById("sourceZone"),
    targetZone: document.getElementById("targetZone"),
    sourceCards: document.getElementById("sourceCards"),
    targetCards: document.getElementById("targetCards"),
    sourceCount: document.getElementById("sourceCount"),
    targetCount: document.getElementById("targetCount"),
    sourceEmpty: document.getElementById("sourceEmpty"),
    targetEmpty: document.getElementById("targetEmpty"),
    feedback: document.getElementById("feedback"),
    resetBtn: document.getElementById("resetBtn"),
    checkBtn: document.getElementById("checkBtn"),
    whyBtn: document.getElementById("whyBtn"),
    nextBtn: document.getElementById("nextBtn"),
    startBtn: document.getElementById("startBtn"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    endScore: document.getElementById("endScore"),
    endDetail: document.getElementById("endDetail"),
    theoryToc: document.getElementById("theoryToc"),
    theoryContent: document.getElementById("theoryContent"),
    toast: document.getElementById("toast"),

    shareBtn: document.getElementById("shareBtn"),
    printArea: document.getElementById("printArea"),
    printReportBtn: document.getElementById("printReportBtn"),

    profileBtn: document.getElementById("profileBtn"),
    profileBtnEmoji: document.getElementById("profileBtnEmoji"),
    profileModal: document.getElementById("profileModal"),
    profileAvatarBig: document.getElementById("profileAvatarBig"),
    profileAvatarEmoji: document.getElementById("profileAvatarEmoji"),
    profileName: document.getElementById("profileName"),
    profileAge: document.getElementById("profileAge"),
    emojiGrid: document.getElementById("emojiGrid"),
    colorGrid: document.getElementById("colorGrid"),
    profileSave: document.getElementById("profileSave"),
  };

  /* ===================== Состояние ===================== */
  const state = {
    index: 0,
    checked: false,
    whyOpen: false,
    dragged: null,
    passed: new Set(),
    failed: new Set(),
    openGrade: null,
  };
  const activeHandlers = [];

  const storage = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
  };

  const STORAGE_THEME = "theme";
  const STORAGE_RULES = "rulesSeen";
  const STORAGE_PROFILE = "ege3_profile";
  const STORAGE_PASSED = "ege3_passed";

  /* ===================== Тема ===================== */
  function applyTheme(theme) {
    const v = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", v);
    if (el.themeIcon) el.themeIcon.textContent = v === "dark" ? "☀️" : "🌙";
  }
  function initTheme() {
    const saved = storage.get(STORAGE_THEME);
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (sysDark ? "dark" : "light"));
  }
  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    storage.set(STORAGE_THEME, next);
  }

  /* ===================== Профиль ===================== */
  const profile = {
    name: "",
    age: "",
    avatar: "🐰",
    color: "#6d28d9",
    onboarded: false,
  };
  function loadProfile() {
    try {
      const raw = storage.get(STORAGE_PROFILE);
      if (!raw) return;
      const o = JSON.parse(raw);
      profile.name = String(o.name || "").slice(0, 20);
      profile.age = String(o.age || "");
      profile.avatar = String(o.avatar || "🐰");
      profile.color = String(o.color || "#6d28d9");
      profile.onboarded = !!o.onboarded;
    } catch (e) {}
  }
  function saveProfile() { storage.set(STORAGE_PROFILE, JSON.stringify(profile)); }
  function applyProfileToHeader() {
    if (!el.profileBtnEmoji || !el.profileBtn) return;
    el.profileBtnEmoji.textContent = profile.avatar || "👤";
    el.profileBtn.style.background = profile.color;
    el.profileBtn.style.borderColor = profile.color;
  }
  function renderProfileModal() {
    if (!el.profileModal) return;
    if (el.profileAvatarEmoji) el.profileAvatarEmoji.textContent = profile.avatar;
    if (el.profileAvatarBig) el.profileAvatarBig.style.background = profile.color;
    if (el.profileName) el.profileName.value = profile.name;
    if (el.profileAge) el.profileAge.value = profile.age;
    if (el.emojiGrid) {
      el.emojiGrid.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("selected", b.dataset.emoji === profile.avatar);
      });
    }
    if (el.colorGrid) {
      el.colorGrid.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("selected", b.dataset.color === profile.color);
      });
    }
    if (el.profileSave) {
      el.profileSave.textContent = profile.onboarded ? "💾 Сохранить" : "🚀 Начать игру";
    }
  }

  /* ===================== Прогресс ===================== */
  function loadPassed() {
    try {
      const raw = storage.get(STORAGE_PASSED);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) arr.forEach((i) => state.passed.add(Number(i)));
    } catch (e) {}
  }
  function savePassed() {
    storage.set(STORAGE_PASSED, JSON.stringify(Array.from(state.passed)));
  }

  /* ===================== Очки и время (на один уровень) ===================== */
  const levelStats = { startTime: 0, duration: 0, score: 0, maxScore: 0, correct: 0, wrong: 0 };
  function startLevelTimer() { levelStats.startTime = Date.now(); levelStats.duration = 0; }
  function stopLevelTimer() {
    if (levelStats.startTime) levelStats.duration = Math.round((Date.now() - levelStats.startTime) / 1000);
  }
  function formatDuration(sec) {
    if (sec < 60) return `${sec} сек`;
    return `${Math.floor(sec / 60)} мин ${sec % 60} сек`;
  }

  /* ===================== Вспомогательное ===================== */
  function pickRandom(list) { return list[Math.floor(Math.random() * list.length)]; }
  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2400);
  }
  function setSpeech(text) { if (el.charSpeech) el.charSpeech.textContent = text; }
  function setCharacter(ch) {
    if (!ch) return;
    if (el.charName) el.charName.textContent = ch.name;
    if (el.charEmoji) el.charEmoji.textContent = ch.emoji;
    if (el.charImg) el.charImg.alt = ch.name;
  }

  /* ===================== Классы ===================== */
  const GRADES = LEVELS.reduce((groups, level, index) => {
    let g = groups.find((item) => item.name === level.grade);
    if (!g) { g = { name: level.grade, indices: [] }; groups.push(g); }
    g.indices.push(index);
    return groups;
  }, []);

  function updateProgress() {
    const total = LEVELS.length;
    const done = state.passed.size;
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (el.progressCounter) el.progressCounter.textContent = `${done} / ${total}`;
    if (el.progressFill) el.progressFill.style.width = `${pct}%`;
    if (el.progressTrack) el.progressTrack.setAttribute("aria-valuenow", String(pct));
  }

  function gradeIndexOf(li) { return GRADES.findIndex((g) => g.indices.includes(li)); }
  function currentGradeIndex() { return gradeIndexOf(state.index); }
  function toggleGrade(gi) {
    state.openGrade = state.openGrade === gi ? null : gi;
    renderLevelNav();
  }

  function isGradeComplete(gi) {
    if (gi < 0) return false;
    const group = GRADES[gi];
    return group.indices.every((i) => state.passed.has(i));
  }

  function renderLevelNav() {
    if (!el.gradeRow || !el.taskRow) return;

    el.gradeRow.textContent = "";
    GRADES.forEach((group, gi) => {
      const done = group.indices.filter((i) => state.passed.has(i)).length;
      const complete = done === group.indices.length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "grade-btn";
      if (gi === state.openGrade) btn.classList.add("open");
      if (complete) btn.classList.add("complete");

      const name = document.createElement("span");
      name.className = "grade-name";
      name.textContent = group.name;
      const count = document.createElement("span");
      count.className = "grade-count";
      count.textContent = `${done} / ${group.indices.length}`;
      btn.append(name, count);
      btn.addEventListener("click", () => toggleGrade(gi));
      el.gradeRow.appendChild(btn);
    });

    el.taskRow.textContent = "";
    if (state.openGrade === null) {
      el.taskRow.hidden = true;
      if (el.taskHint) el.taskHint.hidden = false;
      return;
    }
    el.taskRow.hidden = false;
    if (el.taskHint) el.taskHint.hidden = true;

    const group = GRADES[state.openGrade];
    group.indices.forEach((li, pos) => {
      const level = LEVELS[li];
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "station";
      dot.textContent = String(pos + 1);
      dot.title = level.title;

      if (state.passed.has(li)) dot.classList.add("done");
      else if (state.failed.has(li)) dot.classList.add("failed");
      if (li === state.index) dot.classList.add("active");
      if (li !== state.index && !state.passed.has(li) && !state.failed.has(li)) {
        dot.classList.add("future");
      }
      dot.addEventListener("click", () => goToLevel(li));
      el.taskRow.appendChild(dot);
    });
  }

  /* ===================== Карточки ===================== */
  function createCard(text, index) {
    const card = document.createElement("div");
    card.className = "card";
    card.draggable = true;
    card.tabIndex = 0;
    card.dataset.id = String(index);

    const num = document.createElement("span");
    num.className = "card-num";
    num.textContent = String(index + 1);
    const body = document.createElement("span");
    body.className = "card-text";
    body.textContent = text;

    card.append(num, body);
    return card;
  }
  function onDragStart(e) {
    if (state.checked) { e.preventDefault(); return; }
    const card = e.target.closest(".card");
    if (!card) return;
    state.dragged = card;
    card.classList.add("dragging");
    try { e.dataTransfer.setData("text/plain", card.dataset.id); } catch (err) {}
  }
  function onDragEnd() {
    if (state.dragged) state.dragged.classList.remove("dragging");
    state.dragged = null;
    if (el.sourceZone) el.sourceZone.classList.remove("drag-over");
    if (el.targetZone) el.targetZone.classList.remove("drag-over");
  }
  function onDragOver(e) {
    if (state.checked || !state.dragged) return;
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");
  }
  function onDragLeave(e) {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    e.currentTarget.classList.remove("drag-over");
  }
  function onDrop(e) {
    if (state.checked) return;
    e.preventDefault();
    const zone = e.currentTarget;
    zone.classList.remove("drag-over");
    const card = state.dragged;
    if (!card) return;
    const list = zone.querySelector(".zone-cards");
    if (!list || list.contains(card)) {
      state.dragged = null; card.classList.remove("dragging"); refreshZones(); return;
    }
    list.appendChild(card);
    card.classList.remove("dragging");
    state.dragged = null;
    refreshZones();
  }
  function onCardKeydown(e) {
    if (state.checked || (e.key !== "Enter" && e.key !== " ")) return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    const to = card.parentElement === el.sourceCards ? el.targetCards : el.sourceCards;
    to.appendChild(card);
    refreshZones();
  }
  function bindDropZones() {
    const handlers = [
      ["dragstart", onDragStart], ["dragend", onDragEnd],
      ["dragover", onDragOver], ["dragleave", onDragLeave],
      ["drop", onDrop], ["keydown", onCardKeydown],
    ];
    [el.sourceZone, el.targetZone].forEach((zone) => {
      if (!zone) return;
      handlers.forEach(([t, h]) => {
        zone.addEventListener(t, h);
        activeHandlers.push([zone, t, h]);
      });
    });
  }
  function unbindDropZones() {
    activeHandlers.forEach(([z, t, h]) => z.removeEventListener(t, h));
    activeHandlers.length = 0;
  }
  function refreshZones() {
    if (!el.sourceCards || !el.targetCards) return;
    const sc = el.sourceCards.children.length;
    const tc = el.targetCards.children.length;
    if (el.sourceCount) el.sourceCount.textContent = String(sc);
    if (el.targetCount) el.targetCount.textContent = String(tc);
    if (el.sourceEmpty) el.sourceEmpty.hidden = sc > 0;
    if (el.targetEmpty) el.targetEmpty.hidden = tc > 0;
    if (el.checkBtn) el.checkBtn.disabled = state.checked || tc === 0;
  }

  /* ===================== Кнопка «Получить сертификат» ===================== */
  function updateCertButton() {
    if (!el.printReportBtn) return;
    const gi = currentGradeIndex();
    if (gi >= 0 && isGradeComplete(gi)) {
      el.printReportBtn.hidden = false;
    } else {
      el.printReportBtn.hidden = true;
    }
  }

  /* ===================== Загрузка уровня ===================== */
  function loadLevel(index) {
    unbindDropZones();
    state.index = index;
    state.checked = false;
    state.whyOpen = false;
    state.dragged = null;
    state.openGrade = gradeIndexOf(index);

    startLevelTimer();

    const level = LEVELS[index];
    const ch = CHARACTERS[index % CHARACTERS.length];

    if (el.levelBadge) el.levelBadge.textContent = level.grade;
    if (el.levelTitle) el.levelTitle.textContent = level.title;
    if (el.textCard) el.textCard.textContent = level.text;

    setCharacter(ch);
    setSpeech(level.hint);

    if (el.sourceCards) el.sourceCards.textContent = "";
    if (el.targetCards) el.targetCards.textContent = "";
    (level.statements || []).forEach((text, i) => {
      el.sourceCards.appendChild(createCard(text, i));
    });

    if (el.feedback) {
      el.feedback.hidden = true;
      el.feedback.className = "feedback";
      el.feedback.textContent = "";
    }
    if (el.whyBtn) { el.whyBtn.hidden = true; el.whyBtn.textContent = "🤔 Почему?"; }
    if (el.nextBtn) {
      el.nextBtn.hidden = true;
      el.nextBtn.textContent = index === LEVELS.length - 1 ? "🏁 Завершить" : "➡️ Далее";
    }
    if (el.checkBtn) el.checkBtn.hidden = false;

    if (el.sourceZone) el.sourceZone.classList.remove("locked", "drag-over");
    if (el.targetZone) el.targetZone.classList.remove("locked", "drag-over");

    bindDropZones();
    refreshZones();
    renderLevelNav();
    updateProgress();
    updateCertButton();
  }

  /* ===================== Проверка ===================== */
  function lockCard(c) {
    c.classList.add("locked");
    c.draggable = false;
    c.tabIndex = -1;
  }
  function showFeedback(success, hit, total, wrong, missed) {
    if (!el.feedback) return;
    el.feedback.className = `feedback ${success ? "ok" : "bad"}`;
    el.feedback.hidden = false;
    el.feedback.textContent = "";
    const title = document.createElement("span");
    title.className = "feedback-title";
    const text = document.createElement("p");
    text.style.margin = "0";
    if (success) {
      title.textContent = "🎉 Верно!";
      text.textContent = `Найдено все верные (${total} из ${total}).`;
    } else {
      title.textContent = "🤔 Почти!";
      const parts = [`Верных: ${hit} из ${total}.`];
      if (wrong > 0) parts.push(`Лишних: ${wrong}.`);
      if (missed > 0) parts.push(`Пропущено: ${missed}.`);
      text.textContent = parts.join(" ");
    }
    el.feedback.append(title, text);
  }

  function checkAnswers() {
    if (state.checked) return;
    const level = LEVELS[state.index];
    const correctSet = new Set(level.correct.map((n) => n - 1));
    state.checked = true;
    unbindDropZones();

    const placed = [];
    Array.from(el.targetCards.children).forEach((card) => {
      const id = Number(card.dataset.id);
      placed.push(id);
      card.classList.add(correctSet.has(id) ? "correct" : "incorrect");
      lockCard(card);
    });

    const missed = [];
    Array.from(el.sourceCards.children).forEach((card) => {
      const id = Number(card.dataset.id);
      if (correctSet.has(id)) { card.classList.add("missed"); missed.push(id); }
      lockCard(card);
    });

    const wrong = placed.filter((id) => !correctSet.has(id));
    const hit = placed.filter((id) => correctSet.has(id));
    const success = wrong.length === 0 && missed.length === 0;

    stopLevelTimer();
    const totalWrong = wrong.length + missed.length;
    const score = Math.max(0, hit.length * 10 - totalWrong * 5);
    levelStats.score = score;
    levelStats.maxScore = level.correct.length * 10;
    levelStats.correct = hit.length;
    levelStats.wrong = totalWrong;

    showFeedback(success, hit.length, correctSet.size, wrong.length, missed.length);

    if (success) {
      state.passed.add(state.index);
      state.failed.delete(state.index);
      savePassed();
      setSpeech(pickRandom([
        "Отлично! Ты хорошо чувствуешь текст. 🎉",
        "Верно! Все характеристики найдены правильно. 👏",
        "Здорово! Ты настоящий знаток текста. ⭐",
      ]));
      showToast("Уровень пройден! 🎉");
    } else {
      state.passed.delete(state.index);
      state.failed.add(state.index);
      savePassed();
      setSpeech(pickRandom([
        "Почти получилось! Посмотри разбор и попробуй ещё. 🤔",
        "Есть неточности. Загляни в «Почему?». 📖",
        "Не расстраивайся: главное — разобраться. 💪",
      ]));
    }

    if (el.checkBtn) el.checkBtn.disabled = true;
    if (el.whyBtn) el.whyBtn.hidden = false;
    if (el.nextBtn) el.nextBtn.hidden = false;
    if (el.sourceZone) el.sourceZone.classList.add("locked");
    if (el.targetZone) el.targetZone.classList.add("locked");

    renderLevelNav();
    updateProgress();
    updateCertButton();

    // Если только что прошли последний уровень класса — поздравляем
    if (success) {
      const gi = currentGradeIndex();
      if (gi >= 0 && isGradeComplete(gi)) {
        setTimeout(() => {
          showToast("🏆 Класс пройден! Забери свой сертификат!");
        }, 800);
      }
    }
  }

  /* ===================== Почему ===================== */
  function toggleWhy() {
    if (!state.checked) return;
    state.whyOpen = !state.whyOpen;
    const level = LEVELS[state.index];
    const correctSet = new Set(level.correct.map((n) => n - 1));
    document.querySelectorAll(".card").forEach((card) => {
      const existing = card.querySelector(".card-why");
      if (state.whyOpen && !existing) {
        const id = Number(card.dataset.id);
        const box = document.createElement("div");
        box.className = "card-why";
        const ul = document.createElement("ul");
        ul.className = "why-list";
        const li = document.createElement("li");
        const icon = document.createElement("span");
        icon.textContent = correctSet.has(id) ? "✅" : "❌";
        const span = document.createElement("span");
        span.textContent = level.why[id + 1] || "";
        li.append(icon, span);
        ul.appendChild(li);
        box.appendChild(ul);
        card.appendChild(box);
      } else if (!state.whyOpen && existing) {
        existing.remove();
      }
    });
    if (el.whyBtn) el.whyBtn.textContent = state.whyOpen ? "🙈 Скрыть" : "🤔 Почему?";
  }

  /* ===================== Переходы ===================== */
  function goToLevel(index) {
    if (index === state.index) return;
    const hasUnchecked = !state.checked && el.targetCards && el.targetCards.children.length > 0;
    if (hasUnchecked && !window.confirm("Перейти, не проверив ответ?")) return;
    loadLevel(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function resetLevel() { loadLevel(state.index); }
  function goNext() {
    if (!state.checked) return;
    if (state.index === LEVELS.length - 1) { showEndScreen(); return; }
    loadLevel(state.index + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showEndScreen() {
    const total = LEVELS.length;
    const done = state.passed.size;
    if (el.endScore) el.endScore.textContent = `${done} / ${total}`;
    if (el.endDetail) el.endDetail.textContent = done === total ? "Идеально! 🏅" : "Хорошо! 💪";
    openModal("endModal");
  }

  /* ===================== Модалки ===================== */
  function openModal(id) { const m = document.getElementById(id); if (m) m.hidden = false; }
  function closeModal(id) { const m = document.getElementById(id); if (m) m.hidden = true; }
  function closeTopModal() {
    const opened = Array.from(document.querySelectorAll(".modal-overlay")).filter((o) => !o.hidden);
    if (opened.length > 0) opened[opened.length - 1].hidden = true;
  }

  /* ===================== Шпаргалка ===================== */
  const theorySections = Array.from(document.querySelectorAll(".theory-section"));
  function setActiveToc(id) {
    if (!el.theoryToc) return;
    el.theoryToc.querySelectorAll(".toc-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.target === id);
    });
  }
  function buildTheoryToc() {
    if (!el.theoryToc) return;
    el.theoryToc.textContent = "";
    theorySections.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "toc-btn";
      b.dataset.target = s.id;
      b.textContent = s.dataset.title || s.id;
      b.addEventListener("click", () => {
        s.scrollIntoView({ block: "start", behavior: "smooth" });
        setActiveToc(s.id);
      });
      el.theoryToc.appendChild(b);
    });
    if (theorySections.length > 0) setActiveToc(theorySections[0].id);
  }
  function openTheory() {
    openModal("theoryModal");
    if (el.theoryContent) el.theoryContent.scrollTop = 0;
  }

  /* ===================== Сертификат за класс ===================== */
  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function printReport() {
    if (!el.printArea) return;

    const gi = currentGradeIndex();
    if (gi < 0 || !isGradeComplete(gi)) {
      showToast("Сертификат выдаётся за полностью пройденный класс");
      return;
    }
    const group = GRADES[gi];
    const totalLevelsInGrade = group.indices.length;

    const today = new Date();
    const dateStr = today.toLocaleDateString("ru-RU", {
      day: "2-digit", month: "long", year: "numeric",
    });

    const userName = esc(profile.name || "Игрок");
    const ageStr = profile.age ? `${esc(profile.age)} лет` : "";
    const avatar = esc(profile.avatar || "🐰");

    el.printArea.innerHTML = `
      <div class="cert">
        <img class="cert-bg" src="./images/certificate.png" alt="">
        <div class="cert-field cert-field--avatar">${avatar}</div>
        <div class="cert-field cert-field--name">${userName}</div>
        <div class="cert-field cert-field--age">${ageStr}</div>
        <div class="cert-field cert-field--grade">${esc(group.name)}</div>
        <div class="cert-field cert-field--date">${dateStr}</div>
        <div class="cert-field cert-field--levels">${totalLevelsInGrade} из ${totalLevelsInGrade}</div>
        <div class="cert-field cert-field--percent">100%</div>
      </div>
    `;

    window.print();
  }

  /* ===================== Отправить другу ===================== */
  function encodeLevelLink(levelIndex) {
    try {
      const payload = { v: 1, l: levelIndex };
      const json = JSON.stringify(payload);
      const b64 = btoa(unescape(encodeURIComponent(json)))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      const url = new URL(window.location.href);
      url.hash = "";
      url.search = "?challenge=" + b64;
      return url.toString();
    } catch (e) { return window.location.href; }
  }
  function decodeLevelFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("challenge");
      if (!raw) return null;
      let b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const json = decodeURIComponent(escape(atob(b64)));
      const data = JSON.parse(json);
      if (!data || typeof data.l !== "number") return null;
      if (data.l < 0 || data.l >= LEVELS.length) return null;
      return { levelIndex: data.l };
    } catch (e) { return null; }
  }
  function openShareModal() {
    const modal = document.getElementById("shareModal");
    if (!modal) return;
    const link = encodeLevelLink(state.index);
    const input = document.getElementById("shareLink");
    if (input) input.value = link;
    const text = document.getElementById("shareMessage");
    if (text) {
      const level = LEVELS[state.index];
      text.textContent = `Брось вызов другу: пройди уровень «${level.title}» (${level.grade}).`;
    }
    openModal("shareModal");
  }
  async function copyShareLink() {
    const input = document.getElementById("shareLink");
    if (!input) return;
    input.select();
    input.setSelectionRange(0, 99999);
    try {
      await navigator.clipboard.writeText(input.value);
      showToast("Ссылка скопирована 📋");
    } catch (e) {
      document.execCommand("copy");
      showToast("Ссылка скопирована 📋");
    }
  }

  /* ===================== Инициализация ===================== */
  function init() {
    initTheme();

    if (el.charImg) {
      el.charImg.addEventListener("load", () => {
        if (el.charFigure) {
          el.charFigure.classList.add("has-image");
          el.charFigure.classList.remove("has-emoji");
        }
      });
      el.charImg.addEventListener("error", () => {
        if (el.charFigure) {
          el.charFigure.classList.add("has-emoji");
          el.charFigure.classList.remove("has-image");
        }
      });
    }

    if (el.checkBtn) el.checkBtn.addEventListener("click", checkAnswers);
    if (el.resetBtn) el.resetBtn.addEventListener("click", resetLevel);
    if (el.whyBtn) el.whyBtn.addEventListener("click", toggleWhy);
    if (el.nextBtn) el.nextBtn.addEventListener("click", goNext);
    if (el.themeBtn) el.themeBtn.addEventListener("click", toggleTheme);

    if (el.shareBtn) el.shareBtn.addEventListener("click", openShareModal);
    const shareCopy = document.getElementById("shareCopyBtn");
    if (shareCopy) shareCopy.addEventListener("click", copyShareLink);

    if (el.printReportBtn) el.printReportBtn.addEventListener("click", printReport);

    if (el.theoryBtn) el.theoryBtn.addEventListener("click", openTheory);
    if (el.theoryContent) {
      el.theoryContent.addEventListener("scroll", () => {
        if (!el.theoryContent) return;
        const content = el.theoryContent;
        const contentTop = content.getBoundingClientRect().top;
        const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 2;
        let current = theorySections[0];
        theorySections.forEach((s) => {
          if (s.getBoundingClientRect().top - contentTop <= 48) current = s;
        });
        if (atBottom) current = theorySections[theorySections.length - 1];
        if (current) setActiveToc(current.id);
      });
    }
    if (el.rulesBtn) el.rulesBtn.addEventListener("click", () => openModal("rulesModal"));
    if (el.startBtn) el.startBtn.addEventListener("click", () => {
      closeModal("rulesModal");
      storage.set(STORAGE_RULES, "1");
    });
    if (el.playAgainBtn) el.playAgainBtn.addEventListener("click", () => window.location.reload());

    /* Профиль */
    if (el.profileBtn) {
      el.profileBtn.addEventListener("click", () => {
        renderProfileModal();
        openModal("profileModal");
      });
    }
    if (el.emojiGrid) {
      el.emojiGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-emoji]");
        if (!btn) return;
        profile.avatar = btn.dataset.emoji;
        if (el.profileAvatarEmoji) el.profileAvatarEmoji.textContent = profile.avatar;
        el.emojiGrid.querySelectorAll("button").forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
      });
    }
    if (el.colorGrid) {
      el.colorGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-color]");
        if (!btn) return;
        profile.color = btn.dataset.color;
        if (el.profileAvatarBig) el.profileAvatarBig.style.background = profile.color;
        el.colorGrid.querySelectorAll("button").forEach((b) => {
          b.classList.toggle("selected", b === btn);
        });
      });
    }
    if (el.profileSave) {
      el.profileSave.addEventListener("click", () => {
        profile.name = (el.profileName.value || "").trim().slice(0, 20);
        profile.age = el.profileAge.value || "";
        profile.onboarded = true;
        saveProfile();
        applyProfileToHeader();
        closeModal("profileModal");
        showToast(profile.name ? `Привет, ${profile.name}! 👋` : "Профиль сохранён");
      });
    }

    buildTheoryToc();

    document.querySelectorAll("[data-close]").forEach((b) => {
      b.addEventListener("click", () => closeModal(b.dataset.close));
    });
    document.querySelectorAll(".modal-overlay").forEach((o) => {
      o.addEventListener("click", (e) => {
        if (e.target === o) o.hidden = true;
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeTopModal();
    });

    /* Старт */
    loadProfile();
    loadPassed();
    applyProfileToHeader();
    loadLevel(0);

    const challenge = decodeLevelFromUrl();
    if (challenge) {
      setTimeout(() => {
        loadLevel(challenge.levelIndex);
        showToast("Тебе вызов! Пройди этот уровень 🎯");
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, "", window.location.pathname);
        }
      }, 300);
    }

    if (!storage.get(STORAGE_RULES)) {
      openModal("rulesModal");
    }
  }

  init();
})();

/* =========================================================================
   ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
   Основной тренажёр и три новые механики живут в отдельных секциях.
   Переключение не трогает состояние старой игры: она просто скрывается.
   ========================================================================= */
(() => {
  "use strict";

  const buttons = Array.from(document.querySelectorAll(".mode-btn[data-screen]"));
  const screens = Array.from(document.querySelectorAll(".app-screen"));
  if (!buttons.length || !screens.length) return;

  function activate(id) {
    screens.forEach((screen) => {
      screen.hidden = screen.id !== id;
    });
    buttons.forEach((btn) => {
      const isActive = btn.dataset.screen === id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => activate(btn.dataset.screen));
  });
})();

/* =========================================================================
   4 КЛАСС — МЕМО-ПАРЫ
   Карточки «красивое слово» ↔ «секрет». Ходы считаются по попыткам,
   таймер запускается с первого клика, в конце — экран победы.
   ========================================================================= */
(() => {
  "use strict";

  const data = INTERACTIVE_DATA.memo;
  const screen = document.getElementById("memoScreen");
  if (!data || !screen) return;

  const el = {
    story: document.getElementById("memoStory"),
    grid: document.getElementById("memoGrid"),
    pairs: document.getElementById("memoPairs"),
    moves: document.getElementById("memoMoves"),
    timer: document.getElementById("memoTimer"),
    status: document.getElementById("memoStatus"),
    secret: document.getElementById("memoSecret"),
    secretTerm: document.getElementById("memoSecretTerm"),
    secretPair: document.getElementById("memoSecretPair"),
    secretText: document.getElementById("memoSecretText"),
    win: document.getElementById("memoWin"),
    winTitle: document.getElementById("memoWinTitle"),
    winText: document.getElementById("memoWinText"),
    restart: document.getElementById("memoRestart"),
    restartTop: document.getElementById("memoRestartTop"),
  };
  if (!el.grid) return;

  const totalPairs = data.pairs.length;

  if (el.story && data.story) {
    const label = document.createElement("strong");
    label.textContent = "Лесная сказка. ";
    el.story.textContent = data.story;
    el.story.prepend(label);
  }

  const state = {
    first: null,
    second: null,
    lock: false,
    moves: 0,
    matched: 0,
    elapsed: 0,
    startedAt: 0,
    timerId: null,
    round: 0,
  };

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function updateTimer() {
    if (el.timer) el.timer.textContent = formatClock(state.elapsed);
  }

  function startTimer() {
    if (state.timerId) return;
    state.startedAt = Date.now() - state.elapsed * 1000;
    state.timerId = window.setInterval(() => {
      state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
      updateTimer();
    }, 250);
  }

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function makeCard(item, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memo-card";
    card.dataset.pair = item.pair;
    card.dataset.pairIndex = String(item.pairIndex);
    card.dataset.kind = item.kind;
    card.dataset.text = item.text;
    card.dataset.index = String(index);
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", `Карточка ${index + 1}, закрыта`);

    const inner = document.createElement("span");
    inner.className = "memo-card-inner";

    const front = document.createElement("span");
    front.className = "memo-card-face memo-card-front";
    front.setAttribute("aria-hidden", "true");
    const frontMark = document.createElement("span");
    frontMark.className = "memo-card-front-mark";
    frontMark.textContent = "?";
    const frontHint = document.createElement("span");
    frontHint.className = "memo-card-front-hint";
    frontHint.textContent = "открой";
    front.append(frontMark, frontHint);

    const back = document.createElement("span");
    back.className = "memo-card-face memo-card-back";
    const kind = document.createElement("span");
    kind.className = "memo-card-kind";
    kind.textContent = item.kind === "word" ? "красивое слово" : "секрет";
    const text = document.createElement("span");
    text.className = "memo-card-text";
    text.textContent = item.text;
    back.append(kind, text);

    inner.append(front, back);
    card.appendChild(inner);
    card.addEventListener("click", () => openCard(card));
    return card;
  }

  function render() {
    el.grid.textContent = "";
    const deck = [];
    data.pairs.forEach((pair, pairIndex) => {
      deck.push({
        pair: `pair-${pairIndex}`,
        pairIndex,
        kind: "word",
        text: pair.word,
      });
      deck.push({
        pair: `pair-${pairIndex}`,
        pairIndex,
        kind: "secret",
        text: pair.secret,
      });
    });
    shuffle(deck).forEach((item, index) => {
      el.grid.appendChild(makeCard(item, index));
    });
  }

  function closePair(a, b) {
    [a, b].forEach((card) => {
      card.classList.remove("open", "mismatch");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute(
        "aria-label",
        `Карточка ${Number(card.dataset.index) + 1}, закрыта`
      );
    });
    state.first = null;
    state.second = null;
    state.lock = false;
    if (el.status) {
      el.status.textContent = "Карточки перевёрнуты. Попробуй другую пару.";
    }
  }

  function showSecret(pair) {
    if (!el.secret || !pair) return;
    if (el.secretTerm) el.secretTerm.textContent = pair.term || "Средство выразительности";
    if (el.secretPair) {
      el.secretPair.textContent = `${pair.word} = ${pair.secret}`;
    }
    if (el.secretText) el.secretText.textContent = pair.explanation || "";
    el.secret.hidden = false;
  }

  function win() {
    stopTimer();
    if (state.startedAt) {
      state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    }
    updateTimer();
    if (el.win) el.win.hidden = false;
    if (el.winText) {
      el.winText.textContent =
        `Найдено ${totalPairs} пар за ${state.moves} ходов. ` +
        `Время: ${formatClock(state.elapsed)}.`;
    }
    if (el.status) el.status.textContent = "Все пары найдены! Молодец! 🎉";
    if (el.winTitle) el.winTitle.focus();
  }

  function openCard(card) {
    if (
      state.lock ||
      card.classList.contains("matched") ||
      card.classList.contains("open")
    ) {
      return;
    }

    startTimer();
    card.classList.add("open");
    card.setAttribute("aria-pressed", "true");
    const kindLabel = card.dataset.kind === "word" ? "красивое слово" : "секрет";
    card.setAttribute(
      "aria-label",
      `Карточка: ${card.dataset.text}. ${kindLabel}.`
    );

    if (!state.first) {
      state.first = card;
      if (el.status) {
        el.status.textContent = "Открой ещё одну карточку и проверь пару.";
      }
      return;
    }

    state.second = card;
    state.moves += 1;
    if (el.moves) el.moves.textContent = String(state.moves);
    state.lock = true;

    const a = state.first;
    const b = card;
    const round = state.round;
    const pairData = data.pairs[Number(a.dataset.pairIndex)];

    if (a.dataset.pair === b.dataset.pair) {
      window.setTimeout(() => {
        if (round !== state.round) return;
        [a, b].forEach((item) => {
          item.classList.add("matched");
          item.setAttribute("aria-disabled", "true");
          item.setAttribute(
            "aria-label",
            `Пара найдена: ${item.dataset.text}.`
          );
        });
        state.matched += 1;
        if (el.pairs) el.pairs.textContent = `${state.matched} / ${totalPairs}`;
        state.first = null;
        state.second = null;
        state.lock = false;
        if (pairData) showSecret(pairData);
        if (el.status) {
          el.status.textContent = pairData
            ? `Пара найдена! Это ${(pairData.term || "средство выразительности").toLowerCase()}. ` +
              `Осталось пар: ${totalPairs - state.matched}.`
            : `Пара найдена! Осталось пар: ${totalPairs - state.matched}.`;
        }
        if (state.matched === totalPairs) win();
      }, 450);
    } else {
      if (el.status) {
        el.status.textContent =
          "Это не пара. Посмотри ещё раз и запомни слова.";
      }
      [a, b].forEach((item) => item.classList.add("mismatch"));
      window.setTimeout(() => {
        if (round === state.round) closePair(a, b);
      }, 800);
    }
  }

  function restart(scrollToTop) {
    stopTimer();
    state.round += 1;
    state.first = null;
    state.second = null;
    state.lock = false;
    state.moves = 0;
    state.matched = 0;
    state.elapsed = 0;
    state.startedAt = 0;

    if (el.moves) el.moves.textContent = "0";
    if (el.pairs) el.pairs.textContent = `0 / ${totalPairs}`;
    if (el.win) el.win.hidden = true;
    if (el.secret) el.secret.hidden = true;
    if (el.secretTerm) el.secretTerm.textContent = "";
    if (el.secretPair) el.secretPair.textContent = "";
    if (el.secretText) el.secretText.textContent = "";
    if (el.status) {
      el.status.textContent = "Нажми на любую карточку, чтобы начать.";
    }
    updateTimer();
    render();
    if (scrollToTop) {
      screen.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }

  if (el.restart) el.restart.addEventListener("click", () => restart(true));
  if (el.restartTop) el.restartTop.addEventListener("click", () => restart(true));

  restart(false);
})();

/* =========================================================================
   5 КЛАСС — КЛИКАБЕЛЬНЫЙ ТЕКСТ
   Правильные фрагменты размечены в данных: <span data-correct="true">.
   Клик по верному фрагменту — зелёная подсветка и подсказка с определением.
   Клик мимо — shake-анимация. После лимита ошибок показывается ответ.
   ========================================================================= */
(() => {
  "use strict";

  const data = INTERACTIVE_DATA.clickText;
  const screen = document.getElementById("clickTextScreen");
  if (!data || !screen) return;

  const el = {
    body: document.getElementById("clickTextBody"),
    task: document.getElementById("clickTextTask"),
    step: document.getElementById("clickTextStep"),
    mistakes: document.getElementById("clickTextMistakes"),
    status: document.getElementById("clickTextStatus"),
    next: document.getElementById("clickTextNext"),
    restart: document.getElementById("clickTextRestart"),
    result: document.getElementById("clickTextResult"),
    resultTitle: document.getElementById("clickTextResultTitle"),
    resultText: document.getElementById("clickTextResultText"),
    again: document.getElementById("clickTextAgain"),
    tooltip: document.getElementById("clickTooltip"),
    tooltipTerm: document.getElementById("clickTooltipTerm"),
    tooltipDef: document.getElementById("clickTooltipDef"),
  };
  if (!el.body) return;

  const maxMistakes = Number(data.maxMistakes) || 3;
  const state = {
    index: 0,
    wrong: 0,
    solved: false,
    found: 0,
    firstTry: 0,
    revealed: 0,
    round: 0,
  };
  let tooltipAnchor = null;

  function hideTooltip() {
    if (el.tooltip) el.tooltip.hidden = true;
    tooltipAnchor = null;
  }

  function positionTooltip(anchor) {
    const rect = anchor.getBoundingClientRect();
    const width = el.tooltip.offsetWidth;
    const height = el.tooltip.offsetHeight;
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));
    let top = rect.top - height - 12;
    if (top < 12) top = rect.bottom + 12;
    if (top + height > window.innerHeight - 12) {
      top = Math.max(12, window.innerHeight - height - 12);
    }
    el.tooltip.style.left = `${left}px`;
    el.tooltip.style.top = `${top}px`;
  }

  function showTooltip(anchor, title, definition) {
    if (!el.tooltip || !el.tooltipTerm || !el.tooltipDef) return;
    el.tooltipTerm.textContent = title;
    el.tooltipDef.textContent = definition;
    el.tooltip.hidden = false;
    tooltipAnchor = anchor;
    positionTooltip(anchor);
  }

  /* Держим подсказку рядом с фрагментом при прокрутке и изменении размера. */
  function keepTooltipInPlace() {
    /* На телефоне подсказка стоит в потоке под текстом — её не двигаем. */
    if (window.matchMedia("(max-width: 620px)").matches) return;
    if (!tooltipAnchor || !el.tooltip || el.tooltip.hidden) return;
    if (!tooltipAnchor.getClientRects().length) {
      hideTooltip();
      return;
    }
    const rect = tooltipAnchor.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      hideTooltip();
      return;
    }
    positionTooltip(tooltipAnchor);
  }

  /* Разбиваем текст на слова, чтобы можно было нажать на любое место. */
  function wrapWords(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach((node) => {
      const value = node.nodeValue;
      if (!value || !value.trim()) return;

      const fragment = document.createDocumentFragment();
      value.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          fragment.appendChild(document.createTextNode(part));
          return;
        }
        const word = document.createElement("span");
        word.className = "click-word";
        word.textContent = part;
        word.tabIndex = 0;
        word.setAttribute("role", "button");
        fragment.appendChild(word);
      });
      node.parentNode.replaceChild(fragment, node);
    });
  }

  function updateMistakes() {
    if (!el.mistakes) return;
    el.mistakes.textContent = `Ошибки: ${state.wrong} из ${maxMistakes}`;
    el.mistakes.classList.toggle("is-limit", state.wrong >= maxMistakes);
  }

  function getCorrectInfo(target) {
    return {
      term: (target.dataset.term || "средство выразительности").trim(),
      definition: (target.dataset.definition || "").trim(),
    };
  }

  function lockWords() {
    el.body.querySelectorAll(".click-word").forEach((word) => {
      word.tabIndex = -1;
      word.setAttribute("aria-disabled", "true");
    });
  }

  function handleCorrect(target) {
    if (state.solved) return;
    state.solved = true;
    state.found += 1;
    lockWords();
    if (state.wrong === 0) state.firstTry += 1;

    target.classList.add("ct-correct");
    el.body.classList.add("ct-solved");
    const info = getCorrectInfo(target);
    showTooltip(target, info.term, info.definition);

    if (el.status) {
      el.status.textContent =
        `Верно! Это ${info.term.toLowerCase()}. Объяснение — в подсказке.`;
    }
    if (el.next) {
      el.next.hidden = false;
      el.next.textContent =
        state.index === data.items.length - 1
          ? "🏁 Показать результат"
          : "➡️ Следующий текст";
      el.next.focus({ preventScroll: true });
    }
  }

  function revealAnswer() {
    /* Если ученик успел найти верный фрагмент, ответ не перезаписываем. */
    if (state.solved) return;
    state.solved = true;
    state.revealed += 1;
    lockWords();
    const target = el.body.querySelector('[data-correct="true"]');
    el.body.classList.add("ct-solved");

    if (!target) {
      if (el.status) el.status.textContent = "Попытки закончились.";
      if (el.next) el.next.hidden = false;
      return;
    }

    target.classList.add("ct-reveal");
    const info = getCorrectInfo(target);
    showTooltip(target, `Правильный ответ: ${info.term}`, info.definition);
    if (el.status) {
      el.status.textContent =
        `Попытки закончились. Правильный ответ: «${target.textContent.trim()}». ` +
        `Объяснение — в подсказке.`;
    }
    if (el.next) {
      el.next.hidden = false;
      el.next.textContent =
        state.index === data.items.length - 1
          ? "🏁 Показать результат"
          : "➡️ Следующий текст";
      el.next.focus({ preventScroll: true });
    }
  }

  function handleWrong(word) {
    if (state.solved) return;
    state.wrong += 1;
    updateMistakes();

    word.classList.add("ct-shake");
    window.setTimeout(() => word.classList.remove("ct-shake"), 500);

    if (state.wrong >= maxMistakes) {
      if (el.status) el.status.textContent = "Попытки закончились. Смотри ответ.";
      const round = state.round;
      window.setTimeout(() => {
        if (round === state.round) revealAnswer();
      }, 320);
      return;
    }

    if (el.status) {
      el.status.textContent =
        `Пока не то. Попробуй ещё! Осталось попыток: ${maxMistakes - state.wrong}.`;
    }
  }

  function renderItem() {
    const item = data.items[state.index];
    state.round += 1;
    state.wrong = 0;
    state.solved = false;
    hideTooltip();

    if (el.result) el.result.hidden = true;
    if (el.body) {
      el.body.hidden = false;
      el.body.classList.remove("ct-solved");
      el.body.innerHTML = item.html;
      wrapWords(el.body);
      el.body
        .querySelectorAll('[data-correct="true"]')
        .forEach((target) => target.classList.add("ct-target"));
    }
    if (el.task) {
      el.task.hidden = false;
      el.task.textContent = item.task;
    }
    if (el.step) {
      el.step.textContent = `Текст ${state.index + 1} из ${data.items.length}`;
    }
    updateMistakes();
    if (el.mistakes) el.mistakes.classList.remove("is-limit");
    if (el.status) {
      el.status.textContent = "Нажми на слово или фразу в тексте.";
    }
    if (el.next) el.next.hidden = true;
    if (el.restart) el.restart.hidden = false;
  }

  function finish() {
    state.solved = true;
    hideTooltip();
    if (el.body) el.body.hidden = true;
    if (el.task) el.task.hidden = true;
    if (el.next) el.next.hidden = true;
    if (el.restart) el.restart.hidden = true;
    if (el.result) el.result.hidden = false;
    if (el.resultText) {
      el.resultText.textContent =
        `Правильно найдено: ${state.found} из ${data.items.length}. ` +
        `С первой попытки: ${state.firstTry}. ` +
        `Ответ показан: ${state.revealed}.`;
    }
    if (el.resultTitle) el.resultTitle.focus();
  }

  function next() {
    if (state.index < data.items.length - 1) {
      state.index += 1;
      renderItem();
      screen.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    finish();
  }

  function restart() {
    state.index = 0;
    state.wrong = 0;
    state.solved = false;
    state.found = 0;
    state.firstTry = 0;
    state.revealed = 0;
    if (el.result) el.result.hidden = true;
    if (el.restart) el.restart.hidden = false;
    renderItem();
    screen.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  el.body.addEventListener("click", (event) => {
    if (state.solved) return;
    const target = event.target.closest('[data-correct="true"]');
    if (target && el.body.contains(target)) {
      handleCorrect(target);
      return;
    }
    const word = event.target.closest(".click-word");
    if (word && el.body.contains(word)) handleWrong(word);
  });

  /* Клавиатурный доступ: Tab выбирает слово, Enter/пробел нажимает его. */
  el.body.addEventListener("keydown", (event) => {
    const word = event.target.closest(".click-word");
    if (!word || !el.body.contains(word)) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      word.click();
    }
  });

  if (el.next) el.next.addEventListener("click", next);
  if (el.restart) el.restart.addEventListener("click", restart);
  if (el.again) el.again.addEventListener("click", restart);
  window.addEventListener("scroll", keepTooltipInPlace, { passive: true });
  window.addEventListener("resize", keepTooltipInPlace);

  renderItem();
})();

/* =========================================================================
   10–11 КЛАСС — ЭКЗАМЕН
   10 текстов, 15 минут. Нужно выбрать верные утверждения (2–4 из 5).
   Проверка и объяснения — только после завершения.
   ========================================================================= */
(() => {
  "use strict";

  const data = INTERACTIVE_DATA.exam;
  const screen = document.getElementById("examScreen");
  if (!data || !screen) return;

  const tasks = Array.isArray(data.tasks) ? data.tasks : [];

  const el = {
    start: document.getElementById("examStart"),
    play: document.getElementById("examPlay"),
    result: document.getElementById("examResult"),
    startBtn: document.getElementById("examStartBtn"),
    progress: document.getElementById("examProgress"),
    timer: document.getElementById("examTimer"),
    score: document.getElementById("examScore"),
    questionText: document.getElementById("examQuestionText"),
    questionPrompt: document.getElementById("examQuestionPrompt"),
    options: document.getElementById("examOptions"),
    answerBtn: document.getElementById("examAnswerBtn"),
    nextBtn: document.getElementById("examNextBtn"),
    resultTitle: document.getElementById("examResultTitle"),
    resultScore: document.getElementById("examResultScore"),
    resultNote: document.getElementById("examResultNote"),
    review: document.getElementById("examReview"),
    restart: document.getElementById("examRestart"),
    backBtn: document.getElementById("examBackBtn"),
  };
  if (!el.start || !el.play || !el.result || !tasks.length) return;

  const total = tasks.length;
  const examInfo = document.getElementById("examModeExamInfo");
  if (examInfo) {
    const minutes = Math.round(data.timerSeconds / 60);
    examInfo.textContent = `${minutes} минут на ${total} заданий.`;
  }

  const state = {
    index: 0,
    selected: new Set(),
    answered: false,
    answers: [],
    timerId: null,
    timeLeft: 0,
    endsAt: 0,
    finished: true,
  };

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimer() {
    if (!el.timer) return;
    el.timer.textContent = formatClock(state.timeLeft);
    el.timer.classList.toggle("is-urgent", state.timeLeft <= 60);
    el.timer.setAttribute(
      "aria-label",
      `Осталось времени: ${formatClock(state.timeLeft)}`
    );
  }

  function startTimer() {
    stopTimer();
    state.endsAt = Date.now() + state.timeLeft * 1000;
    updateTimer();
    state.timerId = window.setInterval(() => {
      state.timeLeft = Math.max(
        0,
        Math.ceil((state.endsAt - Date.now()) / 1000)
      );
      updateTimer();
      if (state.timeLeft <= 0) {
        stopTimer();
        finishSession(true);
      }
    }, 250);
  }

  function updateScore() {
    if (!el.score) return;
    const answeredCount = state.answers.filter(Boolean).length;
    el.score.textContent = `Отвечено: ${answeredCount} из ${total}`;
  }

  function showStart(scrollToTop) {
    stopTimer();
    state.finished = true;
    if (el.start) el.start.hidden = false;
    if (el.play) el.play.hidden = true;
    if (el.result) el.result.hidden = true;
    if (scrollToTop) {
      screen.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }

  function renderTask() {
    const task = tasks[state.index];
    state.selected = new Set();
    state.answered = false;

    if (el.questionText) el.questionText.textContent = task.text;
    if (el.questionPrompt) {
      el.questionPrompt.textContent =
        "Выберите верные утверждения. Их может быть от 2 до 4.";
    }

    if (el.options) {
      el.options.textContent = "";
      task.statements.forEach((statement, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "exam-statement";
        button.dataset.index = String(index);
        button.setAttribute("aria-pressed", "false");

        const marker = document.createElement("span");
        marker.className = "exam-statement-marker";
        marker.textContent = String(index + 1);
        const text = document.createElement("span");
        text.className = "exam-statement-text";
        text.textContent = statement;

        button.append(marker, text);
        button.addEventListener("click", () =>
          toggleStatement(index, button)
        );
        el.options.appendChild(button);
      });
    }

    if (el.answerBtn) {
      el.answerBtn.hidden = false;
      el.answerBtn.disabled = true;
    }
    if (el.nextBtn) el.nextBtn.hidden = true;
    if (el.progress) {
      el.progress.textContent = `Задание ${state.index + 1} из ${total}`;
    }

    updateScore();

    if (el.questionPrompt) {
      el.questionPrompt.setAttribute("tabindex", "-1");
      el.questionPrompt.focus({ preventScroll: true });
    }
  }

  function toggleStatement(index, button) {
    if (state.answered) return;
    if (state.selected.has(index)) state.selected.delete(index);
    else state.selected.add(index);

    const active = state.selected.has(index);
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
    if (el.answerBtn) el.answerBtn.disabled = state.selected.size === 0;
  }

  function answerTask() {
    if (state.answered || state.selected.size === 0) return;

    const task = tasks[state.index];
    const correctSet = new Set(task.correct.map((number) => number - 1));
    const selected = Array.from(state.selected).sort((a, b) => a - b);
    const exact =
      selected.length === correctSet.size &&
      selected.every((index) => correctSet.has(index));

    state.answered = true;
    state.answers[state.index] = { selected, correct: exact };

    if (el.options) {
      el.options.querySelectorAll(".exam-statement").forEach((option, index) => {
        option.classList.remove("selected");
        option.classList.add("is-locked");
        option.setAttribute("aria-disabled", "true");
        option.tabIndex = -1;
        if (state.selected.has(index)) {
          option.classList.add("selected-locked");
        }
      });
    }

    if (el.answerBtn) {
      el.answerBtn.disabled = true;
      el.answerBtn.hidden = true;
    }
    if (el.nextBtn) {
      el.nextBtn.hidden = false;
      el.nextBtn.textContent =
        state.index === total - 1 ? "🏁 Показать результат" : "➡️ Далее";
      el.nextBtn.focus({ preventScroll: true });
    }

    updateScore();
  }

  function buildReview() {
    if (!el.review) return;
    el.review.textContent = "";

    tasks.forEach((task, index) => {
      const answer = state.answers[index];
      const selected = answer ? answer.selected : [];
      const exact = !!(answer && answer.correct);
      const correctSet = new Set(task.correct.map((number) => number - 1));

      const item = document.createElement("li");
      item.className = `exam-review-item ${exact ? "ok" : "bad"}`;

      const status = document.createElement("span");
      status.className = "exam-review-status";
      status.textContent = exact ? "✅" : answer ? "❌" : "⏳";
      status.setAttribute("aria-hidden", "true");

      const body = document.createElement("div");
      body.className = "exam-review-body";

      const title = document.createElement("p");
      title.className = "exam-review-q";
      title.textContent = `${index + 1}. ${task.title}`;

      const summary = document.createElement("p");
      summary.className = "exam-review-line";
      const selectedText = selected.length
        ? selected.map((number) => number + 1).join(", ")
        : "нет";
      summary.textContent =
        `Ваш выбор: ${selectedText}. ` +
        `Верные утверждения: ${task.correct.join(", ")}.`;

      body.append(title, summary);

      const list = document.createElement("ul");
      list.className = "exam-review-statements";

      task.statements.forEach((statement, statementIndex) => {
        const isCorrect = correctSet.has(statementIndex);
        const wasSelected = selected.includes(statementIndex);
        if (!isCorrect && !wasSelected) return;

        let kind = "neutral";
        let icon = "•";
        if (isCorrect && wasSelected) {
          kind = "ok";
          icon = "✅";
        } else if (isCorrect && !wasSelected) {
          kind = "missed";
          icon = "❗";
        } else if (!isCorrect && wasSelected) {
          kind = "extra";
          icon = "❌";
        }

        const line = document.createElement("li");
        line.className = `exam-review-statement ${kind}`;

        const mark = document.createElement("span");
        mark.className = "exam-review-statement-icon";
        mark.textContent = icon;
        mark.setAttribute("aria-hidden", "true");

        const content = document.createElement("span");
        const text = document.createElement("span");
        text.className = "exam-review-statement-text";
        text.textContent = `${statementIndex + 1}. ${statement}`;
        const why = document.createElement("span");
        why.className = "exam-review-statement-why";
        why.textContent = task.why[statementIndex + 1] || "";
        content.append(text, why);
        line.append(mark, content);
        list.appendChild(line);
      });

      body.appendChild(list);
      item.append(status, body);
      el.review.appendChild(item);
    });
  }

  function finishSession(timedOut) {
    if (state.finished) return;
    state.finished = true;
    if (state.endsAt) {
      state.timeLeft = Math.max(
        0,
        Math.ceil((state.endsAt - Date.now()) / 1000)
      );
    }
    stopTimer();

    const correctCount = state.answers.filter(
      (answer) => answer && answer.correct
    ).length;
    const answeredCount = state.answers.filter(Boolean).length;
    const used = data.timerSeconds - state.timeLeft;

    if (el.play) el.play.hidden = true;
    if (el.result) el.result.hidden = false;

    if (el.resultTitle) {
      el.resultTitle.textContent = timedOut
        ? "Время вышло!"
        : "Экзамен завершён";
    }
    if (el.resultScore) {
      el.resultScore.textContent = `${correctCount} из ${total}`;
    }
    if (el.resultNote) {
      el.resultNote.textContent = timedOut
        ? `Время закончилось. Отвечено ${answeredCount} из ${total}. ` +
          `Полностью верных заданий: ${correctCount}.`
        : `Время: ${formatClock(used)} из ${formatClock(data.timerSeconds)}. ` +
          `Полностью верных заданий: ${correctCount} из ${total}.`;
    }

    buildReview();
    if (el.resultTitle) el.resultTitle.focus();
  }

  function nextTask() {
    if (!state.answered) return;
    if (state.index >= total - 1) {
      finishSession(false);
      return;
    }
    state.index += 1;
    renderTask();
    screen.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function startSession() {
    stopTimer();
    state.index = 0;
    state.selected = new Set();
    state.answered = false;
    state.answers = [];
    state.finished = false;

    if (el.start) el.start.hidden = true;
    if (el.result) el.result.hidden = true;
    if (el.play) el.play.hidden = false;
    if (el.timer) {
      el.timer.hidden = false;
      el.timer.classList.remove("is-urgent");
    }

    state.timeLeft = data.timerSeconds;
    updateTimer();
    startTimer();

    renderTask();
    screen.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  if (el.startBtn) el.startBtn.addEventListener("click", startSession);
  if (el.answerBtn) el.answerBtn.addEventListener("click", answerTask);
  if (el.nextBtn) el.nextBtn.addEventListener("click", nextTask);
  if (el.restart) el.restart.addEventListener("click", startSession);
  if (el.backBtn) el.backBtn.addEventListener("click", () => showStart(true));

  showStart(false);
})();
