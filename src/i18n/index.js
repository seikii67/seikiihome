// UI text lives in en.json / ja.json / vi.json. Missing keys fall back to English.
import en from "./en.json";
import ja from "./ja.json";
import vi from "./vi.json";
const dict = { en, ja, vi };
export const langs = [
  { code: "en", label: "en", path: "/" },
  { code: "ja", label: "jp", path: "/ja/" },
  { code: "vi", label: "vi", path: "/vi/" },
];
export const t = (lang, key) => dict[lang]?.[key] ?? en[key] ?? key;
