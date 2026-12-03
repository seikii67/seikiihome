# seikiihome: project state

Update this file after each work session. Upload it to the Claude Project's knowledge.

## Overview
- Personal website "seikiihome" (formerly seikiiuogh): a terminal-style desktop. Icons open floating windows.
- Owner: Seki. University English major, studies Japanese. Beginner-level web dev. Windows 11, VS Code, PowerShell.
- Original spec: the Master Website Specification (also in project knowledge).
- Seki wants a running site first; personal-taste tweaks come later.

## Stack and deploy
- Astro (static), vanilla JS, Markdown content, no frameworks, no trackers, $0 budget.
- Code on GitHub (account seikii67, branch main). Hosting: Cloudflare Workers static assets via Workers Builds.
- Config: `wrangler.jsonc` with `assets.directory = ./dist`. Build `npx astro build`, deploy `npx wrangler deploy`.
- Deploy = from `C:\Users\seiki\Documents\seikiiuogh`: `git add .`, `git commit -m "..."`, `git push`. Cloudflare rebuilds automatically.

## Design rules
- DARK IS THE MASTER DESIGN. Light mode is only a color swap (tokens in `src/styles/theme.css`). Never add light-only structure or rules elsewhere.
- Dark: black desktop, white text, softer gray windows. Light: sage-green desktop, cream windows.
- Terminal look: `[−] [□] [×]` buttons, `~/title` window titles, `./label` icon labels, icon glyph shown as `[glyph]`.
- Radius 6px, 1px borders, no shadows, no decorative animation, reduced-motion respected.
- Unfilled content shows `coming soon~~~`.

## File map (src/)
- `styles/`: theme.css (all colors/sizes), global, desktop, windows, sections, mobile
- `data/`: desktop-apps.js (one line per icon), contact.json, shelf.json (tabs + own entries), anilist.js + vndb.js + listenbrainz.js (build-time AniList / VNDB / ListenBrainz fetch), lingos.json (parallel texts + words of the day), blog.js, icons.js, about.en/ja/vi.md
- `i18n/`: en.json, ja.json, vi.json, index.js
- `components/Desktop/`: Desktop, DesktopIcon, Window, Taskbar. `components/sections/`: About, Shelf, Lingos, Contact
- `scripts/`: window-manager.js (drag, resize, min/max/close, saved layout, middle-click closes, double-click titlebar maximizes), tabs.js (← / → switch tabs in the active window, not while typing), lingos.js, blog.js, terminal.js, command-palette.js, theme-toggle.js
- `pages/`: index (en), ja/index, vi/index. `public/images/pfp.jpg` is the profile picture.

## Current windows
- about: profile picture, `## me`, things I'm into, where I'm headed (draft text, edit about.en.md)
- shelf: tabs books / manga / anime / vn / games / music. vn pulls the whole VNDB list (`u371111`) at build time (covers flagged sexual/violent are hidden); games links to Backloggd (backloggd.com/u/seikii/, no API, hand-picked entries only). Cover grid from `shelf.json` entries (`title, url?, cover?, note?`); anime also pulls AniList (`Seikii69`) at build time. Link buttons to Loreful, MangaBaka, AniList. music shows ListenBrainz top albums (user `seikii`, all time, 30 covers). Scrobbling: Web Scrobbler on Windows, Pano Scrobbler on Android, both to ListenBrainz + Last.fm; the tab is empty until scrobbles exist
- lingos: tabs parallel / jp / en / zh / vi. parallel = side-by-side texts (Bashō haiku, idioms, untranslatables) with toggle-able languages and [note] explanations; jp/en/zh/vi = word of the day (prev/next). Edit `lingos.json`
- blog: Astro content collection (`src/content/blog/*.md`), `?open=blog:<slug>` deep links, `/blog/<slug>/` pages, Ctrl+K and terminal integration
- projects: hidden. Removed: now, notes, links
- contact: facebook, discord, x, github, pinterest. linkedin shows `ask me` (link removed on purpose). Email is coming soon.
- Languages: en `/`, jp `/ja/`, vi `/vi/`. Taskbar switch shows `en jp vi`, plus theme toggle and clock.

## Decisions
- Shelf covers: real covers wanted (not yet built). Shelf categories: books, manga, anime (movies/TV and games not on the shelf yet).
- English UI first. Japanese and Vietnamese menus are translated; their content is mostly placeholder.
- Never put API keys in the repo (it is public and the site is client-visible). VNDB public lists need no key.
- Priority sections: shelf, lingos (japanese/english), then blog (blog and first lingos version done).
- Favicon: the 青春 image on a white rounded tile (`public/favicon.png`, `favicon.ico`, `apple-touch-icon.png`). `favicon.svg` is no longer used.

## Workflow notes
- The assistant delivers a zip of changed files. Copy `src` (and `public` if included) into the project, choose Replace, run `npm run dev`, test, commit, push.
- A zip cannot delete files: any file to remove is listed and must be deleted by hand.
- Run commands from the project folder, not `C:\Windows\System32`. VS Code's built-in terminal starts in the right place.
- Past bug: a stray `src/styles/light-skin.css` gave light mode a different structure. It was removed; keep it gone.

## Next
- Shelf: add real entries and covers (books, manga, music, games), AniList manga. Lingos: more passages and words. Blog: table of contents, rss.xml. Real about.ja / about.vi text. Search (Pagefind), timeline, progress tracker.
- Docs: README.md, PROJECT_GUIDE.md, DESIGN_SYSTEM.md, AI_INSTRUCTIONS.md.
