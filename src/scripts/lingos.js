// ~/lingos: parallel-text explorer + word of the day. All client-side, no storage.
const day = Math.floor(Date.now() / 86400000);

// Word of the day: same word all day (by date), prev/next to browse.
document.querySelectorAll("[data-wotd]").forEach((box) => {
  let words = [];
  try { words = JSON.parse(box.dataset.words || "[]"); } catch { return; }
  if (!words.length) return;
  let i = day % words.length;
  const show = () => {
    const w = words[i];
    box.querySelector("[data-w]").textContent = w.w;
    box.querySelector("[data-r]").textContent = w.r || "";
    box.querySelector("[data-m]").textContent = w.m;
  };
  show();
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wotd-step]");
    if (!b) return;
    i = (i + Number(b.dataset.wotdStep) + words.length) % words.length;
    show();
  });
});

// Parallel texts: pick a passage, toggle languages, open notes.
document.querySelectorAll("[data-par]").forEach((root) => {
  root.addEventListener("click", (e) => {
    const pickBtn = e.target.closest("[data-par-pick]");
    if (pickBtn) {
      root.querySelectorAll("[data-par-pick]").forEach((b) => b.setAttribute("aria-pressed", String(b === pickBtn)));
      root.querySelectorAll("[data-par-panel]").forEach((p) => { p.hidden = p.dataset.parPanel !== pickBtn.dataset.parPick; });
      return;
    }
    const langBtn = e.target.closest("[data-par-lang]");
    if (langBtn) {
      const on = langBtn.getAttribute("aria-pressed") !== "true";
      // keep at least one language visible
      if (!on && root.querySelectorAll('[data-par-lang][aria-pressed="true"]').length === 1) return;
      langBtn.setAttribute("aria-pressed", String(on));
      root.classList.toggle(`hide-${langBtn.dataset.parLang}`, !on);
      return;
    }
    const noteBtn = e.target.closest("[data-par-note]");
    if (noteBtn) {
      const open = noteBtn.getAttribute("aria-expanded") !== "true";
      noteBtn.setAttribute("aria-expanded", String(open));
      noteBtn.nextElementSibling.hidden = !open;
    }
  });
});
