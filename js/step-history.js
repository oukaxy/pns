(function () {
  const params = new URLSearchParams(window.location.search);
  const stepId = params.get("stepId");
  const step = stepId ? Store.getStepById(stepId) : null;

  if (!step) {
    document.getElementById("notFound").hidden = false;
    return;
  }
  document.getElementById("content").hidden = false;

  const statusLabel = {
    completed: "Completed step",
    paused: "Paused step",
    abandoned: "Abandoned step",
    current: "Current step",
  };
  document.getElementById("statusLabel").textContent = statusLabel[step.status] || "Step";
  document.getElementById("title").textContent = step.title;
  document.getElementById("dates").textContent = step.completedAt
    ? `${Store.formatDate(step.startedAt)} – ${Store.formatDate(step.completedAt)}`
    : `Started ${Store.formatDate(step.startedAt)}`;

  if (step.objective) document.getElementById("objective").textContent = step.objective;
  else document.getElementById("objectiveBlock").hidden = true;

  if (step.why) document.getElementById("why").textContent = step.why;
  else document.getElementById("whyBlock").hidden = true;

  const review = Store.getReviewByStepId(step.id);
  if (review) {
    document.getElementById("reviewSection").hidden = false;
    const fields = [
      ["What happened", review.whatHappened],
      ["What worked", review.whatWorked],
      ["What failed", review.whatFailed],
      ["What was learned", review.whatLearned],
      ["What changed", review.whatChanged],
    ].filter(([, v]) => v);

    const container = document.getElementById("reviewFields");
    container.innerHTML = fields
      .map(
        ([label, val]) =>
          `<div><div class="label">${escapeHtml(label)}</div><p class="soft">${escapeHtml(val)}</p></div>`
      )
      .join("");

    const decisionLabel = {
      continue: "Continue — same course, no change",
      double_down: "Double down — this is working",
      pivot: "Pivot — changed direction",
      pause: "Paused — not now, not never",
      abandon: "Abandoned — path closed, information gained",
    }[review.decision] || review.decision;
    document.getElementById("decision").textContent = decisionLabel;
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str ?? "";
    return d.innerHTML;
  }
})();
