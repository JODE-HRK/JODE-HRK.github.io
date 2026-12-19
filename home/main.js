(async function () {
  "use strict";
  // Content comes from home/content.json. Inside the admin's preview pane it comes from the unsaved draft instead.
  let S = null;
  try { if (window.parent !== window && window.parent.__SITE_PREVIEW) S = window.parent.__SITE_PREVIEW; } catch (e) {}
  if (!S) {
    try {
      const r = await fetch("/home/content.json", { cache: "no-cache" });
      if (!r.ok) throw new Error(r.status);
      S = await r.json();
    } catch (e) {
      document.querySelector("main").innerHTML = '<p style="padding:48px 0">Could not load home/content.json. If you opened this file directly, run a local server instead (see README).</p>';
      return;
    }
  }
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const saved = store.get("theme");
  if (saved) root.dataset.theme = saved;
  else if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
  $("themeBtn").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    store.set("theme", next);
  });

  /* ---------- Mobile menu ---------- */
  const nav = $("nav");
  $("menuBtn").addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    $("menuBtn").setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", (e) => { if (e.target.tagName === "A") nav.classList.remove("open"); });

  /* ---------- Profile ---------- */
  const p = S.profile;
  document.title = `${p.name} — ${p.title}`;
  $("brand").textContent = p.name;
  $("name").textContent = p.name;
  $("role").textContent = p.title;
  $("affil").innerHTML = [p.affiliation, p.location].filter(Boolean).map(esc).join("<br>");
  $("email").textContent = p.email || "";
  $("photo").src = p.photo;
  $("photo").alt = `Photo of ${p.name}`;
  $("links").innerHTML = (p.links || []).map((l) =>
    `<li><a href="${esc(l.url)}" ${/^https?:/.test(l.url) ? 'target="_blank" rel="noopener"' : ""}>${esc(l.label)}</a></li>`).join("");
  $("bio").innerHTML = (p.bio || []).map((t) => `<p>${t}</p>`).join("");
  $("announcement").innerHTML = p.announcement ? `<p class="announce">${p.announcement}</p>` : "";
  $("interests").innerHTML = (p.interests || []).map((t) => `<li>${esc(t)}</li>`).join("");

  /* ---------- News ---------- */
  const news = S.news || [];
  const shownN = S.newsShown || 5;
  let newsAll = false;
  function renderNews() {
    const list = newsAll ? news : news.slice(0, shownN);
    $("newsList").innerHTML = list.map((n) =>
      `<li><span class="date">${esc(n.date)}</span><span>${n.text}</span></li>`).join("");
    const btn = $("newsToggle");
    btn.hidden = news.length <= shownN;
    btn.textContent = newsAll ? "Show less" : `Show all ${news.length} items`;
  }
  $("newsToggle").addEventListener("click", () => { newsAll = !newsAll; renderNews(); });
  renderNews();

  /* ---------- Publications ---------- */
  const pubs = (S.publications || []).slice().sort((a, b) => b.year - a.year);
  const typeLabel = { conference: "Conference", journal: "Journal", preprint: "Preprint", workshop: "Workshop", thesis: "Thesis" };
  const linkLabel = { pdf: "PDF", arxiv: "arXiv", code: "Code", slides: "Slides", poster: "Poster", video: "Video", project: "Project" };
  const variants = (p.nameVariants || [p.name]).slice().sort((a, b) => b.length - a.length);

  function markMe(authors) {
    let html = esc(authors);
    for (const v of variants) {
      const ev = esc(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(`(^|, )(${ev})(\\*?)(?=,|$| and)`, "g"), '$1<span class="me">$2$3</span>');
    }
    return html;
  }

  const filters = [{ key: "all", label: "All" }];
  if (pubs.some((x) => x.selected)) filters.push({ key: "selected", label: "Selected" });
  for (const t of Object.keys(typeLabel)) if (pubs.some((x) => x.type === t)) filters.push({ key: t, label: typeLabel[t] });
  let current = "all";
  $("pubFilters").innerHTML = filters.map((f) =>
    `<button role="tab" data-k="${f.key}" aria-selected="${f.key === current}">${f.label}</button>`).join("");
  $("pubFilters").addEventListener("click", (e) => {
    const k = e.target.dataset && e.target.dataset.k;
    if (!k) return;
    current = k;
    [...$("pubFilters").children].forEach((b) => b.setAttribute("aria-selected", b.dataset.k === k));
    renderPubs();
  });

  function pubHTML(x, i) {
    const links = Object.entries(x.links || {}).map(([k, url]) =>
      `<a href="${esc(url)}" target="_blank" rel="noopener">${linkLabel[k] || esc(k)}</a>`).join("");
    const bib = x.bibtex ? `<button data-bib="${i}" aria-expanded="false">BibTeX</button>` : "";
    return `<article class="pub">
      <span class="pub-tag">${typeLabel[x.type] || esc(x.type || "")}</span>
      <div>
        <p class="pub-title">${esc(x.title)}</p>
        <p class="pub-authors">${markMe(x.authors)}</p>
        <p class="pub-venue">${esc(x.venue)}${x.year ? ", " + x.year : ""}${x.note ? `<span class="badge">${esc(x.note)}</span>` : ""}</p>
        ${links || bib ? `<div class="pub-links">${links}${bib}</div>` : ""}
        ${x.bibtex ? `<div class="bibtex" id="bib-${i}" hidden><pre>${esc(x.bibtex)}</pre><div class="pub-links copy"><button data-copy="${i}">Copy</button></div></div>` : ""}
      </div>
    </article>`;
  }

  function renderPubs() {
    const list = pubs.filter((x) => current === "all" || (current === "selected" ? x.selected : x.type === current));
    if (!list.length) { $("pubList").innerHTML = `<p class="empty">Nothing here yet.</p>`; return; }
    let html = "", year = null;
    list.forEach((x) => {
      if (x.year !== year) { year = x.year; html += `<h3 class="pub-year">${esc(year)}</h3>`; }
      html += pubHTML(x, pubs.indexOf(x));
    });
    $("pubList").innerHTML = html;
  }
  $("pubList").addEventListener("click", (e) => {
    const t = e.target;
    if (t.dataset.bib !== undefined) {
      const box = $("bib-" + t.dataset.bib);
      box.hidden = !box.hidden;
      t.setAttribute("aria-expanded", !box.hidden);
    } else if (t.dataset.copy !== undefined) {
      navigator.clipboard.writeText(pubs[+t.dataset.copy].bibtex).then(() => {
        t.textContent = "Copied!";
        setTimeout(() => (t.textContent = "Copy"), 1400);
      }).catch(() => { t.textContent = "Select & copy manually"; });
    }
  });
  renderPubs();
  $("pubFoot").textContent = S.publicationsFootnote || "";

  /* ---------- Activities ---------- */
  $("actList").innerHTML = (S.activities || []).map((g) => `<div class="card">
      <h3>${esc(g.heading)}</h3>
      <ul>${g.items.map((it) => `<li><span class="date">${esc(it.date)}</span><span>${it.text}</span></li>`).join("")}</ul>
    </div>`).join("");
  if (!(S.activities || []).length) {
    $("activities").hidden = true;
    document.querySelectorAll('a[href="#activities"]').forEach((a) => (a.hidden = true));
  }

  /* ---------- CV ---------- */
  const cv = S.cv || {};
  const block = (title, items) => !items || !items.length ? "" : `<div class="cv-block"><h3>${title}</h3><div>${items.map((it) => `
      <div class="cv-item">
        <span><span class="title">${esc(it.title)}</span>${it.place ? `<span class="place"> · ${esc(it.place)}</span>` : ""}</span>
        <span class="period">${esc(it.period)}</span>
        ${it.detail ? `<span class="detail">${it.detail}</span>` : ""}
      </div>`).join("")}</div></div>`;
  $("cvBody").innerHTML =
    block("Education", cv.education) +
    block("Experience", cv.experience) +
    block("Honors & Awards", cv.awards) +
    block("Patents", cv.patents) +
    (cv.skills && cv.skills.length ? `<div class="cv-block"><h3>Skills</h3><ul class="chips">${cv.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>` : "");
  const cvLink = (p.links || []).find((l) => /cv/i.test(l.label));
  if (cvLink) $("cvDownload").href = cvLink.url;

  /* ---------- Photos ---------- */
  const photos = S.photos || [];
  $("gallery").innerHTML = photos.map((ph, i) => `<figure>
      <button data-i="${i}" aria-label="Open photo: ${esc(ph.caption)}"><img src="${esc(ph.src)}" alt="${esc(ph.caption)}" loading="lazy"></button>
      <figcaption>${esc(ph.caption)}</figcaption>
    </figure>`).join("");
  if (!photos.length) $("photos").hidden = true;

  const lb = $("lightbox");
  let idx = 0;
  function show(i) {
    idx = (i + photos.length) % photos.length;
    $("lbImg").src = photos[idx].src;
    $("lbImg").alt = photos[idx].caption;
    $("lbCap").textContent = photos[idx].caption;
  }
  $("gallery").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    show(+b.dataset.i);
    lb.showModal();
  });
  $("lbClose").onclick = () => lb.close();
  $("lbPrev").onclick = () => show(idx - 1);
  $("lbNext").onclick = () => show(idx + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });

  /* ---------- Footer ---------- */
  $("footer").innerHTML = `© ${new Date().getFullYear()} ${esc(p.name)} · ${esc(S.footer || "")}`;

  /* ---------- Blog / Life links, recent posts, social links (home/site.js) ---------- */
  if (window.Site) {
    Site.nav(S, "home");
    Site.recent(S, $("recentPosts"), $("notes"));
    Site.footerSocial(S);
  }

  /* ---------- Active nav link on scroll ---------- */
  const links = [...nav.querySelectorAll("a")];
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section").forEach((s) => obs.observe(s));
})();
