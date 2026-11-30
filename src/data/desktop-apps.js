// One entry = one desktop icon + one window.
// To add an icon: copy a line, change id/label/glyph. To remove: delete the line.
// accent = title bar color (uses colors from theme.css).
export const apps = [
  { id: "about", label: "about", glyph: "♡", accent: "var(--accent-pink)" },
  { id: "blog", label: "blog", glyph: "✎", accent: "var(--accent-blue)" },
  { id: "notes", label: "notes", glyph: "✦", accent: "var(--accent-lemon)" },
  { id: "japanese", label: "japanese", glyph: "あ", accent: "var(--accent-pink)" },
  { id: "english", label: "english", glyph: "Aa", accent: "var(--accent-blue)" },
  { id: "bookshelf", label: "bookshelf", glyph: "▤", accent: "var(--accent-lemon)" },
  { id: "projects", label: "projects", glyph: "◆", accent: "var(--accent-pink)" },
  { id: "links", label: "links", glyph: "☍", accent: "var(--accent-blue)" },
  { id: "contact", label: "contact", glyph: "✉", accent: "var(--accent-lemon)" },
];
