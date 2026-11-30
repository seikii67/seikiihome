// UI text lives in en.json / ja.json. Missing Japanese keys fall back to English.
import en from "./en.json";
import ja from "./ja.json";
const dict = { en, ja };
export const t = (lang, key) => dict[lang]?.[key] ?? en[key] ?? key;
export const other = (lang) => (lang === "ja" ? "en" : "ja");
export const home = (lang) => (lang === "ja" ? "/ja/" : "/");
