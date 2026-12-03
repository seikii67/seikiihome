// Build-time AniList fetch (runs once per build, not in the browser). Any failure returns [].
const QUERY = `query($u:String){MediaListCollection(userName:$u,type:ANIME,status_in:[COMPLETED,CURRENT],sort:UPDATED_TIME_DESC){lists{entries{score(format:POINT_10) status media{siteUrl title{romaji english} coverImage{large}}}}}}`;

export async function getAnime(user, limit = 24) {
  if (!user) return [];
  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { u: user } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const entries = (json?.data?.MediaListCollection?.lists ?? []).flatMap((l) => l.entries ?? []);
    return entries.slice(0, limit).map((e) => ({
      title: e.media.title.english || e.media.title.romaji,
      url: e.media.siteUrl,
      cover: e.media.coverImage?.large,
      note: [e.status === "CURRENT" ? "watching" : "", e.score ? `${e.score}/10` : ""].filter(Boolean).join(" · "),
    }));
  } catch {
    return [];
  }
}
