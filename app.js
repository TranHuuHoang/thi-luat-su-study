const STORAGE_KEY = "thi-luat-su-study-v3";
const VIEW_PARAM = "view";

const progress = loadProgress();
const state = {
  view: "read",
  query: "",
  documentId: "all",
  cardIndex: 0,
  showCardBack: false,
  quizIndex: 0,
  quizAnswered: null,
  tfIndex: 0,
  tfAnswered: null,
};

const elements = {
  tabs: [...document.querySelectorAll(".nav-tab")],
  views: {
    read: document.getElementById("readView"),
    flashcards: document.getElementById("flashcardsView"),
    quiz: document.getElementById("quizView"),
    notes: document.getElementById("notesView"),
  },
  search: document.getElementById("searchInput"),
  documentFilter: document.getElementById("documentFilter"),
  documentDropdown: document.getElementById("documentDropdown"),
  documentDropdownLabel: document.getElementById("documentDropdownLabel"),
  tocList: document.getElementById("tocList"),
  tocCount: document.getElementById("tocCount"),
  documentList: document.getElementById("documentList"),
  examFacts: document.getElementById("examFacts"),
  examTraps: document.getElementById("examTraps"),
  bookmarkList: document.getElementById("bookmarkList"),
  clearBookmarks: document.getElementById("clearBookmarks"),
  flashcardCounter: document.getElementById("flashcardCounter"),
  flashcardCategory: document.getElementById("flashcardCategory"),
  flashcardFront: document.getElementById("flashcardFront"),
  flashcardBack: document.getElementById("flashcardBack"),
  flashcardSource: document.getElementById("flashcardSource"),
  shuffleCards: document.getElementById("shuffleCards"),
  markKnown: document.getElementById("markKnown"),
  prevCard: document.getElementById("prevCard"),
  toggleCard: document.getElementById("toggleCard"),
  nextCard: document.getElementById("nextCard"),
  quizCounter: document.getElementById("quizCounter"),
  quizQuestion: document.getElementById("quizQuestion"),
  quizOptions: document.getElementById("quizOptions"),
  quizFeedback: document.getElementById("quizFeedback"),
  restartQuiz: document.getElementById("restartQuiz"),
  nextQuiz: document.getElementById("nextQuiz"),
  tfCounter: document.getElementById("tfCounter"),
  tfStatement: document.getElementById("tfStatement"),
  tfFeedback: document.getElementById("tfFeedback"),
  restartTf: document.getElementById("restartTf"),
  nextTf: document.getElementById("nextTf"),
  mistakeList: document.getElementById("mistakeList"),
  clearMistakes: document.getElementById("clearMistakes"),
};

const initialView = normalizeView(new URLSearchParams(window.location.search).get(VIEW_PARAM));
if (initialView) state.view = initialView;

function normalizeView(view) {
  const aliases = {
    topics: "read",
    trueFalse: "quiz",
    review: "notes",
    focus: "notes",
    bookmarks: "notes",
  };
  const nextView = aliases[view] || view;
  return elements.views[nextView] ? nextView : null;
}

