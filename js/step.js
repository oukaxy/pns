(function () {
  const step = Store.getCurrentStep();
  const notFound = document.getElementById("notFound");
  const content = document.getElementById("content");

  if (!step) {
    notFound.hidden = false;
    return;
  }
  content.hidden = false;

  const statusLabel = { current: "Current step" }[step.status] || "Step";
  document.getElementById("stepEyebrow").textContent = statusLabel;
  document.getElementById("title").textContent = step.title;
  document.getElementById("startedAt").textContent = "Started " + Store.formatDate(step.startedAt);

  document.getElementById("objective").textContent = step.objective || "—";

  const whyBlock = document.getElementById("whyBlock");
  if (step.why) document.getElementById("why").textContent = step.why;
  else whyBlock.hidden = true;

  const hypBlock = document.getElementById("hypothesisBlock");
  if (step.hypothesis) document.getElementById("hypothesis").textContent = step.hypothesis;
  else hypBlock.hidden = true;

  renderChecklist(document.getElementById("actionsChecklist"), step.actions, (id) => {
    Store.toggleAction(step.id, id);
    location.reload();
  });
  document.getElementById("actionsBlock").hidden = step.actions.length === 0;

  renderChecklist(document.getElementById("criteriaChecklist"), step.successCriteria, (id) => {
    Store.toggleSuccessCriteria(step.id, id);
    location.reload();
  });
  document.getElementById("criteriaBlock").hidden = step.successCriteria.length === 0;

  document.getElementById("completeBtn").addEventListener("click", () => {
    window.location.href = "review.html?stepId=" + encodeURIComponent(step.id);
  });

  function renderChecklist(container, items, onToggle) {
    container.innerHTML = "";
    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "checkitem" + (item.completed ? " is-done" : "");
      row.innerHTML = `
        <span class="checkitem__box">
          <svg viewBox="0 0 12 12" fill="none"><path d="M2 6.2L4.6 9L10 3" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <span class="checkitem__label"></span>
      `;
      row.querySelector(".checkitem__label").textContent = item.title;
      row.addEventListener("click", () => onToggle(item.id));
      container.appendChild(row);
    });
  }
})();
