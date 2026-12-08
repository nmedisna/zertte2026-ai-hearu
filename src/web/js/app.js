// Main Application Logic for HearU MVP

// Current application state
const state = {
  currentLessonId: null,
  navLevel: null,
  navGrade: null,
  navSubject: null,
  searchQuery: "",
  activeCategory: "Все",
  quizSelections: [null, null, null, null, null], // Array of selected options (0-3) for 5 questions
  quizSubmitted: false,
  chatMessages: [], // Messages in the active chat { sender: 'user'|'assistant'|'system', text: string }
  isChatTyping: false
};

// DOM Elements cache
let elements = {};

// Catalog: which grades / subjects of the middle school have lessons (lessons carry subject + grade)
const lessonsFor = (grade, subject) =>
  LESSONS_DATA.filter(l => (grade == null || l.grade === grade) && (subject == null || l.subject === subject));

// Bilingual bridge: sign-language photos for the key concept (RU → РЖЯ, KZ → ҚЖТ, EN → ASL)
function renderSignBridge(lesson) {
  const b = lesson.signBridge;
  if (!b) return "";
  const lang = getLang();
  const t = I18N().signBridge || {};
  const items = b.gestures.map((g, i) => {
    const label = g.label[lang] || g.label.rus;
    const src = (b.images[lang] || b.images.rus)[i];
    return `${i ? '<span class="sign-plus" aria-hidden="true">+</span>' : ""}
      <figure class="sign-item">
        <div class="sign-photo">
          <img src="${src}" alt="${(t.gestureAlt || "Жест")} «${label}»" loading="lazy"
               onerror="this.parentNode.classList.add('is-missing'); this.remove();">
          <span class="sign-photo-fallback" aria-hidden="true">${g.icon}</span>
        </div>
        <figcaption class="sign-caption"><span aria-hidden="true">${g.icon}</span> ${label}</figcaption>
      </figure>`;
  }).join("");
  return `
    <section class="lesson-section sign-bridge" id="section-sign-bridge">
      <div class="section-label">${t.label || "Билингвальный мостик"}</div>
      <h3 class="section-title">${t.title || "Концептуальный перевод"} <span class="sign-lang-badge">${t.signLang || "РЖЯ"}</span></h3>
      <div class="sign-row">${items}</div>
    </section>`;
}

// Telegram bot that adapts the student's own texts / textbook photos
const TG_BOT_URL = "https://t.me/HearUAppBot";
const TG_ICON = `<svg class="tg-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 4.2 2.9 11.3c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.4-1.5zM8.6 14l9.2-5.8c.4-.3.8-.1.5.2l-7.9 7.1-.3 3.3L8.6 14z"/></svg>`;

// Desktop: keep the whole tutor panel (input + Telegram link) above the fixed bottom nav.
// Before the page is scrolled the sticky panel sits lower than its sticky top, so its
// height is fitted to the space that is really left down to the nav.
const ASSISTANT_MIN_HEIGHT = 380;
let fitAssistantQueued = false;
function fitAssistantPanel() {
  fitAssistantQueued = false;
  const panel = document.getElementById("assistant-panel");
  if (!panel) return;
  if (window.innerWidth <= 900) { panel.style.height = ""; return; } // mobile: floating panel from CSS
  const nav = document.querySelector(".bottom-nav");
  const bottomLimit = nav ? nav.getBoundingClientRect().top - 20 : window.innerHeight - 20;
  const top = panel.getBoundingClientRect().top;
  panel.style.height = Math.max(ASSISTANT_MIN_HEIGHT, Math.round(bottomLimit - top)) + "px";
}
function queueFitAssistantPanel() {
  if (fitAssistantQueued) return;
  fitAssistantQueued = true;
  requestAnimationFrame(fitAssistantPanel);
}
window.addEventListener("scroll", queueFitAssistantPanel, { passive: true });
window.addEventListener("resize", queueFitAssistantPanel);

function renderTelegramBanner() {
  const t = I18N().telegram || {};
  return `
    <aside class="tg-banner">
      <div class="tg-banner-icon">${TG_ICON}</div>
      <div class="tg-banner-body">
        <h2 class="tg-banner-title">${t.title || "Адаптируй свой материал в Telegram"}</h2>
        <p class="tg-banner-text">${t.text || "Загрузи текст или фото учебника в нашего бота — он разберёт его с помощью синтаксической декомпозиции и цветового кодирования"}</p>
      </div>
      <a class="tg-banner-btn" href="${TG_BOT_URL}" target="_blank" rel="noopener noreferrer">${t.btn || "Открыть @HearUAppBot"}</a>
    </aside>
  `;
}

