// Vanilla window manager: open, close, minimize, maximize, drag, resize,
// stacking order, and saved layout. Mobile uses full-screen CSS instead.
const KEY = "seikiiuogh:desktop:v1";
const MIN_W = 280, MIN_H = 180;
const desk = document.querySelector("[data-desktop]");
const taskbar = document.querySelector("[data-tasks]");
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

if (desk && taskbar) init();

function init() {
  const mobile = matchMedia("(max-width: 700px)");
  const wins = new Map([...desk.querySelectorAll("[data-window]")].map((el) => [el.dataset.window, el]));
  const ids = [...wins.keys()];
  const state = load();
  let zTop = Math.max(10, ...Object.values(state.windows).map((s) => (isNum(s.z) ? s.z : 0)));
  let active = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw !== null) {
        const s = JSON.parse(raw);
        if (s && s.v === 1 && s.windows && typeof s.windows === "object") {
          for (const id of Object.keys(s.windows)) if (!wins.has(id)) delete s.windows[id]; // outdated ids
          return s;
        }
      }
    } catch {}
    return { v: 1, windows: wins.has("about") ? { about: { open: true } } : {} };
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  function normalize(id) {
    const el = wins.get(id);
    const s = (state.windows[id] ??= {});
    const b = desk.getBoundingClientRect();
    const i = ids.indexOf(id);
    s.w = clamp(isNum(s.w) ? s.w : +el.dataset.w, MIN_W, b.width);
    s.h = clamp(isNum(s.h) ? s.h : +el.dataset.h, MIN_H, b.height);
    s.x = clamp(isNum(s.x) ? s.x : 120 + i * 28, 0, Math.max(0, b.width - s.w));
    s.y = clamp(isNum(s.y) ? s.y : 24 + i * 28, 0, Math.max(0, b.height - s.h));
    s.z = isNum(s.z) ? s.z : 10;
    s.open = !!s.open; s.min = !!s.min; s.max = !!s.max;
    return s;
  }

  function render(id) {
    const el = wins.get(id), s = normalize(id);
    Object.assign(el.style, { left: s.x + "px", top: s.y + "px", width: s.w + "px", height: s.h + "px", zIndex: s.z });
    el.hidden = !s.open || s.min;
    el.classList.toggle("is-max", s.max);
    el.classList.toggle("is-active", active === id);
    let btn = taskbar.querySelector(`[data-task="${id}"]`);
    if (s.open && !btn) btn = addTask(id);
    if (!s.open && btn) { btn.remove(); btn = null; }
    if (btn) {
      btn.classList.toggle("is-active", active === id && !s.min);
      btn.classList.toggle("is-min", s.min);
    }
  }
  const renderAll = () => ids.forEach(render);

  function addTask(id) {
    const el = wins.get(id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "task";
    btn.dataset.task = id;
    btn.textContent = el.querySelector("h2").textContent;
    btn.style.setProperty("--win-accent", el.style.getPropertyValue("--win-accent"));
    btn.addEventListener("click", () => {
      const s = state.windows[id];
      if (s.min) open(id);
      else if (active === id) minimize(id);
      else focus(id);
    });
    taskbar.append(btn);
    return btn;
  }

  function focus(id) {
    active = id;
    state.windows[id].z = ++zTop;
    renderAll(); save();
  }
  function pickNext() {
    const open = ids.filter((i) => state.windows[i]?.open && !state.windows[i].min);
    active = open.sort((a, b) => state.windows[b].z - state.windows[a].z)[0] ?? null;
  }
  function open(id, moveFocus = false) {
    if (!wins.has(id)) return;
    const s = normalize(id);
    s.open = true; s.min = false;
    focus(id);
    if (moveFocus) {
      const win = wins.get(id);
      const target = win?.querySelector("[data-autofocus]") || win;
      target?.focus({ preventScroll: true });
    }
  }
  function close(id) {
    if (!wins.has(id)) return;
    const el = wins.get(id);
    const hadFocus = el && el.contains(document.activeElement);
    const s = state.windows[id]; s.open = false; s.min = false;
    pickNext(); renderAll(); save();
    if (id === "blog") {
      const url = new URL(location.href);
      if (url.searchParams.get("open")?.startsWith("blog")) {
        url.searchParams.delete("open");
        history.replaceState(null, "", url);
      }
    }
    if (hadFocus) {
      if (active) wins.get(active)?.focus({ preventScroll: true });
      else document.querySelector(`[data-open="${id}"]`)?.focus({ preventScroll: true });
    }
  }
  function resetLayout() {
    state.windows = wins.has("about") ? { about: { open: true } } : {};
    zTop = 10;
    pickNext(); renderAll(); save();
  }
  function minimize(id) {
    state.windows[id].min = true;
    pickNext(); renderAll(); save();
  }
  function toggleMax(id) {
    const s = state.windows[id]; s.max = !s.max;
    focus(id);
  }

  document.addEventListener("click", (e) => {
    const icon = e.target.closest("[data-open]");
    if (icon) return open(icon.dataset.open, true);
    const act = e.target.closest("[data-action]");
    const win = act?.closest("[data-window]");
    if (!win) return;
    const id = win.dataset.window;
    if (act.dataset.action === "close") close(id);
    if (act.dataset.action === "minimize") minimize(id);
    if (act.dataset.action === "maximize") toggleMax(id);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.querySelector("[data-modal]:not([hidden])") && active && state.windows[active]?.open && !state.windows[active].min) {
      close(active);
    }
  });

  document.addEventListener("seiki:open", (e) => {
    const { id, sub, focus: moveFocus = true } = e.detail || {};
    open(id, moveFocus);
    if (id === "blog" && sub) document.dispatchEvent(new CustomEvent("seiki:open-blog", { detail: { slug: sub } }));
  });
  document.addEventListener("seiki:close", (e) => close(e.detail?.id));
  document.addEventListener("seiki:reset-layout", resetLayout);

  desk.addEventListener("dblclick", (e) => {
    if (mobile.matches) return;
    // Pointer capture (used for dragging) retargets the event to the window, so find the title bar by position.
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const title = hit?.closest(".window__title");
    if (title && !hit.closest("button")) toggleMax(title.closest("[data-window]").dataset.window);
  });

  desk.addEventListener("pointerdown", (e) => {
    const win = e.target.closest("[data-window]");
    if (!win || e.button > 0) return;
    const id = win.dataset.window, s = state.windows[id];
    if (active !== id) focus(id);
    if (mobile.matches || s.max) return;
    const resizing = !!e.target.closest(".window__resize");
    const dragging = !resizing && e.target.closest(".window__title") && !e.target.closest("button");
    if (!resizing && !dragging) return;

    const sx = e.clientX, sy = e.clientY, o = { x: s.x, y: s.y, w: s.w, h: s.h };
    win.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const b = desk.getBoundingClientRect();
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (resizing) {
        s.w = clamp(o.w + dx, MIN_W, b.width - s.x);
        s.h = clamp(o.h + dy, MIN_H, b.height - s.y);
      } else {
        s.x = clamp(o.x + dx, 0, b.width - s.w);
        s.y = clamp(o.y + dy, 0, b.height - s.h);
      }
      render(id);
    };
    const end = () => {
      win.removeEventListener("pointermove", move);
      win.removeEventListener("pointerup", end);
      win.removeEventListener("pointercancel", end);
      save();
    };
    win.addEventListener("pointermove", move);
    win.addEventListener("pointerup", end);
    win.addEventListener("pointercancel", end);
  });

  // Middle-click a taskbar tab or a window's title bar to close that window.
  document.addEventListener("mousedown", (e) => {
    if (e.button === 1 && e.target.closest(".task, .window__title")) e.preventDefault(); // no autoscroll
  });
  document.addEventListener("auxclick", (e) => {
    if (e.button !== 1) return;
    const id = e.target.closest(".task")?.dataset.task ?? e.target.closest(".window__title")?.closest("[data-window]")?.dataset.window;
    if (id) { e.preventDefault(); close(id); }
  });

  window.addEventListener("resize", renderAll); // keep windows inside the screen

  const deepOpen = new URLSearchParams(location.search).get("open");
  let pendingBlogSlug = null;
  if (deepOpen) {
    for (const token of deepOpen.split(",").map((x) => x.trim())) {
      const [id, sub] = token.split(":");
      if (wins.has(id)) {
        const s = normalize(id);
        s.open = true; s.min = false; s.z = ++zTop;
        if (id === "blog" && sub) pendingBlogSlug = sub;
      }
    }
  }

  pickNext();
  renderAll();
  if (pendingBlogSlug) document.dispatchEvent(new CustomEvent("seiki:open-blog", { detail: { slug: pendingBlogSlug } }));

  const clock = document.querySelector("[data-clock]");
  const tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); };
  tick();
  setInterval(tick, 30000);
}
