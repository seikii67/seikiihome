const KEY = "seikiiuogh:theme";
const root = document.documentElement;
const btn = document.querySelector("[data-theme-toggle]");
const mq = matchMedia("(prefers-color-scheme: dark)");
const current = () => root.dataset.theme || (mq.matches ? "dark" : "light");
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

function paint() {
  const dark = current() === "dark";
  btn.textContent = dark ? "☀" : "☾";
  btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

if (btn) {
  btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch {}
    paint();
  });
  // No saved choice: follow the system setting live.
  mq.addEventListener("change", () => {
    if (!saved()) { root.dataset.theme = mq.matches ? "dark" : "light"; paint(); }
  });
  paint();
}
