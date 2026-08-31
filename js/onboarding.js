(function () {
  const partGoal = document.getElementById("partGoal");
  const partState = document.getElementById("partState");
  const partStep = document.getElementById("partStep");
  const indicator = document.getElementById("stepIndicator");

  function show(part, n) {
    [partGoal, partState, partStep].forEach((p) => (p.hidden = true));
    part.hidden = false;
    indicator.textContent = `Step ${n} of 3`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("toStateBtn").addEventListener("click", () => {
    const title = document.getElementById("goalTitle").value.trim();
    if (!title) {
      document.getElementById("goalTitle").focus();
      return;
    }
    show(partState, 2);
  });

  document.getElementById("toGoalBtn").addEventListener("click", () => show(partGoal, 1));
  document.getElementById("toState2Btn").addEventListener("click", () => show(partState, 2));

  document.getElementById("toStepBtn").addEventListener("click", () => show(partStep, 3));

  // ---- dynamic action / success-criteria rows ----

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
    makeRow(actionsList, "e.g. Interview 5 potential users")
  );
  document.getElementById("addCriteriaBtn").addEventListener("click", () =>
    makeRow(criteriaList, "e.g. Willingness to pay")
  );

  // seed with one empty row each
  makeRow(actionsList, "e.g. Interview 5 potential users");
  makeRow(criteriaList, "e.g. Willingness to pay");

  function collectRows(container) {
    return Array.from(container.querySelectorAll("input"))
      .map((i) => i.value.trim())
      .filter(Boolean);
  }

  document.getElementById("finishBtn").addEventListener("click", () => {
    const stepTitle = document.getElementById("stepTitle").value.trim();
    if (!stepTitle) {
      document.getElementById("stepTitle").focus();
      return;
    }

    Store.setGoal({
      title: document.getElementById("goalTitle").value.trim(),
      definition: document.getElementById("goalDefinition").value.trim(),
    });

    Store.setCurrentState({
      currentFocus: document.getElementById("focus").value.trim(),
      activeProjects: document
        .getElementById("projects")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      income: numOrUndefined("income"),
      savings: numOrUndefined("savings"),
      notes: document.getElementById("stateNotes").value.trim(),
    });

    Store.createStep({
      title: stepTitle,
      objective: document.getElementById("stepObjective").value.trim(),
      why: document.getElementById("stepWhy").value.trim(),
      hypothesis: document.getElementById("stepHypothesis").value.trim(),
      actions: collectRows(actionsList),
      successCriteria: collectRows(criteriaList),
    });

    window.location.href = "index.html";
  });

  function numOrUndefined(id) {
    const v = document.getElementById(id).value;
    return v === "" ? undefined : Number(v);
  }
})();
