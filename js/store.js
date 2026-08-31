/**
 * store.js — Personal Navigation System
 * Single source of truth for data. One JS object in memory,
 * synced manually to localStorage. No framework, no build step.
 *
 * Data model (see PRD section 24):
 *   Goal          — the North Star
 *   CurrentState  — latest snapshot of reality
 *   Step          — a hypothesis being tested (current | completed | paused | abandoned)
 *   Action        — a checklist item inside a step
 *   SuccessCriteria — a checklist item inside a step
 *   Review        — the reflection recorded when a step is completed
 */

const STORAGE_KEY = "pns.v1";

/** @typedef {"current"|"completed"|"paused"|"abandoned"} StepStatus */
/** @typedef {"continue"|"double_down"|"pivot"|"pause"|"abandon"} Decision */

const Store = (() => {
  /** @type {{goal:object|null, currentState:object|null, steps:object[], reviews:object[], settings:object}} */
  let state = null;

  function uid() {
    return (
      Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
    );
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function emptyState() {
    return {
      goal: null,
      currentState: null,
      steps: [],
      reviews: [],
      settings: { theme: "light" },
    };
  }

  function load() {
    if (state) return state;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      state = raw ? JSON.parse(raw) : emptyState();
      // guard against partially-shaped data from older versions
      state.goal = state.goal || null;
      state.currentState = state.currentState || null;
      state.steps = state.steps || [];
      state.reviews = state.reviews || [];
      state.settings = state.settings || { theme: "light" };
    } catch (e) {
      console.error("PNS: failed to load state, starting fresh", e);
      state = emptyState();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("PNS: failed to save state", e);
    }
    return state;
  }

  function getState() {
    return load();
  }

  function hasStarted() {
    const s = load();
    return Boolean(s.goal && s.currentState && s.steps.length > 0);
  }

  // ---- Goal (North Star) ----

  function setGoal({ title, description, definition }) {
    const s = load();
    const ts = nowISO();
    s.goal = {
      id: s.goal?.id || uid(),
      title: title.trim(),
      description: (description || "").trim(),
      definition: (definition || "").trim(),
      createdAt: s.goal?.createdAt || ts,
      updatedAt: ts,
    };
    save();
    return s.goal;
  }

  function getGoal() {
    return load().goal;
  }

  // ---- Current State ----

  function setCurrentState(partial) {
    const s = load();
    s.currentState = {
      id: s.currentState?.id || uid(),
      date: nowISO(),
      income: partial.income ?? s.currentState?.income,
      expenses: partial.expenses ?? s.currentState?.expenses,
      savings: partial.savings ?? s.currentState?.savings,
      businessRevenue: partial.businessRevenue ?? s.currentState?.businessRevenue,
      investmentAssets: partial.investmentAssets ?? s.currentState?.investmentAssets,
      currentFocus: partial.currentFocus ?? s.currentState?.currentFocus ?? "",
      activeProjects: partial.activeProjects ?? s.currentState?.activeProjects ?? [],
      notes: partial.notes ?? s.currentState?.notes ?? "",
    };
    save();
    return s.currentState;
  }

  function getCurrentState() {
    return load().currentState;
  }

  // ---- Steps ----

  function getSteps() {
    return load().steps;
  }

  function getCurrentStep() {
    return load().steps.find((st) => st.status === "current") || null;
  }

  function getStepById(id) {
    return load().steps.find((st) => st.id === id) || null;
  }

  /**
   * Creates a new step and makes it the current step.
   * There is only ever one "current" step at a time.
   */
  function createStep({ title, objective, why, hypothesis, actions, successCriteria }) {
    const s = load();
    const ts = nowISO();
    const step = {
      id: uid(),
      title: title.trim(),
      objective: (objective || "").trim(),
      why: (why || "").trim(),
      hypothesis: (hypothesis || "").trim(),
      actions: (actions || []).map((t) => ({ id: uid(), title: t, completed: false })),
      successCriteria: (successCriteria || []).map((t) => ({ id: uid(), title: t, completed: false })),
      status: "current",
      startedAt: ts,
      completedAt: null,
      reviewId: null,
    };
    s.steps.push(step);
    save();
    return step;
  }

  function toggleAction(stepId, actionId) {
    const step = getStepById(stepId);
    if (!step) return null;
    const action = step.actions.find((a) => a.id === actionId);
    if (action) action.completed = !action.completed;
    save();
    return step;
  }

  function toggleSuccessCriteria(stepId, criteriaId) {
    const step = getStepById(stepId);
    if (!step) return null;
    const c = step.successCriteria.find((c) => c.id === criteriaId);
    if (c) c.completed = !c.completed;
    save();
    return step;
  }

  /** Marks a step's final status once its review + decision are recorded. */
  function finalizeStep(stepId, status) {
    const step = getStepById(stepId);
    if (!step) return null;
    step.status = status;
    step.completedAt = nowISO();
    save();
    return step;
  }

  // ---- Reviews ----

  function createReview({ stepId, whatHappened, whatWorked, whatFailed, whatLearned, whatChanged, decision }) {
    const s = load();
    const review = {
      id: uid(),
      stepId,
      whatHappened: (whatHappened || "").trim(),
      whatWorked: (whatWorked || "").trim(),
      whatFailed: (whatFailed || "").trim(),
      whatLearned: (whatLearned || "").trim(),
      whatChanged: (whatChanged || "").trim(),
      decision,
      createdAt: nowISO(),
    };
    s.reviews.push(review);

    const statusByDecision = {
      continue: "completed",
      double_down: "completed",
      pivot: "completed",
      pause: "paused",
      abandon: "abandoned",
    };
    const step = getStepById(stepId);
    if (step) {
      step.reviewId = review.id;
    }
    save();
    finalizeStep(stepId, statusByDecision[decision] || "completed");
    return review;
  }

  function getReviewByStepId(stepId) {
    return load().reviews.find((r) => r.stepId === stepId) || null;
  }

  function getReviewById(id) {
    return load().reviews.find((r) => r.id === id) || null;
  }

  // ---- Journey (derived) ----

  /** Chronological list of steps, oldest first, as they actually happened. */
  function getJourney() {
    const steps = [...load().steps].sort(
      (a, b) => new Date(a.startedAt) - new Date(b.startedAt)
    );
    return steps;
  }

  // ---- Settings ----

  function getSettings() {
    return load().settings;
  }

  function setTheme(theme) {
    const s = load();
    s.settings.theme = theme;
    save();
    applyTheme();
    return s.settings;
  }

  function applyTheme() {
    const theme = load().settings.theme || "light";
    document.documentElement.setAttribute("data-theme", theme);
  }

  // ---- Backup / restore ----

  function exportJSON() {
    return JSON.stringify(load(), null, 2);
  }

  function importJSON(json) {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== "object") throw new Error("Invalid file");
    state = {
      goal: parsed.goal || null,
      currentState: parsed.currentState || null,
      steps: parsed.steps || [],
      reviews: parsed.reviews || [],
      settings: parsed.settings || { theme: "light" },
    };
    save();
    return state;
  }

  function resetAll() {
    state = emptyState();
    save();
    return state;
  }

  // ---- Formatting helpers ----

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function formatMoney(n) {
    if (n === undefined || n === null || n === "") return "—";
    const num = Number(n);
    if (Number.isNaN(num)) return "—";
    return num.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  return {
    getState,
    hasStarted,
    setGoal,
    getGoal,
    setCurrentState,
    getCurrentState,
    getSteps,
    getCurrentStep,
    getStepById,
    createStep,
    toggleAction,
    toggleSuccessCriteria,
    finalizeStep,
    createReview,
    getReviewByStepId,
    getReviewById,
    getJourney,
    getSettings,
    setTheme,
    applyTheme,
    exportJSON,
    importJSON,
    resetAll,
    formatDate,
    formatMoney,
    uid,
    nowISO,
  };
})();

// Apply saved theme as early as possible on every page.
Store.applyTheme();

// Offline support — safe no-op if unsupported or served from file://.
if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
