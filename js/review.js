(function () {
  const params = new URLSearchParams(window.location.search);
  const stepId = params.get("stepId");
  const step = stepId ? Store.getStepById(stepId) : null;

  const notFound = document.getElementById("notFound");
  const content = document.getElementById("content");

  if (!step) {
    notFound.hidden = false;
    return;
  }

  // Already reviewed — reviews are not meant to be redone.
  const existing = Store.getReviewByStepId(step.id);
  if (existing) {
    window.location.href = "journey.html";
    return;
  }

  content.hidden = false;
  document.getElementById("stepTitle").textContent = step.title;
  document.getElementById("backLink").href = "step.html";

  let selectedDecision = null;
  const submitBtn = document.getElementById("submitBtn");
  const pills = document.querySelectorAll(".decision-pill");

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("is-selected"));
      pill.classList.add("is-selected");
      selectedDecision = pill.dataset.value;
      submitBtn.disabled = false;
    });
  });

  submitBtn.addEventListener("click", () => {
    if (!selectedDecision) return;
    const whatHappened = document.getElementById("whatHappened").value.trim();
    if (!whatHappened) {
      document.getElementById("whatHappened").focus();
      return;
    }

    Store.createReview({
      stepId: step.id,
      whatHappened,
      whatWorked: document.getElementById("whatWorked").value.trim(),
      whatFailed: document.getElementById("whatFailed").value.trim(),
      whatLearned: document.getElementById("whatLearned").value.trim(),
      whatChanged: document.getElementById("whatChanged").value.trim(),
      decision: selectedDecision,
    });

    window.location.href = "next-step.html";
  });
})();
