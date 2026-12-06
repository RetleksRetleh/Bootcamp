// Persistent storage with export/import backup support
window.BootcampStorage = (() => {
  const KEY = "devops_bootcamp_pro_v2";

  const DEFAULT_STATE = {
    activeTab: "roadmap", // "roadmap" | "lesson" | "poligon" | "interviews"
    currentLessonId: "m01-l01-start",
    currentStepIndex: 0,
    viewMode: "step", // "step" | "all"
    sidebarCollapsed: false,
    completedSteps: {},     // { [lessonId]: number[] }
    completedLessons: {},   // { [lessonId]: true }
    labChecksPassed: {},    // { [labId]: boolean }
    examScores: {},         // { [lessonId]: { score, total, passed, answers } }
    poligonSolved: {},      // { [incidentId]: true }
    interviewStatus: {},    // { [qId]: "known" | "review" }
    flashcardStatus: {},    // { [cardId]: "known" | "hard" | "again" }
    quizState: {},          // { [quizKey]: { selected, correct } }
    manualVideoDone: {},    // { [lessonId]: true }
    careerSimState: {}      // { [simId]: any }
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return { ...cloneDefault(), ...parsed };
    } catch {
      return cloneDefault();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function exportJSON(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "devops-bootcamp-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function resetAll() {
    const fresh = cloneDefault();
    save(fresh);
    return fresh;
  }

  return { load, save, exportJSON, resetAll, cloneDefault };
})();
