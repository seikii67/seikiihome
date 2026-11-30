const root = document.documentElement;
const btn = document.querySelector("[data-theme-toggle]");
const mq = matchMedia("(prefers-color-scheme: dark)");
const current = () => root.dataset.theme || (mq.matches ? "dark" : "light");

function paint() {
  const dark = current() === "dark";
  btn.textContent = dark ? "☀" : "☾";
  btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

if (btn) {
  btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("seikiiuogh:theme", next); } catch {}
    paint();
  });
  mq.addEventListener("change", paint);
  paint();
}
