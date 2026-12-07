"use strict";

// ================= ДАННЫЕ (10 постов на каждый уровень) =================
const QUESTIONS_EASY = [
  { postText: "В школе на следующей неделе отменяют уроки из-за ремонта крыши. Кто что думает?", authorName: "Школьные Новости", authorAvatar: "📰", comments: [{ name: "Мария", avatar: "👩", regDate: "3 года назад", text: "Ого, наконец-то высплюсь!", isBot: false, explanation: "Обычный пользователь, аккаунт давний." }, { name: "User_98765", avatar: "none", regDate: "сегодня", text: "Это всё фейк! Никакого ремонта нет, перешлите всем!", isBot: true, explanation: "Пустая аватарка, ник с цифрами, аккаунт создан сегодня и шаблонная паника." }, { name: "Дмитрий", avatar: "👨", regDate: "5 лет назад", text: "А куда тогда девать детей? Опять дома сидеть?", isBot: false, explanation: "Реальный пользователь, задает логичный вопрос." }, { name: "Анна", avatar: "👩‍🎨", regDate: "1 год назад", text: "Спасибо за информацию!", isBot: false, explanation: "Обычный пользователь." }] },
  { postText: "Вышло обновление для популярной игры. Теперь в ней можно летать на драконах!", authorName: "Игровой Блог", authorAvatar: "🎮", comments: [{ name: "Bot_Support", avatar: "none", regDate: "сегодня", text: "Это всё обман, не верьте! Скачать бесплатно по ссылке в профиле.", isBot: true, explanation: "Имя-маркер «Bot_», пустая аватарка, создан сегодня и спам-ссылка." }, { name: "Максим", avatar: "🧑", regDate: "2 года назад", text: "Ура, побежал скачивать!", isBot: false, explanation: "Реальный игрок." }, { name: "Елена", avatar: "👩‍🦰", regDate: "4 года назад", text: "А на телефоне тоже работает?", isBot: false, explanation: "Задает нормальный вопрос." }, { name: "Кирилл", avatar: "🦸‍♂️", regDate: "1 год назад", text: "У меня телефон слабый, не потянет.", isBot: false, explanation: "Живой пользователь." }] },
  { postText: "Учёные доказали, что кошки понимают человеческую речь, просто не подают виду.", authorName: "Наука и Жизнь", authorAvatar: "🔬", comments: [{ name: "Ольга", avatar: "👩", regDate: "3 года назад", text: "Я всегда знала! Моя кошка всё понимает.", isBot: false, explanation: "Реальный человек." }, { name: "Иван12345", avatar: "none", regDate: "1 час назад", text: "Автор молодец! Отличная статья! Подписывайтесь на мой канал!", isBot: true, explanation: "Ник с цифрами, пустая аватарка, новый аккаунт и шаблонная реклама." }, { name: "Сергей", avatar: "🧔", regDate: "5 лет назад", text: "А моя кошка вообще игнорирует меня, даже если кричу.", isBot: false, explanation: "Реальный пользователь делится опытом." }, { name: "Настя", avatar: "👧", regDate: "1 год назад", text: "Ого, интересно. Надо понаблюдать за своим котом.", isBot: false, explanation: "Обычный пользователь." }] },
  { postText: "СРОЧНО! Завтра ожидается магнитная буря, из-за которой может пропасть интернет на весь день!", authorName: "Погода 24/7", authorAvatar: "🌩️", comments: [{ name: "Алексей", avatar: "👨‍💻", regDate: "4 года назад", text: "Опять страшилки? Где ссылка на источник?", isBot: false, explanation: "Реальный пользователь сомневается." }, { name: "Мария", avatar: "👩", regDate: "3 года назад", text: "Надо успеть скачать фильмы на вечер.", isBot: false, explanation: "Реальный человек." }, { name: "Anna_2008", avatar: "none", regDate: "сегодня", text: "А это точно правда? Очень страшно! Перешлите всем!", isBot: true, explanation: "Ник с годом, пустая аватарка, создан сегодня, призыв к панике." }, { name: "Павел", avatar: "🧑‍🔧", regDate: "2 года назад", text: "Скачал себе сериал, буду смотреть без интернета.", isBot: false, explanation: "Обычный пользователь." }] },
  { postText: "В интернете нашли способ получать бесплатные скины в игре. Инструкция внутри.", authorName: "Геймер Секреты", authorAvatar: "💎", comments: [{ name: "Дмитрий", avatar: "🕶️", regDate: "1 год назад", text: "Спасибо, всё сработало! Скины пришли.", isBot: false, explanation: "Пользователь (возможно, наивный)." }, { name: "FreeSkins_Here", avatar: "none", regDate: "сегодня", text: "Пишите мне в лс, скину промокод! Только сегодня!", isBot: true, explanation: "Пустая аватарка, подозрительный ник-приманка, создан сегодня." }, { name: "Игрок228", avatar: "🤖", regDate: "вчера", text: "Спасибо, всё сработало! Автор молодец!", isBot: true, explanation: "Копирует фразу другого пользователя, ник с цифрами." }, { name: "Ксюша", avatar: "👩‍🦳", regDate: "5 лет назад", text: "Обычно это развод на деньги или взлом аккаунта.", isBot: false, explanation: "Адекватный пользователь предупреждает." }] },
  { postText: "Вышла новая версия iOS. В ней добавили тёмную тему для всех приложений.", authorName: "Тех Новости", authorAvatar: "📱", comments: [{ name: "Bot_Helper", avatar: "none", regDate: "сегодня", text: "Скачать бесплатно тут -> ссылка", isBot: true, explanation: "Явный спам от фейкового аккаунта с пустой аватаркой." }, { name: "Никита", avatar: "🧑", regDate: "3 года назад", text: "Наконец-то, глазам стало легче.", isBot: false, explanation: "Реальный пользователь." }, { name: "Екатерина", avatar: "👩", regDate: "4 года назад", text: "А на старые модели телефонов встанет?", isBot: false, explanation: "Реальный вопрос." }, { name: "Артем", avatar: "👦", regDate: "1 год назад", text: "У меня уже обновилось, всё супер.", isBot: false, explanation: "Делится опытом." }] },
  { postText: "Кто-нибудь знает, почему в столовой сегодня не было пирожков с яблоком?", authorName: "Школьный Чат", authorAvatar: "🏫", comments: [{ name: "Иван_Иванов_1", avatar: "none", regDate: "1 час назад", text: "Это происки конкурентов! Перешлите всем!", isBot: true, explanation: "Странный ник, пустая аватарка, неадекватный комментарий." }, { name: "Маша", avatar: "👧", regDate: "2 года назад", text: "Их разобрали на первой перемене.", isBot: false, explanation: "Ответ по существу." }, { name: "Саня", avatar: "🧢", regDate: "3 года назад", text: "Эх, я не успел. Надеюсь, завтра привезут.", isBot: false, explanation: "Живой пользователь." }, { name: "Повар", avatar: "👨‍🍳", regDate: "5 лет назад", text: "Завтра обязательно будут!", isBot: false, explanation: "Реальный человек." }] },
  { postText: "Внимание! С сегодняшнего дня на всех светофорах города появится новый сигнал — фиолетовый.", authorName: "Дорожные Вести", authorAvatar: "🚦", comments: [{ name: "Водитель_777", avatar: "🚗", regDate: "4 года назад", text: "Что за бред? Вы законы читаете вообще?", isBot: false, explanation: "Реальный пользователь возмущается." }, { name: "Bot_News", avatar: "none", regDate: "сегодня", text: "Это прорыв в технологиях будущего! Срочно перешлите всем!", isBot: true, explanation: "Фейковый аккаунт поддерживает абсурдную новость призывом к панике." }, { name: "Ольга", avatar: "👩‍💼", regDate: "2 года назад", text: "А как на него реагировать? Ускоряться?", isBot: false, explanation: "Шутка от реального пользователя." }, { name: "Дмитрий", avatar: "🧑‍🔧", regDate: "5 лет назад", text: "С 1 апреля вас тоже поздравили?", isBot: false, explanation: "Пользователь понял, что это шутка." }] },
  { postText: "Учёные из NASA сообщили, что на Марсе нашли следы древней цивилизации.", authorName: "Космос и Мы", authorAvatar: "🌌", comments: [{ name: "Сергей", avatar: "🔭", regDate: "3 года назад", text: "Опять вброс? Ссылку на официальный источник дайте.", isBot: false, explanation: "Реальный пользователь просит пруфы." }, { name: "Ирина", avatar: "👩‍🔬", regDate: "4 года назад", text: "Если бы это было правдой, об этом трубили бы все СМИ.", isBot: false, explanation: "Логичный аргумент." }, { name: "Alien_2024", avatar: "none", regDate: "сегодня", text: "Я знал, они среди нас! Автор молодец! Срочно перешлите!", isBot: true, explanation: "Тематический ник с годом, пустая аватарка, создан сегодня." }, { name: "Костя", avatar: "🧑‍🚀", regDate: "2 года назад", text: "Хочу верить, но это звучит как сюжет фантастики.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Популярная соцсеть добавила возможность ставить дизлайки под комментариями.", authorName: "Соцсети Инфо", authorAvatar: "💬", comments: [{ name: "Анастасия", avatar: "👩", regDate: "1 год назад", text: "О, этого так не хватало! Наконец-то.", isBot: false, explanation: "Живой пользователь." }, { name: "Bot_News_24", avatar: "none", regDate: "сегодня", text: "Это уничтожит интернет! Перешлите всем!", isBot: true, explanation: "Шаблонная реакция от аккаунта-бота с пустой аватаркой." }, { name: "Михаил", avatar: "🧔", regDate: "3 года назад", text: "Надеюсь, это не коснется обычных лайков.", isBot: false, explanation: "Реальный пользователь." }, { name: "Ксения", avatar: "👩‍🎤", regDate: "4 года назад", text: "Давно пора было это сделать.", isBot: false, explanation: "Реальный пользователь." }] }
];

const QUESTIONS_MEDIUM = [
  { postText: "На следующей неделе в городе ожидается аномальная жара до +40°C.", authorName: "Синоптик", authorAvatar: "☀️", comments: [{ name: "Андрей", avatar: "🧑", regDate: "2 года назад", text: "Пора доставать кондиционер.", isBot: false, explanation: "Реальный пользователь." }, { name: "Anya_S", avatar: "👩", regDate: "вчера", text: "Всем срочно покупать вентиляторы по ссылке в моем профиле!", isBot: true, explanation: "Аватарка есть, но аккаунт вчерашний, ник с подчеркиванием и явная реклама." }, { name: "Татьяна", avatar: "👩", regDate: "5 лет назад", text: "В прошлом году тоже так писали, а было всего +25.", isBot: false, explanation: "Реальный пользователь вспоминает." }, { name: "Максим", avatar: "👦", regDate: "1 год назад", text: "Отлично, можно будет на речку сходить!", isBot: false, explanation: "Живой человек." }] },
  { postText: "В продажу поступили новые умные кроссовки, которые сами завязывают шнурки.", authorName: "Технологии Будущего", authorAvatar: "👟", comments: [{ name: "Bot_Buyer", avatar: "🕵️", regDate: "вчера", text: "Заказал себе две пары! Качество супер, всем советую!", isBot: true, explanation: "Аватарка есть, но аккаунт вчерашний, ник с «Bot_» и шаблонный отзыв." }, { name: "Никита", avatar: "🧑", regDate: "1 год назад", text: "А они от дождя не сломаются?", isBot: false, explanation: "Реальный вопрос." }, { name: "Ольга", avatar: "👩", regDate: "4 года назад", text: "Сколько стоят? В статье цены нет.", isBot: false, explanation: "Пользователь ищет конкретику." }, { name: "Иван", avatar: "🧔", regDate: "3 года назад", text: "Звучит как реклама из фантастики.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Учитель информатики рассказал, как легко взломать школьный сайт.", authorName: "Школьные Будни", authorAvatar: "💻", comments: [{ name: "Bot_Admin", avatar: "⚙️", regDate: "2 дня назад", text: "Удалите этот пост, это незаконно! Срочно!", isBot: true, explanation: "Странный ник, аккаунт создан 2 дня назад, панический текст." }, { name: "Артем", avatar: "🧑‍💻", regDate: "1 год назад", text: "Интересно, а нас этому будут учить?", isBot: false, explanation: "Живой школьник." }, { name: "Мария", avatar: "👩‍🏫", regDate: "5 лет назад", text: "Лучше бы учил нас защищать сайты, а не ломать.", isBot: false, explanation: "Логичный комментарий." }, { name: "Кирилл", avatar: "🦸‍♂️", regDate: "3 года назад", text: "Пфф, я это ещё в 5 классе умел.", isBot: false, explanation: "Хвастливый, но реальный пользователь." }] },
  { postText: "В магазинах города нашли шоколад, который не тает даже в кипятке.", authorName: "Новости Еды", authorAvatar: "🍫", comments: [{ name: "Анна", avatar: "👩", regDate: "2 года назад", text: "Ого, это правда? Надо проверить.", isBot: false, explanation: "Реальный человек." }, { name: "User_123", avatar: "😎", regDate: "вчера", text: "Это заговор производителей! Не покупайте!", isBot: true, explanation: "Странный ник с цифрами, аккаунт вчера, конспирология." }, { name: "Дмитрий", avatar: "🧑", regDate: "4 года назад", text: "Так это же хорошо, что не тает. Можно в кармане носить.", isBot: false, explanation: "Шутка от реального пользователя." }, { name: "Ольга", avatar: "👩‍🍳", regDate: "1 год назад", text: "Скорее всего там много пальмового масла.", isBot: false, explanation: "Логичное предположение." }] },
  { postText: "Новый закон обяжет всех школьников сдавать экзамен по шахматам.", authorName: "Образование РФ", authorAvatar: "♟️", comments: [{ name: "Bot_Teacher", avatar: "👨‍🏫", regDate: "вчера", text: "Отличная инициатива! Полностью поддерживаю!", isBot: true, explanation: "Шаблонный позитивный комментарий от аккаунта, созданного вчера." }, { name: "Максим", avatar: "👦", regDate: "2 года назад", text: "А если я не умею играть? Меня отчислят?", isBot: false, explanation: "Паника реального школьника." }, { name: "Елена", avatar: "👩‍🏫", regDate: "5 лет назад", text: "Опять фейк, чтобы напугать родителей.", isBot: false, explanation: "Реальный пользователь." }, { name: "Игорь", avatar: "🧔", regDate: "3 года назад", text: "Я только за, шахматы развивают мозг.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Учёные выяснили, что сон по 10 часов делает человека умнее.", authorName: "Здоровье и Сон", authorAvatar: "💤", comments: [{ name: "Bot_Sleep", avatar: "😴", regDate: "вчера", text: "Срочно скачивайте наше приложение для сна по ссылке!", isBot: true, explanation: "Реклама от аккаунта, созданного вчера, ник с «Bot_»." }, { name: "Алексей", avatar: "🧑", regDate: "3 года назад", text: "А если я сплю 8 часов, я глупею?", isBot: false, explanation: "Сарказм реального пользователя." }, { name: "Дарья", avatar: "👩", regDate: "1 год назад", text: "Главное — не проспать школу.", isBot: false, explanation: "Живая шутка." }, { name: "Сергей", avatar: "🧔", regDate: "4 года назад", text: "Звучит как отговорка для ленивых.", isBot: false, explanation: "Мнение реального пользователя." }] },
  { postText: "В городском парке установят бесплатный Wi-Fi для всех посетителей.", authorName: "Городские Новости", authorAvatar: "🌳", comments: [{ name: "Bot_WiFi", avatar: "📶", regDate: "2 дня назад", text: "Ура! Наконец-то! Спасибо администрации! Перешлите всем!", isBot: true, explanation: "Бот с ником на тему поста, создан 2 дня назад, призыв к репосту." }, { name: "Ольга", avatar: "👩", regDate: "2 года назад", text: "Это очень удобно для прогулок с ноутбуком.", isBot: false, explanation: "Реальный пользователь." }, { name: "Артем", avatar: "👦", regDate: "3 года назад", text: "Главное, чтобы пароль не был слишком сложным.", isBot: false, explanation: "Реальный комментарий." }, { name: "Екатерина", avatar: "👩‍🦰", regDate: "1 год назад", text: "Надеюсь, сигнал будет хороший на всей территории.", isBot: false, explanation: "Пользователь задает логичный вопрос." }] },
  { postText: "Учёные нашли способ заряжать телефон от обычной листвы деревьев.", authorName: "Эко Технологии", authorAvatar: "🍃", comments: [{ name: "Bot_Energy", avatar: "🔋", regDate: "вчера", text: "Это прорыв! Автор молодец!", isBot: true, explanation: "Бот с аккаунтом, созданным вчера, штампованным текстом." }, { name: "Дмитрий", avatar: "🧑‍🔧", regDate: "4 года назад", text: "Сомневаюсь, что мощности хватит хотя бы на 1%.", isBot: false, explanation: "Реальный скептик." }, { name: "Мария", avatar: "👩", regDate: "3 года назад", text: "Звучит как фантастика, но было бы круто.", isBot: false, explanation: "Реальный пользователь." }, { name: "Игорь", avatar: "🧔", regDate: "5 лет назад", text: "Лучше бы придумали батарею, которая держит неделю.", isBot: false, explanation: "Шутка от реального пользователя." }] },
  { postText: "В школьную программу добавят уроки кибербезопасности с 1 сентября.", authorName: "Минпросвещения", authorAvatar: "🛡️", comments: [{ name: "Иван", avatar: "👨‍💻", regDate: "3 года назад", text: "Давно пора! Дети в интернете с пеленок.", isBot: false, explanation: "Реальный пользователь." }, { name: "Bot_Edu", avatar: "🎓", regDate: "вчера", text: "Срочно переходите на сайт и регистрируйтесь!", isBot: true, explanation: "Спам-бот с призывом перейти по ссылке, аккаунт создан вчера." }, { name: "Настя", avatar: "👧", regDate: "1 год назад", text: "Ура, еще один урок добавится.", isBot: false, explanation: "Сарказм реального школьника." }, { name: "Ольга", avatar: "👩", regDate: "2 года назад", text: "Это очень полезный предмет, поддерживаю.", isBot: false, explanation: "Реальный родитель." }] },
  { postText: "В интернете завирусилось видео, где кот играет в шахматы и выигрывает.", authorName: "Забавное Видео", authorAvatar: "🐱", comments: [{ name: "Михаил", avatar: "🧔", regDate: "4 года назад", text: "Скорее всего это монтаж или нейросеть.", isBot: false, explanation: "Логичный комментарий." }, { name: "User_777", avatar: "😎", regDate: "вчера", text: "Не верьте, это всё фейк! Перешлите всем!", isBot: true, explanation: "Ник с цифрами, аккаунт вчера, шаблонная фраза 'это фейк' и призыв к панике." }, { name: "Дарья", avatar: "👩‍🎤", regDate: "2 года назад", text: "Даже если монтаж, всё равно смешно.", isBot: false, explanation: "Живая реакция." }, { name: "Алексей", avatar: "🧑", regDate: "5 лет назад", text: "Мой кот только спать умеет, а этот в шахматы играет.", isBot: false, explanation: "Реальный пользователь." }] }
];

const QUESTIONS_HARD = [
  { postText: "Новое исследование показало, что вода из-под крана может вредить здоровью. Учёные советуют покупать фильтры.", authorName: "Новости Науки", authorAvatar: "🧪", comments: [{ name: "Елена Смирнова", avatar: "👩", regDate: "2 года назад", text: "Я купила фильтр 'Аква-Люкс', и у меня перестала болеть голова! Всем советую, вот ссылка на магазин.", isBot: true, explanation: "Нормальное имя и аватарка, но текст — это скрытая реклама конкретного товара с ссылкой. Учёные так не пишут." }, { name: "Тех_Гуру_99", avatar: "🦾", regDate: "4 года назад", text: "А можно ссылку на само исследование? В статье его нет.", isBot: false, explanation: "Ловушка! Ник странный (с цифрами), но пользователь реальный и пишет по делу, просит источник." }, { name: "Максим", avatar: "🧑", regDate: "3 года назад", text: "У нас дома стоит обычный фильтр-кувшин, вода нормальная.", isBot: false, explanation: "Реальный пользователь." }, { name: "Ольга", avatar: "👩‍🔬", regDate: "5 лет назад", text: "Врачи скрывают правду о вакцинах! Не пейте воду вообще!", isBot: true, explanation: "Псевдонаука и конспирология. Аватарка похожа на медика, но текст абсурдный." }] },
  { postText: "Синоптики предупреждают о сильном снегопаде в ближайшие выходные.", authorName: "Погода", authorAvatar: "❄️", comments: [{ name: "Кирилл_228", avatar: "😎", regDate: "3 года назад", text: "Отлично, достаю лыжи! Наконец-то настоящая зима.", isBot: false, explanation: "Ловушка! Ник с цифрами '228', но пользователь реальный, радуется снегу." }, { name: "Анна", avatar: "👩‍🦰", regDate: "1 год назад", text: "Мой знакомый из Гидрометцентра сказал, что снега не будет, это всё вброс.", isBot: true, explanation: "Обычный ник, но псевдо-инсайд от 'знакомого'. Синоптики не сообщают данные через 'знакомых'." }, { name: "Дмитрий", avatar: "🧔", regDate: "4 года назад", text: "Надо будет машину из сугроба выкапывать.", isBot: false, explanation: "Реальный пользователь." }, { name: "Светлана", avatar: "👩", regDate: "2 года назад", text: "Главное, чтобы ветра не было, а то опять провода оборвёт.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Учёные выяснили, что шоколад полезен для памяти и помогает сдавать экзамены.", authorName: "Еда и Здоровье", authorAvatar: "🍫", comments: [{ name: "Botan", avatar: "🌿", regDate: "3 года назад", text: "Обожаю шоколад! Особенно 'ШокоЛэнд', он самый вкусный.", isBot: true, explanation: "Название аккаунта 'Botan' похоже на 'Bot', а упоминание конкретного бренда — скрытая реклама." }, { name: "Мария", avatar: "👩", regDate: "1 год назад", text: "А сколько граммов в день можно? В статье не указано.", isBot: false, explanation: "Реальный пользователь, задает конкретный вопрос." }, { name: "Игорь", avatar: "🧔", regDate: "5 лет назад", text: "Исследование спонсировала компания по производству шоколада?", isBot: false, explanation: "Реальный пользователь, разбирается в науке." }, { name: "Даша", avatar: "👧", regDate: "2 года назад", text: "Наконец-то я могу есть шоколад и не чувствовать вины!", isBot: false, explanation: "Живая шутка." }] },
  { postText: "Новый смартфон получил обновление системы. Пользователи жалуются на разряд батареи.", authorName: "Тех Мир", authorAvatar: "📱", comments: [{ name: "Support_Update", avatar: "🛠️", regDate: "3 года назад", text: "Чтобы починить телефон, просто удалите все файлы из памяти! Это официальный метод.", isBot: true, explanation: "Ник 'Support_', но текст — вредный совет (удалить все файлы), который пишут только боты-вредители." }, { name: "Алексей_77", avatar: "👨‍💻", regDate: "2 года назад", text: "У меня после обновления телефон стал быстрее работать, батарея держит как раньше.", isBot: false, explanation: "Ловушка! Ник с цифрами, но текст логичный, делится личным опытом." }, { name: "Ирина", avatar: "👩", regDate: "4 года назад", text: "На форумах пишут, что надо подождать пару дней, пока система адаптируется.", isBot: false, explanation: "Реальный пользователь." }, { name: "Максим", avatar: "🧑", regDate: "1 год назад", text: "Хорошо, что я не обновился.", isBot: false, explanation: "Живой человек." }] },
  { postText: "В школах хотят ввести уроки финансовой грамотности с 1 класса.", authorName: "Новости Образования", authorAvatar: "🏫", comments: [{ name: "Ольга Петрова", avatar: "👩‍🏫", regDate: "5 лет назад", text: "Отличная новость! Наши дети будут лучше понимать, как обращаться с деньгами.", isBot: false, explanation: "Реальный пользователь, учитель." }, { name: "Инвестор_Про", avatar: "💸", regDate: "3 года назад", text: "А пока уроков нет, купите мой курс 'Как стать миллионером за месяц', скидка 90%.", isBot: true, explanation: "Скрытая реклама своего курса под видом комментария к новости." }, { name: "Сергей", avatar: "🧔", regDate: "2 года назад", text: "А учебники будут бесплатные или опять родителям покупать?", isBot: false, explanation: "Реальный пользователь." }, { name: "Даша", avatar: "👧", regDate: "1 год назад", text: "В 1 классе дети ещё считать толком не умеют.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Учёные нашли новый вид глубоководной рыбы, которая светится в темноте.", authorName: "Океанология", authorAvatar: "🌊", comments: [{ name: "Bot_Deep", avatar: "🐟", regDate: "4 года назад", text: "На самом деле это не рыба, а инопланетный дрон! Учёные скрывают правду!", isBot: true, explanation: "Ник 'Bot_', и текст — теория заговора, типичная для троллей." }, { name: "Наталья", avatar: "👩", regDate: "3 года назад", text: "Какая красивая! Интересно, на какой глубине её нашли?", isBot: false, explanation: "Реальный пользователь." }, { name: "Артём_01", avatar: "🧑‍🚀", regDate: "2 года назад", text: "Видел такую в передаче про Марианскую впадину, она реально существует.", isBot: false, explanation: "Ловушка! Ник с цифрами, но пользователь пишет по делу." }, { name: "Михаил", avatar: "🧔", regDate: "5 лет назад", text: "Страшно представить, что ещё на дне водится.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "В продажу поступил новый сорт яблок, который не темнеет на воздухе.", authorName: "Фруктовый Рай", authorAvatar: "🍎", comments: [{ name: "User_11223", avatar: "👩", regDate: "2 года назад", text: "Это всё ГМО! Ни в коем случае не покупайте! Это яд!", isBot: true, explanation: "Пустая паника про ГМО, ни на чем не основанная. Ник с цифрами." }, { name: "Елена", avatar: "👩‍🍳", regDate: "4 года назад", text: "Удобно для салатов, не будет выглядеть как вчерашнее.", isBot: false, explanation: "Реальный пользователь, видит практическую пользу." }, { name: "Дмитрий", avatar: "🧔", regDate: "3 года назад", text: "А как они на вкус? Стоит ли переплачивать?", isBot: false, explanation: "Реальный вопрос." }, { name: "Соня", avatar: "👧", regDate: "1 год назад", text: "Выглядит красиво, но я больше люблю обычные антоновку.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Психологи выяснили, что люди, которые много сидят в соцсетях, более одиноки.", authorName: "Психология Жизни", authorAvatar: "🧠", comments: [{ name: "Дмитрий_К", avatar: "👨‍💼", regDate: "3 года назад", text: "Это точно про меня. Удалил соцсети и стал больше гулять с друзьями.", isBot: false, explanation: "Реальный пользователь, делится личным опытом." }, { name: "Мотиватор", avatar: "🔥", regDate: "4 года назад", text: "А чтобы избавиться от одиночества, купите мой тренинг 'Как найти друзей за 3 дня'. Ссылка в описании!", isBot: true, explanation: "Скрытая реклама тренинга в ответ на научную новость." }, { name: "Ольга", avatar: "👩", regDate: "2 года назад", text: "Всё зависит от того, как ты используешь соцсети. Можно общаться с друзьями из других городов.", isBot: false, explanation: "Реальный пользователь." }, { name: "Кирилл", avatar: "🧑", regDate: "1 год назад", text: "Согласен. Лучше встретиться вживую, чем лайкать фото.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "В городе открывается новый парк развлечений с огромным колесом обозрения.", authorName: "Городские События", authorAvatar: "🎡", comments: [{ name: "Александра", avatar: "👩", regDate: "2 года назад", text: "Ого, какая высота! Интересно, когда открытие?", isBot: false, explanation: "Реальный пользователь." }, { name: "Иван_Строитель", avatar: "👷‍♂️", regDate: "3 года назад", text: "Я работал на этом проекте, всё делают по современным стандартам.", isBot: false, explanation: "Ловушка! Ник с профессией, но текст логичный и реалистичный." }, { name: "Бот_Афиша", avatar: "🎉", regDate: "5 лет назад", text: "А я знаю, где купить билеты со скидкой 50%! Промокод в моем профиле!", isBot: true, explanation: "Ник 'Бот_', скрытая реклама промокода." }, { name: "Марина", avatar: "👩‍🦰", regDate: "1 год назад", text: "Главное, чтобы очередей не было огромных.", isBot: false, explanation: "Реальный пользователь." }] },
  { postText: "Учёные обнаружили, что растения могут 'общаться' друг с другом через корневую систему.", authorName: "Биология для всех", authorAvatar: "🌿", comments: [{ name: "Биолог", avatar: "🔬", regDate: "4 года назад", text: "Да, это называется микориза. Отличная статья, всё верно.", isBot: false, explanation: "Реальный пользователь, разбирается в теме." }, { name: "Botanic_2023", avatar: "🌱", regDate: "2 года назад", text: "Полный бред! Растения не умеют разговаривать! Это выдумки!", isBot: true, explanation: "Ник с годом и 'Bot', отрицает научные факты без аргументов." }, { name: "Елена", avatar: "👩", regDate: "3 года назад", text: "Вот бы понимать, о чем шепчутся мои цветы на подоконнике.", isBot: false, explanation: "Реальная шутка." }, { name: "Павел", avatar: "🧔", regDate: "5 лет назад", text: "Удивительно, как много мы ещё не знаем о природе.", isBot: false, explanation: "Реальный пользователь." }] }
];

// ================= СОСТОЯНИЕ =================
let profile = loadProfile();
let selectedAvatar = "🕵️";
let currentLevel = "easy";
let game = { level: "easy", deck: [], round: 0, lives: 3, caught: 0, active: false, solved: false, ending: false, saved: false };

const els = {
  start: document.getElementById("startScreen"),
  game: document.getElementById("gameScreen"),
  result: document.getElementById("resultScreen"),
  lives: document.getElementById("lives"),
  roundCur: document.getElementById("roundCurrent"),
  roundTotal: document.getElementById("roundTotal"),
  caught: document.getElementById("caughtCount"),
  progress: document.getElementById("progressFill"),
  postAvatar: document.getElementById("postAvatar"),
  postAuthor: document.getElementById("postAuthor"),
  postText: document.getElementById("postText"),
  comments: document.getElementById("commentsList"),
  feedback: document.getElementById("feedback"),
  nextBtn: document.getElementById("nextButton"),
  startBtn: document.getElementById("startGameButton")
};

// ================= ФУНКЦИИ =================
function showScreen(screen) {
  [els.start, els.game, els.result].forEach(s => s.hidden = (s !== screen));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function loadProfile() {
  try {
    const data = localStorage.getItem("bot_hunter_profile");
    if (data) return JSON.parse(data);
  } catch(e) {}
  return null;
}

function saveProfile() {
  if (profile) localStorage.setItem("bot_hunter_profile", JSON.stringify(profile));
  syncProfileUI();
}

function syncProfileUI() {
  const avatarEl = document.getElementById("headerAvatar");
  const nameEl = document.getElementById("headerName");
  if (profile) {
    avatarEl.textContent = profile.avatar;
    nameEl.textContent = profile.name;
  } else {
    avatarEl.textContent = "🕵️";
    nameEl.textContent = "Гость";
  }
}

// Выбор сложности
document.querySelectorAll(".difficulty-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".difficulty-btn").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    currentLevel = btn.dataset.level;
    els.startBtn.disabled = false;
    els.startBtn.textContent = "Начать охоту →";
  });
});

function startGame() {
  if (!profile) {
    document.getElementById("profileModal").hidden = false;
    document.body.classList.add("modal-open");
    return;
  }
  
  let deck = [];
  if (currentLevel === "easy") deck = [...QUESTIONS_EASY];
  else if (currentLevel === "medium") deck = [...QUESTIONS_MEDIUM];
  else deck = [...QUESTIONS_HARD];

  // Перемешиваем посты
  deck = deck.sort(() => Math.random() - 0.5);

  game = { level: currentLevel, deck: deck, round: 0, lives: 3, caught: 0, active: true, solved: false, ending: false, saved: false };
  renderRound();
  showScreen(els.game);
}

function renderRound() {
  const post = game.deck[game.round];
  game.solved = false;
  game.ending = false;

  els.roundCur.textContent = game.round + 1;
  els.roundTotal.textContent = game.deck.length;
  els.postAuthor.textContent = post.authorName;
  els.postAvatar.textContent = post.authorAvatar;
  els.postText.textContent = post.postText;
  els.caught.textContent = game.caught;
  
  // Жизни
  els.lives.innerHTML = Array.from({length: 3}, (_, i) => 
    `<span class="heart ${i >= game.lives ? "heart--lost" : ""}">❤️</span>`
  ).join("");

  // Прогресс
  els.progress.style.width = `${((game.round + 1) / game.deck.length) * 100}%`;

  // Перемешиваем комментарии
  const shuffledComments = [...post.comments].sort(() => Math.random() - 0.5);

  els.comments.innerHTML = shuffledComments.map((c, i) => `
    <article class="comment-card" data-index="${i}">
      ${c.avatar === "none" 
        ? `<span class="avatar avatar--empty"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M4.8 20.5c.5-3.6 3.5-6 7.2-6s6.7 2.4 7.2 6" stroke="currentColor" stroke-width="1.8"/></svg></span>`
        : `<span class="avatar">${c.avatar}</span>`
      }
      <div class="comment-body">
        <div class="comment-head">
          <div>
            <span class="comment-name">${c.name}</span>
            <span class="comment-reg">Зарегистрирован: ${c.regDate}</span>
          </div>
          <span class="comment-pick">🔍</span>
        </div>
        <p class="comment-text">${c.text}</p>
      </div>
    </article>
  `).join("");

  // Сохраняем перемешанные комменты в стейт для проверки
  game.currentComments = shuffledComments;

  els.feedback.hidden = true;
  els.nextBtn.hidden = true;
}

// Клик по комментарию
document.getElementById("commentsList").addEventListener("click", (e) => {
  const card = e.target.closest(".comment-card");
  if (!card || game.solved || game.ending || card.getAttribute("aria-disabled") === "true") return;

  const index = Number(card.dataset.index);
  const comment = game.currentComments[index];

  if (comment.isBot) {
    // Успех
    game.solved = true;
    game.caught++;
    els.caught.textContent = game.caught;
    
    card.classList.add("is-caught");
    card.insertAdjacentHTML("beforeend", `<span class="comment-verdict comment-verdict--bot">🛡️ Бот</span>`);
    card.querySelector(".comment-body").insertAdjacentHTML("beforeend", `<div class="comment-note comment-note--success"><b>Верно.</b> ${comment.explanation}</div>`);
    card.querySelector(".comment-pick").style.display = "none";
    
    document.querySelectorAll(".comment-card").forEach(c => c.setAttribute("aria-disabled", "true"));

    els.feedback.className = "feedback feedback--success";
    els.feedback.innerHTML = `<div class="feedback__icon">🛡️</div><div class="feedback__body"><strong class="feedback__title">Правильный ответ!</strong><p class="feedback__text">${comment.explanation} +1 очко.</p></div>`;
    els.feedback.hidden = false;

    els.nextBtn.textContent = game.round === game.deck.length - 1 ? "Показать результат →" : "Следующий пост →";
    els.nextBtn.hidden = false;

  } else {
    // Ошибка
    game.lives--;
    card.classList.add("is-wrong");
    card.setAttribute("aria-disabled", "true");
    
    card.insertAdjacentHTML("beforeend", `<span class="comment-verdict comment-verdict--real">✓ Реальный</span>`);
    card.querySelector(".comment-body").insertAdjacentHTML("beforeend", `<div class="comment-note comment-note--error"><b>Ошибка.</b> ${comment.explanation}</div>`);
    card.querySelector(".comment-pick").style.display = "none";

    els.lives.innerHTML = Array.from({length: 3}, (_, i) => 
      `<span class="heart ${i >= game.lives ? "heart--lost" : ""}">❤️</span>`
    ).join("");

    els.feedback.className = "feedback feedback--error";
    els.feedback.innerHTML = `<div class="feedback__icon">💔</div><div class="feedback__body"><strong class="feedback__title">Ошибка! Это реальный пользователь</strong><p class="feedback__text">${comment.explanation} Осталось жизней: ${game.lives}.</p></div>`;
    els.feedback.hidden = false;

    if (game.lives === 0) {
      game.ending = true;
      els.nextBtn.hidden = true;
      setTimeout(() => endGame(false), 1500);
    }
  }
});

document.getElementById("nextButton").addEventListener("click", () => {
  if (game.round === game.deck.length - 1) {
    endGame(true);
  } else {
    game.round++;
    renderRound();
  }
});

function endGame(won) {
  if (game.saved) return;
  game.saved = true;
  
  if (profile) {
    profile.stats.gamesPlayed++;
    profile.stats.botsCaught += game.caught;
    profile.stats.bestResult = Math.max(profile.stats.bestResult, game.caught);
    saveProfile();
  }

  document.getElementById("resultCard").className = `result-card ${won ? "is-win" : "is-loss"}`;
  document.getElementById("resultIcon").textContent = won ? "🏆" : "👀";
  document.getElementById("resultKicker").textContent = won ? "Победа" : "Поражение";
  document.getElementById("resultTitle").textContent = won ? "Ты раскусил всех ботов!" : "Боты оказались хитрее";
  document.getElementById("resultText").textContent = won 
    ? "Ты прошёл все 10 постов и ни разу не сдался." 
    : `Ты поймал ${game.caught} ботов. Попробуй еще раз!`;

  document.getElementById("resultCaught").textContent = game.caught;
  document.getElementById("resultLives").textContent = game.lives;
  document.getElementById("resultBest").textContent = profile ? profile.stats.bestResult : game.caught;

  showScreen(els.result);
}

// ================= МОДАЛКИ =================
function openModal(id) {
  document.getElementById(id).hidden = false;
  document.body.classList.add("modal-open");
}
function closeModal(id) {
  document.getElementById(id).hidden = true;
  document.body.classList.remove("modal-open");
}

document.querySelectorAll("[data-modal-close]").forEach(btn => {
  btn.addEventListener("click", (e) => {
    e.target.closest(".modal").hidden = true;
    document.body.classList.remove("modal-open");
  });
});

// Клик по кнопке профиля
document.getElementById("profileButton").addEventListener("click", () => {
  if (!profile) {
    // Если профиля нет - показываем регистрацию
    document.getElementById("registrationView").hidden = false;
    document.getElementById("profileStatsView").hidden = true;
    document.getElementById("modalIcon").textContent = "🔍";
    openModal("profileModal");
  } else {
    // Если профиль есть - показываем статистику
    document.getElementById("registrationView").hidden = true;
    document.getElementById("profileStatsView").hidden = false;
    document.getElementById("modalIcon").textContent = "🕵️";
    
    document.getElementById("profileAvatarBig").textContent = profile.avatar;
    document.getElementById("profileNameDisplay").textContent = profile.name;
    document.getElementById("statGames").textContent = profile.stats.gamesPlayed || 0;
    document.getElementById("statBots").textContent = profile.stats.botsCaught || 0;
    document.getElementById("statBest").textContent = profile.stats.bestResult || 0;
    
    openModal("profileModal");
  }
});

document.getElementById("rulesButton").addEventListener("click", () => openModal("rulesModal"));
document.getElementById("startRulesButton").addEventListener("click", () => openModal("rulesModal"));
document.getElementById("startGameButton").addEventListener("click", startGame);
document.getElementById("playAgainButton").addEventListener("click", startGame);
document.getElementById("resultHomeButton").addEventListener("click", () => showScreen(els.start));

// Выбор аватарки
document.querySelectorAll(".avatar-option").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".avatar-option").forEach(b => b.classList.remove("is-selected"));
    btn.classList.add("is-selected");
    selectedAvatar = btn.dataset.avatar;
  });
});

// Сохранение профиля
document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("playerName").value.trim();
  const errorEl = document.getElementById("nameError");
  
  if (!name) {
    errorEl.hidden = false;
    document.getElementById("playerName").classList.add("has-error");
    return;
  }
  
  errorEl.hidden = true;
  document.getElementById("playerName").classList.remove("has-error");

  profile = {
    name: name,
    avatar: selectedAvatar,
    stats: { gamesPlayed: 0, botsCaught: 0, bestResult: 0 }
  };
  saveProfile();
  closeModal("profileModal");
  
  // Если уровень выбран, сразу начинаем игру
  if (currentLevel) {
    startGame();
  }
});

// Сброс профиля
document.getElementById("resetProfileButton").addEventListener("click", () => {
  if(confirm("Сбросить профиль и всю статистику?")) {
    localStorage.removeItem("bot_hunter_profile");
    profile = null;
    syncProfileUI();
    closeModal("profileModal");
    showScreen(els.start);
  }
});

// Поделиться
document.getElementById("shareBtn").addEventListener("click", () => {
  const name = profile ? profile.name : "Игрок";
  const avatar = profile ? profile.avatar : "🕵️";
  const best = profile ? (profile.stats.bestResult || 0) : 0;
  
  document.getElementById("shareAvatar").textContent = avatar;
  document.getElementById("shareName").textContent = name;
  document.getElementById("shareScore").textContent = `${best} ботов`;
  
  const baseUrl = window.location.origin + window.location.pathname;
  const shareUrl = `${baseUrl}?score=${best}&name=${encodeURIComponent(name)}`;
  document.getElementById("shareLink").value = shareUrl;
  
  openModal("shareModal");
});

// Копирование ссылки
document.getElementById("copyLinkBtn").addEventListener("click", () => {
  const linkInput = document.getElementById("shareLink");
  linkInput.select();
  document.execCommand("copy");
  document.getElementById("copyStatus").textContent = "Ссылка скопирована!";
  setTimeout(() => {
    document.getElementById("copyStatus").textContent = "";
  }, 3000);
});

// Инициализация
syncProfileUI();
if (!profile) {
  setTimeout(() => {
    document.getElementById("registrationView").hidden = false;
    document.getElementById("profileStatsView").hidden = true;
    document.getElementById("modalIcon").textContent = "🔍";
    openModal("profileModal");
  }, 500);
}