function initDOMElements() {
  elements = {
    app: document.getElementById("app"),
    // We will inject either the Library View or the Lesson View here
  };
}

// Initialize Application
function initApp() {
  initDOMElements();
  // Set up Hash routing listener
  window.addEventListener("hashchange", handleRoute);
  // Re-render current page when the app shell switches language
  document.addEventListener("hearu:setLang", handleRoute);
  // Initial routing
  handleRoute();
}
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initApp);
} else {
  // DOM already parsed (e.g. loaded dynamically inside the app shell)
  initApp();
}

// Hash Routing Handler
function handleRoute() {
  const hash = window.location.hash || "#/";
  
  // Reset state variables when changing routes
  state.quizSelections = [null, null, null, null, null];
  state.quizSubmitted = false;
  state.chatMessages = [];
  state.isChatTyping = false;

  if (hash === "#/" || hash === "") {
    state.currentLessonId = null;
    renderLibraryPage();
  } else if (hash.startsWith("#/lesson/")) {
    const lessonId = hash.replace("#/lesson/", "");
    const lesson = LESSONS_DATA.find(l => l.id === lessonId);
    
    if (lesson) {
      state.currentLessonId = lessonId;
      renderLessonPage(lesson);
      // Initialize AI Assistant for the loaded lesson
      initAIAssistant(lesson);
    } else {
      // Fallback if lesson not found
      window.location.hash = "#/";
    }
  }
}

// ========================================================
// i18n HELPERS (language owned by the app shell / DC header)
// ========================================================
function getLang() {
  try { return localStorage.getItem("hearu_lang") || "rus"; } catch (e) { return "rus"; }
}
function I18N() { return (window.HEARU_I18N && window.HEARU_I18N[getLang()]) || {}; }
function lessonTitle(lesson) {
  const d = I18N();
  const L = d.lessons && d.lessons[lesson.id];
  return (L && L.title) || lesson.title;
}
function lessonDesc(lesson) {
  const d = I18N();
  const L = d.lessons && d.lessons[lesson.id];
  return (L && L.desc) || lesson.shortDescription;
}
function categoryName(cat) {
  const d = I18N();
  return (d.categories && d.categories[cat]) || cat;
}

// Re-render the current page when the language changes (called from the DC header)
window.__hearuRefreshLang = function () { handleRoute(); };

// ========================================================
// RENDER LIBRARY PAGE — BilimLand-style catalog drill-down
// ========================================================
function renderLibraryPage() {
  const d = I18N();
  document.title = (d.catalogTitle || "Каталог уроков") + " | HearU";

  elements.app.innerHTML = `
    <div class="container">
      <section class="catalog-section">
        <h1 class="catalog-title">${d.catalogTitle || "Каталог уроков"}</h1>
        <p class="catalog-subtitle">${d.catalogSubtitle || ""}</p>
        <div class="catalog-crumbs" id="catalog-crumbs"></div>
        <div class="catalog-step" id="catalog-step"></div>
        ${renderTelegramBanner()}
      </section>
    </div>
  `;

  renderCatalogCrumbs();
  renderCatalogStep();

  document.getElementById("catalog-crumbs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-crumb]");
    if (!b) return;
    const c = b.dataset.crumb;
    if (c === "root") { state.navLevel = null; state.navGrade = null; state.navSubject = null; }
    else if (c === "level") { state.navGrade = null; state.navSubject = null; }
    else if (c === "grade") { state.navSubject = null; }
    renderCatalogCrumbs();
    renderCatalogStep();
  });

  document.getElementById("catalog-step").addEventListener("click", (e) => {
    const tile = e.target.closest("[data-pick]");
    if (tile) {
      const kind = tile.dataset.pick;
      const val = tile.dataset.val;
      if (kind === "level") state.navLevel = val;
      else if (kind === "grade") state.navGrade = parseInt(val);
      else if (kind === "subject") state.navSubject = val;
      renderCatalogCrumbs();
      renderCatalogStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const card = e.target.closest(".lesson-card");
    if (card && card.dataset.lessonId) {
      window.location.hash = "#/lesson/" + card.dataset.lessonId;
    }
  });
}

