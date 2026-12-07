(function () {
  // ==================== БИБЛИОТЕКА НОВОСТЕЙ ====================
  const newsLibrary = [
    {
      id: 1,
      headline: "В Москве полностью запретят электросамокаты с понедельника",
      meta: {
        date: "18 июля 2026",
        author: "Пресс-служба",
        site: "msk-news.ru",
      },
      sources: [
        { text: "Администрация Москвы", checked: true },
        { text: "Telegram-канал", checked: false },
        { text: "Проект постановления", checked: true },
        { text: "Скриншот без автора", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Официальный документ",
          "📅 Дата: 17.07.2026",
          "👤 Автор: Департамент",
          "🌐 сайт: docs.gov",
        ],
        facts: [
          "Документ — только проект",
          "Закон ещё не принят",
          "Вступление в силу: не определено",
        ],
        highlight: "документ — только проект. Закон ещё не приняли.",
      },
      headlineOptions: [
        { text: "Власти Москвы рассматривают запрет самокатов", clickbait: false },
        { text: "Самокаты запретили! Москва ликует", clickbait: true },
        { text: "Обсуждается ограничение электросамокатов в Москве", clickbait: false },
        { text: "ШОК! Самокаты исчезнут с улиц Москвы уже в понедельник", clickbait: true },
        { text: "Московские власти готовят запрет электросамокатов", clickbait: false },
        { text: "В мэрии Москвы предложили ограничить самокаты", clickbait: false },
        { text: "Самокаты останутся? Власти Москвы обсуждают меры", clickbait: false },
        { text: "Новые правила для самокатов в Москве: что изменится", clickbait: false },
      ],
    },
    {
      id: 2,
      headline: "В Берлине отменят домашние задания с нового учебного года",
      meta: {
        date: "20 июля 2026",
        author: "Образовательный портал",
        site: "edu-news.de",
      },
      sources: [
        { text: "Министерство образования Берлина", checked: false },
        { text: "Telegram-канал учителей", checked: true },
        { text: "Проект приказа", checked: true },
        { text: "Пост в соцсетях без подписи", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Проект приказа",
          "📅 Дата: 19.07.2026",
          "👤 Автор: Минобр",
          "🌐 сайт: ministry.gov",
        ],
        facts: [
          "Приказ находится на стадии обсуждения",
          "Решение ещё не принято",
          "Многие школы выступают против",
        ],
        highlight: "приказ только обсуждается. Окончательное решение не принято.",
      },
      headlineOptions: [
        { text: "Минобр Берлина рассматривает отмену домашних заданий", clickbait: false },
        { text: "ДЗ отменяют! Учителя Берлина в шоке", clickbait: true },
        { text: "Обсуждается реформа домашних заданий в Берлине", clickbait: false },
        { text: "СЕНСАЦИЯ! Домашку отменят в Берлине навсегда", clickbait: true },
        { text: "Власти Берлина предложили пересмотреть домашние задания", clickbait: false },
        { text: "Новый учебный год в Берлине без ДЗ?", clickbait: false },
        { text: "ЭКСКЛЮЗИВ! Домашние задания отменят в Берлине", clickbait: true },
        { text: "Школы Берлина: реформа домашних заданий на подходе", clickbait: false },
      ],
    },
    {
      id: 3,
      headline: "В парке «Центральный» Парижа установят 76 новых скамеек в конце июля",
      meta: {
        date: "22 июля 2026",
        author: "Городской благоустройство",
        site: "paris-park.fr",
      },
      sources: [
        { text: "Департамент благоустройства Парижа", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Смета проекта", checked: true },
        { text: "Фото с места", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Смета проекта",
          "📅 Дата: 21.07.2026",
          "👤 Автор: Департамент",
          "🌐 сайт: budget.gov",
        ],
        facts: [
          "Смета утверждена на 60 скамеек",
          "Финансирование частично заморожено",
          "Сроки перенесены на август",
        ],
        highlight: "планируется только 60 скамеек, сроки сдвинуты на август.",
      },
      headlineOptions: [
        { text: "В парке «Центральный» Парижа установят 60 скамеек в августе", clickbait: false },
        { text: "76 скамеек! Парк «Центральный» в Париже преобразится", clickbait: true },
        { text: "Благоустройство парка «Центральный» в Париже", clickbait: false },
        { text: "ШОК! Скамейки в парке «Центральный» Парижа откладываются", clickbait: true },
        { text: "Власти Парижа уточнили планы по благоустройству парка", clickbait: false },
        { text: "Новые скамейки в парке «Центральный» Парижа: что известно", clickbait: false },
        { text: "Парк «Центральный» Парижа обновят: новые скамейки", clickbait: false },
        { text: "В парке «Центральный» Парижа появятся новые скамейки", clickbait: false },
      ],
    },
    {
      id: 4,
      headline: "Метро Лондона закроют на ремонт в выходные дни сентября",
      meta: {
        date: "25 июля 2026",
        author: "Транспортный департамент",
        site: "metro-news.uk",
      },
      sources: [
        { text: "Официальное распоряжение", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "График работ", checked: true },
        { text: "Фото с места", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Распоряжение",
          "📅 Дата: 24.07.2026",
          "👤 Автор: Департамент",
          "🌐 сайт: transport.gov",
        ],
        facts: [
          "Ремонт запланирован только на две линии",
          "Закрытие будет частичным",
          "Работы перенесены на сентябрь",
        ],
        highlight: "ремонт только на двух линиях и перенесён на сентябрь.",
      },
      headlineOptions: [
        { text: "Метро Лондона закроют на ремонт частично в сентябре", clickbait: false },
        { text: "Метро Лондона закрывают! Город встанет", clickbait: true },
        { text: "Ремонт метро Лондона: что изменится для пассажиров", clickbait: false },
        { text: "ШОК! Метро Лондона закроют на выходные", clickbait: true },
        { text: "Власти Лондона уточнили планы по ремонту метро", clickbait: false },
        { text: "Метро Лондона будет работать с ограничениями", clickbait: false },
      ],
    },
    {
      id: 5,
      headline: "В Токио появится новый парк развлечений «Сказка» в 2027 году",
      meta: {
        date: "28 июля 2026",
        author: "Департамент культуры",
        site: "culture-news.jp",
      },
      sources: [
        { text: "Проект строительства", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Бюджетная смета", checked: true },
        { text: "Фото будущего парка", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Проект",
          "📅 Дата: 27.07.2026",
          "👤 Автор: Департамент",
          "🌐 сайт: culture.gov",
        ],
        facts: [
          "Строительство начнётся не раньше 2028 года",
          "Бюджет не утверждён",
          "Местоположение ещё не выбрано",
        ],
        highlight: "строительство откладывается на 2028 год, бюджет не утверждён.",
      },
      headlineOptions: [
        { text: "Новый парк развлечений «Сказка» появится в Токио в 2028 году", clickbait: false },
        { text: "Парк развлечений «Сказка» в Токио! Город ждёт чудо", clickbait: true },
        { text: "Власти Токио планируют строительство парка «Сказка»", clickbait: false },
        { text: "СЕНСАЦИЯ! В Токио будет парк аттракционов «Сказка»", clickbait: true },
        { text: "Где построят новый парк «Сказка» в Токио? Пока неизвестно", clickbait: false },
        { text: "Развлечения для всех: новый проект парка «Сказка» в Токио", clickbait: false },
      ],
    },
    {
      id: 6,
      headline: "В Испании откроют первую подводную школу для детей в сентябре",
      meta: {
        date: "1 августа 2026",
        author: "Образовательный вестник",
        site: "edu-spain.es",
      },
      sources: [
        { text: "Министерство образования Испании", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Проект школы", checked: true },
        { text: "Фото из интернета", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Проект школы",
          "📅 Дата: 30.07.2026",
          "👤 Автор: Минобр",
          "🌐 сайт: edu.gov.es",
        ],
        facts: [
          "Школа рассчитана на 30 учеников",
          "Открытие перенесено на январь 2027",
          "Программа ещё не утверждена",
        ],
        highlight: "открытие школы перенесено на январь 2027 года.",
      },
      headlineOptions: [
        { text: "В Испании готовят проект подводной школы для детей", clickbait: false },
        { text: "Подводная школа! Испания удивляет весь мир", clickbait: true },
        { text: "Обсуждается открытие подводной школы в Испании", clickbait: false },
        { text: "СЕНСАЦИЯ! Дети будут учиться под водой в Испании", clickbait: true },
        { text: "Испания планирует открыть необычную школу", clickbait: false },
        { text: "Подводная школа в Испании: проект на стадии обсуждения", clickbait: false },
      ],
    },
    {
      id: 7,
      headline: "В Канаде запретят пластиковые пакеты во всех магазинах с октября",
      meta: {
        date: "3 августа 2026",
        author: "Экологический портал",
        site: "eco-canada.ca",
      },
      sources: [
        { text: "Министерство экологии Канады", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Проект закона", checked: true },
        { text: "Скриншот новости", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Проект закона",
          "📅 Дата: 01.08.2026",
          "👤 Автор: Министерство",
          "🌐 сайт: eco.gov.ca",
        ],
        facts: [
          "Закон касается только крупных сетей",
          "Малые магазины получат отсрочку",
          "Вступление в силу: март 2027",
        ],
        highlight: "запрет коснётся только крупных сетей и вступит в силу в марте 2027.",
      },
      headlineOptions: [
        { text: "Канада готовит закон об ограничении пластиковых пакетов", clickbait: false },
        { text: "Пластик запретили! Канада спасает планету", clickbait: true },
        { text: "В Канаде обсуждают запрет пластиковых пакетов", clickbait: false },
        { text: "ШОК! Пакеты исчезнут из магазинов Канады уже в октябре", clickbait: true },
        { text: "Канада: новые правила для пластиковых пакетов", clickbait: false },
        { text: "Что изменится для покупателей в Канаде", clickbait: false },
      ],
    },
    {
      id: 8,
      headline: "В Австралии нашли новый вид светящихся медуз у побережья Квинсленда",
      meta: {
        date: "6 августа 2026",
        author: "Научный журнал",
        site: "science-au.org",
      },
      sources: [
        { text: "Университет Квинсленда", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Научная статья", checked: true },
        { text: "Фото без автора", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Научная статья",
          "📅 Дата: 04.08.2026",
          "👤 Автор: Университет",
          "🌐 сайт: journal.edu.au",
        ],
        facts: [
          "Вид уже был описан в 2019 году",
          "Новые данные уточняют его поведение",
          "Не является новым открытием",
        ],
        highlight: "вид был описан ещё в 2019 году, это не новое открытие.",
      },
      headlineOptions: [
        { text: "Учёные уточнили данные о светящихся медузах Австралии", clickbait: false },
        { text: "НОВЫЙ ВИД! Австралия шокирована светящимися медузами", clickbait: true },
        { text: "Австралийские биологи изучают светящихся медуз", clickbait: false },
        { text: "СЕНСАЦИЯ! В Австралии нашли неизвестных медуз", clickbait: true },
        { text: "Исследование медуз у побережья Квинсленда", clickbait: false },
        { text: "Что известно о светящихся медузах Австралии", clickbait: false },
      ],
    },
    {
      id: 9,
      headline: "В Норвегии введут четырёхдневную рабочую неделю для всех с 2027 года",
      meta: {
        date: "9 августа 2026",
        author: "Экономический обзор",
        site: "econ-norway.no",
      },
      sources: [
        { text: "Министерство труда Норвегии", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Пилотный проект", checked: true },
        { text: "Скриншот без автора", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Пилотный проект",
          "📅 Дата: 07.08.2026",
          "👤 Автор: Министерство",
          "🌐 сайт: work.gov.no",
        ],
        facts: [
          "Речь идёт только о пилотном проекте",
          "В нём участвуют 12 компаний",
          "Решение по всей стране не принято",
        ],
        highlight: "пока это пилотный проект в 12 компаниях, решение по стране не принято.",
      },
      headlineOptions: [
        { text: "Норвегия запускает пилотный проект четырёхдневной недели", clickbait: false },
        { text: "Четырёхдневка! Норвегия отменяет пятидневку", clickbait: true },
        { text: "В Норвегии тестируют сокращённую рабочую неделю", clickbait: false },
        { text: "ШОК! Норвежцы будут работать 4 дня в неделю", clickbait: true },
        { text: "Что известно о четырёхдневке в Норвегии", clickbait: false },
        { text: "Норвежские компании участвуют в эксперименте", clickbait: false },
      ],
    },
    {
      id: 10,
      headline: "В Италии откроют музей пиццы с дегустацией для всех посетителей",
      meta: {
        date: "12 августа 2026",
        author: "Культурный вестник",
        site: "culture-it.it",
      },
      sources: [
        { text: "Министерство культуры Италии", checked: false },
        { text: "Пост в соцсетях", checked: true },
        { text: "Проект музея", checked: true },
        { text: "Фото из интернета", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Проект музея",
          "📅 Дата: 10.08.2026",
          "👤 Автор: Городской совет",
          "🌐 сайт: culture.gov.it",
        ],
        facts: [
          "Музей откроется в 2028 году",
          "Дегустация не входит в билет",
          "Спонсор ещё не найден",
        ],
        highlight: "музей откроется только в 2028 году, дегустация не входит в билет.",
      },
      headlineOptions: [
        { text: "В Италии готовят проект музея пиццы", clickbait: false },
        { text: "Музей пиццы! Италия угостит всех бесплатно", clickbait: true },
        { text: "Обсуждается открытие музея пиццы в Италии", clickbait: false },
        { text: "СЕНСАЦИЯ! В Италии откроют музей пиццы", clickbait: true },
        { text: "Италия планирует новый музей для туристов", clickbait: false },
        { text: "Что известно о будущем музее пиццы в Италии", clickbait: false },
      ],
    },
    {
      id: 11,
      headline: "В Южной Корее начнут выдавать роботов-помощников пенсионерам",
      meta: {
        date: "15 августа 2026",
        author: "Технологический портал",
        site: "tech-korea.kr",
      },
      sources: [
        { text: "Министерство соцзащиты Кореи", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Пилотная программа", checked: true },
        { text: "Фото из интернета", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Пилотная программа",
          "📅 Дата: 13.08.2026",
          "👤 Автор: Министерство",
          "🌐 сайт: care.gov.kr",
        ],
        facts: [
          "Программа стартует в двух городах",
          "В ней участвуют 500 человек",
          "Роботы пока тестируются",
        ],
        highlight: "программа стартует только в двух городах и охватит 500 человек.",
      },
      headlineOptions: [
        { text: "Южная Корея тестирует роботов-помощников для пенсионеров", clickbait: false },
        { text: "Роботы для всех! Корея раздаёт помощников", clickbait: true },
        { text: "В Корее запускают пилотную программу с роботами", clickbait: false },
        { text: "ШОК! Пенсионеры Кореи получат роботов бесплатно", clickbait: true },
        { text: "Что известно о роботах-помощниках в Корее", clickbait: false },
        { text: "Корея: технологии для пожилых людей", clickbait: false },
      ],
    },
    {
      id: 12,
      headline: "В Бразилии обнаружили новый вид розовых дельфинов в реке Амазонке",
      meta: {
        date: "18 августа 2026",
        author: "Природный вестник",
        site: "nature-br.br",
      },
      sources: [
        { text: "Институт Амазонии", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Научная статья", checked: true },
        { text: "Фото без автора", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Научная статья",
          "📅 Дата: 16.08.2026",
          "👤 Автор: Институт",
          "🌐 сайт: amazon.edu.br",
        ],
        facts: [
          "Розовые дельфины известны с XIX века",
          "Новые данные касаются их численности",
          "Это не новый вид, а уточнение",
        ],
        highlight: "розовые дельфины известны давно, речь о новых данных по численности.",
      },
      headlineOptions: [
        { text: "Учёные уточнили данные о розовых дельфинах Амазонки", clickbait: false },
        { text: "НОВЫЙ ВИД! Бразилия нашла розовых дельфинов", clickbait: true },
        { text: "Исследование розовых дельфинов в Амазонке", clickbait: false },
        { text: "СЕНСАЦИЯ! В Амазонке обнаружили неизвестных дельфинов", clickbait: true },
        { text: "Что известно о розовых дельфинах Бразилии", clickbait: false },
        { text: "Институт Амазонии опубликовал новые данные", clickbait: false },
      ],
    },
    {
      id: 13,
      headline: "В Индии запустят бесплатный Wi-Fi во всех поездах с декабря",
      meta: {
        date: "21 августа 2026",
        author: "Транспортный портал",
        site: "rail-india.in",
      },
      sources: [
        { text: "Министерство железных дорог Индии", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "Пилотный проект", checked: true },
        { text: "Скриншот новости", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Пилотный проект",
          "📅 Дата: 19.08.2026",
          "👤 Автор: Министерство",
          "🌐 сайт: rail.gov.in",
        ],
        facts: [
          "Wi-Fi появится только в 50 поездах",
          "Проект рассчитан на год",
          "Решение по всем поездам не принято",
        ],
        highlight: "Wi-Fi появится только в 50 поездах, решение по всем ещё не принято.",
      },
      headlineOptions: [
        { text: "Индия тестирует бесплатный Wi-Fi в 50 поездах", clickbait: false },
        { text: "Wi-Fi для всех! Индия подключает поезда", clickbait: true },
        { text: "В Индии запускают пилотный проект Wi-Fi в поездах", clickbait: false },
        { text: "ШОК! В поездах Индии появится бесплатный интернет", clickbait: true },
        { text: "Что известно о Wi-Fi в индийских поездах", clickbait: false },
        { text: "Индия: интернет для пассажиров", clickbait: false },
      ],
    },
    {
      id: 14,
      headline: "В Греции запретят строительство высотных домов на островах",
      meta: {
        date: "24 августа 2026",
        author: "Архитектурный вестник",
        site: "arch-greece.gr",
      },
      sources: [
        { text: "Министерство культуры Греции", checked: false },
        { text: "Пост в соцсетях", checked: true },
        { text: "Проект закона", checked: true },
        { text: "Фото из интернета", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 Проект закона",
          "📅 Дата: 22.08.2026",
          "👤 Автор: Парламент",
          "🌐 сайт: culture.gov.gr",
        ],
        facts: [
          "Запрет коснётся только 4 островов",
          "Закон ещё не принят",
          "Обсуждение продлится до ноября",
        ],
        highlight: "запрет коснётся только 4 островов, закон ещё не принят.",
      },
      headlineOptions: [
        { text: "Греция обсуждает ограничение высотного строительства на островах", clickbait: false },
        { text: "Высотки запретят! Греция спасает острова", clickbait: true },
        { text: "В Греции готовят закон о строительстве на островах", clickbait: false },
        { text: "СЕНСАЦИЯ! На островах Греции больше не будет высоток", clickbait: true },
        { text: "Что изменится для застройщиков в Греции", clickbait: false },
        { text: "Греция: новые правила для островов", clickbait: false },
      ],
    },
    {
      id: 15,
      headline: "В Нидерландах посадят миллион деревьев за один день в рамках акции",
      meta: {
        date: "27 августа 2026",
        author: "Экологический портал",
        site: "green-nl.nl",
      },
      sources: [
        { text: "Министерство экологии Нидерландов", checked: true },
        { text: "Пост в соцсетях", checked: false },
        { text: "План акции", checked: true },
        { text: "Фото из интернета", checked: false },
      ],
      factCheck: {
        badges: [
          "📄 План акции",
          "📅 Дата: 25.08.2026",
          "👤 Автор: Министерство",
          "🌐 сайт: eco.gov.nl",
        ],
        facts: [
          "Планируется посадить 100 тысяч деревьев",
          "Акция продлится неделю",
          "Цель — не один день, а семь дней",
        ],
        highlight: "речь о 100 тысячах деревьев и неделе, а не о миллионе за один день.",
      },
      headlineOptions: [
        { text: "Нидерланды планируют посадить 100 тысяч деревьев за неделю", clickbait: false },
        { text: "МИЛЛИОН ДЕРЕВЬЕВ! Нидерланды спасают планету", clickbait: true },
        { text: "Экологическая акция в Нидерландах: подробности", clickbait: false },
        { text: "ШОК! Нидерланды посадят миллион деревьев за день", clickbait: true },
        { text: "Что известно об акции по посадке деревьев в Нидерландах", clickbait: false },
        { text: "Нидерланды: новая экологическая инициатива", clickbait: false },
      ],
    },
  ];

  // ==================== СОСТОЯНИЕ ====================
  let state = {
    rating: 5.0,
    subscribers: 245000,
    currentNewsId: 1,
    factChecked: false,
    newHeadlineChosen: "",
    articlePublished: false,
    gameFinished: false,
  };

  // ==================== DOM ====================
  const ratingDisplay = document.getElementById("ratingDisplay");
  const subscribersDisplay = document.getElementById("subscribersDisplay");
  const headlineDisplay = document.getElementById("headlineDisplay");
  const metaDisplay = document.getElementById("metaDisplay");
  const sourceList = document.getElementById("sourceList");
  const modal = document.getElementById("factModal");
  const modalBadges = document.getElementById("modalBadges");
  const modalFactList = document.getElementById("modalFactList");
  const modalHighlight = document.getElementById("modalHighlight");
  const headlineOptionsContainer = document.getElementById("headlineOptions");
  const checkBtn = document.getElementById("checkBtn");
  const publishBtn = document.getElementById("publishBtn");
  const delayBtn = document.getElementById("delayBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const applyHeadlineBtn = document.getElementById("applyHeadlineBtn");
  const resultMessage = document.getElementById("resultMessage");
  const finalReportDiv = document.getElementById("finalReport");
  const reportContent = document.getElementById("reportContent");
  const themeToggle = document.getElementById("themeToggle");
  const nextNewsBtn = document.getElementById("nextNewsBtn");

  // ==================== ТЁМНАЯ ТЕМА ====================
  let darkMode = false;
  themeToggle.addEventListener("click", function () {
    darkMode = !darkMode;
    document.body.classList.toggle("dark", darkMode);
    themeToggle.textContent = darkMode ? "☀️ Светлая" : "🌙 Тёмная";
  });

  // ==================== УТИЛИТЫ ====================
  function getCurrentNews() {
    return newsLibrary.find((n) => n.id === state.currentNewsId) || newsLibrary[0];
  }

  // ==================== РЕНДЕР НОВОСТИ ====================
  function renderNews() {
    const news = getCurrentNews();
    headlineDisplay.textContent = news.headline;
    metaDisplay.innerHTML = `
      <span>📅 ${news.meta.date}</span>
      <span>✍️ Автор: ${news.meta.author}</span>
      <span>🌐 ${news.meta.site}</span>
    `;

    sourceList.innerHTML = news.sources
      .map(
        (s) =>
          `<span class="source-item ${s.checked ? "checked" : "unchecked"}">${s.checked ? "☑" : "☐"} ${s.text}</span>`,
      )
      .join("");

    state.factChecked = false;
    state.articlePublished = false;
    state.newHeadlineChosen = "";
    finalReportDiv.classList.add("hidden");
    resultMessage.textContent = "🔄 Новая новость загружена. Проверьте факты!";
    resultMessage.style.color = "#1f7b4d";
    if (document.body.classList.contains("dark")) {
      resultMessage.style.color = "#6bbf8a";
    }
  }

  // ==================== РЕНДЕР МОДАЛКИ ФАКТ-ЧЕКА ====================
  function renderModal() {
    const news = getCurrentNews();
    const fc = news.factCheck;

    modalBadges.innerHTML = fc.badges
      .map((b) => `<span class="badge">${b}</span>`)
      .join("");
    modalFactList.innerHTML = fc.facts
      .map((f) => `<li><span class="fact-emoji">📌</span> ${f}</li>`)
      .join("");
    modalHighlight.innerHTML = `<span style="font-weight: 600;">Оказывается,</span> ${fc.highlight}`;

    headlineOptionsContainer.innerHTML = news.headlineOptions
      .map(
        (opt) => `
          <div class="headline-option ${opt.clickbait ? "clickbait" : ""}" data-headline="${opt.text}">
            <span class="check-mark">✅</span> ${opt.text}
          </div>
        `,
      )
      .join("");

    document.querySelectorAll(".headline-option").forEach((el) => {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        document
          .querySelectorAll(".headline-option")
          .forEach((o) => o.classList.remove("selected"));
        this.classList.add("selected");

        const chosen = this.dataset.headline;
        state.newHeadlineChosen = chosen;

        applySelectedHeadline(chosen, this.classList.contains("clickbait"));
      });
    });

    const firstNonClickbait = document.querySelector(
      ".headline-option:not(.clickbait)",
    );
    if (firstNonClickbait) {
      firstNonClickbait.classList.add("selected");
      state.newHeadlineChosen = firstNonClickbait.dataset.headline;
    }
  }

  // ==================== ПРИМЕНЕНИЕ ЗАГОЛОВКА ====================
  function applySelectedHeadline(chosen, isClickbait) {
    if (state.gameFinished) return;
    if (!state.factChecked) {
      setMessage('⚠️ Сначала проверьте факты через кнопку "Проверить"', false);
      return;
    }

    let changed = false;
    if (isClickbait) {
      const penalty = 1.5;
      state.rating = Math.max(1, state.rating - penalty);
      const loss = Math.floor(state.subscribers * 0.12);
      state.subscribers = Math.max(1000, state.subscribers - loss);
      setMessage(
        `❌ Кликбейтный заголовок! Рейтинг -${penalty.toFixed(1)}, подписчики -${Math.round(loss / 1000)}K`,
        false,
      );
      changed = true;
    } else {
      state.rating = Math.min(5.0, state.rating + 0.8);
      const gain = Math.floor(state.subscribers * 0.05);
      state.subscribers = Math.min(1000000, state.subscribers + gain);
      setMessage(
        `✅ Заголовок скорректирован! +0.8 к рейтингу, +${Math.round(gain / 1000)}K подписчиков`,
        true,
      );
      changed = true;
    }

    if (changed) {
      const news = getCurrentNews();
      news.headline = chosen;
      headlineDisplay.textContent = chosen;
      renderStats();
      closeModal();

      if (state.rating <= 3.0) {
        setMessage(
          "⚠️ Рейтинг доверия низкий! Будьте аккуратнее с публикациями.",
          false,
        );
      }
      if (state.articlePublished) {
        generateFinalReport();
      }
    }
  }

  // ==================== СТАТИСТИКА ====================
  function renderStats() {
    state.rating = Math.min(5.0, state.rating);

    let stars = "";
    const full = Math.floor(state.rating);
    const half = state.rating - full > 0.3 ? 1 : 0;
    for (let i = 0; i < 5; i++) {
      if (i < full) stars += "⭐";
      else if (i === full && half) stars += "⭐";
      else stars += "☆";
    }
    ratingDisplay.innerHTML = `${stars} <span style="margin-left: 6px; font-weight: 500;">${state.rating.toFixed(1)}</span>`;
    subscribersDisplay.textContent = `👥 ${state.subscribers.toLocaleString()} подписчиков`;
  }

  function setMessage(msg, isGood = true) {
    resultMessage.textContent = msg;
    resultMessage.style.color = isGood ? "#1f7b4d" : "#a04a4a";
    if (document.body.classList.contains("dark")) {
      resultMessage.style.color = isGood ? "#6bbf8a" : "#e68a8a";
    }
  }

  function showFinalReport(message) {
    finalReportDiv.classList.remove("hidden");
    reportContent.innerHTML = message;
    state.gameFinished = true;
  }

  function openModal() {
    if (state.gameFinished) return;
    renderModal();
    modal.classList.add("active");
  }

  function closeModal() {
    modal.classList.remove("active");
  }

  // ==================== ДЕЙСТВИЯ ====================
  function applyNewHeadline() {
    const selected = document.querySelector(".headline-option.selected");
    if (!selected) {
      setMessage("Выберите заголовок", false);
      return;
    }
    const chosen = selected.dataset.headline;
    const isClickbait = selected.classList.contains("clickbait");
    applySelectedHeadline(chosen, isClickbait);
  }

  function publishArticle() {
    if (state.gameFinished) return;
    if (state.articlePublished) {
      setMessage("Эта новость уже опубликована.", false);
      return;
    }

    const news = getCurrentNews();

    if (!state.factChecked) {
      state.rating = Math.max(1, state.rating - 2.0);
      const loss = Math.floor(state.subscribers * 0.25);
      state.subscribers = Math.max(1000, state.subscribers - loss);
      renderStats();
      setMessage(
        `❌ Информация оказалась недостоверной! Рейтинг -2.0, -${Math.round(loss / 1000)}K подписчиков.`,
        false,
      );
      state.articlePublished = true;
      generateFinalReport();
      return;
    }

    const selected = document.querySelector(".headline-option.selected");
    let chosen = state.newHeadlineChosen;
    if (selected) chosen = selected.dataset.headline;

    const isClickbait = selected
      ? selected.classList.contains("clickbait")
      : false;

    if (isClickbait) {
      state.rating = Math.max(1, state.rating - 1.5);
      const loss = Math.floor(state.subscribers * 0.15);
      state.subscribers = Math.max(1000, state.subscribers - loss);
      renderStats();
      setMessage(
        `❌ Опубликован кликбейт! Рейтинг -1.5, -${Math.round(loss / 1000)}K подписчиков.`,
        false,
      );
    } else {
      state.rating = Math.min(5.0, state.rating + 0.5);
      const gain = Math.floor(state.subscribers * 0.03);
      state.subscribers = Math.min(1000000, state.subscribers + gain);
      renderStats();
      setMessage(
        `✅ Статья опубликована корректно. +0.5 рейтинга, +${Math.round(gain / 1000)}K подписчиков.`,
        true,
      );
    }

    news.headline = chosen;
    headlineDisplay.textContent = chosen;
    state.articlePublished = true;
    generateFinalReport();
  }

  function delayArticle() {
    if (state.gameFinished) return;
    setMessage("⏳ Статья отложена. Вы можете проверить факты позже.", true);
  }

  // ==================== ФИНАЛЬНЫЙ ОТЧЁТ ====================
  function generateFinalReport() {
    const news = getCurrentNews();
    let stars = "";
    const full = Math.floor(state.rating);
    for (let i = 0; i < 5; i++) {
      stars += i < full ? "⭐" : "☆";
    }
    let comment = "";
    if (state.rating >= 4.5)
      comment = "Отличная работа! Вы — настоящий профессионал.";
    else if (state.rating >= 3.5)
      comment = "Хороший результат, но будьте внимательнее к деталям.";
    else
      comment =
        "Рейтинг низкий. Рекомендуем пересмотреть подход к проверке фактов.";

    const reportHtml = `
      <div><strong>📰 Итоговый заголовок:</strong> ${news.headline}</div>
      <div><strong>⭐ Рейтинг доверия:</strong> ${stars} ${state.rating.toFixed(1)}</div>
      <div><strong>👥 Подписчики:</strong> ${state.subscribers.toLocaleString()}</div>
      <div><strong>📌 Статус:</strong> ${state.articlePublished ? "Опубликована" : "Не опубликована"}</div>
      <div style="margin-top: 12px; font-style: italic;">${comment}</div>
      <div style="margin-top: 16px; background: #ded6cb; padding: 10px 18px; border-radius: 40px; transition: background 0.2s;">
        🧠 Совет: всегда проверяйте первоисточники и избегайте кликбейтных заголовков.
      </div>
    `;
    showFinalReport(reportHtml);
    setMessage("🏁 Игра завершена. См. итоговый отчёт.", true);
  }

  // ==================== СЛЕДУЮЩАЯ НОВОСТЬ ====================
  function loadNextNews() {
    if (state.gameFinished) {
      state.gameFinished = false;
      finalReportDiv.classList.add("hidden");
    }

    const currentIndex = newsLibrary.findIndex(
      (n) => n.id === state.currentNewsId,
    );
    const nextIndex = (currentIndex + 1) % newsLibrary.length;
    state.currentNewsId = newsLibrary[nextIndex].id;
    state.factChecked = false;
    state.articlePublished = false;
    state.newHeadlineChosen = "";

    renderNews();
    renderStats();
    setMessage("🔄 Новая новость загружена. Проверьте факты!", true);
  }

  // ==================== ОБРАБОТЧИКИ ====================
  checkBtn.addEventListener("click", function () {
    if (state.gameFinished) return;
    if (state.factChecked) {
      setMessage("Факты уже проверены. Откройте модальное окно снова.", true);
      openModal();
      return;
    }
    state.factChecked = true;
    openModal();
  });

  publishBtn.addEventListener("click", publishArticle);
  delayBtn.addEventListener("click", delayArticle);
  closeModalBtn.addEventListener("click", closeModal);
  applyHeadlineBtn.addEventListener("click", applyNewHeadline);
  nextNewsBtn.addEventListener("click", loadNextNews);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeModal();
    }
  });

  // ==================== ПРАВИЛА ИГРЫ ====================
  const rulesBtn = document.getElementById("rulesBtn");
  const rulesModal = document.getElementById("rulesModal");
  const rulesCloseBtn = document.getElementById("rulesCloseBtn");

  function openRules() {
    rulesModal.classList.add("active");
  }

  function closeRules() {
    rulesModal.classList.remove("active");
  }

  if (rulesBtn) rulesBtn.addEventListener("click", openRules);
  if (rulesCloseBtn) rulesCloseBtn.addEventListener("click", closeRules);

  if (rulesModal) {
    rulesModal.addEventListener("click", function (e) {
      if (e.target === rulesModal) {
        closeRules();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && rulesModal && rulesModal.classList.contains("active")) {
      closeRules();
    }
  });

  // ==================== ИНИЦИАЛИЗАЦИЯ ====================
  renderNews();
  renderStats();
  setMessage("👋 Добро пожаловать! Проверьте факты перед публикацией.", true);
})();