// Onboarding shortcut guide for new guests, with a persistent skip option and '?' hotkey.
const KEY = "seikiiuogh:guide:v1";
const backdrop = document.querySelector('[data-modal="guide"]');

if (backdrop) initGuide(backdrop);

function initGuide(el) {
  const skipBtn = el.querySelector("[data-guide-skip]");
  const launcherBtn = el.querySelector("[data-guide-launcher]");
  const closeBtn = el.querySelector("[data-guide-close]");
  const dialog = el.querySelector('[role="dialog"]');
  let returnFocus = null;

  const isSeen = () => {
    try { return localStorage.getItem(KEY) !== null; } catch { return true; }
  };
  const markSeen = () => {
    try { localStorage.setItem(KEY, "1"); } catch {}
  };

  function openGuide() {
    if (!el.hidden) return;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.hidden = false;
    (skipBtn || closeBtn || dialog)?.focus({ preventScroll: true });
  }

  function closeGuide(mark = true) {
    if (el.hidden) return;
    if (mark) markSeen();
    el.hidden = true;
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  }

  skipBtn?.addEventListener("click", () => closeGuide(true));
  closeBtn?.addEventListener("click", () => closeGuide(true));
  launcherBtn?.addEventListener("click", () => {
    closeGuide(true);
    document.dispatchEvent(new CustomEvent("seiki:open-launcher"));
  });

  el.addEventListener("click", (e) => {
    if (e.target === el) closeGuide(true);
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-guide-toggle]")) {
      if (el.hidden) openGuide();
      else closeGuide(true);
    }
  });

  document.addEventListener("seiki:open-guide", openGuide);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !el.hidden) {
      e.preventDefault();
      closeGuide(true);
      return;
    }
    if (
      e.key === "?" &&
      !e.ctrlKey && !e.metaKey && !e.altKey &&
      !e.target.closest("input, textarea, select, [contenteditable]")
    ) {
      e.preventDefault();
      if (el.hidden) openGuide();
      else closeGuide(true);
    }
  });

  // Show automatically on a guest's first visit unless they skipped or deep-linked to an app.
  const hasDeepLink = new URLSearchParams(location.search).has("open");
  if (!isSeen() && !hasDeepLink) openGuide();
}
