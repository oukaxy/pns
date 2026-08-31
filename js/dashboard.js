(function () {
  const goal = Store.getGoal();
  const currentState = Store.getCurrentState();
  const steps = Store.getSteps();
  const currentStep = Store.getCurrentStep();

  const emptyEl = document.getElementById("emptyState");
  const dashEl = document.getElementById("dashboard");
  const awaitingEl = document.getElementById("awaitingNext");

  if (!goal || !currentState || steps.length === 0) {
    emptyEl.hidden = false;
    return;
  }

  document.getElementById("topbarStar").innerHTML =
    `North Star — <strong>${escapeHtml(goal.title)}</strong>`;

  if (!currentStep) {
    awaitingEl.hidden = false;
    return;
  }

  dashEl.hidden = false;

  // Ladder
  const completedCount = steps.filter((s) => s.status !== "current").length;
  Ladder.render(document.getElementById("ladderSvg"), {
    completedCount,
    currentTitle: currentStep.title,
    goalTitle: goal.title,
  });

  // Current step card
  document.getElementById("stepTitle").textContent = currentStep.title;
  document.getElementById("stepObjective").textContent = currentStep.objective || "";

  const totalChecks = currentStep.actions.length + currentStep.successCriteria.length;
  const doneChecks =
    currentStep.actions.filter((a) => a.completed).length +
    currentStep.successCriteria.filter((c) => c.completed).length;
  const pct = totalChecks ? Math.round((doneChecks / totalChecks) * 100) : 0;
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressLabel").textContent = totalChecks
    ? `${doneChecks} of ${totalChecks} complete`
    : "No actions defined yet";

  // Next action — the single most useful thing to surface: first
  // unfinished action, or if none, the first unfinished success criterion.
  const nextAction =
    currentStep.actions.find((a) => !a.completed) ||
    currentStep.successCriteria.find((c) => !c.completed);
  const nextActionText = document.getElementById("nextActionText");
  const doThisBtn = document.getElementById("doThisBtn");
  if (nextAction) {
    nextActionText.textContent = nextAction.title;
    doThisBtn.textContent = "Do this";
  } else {
    nextActionText.textContent = "Every action and success criterion is checked off. Time to review this step.";
    doThisBtn.textContent = "View step";
  }

  // Current state summary
  const stateList = document.getElementById("stateList");
  const rows = [
    ["Focus", currentState.currentFocus || "—"],
    ["Active projects", (currentState.activeProjects || []).join(", ") || "—"],
    ["Income", currentState.income !== undefined && currentState.income !== "" ? Store.formatMoney(currentState.income) : "—"],
    ["Savings", currentState.savings !== undefined && currentState.savings !== "" ? Store.formatMoney(currentState.savings) : "—"],
  ];
  stateList.innerHTML = rows
    .map(
      ([k, v]) =>
        `<div style="display:flex; justify-content:space-between; gap:12px; font-size:14px;">
           <dt class="muted">${escapeHtml(k)}</dt>
           <dd style="margin:0; text-align:right;">${escapeHtml(String(v))}</dd>
         </div>`
    )
    .join("");

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str ?? "";
    return d.innerHTML;
  }
})();
