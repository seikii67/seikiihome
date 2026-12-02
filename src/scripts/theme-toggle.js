const KEY = "seikiiuogh:theme";
const root = document.documentElement;
const btn = document.querySelector("[data-theme-toggle]");
const mq = matchMedia("(prefers-color-scheme: dark)");
const current = () => root.dataset.theme || (mq.matches ? "dark" : "light");
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

function paint() {
  const dark = current() === "dark";
  btn.textContent = dark ? "☀" : "☾";
  const label = dark ? btn.dataset.labelLight || "Switch to light mode" : btn.dataset.labelDark || "Switch to dark mode";
  btn.setAttribute("aria-label", label);
}

function applyTheme(mode) {
  const next = mode === "dark" || mode === "light" ? mode : (current() === "dark" ? "light" : "dark");
  root.dataset.theme = next;
  try { localStorage.setItem(KEY, next); } catch {}
  paint();
  return next;
}

if (btn) {
  btn.addEventListener("click", () => applyTheme());
  document.addEventListener("seiki:set-theme", (e) => applyTheme(e.detail?.theme));
  // No saved choice: follow the system setting live.
  mq.addEventListener("change", () => {
    if (!saved()) { root.dataset.theme = mq.matches ? "dark" : "light"; paint(); }
  });
  paint();
}
