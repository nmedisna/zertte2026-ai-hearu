// Shared interface dictionary for HearU. Loaded as a real page script so
// both app.js (catalog) and the app shell can read window.HEARU_I18N reliably.
window.HEARU_I18N = {
  kaz: {
    levelShort: "Дең.", level: "Деңгей",
    nav: { lessons: "Сабақтар", practice: "Жаттығу", profile: "Профиль", achievements: "Жетістіктер" },
    stepLevel: "Мектеп сатысы", stepGrade: "Сынып", stepSubject: "Пән", stepLessons: "Сабақтар",
    catalogRoot: "Каталог", catalogTitle: "Сабақтар каталогы",
    catalogSubtitle: "Саңырау және нашар еститін оқушыларға арналған бейімделген сабақтар",
    levels: { primary: "Бастауыш мектеп", middle: "Негізгі мектеп", high: "Жоғары мектеп" },
    levelRange: { primary: "1–4 сынып", middle: "5–9 сынып", high: "10–11 сынып" },
    grade: function (n) { return n + "-сынып"; },
    subjects: { physics: "Физика", math: "Математика", chemistry: "Химия", biology: "Биология" },
    categories: { "Тепловые явления": "Жылу құбылыстары", "Электрические явления": "Электр құбылыстары", "Световые явления": "Жарық құбылыстары", "Питание растений": "Өсімдіктердің қоректенуі" },
    active: "Белсенді", soon: "Жақында", ready: "дайын", read: "Оқу",
    emptyTitle: "Жақында", emptyText: "Бұл бөлімде сабақтар жақында пайда болады.",
    backCatalog: "Каталогқа оралу", explainSimpler: "Қарапайым түсіндір", showNormal: "Кәдімгі нұсқаны көрсету",
    hints: "Кеңестер",
    signBridge: { label: "Билингвалды көпір", title: "Концептуалды аударма", signLang: "ҚЖТ", gestureAlt: "Ым" },
    telegram: { title: "Өз материалыңды Telegram-да бейімде", text: "Оқулықтың мәтінін немесе фотосын біздің ботқа жүкте — ол оны синтаксистік декомпозиция және түстік кодтау арқылы талдайды", btn: "@HearUAppBot ашу", chatLink: "Өз мәтініңді Telegram-ботта бейімде →" },
    tutorLegend: { title: "Жауаптардағы түстер", lessonTitle: "Түстік кодтау", sub: "Бастауыш", pred: "Баяндауыш", term: "Термин", cond: "Шарт/фактор" },
    lessons: {
      "thermal-conductivity": { title: "Жылуөткізгіштік", desc: "Жылу заттың өзі қозғалмай, молекулалар арқылы қалай берілетіні." },
      "ohms-law": { title: "Тізбек бөлігі үшін Ом заңы", desc: "Ток күші, кернеу және кедергі арасындағы байланыс." },
      "reflection-of-light": { title: "Жарықтың шағылу заңы", desc: "Жарық айнадан неге шағылады және бұрыштардың теңдігі оның жолын қалай анықтайды." },
      "photosynthesis": { title: "Фотосинтез", desc: "Жасыл өсімдіктер жарықта органикалық заттарды қалай түзеді." }
    }
  },
  rus: {
    levelShort: "Ур.", level: "Уровень",
    nav: { lessons: "Уроки", practice: "Практика", profile: "Профиль", achievements: "Достижения" },
    stepLevel: "Ступень школы", stepGrade: "Класс", stepSubject: "Предмет", stepLessons: "Уроки",
    catalogRoot: "Каталог", catalogTitle: "Каталог уроков",
    catalogSubtitle: "Адаптированные уроки для глухих и слабослышащих учеников",
    levels: { primary: "Начальная школа", middle: "Средняя школа", high: "Старшая школа" },
    levelRange: { primary: "1–4 класс", middle: "5–9 класс", high: "10–11 класс" },
    grade: function (n) { return n + " класс"; },
    subjects: { physics: "Физика", math: "Математика", chemistry: "Химия", biology: "Биология" },
    categories: { "Тепловые явления": "Тепловые явления", "Электрические явления": "Электрические явления", "Световые явления": "Световые явления", "Питание растений": "Питание растений" },
    active: "Активно", soon: "Скоро", ready: "готово", read: "Читать",
    emptyTitle: "Скоро", emptyText: "Уроки в этом разделе появятся совсем скоро.",
    backCatalog: "Вернуться в каталог", explainSimpler: "Объяснить проще", showNormal: "Показать обычную версию",
    hints: "Подсказки",
    signBridge: { label: "Билингвальный мостик", title: "Концептуальный перевод", signLang: "РЖЯ", gestureAlt: "Жест" },
    telegram: { title: "Адаптируй свой материал в Telegram", text: "Загрузи текст или фото учебника в нашего бота — он разберёт его с помощью синтаксической декомпозиции и цветового кодирования", btn: "Открыть @HearUAppBot", chatLink: "Адаптировать свой текст в Telegram-боте →" },
    tutorLegend: { title: "Цвета в ответах", lessonTitle: "Цветовое кодирование", sub: "Подлежащее", pred: "Сказуемое", term: "Термин", cond: "Условие/фактор" },
    lessons: {
      "thermal-conductivity": { title: "Теплопроводность", desc: "Как тепло передается через молекулы без перемещения самого вещества." },
      "ohms-law": { title: "Закон Ома для участка цепи", desc: "Связь между силой тока, напряжением и сопротивлением на участке цепи." },
      "reflection-of-light": { title: "Закон отражения света", desc: "Почему свет отражается от зеркал и как равенство углов определяет его путь." },
      "photosynthesis": { title: "Фотосинтез", desc: "Как зелёные растения создают органические вещества на свету." }
    }
  },
  eng: {
    levelShort: "Lv.", level: "Level",
    nav: { lessons: "Lessons", practice: "Practice", profile: "Profile", achievements: "Achievements" },
    stepLevel: "School level", stepGrade: "Grade", stepSubject: "Subject", stepLessons: "Lessons",
    catalogRoot: "Catalog", catalogTitle: "Lesson catalog",
    catalogSubtitle: "Adapted lessons for deaf and hard-of-hearing students",
    levels: { primary: "Primary School", middle: "Middle School", high: "High School" },
    levelRange: { primary: "Grades 1–4", middle: "Grades 5–9", high: "Grades 10–11" },
    grade: function (n) { return "Grade " + n; },
    subjects: { physics: "Physics", math: "Mathematics", chemistry: "Chemistry", biology: "Biology" },
    categories: { "Тепловые явления": "Thermal phenomena", "Электрические явления": "Electric phenomena", "Световые явления": "Light phenomena", "Питание растений": "Plant nutrition" },
    active: "Active", soon: "Soon", ready: "ready", read: "Read",
    emptyTitle: "Coming soon", emptyText: "Lessons for this section are coming soon.",
    backCatalog: "Back to catalog", explainSimpler: "Explain simpler", showNormal: "Show normal version",
    hints: "Hints",
    signBridge: { label: "Bilingual bridge", title: "Conceptual translation", signLang: "ASL", gestureAlt: "Sign" },
    telegram: { title: "Adapt your own material in Telegram", text: "Upload a text or a textbook photo to our bot — it will break it down using syntactic decomposition and colour coding", btn: "Open @HearUAppBot", chatLink: "Adapt your own text in the Telegram bot →" },
    tutorLegend: { title: "Colours in answers", lessonTitle: "Colour coding", sub: "Subject", pred: "Predicate", term: "Term", cond: "Condition/factor" },
    lessons: {
      "thermal-conductivity": { title: "Thermal Conductivity", desc: "How heat transfers through molecules without the substance itself moving." },
      "ohms-law": { title: "Ohm's Law for a circuit section", desc: "The relationship between current, voltage and resistance in a circuit." },
      "reflection-of-light": { title: "Law of Light Reflection", desc: "Why light reflects off mirrors and how equal angles define its path." },
      "photosynthesis": { title: "Photosynthesis", desc: "How green plants make organic matter in the light." }
    }
  }
};
