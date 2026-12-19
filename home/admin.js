/* Site admin: edits home/content.json and commits it to GitHub through the REST API. */
{
  "use strict";
  const CONTENT = "home/content.json";
  const $ = (id) => document.getElementById(id);
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
    return e;
  };
  const safe = (s) => { try { return s(); } catch (e) { return null; } };
  const local = { get: (k) => safe(() => localStorage.getItem(k)), set: (k, v) => safe(() => localStorage.setItem(k, v)), del: (k) => safe(() => localStorage.removeItem(k)) };
  const sess = { get: (k) => safe(() => sessionStorage.getItem(k)), set: (k, v) => safe(() => sessionStorage.setItem(k, v)), del: (k) => safe(() => sessionStorage.removeItem(k)) };

  /* ---------- State ---------- */
  const host = location.hostname;
  const defRepo = /\.github\.io$/i.test(host) ? `${host.split(".")[0]}/${host}` : "JODE-HRK/JODE-HRK.github.io";
  const cfg = { repo: local.get("admin-repo") || defRepo, branch: local.get("admin-branch") || "master", token: local.get("admin-token") || sess.get("admin-token") || "" };
  let data = null, sha = null, saved = "", online = false, tab = "profile";
  const draftKey = () => "admin-draft:" + cfg.repo;

  /* ---------- GitHub API ---------- */
  const b64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const enc = (str) => b64(new TextEncoder().encode(str));
  const dec = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const encPath = (p) => p.split("/").map(encodeURIComponent).join("/");
  async function gh(path, opts = {}) {
    let r;
    try {
      r = await fetch(`https://api.github.com/repos/${cfg.repo}/${path}`, {
        ...opts, cache: "no-store",
        headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${cfg.token}`, "X-GitHub-Api-Version": "2022-11-28" }
      });
    } catch (err) {
      const e = new Error("Couldn't reach api.github.com. Check your internet connection; on a network that blocks GitHub, use a VPN or proxy.");
      e.status = 0; throw e;
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || r.statusText); e.status = r.status; throw e; }
    return j;
  }
  async function loadRemote() {
    const j = await gh(`contents/${encPath(CONTENT)}?ref=${encodeURIComponent(cfg.branch)}`);
    sha = j.sha;
    return JSON.parse(dec(j.content));
  }
  async function canWrite() {
    try {
      await putFile(CONTENT, "", "permission check", "0000000000000000000000000000000000000000");
      return true;
    } catch (e) {
      if (e.status === 409 || e.status === 422) return true;
      if (e.status === 0) throw e;
      return false;
    }
  }
  async function putFile(path, base64, message, fileSha) {
    return gh(`contents/${encPath(path)}`, { method: "PUT", body: JSON.stringify({ message, content: base64, branch: cfg.branch, ...(fileSha ? { sha: fileSha } : {}) }) });
  }

  /* ---------- Paths inside objects ---------- */
  const get = (o, k) => k.split(".").reduce((a, p) => (a == null ? undefined : a[p]), o);
  function setv(o, k, v) {
    const ps = k.split("."), last = ps.pop();
    for (const p of ps) o = o[p] && typeof o[p] === "object" ? o[p] : (o[p] = {});
    if (v === undefined || v === "") delete o[last]; else o[last] = v;
  }

  /* ---------- Schema ---------- */
  const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
  const LINKS = { pdf: "PDF", arxiv: "arXiv", code: "Code", slides: "Slides", poster: "Poster", video: "Video", project: "Project page" };
  const today = () => new Date().toISOString().slice(0, 10);
  const categories = () => [...new Set([...(data.posts || []).map((x) => x.category).filter(Boolean), "Life", "Travel", "Thoughts", "Reading", "Tech notes"])];
  const PLATFORMS = ["Instagram", "X / Twitter", "Bluesky", "Mastodon", "Threads", "Facebook", "YouTube", "Bilibili", "Zhihu", "Xiaohongshu",
    "WeChat", "Weibo", "Douyin", "TikTok", "Strava", "Goodreads", "Spotify", "Steam", "Personal blog", "Other"];
  const cvFields = [{ k: "period", l: "Period", ph: "2023 – present" }, { k: "title", l: "Title" }, { k: "place", l: "Place" }, { k: "detail", l: "Detail (optional)" }];
  const TABS = [
    { id: "profile", label: "Profile", fields: [
      { k: "profile.name", l: "Name" },
      { k: "profile.title", l: "Position", ph: "Ph.D. Student" },
      { k: "profile.affiliation", l: "Affiliation" },
      { k: "profile.location", l: "Location" },
      { k: "profile.email", l: "Email as shown on the page", hint: "Written out to slow down spam bots, e.g. me [at] uni [dot] edu" },
      { k: "profile.photo", l: "Portrait", t: "file", dir: "home/img/", accept: "image/*", max: 800, img: true },
      { k: "profile.bio", l: "Bio", t: "paras", hint: "Leave a blank line between paragraphs. HTML allowed: <b>bold</b>, <a href=\"…\">link</a>." },
      { k: "profile.interests", l: "Research interests", t: "csv", hint: "Separate with commas." },
      { k: "profile.announcement", l: "Announcement banner", hint: "Leave empty to hide." },
      { k: "profile.nameVariants", l: "Your name in author lists", t: "csv", hint: "Every spelling you publish under, separated by commas. These are bolded in publications." },
      { k: "profile.links", l: "Links", t: "list", item: "link", fields: [{ k: "label", l: "Label" }, { k: "url", l: "URL", hint: "Upload a file in Files & CV and paste its path, or use a full https:// link." }] }
    ] },
    { id: "news", label: "News", fields: [
      { k: "news", l: "News", t: "list", item: "news", top: true, fields: [{ k: "date", l: "Date", ph: "YYYY-MM", def: thisMonth }, { k: "text", l: "Text", t: "area", hint: "HTML allowed." }] },
      { k: "newsShown", l: "Items shown before “Show all”", t: "num" }
    ] },
    { id: "pubs", label: "Publications", fields: [
      { k: "publications", l: "Publications", t: "list", item: "publication", top: true,
        sum: (x) => [x.year, x.title].filter(Boolean).join(" · "),
        fields: [
          { k: "title", l: "Title" },
          { k: "authors", l: "Authors", hint: "Comma-separated. Add * after a name for equal contribution." },
          { k: "venue", l: "Venue" },
          { group: [{ k: "year", l: "Year", t: "num", def: () => new Date().getFullYear() }, { k: "type", l: "Type", t: "select", opts: ["conference", "journal", "workshop", "preprint", "thesis"], def: "conference" }] },
          { k: "note", l: "Badge (optional)", ph: "Oral, Best Paper Award…" },
          { k: "selected", l: "Show under “Selected”", t: "check" },
          { k: "links.pdf", l: "PDF", t: "file", dir: "files/papers/", accept: "application/pdf" },
          { group: Object.keys(LINKS).filter((x) => x !== "pdf").map((x) => ({ k: "links." + x, l: LINKS[x], ph: "https://…" })) },
          { k: "bibtex", l: "BibTeX (optional)", t: "area", mono: true }
        ] },
      { k: "publicationsFootnote", l: "Footnote under the list" }
    ] },
    { id: "act", label: "Activities", fields: [
      { k: "activities", l: "Activity groups", t: "list", item: "group", sum: (x) => x.heading, fields: [
        { k: "heading", l: "Group heading", ph: "Invited Talks" },
        { k: "items", l: "Entries", t: "list", item: "entry", fields: [{ k: "date", l: "Date (optional)" }, { k: "text", l: "Text", t: "area", hint: "HTML allowed." }] }
      ] }
    ] },
    { id: "cv", label: "CV", fields: [
      { k: "cv.education", l: "Education", t: "list", item: "entry", fields: cvFields },
      { k: "cv.experience", l: "Experience", t: "list", item: "entry", fields: cvFields },
      { k: "cv.awards", l: "Honors & awards", t: "list", item: "award", fields: cvFields },
      { k: "cv.patents", l: "Patents", t: "list", item: "patent", fields: cvFields },
      { k: "cv.skills", l: "Skills", t: "csv", hint: "Separate with commas." }
    ] },
    { id: "photos", label: "Photos", fields: [
      { k: "photos", l: "Photos", t: "list", item: "photo", bulk: true, sum: (x) => x.caption || x.src,
        fields: [{ k: "src", l: "Image", t: "file", dir: "home/img/gallery/", accept: "image/*", max: 1600, img: true }, { k: "caption", l: "Caption" }] }
    ] },
    { id: "blog", label: "Blog", preview: "/blog.html", fields: [
      { k: "blog.title", l: "Page title", ph: "Blog" },
      { k: "blog.intro", l: "Intro line", t: "area", hint: "A sentence shown under the title. The Blog link appears in the menu once there is at least one post that isn't a draft." },
      { k: "posts", l: "Posts", t: "list", item: "post", top: true,
        sum: (x) => [x.hidden ? "[draft]" : "", x.pinned ? "📌" : "", x.date, x.title].filter(Boolean).join(" · "),
        fields: [
          { k: "title", l: "Title" },
          { group: [{ k: "date", l: "Date", ph: "YYYY-MM-DD", def: today }, { k: "category", l: "Category", ph: "Life, Travel, Thoughts…", suggest: categories }] },
          { k: "tags", l: "Tags (optional)", t: "csv", hint: "Separate with commas." },
          { k: "body", l: "Post", t: "md", dir: "home/img/posts/", rows: 16 },
          { k: "summary", l: "Summary (optional)", t: "area", hint: "Shown in the post list. Leave empty to use the first lines of the post." },
          { k: "cover", l: "Cover image (optional)", t: "file", dir: "home/img/posts/", accept: "image/*", max: 1600, img: true },
          { group: [{ k: "hidden", l: "Draft: hide from visitors", t: "check" }, { k: "pinned", l: "Pin to the top", t: "check" }] },
          { k: "slug", l: "Web address (optional)", ph: "my-first-post", hint: "The post opens at /blog.html?p=this-text. Leave empty to make one from the title. Changing it later breaks old links." }
        ] }
    ] },
    { id: "life", label: "Life", preview: "/life.html", fields: [
      { k: "life.title", l: "Page title", ph: "Beyond research" },
      { k: "life.intro", l: "Intro", t: "md", dir: "home/img/life/", rows: 5, hint: "A few informal lines about yourself." },
      { k: "life.now", l: "“Now” box (optional)", t: "md", dir: "home/img/life/", rows: 5, hint: "What you're up to these days: reading, learning, travelling… Leave empty to hide." },
      { k: "life.nowUpdated", l: "“Now” last updated", ph: "YYYY-MM" },
      { k: "life.sections", l: "Sections", t: "list", item: "section", sum: (x) => [x.emoji, x.heading].filter(Boolean).join(" "),
        fields: [
          { group: [{ k: "heading", l: "Heading", ph: "Hobbies, Travel, Music…" }, { k: "emoji", l: "Emoji (optional)", ph: "🎸" }] },
          { k: "text", l: "Text", t: "md", dir: "home/img/life/", rows: 8 }
        ] }
    ] },
    { id: "social", label: "Social media", preview: "/life.html#social", fields: [
      { k: "profile.social", l: "Accounts", t: "list", item: "account", sum: (x) => [x.platform, x.handle].filter(Boolean).join(" · "),
        fields: [
          { group: [{ k: "platform", l: "Platform", t: "select", opts: PLATFORMS, def: "Instagram" }, { k: "handle", l: "Name or handle", ph: "@yourname" }] },
          { k: "url", l: "Profile link", ph: "https://…", hint: "For apps without profile links, like WeChat, leave this empty and upload a QR code instead." },
          { k: "qr", l: "QR code (optional)", t: "file", dir: "home/img/social/", accept: "image/*", max: 800, img: true }
        ] },
      { k: "socialHideFooter", l: "Hide these from the footer (they still show on the Life page)", t: "check" }
    ] },
    { id: "files", label: "Files & CV", fields: [
      { k: "_upload", l: "Upload any file (CV, slides, poster…)", t: "file", dir: "files/", accept: "", scratch: true,
        hint: "After uploading, copy the path into a link. Your CV button uses the link labelled “CV (PDF)” in Profile → Links." },
      { k: "footer", l: "Footer text" }
    ] },
    { id: "json", label: "Raw JSON", raw: true }
  ];

  /* ---------- Rendering ---------- */
  let uid = 0, scratch = {};
  const strip = (s) => String(s ?? "").replace(/<[^>]*>/g, "").trim();
  const summary = (it, f) => strip((f.sum && f.sum(it)) || it.title || it.text || it.label || it.heading || it.caption || it.src || "") || "(empty)";

  function field(obj, f, onChange) {
    if (f.group) return h("div", { class: "grid2" }, f.group.map((g) => field(obj, g, onChange)));
    if (f.t === "list") return listField(obj, f);
    const target = f.scratch ? scratch : obj;
    const id = "f" + ++uid, v = get(target, f.k);
    const commit = (val) => { if (f.scratch) { setv(scratch, f.k, val); return; } setv(obj, f.k, val); changed(); onChange && onChange(); };
    let input;
    if (f.t === "area" || f.t === "paras" || f.t === "md") {
      input = h("textarea", { id, rows: f.rows || (f.t === "paras" ? 7 : f.mono ? 6 : 3), class: f.mono ? "mono" : null, spellcheck: f.mono ? "false" : null });
      input.value = f.t === "paras" ? (v || []).join("\n\n") : v ?? "";
      input.oninput = () => commit(f.t === "paras" ? input.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean) : input.value);
    } else if (f.t === "csv") {
      input = h("input", { id });
      input.value = (v || []).join(", ");
      input.oninput = () => commit(input.value.split(",").map((s) => s.trim()).filter(Boolean));
    } else if (f.t === "num") {
      input = h("input", { id, type: "number", inputmode: "numeric" });
      input.value = v ?? "";
      input.oninput = () => commit(input.value === "" ? undefined : Number(input.value));
    } else if (f.t === "select") {
      input = h("select", { id }, f.opts.map((o) => h("option", { value: o }, o[0].toUpperCase() + o.slice(1))));
      input.value = v ?? f.opts[0];
      input.onchange = () => commit(input.value);
    } else if (f.t === "check") {
      input = h("input", { id, type: "checkbox" });
      input.checked = !!v;
      input.onchange = () => commit(input.checked || undefined);
      return h("label", { class: "check" }, input, f.l);
    } else {
      input = h("input", { id, placeholder: f.ph || null });
      input.value = v ?? "";
      input.oninput = () => commit(input.value.trim() === "" ? undefined : input.value);
    }
    const row = h("div", { class: "field" }, h("label", { for: id }, f.l));
    if (f.suggest) {
      const dl = h("datalist", { id: id + "-dl" });
      input.setAttribute("list", dl.id);
      input.addEventListener("focus", () => dl.replaceChildren(...f.suggest().map((o) => h("option", { value: o }))));
      row.append(dl);
    }
    if (f.t === "md") row.append(mdTools(input, f));
    if (f.t === "file") {
      const picker = h("input", { type: "file", accept: f.accept || null, hidden: true });
      const btn = h("button", { type: "button" }, "Upload…");
      const thumb = f.img ? h("img", { class: "thumb", alt: "", hidden: !v }) : null;
      if (thumb && v) thumb.src = v;
      const note = h("small", {});
      btn.onclick = () => picker.click();
      picker.onchange = async () => {
        const file = picker.files[0];
        if (!file) return;
        btn.disabled = true; note.textContent = "Uploading " + file.name + "…";
        try {
          const path = await upload(file, f);
          input.value = path; commit(path);
          if (thumb) { thumb.src = URL.createObjectURL(file); thumb.hidden = false; }
          note.textContent = "Uploaded to " + path + (f.scratch ? "" : ". Remember to Publish.");
        } catch (e) { note.textContent = "⚠ " + e.message; toast("Upload failed: " + e.message); }
        btn.disabled = false; picker.value = "";
      };
      input.addEventListener("input", () => { if (thumb) { thumb.src = input.value; thumb.hidden = !input.value; } });
      row.append(h("div", { class: "filerow" }, input, btn, picker), thumb, note);
    } else row.append(input);
    if (f.hint) row.append(h("small", {}, f.hint));
    return row;
  }

  // Formatting buttons and image upload for Markdown text areas (blog posts, life page).
  function mdTools(ta, f) {
    const put = (fn) => (e) => {
      e.preventDefault();
      const s = ta.selectionStart, end = ta.selectionEnd;
      const [text, mode] = fn(ta.value.slice(s, end), s);
      ta.setRangeText(text, s, end, mode || "end");
      ta.dispatchEvent(new Event("input")); ta.focus();
    };
    const lineStart = (s) => (s === 0 || ta.value[s - 1] === "\n" ? "" : "\n");
    const b = (label, title, fn) => h("button", { type: "button", class: "small", title, "aria-label": title, onclick: put(fn) }, label);
    const picker = h("input", { type: "file", accept: "image/*", hidden: true });
    const note = h("small", {});
    const imgBtn = h("button", { type: "button", class: "small", onclick: () => picker.click() }, "🖼 Image…");
    picker.onchange = async () => {
      const file = picker.files[0]; picker.value = "";
      if (!file) return;
      imgBtn.disabled = true; note.textContent = "Uploading " + file.name + "…";
      try {
        const path = await upload(file, { dir: f.dir || "home/img/posts/", max: 1600 });
        const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        const s = ta.selectionStart;
        ta.setRangeText(`${lineStart(s)}![${alt}](${path})\n`, s, ta.selectionEnd, "end");
        ta.dispatchEvent(new Event("input")); ta.focus();
        note.textContent = "Inserted. The text in [ ] is shown as the caption: edit it or empty it.";
      } catch (e) { note.textContent = "⚠ " + e.message; }
      imgBtn.disabled = false;
    };
    return h("div", { class: "mdtools" },
      h("div", { class: "mdbar" },
        b("B", "Bold", (sel) => [`**${sel || "bold text"}**`, sel ? "end" : "select"]),
        b("I", "Italic", (sel) => [`*${sel || "italic text"}*`, sel ? "end" : "select"]),
        b("Link", "Link", (sel) => [`[${sel || "link text"}](https://)`, "end"]),
        b("H", "Heading", (sel, s) => [`${lineStart(s)}## ${sel || "Heading"}\n`]),
        b("• List", "Bulleted list", (sel, s) => [lineStart(s) + (sel || "item").split("\n").map((l) => "- " + l).join("\n") + "\n"]),
        b("“ Quote", "Quote", (sel, s) => [lineStart(s) + (sel || "quote").split("\n").map((l) => "> " + l).join("\n") + "\n"]),
        imgBtn, picker),
      note,
      h("details", { class: "mdhelp" }, h("summary", {}, "Formatting help"),
        h("p", {}, "Blank line = new paragraph. **bold**, *italic*, [link text](https://…), ## Heading, - list item, 1. numbered, > quote, `code`, --- line. An image on its own line, ![caption](path), shows full width with its caption.")));
  }

  function listField(obj, f) {
    let arr = get(obj, f.k);
    if (!Array.isArray(arr)) { arr = []; setv(obj, f.k, arr); }
    const box = h("div", {});
    const newItem = () => {
      const it = {};
      for (const s of f.fields.flatMap((x) => x.group || [x])) {
        if (s.def !== undefined) setv(it, s.k, typeof s.def === "function" ? s.def() : s.def);
        if (s.t === "list") setv(it, s.k, []);
      }
      return it;
    };
    const add = () => { const i = f.top ? 0 : arr.length; arr.splice(i, 0, newItem()); changed(); draw(i); };
    const tool = (label, title, fn, off) => h("button", { type: "button", title, "aria-label": title, disabled: off,
      onclick: (e) => { e.preventDefault(); e.stopPropagation(); fn(); } }, label);
    const move = (i, d) => { const [x] = arr.splice(i, 1); arr.splice(i + d, 0, x); changed(); draw(i + d); };
    const del = (i) => {
      const [x] = arr.splice(i, 1); changed(); draw();
      toast(`Deleted ${f.item}.`, () => { arr.splice(i, 0, x); changed(); draw(i); });
    };
    function draw(openIdx) {
      box.replaceChildren(...arr.map((it, i) => {
        const sum = h("span", { class: "sum" }, summary(it, f));
        return h("details", { class: "item", open: openIdx === i },
          h("summary", {}, sum, h("span", { class: "tools" },
            tool("↑", "Move up", () => move(i, -1), i === 0),
            tool("↓", "Move down", () => move(i, 1), i === arr.length - 1),
            tool("✕", "Delete", () => del(i)))),
          h("div", { class: "item-body" }, f.fields.map((s) => field(it, s, () => { sum.textContent = summary(it, f); }))));
      }));
      if (!arr.length) box.append(h("p", { class: "empty" }, "Nothing here yet."));
    }
    const btns = h("span", {}, h("button", { type: "button", class: "small", onclick: add }, "+ Add " + f.item));
    if (f.bulk) {
      const many = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
      const b = h("button", { type: "button", class: "small", onclick: () => many.click() }, "Upload several…");
      many.onchange = async () => {
        const files = [...many.files]; many.value = "";
        const imgField = f.fields[0];
        for (const [n, file] of files.entries()) {
          toast(`Uploading ${n + 1} of ${files.length}…`);
          try { arr.push({ src: await upload(file, imgField), caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") }); changed(); }
          catch (e) { toast(e.message); return; }
        }
        draw(); toast(`Uploaded ${files.length} photo${files.length > 1 ? "s" : ""}. Edit the captions, then Publish.`);
      };
      btns.append(b, many);
    }
    draw();
    return h("div", { class: "list" }, h("div", { class: "list-head" }, h("h3", {}, f.l), btns), box);
  }

  function renderTabs() {
    $("tabs").replaceChildren(...TABS.map((t) => h("button", { type: "button", role: "tab", "aria-selected": String(t.id === tab),
      onclick: () => {
        const was = (TABS.find((x) => x.id === tab) || {}).preview || "/index.html";
        tab = t.id; renderTabs(); renderEditor();
        if ((t.preview || "/index.html") !== was) refreshPreview();
      } }, t.label)));
  }
  function renderEditor() {
    const t = TABS.find((x) => x.id === tab);
    const ed = $("editor");
    ed.replaceChildren(h("h2", {}, t.label));
    if (t.raw) {
      const ta = h("textarea", { class: "mono", rows: 28, spellcheck: "false", "aria-label": "Site content as JSON" });
      ta.value = JSON.stringify(data, null, 2);
      const msg = h("small", {});
      ed.append(h("p", { class: "empty" }, "Everything on the site, as one JSON document. Useful for bulk edits or backups."), ta,
        h("div", { class: "row-btns" },
          h("button", { type: "button", onclick: () => {
            try { data = JSON.parse(ta.value); changed(); msg.textContent = "Applied."; } catch (e) { msg.textContent = "Not valid JSON: " + e.message; }
          } }, "Apply"),
          h("button", { type: "button", onclick: () => { navigator.clipboard.writeText(ta.value).then(() => (msg.textContent = "Copied."), () => (msg.textContent = "Select the text and copy it manually.")); } }, "Copy"),
          h("button", { type: "button", onclick: download }, "Download content.json")), msg);
      return;
    }
    for (const f of t.fields) ed.append(field(data, f));
    ed.scrollTop = 0;
  }

  /* ---------- Change tracking, draft, preview ---------- */
  let draftT, prevT;
  function changed() {
    const dirty = JSON.stringify(data) !== saved;
    const st = $("status");
    st.textContent = dirty ? "Unsaved changes" : online ? "All changes published" : "Offline: download content.json to save";
    st.className = "status" + (dirty ? " dirty" : "");
    $("publishBtn").disabled = !dirty && online;
    clearTimeout(draftT);
    draftT = setTimeout(() => {
      if (dirty) local.set(draftKey(), JSON.stringify({ json: JSON.stringify(data), t: Date.now() }));
      else local.del(draftKey());
    }, 500);
    clearTimeout(prevT);
    prevT = setTimeout(refreshPreview, 450);
  }
  let previewY = 0;
  function refreshPreview() {
    if ($("app").classList.contains("nopreview")) return;
    window.__SITE_PREVIEW = data;
    const fr = $("preview");
    try { previewY = fr.contentWindow.scrollY || 0; } catch (e) {}
    // Each tab previews its own page: the Blog tab shows blog.html, and so on.
    const page = (TABS.find((x) => x.id === tab) || {}).preview || "/index.html";
    if (fr.dataset.page !== page) {
      const [path, hash] = page.split("#");
      fr.dataset.page = page; previewY = 0;
      fr.src = path + "?preview" + (hash ? "#" + hash : "");
    } else safe(() => fr.contentWindow.location.reload());
  }
  $("preview").addEventListener("load", () => safe(() => previewY && $("preview").contentWindow.scrollTo(0, previewY)));
  $("previewBtn").onclick = () => {
    const off = $("app").classList.toggle("nopreview");
    $("previewBtn").textContent = off ? "Preview" : "Hide preview";
    if (!off) refreshPreview();
  };

  let toastT, undoFn;
  function toast(text, undo) {
    $("toastText").textContent = text;
    undoFn = undo; $("toastUndo").hidden = !undo; $("toast").hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => ($("toast").hidden = true), undo ? 7000 : 4000);
  }
  $("toastUndo").onclick = () => { $("toast").hidden = true; undoFn && undoFn(); };

  /* ---------- Uploads ---------- */
  async function shrink(file, max) {
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return null;
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (s === 1 && file.size < 600e3) return null;
    const c = h("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
  }
  async function upload(file, f) {
    if (!online) throw new Error("Connect with a GitHub token to upload. Or add the file to the repo yourself and type its path.");
    let blob = file, name = file.name;
    if (f.max && /^image\/(jpeg|png|webp)$/.test(file.type)) {
      const small = await shrink(file, f.max);
      if (small) { blob = small; name = name.replace(/\.[^.]+$/, "") + ".jpg"; }
    }
    if (blob.size > 25e6) throw new Error("That file is over 25 MB; GitHub won't take it through the web API.");
    name = name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "file";
    const path = `${f.dir}${new Date().toISOString().slice(0, 10)}-${Date.now().toString(36).slice(-4)}-${name}`;
    await putFile(path, b64(new Uint8Array(await blob.arrayBuffer())), `Upload ${name}`);
    return "/" + path;
  }

  /* ---------- Publish ---------- */
  function download() {
    const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" })), download: "content.json" });
    document.body.append(a); a.click(); a.remove();
  }
  function changedSections() {
    const before = safe(() => JSON.parse(saved)) || {};
    const names = { profile: "profile", news: "news", publications: "publications", activities: "activities", cv: "CV", photos: "photos", posts: "blog posts", blog: "blog", life: "life page" };
    const list = Object.keys({ ...before, ...data }).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(data[k])).map((k) => names[k] || k);
    return [...new Set(list)];
  }
  $("publishBtn").onclick = () => {
    if (!online) { download(); return; }
    const secs = changedSections();
    $("pubMsg").value = secs.length ? "Update " + secs.join(", ") : "Update site content";
    $("pubLog").textContent = "";
    $("pubGo").disabled = false; $("pubGo").textContent = "Publish";
    $("pubDlg").showModal();
  };
  $("pubCancel").onclick = () => $("pubDlg").close();
  $("pubGo").onclick = () => publish(false);
  function fail(text) {
    const st = $("status"); st.textContent = "⚠ Not published: " + text; st.className = "status dirty";
    toast("Publish failed — your edits are still here as a draft.");
  }
  async function publish(force) {
    const log = $("pubLog"), go = $("pubGo");
    go.disabled = true; log.style.color = ""; log.textContent = "Saving to GitHub…";
    try {
      if (force) { const j = await gh(`contents/${encPath(CONTENT)}?ref=${encodeURIComponent(cfg.branch)}`); sha = j.sha; }
      const json = JSON.stringify(data, null, 2) + "\n";
      const r = await putFile(CONTENT, enc(json), $("pubMsg").value.trim() || "Update site content", sha);
      sha = r.content.sha; saved = JSON.stringify(data); local.del(draftKey()); changed();
      log.textContent = "Saved ✓ Building the site…";
      go.textContent = "Published";
      watchBuild(r.commit.sha, log);
    } catch (e) {
      go.disabled = false;
      if (e.status === 409 || (e.status === 422 && /sha/i.test(e.message))) {
        log.textContent = "The content on GitHub changed since you loaded it (another device or tab?). Publishing now replaces it with your version.";
        go.textContent = "Replace with my version"; go.onclick = () => { go.onclick = () => publish(false); publish(true); };
      } else if (e.status === 401 || e.status === 403) {
        log.textContent = "GitHub refused to save (" + e.message + "). The token has probably expired or isn't allowed to write to " + cfg.repo + ". Sign out, make a new token, and publish again: your edits are kept as a draft.";
        fail("token not allowed to save");
      } else if (e.status === 404) {
        log.textContent = "GitHub answered “Not Found”. That usually means the token isn't allowed to write to " + cfg.repo + ". Sign out, make a new token, and publish again: your edits are kept as a draft.";
        fail("token not allowed to save");
      } else { log.textContent = "Couldn't publish: " + e.message + " Your edits are kept as a draft."; fail(e.message); }
      log.style.color = "var(--warn)";
    }
  }
  async function watchBuild(commit, log) {
    const want = saved, t0 = Date.now();
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      if (saved !== want) return; // a newer publish took over
      const secs = Math.round((Date.now() - t0) / 1000);
      try {
        const r = await fetch(`/${CONTENT}?v=${Date.now()}`, { cache: "no-store" });
        if (r.ok && JSON.stringify(await r.json()) === want) {
          log.textContent = "Live ✓ Your site shows the new version (refresh it if it's open).";
          toast("Your site is live with the changes."); refreshPreview(); return;
        }
      } catch (e) {}
      log.textContent = `Saved to GitHub ✓ Waiting for GitHub Pages to rebuild… ${secs}s`;
    }
    log.textContent = "Saved to GitHub ✓ GitHub Pages is slow right now; the site should update within a few minutes.";
  }

  /* ---------- Start ---------- */
  function start(d) {
    data = d; saved = JSON.stringify(d);
    $("login").hidden = true; $("app").hidden = false;
    $("previewBtn").hidden = false; $("publishBtn").hidden = false; $("logoutBtn").hidden = false;
    $("logoutBtn").textContent = online ? "Sign out / change repo" : "Connect to GitHub";
    $("publishBtn").textContent = online ? "Publish" : "Download content.json";
    if (matchMedia("(max-width: 1100px)").matches) { $("app").classList.add("nopreview"); $("previewBtn").textContent = "Preview"; }
    else $("previewBtn").textContent = "Hide preview";
    const draft = safe(() => JSON.parse(local.get(draftKey())));
    if (draft && draft.json !== saved) {
      $("restoreText").textContent = `You have unpublished edits from ${new Date(draft.t).toLocaleString()}.`;
      $("restore").hidden = false;
      $("restoreYes").onclick = () => { data = JSON.parse(draft.json); $("restore").hidden = true; renderEditor(); changed(); };
      $("restoreNo").onclick = () => { local.del(draftKey()); $("restore").hidden = true; };
    }
    renderTabs(); renderEditor(); changed();
  }
  $("repo").value = cfg.repo; $("branch").value = cfg.branch; $("token").value = cfg.token; $("remember").checked = !!local.get("admin-token");
  async function connect() {
    cfg.repo = $("repo").value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/+$/, "");
    if (!cfg.repo.includes("/")) cfg.repo = cfg.repo.replace(/\.github\.io$/i, "") + "/" + cfg.repo.replace(/\.github\.io$/i, "") + ".github.io";
    $("repo").value = cfg.repo;
    cfg.branch = $("branch").value.trim() || "master";
    cfg.token = $("token").value.trim();
    if (!cfg.token) { $("loginErr").textContent = "Paste a token first, or choose Edit without connecting."; return; }
    $("loginErr").textContent = "Connecting…"; $("connectBtn").disabled = true;
    try {
      const d = await loadRemote();
      if (!(await canWrite())) {
        const e = new Error("no-write"); e.status = "no-write"; throw e;
      }
      online = true;
      local.set("admin-repo", cfg.repo); local.set("admin-branch", cfg.branch);
      if ($("remember").checked) { local.set("admin-token", cfg.token); sess.del("admin-token"); }
      else { sess.set("admin-token", cfg.token); local.del("admin-token"); }
      $("loginErr").textContent = "";
      start(d);
    } catch (e) {
      $("loginErr").textContent = e.status === "no-write" ? `This token can read ${cfg.repo} but is not allowed to save to it, so publishing would fail. Make a new token with the button below (classic token, “public_repo” ticked), or give your fine-grained token “Contents: Read and write” on this repository.`
        : e.status === 0 ? e.message
        : e.status === 401 ? "GitHub rejected the token. Check it was copied fully and hasn't expired."
        : e.status === 404 ? `Couldn't find ${CONTENT} in ${cfg.repo} on branch ${cfg.branch}, or the token has no access to that repository.`
        : e.status === 403 ? "The token lacks permission: it needs Contents: Read and write on this repository."
        : "Couldn't connect: " + e.message;
    }
    $("connectBtn").disabled = false;
  }
  $("connectBtn").onclick = connect;
  $("token").addEventListener("keydown", (e) => { if (e.key === "Enter") connect(); });
  $("offlineBtn").onclick = async () => {
    try {
      const r = await fetch("/" + CONTENT, { cache: "no-cache" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      online = false; start(await r.json());
    } catch (e) { $("loginErr").textContent = "Couldn't load the site's content: " + e.message; }
  };
  $("logoutBtn").onclick = () => {
    local.del("admin-token"); sess.del("admin-token");
    location.reload();
  };
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "s" && data) { e.preventDefault(); if (!$("publishBtn").disabled) $("publishBtn").click(); }
  });
  addEventListener("beforeunload", (e) => { if (data && JSON.stringify(data) !== saved) { e.preventDefault(); e.returnValue = ""; } });
  if (cfg.token) connect();
}
