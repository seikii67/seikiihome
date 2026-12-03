// Build-time VNDB list fetch (public API, no key needed; the list must be public). Any failure returns [].
// Covers flagged sexual/violent by VNDB voters are hidden (title tile shown instead). Raise the limits to relax.
const MAX_SEXUAL = 0.5;
const MAX_VIOLENCE = 1;
const BLACKLIST = 6; // VNDB's built-in "Blacklist" label is never shown

export async function getVNs(user, limit = 500) {
  if (!user) return [];
  const out = [];
  try {
    for (let page = 1; out.length < limit; page++) {
      const res = await fetch("https://api.vndb.org/kana/ulist", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          user,
          fields: "id, vote, labels.id, labels.label, vn.title, vn.alttitle, vn.image.thumbnail, vn.image.sexual, vn.image.violence",
          sort: "lastmod",
          reverse: true,
          results: 100,
          page,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) break;
      const json = await res.json();
      for (const e of json.results ?? []) {
        if ((e.labels ?? []).some((l) => l.id === BLACKLIST)) continue;
        const img = e.vn?.image;
        const safe = img?.thumbnail && (img.sexual ?? 2) < MAX_SEXUAL && (img.violence ?? 2) < MAX_VIOLENCE;
        const labels = (e.labels ?? []).map((l) => l.label.toLowerCase()).filter((l) => l !== "voted");
        out.push({
          title: e.vn?.title ?? e.id,
          url: `https://vndb.org/${e.id}`,
          cover: safe ? img.thumbnail : undefined,
          note: [...labels, e.vote ? `${e.vote / 10}/10` : ""].filter(Boolean).join(" · "),
        });
      }
      if (!json.more) break;
    }
  } catch {
    /* keep whatever was fetched */
  }
  return out.slice(0, limit);
}