function renderCatalogCrumbs() {
  const d = I18N();
  const el = document.getElementById("catalog-crumbs");
  if (!el) return;
  const parts = [`<button class="crumb" data-crumb="root">${d.catalogRoot || "Каталог"}</button>`];
  if (state.navLevel) {
    parts.push(`<span class="crumb-sep">›</span>`);
    parts.push(`<button class="crumb" data-crumb="level">${(d.levels && d.levels[state.navLevel]) || state.navLevel}</button>`);
  }
  if (state.navGrade) {
    parts.push(`<span class="crumb-sep">›</span>`);
    parts.push(`<button class="crumb" data-crumb="grade">${d.grade ? d.grade(state.navGrade) : state.navGrade}</button>`);
  }
  if (state.navSubject) {
    parts.push(`<span class="crumb-sep">›</span>`);
    parts.push(`<span class="crumb crumb-current">${(d.subjects && d.subjects[state.navSubject]) || state.navSubject}</span>`);
  }
  el.innerHTML = parts.join("");
}

function catStepLabel(text) { return `<div class="step-label">${text || ""}</div>`; }
function catChevron() {
  return `<svg class="tile-chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`;
}
function catEmpty() {
  const d = I18N();
  return `
    <div class="catalog-empty">
      <div class="empty-emoji">🚧</div>
      <div class="empty-title">${d.emptyTitle || "Скоро"}</div>
      <div class="empty-text">${d.emptyText || ""}</div>
    </div>`;
}

function renderCatalogStep() {
  const d = I18N();
  const el = document.getElementById("catalog-step");
  if (!el) return;

  // Step 1 — school level
  if (!state.navLevel) {
    const tile = (key, emoji) => `
      <button class="catalog-tile" data-pick="level" data-val="${key}">
        <span class="tile-emoji">${emoji}</span>
        <span class="tile-text">
          <span class="tile-name">${(d.levels && d.levels[key]) || key}</span>
          <span class="tile-sub">${(d.levelRange && d.levelRange[key]) || ""}</span>
        </span>
        ${catChevron()}
      </button>`;
    el.innerHTML = catStepLabel(d.stepLevel) +
      `<div class="catalog-grid">${tile("primary", "🎈")}${tile("middle", "📘")}${tile("high", "🎓")}</div>`;
    return;
  }
  if (state.navLevel !== "middle") { el.innerHTML = catEmpty(); return; }

  // Step 2 — grade
  if (!state.navGrade) {
    const tile = (g) => `
      <button class="catalog-tile tile-grade" data-pick="grade" data-val="${g}">
        <span class="tile-name">${d.grade ? d.grade(g) : g}</span>
      </button>`;
    el.innerHTML = catStepLabel(d.stepGrade) +
      `<div class="catalog-grid grid-compact">${[5,6,7,8,9].map(tile).join("")}</div>`;
    return;
  }
  if (!lessonsFor(state.navGrade).length) { el.innerHTML = catEmpty(); return; }

  // Step 3 — subject
  if (!state.navSubject) {
    const tile = (key, emoji) => {
      const active = lessonsFor(state.navGrade, key).length > 0;
      return `
      <button class="catalog-tile ${active ? "" : "tile-soon"}" data-pick="subject" data-val="${key}">
        <span class="tile-emoji">${emoji}</span>
        <span class="tile-text">
          <span class="tile-name">${(d.subjects && d.subjects[key]) || key}</span>
          ${active ? "" : `<span class="tile-badge badge-soon">${d.soon || ""}</span>`}
        </span>
        ${catChevron()}
      </button>`;
    };
    el.innerHTML = catStepLabel(d.stepSubject) +
      `<div class="catalog-grid">${tile("physics", "⚛️")}${tile("math", "➗")}${tile("chemistry", "🧪")}${tile("biology", "🌿")}</div>`;
    return;
  }
  const lessons = lessonsFor(state.navGrade, state.navSubject);
  if (!lessons.length) { el.innerHTML = catEmpty(); return; }

  // Step 4 — lessons
  el.innerHTML = catStepLabel(d.stepLessons) +
    `<div class="lessons-grid">${lessons.map(lessonCardHTML).join("")}</div>`;
}

function lessonCardHTML(lesson) {
  const d = I18N();
  return `
    <div class="lesson-card" data-lesson-id="${lesson.id}">
      <div class="card-top">
        <div class="card-category">${categoryName(lesson.category)}</div>
        <h2 class="card-title">${lessonTitle(lesson)}</h2>
        <p class="card-description">${lessonDesc(lesson)}</p>
      </div>
      <div class="card-bottom">
        <div class="card-status">
          <span class="status-dot"></span>
          <span>${d.ready || lesson.status}</span>
        </div>
        <div class="card-action">
          <span>${d.read || "Читать"}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </div>
      </div>
    </div>`;
}

