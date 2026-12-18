/* Life page: informal intro, a "Now" box, free-form sections and social media accounts. */
(async function () {
  "use strict";
  const { $, esc, md } = Site;
  let S;
  try { S = await Site.load(); } catch (e) { Site.fail(); return; }
  Site.chrome(S, "life");

  const p = S.profile || {}, L = S.life || {};
  const title = L.title || "Beyond research";
  document.title = `${title} — ${p.name}`;
  $("lifeTitle").textContent = title;
  $("lifeIntro").innerHTML = md(L.intro);

  if (L.now && String(L.now).trim()) {
    $("nowBlock").hidden = false;
    $("nowBody").innerHTML = md(L.now);
    $("nowDate").textContent = L.nowUpdated ? "· updated " + Site.fmtDate(L.nowUpdated) : "";
  }

  const secs = (L.sections || []).filter((s) => s && (s.heading || s.text));
  $("lifeSections").innerHTML = secs.map((s) => `
    <div class="life-block" id="${esc(Site.slug(s.heading) || "")}">
      <h2>${s.emoji ? `<span class="emoji" aria-hidden="true">${esc(s.emoji)}</span>` : ""}${esc(s.heading || "")}</h2>
      <div class="prose">${md(s.text)}</div>
    </div>`).join("");

  const acc = Site.social(S);
  if (acc.length) {
    $("social").hidden = false;
    $("socialGrid").innerHTML = acc.map((s, i) => `
      <div class="social-card">
        <span class="mono" style="--c:${Site.PLATFORM_COLORS[s.platform] || "var(--accent)"}" aria-hidden="true">${esc([...s.platform][0] || "?")}</span>
        <span class="sc-text"><b>${esc(s.platform)}</b>${s.handle ? `<span class="muted">${esc(s.handle)}</span>` : ""}</span>
        <span class="sc-acts">
          ${s.url ? `<a href="${esc(Site.safeUrl(s.url))}" target="_blank" rel="noopener me">Visit ↗</a>` : ""}
          ${s.qr ? `<button data-qr="${i}">QR code</button>` : ""}
        </span>
      </div>`).join("");
    const dlg = $("qrDlg");
    $("socialGrid").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-qr]");
      if (!b) return;
      const s = acc[+b.dataset.qr];
      $("qrImg").src = s.qr;
      $("qrImg").alt = `${s.platform} QR code`;
      $("qrCap").textContent = `Scan to add me on ${s.platform}${s.handle ? " (" + s.handle + ")" : ""}`;
      dlg.showModal();
    });
    $("qrClose").onclick = () => dlg.close();
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  $("lifeEmpty").hidden = !!(String(L.intro || "").trim() || !$("nowBlock").hidden || secs.length || acc.length);
  if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
})();
