// Generic tabs: any [data-tabs] block with [data-tab] buttons and [data-panel] panels.
document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-tab]");
  const root = tab?.closest("[data-tabs]");
  if (!root) return;
  root.querySelectorAll("[data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
  root.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
});
