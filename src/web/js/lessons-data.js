// Уроки HearU. Текст написан по методике HearU:
// прямой порядок слов, 5–10 слов в предложении, одна мысль = одно предложение.
// Цветовое кодирование (стили в css/styles.css):
//   hearu-tag--sub  — подлежащее (зелёный)
//   hearu-tag--pred — сказуемое (синий)
//   hearu-tag--term — научный термин (фиолетовый)
//   hearu-tag--cond — условие или фактор (оранжевый)
// Теги <span> не вкладываются друг в друга. В каждом уроке ровно 5 вопросов quiz.

const LESSONS_DATA = [
  {
    id: "thermal-conductivity",
    title: "Теплопроводность",
    subject: "physics",
    grade: 8,
    category: "Тепловые явления",
    shortDescription: "Как тепло передается через молекулы без перемещения самого вещества.",
    status: "готово",
    normalVersion: {
      simpleExplanation: `
        <p><span class="hearu-tag hearu-tag--term">Теплопроводность</span> — это перенос тепловой энергии внутри тела.</p>
        <p><span class="hearu-tag hearu-tag--sub">Энергия</span> <span class="hearu-tag hearu-tag--pred">переходит</span> от горячей части тела к холодной части.</p>
        <p><span class="hearu-tag hearu-tag--sub">Частицы</span> тела постоянно <span class="hearu-tag hearu-tag--pred">колеблются</span> на своих местах.</p>
        <p>Горячие частицы колеблются быстрее холодных частиц.</p>
        <p>Быстрые частицы толкают соседние частицы.</p>
        <p>Так энергия идёт по цепочке частиц.</p>
        <p><span class="hearu-tag hearu-tag--cond">При теплопроводности</span> <strong>само вещество не перемещается</strong>.</p>
        <p>Учёный нагревает один конец металлического стержня.</p>
        <p>Через минуту второй конец стержня тоже становится горячим.</p>
        <p>Металл стержня остаётся на своём месте.</p>
        <p>Энергия движется по стержню от огня.</p>
        <p>Разные вещества проводят тепло с разной скоростью.</p>
        <p><span class="hearu-tag hearu-tag--sub">Металлы</span> <span class="hearu-tag hearu-tag--pred">проводят</span> тепло очень быстро.</p>
        <p>Дерево, пластик, воздух и шерсть проводят тепло медленно.</p>
      `,
      coreIdeas: [
        {
          title: "Определение",
          content: "<span class=\"hearu-tag hearu-tag--term\">Теплопроводность</span> — это вид теплопередачи в веществе.<br><span class=\"hearu-tag hearu-tag--sub\">Энергия</span> <span class=\"hearu-tag hearu-tag--pred\">переходит</span> от горячих частиц к холодным частицам.<br>Вещество при этом не перемещается."
        },
        {
          title: "Проводники и изоляторы",
          content: "<strong>Проводники тепла:</strong> медь, серебро, алюминий, железо.<br><span class=\"hearu-tag hearu-tag--sub\">Металлы</span> <span class=\"hearu-tag hearu-tag--pred\">передают</span> тепло очень быстро.<br>Люди делают из металлов кастрюли и батареи.<br><strong>Теплоизоляторы:</strong> дерево, пластмасса, воздух, шерсть, снег.<br><span class=\"hearu-tag hearu-tag--term\">Теплоизоляторы</span> передают тепло очень медленно.<br>Одежда, термос и двойные окна сохраняют тепло."
        },
        {
          title: "Важные правила",
          content: "1. <span class=\"hearu-tag hearu-tag--sub\">Тепло</span> <span class=\"hearu-tag hearu-tag--pred\">переходит</span> <span class=\"hearu-tag hearu-tag--cond\">от горячего тела к холодному телу</span>.<br>2. <span class=\"hearu-tag hearu-tag--cond\">В вакууме</span> нет частиц вещества.<br>Без частиц теплопроводность в вакууме невозможна."
        }
      ],
      visualExplanation: `
        <div class="visual-container">
          <svg viewBox="0 0 600 200" class="physics-svg" aria-label="Схема теплопроводности">
            <!-- Background grid -->
            <rect width="600" height="200" rx="8" fill="#f8f9fa" />
            
            <!-- Heat Source (Fire) -->
            <path d="M 50 150 Q 70 100 80 120 Q 90 90 100 130 Q 110 100 120 150 Z" fill="#ff4d4d" opacity="0.8"/>
            <path d="M 65 150 Q 80 115 85 130 Q 95 110 105 150 Z" fill="#ff9900" opacity="0.9"/>
            <text x="85" y="180" text-anchor="middle" font-weight="bold" font-size="12" fill="#d93838">Источник тепла</text>

            <!-- Metal rod outline -->
            <rect x="150" y="80" width="380" height="40" rx="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
            
            <!-- Molecules - Hot side (Left) -->
            <circle cx="170" cy="100" r="8" fill="#ef4444" class="vibe-fast-1"/>
            <circle cx="200" cy="100" r="8" fill="#f97316" class="vibe-fast-2"/>
            <circle cx="230" cy="100" r="8" fill="#fb923c" class="vibe-fast-3"/>
            <circle cx="185" cy="115" r="8" fill="#ef4444" class="vibe-fast-2"/>
            <circle cx="215" cy="115" r="8" fill="#fb923c" class="vibe-fast-1"/>
            
            <!-- Vibration lines (Hot) -->
            <path d="M 160 100 L 164 100 M 176 100 L 180 100" stroke="#ef4444" stroke-width="2"/>
            <path d="M 190 100 L 194 100 M 206 100 L 210 100" stroke="#f97316" stroke-width="2"/>

            <!-- Molecules - Middle (Warm) -->
            <circle cx="270" cy="100" r="8" fill="#facc15" class="vibe-medium-1"/>
            <circle cx="300" cy="100" r="8" fill="#facc15" class="vibe-medium-2"/>
            <circle cx="330" cy="100" r="8" fill="#a3e635" class="vibe-medium-3"/>
            <circle cx="285" cy="115" r="8" fill="#facc15" class="vibe-medium-2"/>
            <circle cx="315" cy="115" r="8" fill="#a3e635" class="vibe-medium-1"/>

            <!-- Molecules - Cold side (Right) -->
            <circle cx="370" cy="100" r="8" fill="#60a5fa" class="vibe-slow-1"/>
            <circle cx="400" cy="100" r="8" fill="#3b82f6" class="vibe-slow-2"/>
            <circle cx="430" cy="100" r="8" fill="#2563eb" class="vibe-slow-3"/>
            <circle cx="385" cy="115" r="8" fill="#60a5fa" class="vibe-slow-2"/>
            <circle cx="415" cy="115" r="8" fill="#2563eb" class="vibe-slow-1"/>
            <circle cx="460" cy="100" r="8" fill="#1d4ed8" class="vibe-slow-2"/>
            <circle cx="490" cy="100" r="8" fill="#1e3a8a" class="vibe-slow-3"/>
            <circle cx="475" cy="115" r="8" fill="#1d4ed8" class="vibe-slow-1"/>
            <circle cx="505" cy="115" r="8" fill="#1e3a8a" class="vibe-slow-2"/>

            <!-- Temperature Gradient Arrow -->
            <defs>
              <linearGradient id="heatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#ef4444" />
                <stop offset="50%" stop-color="#facc15" />
                <stop offset="100%" stop-color="#2563eb" />
              </linearGradient>
            </defs>
            <path d="M 170 45 L 490 45" stroke="url(#heatGrad)" stroke-width="6" marker-end="url(#arrow)" />
            <text x="330" y="30" text-anchor="middle" font-size="12" font-weight="600" fill="#334155">Передача энергии (тепла) -> всегда от горячего к холодному</text>
            
            <!-- Lables for rod sides -->
            <text x="190" y="145" text-anchor="middle" font-size="11" font-weight="bold" fill="#ef4444">Горячий конец</text>
            <text x="190" y="160" text-anchor="middle" font-size="9" fill="#64748b">(Частицы колеблются быстро)</text>
            
            <text x="450" y="145" text-anchor="middle" font-size="11" font-weight="bold" fill="#2563eb">Холодный конец</text>
            <text x="450" y="160" text-anchor="middle" font-size="9" fill="#64748b">(Частицы колеблются медленно)</text>

            <!-- Arrow marker -->
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb" />
              </marker>
            </defs>
          </svg>
        </div>
      `,
      example: {
        problem: "Зимой металлическая ограда и деревянная скамейка стоят на морозе. Обе вещи имеют одинаковую температуру. Почему ограда на ощупь холоднее скамейки?",
        solutionSteps: [
          "<span class=\"hearu-tag hearu-tag--sub\">Ограда</span> и <span class=\"hearu-tag hearu-tag--sub\">скамейка</span> <span class=\"hearu-tag hearu-tag--pred\">остыли</span> до температуры воздуха. Температура обеих вещей равна −10 °C.",
          "<span class=\"hearu-tag hearu-tag--term\">Металл</span> проводит тепло очень быстро. <span class=\"hearu-tag hearu-tag--cond\">При касании</span> металл быстро забирает тепло пальца.",
          "<span class=\"hearu-tag hearu-tag--term\">Дерево</span> проводит тепло очень медленно. <span class=\"hearu-tag hearu-tag--cond\">При касании</span> тепло пальца остаётся на поверхности дерева.",
          "<span class=\"hearu-tag hearu-tag--sub\">Палец</span> на металле <span class=\"hearu-tag hearu-tag--pred\">теряет</span> тепло быстрее. Поэтому мозг получает сигнал сильного холода."
        ]
      }
    },
    quiz: [
      {
        question: "Что переносится вдоль тела при теплопроводности?",
        options: [
          "Само вещество",
          "Тепловая энергия",
          "Только холодные молекулы",
          "Ничего не переносится"
        ],
        correctIndex: 1,
        explanation: "При теплопроводности переносится только энергия. Частицы остаются на своих местах. Частицы передают энергию соседним частицам."
      },
      {
        question: "Какой материал лучше всех проводит тепло?",
        options: [
          "Дерево",
          "Воздух",
          "Медная пластина",
          "Шерстяная ткань"
        ],
        correctIndex: 2,
        explanation: "Медь относится к группе металлов. В металлах свободные электроны быстро переносят энергию. Поэтому металлы проводят тепло лучше всех."
      },
      {
        question: "Почему животные распушают мех на морозе?",
        options: [
          "Животные пугают врагов",
          "Мех удерживает больше воздуха",
          "Холод быстрее идёт к телу",
          "Мех сам вырабатывает тепло"
        ],
        correctIndex: 1,
        explanation: "Воздух проводит тепло очень плохо. Пушистый мех удерживает толстый слой воздуха. Слой воздуха сохраняет тепло тела."
      },
      {
        question: "Есть ли теплопроводность в вакууме?",
        options: [
          "Да, очень быстрая",
          "Да, только в холодном вакууме",
          "Нет, в вакууме нет частиц",
          "Да, тепло идёт по лучам"
        ],
        correctIndex: 2,
        explanation: "Для теплопроводности нужны частицы вещества. В вакууме частиц вещества нет. Поэтому теплопроводность в вакууме невозможна."
      },
      {
        question: "В каком направлении тепло переходит само?",
        options: [
          "От холодного тела к горячему",
          "От горячего тела к холодному",
          "Направление зависит от массы",
          "Во все стороны без правил"
        ],
        correctIndex: 1,
        explanation: "Тепло само переходит от горячего тела к холодному. Обратный переход сам не происходит."
      }
    ],
    aiAssistant: {
      quickQuestions: [
        "Что такое теплопроводность?",
        "Какие вещества плохо проводят тепло?",
        "Почему тепло не передается в вакууме?",
        "Объясни проще пример с оградой"
      ],
      qna: {
        "что такое теплопроводность?": "<p><span class=\"hearu-tag hearu-tag--term\">Теплопроводность</span> — это перенос энергии внутри тела.</p><p><span class=\"hearu-tag hearu-tag--sub\">Горячие частицы</span> <span class=\"hearu-tag hearu-tag--pred\">толкают</span> соседние частицы.</p><p>Энергия идёт от горячей части к холодной части.</p><p>Само вещество остаётся на месте.</p>",
        "какие вещества плохо проводят тепло?": "<p><span class=\"hearu-tag hearu-tag--term\">Теплоизоляторы</span> проводят тепло очень плохо.</p><p>Пример: дерево, воздух, вата, шерсть, пластмасса.</p><p><span class=\"hearu-tag hearu-tag--sub\">Одежда</span> из шерсти <span class=\"hearu-tag hearu-tag--pred\">сохраняет</span> тепло тела.</p><p>Термос долго сохраняет температуру горячего чая.</p>",
        "почему тепло не передается в вакууме?": "<p><span class=\"hearu-tag hearu-tag--cond\">В вакууме</span> нет частиц вещества.</p><p>Для теплопроводности нужны частицы вещества.</p><p>Без частиц теплопроводность в вакууме невозможна.</p>",
        "объясни проще пример с оградой": "<p><span class=\"hearu-tag hearu-tag--sub\">Ограда</span> и скамейка имеют одинаковую температуру.</p><p><span class=\"hearu-tag hearu-tag--term\">Металл</span> быстро <span class=\"hearu-tag hearu-tag--pred\">забирает</span> тепло пальца.</p><p><span class=\"hearu-tag hearu-tag--term\">Дерево</span> забирает тепло пальца очень медленно.</p><p>Палец на металле остывает быстрее → ограда кажется холоднее.</p>",
        "что такое молекула?": "<p><span class=\"hearu-tag hearu-tag--term\">Молекула</span> — это мельчайшая частица вещества.</p><p>Вода, воздух и металл состоят из частиц.</p><p>Частицы вещества постоянно и беспорядочно движутся.</p><p><span class=\"hearu-tag hearu-tag--cond\">При нагревании</span> частицы движутся быстрее.</p>",
        "какие металлы лучше всего проводят тепло?": "<p>Лучше всех проводят тепло <span class=\"hearu-tag hearu-tag--term\">серебро</span> и <span class=\"hearu-tag hearu-tag--term\">медь</span>.</p><p>Алюминий тоже хорошо проводит тепло.</p><p>Люди делают дно кастрюль из меди или алюминия.</p><p>Еда в такой кастрюле нагревается быстро.</p>"
      }
    }
  },
  {
    id: "ohms-law",
    title: "Закон Ома для участка цепи",
    subject: "physics",
    grade: 8,
    category: "Электрические явления",
    shortDescription: "Связь между силой тока, напряжением и сопротивлением на участке цепи.",
    status: "готово",
    normalVersion: {
      simpleExplanation: `
        <p><span class="hearu-tag hearu-tag--term">Закон Ома</span> <span class="hearu-tag hearu-tag--pred">связывает</span> три электрические величины.</p>
        <ul>
          <li><span class="hearu-tag hearu-tag--term">Сила тока</span> <strong>I</strong> показывает заряд через провод за одну секунду. Силу тока измеряют в амперах (А).</li>
          <li><span class="hearu-tag hearu-tag--term">Напряжение</span> <strong>U</strong> показывает работу электрического поля по перемещению заряда. Напряжение измеряют в вольтах (В).</li>
          <li><span class="hearu-tag hearu-tag--term">Сопротивление</span> <strong>R</strong> показывает противодействие проводника электрическому току. Сопротивление измеряют в омах (Ом).</li>
        </ul>
        <p><span class="hearu-tag hearu-tag--sub">Сила тока</span> <span class="hearu-tag hearu-tag--pred">зависит</span> от напряжения и сопротивления.</p>
        <p><span class="hearu-tag hearu-tag--cond">Больше напряжение</span> → больше сила тока.</p>
        <p><span class="hearu-tag hearu-tag--cond">Больше сопротивление</span> → меньше сила тока.</p>
      `,
      coreIdeas: [
        {
          title: "Формулировка закона",
          content: "<span class=\"hearu-tag hearu-tag--sub\">Сила тока</span> на участке цепи <span class=\"hearu-tag hearu-tag--pred\">прямо пропорциональна</span> напряжению.<br><span class=\"hearu-tag hearu-tag--sub\">Сила тока</span> <span class=\"hearu-tag hearu-tag--pred\">обратно пропорциональна</span> сопротивлению участка."
        },
        {
          title: "Основная формула",
          content: "<div class=\"formula-block\">I = U / R</div><strong>I</strong> — сила тока, единица ампер (А).<br><strong>U</strong> — напряжение, единица вольт (В).<br><strong>R</strong> — сопротивление, единица ом (Ом)."
        },
        {
          title: "Зависимости",
          content: "<span class=\"hearu-tag hearu-tag--cond\">Напряжение U растёт</span> → ток <strong>I</strong> растёт.<br><span class=\"hearu-tag hearu-tag--cond\">Сопротивление R растёт</span> → ток <strong>I</strong> уменьшается.<br>Напряжение растёт в 2 раза → ток растёт в 2 раза."
        }
      ],
      visualExplanation: `
        <div class="visual-container">
          <svg viewBox="0 0 600 220" class="physics-svg" aria-label="Схема закона Ома">
            <rect width="600" height="220" rx="8" fill="#f8f9fa" />
            
            <!-- Pipe represent wire -->
            <path d="M 50 110 L 220 110 Q 250 110 250 130 L 250 150 Q 250 170 280 170 L 550 170" fill="none" stroke="#e2e8f0" stroke-width="50" stroke-linecap="round"/>
            <path d="M 50 110 L 220 110 Q 250 110 250 130 L 250 150 Q 250 170 280 170 L 550 170" fill="none" stroke="#cbd5e1" stroke-width="46" stroke-linecap="round"/>
            
            <!-- Narrow part (resistance) -->
            <path d="M 250 115 L 250 165" stroke="#ef4444" stroke-width="8" />
            
            <!-- Ampere (Current) - Character trying to run through -->
            <circle cx="150" cy="110" r="16" fill="#10b981" />
            <text x="150" y="115" text-anchor="middle" fill="white" font-weight="bold" font-size="14">А</text>
            <text x="150" y="75" text-anchor="middle" font-size="11" font-weight="bold" fill="#10b981">Ток (Ампер)</text>
            <text x="150" y="90" text-anchor="middle" font-size="9" fill="#64748b">Бежит по проводу</text>
            
            <!-- Volt (Voltage) - Character pushing Ampere -->
            <g transform="translate(80, 110)">
              <path d="M -15 -10 L 5 -10 L 15 0 L 5 10 L -15 10 Z" fill="#eab308" />
              <text x="-3" y="4" text-anchor="middle" fill="white" font-weight="bold" font-size="12">В</text>
            </g>
            <text x="80" y="75" text-anchor="middle" font-size="11" font-weight="bold" fill="#ca8a04">Напряжение (Вольт)</text>
            <text x="80" y="90" text-anchor="middle" font-size="9" fill="#64748b">Толкает вперед</text>
            
            <!-- Ohm (Resistance) - Character squeezing the pipe -->
            <circle cx="250" cy="80" r="16" fill="#ef4444" />
            <text x="250" y="85" text-anchor="middle" fill="white" font-weight="bold" font-size="14">Ом</text>
            <text x="330" y="75" text-anchor="left" font-size="11" font-weight="bold" fill="#ef4444">Сопротивление (Ом)</text>
            <text x="330" y="90" text-anchor="left" font-size="9" fill="#64748b">Стягивает трубу, мешает</text>

            <!-- Formula illustration -->
            <rect x="380" y="125" width="180" height="60" rx="6" fill="#0e01e8" fill-opacity="0.05" stroke="#0e01e8" stroke-dasharray="4"/>
            <text x="470" y="160" text-anchor="middle" font-size="28" font-weight="bold" fill="#0e01e8">I = U / R</text>
          </svg>
        </div>
      `,
      example: {
        problem: "Напряжение источника тока равно 12 В. Сопротивление нагревателя равно 6 Ом. Найди силу тока в нагревателе.",
        solutionSteps: [
          "Запишем данные: <strong>U = 12 В</strong>, <strong>R = 6 Ом</strong>.",
          "Запишем <span class=\"hearu-tag hearu-tag--term\">закон Ома</span>: <strong>I = U / R</strong>.",
          "Подставим числа: <strong>I = 12 В / 6 Ом</strong>.",
          "Вычислим результат: <strong>I = 2 А</strong>. Ответ: <span class=\"hearu-tag hearu-tag--sub\">сила тока</span> <span class=\"hearu-tag hearu-tag--pred\">равна</span> 2 А."
        ]
      }
    },
    quiz: [
      {
        question: "В каких единицах измеряют электрическое напряжение?",
        options: [
          "В амперах",
          "В омах",
          "В вольтах",
          "В ваттах"
        ],
        correctIndex: 2,
        explanation: "Напряжение измеряют в вольтах (В). Силу тока измеряют в амперах (А). Сопротивление измеряют в омах (Ом)."
      },
      {
        question: "Напряжение выросло в 3 раза. Сопротивление цепи при этом не изменилось. Как изменится сила тока в цепи?",
        options: [
          "Вырастет в 3 раза",
          "Уменьшится в 3 раза",
          "Не изменится",
          "Вырастет в 9 раз"
        ],
        correctIndex: 0,
        explanation: "Сила тока прямо пропорциональна напряжению. Напряжение выросло в 3 раза → ток вырос в 3 раза."
      },
      {
        question: "Какая формула выражает закон Ома?",
        options: [
          "U = I / R",
          "I = U / R",
          "R = I / U",
          "I = U · R"
        ],
        correctIndex: 1,
        explanation: "Закон Ома записывают так: I = U / R. Напряжение U делят на сопротивление R."
      },
      {
        question: "Какая деталь цепи создаёт сопротивление току?",
        options: [
          "Батарейка",
          "Идеальный провод",
          "Резистор или лампочка",
          "Выключатель"
        ],
        correctIndex: 2,
        explanation: "Резистор создаёт заметное сопротивление току. Лампочка и нагреватель тоже создают сопротивление."
      },
      {
        question: "Напряжение на лампе 220 В. Сопротивление лампы равно 440 Ом. Чему равна сила тока в лампе?",
        options: [
          "2 А",
          "96 800 А",
          "0,5 А",
          "1,5 А"
        ],
        correctIndex: 2,
        explanation: "Используем формулу I = U / R. Делим 220 В на 440 Ом. Сила тока равна 0,5 А."
      }
    ],
    aiAssistant: {
      quickQuestions: [
        "Сформулируй закон Ома",
        "В чём измеряется ток, напряжение и сопротивление?",
        "Что будет, если сопротивление станет равно нулю?",
        "Как найти напряжение из формулы закона Ома?"
      ],
      qna: {
        "сформулируй закон ома": "<p><span class=\"hearu-tag hearu-tag--sub\">Сила тока</span> <span class=\"hearu-tag hearu-tag--pred\">равна</span> отношению напряжения к сопротивлению.</p><p><strong>I = U / R</strong></p><p><span class=\"hearu-tag hearu-tag--cond\">Больше напряжение</span> → больше сила тока.</p><p><span class=\"hearu-tag hearu-tag--cond\">Больше сопротивление</span> → меньше сила тока.</p>",
        "в чём измеряется ток, напряжение и сопротивление?": "<p><span class=\"hearu-tag hearu-tag--term\">Силу тока</span> I измеряют в амперах (А).</p><p><span class=\"hearu-tag hearu-tag--term\">Напряжение</span> U измеряют в вольтах (В).</p><p><span class=\"hearu-tag hearu-tag--term\">Сопротивление</span> R измеряют в омах (Ом).</p>",
        "что будет, если сопротивление станет равно нулю?": "<p><span class=\"hearu-tag hearu-tag--cond\">Сопротивление R стремится к нулю</span> → ток I становится огромным.</p><p>Такая ситуация называется <span class=\"hearu-tag hearu-tag--term\">короткое замыкание</span>.</p><p>При коротком замыкании провода сильно нагреваются.</p><p>Сильный нагрев проводов может вызвать пожар.</p>",
        "как найти напряжение из формулы закона ома?": "<p><span class=\"hearu-tag hearu-tag--pred\">Умножь</span> силу тока на сопротивление.</p><p><strong>U = I · R</strong></p><p>Пример: 2 А · 6 Ом = 12 В.</p>",
        "что такое напряжение простыми словами?": "<p><span class=\"hearu-tag hearu-tag--term\">Напряжение</span> показывает работу электрического поля.</p><p><span class=\"hearu-tag hearu-tag--sub\">Электрическое поле</span> <span class=\"hearu-tag hearu-tag--pred\">двигает</span> заряды по проводу.</p><p><span class=\"hearu-tag hearu-tag--cond\">Без напряжения</span> заряды не движутся направленно.</p><p>Без направленного движения зарядов тока нет.</p>",
        "что такое сила тока простыми словами?": "<p><span class=\"hearu-tag hearu-tag--term\">Сила тока</span> показывает заряд через провод за секунду.</p><p>Большая сила тока → много заряда за секунду.</p><p>Силу тока измеряют в амперах (А).</p>"
      }
    }
  },
  {
    id: "reflection-of-light",
    title: "Закон отражения света",
    subject: "physics",
    grade: 8,
    category: "Световые явления",
    shortDescription: "Почему свет отражается от зеркал и как равенство углов определяет его путь.",
    status: "готово",
    normalVersion: {
      simpleExplanation: `
        <p><span class="hearu-tag hearu-tag--term">Отражение света</span> — это возврат луча от поверхности.</p>
        <p><span class="hearu-tag hearu-tag--sub">Луч</span> <span class="hearu-tag hearu-tag--pred">падает</span> на границу двух сред.</p>
        <p>На границе луч меняет направление движения.</p>
        <p>Луч возвращается обратно в первую среду.</p>
        <p>Зеркало и спокойная вода хорошо отражают свет.</p>
        <p>Главное правило: <span class="hearu-tag hearu-tag--sub">угол падения</span> <span class="hearu-tag hearu-tag--pred">равен</span> углу отражения.</p>
        <p>Физики измеряют углы от <span class="hearu-tag hearu-tag--term">перпендикуляра</span> к зеркалу.</p>
        <p>Перпендикуляр стоит к зеркалу под углом 90°.</p>
      `,
      coreIdeas: [
        {
          title: "Закон отражения",
          content: "1. <span class=\"hearu-tag hearu-tag--sub\">Падающий луч, отражённый луч и перпендикуляр</span> <span class=\"hearu-tag hearu-tag--pred\">лежат</span> в одной плоскости.<br>2. <span class=\"hearu-tag hearu-tag--sub\">Угол падения α</span> <span class=\"hearu-tag hearu-tag--pred\">равен</span> углу отражения β."
        },
        {
          title: "Перпендикуляр (нормаль)",
          content: "<span class=\"hearu-tag hearu-tag--term\">Перпендикуляр</span> — это линия под углом 90° к зеркалу.<br>Учёные проводят перпендикуляр через точку падения луча.<br>Углы α и β отсчитывают от перпендикуляра."
        },
        {
          title: "Зеркальное и диффузное отражение",
          content: "<strong>Зеркальное отражение:</strong> <span class=\"hearu-tag hearu-tag--cond\">гладкая поверхность</span> → лучи идут в одну сторону.<br>После отражения параллельные лучи остаются параллельными.<br><strong>Диффузное отражение:</strong> <span class=\"hearu-tag hearu-tag--cond\">шероховатая поверхность</span> → лучи идут в разные стороны.<br>Диффузное отражение помогает видеть бумагу и стены.<br>Закон отражения выполняется для каждого луча."
        }
      ],
      visualExplanation: `
        <div class="visual-container">
          <svg viewBox="0 0 600 240" class="physics-svg" aria-label="Схема отражения света">
            <rect width="600" height="240" rx="8" fill="#f8f9fa" />
            
            <!-- Mirror (Surface) -->
            <rect x="100" y="180" width="400" height="15" fill="#93c5fd" stroke="#2563eb" stroke-width="2" rx="2"/>
            <!-- Mirror hatch pattern -->
            <path d="M 120 195 L 110 205 M 150 195 L 140 205 M 180 195 L 170 205 M 220 195 L 210 205 M 260 195 L 250 205 M 300 195 L 290 205 M 340 195 L 330 205 M 380 195 L 370 205 M 420 195 L 410 205 M 460 195 L 450 205" stroke="#60a5fa" stroke-width="2"/>
            
            <text x="300" y="215" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">Зеркало</text>

            <!-- Normal (Perpendicular) -->
            <line x1="300" y1="50" x2="300" y2="180" stroke="#64748b" stroke-width="2" stroke-dasharray="6,4" />
            <text x="300" y="40" text-anchor="middle" font-size="11" fill="#475569">Перпендикуляр (90°)</text>

            <!-- Angle Arc Alpha -->
            <path d="M 300 140 A 40 40 0 0 0 265 150" fill="none" stroke="#ef4444" stroke-width="2"/>
            <text x="270" y="130" font-size="14" font-weight="bold" fill="#ef4444">α</text>

            <!-- Angle Arc Beta -->
            <path d="M 300 140 A 40 40 0 0 1 335 150" fill="none" stroke="#10b981" stroke-width="2"/>
            <text x="325" y="130" font-size="14" font-weight="bold" fill="#10b981">β</text>

            <!-- Incident Ray -->
            <line x1="160" y1="70" x2="300" y2="180" stroke="#ef4444" stroke-width="4" marker-end="url(#ray-arrow-in)"/>
            <text x="140" y="55" font-size="11" font-weight="bold" fill="#ef4444">Падающий луч</text>

            <!-- Reflected Ray -->
            <line x1="300" y1="180" x2="440" y2="70" stroke="#10b981" stroke-width="4" marker-end="url(#ray-arrow-out)"/>
            <text x="420" y="55" font-size="11" font-weight="bold" fill="#10b981">Отраженный луч</text>

            <!-- Equality Box -->
            <rect x="230" y="75" width="140" height="30" rx="4" fill="white" stroke="#cbd5e1" />
            <text x="300" y="95" text-anchor="middle" font-weight="bold" font-size="14" fill="#334155">Угол α = Углу β</text>

            <defs>
              <!-- Marker for rays -->
              <marker id="ray-arrow-in" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
              </marker>
              <marker id="ray-arrow-out" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
              </marker>
            </defs>
          </svg>
        </div>
      `,
      example: {
        problem: "Луч падает на плоское зеркало. Угол между лучом и зеркалом равен 40°. Найди угол отражения светового луча.",
        solutionSteps: [
          "<span class=\"hearu-tag hearu-tag--term\">Перпендикуляр</span> стоит к зеркалу под углом 90°.",
          "<span class=\"hearu-tag hearu-tag--term\">Угол падения α</span> лежит между лучом и перпендикуляром.",
          "Вычислим угол падения: <strong>α = 90° − 40° = 50°</strong>.",
          "<span class=\"hearu-tag hearu-tag--cond\">По закону отражения</span> <span class=\"hearu-tag hearu-tag--sub\">угол β</span> <span class=\"hearu-tag hearu-tag--pred\">равен</span> углу α. Ответ: угол отражения равен <strong>50°</strong>."
        ]
      }
    },
    quiz: [
      {
        question: "Как связаны угол падения и угол отражения?",
        options: [
          "Угол падения больше",
          "Углы всегда равны",
          "Угол отражения больше",
          "Углы равны только у зеркала"
        ],
        correctIndex: 1,
        explanation: "Угол падения всегда равен углу отражения. Закон выполняется и для шероховатых поверхностей."
      },
      {
        question: "Как проводят перпендикуляр к зеркалу?",
        options: [
          "По поверхности зеркала",
          "Под углом 90° к зеркалу в точке падения",
          "Параллельно падающему лучу",
          "От лампы вертикально вниз"
        ],
        correctIndex: 1,
        explanation: "Перпендикуляр стоит к зеркалу под углом 90°. Перпендикуляр проходит через точку падения луча."
      },
      {
        question: "Угол падения луча равен 35°. Чему равен угол между падающим и отражённым лучами?",
        options: [
          "35°",
          "70°",
          "55°",
          "90°"
        ],
        correctIndex: 1,
        explanation: "Угол отражения тоже равен 35°. Угол между лучами равен сумме углов. Сумма углов: 35° + 35° = 70°."
      },
      {
        question: "Луч падает на зеркало вдоль перпендикуляра. Чему равен угол падения такого луча?",
        options: [
          "90°",
          "45°",
          "0°",
          "180°"
        ],
        correctIndex: 2,
        explanation: "Луч полностью совпадает с перпендикуляром. Угол между лучом и перпендикуляром равен 0°. Отражённый луч уходит назад вдоль перпендикуляра."
      },
      {
        question: "Чем диффузное отражение отличается от зеркального?",
        options: [
          "При диффузном отражении закон углов не работает",
          "При зеркальном отражении лучи идут в разные стороны",
          "Гладкая поверхность сохраняет параллельность лучей, неровная поверхность рассеивает лучи",
          "Диффузное отражение бывает только в темноте"
        ],
        correctIndex: 2,
        explanation: "Гладкое зеркало отражает параллельные лучи в одну сторону. Неровная поверхность рассеивает лучи в разные стороны. Закон отражения выполняется для каждого луча."
      }
    ],
    aiAssistant: {
      quickQuestions: [
        "Сформулируй закон отражения света",
        "Почему мы видим незеркальные предметы?",
        "Как найти угол падения, если дан угол с зеркалом?",
        "В чем разница между зеркальным и диффузным отражением?"
      ],
      qna: {
        "сформулируй закон отражения света": "<p><span class=\"hearu-tag hearu-tag--term\">Закон отражения</span> состоит из двух правил.</p><ol><li><span class=\"hearu-tag hearu-tag--sub\">Падающий луч, отражённый луч и перпендикуляр</span> <span class=\"hearu-tag hearu-tag--pred\">лежат</span> в одной плоскости.</li><li><span class=\"hearu-tag hearu-tag--sub\">Угол падения</span> <span class=\"hearu-tag hearu-tag--pred\">равен</span> углу отражения.</li></ol>",
        "почему мы видим незеркальные предметы?": "<p><span class=\"hearu-tag hearu-tag--sub\">Книга и стол</span> <span class=\"hearu-tag hearu-tag--pred\">рассеивают</span> свет во все стороны.</p><p>Такое отражение называется <span class=\"hearu-tag hearu-tag--term\">диффузное отражение</span>.</p><p>Свет от книги попадает в наши глаза.</p><p>Поэтому мы видим книгу из любой точки комнаты.</p>",
        "как найти угол падения, если дан угол с зеркалом?": "<p><span class=\"hearu-tag hearu-tag--term\">Перпендикуляр</span> стоит к зеркалу под углом 90°.</p><p><span class=\"hearu-tag hearu-tag--pred\">Вычти</span> угол луча с зеркалом из 90°.</p><p>Пример: 90° − 30° = 60°.</p><p>Тогда угол падения равен 60°.</p>",
        "в чем разница между зеркальным и диффузным отражением?": "<p><span class=\"hearu-tag hearu-tag--term\">Зеркальное отражение</span> бывает от гладкой поверхности.</p><p>Параллельные лучи уходят в одну сторону.</p><p><span class=\"hearu-tag hearu-tag--term\">Диффузное отражение</span> бывает от шероховатой поверхности.</p><p>Параллельные лучи уходят в разные стороны.</p>",
        "что такое перпендикуляр к зеркалу?": "<p><span class=\"hearu-tag hearu-tag--term\">Перпендикуляр</span> — это прямая под углом 90° к зеркалу.</p><p>Перпендикуляр проходит через точку падения луча.</p><p>Физики измеряют углы лучей от перпендикуляра.</p>"
      }
    }
  },
  {
    id: "photosynthesis",
    title: "Фотосинтез",
    subject: "biology",
    grade: 6,
    category: "Питание растений",
    shortDescription: "Как зелёные растения создают органические вещества на свету.",
    status: "готово",
    // Блок «Билингвальный мостик»: фото жестов вырезаны из раздаточных плакатов
    // (assets/images/photosynthesis-{ru,kz,en}.jpg). Язык сайта выбирает набор фото.
    signBridge: {
      gestures: [
        { icon: "🌿", label: { rus: "Растение", kaz: "Өсімдік", eng: "Plant" } },
        { icon: "☀️", label: { rus: "Солнце", kaz: "Күн", eng: "Sun" } },
        { icon: "🔆", label: { rus: "Свет", kaz: "Жарық", eng: "Light" } },
        { icon: "🧪", label: { rus: "Питание", kaz: "Тамақтану", eng: "Nutrition" } }
      ],
      images: {
        rus: ["assets/images/photosynthesis/gesture-ru-1.jpg", "assets/images/photosynthesis/gesture-ru-2.jpg", "assets/images/photosynthesis/gesture-ru-3.jpg", "assets/images/photosynthesis/gesture-ru-4.jpg"],
        kaz: ["assets/images/photosynthesis/gesture-kz-1.jpg", "assets/images/photosynthesis/gesture-kz-2.jpg", "assets/images/photosynthesis/gesture-kz-3.jpg", "assets/images/photosynthesis/gesture-kz-4.jpg"],
        eng: ["assets/images/photosynthesis/gesture-en-1.jpg", "assets/images/photosynthesis/gesture-en-2.jpg", "assets/images/photosynthesis/gesture-en-3.jpg", "assets/images/photosynthesis/gesture-en-4.jpg"]
      }
    },
    normalVersion: {
      simpleExplanation: `
        <p><span class="hearu-tag hearu-tag--term">Фотосинтез</span> — это образование органических веществ на свету.</p>
        <div class="role-table" role="table" aria-label="Цветовое кодирование и синтаксический порядок">
          <div class="role-row role--sub" role="row">
            <span class="role-icon" aria-hidden="true">🌿</span>
            <span class="role-q" role="rowheader">Кто? / Что?<small>Подлежащее</small></span>
            <span class="role-arrow" aria-hidden="true">→</span>
            <span class="role-a" role="cell"><span class="hearu-tag hearu-tag--sub">Автотрофные организмы</span> (зелёные растения)</span>
          </div>
          <div class="role-row role--pred" role="row">
            <span class="role-icon" aria-hidden="true">⚡</span>
            <span class="role-q" role="rowheader">Что делают?<small>Сказуемое</small></span>
            <span class="role-arrow" aria-hidden="true">→</span>
            <span class="role-a" role="cell"><span class="hearu-tag hearu-tag--pred">Синтезируют</span> органические вещества</span>
          </div>
          <div class="role-row role--term" role="row">
            <span class="role-icon" aria-hidden="true">💧</span>
            <span class="role-q" role="rowheader">Из чего?<small>Реагенты</small></span>
            <span class="role-arrow" aria-hidden="true">→</span>
            <span class="role-a" role="cell">Из <span class="hearu-tag hearu-tag--term">воды (H<sub>2</sub>O)</span> и <span class="hearu-tag hearu-tag--term">углекислого газа (CO<sub>2</sub>)</span></span>
          </div>
          <div class="role-row role--cond" role="row">
            <span class="role-icon" aria-hidden="true">☀️</span>
            <span class="role-q" role="rowheader">Условие<small>Фактор</small></span>
            <span class="role-arrow" aria-hidden="true">→</span>
            <span class="role-a" role="cell"><span class="hearu-tag hearu-tag--cond">В хлоропластах при наличии света</span></span>
          </div>
        </div>
        <p><span class="hearu-tag hearu-tag--sub">Зелёные растения</span> <span class="hearu-tag hearu-tag--pred">синтезируют</span> органические вещества.</p>
        <p>Растения берут воду из почвы корнями.</p>
        <p>Растения берут углекислый газ из воздуха листьями.</p>
        <p><span class="hearu-tag hearu-tag--cond">На свету</span> хлоропласты превращают воду и углекислый газ в глюкозу.</p>
        <p>Растение выделяет кислород в воздух.</p>
      `,
      coreIdeas: [
        {
          title: "Автотрофное питание",
          content: "<span class=\"hearu-tag hearu-tag--term\">Автотрофное питание</span> — это особый способ питания.<br><span class=\"hearu-tag hearu-tag--sub\">Автотрофный организм</span> сам <span class=\"hearu-tag hearu-tag--pred\">синтезирует</span> органические вещества.<br>Сырьё для синтеза — неорганические вещества.<br>Пример: зелёные растения питаются автотрофно."
        },
        {
          title: "Биосфера",
          content: "<span class=\"hearu-tag hearu-tag--term\">Биосфера</span> — это глобальная экосистема Земли.<br><span class=\"hearu-tag hearu-tag--sub\">Растения</span> <span class=\"hearu-tag hearu-tag--pred\">выделяют</span> кислород при фотосинтезе.<br>Животные и люди используют кислород для дыхания.<br><span class=\"hearu-tag hearu-tag--cond\">Кислородный обмен</span> поддерживает жизнь в биосфере."
        },
        {
          title: "Ключевая мысль",
          content: "<span class=\"hearu-tag hearu-tag--sub\">Фотосинтез</span> <span class=\"hearu-tag hearu-tag--pred\">создаёт</span> органические вещества для всех организмов.<br><span class=\"hearu-tag hearu-tag--sub\">Фотосинтез</span> <span class=\"hearu-tag hearu-tag--pred\">поддерживает</span> газовый состав атмосферы.<br>Без фотосинтеза жизнь на Земле невозможна."
        }
      ],
      visualExplanation: `
        <div class="process-flow" aria-label="Схема фотосинтеза">
          <div class="process-col process-col--in">
            <div class="process-head">Исходные вещества</div>
            <ul class="process-body">
              <li><span class="process-ic" aria-hidden="true">💧</span><span>Вода (H<sub>2</sub>O)</span></li>
              <li><span class="process-ic" aria-hidden="true">☁️</span><span>Углекислый газ (CO<sub>2</sub>)</span></li>
            </ul>
          </div>
          <div class="process-arrow" aria-hidden="true">→</div>
          <div class="process-col process-col--cond">
            <div class="process-head">Условие / Катализатор</div>
            <ul class="process-body">
              <li><span class="process-ic" aria-hidden="true">☀️</span><span>Солнечный свет</span></li>
              <li><span class="process-ic" aria-hidden="true">🟢</span><span>Хлорофилл<small>в хлоропластах</small></span></li>
            </ul>
          </div>
          <div class="process-arrow" aria-hidden="true">→</div>
          <div class="process-col process-col--out">
            <div class="process-head">Продукты реакции</div>
            <ul class="process-body">
              <li><span class="process-ic" aria-hidden="true">🍎</span><span>Глюкоза<small>органические вещества</small></span></li>
              <li><span class="process-ic" aria-hidden="true">🫧</span><span>Кислород (O<sub>2</sub>)</span></li>
            </ul>
          </div>
        </div>
        <div class="equation-plate" aria-label="Уравнение фотосинтеза: 6CO2 + 6H2O, свет и хлорофилл, дают C6H12O6 + 6O2">
          <span>6CO<sub>2</sub> + 6H<sub>2</sub>O</span>
          <span class="eq-arrow"><span class="eq-cond">свет, хлорофилл</span><span class="eq-line">⟶</span></span>
          <span>C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub></span>
        </div>
      `,
      example: {
        problem: "Комнатное растение стоит в тёмном шкафу. Хозяин регулярно поливает растение водой. Почему растение желтеет и погибает?",
        solutionSteps: [
          "<span class=\"hearu-tag hearu-tag--cond\">В тёмном шкафу</span> нет света. Без света <span class=\"hearu-tag hearu-tag--term\">фотосинтез</span> не идёт.",
          "<span class=\"hearu-tag hearu-tag--sub\">Растение</span> не <span class=\"hearu-tag hearu-tag--pred\">синтезирует</span> новую глюкозу. Вода без света не заменяет органические вещества.",
          "<span class=\"hearu-tag hearu-tag--term\">Хлорофилл</span> в листьях без света постепенно разрушается. Новый хлорофилл без света не образуется. Поэтому зелёные листья растения желтеют.",
          "<span class=\"hearu-tag hearu-tag--sub\">Растение</span> <span class=\"hearu-tag hearu-tag--pred\">тратит</span> старый запас органических веществ. Запас веществ заканчивается → растение погибает от голода."
        ]
      }
    },
    quiz: [
      {
        question: "Где в клетке растения идёт фотосинтез?",
        options: [
          "В ядре",
          "В хлоропластах",
          "В вакуоли",
          "В клеточной стенке"
        ],
        correctIndex: 1,
        explanation: "Фотосинтез идёт в хлоропластах клетки. В хлоропластах находится зелёный пигмент хлорофилл."
      },
      {
        question: "Какие вещества растение использует для фотосинтеза?",
        options: [
          "Кислород и глюкозу",
          "Воду и углекислый газ",
          "Азот и кислород",
          "Глюкозу и воду"
        ],
        correctIndex: 1,
        explanation: "Растение берёт воду из почвы. Растение берёт углекислый газ из воздуха. Вода и углекислый газ — исходные вещества."
      },
      {
        question: "Какой газ растение выделяет при фотосинтезе?",
        options: [
          "Углекислый газ",
          "Азот",
          "Кислород",
          "Водород"
        ],
        correctIndex: 2,
        explanation: "При фотосинтезе растение выделяет кислород. Люди и животные дышат кислородом."
      },
      {
        question: "Какое условие обязательно нужно для фотосинтеза?",
        options: [
          "Темнота",
          "Свет",
          "Холод",
          "Ветер"
        ],
        correctIndex: 1,
        explanation: "Хлорофилл поглощает энергию солнечного света. Без света фотосинтез в листьях не идёт."
      },
      {
        question: "Какой тип питания у зелёных растений?",
        options: [
          "Гетеротрофное",
          "Автотрофное",
          "Паразитическое",
          "Растения не питаются"
        ],
        correctIndex: 1,
        explanation: "Зелёные растения сами синтезируют органические вещества. Такой способ питания называется автотрофным питанием."
      }
    ],
    aiAssistant: {
      quickQuestions: [
        "Что такое фотосинтез?",
        "Где происходит фотосинтез?",
        "Зачем растению свет?",
        "Почему растение в темноте желтеет?"
      ],
      qna: {
        "что такое фотосинтез?": "<p><span class=\"hearu-tag hearu-tag--term\">Фотосинтез</span> — это синтез органических веществ на свету.</p><p><span class=\"hearu-tag hearu-tag--sub\">Зелёные растения</span> <span class=\"hearu-tag hearu-tag--pred\">берут</span> воду и углекислый газ.</p><p><span class=\"hearu-tag hearu-tag--cond\">На свету</span> растения создают глюкозу и кислород.</p><p>Кислород выходит из листьев в воздух.</p>",
        "где происходит фотосинтез?": "<p><span class=\"hearu-tag hearu-tag--term\">Фотосинтез</span> идёт в листьях растения.</p><p>В клетках листа находятся <span class=\"hearu-tag hearu-tag--term\">хлоропласты</span>.</p><p>В хлоропластах находится зелёный пигмент хлорофилл.</p><p><span class=\"hearu-tag hearu-tag--sub\">Хлорофилл</span> <span class=\"hearu-tag hearu-tag--pred\">поглощает</span> энергию солнечного света.</p>",
        "зачем растению свет?": "<p><span class=\"hearu-tag hearu-tag--sub\">Свет</span> <span class=\"hearu-tag hearu-tag--pred\">даёт</span> энергию для фотосинтеза.</p><p>Хлорофилл в хлоропластах поглощает энергию света.</p><p><span class=\"hearu-tag hearu-tag--cond\">Без света</span> растение не создаёт глюкозу.</p><p>Без глюкозы растение постепенно голодает и слабеет.</p>",
        "почему растение в темноте желтеет?": "<p><span class=\"hearu-tag hearu-tag--cond\">В темноте</span> фотосинтез не идёт.</p><p><span class=\"hearu-tag hearu-tag--term\">Хлорофилл</span> в листьях постепенно разрушается.</p><p>Новый хлорофилл без света не образуется.</p><p>Поэтому зелёный цвет листьев исчезает → листья желтеют.</p>",
        "что такое автотрофы?": "<p><span class=\"hearu-tag hearu-tag--term\">Автотрофы</span> сами создают органические вещества.</p><p>Зелёные растения — главные автотрофы на Земле.</p><p>Человек и животные получают органические вещества с пищей.</p>"
      }
    }
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LESSONS_DATA;
}