function loadProgress() {
  const empty = { bookmarks: [], knownCards: [], mistakes: [], quizAttempts: [], tfAttempts: [] };
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(value)) return { ...empty, bookmarks: value };
    return { ...empty, ...value };
  } catch {
    return empty;
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function normalize(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(value) {
  const escaped = escapeHtml(value);
  if (!state.query) return escaped;
  const terms = state.query.split(/\s+/).filter(Boolean).map(escapeRegExp);
  if (!terms.length) return escaped;
  return escaped.replace(new RegExp(`(${terms.join("|")})`, "gi"), "<mark>$1</mark>");
}

function allItems() {
  return window.STUDY_DATA.documents.flatMap((document) =>
    document.items.map((item) => ({
      ...item,
      documentId: document.id,
      documentTitle: document.title,
      documentShortTitle: document.shortTitle,
      source: item.source || document.source,
    })),
  );
}

function itemMatches(item) {
  const documentMatch = state.documentId === "all" || item.documentId === state.documentId;
  if (!documentMatch) return false;
  if (!state.query) return true;
  const text = normalize([item.title, item.source, item.chapter, item.section, ...(item.clauses || [])].join(" "));
  return text.includes(normalize(state.query));
}

function visibleItems() {
  return allItems().filter(itemMatches);
}

function filteredCards() {
  return window.STUDY_DATA.learning.flashcards;
}

function filteredQuiz() {
  return window.STUDY_DATA.learning.quiz;
}

function filteredTrueFalse() {
  return window.STUDY_DATA.learning.trueFalse;
}

function renderFilters() {
  const selectedDocument = window.STUDY_DATA.documents.find((document) => document.id === state.documentId);
  elements.documentDropdownLabel.textContent = selectedDocument?.title || "Tất cả tài liệu";
  elements.documentFilter.innerHTML = [
    docOption("all", "Tất cả tài liệu"),
    ...window.STUDY_DATA.documents.map((document) => docOption(document.id, document.title)),
  ].join("");
}

function docOption(value, label) {
  const active = state.documentId === value ? " active" : "";
  return `<button class="doc-option${active}" data-document="${value}" type="button">${escapeHtml(label)}</button>`;
}

function renderToc(items) {
  elements.tocCount.textContent = `${items.length} mục`;
  elements.tocList.innerHTML = items.length
    ? items.map((item) => `
        <a class="toc-link ${item.type || ""}" href="#${item.id}">
          <strong>${highlight(item.title)}</strong>
          <span>${escapeHtml(item.documentShortTitle)}</span>
        </a>
      `).join("")
    : '<div class="empty-state">Không có mục phù hợp.</div>';
}

function renderDocuments() {
  const items = visibleItems();
  elements.documentList.innerHTML = items.length
    ? items.map(renderItem).join("")
    : '<div class="empty-state">Không tìm thấy nội dung phù hợp.</div>';
  renderToc(items);
}

function renderItem(item) {
  if (item.type === "chapter" || item.type === "section") {
    return `
      <section class="structure-card ${item.type}" id="${item.id}">
        <p>${escapeHtml(item.documentShortTitle)}</p>
        <h3>${highlight(item.title)}</h3>
        ${(item.clauses || []).map((clause) => `<div class="clause">${highlight(clause)}</div>`).join("")}
      </section>
    `;
  }

  const bookmarked = progress.bookmarks.includes(item.id);
  return `
    <details class="doc-card" id="${item.id}" ${state.query ? "open" : ""}>
      <summary>
        <div>
          <h3>${highlight(item.title)}</h3>
          <div class="doc-meta">
            <span class="pill">${escapeHtml(item.documentShortTitle)}</span>
            <span class="pill">${escapeHtml(item.source)}</span>
          </div>
        </div>
        <button class="bookmark-button ${bookmarked ? "active" : ""}" data-bookmark="${item.id}" type="button" aria-label="Đánh dấu ${escapeHtml(item.title)}">
          ${bookmarked ? "Đã đánh dấu" : "Đánh dấu"}
        </button>
      </summary>
      <div class="doc-body">
        ${(item.clauses || []).map((clause) => `<div class="clause">${highlight(clause)}</div>`).join("")}
      </div>
    </details>
  `;
}

function renderFlashcards() {
  const cards = filteredCards();
  if (!cards.length) {
    elements.flashcardCounter.textContent = "0/0";
    elements.flashcardFront.textContent = "Không có thẻ phù hợp.";
    elements.flashcardBack.textContent = "";
    elements.flashcardSource.textContent = "";
    elements.flashcardCategory.textContent = "";
    return;
  }
  if (state.cardIndex >= cards.length) state.cardIndex = 0;
  const card = cards[state.cardIndex];
  const known = progress.knownCards.includes(card.id);
  elements.flashcardCounter.textContent = `${state.cardIndex + 1}/${cards.length}`;
  elements.flashcardCategory.textContent = categoryLabel(card.category);
  elements.flashcardFront.textContent = card.front;
  elements.flashcardBack.textContent = card.back;
  elements.flashcardBack.classList.toggle("show", state.showCardBack);
  elements.flashcardSource.textContent = card.source;
  elements.toggleCard.textContent = state.showCardBack ? "Ẩn đáp án" : "Xem đáp án";
  elements.markKnown.textContent = known ? "Đã nhớ ✓" : "Đã nhớ";
}

function categoryLabel(category) {
  const labels = {
    definition: "Định nghĩa",
    duty: "Nghĩa vụ",
    prohibition: "Điều cấm",
    timeline: "Mốc thời gian",
    authority: "Thẩm quyền",
    general: "Điều khoản",
  };
  return labels[category] || "Điều khoản";
}

function currentQuestion(list, index) {
  if (!list.length) return null;
  return list[index % list.length];
}

function renderQuiz() {
  const list = filteredQuiz();
  const question = currentQuestion(list, state.quizIndex);
  if (!question) {
    elements.quizCounter.textContent = "Câu 0/0";
    elements.quizQuestion.textContent = "Không có câu hỏi phù hợp.";
    elements.quizOptions.innerHTML = "";
    elements.quizFeedback.classList.remove("show");
    return;
  }
  elements.quizCounter.textContent = `Câu ${state.quizIndex + 1}/${list.length}`;
  elements.quizQuestion.textContent = question.question;
  elements.quizOptions.innerHTML = question.options.map((option, index) => {
    let className = "option-button";
    if (state.quizAnswered !== null && index === question.answer) className += " correct";
    if (state.quizAnswered === index && index !== question.answer) className += " wrong";
    return `<button class="${className}" data-quiz-answer="${index}" type="button">${escapeHtml(option)}</button>`;
  }).join("");
  renderFeedback(elements.quizFeedback, state.quizAnswered !== null, state.quizAnswered === question.answer, question.explanation, question.source);
}

function renderTrueFalse() {
  const list = filteredTrueFalse();
  const question = currentQuestion(list, state.tfIndex);
  if (!question) {
    elements.tfCounter.textContent = "Câu 0/0";
    elements.tfStatement.textContent = "Không có câu hỏi phù hợp.";
    elements.tfFeedback.classList.remove("show");
    return;
  }
  elements.tfCounter.textContent = `Câu ${state.tfIndex + 1}/${list.length}`;
  elements.tfStatement.textContent = question.statement;
  document.querySelectorAll("[data-tf]").forEach((button) => {
    const value = button.dataset.tf === "true";
    button.classList.toggle("correct", state.tfAnswered !== null && value === question.answer);
    button.classList.toggle("wrong", state.tfAnswered === value && value !== question.answer);
  });
  renderFeedback(elements.tfFeedback, state.tfAnswered !== null, state.tfAnswered === question.answer, question.explanation, question.source);
}

function renderFeedback(element, answered, correct, explanation, source) {
  if (!answered) {
    element.classList.remove("show");
    element.innerHTML = "";
    return;
  }
  element.classList.add("show");
  element.innerHTML = `<strong>${correct ? "Đúng." : "Chưa đúng."}</strong> ${escapeHtml(explanation)}<br><span>${escapeHtml(source)}</span>`;
}

function renderReview() {
  const mistakes = progress.mistakes.map((mistake) => {
    const sourceList = mistake.type === "quiz" ? window.STUDY_DATA.learning.quiz : window.STUDY_DATA.learning.trueFalse;
    const item = sourceList.find((question) => question.id === mistake.id);
    return item ? { ...item, type: mistake.type } : null;
  }).filter(Boolean);

  elements.mistakeList.innerHTML = mistakes.length
    ? mistakes.map((item) => `
        <article class="wrong-card">
          <strong>${escapeHtml(item.type === "quiz" ? item.question : item.statement)}</strong>
          <p>${escapeHtml(item.explanation)}</p>
          <p><strong>Nguồn:</strong> ${escapeHtml(item.source)}</p>
          <button class="secondary-button" data-clear-mistake="${item.type}:${item.id}" type="button">Đã ôn xong</button>
        </article>
      `).join("")
    : '<div class="empty-state">Chưa có câu sai nào. Làm trắc nghiệm hoặc Sai/Đúng để tạo danh sách ôn lại.</div>';
}

function renderFocus() {
  elements.examFacts.innerHTML = renderNotes(window.STUDY_DATA.examFacts);
  elements.examTraps.innerHTML = renderNotes(window.STUDY_DATA.examTraps);
}

function renderNotes(notes) {
  return notes.length
    ? notes.map((note, index) => `<article class="note-card"><strong>${index + 1}.</strong> ${highlight(note)}</article>`).join("")
    : '<div class="empty-state">Chưa có ghi chú trọng tâm.</div>';
}

function renderBookmarks() {
  const items = allItems().filter((item) => progress.bookmarks.includes(item.id));
  elements.bookmarkList.innerHTML = items.length
    ? items.map(renderItem).join("")
    : '<div class="empty-state">Chưa có mục nào được đánh dấu.</div>';
}

function setView(view, syncUrl = true) {
  const nextView = normalizeView(view) || "read";
  state.view = nextView;
  document.body.classList.toggle("content-mode", nextView === "read");
  elements.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === nextView));
  Object.entries(elements.views).forEach(([key, element]) => element.classList.toggle("active", key === nextView));
  if (syncUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set(VIEW_PARAM, nextView);
    window.history.replaceState(null, "", url);
  }
  render();
}

