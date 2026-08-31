(function () {
  const goal = Store.getGoal();
  const currentState = Store.getCurrentState();

  if (goal) {
    document.getElementById("goalTitle").value = goal.title || "";
    document.getElementById("goalDefinition").value = goal.definition || "";
  }
  if (currentState) {
    document.getElementById("focus").value = currentState.currentFocus || "";
    document.getElementById("projects").value = (currentState.activeProjects || []).join(", ");
    document.getElementById("income").value = currentState.income ?? "";
    document.getElementById("expenses").value = currentState.expenses ?? "";
    document.getElementById("savings").value = currentState.savings ?? "";
    document.getElementById("notes").value = currentState.notes || "";
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("is-visible");
    setTimeout(() => t.classList.remove("is-visible"), 1800);
  }

  document.getElementById("saveGoalBtn").addEventListener("click", () => {
    const title = document.getElementById("goalTitle").value.trim();
    if (!title) {
      document.getElementById("goalTitle").focus();
      return;
    }
    Store.setGoal({
      title,
      definition: document.getElementById("goalDefinition").value.trim(),
    });
    showToast("North Star saved");
  });

  document.getElementById("saveStateBtn").addEventListener("click", () => {
    Store.setCurrentState({
      currentFocus: document.getElementById("focus").value.trim(),
      activeProjects: document
        .getElementById("projects")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      income: numOrUndefined("income"),
      expenses: numOrUndefined("expenses"),
      savings: numOrUndefined("savings"),
      notes: document.getElementById("notes").value.trim(),
    });
    showToast("Current state updated");
  });

  function numOrUndefined(id) {
    const v = document.getElementById(id).value;
    return v === "" ? undefined : Number(v);
  }

  // Appearance
  const theme = Store.getSettings().theme || "light";
  updateThemeButtons(theme);
  document.getElementById("lightBtn").addEventListener("click", () => {
    Store.setTheme("light");
    updateThemeButtons("light");
  });
  document.getElementById("darkBtn").addEventListener("click", () => {
    Store.setTheme("dark");
    updateThemeButtons("dark");
  });
  function updateThemeButtons(active) {
    document.getElementById("lightBtn").style.opacity = active === "light" ? "1" : "0.5";
    document.getElementById("darkBtn").style.opacity = active === "dark" ? "1" : "0.5";
  }

  // Backup / restore
  document.getElementById("exportBtn").addEventListener("click", () => {
    const json = Store.exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pns-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  const importFile = document.getElementById("importFile");
  document.getElementById("importBtn").addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", () => {
    const file = importFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        Store.importJSON(reader.result);
        showToast("Data restored");
        setTimeout(() => window.location.reload(), 700);
      } catch (e) {
        alert("Couldn't read that file. Make sure it's a Personal Navigation System backup.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    if (!confirm("This erases your North Star, steps, and reviews from this device. This can't be undone. Continue?")) return;
    Store.resetAll();
    window.location.href = "index.html";
  });
})();
