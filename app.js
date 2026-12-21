(function (global, doc) {
  "use strict";

  const STORAGE_KEY = "brevet_tryout_pph21_v1";
  const THEME_KEY = "brevet_theme_v1";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const RING_CIRCUMFERENCE = 364.42;

  const memoryStore = Object.create(null);
  const safeStorage = {
    getItem: function (key) {
      try {
        const ls = global.localStorage;
        return ls ? ls.getItem(key) : (Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null);
      } catch (_e) {
        return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
      }
    },
    setItem: function (key, val) {
      const str = String(val);
      memoryStore[key] = str;
      try {
        const ls = global.localStorage;
        if (ls) ls.setItem(key, str);
      } catch (_e) {
        // Fallback in-memory saat iframe memblokir storage
      }
    },
    removeItem: function (key) {
      delete memoryStore[key];
      try {
        const ls = global.localStorage;
        if (ls) ls.removeItem(key);
      } catch (_e) {
        // Fallback in-memory saat iframe memblokir storage
      }
    }
  };
  global.safeStorage = safeStorage;

  const modules = global.BREVET_MODULES || [];
  const activeModule = modules[0] || {
    id: "pph21",
    title: "PPh Pasal 21",
    subtitle: "PMK 168/2023, PP 58/2023 & PMK 66/2023",
    description: "",
    sources: [],
    questions: [],
    reference: null
  };

  const state = {
    activeAppModule: "tryout", // "tryout" | "simulator"
    view: "lobby", // "lobby" | "quiz" | "result"
    theme: "light",
    questionOrder: [],
    currentIndex: 0,
    draftSelections: {},
    submittedAnswers: {}, // { [id]: { selected, isCorrect } }
    flagged: {},
    elapsedSeconds: 0,
    streak: 0,
    categoryFilter: "ALL",
    shuffle: false,
    reviewFilter: "ALL",
    activeRefTab: "ptkp",
    timerId: null,
    justSubmitted: null, // "correct" | "wrong" | null (one-shot trigger per submit)
    lastRenderedQuestionId: null
  };

  const el = {
    topbarSubtitle: doc.getElementById("topbarSubtitle"),
    navTryoutPph21: doc.getElementById("navTryoutPph21"),
    navSimulatorSpt: doc.getElementById("navSimulatorSpt"),
    btnOpenNewTab: doc.getElementById("btnOpenNewTab"),
    viewSimulatorSpt: doc.getElementById("viewSimulatorSpt"),
    btnToggleTheme: doc.getElementById("btnToggleTheme"),
    themeIconWrap: doc.getElementById("themeIconWrap"),
    themeLabelText: doc.getElementById("themeLabelText"),
    btnOpenRef: doc.getElementById("btnOpenRef"),
    btnBackLobby: doc.getElementById("btnBackLobby"),

    viewLobby: doc.getElementById("viewLobby"),
    lobbyTitle: doc.getElementById("lobbyTitle"),
    lobbyDesc: doc.getElementById("lobbyDesc"),
    statTotalQ: doc.getElementById("statTotalQ"),
    sourceList: doc.getElementById("sourceList"),
    selectCategory: doc.getElementById("selectCategory"),
    toggleShuffle: doc.getElementById("toggleShuffle"),
    resumeBanner: doc.getElementById("resumeBanner"),
    resumeText: doc.getElementById("resumeText"),
    btnResumeQuiz: doc.getElementById("btnResumeQuiz"),
    btnRestartFresh: doc.getElementById("btnRestartFresh"),
    startActions: doc.getElementById("startActions"),
    btnStartQuiz: doc.getElementById("btnStartQuiz"),

    viewQuiz: doc.getElementById("viewQuiz"),
    answeredChip: doc.getElementById("answeredChip"),
    correctChip: doc.getElementById("correctChip"),
    wrongChip: doc.getElementById("wrongChip"),
    streakChip: doc.getElementById("streakChip"),
    timerChip: doc.getElementById("timerChip"),
    lblAnsweredCount: doc.getElementById("lblAnsweredCount"),
    lblTotalCount: doc.getElementById("lblTotalCount"),
    lblCorrectCount: doc.getElementById("lblCorrectCount"),
    lblWrongCount: doc.getElementById("lblWrongCount"),
    lblStreakCount: doc.getElementById("lblStreakCount"),
    lblTimer: doc.getElementById("lblTimer"),
    btnToggleNavMobile: doc.getElementById("btnToggleNavMobile"),
    lblMobileNavCounter: doc.getElementById("lblMobileNavCounter"),
    btnFinishQuizTop: doc.getElementById("btnFinishQuizTop"),
    progressBarFill: doc.getElementById("progressBarFill"),

    questionCard: doc.getElementById("questionCard"),
    qNumberBadge: doc.getElementById("qNumberBadge"),
    qCategoryBadge: doc.getElementById("qCategoryBadge"),
    qDifficultyBadge: doc.getElementById("qDifficultyBadge"),
    qText: doc.getElementById("qText"),
    qDataTableWrap: doc.getElementById("qDataTableWrap"),
    qDataTableTitle: doc.getElementById("qDataTableTitle"),
    qDataTable: doc.getElementById("qDataTable"),
    optionsList: doc.getElementById("optionsList"),

    btnPrevQuestion: doc.getElementById("btnPrevQuestion"),
    btnFlagQuestion: doc.getElementById("btnFlagQuestion"),
    flagBtnText: doc.getElementById("flagBtnText"),
    btnSubmitAnswer: doc.getElementById("btnSubmitAnswer"),
    submitBtnText: doc.getElementById("submitBtnText"),
    btnNextQuestion: doc.getElementById("btnNextQuestion"),

    explanationPanel: doc.getElementById("explanationPanel"),
    confettiLayer: doc.getElementById("confettiLayer"),
    explanationVerdictIcon: doc.getElementById("explanationVerdictIcon"),
    explanationVerdictBadge: doc.getElementById("explanationVerdictBadge"),
    explanationKeyText: doc.getElementById("explanationKeyText"),
    explanationText: doc.getElementById("explanationText"),
    explanationSource: doc.getElementById("explanationSource"),

    navSidebar: doc.getElementById("navSidebar"),
    btnCloseNavMobile: doc.getElementById("btnCloseNavMobile"),
    navGrid: doc.getElementById("navGrid"),
    btnFinishQuizSide: doc.getElementById("btnFinishQuizSide"),

    viewResult: doc.getElementById("viewResult"),
    scoreRingProgress: doc.getElementById("scoreRingProgress"),
    resScoreValue: doc.getElementById("resScoreValue"),
    resPredicateIcon: doc.getElementById("resPredicateIcon"),
    resPredicateBadge: doc.getElementById("resPredicateBadge"),
    resSummaryDesc: doc.getElementById("resSummaryDesc"),
    resCorrectCount: doc.getElementById("resCorrectCount"),
    resWrongCount: doc.getElementById("resWrongCount"),
    resUnansweredCount: doc.getElementById("resUnansweredCount"),
    resDuration: doc.getElementById("resDuration"),
    btnRetryWrong: doc.getElementById("btnRetryWrong"),
    btnRetryAll: doc.getElementById("btnRetryAll"),
    btnResultToLobby: doc.getElementById("btnResultToLobby"),
    categoryBreakdownList: doc.getElementById("categoryBreakdownList"),
    reviewList: doc.getElementById("reviewList"),

    refModal: doc.getElementById("refModal"),
    btnCloseRefModal: doc.getElementById("btnCloseRefModal"),
    refModalBody: doc.getElementById("refModalBody")
  };

  function createSvgNode(tag, attrs) {
    const node = doc.createElementNS
      ? doc.createElementNS(SVG_NS, tag)
      : doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      node.setAttribute(k, String(attrs[k]));
    });
    return node;
  }

  function createIcon(kind, className) {
    const svg = createSvgNode("svg", {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    if (className) svg.setAttribute("class", className);

    if (kind === "sun") {
      svg.appendChild(createSvgNode("circle", { cx: 12, cy: 12, r: 4 }));
      svg.appendChild(
        createSvgNode("path", {
          d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        })
      );
    } else if (kind === "moon") {
      svg.appendChild(
        createSvgNode("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" })
      );
    } else if (kind === "check-draw") {
      svg.appendChild(createSvgNode("circle", { cx: 12, cy: 12, r: 9.5 }));
      svg.appendChild(
        createSvgNode("path", { d: "M8.5 12.5l2.5 2.5 4.8-5.2", class: "svg-draw-path" })
      );
    } else if (kind === "cross-draw") {
      svg.appendChild(createSvgNode("circle", { cx: 12, cy: 12, r: 9.5 }));
      svg.appendChild(
        createSvgNode("path", { d: "M15 9l-6 6M9 9l6 6", class: "svg-draw-path" })
      );
    } else if (kind === "trophy") {
      svg.appendChild(
        createSvgNode("path", {
          d: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"
        })
      );
    } else if (kind === "bulb") {
      svg.appendChild(
        createSvgNode("path", {
          d: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.87c.7.53 1.15 1.32 1.25 2.13h4.5c.1-.81.55-1.6 1.25-2.13A6 6 0 0 0 12 3z"
        })
      );
    } else if (kind === "medal") {
      svg.appendChild(createSvgNode("circle", { cx: 12, cy: 14, r: 6 }));
      svg.appendChild(createSvgNode("path", { d: "M9 8.5L7 3h10l-2 5.5" }));
      svg.appendChild(createSvgNode("path", { d: "M10 14l1.5 1.5L14.5 12.5" }));
    }
    return svg;
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    if (doc.documentElement) {
      doc.documentElement.setAttribute("data-theme", state.theme);
    }
    clearChildren(el.themeIconWrap);
    el.themeIconWrap.appendChild(
      createIcon(state.theme === "dark" ? "sun" : "moon", "btn-svg")
    );
    el.themeLabelText.textContent = state.theme === "dark" ? "Mode Terang" : "Mode Gelap";
    safeStorage.setItem(THEME_KEY, state.theme);
  }

  function initTheme() {
    let savedTheme = "light";
    const stored = safeStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") savedTheme = stored;
    applyTheme(savedTheme);
  }

  function toggleTheme() {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  }

  function getQuestionById(id) {
    return activeModule.questions.find(function (q) {
      return q.id === id;
    });
  }

  function formatDuration(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function formatRupiahNumber(num) {
    return "Rp" + String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildTable(headers, rows) {
    const table = doc.createElement("table");
    table.className = "data-table";
    const thead = doc.createElement("thead");
    const headRow = doc.createElement("tr");
    headers.forEach(function (h) {
      const th = doc.createElement("th");
      th.textContent = h;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = doc.createElement("tbody");
    rows.forEach(function (r) {
      const tr = doc.createElement("tr");
      r.forEach(function (cell) {
        const td = doc.createElement("td");
        td.textContent = String(cell);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return table;
  }

  function parseTerRange(rangeStr) {
    const raw = String(rangeStr).trim();
    if (raw.indexOf("s.d.") !== -1) {
      const parts = raw.split("s.d.");
      const leftDigits = parts[0].replace(/[^\d]/g, "");
      const rightDigits = parts[1].replace(/[^\d]/g, "");
      const min = leftDigits ? Number(leftDigits) : 0;
      const max = rightDigits ? Number(rightDigits) : Infinity;
      return { min: min, max: max };
    }
    if (raw.indexOf(">") !== -1) {
      const num = Number(raw.replace(/[^\d]/g, ""));
      return { min: num + 1, max: Infinity };
    }
    return { min: 0, max: Infinity };
  }

  function saveProgress() {
    try {
      const payload = {
        moduleId: activeModule.id,
        questionOrder: state.questionOrder,
        currentIndex: state.currentIndex,
        draftSelections: state.draftSelections,
        submittedAnswers: state.submittedAnswers,
        flagged: state.flagged,
        elapsedSeconds: state.elapsedSeconds,
        streak: state.streak,
        categoryFilter: state.categoryFilter,
        shuffle: state.shuffle
      };
      safeStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_err) {
      // Abaikan
    }
  }

  function loadProgress() {
    try {
      const raw = safeStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.questionOrder) || parsed.questionOrder.length === 0) {
        return null;
      }
      const validIds = parsed.questionOrder.filter(function (id) {
        return Boolean(getQuestionById(id));
      });
      if (validIds.length === 0) return null;
      parsed.questionOrder = validIds;
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function clearProgress() {
    safeStorage.removeItem(STORAGE_KEY);
  }

  function stopTimer() {
    if (state.timerId !== null) {
      global.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    el.lblTimer.textContent = formatDuration(state.elapsedSeconds);
    state.timerId = global.setInterval(function () {
      if (state.view === "quiz") {
        state.elapsedSeconds += 1;
        el.lblTimer.textContent = formatDuration(state.elapsedSeconds);
        if (state.elapsedSeconds % 5 === 0) {
          saveProgress();
        }
      }
    }, 1000);
  }

  function switchView(nextView) {
    state.view = nextView;
    el.viewLobby.classList.toggle("hidden", nextView !== "lobby");
    el.viewQuiz.classList.toggle("hidden", nextView !== "quiz");
    el.viewResult.classList.toggle("hidden", nextView !== "result");
    el.btnBackLobby.classList.toggle("hidden", nextView === "lobby");

    if (nextView === "quiz") {
      startTimer();
    } else {
      stopTimer();
    }

    if (nextView === "lobby") {
      renderLobbyState();
    }
  }

  function switchAppModule(mod) {
    const target = mod === "simulator" ? "simulator" : "tryout";
    state.activeAppModule = target;

    const isSim = target === "simulator";
    if (el.navTryoutPph21) {
      el.navTryoutPph21.classList.toggle("active", !isSim);
      if (!isSim) el.navTryoutPph21.setAttribute("aria-current", "page");
      else el.navTryoutPph21.removeAttribute("aria-current");
    }
    if (el.navSimulatorSpt) {
      el.navSimulatorSpt.classList.toggle("active", isSim);
      if (isSim) el.navSimulatorSpt.setAttribute("aria-current", "page");
      else el.navSimulatorSpt.removeAttribute("aria-current");
    }

    if (isSim) {
      stopTimer();
      el.viewLobby.classList.add("hidden");
      el.viewQuiz.classList.add("hidden");
      el.viewResult.classList.add("hidden");
      el.btnBackLobby.classList.add("hidden");
      if (el.viewSimulatorSpt) el.viewSimulatorSpt.classList.remove("hidden");
      el.topbarSubtitle.textContent = "Simulator SPT Tahunan PPh OP - Coretax DJP";
      if (global.SimulatorSpt && typeof global.SimulatorSpt.onShow === "function") {
        global.SimulatorSpt.onShow();
      }
    } else {
      if (el.viewSimulatorSpt) el.viewSimulatorSpt.classList.add("hidden");
      el.topbarSubtitle.textContent = activeModule.title + " • " + activeModule.subtitle;
      switchView(state.view);
    }
  }

  function initLobby() {
    el.topbarSubtitle.textContent = activeModule.title + " • " + activeModule.subtitle;
    el.lobbyTitle.textContent = "Mini Quiz Tryout Brevet Pajak: " + activeModule.title;
    el.lobbyDesc.textContent = activeModule.description;
    el.statTotalQ.textContent = String(activeModule.questions.length);

    clearChildren(el.sourceList);
    activeModule.sources.forEach(function (src) {
      const li = doc.createElement("li");
      li.className = "source-item";

      const badge = doc.createElement("span");
      const isPptx = src.toLowerCase().indexOf(".pptx") !== -1;
      badge.className = "file-badge " + (isPptx ? "file-badge-pptx" : "file-badge-pdf");
      badge.textContent = isPptx ? "PPTX" : "PDF";

      const label = doc.createElement("span");
      label.textContent = src;

      li.appendChild(badge);
      li.appendChild(label);
      el.sourceList.appendChild(li);
    });

    const counts = {};
    const orderedCats = [];
    activeModule.questions.forEach(function (q) {
      if (!counts[q.category]) {
        counts[q.category] = 0;
        orderedCats.push(q.category);
      }
      counts[q.category] += 1;
    });

    clearChildren(el.selectCategory);
    const optAll = doc.createElement("option");
    optAll.value = "ALL";
    optAll.textContent = "Semua Sub-Materi (" + activeModule.questions.length + " Soal Lengkap)";
    el.selectCategory.appendChild(optAll);

    orderedCats.forEach(function (cat) {
      const opt = doc.createElement("option");
      opt.value = cat;
      opt.textContent = cat + " (" + counts[cat] + " Soal)";
      el.selectCategory.appendChild(opt);
    });

    renderLobbyState();
  }

  function renderLobbyState() {
    const saved = loadProgress();
    if (saved) {
      const total = saved.questionOrder.length;
      const answered = Object.keys(saved.submittedAnswers || {}).filter(function (id) {
        return saved.questionOrder.indexOf(Number(id)) !== -1;
      }).length;
      el.resumeText.textContent =
        "Terjawab " + answered + " dari " + total + " soal • Durasi " + formatDuration(saved.elapsedSeconds || 0) + ".";
      el.resumeBanner.classList.remove("hidden");
      el.startActions.classList.add("hidden");
    } else {
      el.resumeBanner.classList.add("hidden");
      el.startActions.classList.remove("hidden");
    }
  }

  function startSession(customIds, categoryFilter, shuffle) {
    let ids = customIds;
    if (!ids) {
      ids = activeModule.questions
        .filter(function (q) {
          return categoryFilter === "ALL" || q.category === categoryFilter;
        })
        .map(function (q) {
          return q.id;
        });
      if (shuffle) {
        ids = shuffleArray(ids);
      }
    }

    state.questionOrder = ids;
    state.currentIndex = 0;
    state.draftSelections = {};
    state.submittedAnswers = {};
    state.flagged = {};
    state.elapsedSeconds = 0;
    state.streak = 0;
    state.categoryFilter = categoryFilter;
    state.shuffle = shuffle;
    state.justSubmitted = null;
    state.lastRenderedQuestionId = null;

    saveProgress();
    switchView("quiz");
    renderQuiz();
  }

  function resumeSavedSession() {
    const saved = loadProgress();
    if (!saved) {
      startSession(null, el.selectCategory.value, el.toggleShuffle.checked);
      return;
    }
    state.questionOrder = saved.questionOrder;
    state.currentIndex = Math.min(saved.currentIndex || 0, saved.questionOrder.length - 1);
    state.draftSelections = saved.draftSelections || {};
    state.submittedAnswers = saved.submittedAnswers || {};
    state.flagged = saved.flagged || {};
    state.elapsedSeconds = saved.elapsedSeconds || 0;
    state.streak = saved.streak || 0;
    state.categoryFilter = saved.categoryFilter || "ALL";
    state.shuffle = Boolean(saved.shuffle);
    state.justSubmitted = null;
    state.lastRenderedQuestionId = null;

    switchView("quiz");
    renderQuiz();
  }

  function getSessionStats() {
    let correct = 0;
    let wrong = 0;
    state.questionOrder.forEach(function (id) {
      const sub = state.submittedAnswers[id];
      if (sub) {
        if (sub.isCorrect) correct += 1;
        else wrong += 1;
      }
    });
    const total = state.questionOrder.length;
    const answered = correct + wrong;
    return {
      total: total,
      answered: answered,
      correct: correct,
      wrong: wrong,
      unanswered: total - answered
    };
  }

  function triggerPulseClass(node, clsName) {
    if (!node) return;
    node.classList.remove(clsName);
    if (typeof node.offsetWidth === "number") {
      void node.offsetWidth;
    }
    node.classList.add(clsName);
  }

  function spawnConfettiBurst() {
    clearChildren(el.confettiLayer);
    const colors = ["#10b981", "#3b82f6", "#f59e0b", "#6366f1", "#ec4899"];
    for (let i = 0; i < 16; i++) {
      const piece = doc.createElement("span");
      piece.className = "confetti-piece";
      const leftPct = 8 + Math.round((i / 15) * 84);
      const tx = ((i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 9)) + "px";
      const ty = (42 + (i % 4) * 18) + "px";
      piece.style.left = leftPct + "%";
      piece.style.backgroundColor = colors[i % colors.length];
      if (piece.style.setProperty) {
        piece.style.setProperty("--tx", tx);
        piece.style.setProperty("--ty", ty);
      }
      piece.style.animationDelay = ((i % 4) * 0.04) + "s";
      el.confettiLayer.appendChild(piece);
    }
  }

  function renderQuiz() {
    const total = state.questionOrder.length;
    const currentId = state.questionOrder[state.currentIndex];
    const q = getQuestionById(currentId);
    if (!q) return;

    if (state.lastRenderedQuestionId !== q.id) {
      triggerPulseClass(el.questionCard, "card-enter");
      state.lastRenderedQuestionId = q.id;
    }

    const stats = getSessionStats();
    el.lblAnsweredCount.textContent = String(stats.answered);
    el.lblTotalCount.textContent = String(stats.total);
    el.lblCorrectCount.textContent = String(stats.correct);
    el.lblWrongCount.textContent = String(stats.wrong);
    el.lblTimer.textContent = formatDuration(state.elapsedSeconds);
    el.lblMobileNavCounter.textContent = (state.currentIndex + 1) + "/" + total;
    el.progressBarFill.style.width = (total > 0 ? Math.round((stats.answered / total) * 100) : 0) + "%";

    if (state.streak >= 2) {
      el.lblStreakCount.textContent = String(state.streak);
      el.streakChip.classList.remove("hidden");
    } else {
      el.streakChip.classList.add("hidden");
    }

    if (state.justSubmitted === "correct") {
      triggerPulseClass(el.correctChip, "chip-pop");
    } else if (state.justSubmitted === "wrong") {
      triggerPulseClass(el.wrongChip, "chip-shake");
    }

    el.qNumberBadge.textContent = "Soal " + (state.currentIndex + 1) + " dari " + total;
    el.qCategoryBadge.textContent = q.category;
    el.qDifficultyBadge.textContent = "Tingkat: " + q.difficulty;
    el.qText.textContent = q.question;

    if (q.dataTable && q.dataTable.headers && q.dataTable.rows) {
      el.qDataTableTitle.textContent = q.dataTable.title || "Data Pendukung";
      const tableNode = buildTable(q.dataTable.headers, q.dataTable.rows);
      el.qDataTable.replaceWith(tableNode);
      tableNode.id = "qDataTable";
      el.qDataTable = tableNode;
      el.qDataTableWrap.classList.remove("hidden");
    } else {
      el.qDataTableWrap.classList.add("hidden");
    }

    const submitted = state.submittedAnswers[q.id];
    const draft = state.draftSelections[q.id];

    clearChildren(el.optionsList);
    q.options.forEach(function (opt) {
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.setAttribute("role", "radio");

      const isSelected = submitted ? submitted.selected === opt.key : draft === opt.key;
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");

      if (submitted) {
        btn.disabled = true;
        if (opt.key === q.answer) {
          btn.classList.add("is-correct");
        } else if (opt.key === submitted.selected) {
          btn.classList.add("is-wrong");
        }
      } else if (isSelected) {
        btn.classList.add("selected");
      }

      const keySpan = doc.createElement("span");
      keySpan.className = "option-key";
      keySpan.textContent = opt.key;

      const textSpan = doc.createElement("span");
      textSpan.className = "option-content";
      textSpan.textContent = opt.text;

      btn.appendChild(keySpan);
      btn.appendChild(textSpan);

      if (submitted && (opt.key === q.answer || opt.key === submitted.selected)) {
        const statusWrap = doc.createElement("span");
        statusWrap.className = "option-status-wrap";

        const tag = doc.createElement("span");
        tag.className = "option-tag";
        if (opt.key === q.answer) {
          tag.textContent = opt.key === submitted.selected ? "Benar" : "Jawaban Benar";
          statusWrap.appendChild(tag);
          statusWrap.appendChild(createIcon("check-draw", "option-status-icon"));
        } else {
          tag.textContent = "Pilihan Anda";
          statusWrap.appendChild(tag);
          statusWrap.appendChild(createIcon("cross-draw", "option-status-icon"));
        }
        btn.appendChild(statusWrap);
      }

      btn.addEventListener("click", function () {
        selectOption(opt.key);
      });

      el.optionsList.appendChild(btn);
    });

    el.btnPrevQuestion.disabled = state.currentIndex === 0;
    const isFlagged = Boolean(state.flagged[q.id]);
    el.btnFlagQuestion.classList.toggle("active", isFlagged);
    el.flagBtnText.textContent = isFlagged ? "Hapus Tanda Ragu" : "Tandai Ragu-Ragu";

    if (submitted) {
      el.btnSubmitAnswer.disabled = true;
      el.submitBtnText.textContent = "Jawaban Terkirim";
    } else {
      el.btnSubmitAnswer.disabled = !draft;
      el.submitBtnText.textContent = "Kirim Jawaban";
    }

    if (state.currentIndex === total - 1) {
      el.btnNextQuestion.textContent = "Lihat Hasil Akhir →";
    } else {
      el.btnNextQuestion.textContent = "Berikutnya →";
    }

    // Explanation panel appears ONLY after clicking Kirim Jawaban
    if (submitted) {
      el.explanationPanel.classList.remove("hidden", "verdict-correct", "verdict-wrong");
      el.explanationPanel.classList.add(submitted.isCorrect ? "verdict-correct" : "verdict-wrong");
      clearChildren(el.explanationVerdictIcon);
      el.explanationVerdictIcon.appendChild(
        createIcon(submitted.isCorrect ? "trophy" : "bulb")
      );
      el.explanationVerdictBadge.textContent = submitted.isCorrect
        ? "Jawaban Anda Benar!"
        : "Kurang Tepat";
      el.explanationKeyText.textContent =
        "Kunci Jawaban: " + q.answer + (submitted.isCorrect ? "" : " (Pilihan Anda: " + submitted.selected + ")");
      el.explanationText.textContent = q.explanation;
      el.explanationSource.textContent = q.source;

      if (state.justSubmitted === "correct") {
        spawnConfettiBurst();
      } else {
        clearChildren(el.confettiLayer);
      }
    } else {
      el.explanationPanel.classList.add("hidden");
      clearChildren(el.confettiLayer);
    }

    state.justSubmitted = null;
    renderNavigatorGrid();
  }

  function renderNavigatorGrid() {
    clearChildren(el.navGrid);
    state.questionOrder.forEach(function (id, idx) {
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "nav-num";
      btn.textContent = String(idx + 1);
      btn.setAttribute("aria-label", "Ke soal nomor " + (idx + 1));

      const sub = state.submittedAnswers[id];
      const isFlagged = Boolean(state.flagged[id]);
      if (sub) {
        btn.classList.add(sub.isCorrect ? "is-correct" : "is-wrong");
        if (isFlagged) btn.classList.add("has-flag-dot");
      } else if (isFlagged) {
        btn.classList.add("is-flagged");
      }

      if (idx === state.currentIndex) {
        btn.classList.add("is-current");
      }

      btn.addEventListener("click", function () {
        state.currentIndex = idx;
        closeMobileNav();
        saveProgress();
        renderQuiz();
      });

      el.navGrid.appendChild(btn);
    });
  }

  function selectOption(optionKey) {
    const currentId = state.questionOrder[state.currentIndex];
    if (state.submittedAnswers[currentId]) return;
    state.draftSelections[currentId] = optionKey;
    saveProgress();
    renderQuiz();
  }

  function submitAnswer() {
    const currentId = state.questionOrder[state.currentIndex];
    if (state.submittedAnswers[currentId]) return;
    const selected = state.draftSelections[currentId];
    if (!selected) return;
    const q = getQuestionById(currentId);
    if (!q) return;

    const isCorrect = selected === q.answer;
    state.submittedAnswers[currentId] = {
      selected: selected,
      isCorrect: isCorrect
    };
    state.streak = isCorrect ? state.streak + 1 : 0;
    state.justSubmitted = isCorrect ? "correct" : "wrong";

    saveProgress();
    renderQuiz();
  }

  function toggleFlag() {
    const currentId = state.questionOrder[state.currentIndex];
    if (state.flagged[currentId]) {
      delete state.flagged[currentId];
    } else {
      state.flagged[currentId] = true;
    }
    saveProgress();
    renderQuiz();
  }

  function goPrev() {
    if (state.currentIndex > 0) {
      state.currentIndex -= 1;
      saveProgress();
      renderQuiz();
    }
  }

  function goNext() {
    if (state.currentIndex < state.questionOrder.length - 1) {
      state.currentIndex += 1;
      saveProgress();
      renderQuiz();
    } else {
      showResultView();
    }
  }

  function showResultView() {
    saveProgress();
    switchView("result");
    renderResult();
  }

  function animateScoreDisplay(targetScore) {
    const offset = RING_CIRCUMFERENCE - (targetScore / 100) * RING_CIRCUMFERENCE;
    const ringColor =
      targetScore >= 85 ? "#10b981" : targetScore >= 70 ? "#2563eb" : "#f59e0b";

    el.scoreRingProgress.style.stroke = ringColor;
    el.scoreRingProgress.style.strokeDashoffset = String(offset.toFixed(2));

    if (typeof global.requestAnimationFrame !== "function" || targetScore === 0) {
      el.resScoreValue.textContent = String(targetScore);
      return;
    }

    const durationMs = 650;
    const startTs = Date.now();
    function step() {
      const elapsed = Date.now() - startTs;
      const progress = Math.min(elapsed / durationMs, 1);
      const currentVal = Math.round(progress * targetScore);
      el.resScoreValue.textContent = String(currentVal);
      if (progress < 1 && state.view === "result") {
        global.requestAnimationFrame(step);
      } else {
        el.resScoreValue.textContent = String(targetScore);
      }
    }
    global.requestAnimationFrame(step);
  }

  function renderResult() {
    const stats = getSessionStats();
    const score = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

    animateScoreDisplay(score);
    el.resCorrectCount.textContent = String(stats.correct);
    el.resWrongCount.textContent = String(stats.wrong);
    el.resUnansweredCount.textContent = String(stats.unanswered);
    el.resDuration.textContent = formatDuration(state.elapsedSeconds);

    el.resPredicateBadge.classList.remove("predicate-pass", "predicate-warn");
    clearChildren(el.resPredicateIcon);

    if (score >= 85) {
      el.resPredicateIcon.appendChild(createIcon("trophy"));
      el.resPredicateIcon.style.color = "var(--correct)";
      el.resPredicateBadge.textContent = "Sangat Memuaskan (Lulus Brevet)";
      el.resPredicateBadge.classList.add("predicate-pass");
      el.resSummaryDesc.textContent =
        "Penguasaan materi PPh Pasal 21 Anda sangat kuat. Pertahankan ketelitian pada penghitungan Masa Pajak Terakhir dan Natura.";
    } else if (score >= 70) {
      el.resPredicateIcon.appendChild(createIcon("medal"));
      el.resPredicateIcon.style.color = "var(--primary)";
      el.resPredicateBadge.textContent = "Lulus Standar Tryout";
      el.resPredicateBadge.classList.add("predicate-pass");
      el.resSummaryDesc.textContent =
        "Anda sudah melampaui batas kelulusan tryout (70). Tinjau kembali soal yang masih keliru untuk menyempurnakan pemahaman.";
    } else {
      el.resPredicateIcon.appendChild(createIcon("bulb"));
      el.resPredicateIcon.style.color = "var(--flag)";
      el.resPredicateBadge.textContent = "Perlu Pendalaman Materi";
      el.resPredicateBadge.classList.add("predicate-warn");
      el.resSummaryDesc.textContent =
        "Gunakan review pembahasan di bawah dan fitur 'Latih Ulang Soal yang Salah' untuk memperkuat konsep PMK 168/2023 dan PMK 66/2023.";
    }

    el.btnRetryWrong.classList.toggle("hidden", stats.wrong === 0);

    const catStats = {};
    const catOrder = [];
    state.questionOrder.forEach(function (id) {
      const q = getQuestionById(id);
      if (!q) return;
      if (!catStats[q.category]) {
        catStats[q.category] = { total: 0, correct: 0 };
        catOrder.push(q.category);
      }
      catStats[q.category].total += 1;
      const sub = state.submittedAnswers[id];
      if (sub && sub.isCorrect) {
        catStats[q.category].correct += 1;
      }
    });

    clearChildren(el.categoryBreakdownList);
    catOrder.forEach(function (cat) {
      const s = catStats[cat];
      const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;

      const item = doc.createElement("div");
      item.className = "breakdown-item";

      const top = doc.createElement("div");
      top.className = "breakdown-top";
      const nameSpan = doc.createElement("span");
      nameSpan.textContent = cat;
      const valSpan = doc.createElement("span");
      valSpan.textContent = s.correct + "/" + s.total + " (" + pct + "%)";
      top.appendChild(nameSpan);
      top.appendChild(valSpan);

      const bar = doc.createElement("div");
      bar.className = "breakdown-bar";
      const fill = doc.createElement("div");
      const barTone = pct >= 80 ? "bar-high" : pct >= 60 ? "bar-mid" : "bar-low";
      fill.className = "breakdown-bar-fill " + barTone;
      fill.style.width = pct + "%";
      bar.appendChild(fill);

      item.appendChild(top);
      item.appendChild(bar);
      el.categoryBreakdownList.appendChild(item);
    });

    renderReviewList();
  }

  function renderReviewList() {
    clearChildren(el.reviewList);
    const filter = state.reviewFilter;

    const items = [];
    state.questionOrder.forEach(function (id, idx) {
      const q = getQuestionById(id);
      if (!q) return;
      const sub = state.submittedAnswers[id];
      const status = !sub ? "UNANSWERED" : sub.isCorrect ? "CORRECT" : "WRONG";
      if (filter === "ALL" || filter === status) {
        items.push({ q: q, idx: idx, sub: sub, status: status });
      }
    });

    if (items.length === 0) {
      const empty = doc.createElement("p");
      empty.textContent = "Tidak ada soal pada kategori filter ini.";
      el.reviewList.appendChild(empty);
      return;
    }

    items.forEach(function (entry) {
      const q = entry.q;
      const sub = entry.sub;
      const card = doc.createElement("article");
      card.className = "review-item status-" + entry.status.toLowerCase();

      const head = doc.createElement("div");
      head.className = "review-item-head";
      const left = doc.createElement("span");
      left.textContent = "Soal #" + (entry.idx + 1) + " • " + q.category;
      const right = doc.createElement("span");
      right.textContent =
        entry.status === "CORRECT"
          ? "✓ Benar"
          : entry.status === "WRONG"
          ? "✕ Salah"
          : "• Belum Dijawab";
      head.appendChild(left);
      head.appendChild(right);

      const qPara = doc.createElement("p");
      qPara.className = "review-q";
      qPara.textContent = q.question;

      const ansBox = doc.createElement("div");
      ansBox.className = "review-answers";

      const pUser = doc.createElement("p");
      if (sub) {
        const userOpt = q.options.find(function (o) {
          return o.key === sub.selected;
        });
        pUser.textContent = "Jawaban Anda: " + sub.selected + " — " + (userOpt ? userOpt.text : "");
      } else {
        pUser.textContent = "Jawaban Anda: Belum dijawab";
      }

      const pKey = doc.createElement("p");
      const keyOpt = q.options.find(function (o) {
        return o.key === q.answer;
      });
      pKey.textContent = "Jawaban Benar: " + q.answer + " — " + (keyOpt ? keyOpt.text : "");
      pKey.style.fontWeight = "700";

      ansBox.appendChild(pUser);
      ansBox.appendChild(pKey);

      const expl = doc.createElement("div");
      expl.className = "review-expl";
      expl.textContent = "Pembahasan: " + q.explanation + "\nSumber: " + q.source;

      card.appendChild(head);
      card.appendChild(qPara);
      card.appendChild(ansBox);
      card.appendChild(expl);
      el.reviewList.appendChild(card);
    });
  }

  // Reference Modal Rendering + Quick TER Lookup
  function openRefModal() {
    el.refModal.classList.remove("hidden");
    renderRefTab(state.activeRefTab);
  }

  function closeRefModal() {
    el.refModal.classList.add("hidden");
  }

  function applyTerLookup(rows, tableNode, rawInput, resultEl) {
    const digits = String(rawInput || "").replace(/[^\d]/g, "");
    const tbody = tableNode.children[1];
    const rowNodes = tbody ? tbody.children : [];

    for (let i = 0; i < rowNodes.length; i++) {
      rowNodes[i].classList.remove("ter-row-match");
    }

    if (!digits) {
      resultEl.textContent = "Ketik nominal penghasilan bruto sebulan untuk mencari tarif secara otomatis.";
      return;
    }

    const amount = Number(digits);
    let matchedIndex = -1;
    for (let i = 0; i < rows.length; i++) {
      const range = parseTerRange(rows[i][1]);
      if (amount >= range.min && amount <= range.max) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex !== -1) {
      if (rowNodes[matchedIndex]) {
        rowNodes[matchedIndex].classList.add("ter-row-match");
      }
      const matched = rows[matchedIndex];
      resultEl.textContent =
        "Penghasilan Bruto " +
        formatRupiahNumber(amount) +
        " → Lapisan #" +
        matched[0] +
        " (" +
        matched[1] +
        ") • Tarif Efektif: " +
        matched[2];
    } else {
      resultEl.textContent = "Tidak ditemukan lapisan yang cocok.";
    }
  }

  function renderRefTab(tabName) {
    state.activeRefTab = tabName;
    const tabs = doc.querySelectorAll(".ref-tab");
    tabs.forEach(function (t) {
      t.classList.toggle("active", t.getAttribute("data-tab") === tabName);
    });

    const ref = activeModule.reference;
    clearChildren(el.refModalBody);
    if (!ref) return;

    if (tabName === "ptkp") {
      const h4 = doc.createElement("h4");
      h4.className = "ref-section-title";
      h4.textContent = "Penghasilan Tidak Kena Pajak (PTKP) & Kategori TER (PP 58/2023)";
      el.refModalBody.appendChild(h4);

      const rows = ref.ptkp.map(function (item) {
        return [item.status, item.ket, item.setahun, item.sebulan, item.ter];
      });
      el.refModalBody.appendChild(
        buildTable(["Status", "Keterangan", "Setahun", "Sebulan", "Kategori TER"], rows)
      );

      const ul = doc.createElement("ul");
      ul.className = "ref-notes";
      ref.ptkpNotes.forEach(function (n) {
        const li = doc.createElement("li");
        li.textContent = n;
        ul.appendChild(li);
      });
      el.refModalBody.appendChild(ul);
    } else if (tabName === "tarif") {
      const h1 = doc.createElement("h4");
      h1.className = "ref-section-title";
      h1.textContent = "Tarif Progresif Pasal 17 ayat (1) huruf a UU PPh (UU HPP)";
      el.refModalBody.appendChild(h1);
      el.refModalBody.appendChild(
        buildTable(
          ["Lapisan", "Lapisan Penghasilan Kena Pajak (PKP)", "Tarif"],
          ref.pasal17.map(function (x) {
            return [x.layer, x.pkp, x.rate];
          })
        )
      );

      const h2 = doc.createElement("h4");
      h2.className = "ref-section-title";
      h2.style.marginTop = "20px";
      h2.textContent = "Tarif Efektif Harian Pegawai Tidak Tetap (PP 58/2023 & PMK 168/2023)";
      el.refModalBody.appendChild(h2);
      el.refModalBody.appendChild(
        buildTable(
          ["Penghasilan Bruto Sehari / Rata-Rata Sehari", "Ketentuan Pemotongan"],
          ref.terHarian.map(function (x) {
            return [x.bruto, x.rate];
          })
        )
      );

      const h3 = doc.createElement("h4");
      h3.className = "ref-section-title";
      h3.style.marginTop = "20px";
      h3.textContent = "Tarif Final Pesangon, Manfaat Pensiun, THT & JHT (PP 68/2009)";
      el.refModalBody.appendChild(h3);
      el.refModalBody.appendChild(
        buildTable(
          ["Jenis Pembayaran", "Lapisan Penghasilan Bruto", "Tarif"],
          ref.pesangonFinal.map(function (x) {
            return [x.jenis, x.lapisan, x.tarif];
          })
        )
      );
    } else if (tabName === "terA" || tabName === "terB" || tabName === "terC") {
      const titles = {
        terA: "Tabel TER Bulanan Kategori A — TK/0, TK/1, K/0 (44 Lapisan)",
        terB: "Tabel TER Bulanan Kategori B — TK/2, TK/3, K/1, K/2 (40 Lapisan)",
        terC: "Tabel TER Bulanan Kategori C — K/3 (41 Lapisan)"
      };
      const h = doc.createElement("h4");
      h.className = "ref-section-title";
      h.textContent = titles[tabName];
      el.refModalBody.appendChild(h);

      const lookupBox = doc.createElement("div");
      lookupBox.className = "ter-lookup-box";

      const lookupLabel = doc.createElement("label");
      lookupLabel.setAttribute("for", "terLookupInput");
      lookupLabel.textContent = "Cek Cepat Lapisan TER (Masukkan Penghasilan Bruto Sebulan)";

      const lookupInput = doc.createElement("input");
      lookupInput.type = "text";
      lookupInput.id = "terLookupInput";
      lookupInput.className = "form-control";
      lookupInput.placeholder = "Contoh: 35080000 atau 35.080.000";

      const lookupResult = doc.createElement("div");
      lookupResult.id = "terLookupResult";
      lookupResult.className = "ter-lookup-result";
      lookupResult.textContent =
        "Ketik nominal penghasilan bruto sebulan untuk mencari tarif secara otomatis.";

      lookupBox.appendChild(lookupLabel);
      lookupBox.appendChild(lookupInput);
      lookupBox.appendChild(lookupResult);
      el.refModalBody.appendChild(lookupBox);

      const rows = ref[tabName];
      const tableNode = buildTable(
        ["No", "Lapisan Penghasilan Bruto Sebulan (Rp)", "Tarif Efektif"],
        rows
      );
      el.refModalBody.appendChild(tableNode);

      lookupInput.addEventListener("input", function () {
        applyTerLookup(rows, tableNode, lookupInput.value, lookupResult);
      });
    }
  }

  function openMobileNav() {
    el.navSidebar.classList.add("open");
  }

  function closeMobileNav() {
    el.navSidebar.classList.remove("open");
  }

  function bindEvents() {
    el.btnToggleTheme.addEventListener("click", toggleTheme);

    if (el.navTryoutPph21) {
      el.navTryoutPph21.addEventListener("click", function () {
        switchAppModule("tryout");
      });
    }
    if (el.navSimulatorSpt) {
      el.navSimulatorSpt.addEventListener("click", function () {
        switchAppModule("simulator");
      });
    }

    el.btnStartQuiz.addEventListener("click", function () {
      startSession(null, el.selectCategory.value, el.toggleShuffle.checked);
    });

    el.btnResumeQuiz.addEventListener("click", resumeSavedSession);

    el.btnRestartFresh.addEventListener("click", function () {
      clearProgress();
      startSession(null, el.selectCategory.value, el.toggleShuffle.checked);
    });

    el.btnBackLobby.addEventListener("click", function () {
      saveProgress();
      switchView("lobby");
    });

    el.btnSubmitAnswer.addEventListener("click", submitAnswer);
    el.btnFlagQuestion.addEventListener("click", toggleFlag);
    el.btnPrevQuestion.addEventListener("click", goPrev);
    el.btnNextQuestion.addEventListener("click", goNext);

    el.btnFinishQuizTop.addEventListener("click", showResultView);
    el.btnFinishQuizSide.addEventListener("click", function () {
      closeMobileNav();
      showResultView();
    });

    el.btnToggleNavMobile.addEventListener("click", openMobileNav);
    el.btnCloseNavMobile.addEventListener("click", closeMobileNav);
    el.navSidebar.addEventListener("click", function (e) {
      if (e.target === el.navSidebar) {
        closeMobileNav();
      }
    });

    el.btnRetryWrong.addEventListener("click", function () {
      const wrongIds = state.questionOrder.filter(function (id) {
        const sub = state.submittedAnswers[id];
        return sub && !sub.isCorrect;
      });
      if (wrongIds.length > 0) {
        startSession(wrongIds, "ALL", false);
      }
    });

    el.btnRetryAll.addEventListener("click", function () {
      clearProgress();
      startSession(null, "ALL", state.shuffle);
    });

    el.btnResultToLobby.addEventListener("click", function () {
      switchView("lobby");
    });

    doc.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        doc.querySelectorAll(".filter-btn").forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
        state.reviewFilter = btn.getAttribute("data-filter") || "ALL";
        renderReviewList();
      });
    });

    el.btnOpenRef.addEventListener("click", openRefModal);
    el.btnCloseRefModal.addEventListener("click", closeRefModal);
    el.refModal.addEventListener("click", function (e) {
      if (e.target === el.refModal) {
        closeRefModal();
      }
    });
    doc.querySelectorAll(".ref-tab").forEach(function (tabBtn) {
      tabBtn.addEventListener("click", function () {
        renderRefTab(tabBtn.getAttribute("data-tab") || "ptkp");
      });
    });

    doc.addEventListener("keydown", function (e) {
      if (!el.refModal.classList.contains("hidden")) {
        if (e.key === "Escape") closeRefModal();
        return;
      }
      if (state.activeAppModule !== "tryout") return;
      if (state.view !== "quiz") return;

      const upper = e.key.toUpperCase();
      const mapNum = { "1": "A", "2": "B", "3": "C", "4": "D", "5": "E" };
      if (["A", "B", "C", "D", "E"].indexOf(upper) !== -1) {
        selectOption(upper);
      } else if (mapNum[e.key]) {
        selectOption(mapNum[e.key]);
      } else if (e.key === "Enter") {
        const currentId = state.questionOrder[state.currentIndex];
        if (!state.submittedAnswers[currentId] && state.draftSelections[currentId]) {
          e.preventDefault();
          submitAnswer();
        } else if (state.submittedAnswers[currentId]) {
          e.preventDefault();
          goNext();
        }
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    });
  }

  function bootstrap() {
    initTheme();
    initLobby();
    bindEvents();
    let inIframe = false;
    try {
      inIframe = global.self !== global.top;
    } catch (_e) {
      inIframe = true;
    }
    if (inIframe && el.btnOpenNewTab) {
      el.btnOpenNewTab.href = global.location.href;
      el.btnOpenNewTab.classList.remove("hidden");
    }
    switchView("lobby");
  }

  bootstrap();
})(window, document);