// ========================================================
// RENDER LESSON PAGE (DETAILED SCREEN)
// ========================================================
function renderLessonPage(lesson) {
  const d = I18N();
  document.title = `${lessonTitle(lesson)} | HearU`;
  
  // Retrieve correct version (Normal or Simpler)
  const content = lesson.normalVersion;

  elements.app.innerHTML = `
    <div class="container">
      <a class="back-link" onclick="window.location.hash = '#/'">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        ${d.backCatalog || "Вернуться в каталог"}
      </a>
      
      <div class="lesson-layout">
        <!-- Main Content Area -->
        <main class="lesson-main-content">
          
          <!-- Lesson Header -->
          <div class="lesson-header">
            <div class="lesson-meta-title">
              <span class="lesson-meta-category">${categoryName(lesson.category)}</span>
              <h2>${lessonTitle(lesson)}</h2>
            </div>
            <!-- Colour coding legend (same roles as in the AI tutor) -->
            <div class="lesson-legend">
              <span class="lesson-legend-title">${(d.tutorLegend && d.tutorLegend.lessonTitle) || "Цветовое кодирование"}:</span>
              <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--sub"></i>${(d.tutorLegend && d.tutorLegend.sub) || "Подлежащее"}</span>
              <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--pred"></i>${(d.tutorLegend && d.tutorLegend.pred) || "Сказуемое"}</span>
              <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--term"></i>${(d.tutorLegend && d.tutorLegend.term) || "Термин"}</span>
              <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--cond"></i>${(d.tutorLegend && d.tutorLegend.cond) || "Условие/фактор"}</span>
            </div>
          </div>


          ${renderSignBridge(lesson)}

          <!-- Section 1: Simple Explanation -->
          <section class="lesson-section" id="section-explanation">
            <div class="section-label">Часть 1. Простое объяснение</div>
            <h3 class="section-title">Что это такое?</h3>
            <div class="explanation-text">
              ${content.simpleExplanation}
            </div>
          </section>

          <!-- Section 2: Core Ideas -->
          <section class="lesson-section" id="section-core-ideas">
            <div class="section-label">Часть 2. Основные идеи</div>
            <h3 class="section-title">Главные факты</h3>
            <div class="ideas-grid">
              ${content.coreIdeas.map(idea => `
                <div class="idea-box">
                  <div class="idea-title">${idea.title}</div>
                  <div class="idea-body">${idea.content}</div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Section 3: Visual Explanation -->
          <section class="lesson-section" id="section-visual">
            <div class="section-label">Часть 3. Визуальное объяснение</div>
            <h3 class="section-title">Схема явления</h3>
            ${content.visualExplanation}
          </section>

          <!-- Section 4: Example -->
          <section class="lesson-section" id="section-example">
            <div class="section-label">Часть 4. Пример задачи</div>
            <h3 class="section-title">Разбор решения</h3>
            <div class="example-box">
              <div class="example-problem">
                <strong>Задача:</strong> ${content.example.problem}
              </div>
              <div class="example-solution-title">Пошаговое решение:</div>
              <ol class="example-steps">
                ${content.example.solutionSteps.map(step => `<li>${step}</li>`).join('')}
              </ol>
            </div>
          </section>

          <!-- Section 5: Quiz -->
          <section class="lesson-section" id="section-quiz">
            <div class="section-label">Часть 5. Проверка знаний</div>
            <h3 class="section-title">Мини-тест</h3>
            <p class="quiz-instructions">Ответьте на 5 вопросов ниже, чтобы проверить себя. Правильные ответы откроются после нажатия кнопки «Проверить ответы».</p>
            
            <div class="quiz-questions-list">
              ${lesson.quiz.map((q, qIndex) => `
                <div class="quiz-question-item" data-q-index="${qIndex}">
                  <div class="quiz-question-text">${qIndex + 1}. ${q.question}</div>
                  <div class="quiz-options-list">
                    ${q.options.map((opt, oIndex) => `
                      <button class="quiz-option-btn ${state.quizSelections[qIndex] === oIndex ? 'selected' : ''}" 
                              data-q="${qIndex}" data-o="${oIndex}" ${state.quizSubmitted ? 'disabled' : ''}>
                        ${opt}
                      </button>
                    `).join('')}
                  </div>
                  <div class="quiz-explanation-box" id="explanation-${qIndex}">
                    <strong>Объяснение:</strong> ${q.explanation}
                  </div>
                </div>
              `).join('')}
            </div>
            
            <div class="quiz-controls">
              <div class="quiz-result-summary" id="quiz-result-summary"></div>
              <button id="submit-quiz-btn" class="action-btn" disabled>
                Проверить ответы
              </button>
            </div>
          </section>

        </main>
        
        <!-- Sidebar AI Assistant Panel -->
        <aside class="assistant-panel" id="assistant-panel">
          <div class="assistant-header">
            <div class="assistant-avatar">🎓</div>
            <div>
              <div class="assistant-name">Помощник HearU</div>
              <div class="assistant-badge">Онлайн</div>
            </div>
          </div>

          <div class="tutor-legend" aria-label="${(d.tutorLegend && d.tutorLegend.title) || "Цвета в ответах"}">
            <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--sub"></i>${(d.tutorLegend && d.tutorLegend.sub) || "Подлежащее"}</span>
            <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--pred"></i>${(d.tutorLegend && d.tutorLegend.pred) || "Сказуемое"}</span>
            <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--term"></i>${(d.tutorLegend && d.tutorLegend.term) || "Термин"}</span>
            <span class="tutor-legend-item"><i class="tutor-legend-dot hearu-tag--cond"></i>${(d.tutorLegend && d.tutorLegend.cond) || "Условие/фактор"}</span>
          </div>

          <div class="chat-window" id="chat-window">
            <!-- Chat history messages will go here -->
          </div>
          
          <div class="quick-questions-container" id="quick-questions-container">
            <div class="quick-questions-head">
              <div class="quick-questions-title">Вопросы по этому уроку:</div>
              <button type="button" class="quick-questions-toggle" id="quick-questions-toggle" aria-controls="quick-questions" aria-expanded="true">
                ${d.hints || "Подсказки"}<span class="quick-questions-chevron" aria-hidden="true">▾</span>
              </button>
            </div>
            <div class="quick-questions-list" id="quick-questions">
              <!-- Quick question buttons will go here -->
            </div>
          </div>
          
          <div class="chat-input-bar">
            <input type="text" id="chat-input" class="chat-input" placeholder="Спросить ассистента по уроку..." />
            <button id="chat-send-btn" class="chat-send-btn">Спросить</button>
          </div>

          <a class="chat-tg-link" href="${TG_BOT_URL}" target="_blank" rel="noopener noreferrer">
            ${TG_ICON}<span>${(d.telegram && d.telegram.chatLink) || "Адаптировать свой текст в Telegram-боте →"}</span>
          </a>
        </aside>
      </div>
    </div>
    
    <!-- Floating mobile assistant trigger button -->
    <button class="mobile-chat-toggle" id="mobile-chat-toggle" aria-controls="assistant-panel" aria-expanded="false" aria-label="Открыть чат с помощником">
      <svg class="icon-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>
      <svg class="icon-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  `;

  // Bind Option buttons inside Quiz
  const quizSection = document.getElementById("section-quiz");
  quizSection.addEventListener("click", (e) => {
    const optBtn = e.target.closest(".quiz-option-btn");
    if (!optBtn || state.quizSubmitted) return;

    const qIndex = parseInt(optBtn.dataset.q);
    const oIndex = parseInt(optBtn.dataset.o);

    // Save selection in state
    state.quizSelections[qIndex] = oIndex;

    // Redraw selected state for this question
    const questionItem = quizSection.querySelector(`.quiz-question-item[data-q-index="${qIndex}"]`);
    questionItem.querySelectorAll(".quiz-option-btn").forEach(btn => btn.classList.remove("selected"));
    optBtn.classList.add("selected");

    // Check if all 5 questions are answered to enable submission
    const allAnswered = state.quizSelections.every(sel => sel !== null);
    const submitBtn = document.getElementById("submit-quiz-btn");
    if (submitBtn) {
      submitBtn.disabled = !allAnswered;
    }
  });

  // Bind Submit Quiz button
  const submitQuizBtn = document.getElementById("submit-quiz-btn");
  submitQuizBtn.addEventListener("click", () => {
    checkQuizAnswers(lesson);
  });

  // Mobile assistant toggle behavior
  const mobileToggle = document.getElementById("mobile-chat-toggle");
  const assistantPanel = document.getElementById("assistant-panel");
  if (mobileToggle && assistantPanel) {
    mobileToggle.addEventListener("click", () => {
      const open = assistantPanel.classList.toggle("mobile-visible");
      mobileToggle.setAttribute("aria-expanded", open ? "true" : "false");
      mobileToggle.setAttribute("aria-label", open ? "Свернуть чат" : "Открыть чат с помощником");
      if (open) scrollChatToBottom();
    });
  }
}

