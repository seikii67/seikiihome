// One entry = one desktop icon + one window. Labels come from src/i18n/*.json ("app.<id>").
// To add an icon: copy a line, add "app.<id>" to both i18n files. hidden: true = not shown yet.
export const apps = [
  { id: "about", glyph: "♡", accent: "var(--accent-pink)" },
  { id: "now", glyph: "★", accent: "var(--accent-blue)" },
  { id: "shelf", glyph: "▤", accent: "var(--accent-lemon)" },
  { id: "japanese", glyph: "あ", accent: "var(--accent-pink)" },
  { id: "english", glyph: "Aa", accent: "var(--accent-blue)" },
  { id: "blog", glyph: "✎", accent: "var(--accent-lemon)" },
  { id: "notes", glyph: "✦", accent: "var(--accent-pink)" },
  { id: "links", glyph: "☍", accent: "var(--accent-blue)" },
  { id: "contact", glyph: "✉", accent: "var(--accent-lemon)" },
  { id: "projects", glyph: "◆", accent: "var(--accent-pink)", hidden: true },
];
