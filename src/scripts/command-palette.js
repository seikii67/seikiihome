// Quick launcher / command palette triggered by Ctrl+K (Cmd+K) or taskbar start button.
const backdrop = document.querySelector('[data-modal="launcher"]');

if (backdrop) initLauncher(backdrop);

function initLauncher(el) {
  const input = el.querySelector("[data-launcher-input]");
  const items = [...el.querySelectorAll(".launcher__item")];
  const empty = el.querySelector("[data-launcher-empty]");
  let visible = items;
  let idx = 0;
  let returnFocus = null;

  function renderActive() {
    items.forEach((btn) => btn.classList.remove("is-selected"));
    const cur = visible[idx];
    if (cur) {
      cur.classList.add("is-selected");
      cur.setAttribute("aria-selected", "true");
      cur.scrollIntoView({ block: "nearest" });
    }
    items.forEach((btn) => {
      if (btn !== cur) btn.setAttribute("aria-selected", "false");
    });
  }

  function filter(q) {
    const query = q.trim().toLowerCase();
    visible = [];
    for (const btn of items) {
      const hay = (btn.dataset.keywords || btn.textContent || "").toLowerCase();
      const match = !query || hay.includes(query);
      btn.parentElement.hidden = !match;
      if (match) visible.push(btn);
    }
    if (empty) empty.hidden = visible.length > 0;
    idx = 0;
    renderActive();
  }

  function openLauncher() {
    const guide = document.querySelector('[data-modal="guide"]');
    if (guide && !guide.hidden) guide.hidden = true;
    if (!el.hidden) return;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.hidden = false;
    input.value = "";
    filter("");
    input.focus({ preventScroll: true });
  }

  function closeLauncher(restore = true) {
    if (el.hidden) return;
    el.hidden = true;
    if (restore) returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  }

  function run(btn) {
    if (!btn) return;
    const { cmd, arg, sub } = btn.dataset;
    closeLauncher(false);
    if (cmd === "open") document.dispatchEvent(new CustomEvent("seiki:open", { detail: { id: arg, sub, focus: true } }));
    else if (cmd === "theme") document.dispatchEvent(new CustomEvent("seiki:set-theme"));
    else if (cmd === "guide") document.dispatchEvent(new CustomEvent("seiki:open-guide"));
    else if (cmd === "reset") document.dispatchEvent(new CustomEvent("seiki:reset-layout"));
    else if (cmd === "nav" && arg) location.href = arg;
  }

  input.addEventListener("input", () => filter(input.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && visible.length) {
      e.preventDefault();
      idx = (idx + 1) % visible.length;
      renderActive();
    } else if (e.key === "ArrowUp" && visible.length) {
      e.preventDefault();
      idx = (idx - 1 + visible.length) % visible.length;
      renderActive();
    } else if (e.key === "Enter" && visible[idx]) {
      e.preventDefault();
      run(visible[idx]);
    }
  });

  items.forEach((btn, i) => {
    btn.addEventListener("pointerenter", () => {
      const pos = visible.indexOf(btn);
      if (pos !== -1) { idx = pos; renderActive(); }
    });
    btn.addEventListener("click", () => run(btn));
  });

  el.addEventListener("click", (e) => {
    if (e.target === el) closeLauncher(true);
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-launcher-toggle]")) {
      if (el.hidden) openLauncher();
      else closeLauncher(true);
    }
  });

  document.addEventListener("seiki:open-launcher", openLauncher);

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (el.hidden) openLauncher();
      else closeLauncher(true);
      return;
    }
    if (e.key === "Escape" && !el.hidden) {
      e.preventDefault();
      closeLauncher(true);
    }
  });
}
