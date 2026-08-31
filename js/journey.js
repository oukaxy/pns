(function () {
  const journey = Store.getJourney();
  const goal = Store.getGoal();
  const timeline = document.getElementById("timeline");

  if (journey.length === 0) {
    document.getElementById("emptyJourney").hidden = false;
    return;
  }

  const statusMeta = {
    completed: { icon: "✓", label: "Completed" },
    current: { icon: "●", label: "In progress" },
    paused: { icon: "❚❚", label: "Paused" },
    abandoned: { icon: "✕", label: "Abandoned" },
  };

  journey.forEach((step) => {
    const meta = statusMeta[step.status] || statusMeta.completed;
    const item = document.createElement("div");
    item.className = `tl-item ${step.status === "completed" ? "done" : step.status}`;

    const review = Store.getReviewByStepId(step.id);
    const dateRange = step.completedAt
      ? `${Store.formatDate(step.startedAt)} – ${Store.formatDate(step.completedAt)}`
      : `Started ${Store.formatDate(step.startedAt)}`;

    const inner = document.createElement("div");
    inner.innerHTML = `
      <div class="tl-marker"></div>
      <div class="tl-title">${escapeHtml(step.title)}</div>
      <div class="tl-meta">${meta.label} · ${dateRange}</div>
      ${review ? `<p class="small soft" style="margin-top:6px; max-width:44ch;">${escapeHtml(review.whatLearned || "")}</p>` : ""}
    `;

    if (step.status !== "current") {
      const link = document.createElement("a");
      link.className = "tl-link";
      link.href = "step-history.html?stepId=" + encodeURIComponent(step.id);
      link.appendChild(inner);
      item.appendChild(link);
    } else {
      item.appendChild(inner);
    }

    timeline.appendChild(item);
  });

  // Future — deliberately unknown
  const future = document.createElement("div");
  future.className = "tl-item";
  future.innerHTML = `
    <div class="tl-marker" style="border-style:dashed;"></div>
    <div class="tl-future">Unknown — decided after the next review</div>
  `;
  timeline.appendChild(future);

  // Goal
  const goalItem = document.createElement("div");
  goalItem.className = "tl-item";
  goalItem.style.paddingBottom = "0";
  goalItem.innerHTML = `
    <div class="tl-marker" style="border-color: var(--ink); background:transparent;"></div>
    <div class="tl-goal">🏁 ${escapeHtml(goal?.title || "North Star")}</div>
  `;
  timeline.appendChild(goalItem);

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str ?? "";
    return d.innerHTML;
  }
})();