function rememberMistake(type, id, correct) {
  progress.mistakes = progress.mistakes.filter((mistake) => !(mistake.type === type && mistake.id === id));
  if (!correct) progress.mistakes.push({ type, id, at: Date.now() });
  saveProgress();
}

function render() {
  renderDocuments();
  renderFlashcards();
  renderQuiz();
  renderTrueFalse();
  renderReview();
  renderFocus();
  renderBookmarks();
}

function bindEvents() {
  elements.tabs.forEach((tab) => tab.addEventListener("click", () => setView(tab.dataset.view)));
  elements.search.addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    state.cardIndex = 0;
    render();
  });
  elements.documentFilter.addEventListener("click", (event) => {
    const button = event.target.closest("[data-document]");
    if (!button) return;
    state.documentId = button.dataset.document;
    state.cardIndex = 0;
    state.quizIndex = 0;
    state.tfIndex = 0;
    state.quizAnswered = null;
    state.tfAnswered = null;
    elements.documentDropdown.removeAttribute("open");
    renderFilters();
    render();
  });
  document.body.addEventListener("click", (event) => {
    const bookmarkButton = event.target.closest("[data-bookmark]");
    if (bookmarkButton) {
      event.preventDefault();
      const id = bookmarkButton.dataset.bookmark;
      progress.bookmarks = progress.bookmarks.includes(id)
        ? progress.bookmarks.filter((bookmark) => bookmark !== id)
        : [...progress.bookmarks, id];
      saveProgress();
      render();
      return;
    }

    const topicLink = event.target.closest("[data-jump-read]");
    if (topicLink) setView("read");

    const clearMistake = event.target.closest("[data-clear-mistake]");
    if (clearMistake) {
      const [type, id] = clearMistake.dataset.clearMistake.split(":");
      progress.mistakes = progress.mistakes.filter((mistake) => !(mistake.type === type && mistake.id === id));
      saveProgress();
      render();
    }
  });

  elements.clearBookmarks.addEventListener("click", () => {
    progress.bookmarks = [];
    saveProgress();
    render();
  });
  elements.clearMistakes.addEventListener("click", () => {
    progress.mistakes = [];
    saveProgress();
    render();
  });
  elements.shuffleCards.addEventListener("click", () => {
    state.cardIndex = Math.floor(Math.random() * Math.max(filteredCards().length, 1));
    state.showCardBack = false;
    renderFlashcards();
  });
  elements.markKnown.addEventListener("click", () => {
    const card = filteredCards()[state.cardIndex];
    if (!card) return;
    progress.knownCards = progress.knownCards.includes(card.id)
      ? progress.knownCards.filter((id) => id !== card.id)
      : [...progress.knownCards, card.id];
    saveProgress();
    render();
  });
  elements.prevCard.addEventListener("click", () => {
    const total = filteredCards().length;
    state.cardIndex = total ? (state.cardIndex - 1 + total) % total : 0;
    state.showCardBack = false;
    renderFlashcards();
  });
  elements.toggleCard.addEventListener("click", () => {
    state.showCardBack = !state.showCardBack;
    renderFlashcards();
  });
  elements.nextCard.addEventListener("click", () => {
    const total = filteredCards().length;
    state.cardIndex = total ? (state.cardIndex + 1) % total : 0;
    state.showCardBack = false;
    renderFlashcards();
  });
  elements.quizOptions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-quiz-answer]");
    if (!button || state.quizAnswered !== null) return;
    const question = currentQuestion(filteredQuiz(), state.quizIndex);
    state.quizAnswered = Number(button.dataset.quizAnswer);
    const correct = state.quizAnswered === question.answer;
    progress.quizAttempts.push({ id: question.id, correct, at: Date.now() });
    rememberMistake("quiz", question.id, correct);
    render();
  });
  elements.nextQuiz.addEventListener("click", () => {
    const total = filteredQuiz().length;
    state.quizIndex = total ? (state.quizIndex + 1) % total : 0;
    state.quizAnswered = null;
    renderQuiz();
  });
  elements.restartQuiz.addEventListener("click", () => {
    state.quizIndex = 0;
    state.quizAnswered = null;
    renderQuiz();
  });
  document.querySelectorAll("[data-tf]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.tfAnswered !== null) return;
      const question = currentQuestion(filteredTrueFalse(), state.tfIndex);
      state.tfAnswered = button.dataset.tf === "true";
      const correct = state.tfAnswered === question.answer;
      progress.tfAttempts.push({ id: question.id, correct, at: Date.now() });
      rememberMistake("trueFalse", question.id, correct);
      render();
    });
  });
  elements.nextTf.addEventListener("click", () => {
    const total = filteredTrueFalse().length;
    state.tfIndex = total ? (state.tfIndex + 1) % total : 0;
    state.tfAnswered = null;
    renderTrueFalse();
  });
  elements.restartTf.addEventListener("click", () => {
    state.tfIndex = 0;
    state.tfAnswered = null;
    renderTrueFalse();
  });
}

renderFilters();
bindEvents();
setView(state.view, false);
