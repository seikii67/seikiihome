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
  const tab = e.target.closest("[data-tab]");
  const root = tab?.closest("[data-tabs]");
  if (!root) return;

  const tabs = [...root.querySelectorAll("[data-tab]")];
  const idx = tabs.indexOf(tab);
  if (idx === -1) return;

  let nextIdx = -1;
  if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
  else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
  else if (e.key === "Home") nextIdx = 0;
  else if (e.key === "End") nextIdx = tabs.length - 1;
  if (nextIdx === -1) return;

  e.preventDefault();
  activate(root, tabs[nextIdx]);
  tabs[nextIdx].focus();
});
