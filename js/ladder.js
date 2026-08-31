/**
 * ladder.js — renders the staircase visual.
 *
 * Philosophy (PRD §6, §18): only the current position, the current step,
 * one open "next" step, and the North Star are ever shown as concrete.
 * Everything further out is drawn as unknown, on purpose.
 */

const Ladder = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.appendChild(c);
    return node;
  }

  function textEl(x, y, str, attrs = {}) {
    const t = el("text", { x, y, ...attrs });
    t.textContent = str;
    return t;
  }

  function truncate(str, n) {
    if (!str) return "";
    return str.length > n ? str.slice(0, n - 1).trimEnd() + "…" : str;
  }

  /**
   * @param {SVGSVGElement} svg
   * @param {{completedCount:number, currentTitle:string|null, goalTitle:string}} data
   */
  function render(svg, { completedCount = 0, currentTitle, goalTitle }) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 340 300");
    svg.setAttribute("preserveAspectRatio", "xMidYMax meet");

    const cssVar = (name) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    const colInk = cssVar("--ink") || "#1C1B19";
    const colPath = cssVar("--path") || "#4B5D46";
    const colDim = cssVar("--path-dim") || "#B7BDA9";
    const colSignal = cssVar("--signal") || "#A9752E";
    const colMuted = cssVar("--muted") || "#948C7E";
    const colLine = cssVar("--line") || "#D9D3C6";

    // Four treads ascending left -> right. Tread 0 = furthest past, tread 2 = current, tread 3 = unknown.
    const treads = [
      { x: 28, y: 256 },
      { x: 96, y: 208 },
      { x: 172, y: 152 },
      { x: 252, y: 88 },
    ];
    const treadW = 58;
    const goal = { x: 296, y: 40 };

    const group = el("g", {});

    // baseline
    group.appendChild(
      el("line", {
        x1: 10, y1: 276, x2: 330, y2: 276,
        stroke: colLine, "stroke-width": 1,
      })
    );

    // staircase path (treads + risers), drawn as one continuous stroke
    let d = `M ${treads[0].x - 20} ${treads[0].y}`;
    treads.forEach((t, i) => {
      d += ` L ${t.x} ${t.y}`;
      const next = treads[i + 1];
      if (next) d += ` L ${t.x} ${next.y}`;
    });
    d += ` L ${treads[3].x} ${goal.y + 12} L ${goal.x} ${goal.y + 12}`;

    // solid portion up through current step; dashed portion beyond
    const solidUpTo = 2; // index of current tread
    let solidD = `M ${treads[0].x - 20} ${treads[0].y}`;
    for (let i = 0; i <= solidUpTo; i++) {
      solidD += ` L ${treads[i].x} ${treads[i].y}`;
      if (i < solidUpTo) solidD += ` L ${treads[i].x} ${treads[i + 1].y}`;
    }
    let dashedD = `M ${treads[solidUpTo].x} ${treads[solidUpTo].y} L ${treads[solidUpTo].x} ${treads[3].y} L ${treads[3].x} ${treads[3].y} L ${treads[3].x} ${goal.y + 12} L ${goal.x} ${goal.y + 12}`;

    group.appendChild(
      el("path", { d: solidD, fill: "none", stroke: colPath, "stroke-width": 2, "stroke-linecap": "round" })
    );
    group.appendChild(
      el("path", {
        d: dashedD, fill: "none", stroke: colDim, "stroke-width": 2,
        "stroke-linecap": "round", "stroke-dasharray": "1 7",
      })
    );

    // tread 0: past (only if there is history)
    if (completedCount > 0) {
      const t = treads[0];
      group.appendChild(el("circle", { cx: t.x, cy: t.y - 9, r: 7, fill: colPath }));
      const check = el("path", {
        d: `M ${t.x - 3} ${t.y - 9} l 2.2 2.5 l 4 -5`,
        stroke: cssVar("--bg-raised") || "#F5F3EE",
        "stroke-width": 1.6, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round",
      });
      group.appendChild(check);
      if (completedCount > 1) {
        group.appendChild(
          textEl(t.x, t.y - 22, `+${completedCount - 1} earlier`, {
            "text-anchor": "middle", "font-size": "9.5", fill: colMuted, "font-family": "var(--sans)",
          })
        );
      }
    }

    // tread 2: current
    {
      const t = treads[2];
      group.appendChild(el("circle", { cx: t.x, cy: t.y - 9, r: 9, fill: colSignal, class: "ladder-pulse" }));
      group.appendChild(
        textEl(t.x, t.y - 27, "you are here", {
          "text-anchor": "middle", "font-size": "10", fill: colMuted, "font-family": "var(--sans)",
        })
      );
      const label = truncate(currentTitle || "Untitled step", 20);
      group.appendChild(
        textEl(t.x, t.y - 40, label, {
          "text-anchor": "middle", "font-size": "13", fill: colInk, "font-family": "var(--serif)",
        })
      );
    }

    // tread 3: unknown
    {
      const t = treads[3];
      group.appendChild(
        el("circle", { cx: t.x, cy: t.y - 9, r: 8, fill: "none", stroke: colDim, "stroke-width": 1.4, "stroke-dasharray": "2 3" })
      );
      group.appendChild(
        textEl(t.x, t.y - 5.5, "?", { "text-anchor": "middle", "font-size": "11", fill: colDim, "font-family": "var(--serif)" })
      );
    }

    // goal platform
    {
      group.appendChild(
        el("rect", {
          x: goal.x - 44, y: goal.y - 22, width: 88, height: 30, rx: 2,
          fill: "none", stroke: colInk, "stroke-width": 1.2,
        })
      );
      group.appendChild(
        textEl(goal.x, goal.y - 3, truncate(goalTitle || "North Star", 14), {
          "text-anchor": "middle", "font-size": "11.5", fill: colInk, "font-family": "var(--serif)",
        })
      );
    }

    svg.appendChild(group);
  }

  return { render };
})();
