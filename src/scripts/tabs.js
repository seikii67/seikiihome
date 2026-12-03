// Generic tabs: any [data-tabs] block with [data-tab] buttons and [data-panel] panels.
function activate(root, tab) {
  const id = tab.dataset.tab;
  root.querySelectorAll("[data-tab]").forEach((t) => {
    const selected = t === tab;
    t.setAttribute("aria-selected", String(selected));
    t.tabIndex = selected ? 0 : -1;
  });
  root.querySelectorAll("[data-panel]").forEach((p) => {
    p.hidden = p.dataset.panel !== id;
  });
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-tab]");
  const root = tab?.closest("[data-tabs]");
  if (root) activate(root, tab);
});

document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const isArrow = e.key === "ArrowRight" || e.key === "ArrowLeft";
  const isEdge = e.key === "Home" || e.key === "End";
  if (!isArrow && !isEdge) return;

  // Focused on a tab: normal tab-list behaviour (Home/End too).
  // Elsewhere: only ← / →, aimed at the active window; never while typing or when a modal is open.
  const onTab = e.target.closest?.("[data-tab]");
  let root = onTab?.closest("[data-tabs]");
  if (!root) {
    if (!isArrow) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("[data-modal]:not([hidden])")) return;
    const win = e.target.closest?.("[data-window]") ?? document.querySelector(".window.is-active");
    root = win?.querySelector("[data-tabs]");
  }
  if (!root) return;

  const tabs = [...root.querySelectorAll("[data-tab]")];
  const current = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
  const idx = onTab ? tabs.indexOf(onTab) : Math.max(current, 0);
  if (idx === -1) return;

  let next;
  if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
  else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
  else next = e.key === "Home" ? 0 : tabs.length - 1;

  e.preventDefault();
  activate(root, tabs[next]);
  if (onTab) tabs[next].focus();
});
