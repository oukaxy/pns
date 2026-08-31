(function () {
  // If a step is already current, there's nothing to define — go there instead.
  if (Store.getCurrentStep()) {
    window.location.href = "index.html";
    return;
  }

  // Surface the most recent review as context, if one exists.
  const state = Store.getState();
  const lastReview = [...state.reviews].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )[0];
  if (lastReview) {
    const card = document.getElementById("lastReviewCard");
    card.hidden = false;
    const decisionLabel = {
      continue: "Continue",
      double_down: "Double down",
      pivot: "Pivot",
      pause: "Pause",
      abandon: "Abandon",
    }[lastReview.decision] || lastReview.decision;
    document.getElementById("lastReviewText").textContent =
      `${decisionLabel}. ${lastReview.whatLearned || lastReview.whatHappened}`;
  }

  function makeRow(container, placeholder) {
    const row = document.createElement("input");
    row.type = "text";
    row.placeholder = placeholder;
    container.appendChild(row);
    row.focus();
    return row;
  }

  const actionsList = document.getElementById("actionsList");
  const criteriaList = document.getElementById("criteriaList");

  document.getElementById("addActionBtn").addEventListener("click", () =>
    makeRow(actionsList, "e.g. Ship the first pricing test")
  );
  document.getElementById("addCriteriaBtn").addEventListener("click", () =>
    makeRow(criteriaList, "e.g. 10 paying users")
  );
  makeRow(criteriaList, "e.g. 10 paying users");

  function collectRows(container) {
    return Array.from(container.querySelectorAll("input"))
      .map((i) => i.value.trim())
      .filter(Boolean);
  }

  document.getElementById("createBtn").addEventListener("click", () => {
    const title = document.getElementById("title").value.trim();
    if (!title) {
      document.getElementById("title").focus();
      return;
    }
    Store.createStep({
      title,
      objective: document.getElementById("objective").value.trim(),
      why: document.getElementById("why").value.trim(),
      hypothesis: document.getElementById("hypothesis").value.trim(),
      actions: collectRows(actionsList),
      successCriteria: collectRows(criteriaList),
    });
    window.location.href = "index.html";
  });
})();
