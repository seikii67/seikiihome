// Blog window interactions: #tag filtering, inline post reader, and ?open=blog:<slug> sync.
const root = document.querySelector("[data-blog]");
if (root) initBlog(root);

function initBlog(el) {
  const listView = el.querySelector("[data-blog-list]");
  const readerView = el.querySelector("[data-blog-reader]");
  const rows = [...el.querySelectorAll("[data-blog-row]")];
  const tagBtns = [...el.querySelectorAll("[data-blog-tag]")];
  const articles = [...el.querySelectorAll("[data-blog-post]")];
  const empty = el.querySelector("[data-blog-empty]");
  const backBtn = el.querySelector("[data-blog-back]");
  const permalink = el.querySelector("[data-blog-permalink]");
  const siteLang = el.dataset.siteLang || "en";
  let currentSlug = null;

  function setTag(tag) {
    let shown = 0;
    for (const btn of tagBtns) btn.setAttribute("aria-pressed", String(btn.dataset.blogTag === tag));
    for (const row of rows) {
      const tags = (row.dataset.tags || "").split(",").filter(Boolean);
      const match = tag === "all" || tags.includes(tag);
      row.hidden = !match;
      if (match) shown++;
    }
    if (empty) empty.hidden = shown > 0;
  }

  function syncUrl(slug) {
    const url = new URL(location.href);
    if (slug) url.searchParams.set("open", `blog:${slug}`);
    else if (url.searchParams.get("open")?.startsWith("blog:")) url.searchParams.set("open", "blog");
    history.replaceState(null, "", url);
  }

  function openPost(slug, updateUrl = true) {
    const target = articles.find((a) => a.dataset.blogPost === slug);
    if (!target) return false;
    currentSlug = slug;
    for (const art of articles) art.hidden = art !== target;
    if (permalink) {
      const suffix = siteLang !== "en" ? `?from=${siteLang}` : "";
      permalink.setAttribute("href", `/blog/${slug}${suffix}`);
    }
    if (listView) listView.hidden = true;
    if (readerView) readerView.hidden = false;
    el.closest(".window__body")?.scrollTo(0, 0);
    if (updateUrl) syncUrl(slug);
    return true;
  }

  function showList(updateUrl = true) {
    const prev = currentSlug;
    currentSlug = null;
    if (readerView) readerView.hidden = true;
    if (listView) listView.hidden = false;
    if (updateUrl) syncUrl(null);
    if (prev) el.querySelector(`[data-blog-open="${prev}"]`)?.focus({ preventScroll: true });
  }

  el.addEventListener("click", (e) => {
    const tagBtn = e.target.closest("[data-blog-tag]");
    if (tagBtn) return setTag(tagBtn.dataset.blogTag);
    const openBtn = e.target.closest("[data-blog-open]");
    if (openBtn) return openPost(openBtn.dataset.blogOpen, true);
    if (e.target.closest("[data-blog-back]")) showList(true);
  });

  document.addEventListener("seiki:open-blog", (e) => {
    const slug = e.detail?.slug;
    if (slug) openPost(slug, true);
    else showList(false);
  });

  const deepOpen = new URLSearchParams(location.search).get("open");
  if (deepOpen) {
    const blogToken = deepOpen.split(",").map((x) => x.trim()).find((x) => x.startsWith("blog:"));
    if (blogToken) openPost(blogToken.slice(5), false);
  }
}
