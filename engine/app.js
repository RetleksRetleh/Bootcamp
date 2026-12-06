// DevOps Bootcamp Main Application Controller
(() => {
  const MODULES = [
    ...(window.BOOTCAMP_M01_M03 || []),
    ...(window.BOOTCAMP_M04_M06 || []),
    ...(window.BOOTCAMP_M07_M09 || []),
    ...(window.BOOTCAMP_M10_M12 || []),
    ...(window.BOOTCAMP_M13_M14 || []),
    ...(window.BOOTCAMP_M15_M17 || [])
  ];
  const POLIGON = window.BOOTCAMP_POLIGON || [];
  const INTERVIEWS = window.BOOTCAMP_INTERVIEWS || [];
  const FLASHCARDS = window.BOOTCAMP_FLASHCARDS || [];
  const CHEATSHEETS = window.BOOTCAMP_CHEATSHEETS || [];

  const ALL_LESSONS = [];
  for (const mod of MODULES) {
    for (const l of mod.lessons) {
      ALL_LESSONS.push({ ...l, moduleId: mod.id, moduleNum: mod.num, moduleTitle: mod.title });
    }
  }

  let state = window.BootcampStorage.load();
  let expandedModules = new Set(["m01", "m02", "m10"]);
  let poligonFilter = "all";
  let activeIncidentId = null;
  let interviewTopic = "Все";
  let interviewLevel = "all";
  let interviewQuery = "";
  let glossaryQuery = "";
  let cardTopic = "Все";
  let cardStatusFilter = "all";
  let cardOrder = FLASHCARDS.map((c) => c.id);
  let cardIndex = 0;
  let cardFlipped = false;
  let cheatsheetTopic = "Все";
  let cheatsheetQuery = "";
  let searchOpen = false;
  let searchTypeFilter = "all";
  let searchSelectedIdx = 0;
  let lastSearchResults = [];
  let theoryWideMode = false;
  let theoryTermOpen = false;
  let theoryTermEngine = "sim"; // "sim" | "real"
  let theorySim = null;
  let theoryTermRunFn = null;

  // Helpers
  function save() {
    window.BootcampStorage.save(state);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inlineMd(text) {
    return esc(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function getLesson(id) {
    return ALL_LESSONS.find((l) => l.id === id) || ALL_LESSONS[0];
  }

  function isLessonDone(lesson) {
    if (state.completedLessons[lesson.id]) return true;
    if (lesson.kind === "practice") return Boolean(state.labChecksPassed[lesson.id]);
    if (lesson.kind === "exam") return Boolean(state.examScores[lesson.id]?.passed);
    if (lesson.kind === "theory") {
      const s = state.completedSteps[lesson.id] || [];
      return lesson.steps && s.length >= lesson.steps.length;
    }
    return false;
  }

  function markStepDone(lessonId, idx) {
    const arr = new Set(state.completedSteps[lessonId] || []);
    arr.add(idx);
    state.completedSteps[lessonId] = Array.from(arr);
    const l = getLesson(lessonId);
    if (l?.steps && arr.size >= l.steps.length) state.completedLessons[lessonId] = true;
    save();
  }

  // DOM Cache
  const views = {
    roadmap: document.getElementById("viewRoadmap"),
    lesson: document.getElementById("viewLesson"),
    poligon: document.getElementById("viewPoligon"),
    cards: document.getElementById("viewCards"),
    cheatsheets: document.getElementById("viewCheatsheets"),
    reallinux: document.getElementById("viewRealLinux"),
    interviews: document.getElementById("viewInterviews"),
    glossary: document.getElementById("viewGlossary")
  };

  function updateGlobalCounters() {
    const totalLessons = ALL_LESSONS.length;
    const doneLessons = ALL_LESSONS.filter(isLessonDone).length;
    const labs = ALL_LESSONS.filter((l) => l.kind === "practice");
    const doneLabs = labs.filter((l) => state.labChecksPassed[l.id]).length;
    const donePoligon = POLIGON.filter((p) => state.poligonSolved[p.id]).length;
    const knownInterviews = INTERVIEWS.filter((q) => state.interviewStatus[q.id] === "known").length;
    const knownCards = FLASHCARDS.filter((c) => (state.flashcardStatus || {})[c.id] === "known").length;

    const totalPoints = totalLessons + POLIGON.length;
    const earnedPoints = doneLessons + donePoligon;
    const pct = totalPoints ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    document.getElementById("poligonCountPill").textContent = `${donePoligon}/${POLIGON.length}`;
    const cardsPill = document.getElementById("cardsCountPill");
    if (cardsPill) cardsPill.textContent = `${knownCards}/${FLASHCARDS.length}`;
    document.getElementById("interviewCountPill").textContent = `${knownInterviews}/${INTERVIEWS.length}`;
    document.getElementById("hubOverallPct").textContent = `${pct}%`;
    document.getElementById("hubOverallBar").style.width = `${pct}%`;
    document.getElementById("statLessonsVal").textContent = `${doneLessons}/${totalLessons}`;
    document.getElementById("statLabsVal").textContent = `${doneLabs}/${labs.length}`;
    document.getElementById("statPoligonVal").textContent = `${donePoligon}/${POLIGON.length}`;
    document.getElementById("statInterviewsVal").textContent = `${knownInterviews}/${INTERVIEWS.length}`;
  }

  function switchTab(tab) {
    state.activeTab = tab;
    save();
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    Object.entries(views).forEach(([k, el]) => {
      el.classList.toggle("hidden", k !== tab);
    });

    updateGlobalCounters();
    if (tab === "roadmap") renderRoadmapHub();
    if (tab === "lesson") renderActiveLesson();
    if (tab === "poligon") renderPoligon();
    if (tab === "cards") renderFlashcards();
    if (tab === "cheatsheets") renderCheatsheets();
    if (tab === "reallinux") renderFullRealLinux();
    if (tab === "interviews") renderInterviews();
    if (tab === "glossary") renderGlobalGlossary();
    window.scrollTo({ top: 0 });
  }

  function openLesson(lessonId) {
    state.currentLessonId = lessonId;
    state.currentStepIndex = 0;
    closeToc();
    switchTab("lesson");
  }

  // ==================== VIEW 1: ROADMAP HUB ====================
  function renderRoadmapHub() {
    const container = document.getElementById("hubModulesList");
    container.innerHTML = "";

    const leftCol = document.createElement("div");
    leftCol.className = "modules-col";
    const rightCol = document.createElement("div");
    rightCol.className = "modules-col";

    MODULES.forEach((mod, modIdx) => {
      const doneCount = mod.lessons.filter(isLessonDone).length;
      const isModDone = doneCount === mod.lessons.length;
      const isOpen = expandedModules.has(mod.id);

      const tCount = mod.lessons.filter((l) => l.kind === "theory").length;
      const pCount = mod.lessons.filter((l) => l.kind === "practice").length;
      const eCount = mod.lessons.filter((l) => l.kind === "exam").length;
      const vCount = mod.lessons.reduce((acc, l) => acc + (l.videos?.length || 0), 0);

      const card = document.createElement("div");
      card.className = `mod-card ${isModDone ? "completed" : ""}`;
      card.innerHTML = `
        <button type="button" class="mod-card-head">
          <div class="mod-left">
            <span class="mod-badge-num">${isModDone ? "✓" : esc(mod.num)}</span>
            <div>
              <div class="mod-title-line">
                <span class="mod-title">${esc(mod.title)}</span>
                ${mod.num === "17" ? '<span class="mod-tag-new">НОВЫЙ</span>' : ""}
              </div>
              <div class="mod-counts">
                ${vCount ? `▷ ${vCount} видео · ` : ""}${tCount ? `≡ ${tCount} теорий · ` : ""}${pCount ? `>_ ${pCount} практик · ` : ""}${eCount ? `? ${eCount} тест` : ""}
              </div>
            </div>
          </div>
          <span style="font-family:var(--font-mono); font-size:12.5px; color:var(--text-dim);">
            ${doneCount}/${mod.lessons.length} ${isOpen ? "▲" : "▼"}
          </span>
        </button>
        <div class="mod-lessons-list ${isOpen ? "" : "hidden"}"></div>
      `;

      card.querySelector(".mod-card-head").addEventListener("click", () => {
        if (expandedModules.has(mod.id)) expandedModules.delete(mod.id);
        else expandedModules.add(mod.id);
        renderRoadmapHub();
      });

      const listEl = card.querySelector(".mod-lessons-list");
      mod.lessons.forEach((lesson) => {
        const done = isLessonDone(lesson);
        const kindLabel = lesson.kind === "theory" ? "Теория" : lesson.kind === "practice" ? "Практика >_" : "Тест";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lesson-row-btn";
        btn.innerHTML = `
          <div class="lesson-row-left">
            <span class="kind-badge ${lesson.kind}">${kindLabel}</span>
            <span>${esc(lesson.title)}</span>
          </div>
          ${done ? '<span class="done-pill">Зачтено ✓</span>' : `<span style="font-size:12px; color:var(--text-dim);">~${lesson.durationMin} мин</span>`}
        `;
        btn.addEventListener("click", () => openLesson(lesson.id));
        listEl.appendChild(btn);
      });

      if (mod.interviewTopic) {
        const topicCount = mod.interviewTopic === "Все"
          ? INTERVIEWS.length
          : INTERVIEWS.filter((q) => q.topic === mod.interviewTopic).length;
        const iqBtn = document.createElement("button");
        iqBtn.type = "button";
        iqBtn.className = "lesson-row-btn";
        iqBtn.style.borderStyle = "dashed";
        iqBtn.innerHTML = `
          <div class="lesson-row-left">
            <span class="kind-badge exam">Собес</span>
            <span style="color:var(--mint);">Вопросы с собеседований по теме (${topicCount})</span>
          </div>
          <span style="font-size:12px; color:var(--mint);">Открыть →</span>
        `;
        iqBtn.addEventListener("click", () => {
          interviewTopic = mod.interviewTopic;
          switchTab("interviews");
        });
        listEl.appendChild(iqBtn);
      }

      if (modIdx < 9) leftCol.appendChild(card);
      else rightCol.appendChild(card);
    });

    container.appendChild(leftCol);
    container.appendChild(rightCol);
  }

  // ==================== SPLIT-SCREEN TERMINAL RENDERER (shared by Labs & Poligon) ====================
  function renderSplitLab(container, config) {
    // config: { id, badge, title, lab, isSolved, onSolved, backBtn, initialEngine }
    const sim = window.DevOpsSimulator.createEnv(config.lab.envSpec || {});
    let labEngine = config.initialEngine || "sim"; // "sim" | "real"
    let checkResults = config.lab.checks.map((c) => ({ label: c.label, status: config.isSolved ? "pass" : "idle" }));
    let editorPath = null;
    let histPtr = 0;

    const needsExternalStack = /docker|kubectl|helm|terraform|ansible|psql|pg_dump|redis-cli|promql|logql|systemctl|nginx -t|ufw/i.test(config.lab.solution || "");

    container.innerHTML = `
      <div class="lab-split-wrap">
        <div class="lab-left-panel">
          ${config.backBtn ? `<button type="button" class="btn-outline" id="labBackBtn" style="width:fit-content;">← К списку тикетов</button>` : ""}
          <div>
            <div class="lesson-category">${esc(config.badge)}</div>
            <h1 style="margin:0 0 8px; font-size:24px; line-height:1.2;">${esc(config.title)}</h1>
            <div class="lab-brief">${inlineMd(config.lab.briefing)}</div>
          </div>

          <div class="checklist-box">
            <div class="checklist-title">Автопроверка задания</div>
            <div id="labChecklistItems"></div>
          </div>

          <details class="hint-details">
            <summary>Показать подсказки</summary>
            <ul>${(config.lab.hints || []).map((h) => `<li>${inlineMd(h)}</li>`).join("")}</ul>
          </details>

          <details class="hint-details">
            <summary style="color:var(--mint);">Эталонное решение</summary>
            <pre>${esc(config.lab.solution || "")}</pre>
          </details>
        </div>

        <div class="lab-terminal-pane">
          <div class="terminal-top">
            <div class="term-mode-pills">
              <button type="button" class="term-mode-btn ${labEngine === "sim" ? "active" : ""}" id="labModeSimBtn">Симулятор</button>
              <button type="button" class="term-mode-btn ${labEngine === "real" ? "active" : ""}" id="labModeRealBtn">Linux 6.8 (WASM)</button>
            </div>
            <div class="term-title" id="labTermTitle">${labEngine === "real" ? "● Real Linux 6.8 (/dev/ttyS0)" : `${esc(sim.env.user)}@${esc(sim.env.hostname)} — bash`}</div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="copy-btn" id="termClearBtn">Очистить</button>
              <button type="button" class="copy-btn" id="termResetBtn">Сбросить стенд</button>
            </div>
          </div>

          <div class="term-body ${labEngine === "real" ? "hidden" : ""}" id="termBody">
            <div id="termOutput"></div>
            <div class="term-input-row">
              <span class="term-prompt" id="termPrompt">${esc(sim.getPrompt())}</span>
              <input class="term-input" id="termInput" type="text" autocomplete="off" spellcheck="false" placeholder="Введите команду (help — список команд)..." />
            </div>
          </div>

          <div class="xterm-mount ${labEngine === "real" ? "" : "hidden"}" id="labRealVmMount" style="min-height:430px; flex:1;"></div>

          <div class="inline-editor hidden" id="inlineEditor">
            <div class="inline-editor-head">
              <span id="editorTitle">Редактирование файла</span>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn-outline" id="editorCancelBtn" style="padding:4px 10px; font-size:12px;">Отмена</button>
                <button type="button" class="btn-mint" id="editorSaveBtn" style="padding:4px 12px; font-size:12px;">Сохранить файл</button>
              </div>
            </div>
            <textarea id="editorTextarea" spellcheck="false"></textarea>
          </div>

          <div class="term-footer">
            <span id="labStatusBanner" style="font-size:12.5px; color:${config.isSolved ? "var(--mint)" : "var(--text-muted)"};">
              ${config.isSolved ? "✓ Все проверки уже пройдены!" : "Выполните задачу в терминале и нажмите «Проверить»."}
            </span>
            <button type="button" class="btn-mint" id="labVerifyBtn">Проверить решение</button>
          </div>
        </div>
      </div>
    `;

    const checklistEl = container.querySelector("#labChecklistItems");
    const termBody = container.querySelector("#termBody");
    const realMount = container.querySelector("#labRealVmMount");
    const termOutput = container.querySelector("#termOutput");
    const termPrompt = container.querySelector("#termPrompt");
    const termInput = container.querySelector("#termInput");
    const inlineEditor = container.querySelector("#inlineEditor");
    const editorTitle = container.querySelector("#editorTitle");
    const editorTextarea = container.querySelector("#editorTextarea");
    const statusBanner = container.querySelector("#labStatusBanner");
    const modeSimBtn = container.querySelector("#labModeSimBtn");
    const modeRealBtn = container.querySelector("#labModeRealBtn");
    const termTitle = container.querySelector("#labTermTitle");

    function renderChecklist() {
      checklistEl.innerHTML = checkResults
        .map((c) => {
          const icon = c.status === "pass" ? "✓" : c.status === "fail" ? "✕" : "○";
          return `<div class="check-item ${c.status}"><span class="check-icon">${icon}</span><span>${esc(c.label)}</span></div>`;
        })
        .join("");
    }

    function appendLine(text, cls = "") {
      const div = document.createElement("div");
      div.className = `term-line ${cls}`.trim();
      div.textContent = text;
      termOutput.appendChild(div);
    }

    appendLine(`Connected to ${sim.env.hostname} (Ubuntu 24.04 LTS · Virtual DevOps Sandbox)`, "ok");
    appendLine("Введите 'help' для списка команд, 'nano <файл>' для редактора или переключитесь на «Linux 6.8 (WASM)».", "");
    renderChecklist();

    async function activateRealLinux() {
      labEngine = "real";
      modeSimBtn.classList.remove("active");
      modeRealBtn.classList.add("active");
      termBody.classList.add("hidden");
      inlineEditor.classList.add("hidden");
      realMount.classList.remove("hidden");
      termTitle.textContent = "● Real Linux 6.8 (/dev/ttyS0)";
      statusBanner.textContent = "⏳ Подготовка файлов стенда в настоящем Linux 6.8...";
      statusBanner.style.color = "var(--yellow)";

      window.RealLinuxVM.mount(realMount);
      const ok = await window.RealLinuxVM.provisionLab(config.lab.envSpec || {});
      if (ok) {
        statusBanner.textContent = needsExternalStack
          ? "● Linux 6.8 готов (для docker/kubectl/terraform/psql автопроверка работает в «Симулятор»)."
          : "● Linux 6.8 готов! Стартовые файлы созданы — выполняйте задачу и жмите «Проверить».";
        statusBanner.style.color = "var(--mint)";
      } else {
        statusBanner.textContent = "✕ Не удалось запустить Linux 6.8 VM (откройте через HTTP / GitHub Pages).";
        statusBanner.style.color = "var(--red)";
      }
    }

    modeSimBtn.addEventListener("click", () => {
      labEngine = "sim";
      modeSimBtn.classList.add("active");
      modeRealBtn.classList.remove("active");
      realMount.classList.add("hidden");
      termBody.classList.remove("hidden");
      termTitle.textContent = `${sim.env.user}@${sim.env.hostname} — bash`;
      statusBanner.textContent = "Режим Симулятор активен.";
      statusBanner.style.color = "var(--text-muted)";
      termInput.focus();
    });

    modeRealBtn.addEventListener("click", activateRealLinux);

    if (labEngine === "real") {
      activateRealLinux();
    }

    if (config.backBtn) {
      container.querySelector("#labBackBtn").addEventListener("click", config.backBtn);
    }

    termBody.addEventListener("click", () => {
      if (inlineEditor.classList.contains("hidden")) termInput.focus();
    });

    container.querySelector("#termClearBtn").addEventListener("click", () => {
      if (labEngine === "real") {
        window.RealLinuxVM.sendCommand("clear");
      } else {
        termOutput.innerHTML = "";
        termInput.focus();
      }
    });

    container.querySelector("#termResetBtn").addEventListener("click", () => {
      if (labEngine === "real") {
        activateRealLinux();
      } else {
        renderSplitLab(container, { ...config, initialEngine: "sim" });
      }
    });

    container.querySelector("#editorCancelBtn").addEventListener("click", () => {
      inlineEditor.classList.add("hidden");
      editorPath = null;
      termInput.focus();
    });

    container.querySelector("#editorSaveBtn").addEventListener("click", () => {
      if (editorPath) {
        sim.saveFile(editorPath, editorTextarea.value);
        appendLine(`[editor] Файл ${editorPath} сохранён.`, "ok");
      }
      inlineEditor.classList.add("hidden");
      editorPath = null;
      termInput.focus();
    });

    termInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = termInput.value;
        if (val.trim() === "clear") {
          termOutput.innerHTML = "";
          termInput.value = "";
          return;
        }
        appendLine(`${sim.getPrompt()} ${val}`, "cmd");
        const res = sim.execute(val);
        (res.lines || []).forEach((line) => appendLine(line, res.kind || ""));
        if (res.openEditor) {
          editorPath = res.openEditor.path;
          editorTitle.textContent = `nano ${editorPath}`;
          editorTextarea.value = res.openEditor.content;
          inlineEditor.classList.remove("hidden");
          editorTextarea.focus();
        }
        termPrompt.textContent = sim.getPrompt();
        termInput.value = "";
        histPtr = sim.env.history.length;
        termBody.scrollTop = termBody.scrollHeight;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (sim.env.history.length && histPtr > 0) {
          histPtr--;
          termInput.value = sim.env.history[histPtr];
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histPtr < sim.env.history.length - 1) {
          histPtr++;
          termInput.value = sim.env.history[histPtr];
        } else {
          histPtr = sim.env.history.length;
          termInput.value = "";
        }
      }
    });

    container.querySelector("#labVerifyBtn").addEventListener("click", async () => {
      let targetEnv = sim.env;
      if (labEngine === "real") {
        statusBanner.textContent = "⏳ Считываю состояние реальной файловой системы Linux 6.8...";
        statusBanner.style.color = "var(--yellow)";
        targetEnv = await window.RealLinuxVM.snapshotForChecks(config.lab);
      }

      let allOk = true;
      checkResults = config.lab.checks.map((c) => {
        let ok = false;
        try {
          ok = Boolean(c.check(targetEnv));
        } catch {
          ok = false;
        }
        if (!ok) allOk = false;
        return { label: c.label, status: ok ? "pass" : "fail" };
      });
      renderChecklist();
      if (allOk) {
        statusBanner.textContent = labEngine === "real"
          ? "✓ Зачтено на реальном ядре Linux 6.8!"
          : "✓ Зачтено! Все проверки успешно пройдены.";
        statusBanner.style.color = "var(--mint)";
        config.onSolved();
        updateGlobalCounters();
      } else {
        statusBanner.textContent = labEngine === "real" && needsExternalStack
          ? "✕ Для проверки docker/kubectl/terraform/systemd переключитесь на «Симулятор»."
          : "✕ Не все пункты выполнены. Проверьте красные строки слева.";
        statusBanner.style.color = "var(--red)";
      }
    });

    if (labEngine === "sim") termInput.focus();
  }

  // ==================== VIEW 2: LESSON / LAB / EXAM ====================
  function renderActiveLesson() {
    const lesson = getLesson(state.currentLessonId);
    if (!lesson) return;

    const stage = document.getElementById("lessonStage");
    const trackWrap = document.getElementById("lessonProgressTrackWrap");
    const switcher = document.getElementById("theoryViewSwitcher");
    const wideBtn = document.getElementById("wideModeBtn");
    const termToggleBtn = document.getElementById("toggleTheoryTermBtn");
    const nextBtn = document.getElementById("nextActionBtn");
    const nextLabel = document.getElementById("nextActionLabel");

    document.title = `${lesson.title} · DevOps Bootcamp`;

    const idxInCourse = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
    const hasNextLesson = idxInCourse >= 0 && idxInCourse < ALL_LESSONS.length - 1;

    if (lesson.kind === "practice") {
      views.lesson.classList.remove("terminal-docked-active");
      trackWrap.classList.add("hidden");
      switcher.classList.add("hidden");
      wideBtn.classList.add("hidden");
      termToggleBtn.classList.add("hidden");
      nextLabel.textContent = hasNextLesson ? "Следующий урок" : "К программе";
      nextBtn.onclick = () => {
        if (hasNextLesson) openLesson(ALL_LESSONS[idxInCourse + 1].id);
        else switchTab("roadmap");
      };

      renderSplitLab(stage, {
        id: lesson.id,
        badge: `${lesson.moduleNum} · ${lesson.category}`,
        title: lesson.title,
        lab: lesson.lab,
        isSolved: Boolean(state.labChecksPassed[lesson.id]),
        onSolved: () => {
          state.labChecksPassed[lesson.id] = true;
          state.completedLessons[lesson.id] = true;
          save();
        }
      });
      return;
    }

    if (lesson.kind === "exam") {
      views.lesson.classList.remove("terminal-docked-active");
      trackWrap.classList.add("hidden");
      switcher.classList.add("hidden");
      wideBtn.classList.add("hidden");
      termToggleBtn.classList.add("hidden");
      nextLabel.textContent = hasNextLesson ? "Следующий урок" : "К программе";
      nextBtn.onclick = () => {
        if (hasNextLesson) openLesson(ALL_LESSONS[idxInCourse + 1].id);
        else switchTab("roadmap");
      };
      renderExam(stage, lesson);
      return;
    }

    // Theory lesson
    trackWrap.classList.remove("hidden");
    switcher.classList.remove("hidden");
    wideBtn.classList.remove("hidden");
    termToggleBtn.classList.remove("hidden");
    wideBtn.classList.toggle("active", theoryWideMode);
    wideBtn.innerHTML = theoryWideMode ? "&gt;&lt; Уже" : "&lt;&gt; Шире";
    termToggleBtn.classList.toggle("active", theoryTermOpen);
    views.lesson.classList.toggle("terminal-docked-active", theoryTermOpen);
    if (state.currentStepIndex >= lesson.steps.length) state.currentStepIndex = 0;

    renderTheory(stage, lesson, idxInCourse, hasNextLesson);
  }

  function renderTheory(stage, lesson, idxInCourse, hasNextLesson) {
    const completedSet = new Set(state.completedSteps[lesson.id] || []);
    const total = lesson.steps.length;

    // Toolbar segments
    const segsEl = document.getElementById("progressSegments");
    segsEl.innerHTML = "";
    lesson.steps.forEach((st, idx) => {
      const seg = document.createElement("div");
      seg.className = "progress-segment";
      if (completedSet.has(idx)) seg.classList.add("completed");
      if (idx === state.currentStepIndex) seg.classList.add("active");
      seg.title = `${idx + 1}. ${st.title}`;
      seg.addEventListener("click", () => jumpTheoryStep(lesson, idx));
      segsEl.appendChild(seg);
    });
    document.getElementById("progressCounter").textContent = `Шаг ${state.currentStepIndex + 1} из ${total}`;
    document.getElementById("modeStepBtn").classList.toggle("active", state.viewMode === "step");
    document.getElementById("modeAllBtn").classList.toggle("active", state.viewMode === "all");

    const isLast = state.currentStepIndex >= total - 1;
    const nextText = isLast ? (hasNextLesson ? "Следующий урок" : "К программе") : "Дальше";
    document.getElementById("nextActionLabel").textContent = nextText;
    document.getElementById("nextActionBtn").onclick = () => advanceTheory(lesson, idxInCourse, hasNextLesson);

    // YouTube video block
    const videos = lesson.videos || [];
    const primary = videos[0];
    const ytMatch = primary?.url?.match(/[?&]v=([^&]+)/);
    const ytId = ytMatch ? ytMatch[1] : null;
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    const heroDone = Boolean(state.manualVideoDone[lesson.id]);

    let videoHtml = "";
    if (primary) {
      const thumb = ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : "";
      videoHtml = `
        <div class="video-player-card">
          <div class="video-thumb-wrap" id="videoThumbWrap">
            ${thumb ? `<img class="video-thumb-img" src="${esc(thumb)}" alt="${esc(primary.title)}" />` : ""}
            <div class="video-overlay-content">
              <div>
                <span class="hero-kicker" style="margin-bottom:8px;">${esc(lesson.moduleNum)} · ${esc(lesson.moduleTitle)}</span>
                <h2 style="margin:0 0 6px; font-size:24px; font-weight:800;">${esc(primary.title)}</h2>
                <p style="margin:0; font-size:13.5px; color:var(--text-muted);">Канал «Просто DevOps» · YouTube</p>
              </div>
              ${
                isHttp && ytId
                  ? `<button type="button" class="video-play-btn" id="inlinePlayBtn" title="Смотреть здесь">▶</button>`
                  : `<a class="video-play-btn" href="${esc(primary.url)}" target="_blank" rel="noopener noreferrer" title="Открыть на YouTube">▶</a>`
              }
            </div>
          </div>
          <div class="video-links-bar">
            ${videos.map((v) => `<a class="yt-chip" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer"><span class="yt-chip-dot"></span><span>${esc(v.title)} ↗</span></a>`).join("")}
          </div>
        </div>
        <div class="hero-status-bar">
          <span>${isHttp ? "Нажмите ▶ для просмотра на странице или откройте ролик на YouTube" : "Запустите start-local.bat для встроенного плеера или смотрите на YouTube"}</span>
          <button type="button" class="btn-mint-outline ${heroDone ? "done" : ""}" id="manualDoneBtn">${heroDone ? "Урок отмечен ✓" : "Завершить вручную"}</button>
        </div>
      `;
    }

    stage.innerHTML = `
      <div class="theory-workspace ${theoryWideMode ? "wide" : ""} ${theoryTermOpen ? "with-terminal" : ""}">
        <aside class="steps-sidebar">
          <div class="sidebar-card">
            <div class="sidebar-head">
              <span>Шаги урока</span>
              <span style="color:var(--text-dim); font-weight:500;">~${lesson.durationMin} мин</span>
            </div>
            <div class="sidebar-sub">Прочитано ${completedSet.size} из ${total}</div>
            <nav class="step-nav" id="theoryStepNav"></nav>
          </div>
        </aside>

        <article>
          <div class="lesson-category">${esc(lesson.category)}</div>
          <h1 class="lesson-title">${esc(lesson.title)}</h1>
          <div class="lesson-meta">
            <span>урок ~${lesson.durationMin} мин</span>
            <span>${total} шагов</span>
          </div>
          ${videoHtml}
          <div id="theoryStepsContainer"></div>
          <div class="lesson-footer">
            <button type="button" class="btn-outline" id="theoryPrevBtn" ${state.currentStepIndex === 0 ? "disabled" : ""}>← Назад</button>
            <button type="button" class="btn-mint" id="theoryNextBtn">${nextText} →</button>
          </div>
        </article>

        <aside class="theory-term-dock ${theoryTermOpen ? "" : "hidden"}" id="theoryTermDock">
          <div class="lab-terminal-pane">
            <div class="terminal-top">
              <div class="term-mode-pills">
                <button type="button" class="term-mode-btn ${theoryTermEngine === "sim" ? "active" : ""}" id="dockModeSimBtn">Симулятор</button>
                <button type="button" class="term-mode-btn ${theoryTermEngine === "real" ? "active" : ""}" id="dockModeRealBtn">Linux 6.8 (WASM)</button>
              </div>
              <div style="display:flex; gap:6px;">
                <button type="button" class="copy-btn" id="theoryTermResetBtn" title="Перезагрузить / сбросить">↻</button>
                <button type="button" class="copy-btn" id="theoryTermClearBtn">Очистить</button>
                <button type="button" class="copy-btn" id="theoryTermCloseBtn">✕</button>
              </div>
            </div>
            <div class="term-body ${theoryTermEngine === "real" ? "hidden" : ""}" id="theoryTermBody">
              <div id="theoryTermOutput"></div>
              <div class="term-input-row">
                <span class="term-prompt" id="theoryTermPrompt"></span>
                <input class="term-input" id="theoryTermInput" type="text" autocomplete="off" spellcheck="false" placeholder="Введите команду или нажмите ▶ Запустить..." />
              </div>
            </div>
            <div class="xterm-mount ${theoryTermEngine === "real" ? "" : "hidden"}" id="theoryRealVmMount"></div>
          </div>
        </aside>
      </div>
    `;

    // Initialize interactive sandbox terminal for theory code blocks
    if (!theorySim) {
      theorySim = window.DevOpsSimulator.createEnv({
        hostname: "ubuntu-sandbox",
        initialCwd: "/home/devops",
        initialFiles: {
          "/var/log/app.log": "2026-12-06 10:01 INFO Server started\n2026-12-06 10:02 ERROR DB timeout\n2026-12-06 10:03 INFO Health OK",
          "/etc/nginx/sites-enabled/app.conf": "server {\n  listen 80;\n  location / {\n    proxy_pass http://127.0.0.1:8080;\n  }\n}"
        },
        services: {
          nginx: { active: true, enabled: true, port: 80, desc: "Nginx HTTP Server" },
          postgres: { active: true, enabled: true, port: 5432, bind: "127.0.0.1", desc: "PostgreSQL 16" }
        }
      });
    }
    const tOut = stage.querySelector("#theoryTermOutput");
    const tPrompt = stage.querySelector("#theoryTermPrompt");
    const tInput = stage.querySelector("#theoryTermInput");
    const tBody = stage.querySelector("#theoryTermBody");
    tPrompt.textContent = theorySim.getPrompt();

    function appendTheoryLine(text, cls = "") {
      const div = document.createElement("div");
      div.className = `term-line ${cls}`.trim();
      div.textContent = text;
      tOut.appendChild(div);
    }
    appendTheoryLine("Интерактивный терминал урока готов. Нажимайте «▶ Запустить» в примерах кода или вводите команды вручную.", "ok");

    theoryTermRunFn = (codeText) => {
      if (!theoryTermOpen) {
        theoryTermOpen = true;
        document.getElementById("toggleTheoryTermBtn").classList.add("active");
        views.lesson.classList.add("terminal-docked-active");
        stage.querySelector(".theory-workspace").classList.add("with-terminal");
        stage.querySelector("#theoryTermDock").classList.remove("hidden");
        if (theoryTermEngine === "real") {
          window.RealLinuxVM.mount(stage.querySelector("#theoryRealVmMount"));
        }
      }
      if (theoryTermEngine === "real") {
        window.RealLinuxVM.sendCommand(codeText);
        return;
      }
      const lines = codeText
        .split("\n")
        .map((l) => l.replace(/#.*$/, "").trim())
        .filter((l) => l && !l.startsWith("server") && !l.startsWith("location") && !l.startsWith("}"));
      for (const cmd of lines) {
        appendTheoryLine(`${theorySim.getPrompt()} ${cmd}`, "cmd");
        const res = theorySim.execute(cmd);
        (res.lines || []).forEach((ln) => appendTheoryLine(ln, res.kind || ""));
      }
      tPrompt.textContent = theorySim.getPrompt();
      tBody.scrollTop = tBody.scrollHeight;
    };

    if (theoryTermOpen && theoryTermEngine === "real") {
      window.RealLinuxVM.mount(stage.querySelector("#theoryRealVmMount"));
    }

    stage.querySelector("#dockModeSimBtn").addEventListener("click", () => {
      theoryTermEngine = "sim";
      renderActiveLesson();
    });
    stage.querySelector("#dockModeRealBtn").addEventListener("click", () => {
      theoryTermEngine = "real";
      renderActiveLesson();
    });

    tBody.addEventListener("click", () => tInput.focus());
    stage.querySelector("#theoryTermResetBtn").addEventListener("click", () => {
      if (theoryTermEngine === "real") {
        window.RealLinuxVM.reboot();
      } else {
        theorySim = null;
        renderActiveLesson();
      }
    });
    stage.querySelector("#theoryTermClearBtn").addEventListener("click", () => { tOut.innerHTML = ""; tInput.focus(); });
    stage.querySelector("#theoryTermCloseBtn").addEventListener("click", () => {
      theoryTermOpen = false;
      document.getElementById("toggleTheoryTermBtn").classList.remove("active");
      views.lesson.classList.remove("terminal-docked-active");
      stage.querySelector(".theory-workspace").classList.remove("with-terminal");
      stage.querySelector("#theoryTermDock").classList.add("hidden");
    });
    tInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = tInput.value;
        if (val.trim() === "clear") { tOut.innerHTML = ""; tInput.value = ""; return; }
        appendTheoryLine(`${theorySim.getPrompt()} ${val}`, "cmd");
        const res = theorySim.execute(val);
        (res.lines || []).forEach((ln) => appendTheoryLine(ln, res.kind || ""));
        tPrompt.textContent = theorySim.getPrompt();
        tInput.value = "";
        tBody.scrollTop = tBody.scrollHeight;
      }
    });

    // Wire video play & manual complete
    const playBtn = stage.querySelector("#inlinePlayBtn");
    if (playBtn && ytId) {
      playBtn.addEventListener("click", () => {
        stage.querySelector("#videoThumbWrap").innerHTML = `<iframe class="video-iframe" src="https://www.youtube.com/embed/${esc(ytId)}?autoplay=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      });
    }
    const manualBtn = stage.querySelector("#manualDoneBtn");
    if (manualBtn) {
      manualBtn.addEventListener("click", () => {
        state.manualVideoDone[lesson.id] = !state.manualVideoDone[lesson.id];
        if (state.manualVideoDone[lesson.id]) {
          lesson.steps.forEach((_, i) => markStepDone(lesson.id, i));
        }
        save();
        updateGlobalCounters();
        renderActiveLesson();
      });
    }

    // Sidebar steps
    const navEl = stage.querySelector("#theoryStepNav");
    lesson.steps.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isDone = completedSet.has(idx);
      btn.className = `step-nav-item ${idx === state.currentStepIndex ? "active" : ""} ${isDone ? "completed" : ""}`;
      btn.innerHTML = `<span class="step-nav-num">${isDone && idx !== state.currentStepIndex ? "✓" : idx + 1}</span><span>${esc(st.title)}</span>`;
      btn.addEventListener("click", () => jumpTheoryStep(lesson, idx));
      navEl.appendChild(btn);
    });

    // Step bodies
    const container = stage.querySelector("#theoryStepsContainer");
    lesson.steps.forEach((st, idx) => {
      if (state.viewMode === "step" && idx !== state.currentStepIndex) return;
      const sec = document.createElement("section");
      sec.className = "step-section";
      sec.id = `tstep-${idx}`;
      sec.innerHTML = `
        <div class="step-header">
          <h2 class="step-heading"><span class="step-num-tag">${String(idx + 1).padStart(2, "0")}</span><span>${esc(st.title)}</span></h2>
          <span class="step-est">~${st.estMin || 2} мин</span>
        </div>
        <div class="step-body"></div>
      `;
      const body = sec.querySelector(".step-body");
      st.blocks.forEach((b) => body.appendChild(renderContentBlock(b)));
      container.appendChild(sec);
    });

    stage.querySelector("#theoryPrevBtn").addEventListener("click", () => jumpTheoryStep(lesson, state.currentStepIndex - 1));
    stage.querySelector("#theoryNextBtn").addEventListener("click", () => advanceTheory(lesson, idxInCourse, hasNextLesson));
  }

  function jumpTheoryStep(lesson, idx) {
    markStepDone(lesson.id, state.currentStepIndex);
    state.currentStepIndex = Math.max(0, Math.min(idx, lesson.steps.length - 1));
    save();
    updateGlobalCounters();
    renderActiveLesson();
    if (state.viewMode === "all") {
      document.getElementById(`tstep-${state.currentStepIndex}`)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function advanceTheory(lesson, idxInCourse, hasNextLesson) {
    markStepDone(lesson.id, state.currentStepIndex);
    if (state.currentStepIndex < lesson.steps.length - 1) {
      state.currentStepIndex += 1;
      save();
      updateGlobalCounters();
      renderActiveLesson();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (hasNextLesson) {
      openLesson(ALL_LESSONS[idxInCourse + 1].id);
    } else {
      switchTab("roadmap");
    }
  }

  function renderContentBlock(block) {
    if (block.type === "paragraph") {
      const p = document.createElement("p");
      p.innerHTML = inlineMd(block.text);
      return p;
    }
    if (block.type === "list") {
      const ul = document.createElement("ul");
      block.items.forEach((i) => {
        const li = document.createElement("li");
        li.innerHTML = inlineMd(i);
        ul.appendChild(li);
      });
      return ul;
    }
    if (block.type === "visual-files") {
      const card = document.createElement("div");
      card.className = `visual-card ${block.variant || ""}`;
      card.innerHTML = `
        <div class="visual-card-title">${esc(block.title)}</div>
        <div class="file-tree">
          ${block.rows.map((r) => `<div class="file-row ${r.status || ""}"><span>${esc(r.name)}</span><span class="file-note">${esc(r.note || "")}</span></div>`).join("")}
        </div>
      `;
      return card;
    }
    if (block.type === "callout") {
      const card = document.createElement("div");
      card.className = `visual-card ${block.variant || "mint"}`;
      card.innerHTML = `<div class="visual-card-title">${esc(block.title)}</div><p style="margin:0; font-size:14px;">${inlineMd(block.text)}</p>`;
      return card;
    }
    if (block.type === "case") {
      const card = document.createElement("div");
      card.className = "case-card";
      card.innerHTML = `<div class="case-card-title">🔥 ${esc(block.title || "Из практики")}</div><p style="margin:0; font-size:14.5px; color:#e5ded9;">${inlineMd(block.text)}</p>`;
      return card;
    }
    if (block.type === "code") {
      const isRunnable = block.runnable !== false && ["bash", "sh", "promql", "logql"].includes((block.lang || "bash").toLowerCase());
      const wrap = document.createElement("div");
      wrap.className = "code-block";
      wrap.innerHTML = `
        <div class="code-head">
          <span>● ${esc(block.lang || "bash")}</span>
          <div class="code-actions">
            <button type="button" class="copy-btn">Копировать</button>
            ${isRunnable ? '<button type="button" class="run-code-btn">▶ Запустить</button>' : ""}
          </div>
        </div>
        <pre><code>${esc(block.code)}</code></pre>
      `;
      const btn = wrap.querySelector(".copy-btn");
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(block.code);
          btn.textContent = "Скопировано";
          setTimeout(() => (btn.textContent = "Копировать"), 1200);
        } catch {
          btn.textContent = "Скопируйте вручную";
        }
      });
      const runBtn = wrap.querySelector(".run-code-btn");
      if (runBtn) {
        runBtn.addEventListener("click", () => {
          if (typeof theoryTermRunFn === "function") {
            const cmdToRun = block.lang === "promql"
              ? `promql '${block.code.split("\n").find((l) => l.trim() && !l.trim().startsWith("#")) || ""}'`
              : block.lang === "logql"
              ? `logql '${block.code.split("\n").find((l) => l.trim() && !l.trim().startsWith("#")) || ""}'`
              : block.code;
            theoryTermRunFn(cmdToRun);
          }
        });
      }
      return wrap;
    }
    if (block.type === "glossary") {
      const grid = document.createElement("div");
      grid.className = "glossary-grid";
      block.items.forEach((it) => {
        const el = document.createElement("div");
        el.className = "glossary-item";
        el.innerHTML = `<div class="glossary-term">${esc(it.term)}</div><p class="glossary-desc">${inlineMd(it.desc)}</p>`;
        grid.appendChild(el);
      });
      return grid;
    }
    return document.createElement("div");
  }

  // ==================== EXAM RENDERER ====================
  function renderExam(stage, lesson) {
    const saved = state.examScores[lesson.id];
    const selected = saved?.answers ? [...saved.answers] : new Array(lesson.questions.length).fill(null);
    let submitted = Boolean(saved);

    function draw() {
      const score = submitted
        ? lesson.questions.reduce((acc, q, i) => acc + (selected[i] === q.correctIndex ? 1 : 0), 0)
        : 0;
      const passed = submitted && score >= (lesson.passScore || lesson.questions.length);

      stage.innerHTML = `
        <div class="exam-wrap">
          <div class="lesson-category">${esc(lesson.moduleNum)} · ${esc(lesson.category)}</div>
          <h1 class="lesson-title">${esc(lesson.title)}</h1>
          <p class="section-sub" style="margin-bottom:22px;">Для зачёта нужно набрать минимум ${lesson.passScore || lesson.questions.length} из ${lesson.questions.length}.</p>

          ${
            submitted
              ? `<div class="visual-card ${passed ? "mint" : "warn"}" style="margin-bottom:20px;">
                  <div class="visual-card-title">${passed ? "✓ Тест сдан!" : "Нужно ещё немного повторить"}</div>
                  <p style="margin:0;">Результат: <strong>${score} из ${lesson.questions.length}</strong>.</p>
                </div>`
              : ""
          }

          <div id="examQuestions"></div>

          <div style="display:flex; gap:12px; margin-top:20px;">
            <button type="button" class="btn-mint" id="submitExamBtn">${submitted ? "Пересдать тест" : "Проверить ответы"}</button>
          </div>
        </div>
      `;

      const qContainer = stage.querySelector("#examQuestions");
      lesson.questions.forEach((q, qIdx) => {
        const card = document.createElement("div");
        card.className = "exam-q-card";
        card.innerHTML = `
          <div class="exam-q-title">${qIdx + 1}. ${inlineMd(q.q)}</div>
          <div class="quiz-options"></div>
          ${submitted ? `<div class="exam-expl">${inlineMd(q.explanation)}</div>` : ""}
        `;
        const opts = card.querySelector(".quiz-options");
        q.options.forEach((opt, oIdx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quiz-option";
          if (!submitted && selected[qIdx] === oIdx) btn.classList.add("selected");
          if (submitted) {
            if (oIdx === q.correctIndex) btn.classList.add("correct");
            else if (selected[qIdx] === oIdx) btn.classList.add("wrong");
          }
          btn.innerHTML = inlineMd(opt);
          if (!submitted) {
            btn.addEventListener("click", () => {
              selected[qIdx] = oIdx;
              draw();
            });
          }
          opts.appendChild(btn);
        });
        qContainer.appendChild(card);
      });

      stage.querySelector("#submitExamBtn").addEventListener("click", () => {
        if (submitted) {
          submitted = false;
          selected.fill(null);
          draw();
          return;
        }
        submitted = true;
        const sc = lesson.questions.reduce((acc, q, i) => acc + (selected[i] === q.correctIndex ? 1 : 0), 0);
        const ok = sc >= (lesson.passScore || lesson.questions.length);
        state.examScores[lesson.id] = { score: sc, total: lesson.questions.length, passed: ok, answers: [...selected] };
        if (ok) state.completedLessons[lesson.id] = true;
        save();
        updateGlobalCounters();
        draw();
      });
    }
    draw();
  }

  // ==================== VIEW 3: POLIGON ====================
  function renderPoligon() {
    const listView = document.getElementById("poligonListView");
    const labView = document.getElementById("poligonLabView");

    if (activeIncidentId) {
      const inc = POLIGON.find((p) => p.id === activeIncidentId);
      if (inc) {
        listView.classList.add("hidden");
        labView.classList.remove("hidden");
        renderSplitLab(labView, {
          id: inc.id,
          badge: `${inc.code} · ${inc.priority} · ${inc.module}`,
          title: inc.title,
          lab: inc.lab,
          isSolved: Boolean(state.poligonSolved[inc.id]),
          onSolved: () => {
            state.poligonSolved[inc.id] = true;
            save();
          },
          backBtn: () => {
            activeIncidentId = null;
            renderPoligon();
          }
        });
        return;
      }
    }

    listView.classList.remove("hidden");
    labView.classList.add("hidden");

    const grid = document.getElementById("poligonGrid");
    grid.innerHTML = "";

    const filtered = POLIGON.filter((inc) => {
      const solved = Boolean(state.poligonSolved[inc.id]);
      if (poligonFilter === "solved") return solved;
      if (poligonFilter === "open") return !solved;
      return true;
    });

    filtered.forEach((inc) => {
      const solved = Boolean(state.poligonSolved[inc.id]);
      const card = document.createElement("div");
      card.className = `ticket-card ${solved ? "solved" : ""}`;
      card.innerHTML = `
        <div>
          <div class="ticket-top">
            <span class="ticket-prio ${inc.priority.startsWith("P1") ? "p1" : "p2"}">${esc(inc.code)} · ${esc(inc.priority)}</span>
            ${solved ? '<span class="done-pill">Решён ✓</span>' : `<span class="kind-badge practice">${esc(inc.module)}</span>`}
          </div>
          <h3 class="ticket-title" style="margin-top:10px;">${esc(inc.title)}</h3>
          <p class="ticket-summary" style="margin-top:6px;">${inlineMd(inc.summary)}</p>
        </div>
        <div style="font-size:12.5px; color:var(--mint); font-weight:600;">Открыть терминал инцидента →</div>
      `;
      card.addEventListener("click", () => {
        activeIncidentId = inc.id;
        renderPoligon();
      });
      grid.appendChild(card);
    });
  }

  // ==================== VIEW 4: INTERVIEWS ====================
  function renderInterviews() {
    const topics = ["Все", ...Array.from(new Set(INTERVIEWS.map((q) => q.topic)))];
    const topicPills = document.getElementById("interviewTopicPills");
    topicPills.innerHTML = "";
    topics.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill ${interviewTopic === t ? "active" : ""}`;
      btn.textContent = t;
      btn.addEventListener("click", () => {
        interviewTopic = t;
        renderInterviews();
      });
      topicPills.appendChild(btn);
    });

    const list = document.getElementById("interviewList");
    list.innerHTML = "";
    const qLower = interviewQuery.trim().toLowerCase();

    const filtered = INTERVIEWS.filter((item) => {
      if (interviewTopic !== "Все" && item.topic !== interviewTopic) return false;
      if (interviewLevel !== "all" && item.level !== interviewLevel) return false;
      if (qLower && !(item.q + " " + item.answer).toLowerCase().includes(qLower)) return false;
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = `<div class="visual-card">Вопросы по фильтру не найдены.</div>`;
      return;
    }

    filtered.forEach((item) => {
      const st = state.interviewStatus[item.id];
      const card = document.createElement("div");
      card.className = `iq-card ${st === "known" ? "known" : ""}`;
      card.innerHTML = `
        <div class="iq-meta">
          <span class="kind-badge practice">${esc(item.topic)}</span>
          <span class="kind-badge ${item.level === "Middle" ? "exam" : "theory"}">${esc(item.level)}</span>
          ${st === "known" ? '<span class="done-pill">Знаю уверенно ✓</span>' : st === "review" ? '<span class="kind-badge exam">На повторение</span>' : ""}
        </div>
        <h3 class="iq-q">${inlineMd(item.q)}</h3>
        <button type="button" class="btn-outline" data-action="toggle">Показать разбор ответа</button>
        <div class="interview-answer hidden">
          <div>${inlineMd(item.answer)}</div>
          <div class="iq-note"><strong>На что смотрит интервьюер:</strong> ${inlineMd(item.note)}</div>
          <div class="iq-actions">
            <button type="button" class="btn-mint-outline ${st === "known" ? "done" : ""}" data-status="known">Знаю уверенно ✓</button>
            <button type="button" class="btn-outline" data-status="review">Отложить на повторение</button>
          </div>
        </div>
      `;
      const ansEl = card.querySelector(".interview-answer");
      const toggleBtn = card.querySelector('[data-action="toggle"]');
      toggleBtn.addEventListener("click", () => {
        const hidden = ansEl.classList.toggle("hidden");
        toggleBtn.textContent = hidden ? "Показать разбор ответа" : "Скрыть разбор";
      });
      card.querySelectorAll("[data-status]").forEach((b) => {
        b.addEventListener("click", () => {
          state.interviewStatus[item.id] = b.dataset.status;
          save();
          updateGlobalCounters();
          renderInterviews();
        });
      });
      list.appendChild(card);
    });
  }

  // ==================== VIEW 6: FULL REAL LINUX VM ====================
  function renderFullRealLinux() {
    const mountEl = document.getElementById("fullVmMount");
    const pill = document.getElementById("fullVmStatusPill");
    window.RealLinuxVM.onStatus((st, detail) => {
      if (!pill) return;
      if (st === "ready") {
        pill.textContent = "● Linux 6.8 запущен и готов";
        pill.style.color = "var(--mint)";
      } else if (st === "booting") {
        pill.textContent = `⏳ ${detail || "Загрузка ядра Linux..."}`;
        pill.style.color = "var(--yellow)";
      } else if (st === "error") {
        pill.textContent = `✕ ${detail || "Ошибка запуска"}`;
        pill.style.color = "var(--red)";
      }
    });
    window.RealLinuxVM.mount(mountEl);
  }

  // ==================== VIEW 5: GLOBAL GLOSSARY ====================
  function renderGlobalGlossary() {
    const grid = document.getElementById("globalGlossaryGrid");
    const terms = [];
    for (const mod of MODULES) {
      for (const l of mod.lessons) {
        for (const st of (l.steps || [])) {
          for (const b of (st.blocks || [])) {
            if (b.type === "glossary") {
              for (const item of b.items) {
                terms.push({ ...item, module: `${mod.num} · ${mod.title}` });
              }
            }
          }
        }
      }
    }
    const q = glossaryQuery.trim().toLowerCase();
    const filtered = terms.filter((t) => !q || (t.term + " " + t.desc + " " + t.module).toLowerCase().includes(q));
    grid.innerHTML = filtered.length
      ? filtered
          .map(
            (t) => `
          <div class="glossary-item">
            <div style="font-size:11px; color:var(--text-dim); margin-bottom:4px;">${esc(t.module)}</div>
            <div class="glossary-term">${esc(t.term)}</div>
            <p class="glossary-desc">${inlineMd(t.desc)}</p>
          </div>
        `
          )
          .join("")
      : `<div class="visual-card">Термины не найдены.</div>`;
  }

  // ==================== VIEW 7: FLASHCARDS ====================
  function getFilteredCards() {
    const statusMap = state.flashcardStatus || {};
    const ordered = cardOrder
      .map((id) => FLASHCARDS.find((c) => c.id === id))
      .filter(Boolean);
    return ordered.filter((c) => {
      const st = statusMap[c.id];
      const okTopic = cardTopic === "Все" || c.topic === cardTopic;
      const okStatus =
        cardStatusFilter === "all" ||
        (cardStatusFilter === "known" && st === "known") ||
        (cardStatusFilter === "due" && st !== "known");
      return okTopic && okStatus;
    });
  }

  function rateCurrentCard(rating) {
    const list = getFilteredCards();
    if (!list.length) return;
    const safeIdx = Math.min(cardIndex, list.length - 1);
    const card = list[safeIdx];
    if (!state.flashcardStatus) state.flashcardStatus = {};
    state.flashcardStatus[card.id] = rating;
    save();
    updateGlobalCounters();
    cardFlipped = false;
    const nextList = getFilteredCards();
    if (!nextList.length) {
      cardIndex = 0;
    } else if (cardStatusFilter === "all") {
      cardIndex = (safeIdx + 1) % nextList.length;
    } else {
      cardIndex = safeIdx % nextList.length;
    }
    renderFlashcards();
  }

  function renderFlashcards() {
    const topicWrap = document.getElementById("cardsTopicPills");
    const topics = ["Все", ...Array.from(new Set(FLASHCARDS.map((c) => c.topic)))];
    topicWrap.innerHTML = topics
      .map((t) => `<button type="button" class="filter-pill ${cardTopic === t ? "active" : ""}" data-ctopic="${esc(t)}">${esc(t)}</button>`)
      .join("");
    topicWrap.querySelectorAll("[data-ctopic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cardTopic = btn.dataset.ctopic;
        cardIndex = 0;
        cardFlipped = false;
        renderFlashcards();
      });
    });

    const statusMap = state.flashcardStatus || {};
    const knownTotal = FLASHCARDS.filter((c) => statusMap[c.id] === "known").length;
    const pct = FLASHCARDS.length ? Math.round((knownTotal / FLASHCARDS.length) * 100) : 0;
    document.getElementById("cardsProgressText").textContent = `Выучено: ${knownTotal} из ${FLASHCARDS.length} (${pct}%)`;
    document.getElementById("cardsMasteryBar").style.width = `${pct}%`;

    const list = getFilteredCards();
    const stage = document.getElementById("flashcardStage");
    if (!list.length) {
      document.getElementById("cardsQueuePos").textContent = "0 / 0";
      stage.innerHTML = `
        <div class="visual-card" style="text-align:center; padding:36px 24px;">
          <div style="font-size:28px; margin-bottom:8px;">🎉</div>
          <div style="font-size:18px; font-weight:700; margin-bottom:6px;">В этой выборке все карточки пройдены!</div>
          <p style="color:var(--text-muted); margin:0 0 16px;">Переключите фильтр на «Все» или выберите другую тему.</p>
          <button type="button" class="btn-mint" id="cardsShowAllBtn">Показать все карточки</button>
        </div>
      `;
      stage.querySelector("#cardsShowAllBtn")?.addEventListener("click", () => {
        cardTopic = "Все";
        cardStatusFilter = "all";
        document.querySelectorAll("#cardsStatusPills .filter-pill").forEach((b) => b.classList.toggle("active", b.dataset.cstatus === "all"));
        cardIndex = 0;
        cardFlipped = false;
        renderFlashcards();
      });
      return;
    }

    if (cardIndex >= list.length) cardIndex = 0;
    if (cardIndex < 0) cardIndex = list.length - 1;
    const card = list[cardIndex];
    const st = statusMap[card.id];
    const stLabel = st === "known" ? "✓ Выучено" : st === "hard" ? "● Повторить" : st === "again" ? "✕ Сложная" : "Новая";
    document.getElementById("cardsQueuePos").textContent = `${cardIndex + 1} / ${list.length}`;

    stage.innerHTML = `
      <div class="flashcard-box ${cardFlipped ? "flipped" : ""}" id="activeFlashcard" tabindex="0">
        <div>
          <div class="flashcard-top">
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <span class="flashcard-side-pill ${cardFlipped ? "answer" : ""}">${cardFlipped ? "Ответ" : "Вопрос"}</span>
              <span class="badge-topic">${esc(card.topic)}</span>
              <span class="badge-level">${esc(card.tag)}</span>
            </div>
            <span style="font-size:12px; color:${st === "known" ? "var(--mint)" : "var(--text-dim)"}; font-weight:600;">${stLabel}</span>
          </div>

          ${
            !cardFlipped
              ? `
                <h2 class="flashcard-question">${inlineMd(card.front)}</h2>
                ${card.code ? `<pre class="flashcard-code"><code>${esc(card.code)}</code></pre>` : ""}
              `
              : `
                <div style="font-size:13px; color:var(--text-dim); margin-bottom:10px;">${inlineMd(card.front)}</div>
                <p class="flashcard-answer">${inlineMd(card.back)}</p>
                ${card.code ? `<pre class="flashcard-code"><code>${esc(card.code)}</code></pre>` : ""}
                ${card.tip ? `<div class="flashcard-tip"><strong>🔥 Из практики:</strong> ${inlineMd(card.tip)}</div>` : ""}
              `
          }
        </div>

        <div class="flashcard-hint-foot">
          <span>${cardFlipped ? "Оцените, насколько уверенно вспомнили ответ" : "Нажмите на карточку или Space, чтобы увидеть ответ"}</span>
          <span style="font-family:var(--font-mono); color:var(--mint);">${cardFlipped ? "↺ К вопросу" : "↻ Перевернуть"}</span>
        </div>
      </div>

      <div class="flashcard-actions-bar">
        <button type="button" class="btn-outline" id="cardPrevBtn">← Назад</button>
        <div class="flashcard-rate-group">
          ${
            cardFlipped
              ? `
                <button type="button" class="rate-btn again" data-rate="again">1 · Не помню</button>
                <button type="button" class="rate-btn hard" data-rate="hard">2 · Сомневаюсь</button>
                <button type="button" class="rate-btn known" data-rate="known">3 · Помню отлично</button>
              `
              : `<button type="button" class="btn-mint" id="cardFlipBtn">Показать ответ (Space)</button>`
          }
        </div>
        <button type="button" class="btn-outline" id="cardNextBtn">Дальше →</button>
      </div>
    `;

    stage.querySelector("#activeFlashcard").addEventListener("click", () => {
      cardFlipped = !cardFlipped;
      renderFlashcards();
    });
    stage.querySelector("#cardFlipBtn")?.addEventListener("click", () => {
      cardFlipped = true;
      renderFlashcards();
    });
    stage.querySelector("#cardPrevBtn").addEventListener("click", () => {
      cardIndex = (cardIndex - 1 + list.length) % list.length;
      cardFlipped = false;
      renderFlashcards();
    });
    stage.querySelector("#cardNextBtn").addEventListener("click", () => {
      cardIndex = (cardIndex + 1) % list.length;
      cardFlipped = false;
      renderFlashcards();
    });
    stage.querySelectorAll("[data-rate]").forEach((btn) => {
      btn.addEventListener("click", () => rateCurrentCard(btn.dataset.rate));
    });
  }

  // ==================== VIEW 8: CHEATSHEETS ====================
  function renderCheatsheets() {
    const topicWrap = document.getElementById("cheatsheetTopicPills");
    const topics = ["Все", ...Array.from(new Set(CHEATSHEETS.map((c) => c.topic)))];
    topicWrap.innerHTML = topics
      .map((t) => `<button type="button" class="filter-pill ${cheatsheetTopic === t ? "active" : ""}" data-cstopic="${esc(t)}">${esc(t)}</button>`)
      .join("");
    topicWrap.querySelectorAll("[data-cstopic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cheatsheetTopic = btn.dataset.cstopic;
        renderCheatsheets();
      });
    });

    const q = cheatsheetQuery.trim().toLowerCase();
    const grid = document.getElementById("cheatsheetsGrid");
    const sections = CHEATSHEETS.filter((s) => cheatsheetTopic === "Все" || s.topic === cheatsheetTopic)
      .map((s) => {
        const items = q
          ? s.items.filter((it) => (it.cmd + " " + it.desc + " " + s.title + " " + s.topic).toLowerCase().includes(q))
          : s.items;
        return { ...s, items };
      })
      .filter((s) => s.items.length > 0);

    if (!sections.length) {
      grid.innerHTML = `<div class="visual-card">Команды по запросу не найдены.</div>`;
      return;
    }

    grid.innerHTML = sections
      .map(
        (sec) => `
        <section class="cs-card">
          <div class="cs-card-head">
            <span class="cs-card-icon">${sec.icon}</span>
            <div>
              <h2 class="cs-card-title">${esc(sec.title)}</h2>
              <div class="cs-card-sub">${esc(sec.subtitle)}</div>
            </div>
          </div>
          <div class="cs-items">
            ${sec.items
              .map(
                (it) => `
                <div class="cs-row">
                  <div class="cs-row-top">
                    <code class="cs-cmd">${esc(it.cmd)}</code>
                    <button type="button" class="copy-btn" data-copycmd="${esc(it.cmd)}">Копировать</button>
                  </div>
                  <div class="cs-desc">${esc(it.desc)}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </section>
      `
      )
      .join("");

    grid.querySelectorAll("[data-copycmd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.dataset.copycmd;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        const orig = btn.textContent;
        btn.textContent = "✓ Скопировано";
        btn.style.color = "var(--mint)";
        btn.style.borderColor = "var(--mint)";
        setTimeout(() => {
          btn.textContent = orig;
          btn.style.color = "";
          btn.style.borderColor = "";
        }, 1200);
      });
    });
  }

  // ==================== GLOBAL SEARCH MODAL (/ or Ctrl+K) ====================
  function buildSearchCorpus() {
    const items = [];
    for (const l of ALL_LESSONS) {
      const kindLabel = l.kind === "practice" ? "Практика" : l.kind === "exam" ? "Квиз" : "Теория";
      items.push({
        type: "lesson",
        badge: `${kindLabel} · ${l.moduleNum}`,
        title: l.title,
        sub: l.moduleTitle,
        haystack: `${l.title} ${l.moduleTitle} ${l.moduleNum} ${l.summary || ""}`.toLowerCase(),
        action: () => openLesson(l.id)
      });
    }
    for (const sec of CHEATSHEETS) {
      for (const row of sec.items) {
        items.push({
          type: "cheatsheet",
          badge: `Шпаргалка · ${sec.topic}`,
          title: row.cmd,
          sub: `${row.desc} (${sec.title})`,
          haystack: `${row.cmd} ${row.desc} ${sec.title} ${sec.topic}`.toLowerCase(),
          action: () => {
            cheatsheetTopic = "Все";
            cheatsheetQuery = row.cmd.split(/\s+/)[0];
            document.getElementById("cheatsheetSearch").value = cheatsheetQuery;
            switchTab("cheatsheets");
          }
        });
      }
    }
    for (const c of FLASHCARDS) {
      items.push({
        type: "card",
        badge: `Карточка · ${c.topic}`,
        title: c.front,
        sub: c.back.replace(/\*\*/g, ""),
        haystack: `${c.front} ${c.back} ${c.code || ""} ${c.topic} ${c.tag}`.toLowerCase(),
        action: () => {
          cardTopic = "Все";
          cardStatusFilter = "all";
          document.querySelectorAll("#cardsStatusPills .filter-pill").forEach((b) => b.classList.toggle("active", b.dataset.cstatus === "all"));
          const idx = cardOrder.indexOf(c.id);
          cardIndex = idx >= 0 ? idx : 0;
          cardFlipped = false;
          switchTab("cards");
        }
      });
    }
    for (const p of POLIGON) {
      items.push({
        type: "poligon",
        badge: `Полигон · ${p.id}`,
        title: p.title,
        sub: p.summary,
        haystack: `${p.id} ${p.title} ${p.summary} ${p.topic || ""}`.toLowerCase(),
        action: () => {
          activeIncidentId = p.id;
          switchTab("poligon");
        }
      });
    }
    for (const q of INTERVIEWS) {
      const qText = q.q || q.question || "";
      items.push({
        type: "interview",
        badge: `Собес · ${q.level}`,
        title: qText,
        sub: q.topic,
        haystack: `${qText} ${q.answer || ""} ${q.note || ""} ${q.topic} ${q.level}`.toLowerCase(),
        action: () => {
          interviewTopic = "Все";
          interviewLevel = "all";
          interviewQuery = qText.slice(0, 28);
          document.getElementById("interviewSearch").value = interviewQuery;
          switchTab("interviews");
        }
      });
    }
    for (const mod of MODULES) {
      for (const l of mod.lessons) {
        for (const st of (l.steps || [])) {
          for (const b of (st.blocks || [])) {
            if (b.type === "glossary") {
              for (const g of b.items) {
                items.push({
                  type: "glossary",
                  badge: `Словарь · ${mod.num}`,
                  title: g.term,
                  sub: g.desc,
                  haystack: `${g.term} ${g.desc} ${mod.title}`.toLowerCase(),
                  action: () => {
                    glossaryQuery = g.term;
                    document.getElementById("glossarySearch").value = g.term;
                    switchTab("glossary");
                  }
                });
              }
            }
          }
        }
      }
    }
    return items;
  }

  const SEARCH_CORPUS = buildSearchCorpus();

  function renderGlobalSearchResults() {
    const input = document.getElementById("globalSearchInput");
    const box = document.getElementById("globalSearchResults");
    const q = (input.value || "").trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    const matches = SEARCH_CORPUS.filter((it) => {
      if (searchTypeFilter !== "all" && it.type !== searchTypeFilter) return false;
      if (!tokens.length) return true;
      return tokens.every((tok) => it.haystack.includes(tok));
    }).slice(0, 40);

    lastSearchResults = matches;
    if (searchSelectedIdx >= matches.length) searchSelectedIdx = 0;

    if (!matches.length) {
      box.innerHTML = `<div class="search-empty">Ничего не найдено по запросу «${esc(q)}»</div>`;
      return;
    }

    box.innerHTML = matches
      .map(
        (m, idx) => `
        <button type="button" class="search-res-item ${idx === searchSelectedIdx ? "active" : ""}" data-sidx="${idx}">
          <div class="search-res-main">
            <div class="search-res-title">${esc(m.title)}</div>
            <div class="search-res-sub">${esc(m.sub)}</div>
          </div>
          <span class="search-res-badge">${esc(m.badge)}</span>
        </button>
      `
      )
      .join("");

    box.querySelectorAll("[data-sidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.sidx);
        const item = lastSearchResults[idx];
        closeGlobalSearch();
        if (item) item.action();
      });
    });
  }

  function openGlobalSearch() {
    searchOpen = true;
    searchSelectedIdx = 0;
    document.getElementById("globalSearchBackdrop").classList.remove("hidden");
    document.getElementById("globalSearchModal").classList.remove("hidden");
    const inp = document.getElementById("globalSearchInput");
    inp.focus();
    inp.select();
    renderGlobalSearchResults();
  }

  function closeGlobalSearch() {
    searchOpen = false;
    document.getElementById("globalSearchBackdrop").classList.add("hidden");
    document.getElementById("globalSearchModal").classList.add("hidden");
  }

  // ==================== TOC DRAWER ====================
  function openToc() {
    const container = document.getElementById("drawerModules");
    container.innerHTML = "";
    MODULES.forEach((mod) => {
      const box = document.createElement("div");
      box.className = "mod-card";
      box.innerHTML = `
        <div style="padding:10px 14px; font-weight:700; font-size:13.5px; border-bottom:1px solid rgba(255,255,255,0.05);">
          <span style="font-family:var(--font-mono); color:var(--mint); margin-right:8px;">${esc(mod.num)}</span>${esc(mod.title)}
        </div>
        <div style="padding:6px; display:flex; flex-direction:column; gap:3px;"></div>
      `;
      const inner = box.lastElementChild;
      mod.lessons.forEach((l) => {
        const done = isLessonDone(l);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `step-nav-item ${l.id === state.currentLessonId ? "active" : ""}`;
        btn.innerHTML = `<span class="step-nav-num">${done ? "✓" : l.kind === "practice" ? ">_" : l.kind === "exam" ? "?" : "•"}</span><span>${esc(l.title)}</span>`;
        btn.addEventListener("click", () => openLesson(l.id));
        inner.appendChild(btn);
      });
      container.appendChild(box);
    });
    document.getElementById("tocDrawer").classList.remove("hidden");
    document.getElementById("tocBackdrop").classList.remove("hidden");
  }

  function closeToc() {
    document.getElementById("tocDrawer").classList.add("hidden");
    document.getElementById("tocBackdrop").classList.add("hidden");
  }

  // ==================== GLOBAL EVENTS ====================
  document.getElementById("brandBtn").addEventListener("click", () => switchTab("roadmap"));
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.getElementById("resumeBootcampBtn").addEventListener("click", () => switchTab("lesson"));
  document.getElementById("goPoligonBtn").addEventListener("click", () => switchTab("poligon"));
  document.getElementById("toggleAllModulesBtn").addEventListener("click", (e) => {
    if (expandedModules.size >= MODULES.length) {
      expandedModules.clear();
      e.target.textContent = "Раскрыть все модули";
    } else {
      MODULES.forEach((m) => expandedModules.add(m.id));
      e.target.textContent = "Свернуть все модули";
    }
    renderRoadmapHub();
  });

  document.getElementById("openTocHeaderBtn").addEventListener("click", openToc);
  document.getElementById("lessonTocBtn").addEventListener("click", openToc);
  document.getElementById("closeTocBtn").addEventListener("click", closeToc);
  document.getElementById("tocBackdrop").addEventListener("click", closeToc);
  document.getElementById("exportProgressBtn").addEventListener("click", () => window.BootcampStorage.exportJSON(state));
  document.getElementById("resetAllBtn").addEventListener("click", () => {
    if (confirm("Сбросить весь прогресс буткемпа?")) {
      state = window.BootcampStorage.resetAll();
      closeToc();
      switchTab("roadmap");
    }
  });

  document.getElementById("modeStepBtn").addEventListener("click", () => {
    state.viewMode = "step";
    save();
    renderActiveLesson();
  });
  document.getElementById("modeAllBtn").addEventListener("click", () => {
    state.viewMode = "all";
    save();
    renderActiveLesson();
  });

  document.getElementById("wideModeBtn").addEventListener("click", () => {
    theoryWideMode = !theoryWideMode;
    renderActiveLesson();
  });

  document.getElementById("toggleTheoryTermBtn").addEventListener("click", () => {
    theoryTermOpen = !theoryTermOpen;
    renderActiveLesson();
  });

  document.getElementById("poligonFilters").querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      poligonFilter = btn.dataset.filter;
      document.querySelectorAll("#poligonFilters .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
      renderPoligon();
    });
  });

  document.getElementById("interviewLevelPills").querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      interviewLevel = btn.dataset.level;
      document.querySelectorAll("#interviewLevelPills .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
      renderInterviews();
    });
  });

  document.getElementById("interviewSearch").addEventListener("input", (e) => {
    interviewQuery = e.target.value;
    renderInterviews();
  });

  document.getElementById("glossarySearch").addEventListener("input", (e) => {
    glossaryQuery = e.target.value;
    renderGlobalGlossary();
  });

  // Flashcards controls
  document.getElementById("cardsStatusPills").querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      cardStatusFilter = btn.dataset.cstatus;
      document.querySelectorAll("#cardsStatusPills .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
      cardIndex = 0;
      cardFlipped = false;
      renderFlashcards();
    });
  });
  document.getElementById("cardsShuffleBtn").addEventListener("click", () => {
    for (let i = cardOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardOrder[i], cardOrder[j]] = [cardOrder[j], cardOrder[i]];
    }
    cardIndex = 0;
    cardFlipped = false;
    renderFlashcards();
  });
  document.getElementById("cardsResetBtn").addEventListener("click", () => {
    if (confirm("Сбросить прогресс по всем карточкам?")) {
      state.flashcardStatus = {};
      save();
      updateGlobalCounters();
      cardIndex = 0;
      cardFlipped = false;
      renderFlashcards();
    }
  });

  // Cheatsheets search
  document.getElementById("cheatsheetSearch").addEventListener("input", (e) => {
    cheatsheetQuery = e.target.value;
    renderCheatsheets();
  });

  // Global search modal controls
  document.getElementById("globalSearchBtn").addEventListener("click", openGlobalSearch);
  document.getElementById("globalSearchBackdrop").addEventListener("click", closeGlobalSearch);
  document.getElementById("globalSearchInput").addEventListener("input", () => {
    searchSelectedIdx = 0;
    renderGlobalSearchResults();
  });
  document.getElementById("globalSearchFilters").querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      searchTypeFilter = btn.dataset.stype;
      document.querySelectorAll("#globalSearchFilters .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
      searchSelectedIdx = 0;
      renderGlobalSearchResults();
    });
  });

  document.getElementById("fullVmRebootBtn").addEventListener("click", () => {
    window.RealLinuxVM.reboot();
  });
  document.getElementById("vmQuickbar").querySelectorAll("[data-vmcmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.RealLinuxVM.sendCommand(btn.dataset.vmcmd);
    });
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    const isEditable = tag === "input" || tag === "textarea" || e.target?.isContentEditable || Boolean(e.target?.closest?.(".xterm"));

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (searchOpen) closeGlobalSearch();
      else openGlobalSearch();
      return;
    }

    if (e.key === "/" && !isEditable && !searchOpen) {
      e.preventDefault();
      openGlobalSearch();
      return;
    }

    if (e.key === "Escape") {
      if (searchOpen) closeGlobalSearch();
      closeToc();
      return;
    }

    if (searchOpen) {
      if (e.key === "ArrowDown" && lastSearchResults.length) {
        e.preventDefault();
        searchSelectedIdx = (searchSelectedIdx + 1) % lastSearchResults.length;
        renderGlobalSearchResults();
      } else if (e.key === "ArrowUp" && lastSearchResults.length) {
        e.preventDefault();
        searchSelectedIdx = (searchSelectedIdx - 1 + lastSearchResults.length) % lastSearchResults.length;
        renderGlobalSearchResults();
      } else if (e.key === "Enter" && lastSearchResults[searchSelectedIdx]) {
        e.preventDefault();
        const item = lastSearchResults[searchSelectedIdx];
        closeGlobalSearch();
        item.action();
      }
      return;
    }

    // Keyboard shortcuts on Flashcards tab
    if (state.activeTab === "cards" && !isEditable) {
      const list = getFilteredCards();
      if (!list.length) return;
      if (e.code === "Space") {
        e.preventDefault();
        cardFlipped = !cardFlipped;
        renderFlashcards();
      } else if (e.key === "ArrowRight") {
        cardIndex = (cardIndex + 1) % list.length;
        cardFlipped = false;
        renderFlashcards();
      } else if (e.key === "ArrowLeft") {
        cardIndex = (cardIndex - 1 + list.length) % list.length;
        cardFlipped = false;
        renderFlashcards();
      } else if (cardFlipped && (e.key === "1" || e.key === "2" || e.key === "3")) {
        const map = { "1": "again", "2": "hard", "3": "known" };
        rateCurrentCard(map[e.key]);
      }
    }
  });

  // Boot
  switchTab(state.activeTab || "roadmap");
})();
