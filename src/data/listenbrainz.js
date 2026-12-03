// Build-time ListenBrainz top albums (public stats endpoint, no key). Any failure returns [].
// RANGE options: this_week, this_month, this_year, week, month, quarter, year, half_yearly, all_time.
const RANGE = "all_time";

export async function getTopAlbums(user, count = 30) {
  if (!user) return [];
  try {
    const res = await fetch(
      `https://api.listenbrainz.org/1/stats/user/${encodeURIComponent(user)}/release-groups?range=${RANGE}&count=${count}`,
      { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10000) }
    );
    if (res.status !== 200) return []; // 204 = stats not calculated yet (new account)
    const json = await res.json();
    return (json?.payload?.release_groups ?? []).map((r) => ({
      title: `${r.release_group_name} — ${r.artist_name}`,
      url: r.release_group_mbid ? `https://musicbrainz.org/release-group/${r.release_group_mbid}` : undefined,
      cover: r.caa_release_mbid && r.caa_id ? `https://coverartarchive.org/release/${r.caa_release_mbid}/${r.caa_id}-250.jpg` : undefined,
      note: `${r.listen_count} plays`,
    }));
  } catch {
    return [];
  }
}