// Check the quiz answers, mark correct/incorrect, and show explanation boxes
function checkQuizAnswers(lesson) {
  state.quizSubmitted = true;
  showCheckedQuizUI(lesson);
}

function showCheckedQuizUI(lesson) {
  const quizSection = document.getElementById("section-quiz");
  if (!quizSection) return;

  let correctCount = 0;

  lesson.quiz.forEach((q, qIndex) => {
    const selectedIndex = state.quizSelections[qIndex];
    const correctIndex = q.correctIndex;

    const explanationBox = document.getElementById(`explanation-${qIndex}`);
    if (explanationBox) {
      explanationBox.style.display = "block";
    }

    // Color options
    q.options.forEach((opt, oIndex) => {
      const btn = quizSection.querySelector(`.quiz-option-btn[data-q="${qIndex}"][data-o="${oIndex}"]`);
      if (!btn) return;
      
      btn.disabled = true; // Disable further clicking

      if (oIndex === correctIndex) {
        btn.classList.add("correct");
        btn.classList.remove("selected");
      } else if (oIndex === selectedIndex) {
        btn.classList.add("incorrect");
        btn.classList.remove("selected");
      }
    });

    if (selectedIndex === correctIndex) {
      correctCount++;
    }
  });

  // Disable submit button, show score summary
  const submitBtn = document.getElementById("submit-quiz-btn");
  if (submitBtn) {
    submitBtn.style.display = "none";
  }

  // Notify the app shell (gamification: XP, coins, reward card, confetti)
  document.dispatchEvent(new CustomEvent("hearu:quizCompleted", {
    detail: { correct: correctCount, total: lesson.quiz.length, lessonId: lesson.id }
  }));

  const summary = document.getElementById("quiz-result-summary");
  if (summary) {
    summary.style.display = "block";
    summary.innerHTML = `
      Успешно пройдено! Результат: ${correctCount} из 5 правильных ответов (${Math.round((correctCount/5)*100)}%).<br>
      Ниже под каждым вопросом открылись подробные пояснения.
    `;
  }
}

