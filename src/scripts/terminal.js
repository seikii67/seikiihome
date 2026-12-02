// Interactive ~/terminal shell inside the terminal window.
const root = document.querySelector("[data-terminal]");
if (root) initTerminal(root);

function initTerminal(el) {
  const log = el.querySelector("[data-term-log]");
  const form = el.querySelector("[data-term-form]");
  const input = el.querySelector("[data-term-input]");
  const info = JSON.parse(el.dataset.termInfo || "{}");
  const history = [];
  let hIdx = 0;

  const COMMANDS = [
    "help", "ls", "open", "cat", "whoami", "neofetch",
    "theme", "lang", "guide", "reset", "echo", "clear",
  ];

  function print(text, cls = "") {
    for (const line of String(text).split("\n")) {
      const p = document.createElement("p");
      p.className = cls ? `term__line ${cls}` : "term__line";
      p.textContent = line;
      log.append(p);
    }
    log.scrollTop = log.scrollHeight;
  }

  function runCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    history.push(trimmed);
    hIdx = history.length;
    print(`seiki@home:~$ ${trimmed}`, "term__line--cmd");

    const [cmd, ...args] = trimmed.split(/\s+/);
    const arg = args.join(" ");

    switch (cmd.toLowerCase()) {
      case "help":
        print([
          "commands:",
          "  ls [blog]       list desktop apps or blog posts",
          "  open <app>      open a window (e.g. open blog:hello-world)",
          "  cat <file>      read about.md | shelf.json | contact.json | blog/<slug>",
          "  whoami          about seiki",
          "  neofetch        system summary",
          "  theme [dark|light]  switch color theme",
          "  lang <en|ja|vi> switch site language",
          "  guide           open shortcut guide",
          "  reset           reset window positions",
          "  clear           clear terminal output",
        ].join("\n"));
        break;

      case "ls":
        if (arg === "blog" || arg === "~/blog") {
          const posts = info.posts || [];
          if (!posts.length) return print("(empty)", "term__line--dim");
          print(posts.map((p) => `${p.date} [${p.lang}] blog/${p.id} — ${p.title}`).join("\n"));
        } else {
          print((info.apps || []).map((a) => `./${a.id} (${a.label})`).join("  "));
        }
        break;

      case "open": {
        if (!arg) return print("usage: open <app> [slug]", "term__line--dim");
        const [rawApp, ...rest] = arg.split(/[:\s]+/);
        const sub = rest.join("-");
        const match = (info.apps || []).find((a) => a.id === rawApp || a.label === rawApp);
        if (!match) return print(`open: '${arg}' not found`, "term__line--err");
        document.dispatchEvent(new CustomEvent("seiki:open", { detail: { id: match.id, sub: sub || undefined, focus: true } }));
        print(sub ? `opened ~/${match.id}/${sub}` : `opened ~/${match.id}`);
        break;
      }

      case "cat": {
        if (!arg) return print("usage: cat <about.md|shelf.json|contact.json|blog/slug>", "term__line--dim");
        if (arg === "about.md" || arg === "about") {
          const prose = document.querySelector('[data-window="about"] .prose');
          print(prose ? prose.textContent.trim().replace(/\n{3,}/g, "\n\n") : "empty");
        } else if (arg === "shelf.json" || arg === "shelf") {
          print((info.shelf || []).join("\n"));
        } else if (arg === "contact.json" || arg === "contact") {
          print((info.contact || []).join("\n"));
        } else if (arg.startsWith("blog/")) {
          const slug = arg.slice(5).replace(/\.md$/, "");
          const article = document.querySelector(`[data-blog-post="${slug}"]`);
          print(article ? article.textContent.trim().replace(/\n{3,}/g, "\n\n") : `cat: ${arg}: no such post`, article ? "" : "term__line--err");
        } else {
          print(`cat: ${arg}: no such file`, "term__line--err");
        }
        break;
      }

      case "whoami":
        print("seiki (born 2007) — English major, languages, literature, & vibe coding.");
        break;

      case "neofetch": {
        const theme = document.documentElement.dataset.theme || "dark";
        print([
          "  ___ ___ _ _  _ _",
          " / __| -_| | |/ | |  seiki@seikiihome",
          " \\___|___|_|_|\\_|_|  ----------------",
          ` os:     seikiOS (Astro static shell)`,
          ` lang:   ${info.lang || "en"} (en / ja / vi)`,
          ` theme:  ${theme}`,
          ` apps:   ${(info.apps || []).length} mounted`,
          ` screen: ${window.innerWidth}x${window.innerHeight}`,
        ].join("\n"));
        break;
      }

      case "theme": {
        const mode = arg === "dark" || arg === "light" ? arg : undefined;
        document.dispatchEvent(new CustomEvent("seiki:set-theme", { detail: { theme: mode } }));
        print(`theme -> ${document.documentElement.dataset.theme}`);
        break;
      }

      case "lang": {
        const routes = { en: "/", ja: "/ja/", jp: "/ja/", vi: "/vi/" };
        if (!routes[arg]) return print("usage: lang <en|ja|vi>", "term__line--err");
        location.href = routes[arg];
        break;
      }

      case "guide":
        document.dispatchEvent(new CustomEvent("seiki:open-guide"));
        break;

      case "reset":
        document.dispatchEvent(new CustomEvent("seiki:reset-layout"));
        print("window layout reset");
        break;

      case "echo":
        print(arg);
        break;

      case "clear":
        log.replaceChildren();
        break;

      case "sudo":
        print("seiki is not in the sudoers file. nice try tho.", "term__line--dim");
        break;

      default:
        print(`sh: ${cmd}: command not found (try 'help')`, "term__line--err");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = "";
    runCommand(val);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      hIdx = Math.max(0, hIdx - 1);
      input.value = history[hIdx] || "";
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      hIdx = Math.min(history.length, hIdx + 1);
      input.value = history[hIdx] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.value.split(/\s+/);
      if (parts.length === 1) {
        const match = COMMANDS.find((c) => c.startsWith(parts[0]));
        if (match) input.value = match + " ";
      } else if (parts[0] === "open" && parts.length === 2) {
        if (parts[1].startsWith("blog:")) {
          const prefix = parts[1].slice(5);
          const match = (info.posts || []).find((p) => p.id.startsWith(prefix));
          if (match) input.value = `open blog:${match.id}`;
        } else {
          const match = (info.apps || []).find((a) => a.id.startsWith(parts[1]));
          if (match) input.value = `open ${match.id}`;
        }
      } else if (parts[0] === "cat" && parts.length === 2 && parts[1].startsWith("blog/")) {
        const prefix = parts[1].slice(5);
        const match = (info.posts || []).find((p) => p.id.startsWith(prefix));
        if (match) input.value = `cat blog/${match.id}`;
      }
    }
  });

  el.addEventListener("click", () => {
    if (!window.getSelection()?.toString()) input.focus();
  });
}
