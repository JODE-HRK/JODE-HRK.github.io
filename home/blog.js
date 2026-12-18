/* Blog page: post list (categories, tags, search) and single-post view at blog.html?p=<id>. */
(async function () {
  "use strict";
  const { $, esc, md, fmtDate, readMin, excerpt } = Site;
  let S;
  try { S = await Site.load(); } catch (e) { Site.fail(); return; }
  Site.chrome(S, "blog");

  const p = S.profile || {}, B = S.blog || {};
  const all = Site.posts(S);
  const blogTitle = B.title || "Blog";
  $("blogTitle").textContent = blogTitle;
  $("blogIntro").innerHTML = B.intro ? Site.inline(B.intro) : "";
  const cats = [...new Set(all.map((x) => x.category).filter(Boolean))].sort();
  let q = "";

  const enc = encodeURIComponent;
  const state = () => { const u = new URLSearchParams(location.search); return { p: u.get("p"), cat: u.get("cat"), tag: u.get("tag") }; };
  const badges = (x) => (x.pinned ? '<span class="pin">Pinned</span>' : "") + (x.hidden ? '<span class="badge draft">Draft · only you see this</span>' : "");
  const meta = (x, catLink) => [
    x.date ? `<time datetime="${esc(x.date)}">${fmtDate(x.date)}</time>` : "",
    x.category ? (catLink ? `<a href="?cat=${enc(x.category)}">${esc(x.category)}</a>` : esc(x.category)) : "",
    `${readMin(x.body)} min read`
  ].filter(Boolean).join('<span class="dot">·</span>');

  function card(x) {
    return `<a class="post-card${x.cover ? " has-cover" : ""}" href="?p=${enc(x.id)}">
      <div class="pc-text">
        <p class="pc-meta">${meta(x)}</p>
        <h3 class="pc-title">${esc(x.title || "Untitled")}${badges(x)}</h3>
        <p class="pc-sum">${esc(x.summary || excerpt(x.body))}</p>
        ${(x.tags || []).length ? `<p class="pc-tags">${x.tags.map((t) => "#" + esc(t)).join(" ")}</p>` : ""}
      </div>
      ${x.cover ? `<img class="pc-cover" src="${esc(x.cover)}" alt="" loading="lazy">` : ""}
    </a>`;
  }

  function renderList(st) {
    document.title = `${blogTitle} — ${p.name}`;
    const count = (c) => all.filter((x) => !c || x.category === c).length;
    $("catFilters").innerHTML = cats.length > 1 || st.cat
      ? [["", "All"], ...cats.map((c) => [c, c])].map(([k, l]) =>
          `<a role="tab" href="${k ? "?cat=" + enc(k) : "blog.html"}" aria-selected="${(st.cat || "") === k}">${esc(l)} <span class="count">${count(k)}</span></a>`).join("")
      : "";
    $("tagNote").innerHTML = st.tag ? `Posts tagged <b>#${esc(st.tag)}</b> · <a href="blog.html">show all posts</a>` : "";

    let list = all.filter((x) => (!st.cat || x.category === st.cat) && (!st.tag || (x.tags || []).includes(st.tag)));
    if (q) {
      const t = q.toLowerCase();
      list = list.filter((x) => [x.title, x.summary, x.body, x.category, (x.tags || []).join(" ")].join(" ").toLowerCase().includes(t));
    }
    let html = "", year = null;
    for (const x of list.filter((x) => x.pinned)) html += card(x);
    for (const x of list.filter((x) => !x.pinned)) {
      const y = String(x.date || "").slice(0, 4) || "Undated";
      if (y !== year) { year = y; html += `<h2 class="pub-year">${esc(y)}</h2>`; }
      html += card(x);
    }
    $("postList").innerHTML = html || `<p class="empty">${all.length ? "No posts match." : "No posts yet. Check back soon."}</p>`;
  }

  function renderPost(x) {
    document.title = `${x.title || "Untitled"} — ${p.name}`;
    const i = all.indexOf(x), older = all[i + 1], newer = all[i - 1];
    const tags = x.tags || [];
    $("postView").innerHTML = `
      <a class="back" href="blog.html">← All posts</a>
      <header class="post-head">
        <p class="pc-meta">${meta(x, true)}</p>
        <h1 class="post-title">${esc(x.title || "Untitled")}</h1>
        ${badges(x) ? `<p>${badges(x)}</p>` : ""}
      </header>
      ${x.cover ? `<img class="post-cover" src="${esc(x.cover)}" alt="">` : ""}
      <div class="prose">${md(x.body) || '<p class="muted">This post is empty.</p>'}</div>
      ${tags.length ? `<ul class="tags">${tags.map((t) => `<li><a href="?tag=${enc(t)}">#${esc(t)}</a></li>`).join("")}</ul>` : ""}
      <nav class="post-nav" aria-label="More posts">
        ${older ? `<a class="older" href="?p=${enc(older.id)}"><small>← Older</small>${esc(older.title || "Untitled")}</a>` : "<span></span>"}
        ${newer ? `<a class="newer" href="?p=${enc(newer.id)}"><small>Newer →</small>${esc(newer.title || "Untitled")}</a>` : "<span></span>"}
      </nav>`;
  }

  function render() {
    const st = state();
    const post = st.p ? all.find((x) => x.id === st.p) : null;
    $("listView").hidden = !!post;
    $("postView").hidden = !post;
    if (post) renderPost(post);
    else {
      renderList(st);
      if (st.p) $("tagNote").innerHTML = "That post doesn't exist (any more). Here are all the others.";
    }
  }

  // Move between list and posts without reloading the page.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash) return;
    e.preventDefault();
    history.pushState(null, "", u.pathname + u.search);
    render();
    scrollTo(0, 0);
  });
  addEventListener("popstate", render);
  $("q").addEventListener("input", (e) => { q = e.target.value.trim(); renderList(state()); });

  render();
})();
