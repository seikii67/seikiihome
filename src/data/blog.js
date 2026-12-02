import { getCollection } from "astro:content";

export async function getPublishedPosts() {
  const posts = await getCollection("blog", (entry) => !entry.data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export function getAllTags(posts) {
  return [...new Set(posts.flatMap((p) => p.data.tags))].sort();
}
