/* Shared code for the public pages: content loading, theme, menu, nav, footer, Markdown and posts.
   Used by index.html (alongside main.js), blog.html and life.html. */
window.Site = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^\s*(javascript|data|vbscript):/i.test(u) ? "#" : u);

  // Inside the admin's preview pane, content comes from the unsaved draft instead of content.json.
  const preview = (() => { try { return window.parent !== window && !!window.parent.__SITE_PREVIEW; } catch (e) { return false; } })();

  async function load() {
    if (preview) return window.parent.__SITE_PREVIEW;
    const r = await fetch("/home/content.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  function fail() {
    document.querySelector("main").innerHTML = '<p style="padding:48px 0">Could not load home/content.json. If you opened this file directly, run a local server instead (see README).</p>';
  }

  /* ---------- Theme & mobile menu (blog/life pages; index.html has its own in main.js) ---------- */
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  function theme() {
    const root = document.documentElement, saved = store.get("theme");
    if (saved) root.dataset.theme = saved;
    else if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
    $("themeBtn").addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next; store.set("theme", next);
    });
  }
  function menu() {
    const nav = $("nav");
    $("menuBtn").addEventListener("click", () => $("menuBtn").setAttribute("aria-expanded", nav.classList.toggle("open")));
    nav.addEventListener("click", (e) => { if (e.target.tagName === "A") nav.classList.remove("open"); });
  }

  /* ---------- Posts ---------- */
  const slug = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u3400-\u9fff]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  // All posts visitors may see (drafts too inside the admin preview), newest first, each with a unique id for its URL.
  function posts(S) {
    const used = new Set();
    return (S.posts || []).filter(Boolean).map((x) => {
      let id = slug(x.slug) || slug(x.title) || slug(x.date) || "post";
      for (let n = 2, base = id; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      return { ...x, id };
    }).filter((x) => preview || !x.hidden)
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }
  function fmtDate(d) {
    const m = String(d || "").match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/);
    if (!m) return esc(d || "");
    const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1)));
    return dt.toLocaleDateString("en-GB", m[3] ? { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }
                                               : { month: "short", year: "numeric", timeZone: "UTC" });
  }
  const plain = (s) => String(s || "").replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/^\s*([-*+]|\d+[.)])\s+/gm, " ").replace(/(^|\s)-{3,}(?=\s|$)/g, " ").replace(/[#>*_`~|]+/g, " ").replace(/\s+/g, " ").trim();
  function excerpt(s, n = 180) { const t = plain(s); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; }
  function readMin(s) {
    const t = plain(s), cjk = (t.match(/[\u3400-\u9fff]/g) || []).length;
    const words = t.replace(/[\u3400-\u9fff]/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220 + cjk / 400));
  }

  /* ---------- Markdown (a small, safe subset: everything is escaped first) ---------- */
  function inline(raw) {
    return String(raw ?? "").split(/(`[^`]+`)/).map((part, i) => {
      if (i % 2) return `<code>${esc(part.slice(1, -1))}</code>`;
      return esc(part)
        .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) => `<img src="${safeUrl(src)}" alt="${alt}" loading="lazy">`)
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${safeUrl(u)}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`)
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>")
        .replace(/~~([^~]+)~~/g, "<del>$1</del>");
    }).join("");
  }
  const BLOCK = /^(```|#{1,4}\s|>|\s*[-*+]\s+|\s*\d+[.)]\s+|(-{3,}|\*{3,})\s*$)/;
  function md(src) {
    const L = String(src ?? "").replace(/\r/g, "").split("\n"), out = [];
    let i = 0, m;
    const take = (re) => { const b = []; while (i < L.length && re.test(L[i])) b.push(L[i++].replace(re, "")); return b; };
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      if (/^```/.test(l)) {
        const b = []; i++;
        while (i < L.length && !/^```/.test(L[i])) b.push(L[i++]);
        i++; out.push(`<pre><code>${esc(b.join("\n"))}</code></pre>`); continue;
      }
      if ((m = l.match(/^(#{1,4})\s+(.*)/))) { const n = Math.min(5, m[1].length + 1); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
      if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
      if (/^>/.test(l)) { out.push(`<blockquote>${md(take(/^>\s?/).join("\n"))}</blockquote>`); continue; }
      if (/^\s*[-*+]\s+/.test(l)) { out.push(`<ul>${take(/^\s*[-*+]\s+/).map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`); continue; }
      if (/^\s*\d+[.)]\s+/.test(l)) { out.push(`<ol>${take(/^\s*\d+[.)]\s+/).map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`); continue; }
      if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) {
        out.push(`<figure><img src="${esc(safeUrl(m[2]))}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ""}</figure>`);
        i++; continue;
      }
      const b = [L[i++]];
      while (i < L.length && L[i].trim() && !BLOCK.test(L[i])) b.push(L[i++]);
      out.push(`<p>${b.map(inline).join("<br>")}</p>`);
    }
    return out.join("\n");
  }

  /* ---------- Social media ---------- */
  const PLATFORM_COLORS = {
    "X / Twitter": "#222", Instagram: "#c13584", Bluesky: "#1185fe", Mastodon: "#6364ff", Threads: "#222",
    Facebook: "#1877f2", YouTube: "#e62117", Bilibili: "#00a1d6", Zhihu: "#0066ff", Xiaohongshu: "#ff2442",
    WeChat: "#07c160", Weibo: "#e6162d", Douyin: "#222", TikTok: "#222", Strava: "#fc4c02", Goodreads: "#7a5a2a",
    Spotify: "#1db954", Steam: "#1b2838", "Personal blog": "#1f5f8b"
  };
  const social = (S) => ((S.profile && S.profile.social) || []).filter((x) => x && x.platform && (x.url || x.qr));
  function footerSocial(S) {
    const box = document.querySelector(".footer"), list = social(S);
    if (!box || S.socialHideFooter || !list.length) return;
    const old = box.querySelector(".foot-social"); if (old) old.remove();
    box.insertAdjacentHTML("beforeend", `<p class="foot-social">${list.map((s) => s.url
      ? `<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener me">${esc(s.platform)}</a>`
      : `<a href="/life.html#social">${esc(s.platform)}</a>`).join("")}</p>`);
  }

  /* ---------- Nav, footer, home-page helpers ---------- */
  function hasLife(S) {
    const l = S.life || {};
    return !!((l.intro && String(l.intro).trim()) || (l.now && String(l.now).trim()) || (l.sections || []).length || social(S).length);
  }
  // Show the Blog / Life links only once those pages have something on them.
  function nav(S, page) {
    document.querySelectorAll("[data-needs]").forEach((a) => {
      const k = a.dataset.needs;
      a.hidden = !(k === page || (k === "blog" ? posts(S).length : hasLife(S)));
      a.classList.toggle("active", k === page);
    });
    const sep = document.querySelector(".nav-sep");
    if (sep) sep.hidden = ![...document.querySelectorAll("[data-needs]")].some((a) => !a.hidden);
  }
  function footer(S) {
    const p = S.profile || {};
    $("footer").innerHTML = `© ${new Date().getFullYear()} ${esc(p.name)} · ${esc(S.footer || "")}`;
    footerSocial(S);
  }
  const postRow = (x) => `<a class="post-row" href="/blog.html?p=${encodeURIComponent(x.id)}">
      <span class="date">${fmtDate(x.date)}</span><span class="pr-title">${esc(x.title || "Untitled")}</span>
      ${x.category ? `<span class="pr-cat">${esc(x.category)}</span>` : ""}</a>`;
  function recent(S, box, section, n = 3) {
    const list = posts(S).slice(0, n);
    section.hidden = !list.length;
    box.innerHTML = list.map(postRow).join("");
  }
  function chrome(S, page) {
    theme(); menu();
    $("brand").textContent = (S.profile && S.profile.name) || "Home";
    nav(S, page); footer(S);
  }

  return { $, esc, safeUrl, preview, load, fail, chrome, nav, footerSocial, recent, posts, slug, fmtDate, excerpt, readMin, inline, md, social, PLATFORM_COLORS };
})();