// ========================================================
// AI ASSISTANT CHAT LOGIC (SIMULATED BOT)
// ========================================================
function initAIAssistant(lesson) {
  const chatWindow = document.getElementById("chat-window");
  const quickQuestionsList = document.getElementById("quick-questions");
  const chatInput = document.getElementById("chat-input");
  const chatSendBtn = document.getElementById("chat-send-btn");

  if (!chatWindow || !quickQuestionsList || !chatInput || !chatSendBtn) return;

  // Clear previous chat
  state.chatSessionId = (state.chatSessionId || 0) + 1;
  chatWindow.innerHTML = "";
  
  // Set initial welcome messages in state
  state.chatMessages = [
    { sender: "system", text: `Начало сессии по теме: ${lesson.title}` },
    { sender: "assistant", text: `Привет! Я твой личный помощник по уроку «${lesson.title}». Нажмите на готовый вопрос внизу или напишите свой вопрос. Я объясню формулы, определения или примеры более простым языком!` }
  ];

  // Render initial history
  state.chatMessages.forEach(msg => appendMessageDOM(msg.sender, msg.text, msg.format || "html"));
  state.isChatTyping = false;

  // Render quick questions list
  quickQuestionsList.innerHTML = lesson.aiAssistant.quickQuestions.map(q => `
    <button class="quick-question-pill">${q}</button>
  `).join('');

  // Hints block: open at start, folds away after the first question, "Подсказки" brings it back
  setQuickQuestionsOpen(true);
  queueFitAssistantPanel();
  const hintsToggle = document.getElementById("quick-questions-toggle");
  if (hintsToggle) {
    hintsToggle.addEventListener("click", () => {
      const container = document.getElementById("quick-questions-container");
      setQuickQuestionsOpen(container && container.classList.contains("is-collapsed"));
    });
  }

  // Bind click listeners to quick questions
  quickQuestionsList.querySelectorAll(".quick-question-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      if (state.isChatTyping) return;
      handleUserQuery(pill.textContent, lesson);
    });
  });

  // Bind input message submit (enter key)
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !state.isChatTyping) {
      const query = chatInput.value.trim();
      if (query) {
        chatInput.value = "";
        handleUserQuery(query, lesson);
      }
    }
  });

  // Bind input message submit (button click)
  chatSendBtn.addEventListener("click", () => {
    if (state.isChatTyping) return;
    const query = chatInput.value.trim();
    if (query) {
      chatInput.value = "";
      handleUserQuery(query, lesson);
    }
  });
}

// format: "html"     — trusted markup from lessons-data.js (local answers, welcome text)
//         "markdown" — tutor reply from the API: escaped, then simple formatting applied
//         "text"     — user input: always escaped
function appendMessageDOM(sender, text, format = "html") {
  const chatWindow = document.getElementById("chat-window");
  if (!chatWindow) return;

  const msgDiv = document.createElement("div");
  msgDiv.className = `chat-message ${sender}`;
  if (format === "markdown") {
    msgDiv.innerHTML = renderTutorMarkdown(text);
  } else if (format === "text") {
    msgDiv.textContent = text;
  } else {
    msgDiv.innerHTML = text;
  }

  chatWindow.appendChild(msgDiv);
  scrollChatToBottom();
}

