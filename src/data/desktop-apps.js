// One entry = one desktop icon + one window. Labels come from src/i18n/*.json ("app.<id>").
// glyph is shown as [glyph]. w/h = default window size. hidden: true = not shown yet.
export const apps = [
  { id: "about", glyph: "me", accent: "var(--accent-pink)" },
  { id: "shelf", glyph: "▤", accent: "var(--accent-lemon)", w: 520, h: 340 },
  { id: "lingos", glyph: "あA", accent: "var(--accent-blue)", w: 520, h: 380 },
  { id: "blog", glyph: "✎", accent: "var(--accent-pink)", w: 560, h: 420 },
  { id: "contact", glyph: "✉", accent: "var(--accent-blue)" },
  { id: "terminal", glyph: ">_", accent: "var(--accent-lemon)", w: 540, h: 360 },
  { id: "projects", glyph: "◆", accent: "var(--accent-lemon)", hidden: true },
];