function setQuickQuestionsOpen(open) {
  const container = document.getElementById("quick-questions-container");
  const toggle = document.getElementById("quick-questions-toggle");
  if (!container) return;
  container.classList.toggle("is-collapsed", !open);
  if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
  scrollChatToBottom();
}

function scrollChatToBottom() {
  const chatWindow = document.getElementById("chat-window");
  if (!chatWindow) return;
  // rAF: wait for layout so scrollHeight includes the new message
  requestAnimationFrame(() => { chatWindow.scrollTop = chatWindow.scrollHeight; });
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Safe mini-markdown: HTML is escaped FIRST, then only **bold**, lists and line breaks are turned into tags.
// Colour roles of the HearU method: [sub] subject, [pred] predicate, [term] scientific term, [cond] condition/factor
const TUTOR_TAG_RE = /\[(sub|pred|term|cond)\]([\s\S]*?)\[\/\1\]/gi;
const TUTOR_STRAY_TAG_RE = /\[\/?(?:sub|pred|term|cond)\]/gi;

function renderTutorInline(s) {
  return s
    // tags are never nested: any tag left inside a matched pair is dropped
    .replace(TUTOR_TAG_RE, (_, role, content) =>
      `<span class="hearu-tag hearu-tag--${role.toLowerCase()}">${content.replace(TUTOR_STRAY_TAG_RE, "")}</span>`)
    .replace(TUTOR_STRAY_TAG_RE, "") // unmatched opening/closing tags
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function renderTutorMarkdown(raw) {
  const lines = escapeHTML(String(raw).replace(/\r\n?/g, "\n").trim()).split("\n");
  const out = [];
  let para = [];
  let list = null; // { tag: "ul" | "ol", items: [{ text, num }] }

  const flushPara = () => { if (para.length) { out.push("<p>" + para.map(renderTutorInline).join("<br>") + "</p>"); para = []; } };
  const flushList = () => {
    if (!list) return;
    // value= keeps the model's own numbering, even if a list was split by text in between
    const items = list.items.map(i => (list.tag === "ol" ? `<li value="${i.num}">` : "<li>") + renderTutorInline(i.text) + "</li>").join("");
    out.push(`<${list.tag}>${items}</${list.tag}>`);
    list = null;
  };

  for (const line of lines) {
    const t = line.trim();
    const ul = /^(?:[-*•])\s+(.+)$/.exec(t);
    const ol = /^(\d{1,3})[.)]\s+(.+)$/.exec(t);
    if (!t) {
      // A blank line ends a paragraph, but NOT a list: "1. …\n\n2. …" stays one list (was rendered as 1. / 1.)
      flushPara();
      continue;
    }
    if (ul || ol) {
      flushPara();
      const tag = ul ? "ul" : "ol";
      if (list && list.tag !== tag) flushList();
      if (!list) list = { tag, items: [] };
      list.items.push(ol ? { text: ol[2], num: Number(ol[1]) } : { text: ul[1] });
      continue;
    }
    flushList();
    para.push(t);
  }
  flushPara();
  flushList();
  return out.join("");
}

function htmlToPlainText(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return (tmp.textContent || "").replace(/\s+\n/g, "\n").replace(/[ \t]+/g, " ").trim();
}

// Plain-text lesson material (the version currently on screen) sent to the tutor as context
function buildLessonContext(lesson) {
  const version = lesson.normalVersion || {};
  const parts = [];
  const walk = v => {
    if (v == null) return;
    if (typeof v === "string") { const t = htmlToPlainText(v); if (t) parts.push(t); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(version);
  return parts.join("\n").slice(0, 8000);
}



const TUTOR_API_URL = "/api/tutor";
const TUTOR_TIMEOUT_MS = 25000;

async function fetchTutorReply(query, lesson, history) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TUTOR_TIMEOUT_MS);
  try {
    const res = await fetch(TUTOR_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: query,
        history,
        lessonTitle: lesson.title,
        lessonContext: buildLessonContext(lesson),
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error("Tutor API status " + res.status);
    const data = await res.json();
    if (!data || typeof data.reply !== "string" || !data.reply.trim()) throw new Error("Empty tutor reply");
    return data.reply;
  } finally {
    clearTimeout(timer);
  }
}

// User submits query - show typing indicator, ask the real tutor, fall back to local answers
async function handleUserQuery(query, lesson) {
  const sessionId = state.chatSessionId;
  // History = previous turns only (system lines skipped), as plain text
  const history = state.chatMessages
    .filter(m => m.sender === "user" || m.sender === "assistant")
    .slice(-6)
    .map(m => ({ role: m.sender, content: m.format === "html" ? htmlToPlainText(m.text) : m.text }));

  // First question of the session → fold the hints so messages get the height
  if (!state.chatMessages.some(m => m.sender === "user")) setQuickQuestionsOpen(false);

  // 1. Add User message
  state.chatMessages.push({ sender: "user", text: query, format: "text" });
  appendMessageDOM("user", query, "text");

  // 2. Lock input and show Typing indicator
  state.isChatTyping = true;
  setChatInterfaceLocked(true);

  const chatWindow = document.getElementById("chat-window");
  const typingDiv = document.createElement("div");
  typingDiv.className = "chat-message assistant typing-indicator-wrapper";
  typingDiv.id = "typing-indicator";
  typingDiv.setAttribute("aria-label", "Помощник печатает...");
  typingDiv.innerHTML = `
    <div class="typing-indicator">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>
  `;
  if (chatWindow) chatWindow.appendChild(typingDiv);
  scrollChatToBottom();

  // 3. Real tutor first; on any failure quietly use the built-in answers
  let answer, format;
  try {
    answer = await fetchTutorReply(query, lesson, history);
    format = "markdown";
  } catch (err) {
    console.warn("[HearU] AI tutor unavailable, using local answers:", err && err.message);
    await new Promise(r => setTimeout(r, 400 + Math.random() * 400));
    answer = searchAIResponse(query, lesson);
    format = "html";
  }

  // The user may have left / re-rendered the lesson while waiting — drop the stale reply
  if (sessionId !== state.chatSessionId) return;
  typingDiv.remove();

  state.chatMessages.push({ sender: "assistant", text: answer, format });
  appendMessageDOM("assistant", answer, format);

  state.isChatTyping = false;
  setChatInterfaceLocked(false);
}

function setChatInterfaceLocked(locked) {
  const chatInput = document.getElementById("chat-input");
  const chatSendBtn = document.getElementById("chat-send-btn");
  const quickPills = document.querySelectorAll(".quick-question-pill");

  if (chatInput) chatInput.disabled = locked;
  if (chatSendBtn) chatSendBtn.disabled = locked;
  quickPills.forEach(pill => pill.disabled = locked);
}

// Search and match static QA entries
function searchAIResponse(query, lesson) {
  // Normalize user query (lowercase, clean symbols)
  let cleanQuery = query.toLowerCase()
                        .replace(/[?.,!;:]/g, "")
                        .replace(/\s+/g, " ")
                        .trim();

  const qna = lesson.aiAssistant.qna;
  
  // 1. Check direct match
  if (qna[cleanQuery]) {
    return qna[cleanQuery];
  }

  // 2. Check keyword overlaps
  const keys = Object.keys(qna);
  let bestMatch = null;
  let highestScore = 0;

  for (let key of keys) {
    // Simple heuristic: count matching words between the key and user query
    const keyWords = key.split(" ");
    const queryWords = cleanQuery.split(" ");
    let matchCount = 0;

    for (let qw of queryWords) {
      if (qw.length > 2 && keyWords.some(kw => kw.includes(qw) || qw.includes(kw))) {
        matchCount++;
      }
    }

    if (matchCount > highestScore) {
      highestScore = matchCount;
      bestMatch = key;
    }
  }

  // If we found a partial match with reasonable overlap
  if (highestScore > 0 && bestMatch) {
    return qna[bestMatch];
  }

  // 3. Custom Fallbacks based on key terminology
  if (cleanQuery.includes("формул") || cleanQuery.includes("найти")) {
    if (lesson.id === "ohms-law") {
      return qna["как найти напряжение из формулы закона ома?"];
    }
  }
  
  if (cleanQuery.includes("пример") || cleanQuery.includes("задач")) {
    return qna["объясни проще пример с оградой"] || "Я могу объяснить пример проще: посмотрите на шаги решения задачи в Части 4 урока. Мы взяли исходную формулу и подставили туда наши числовые значения, а затем посчитали ответ.";
  }

  // 4. Default Fallback
  return `
    <p>Я умею отвечать только на вопросы по теме этого урока: <strong>«${lesson.title}»</strong>.</p>
    <p>Пожалуйста, задайте вопрос с использованием терминов урока или выберите один из готовых вопросов:</p>
    <ul>
      ${lesson.aiAssistant.quickQuestions.map(q => `<li>${q}</li>`).join('')}
    </ul>
  `;
}
