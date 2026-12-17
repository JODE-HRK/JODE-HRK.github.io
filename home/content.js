/* =====================================================================
   YOUR SITE CONTENT — edit this file only.
   Everything on the page is generated from the object below.
   Tips:
   - Keep the quotes and commas. Each item in a list is { ... }, separated by commas.
   - Text fields accept simple HTML, e.g. <a href="...">link</a> or <b>bold</b>.
   - Put images in home/img/ and PDFs in files/ (at the repo root).
   ===================================================================== */

window.SITE = {
  /* ---------- Profile ---------- */
  profile: {
    name: "JODE",
    // Used to bold your name in author lists. Add every spelling you publish under.
    nameVariants: ["JODE", "Your Name"],
    title: "Ph.D. Candidate",
    affiliation: "Department of Computer Science, Your University",
    location: "City, Country",
    photo: "/home/img/profile.svg",
    email: "944515842 [at] qq [dot] com",
    links: [
      { label: "Email",          url: "mailto:944515842@qq.com" },
      { label: "Google Scholar", url: "https://scholar.google.com/" },
      { label: "GitHub",         url: "https://github.com/JODE-HRK" },
      { label: "Blog",           url: "/archive/" },
      { label: "ORCID",          url: "https://orcid.org/" },
      { label: "LinkedIn",       url: "https://www.linkedin.com/" },
      { label: "CV (PDF)",       url: "/files/cv.pdf" }
    ],
    bio: [
      "I am a Ph.D. candidate at <a href='#'>Your University</a>, advised by <a href='#'>Prof. Advisor Name</a>. My research focuses on <b>topic A</b>, <b>topic B</b>, and their applications to <b>topic C</b>.",
      "Before that, I received my B.S. from <a href='#'>Another University</a>. I am broadly interested in building systems that are efficient, reliable, and useful in the real world."
    ],
    interests: ["Research interest 1", "Research interest 2", "Research interest 3", "Research interest 4"],
    // Optional banner shown under the bio. Set to "" to hide.
    announcement: "I am on the job market for 2027 — feel free to reach out!"
  },

  /* ---------- News (newest first) ---------- */
  news: [
    { date: "2026-12", text: "Our paper <i>Paper Title Three</i> was accepted to <b>Conference 2027</b>." },
    { date: "2026-10", text: "Gave an invited talk at <b>Some Lab</b> on my recent work." },
    { date: "2026-07", text: "Started a summer research internship at <b>Company Research</b>." },
    { date: "2026-05", text: "Received the <b>Outstanding Student Award</b>." },
    { date: "2026-03", text: "Served as a reviewer for <b>Conference 2026</b>." },
    { date: "2025-11", text: "Passed my Ph.D. qualifying exam." },
    { date: "2025-09", text: "Presented a poster at <b>Workshop 2025</b>." }
  ],
  newsShown: 5, // how many news items show before "Show all"

  /* ---------- Publications ----------
     type: "conference" | "journal" | "preprint" | "workshop" | "thesis"
     links: any of pdf, arxiv, code, slides, poster, video, project — leave out what you don't have.
     note: optional badge text, e.g. "Oral", "Best Paper Award".
     bibtex: optional; shows a "BibTeX" toggle with copy button.          */
  publications: [
    {
      title: "Paper Title Three: A Descriptive Subtitle",
      authors: "Your Name, Coauthor A, Coauthor B, Advisor Name",
      venue: "Conference on Something (CONF)",
      year: 2027,
      type: "conference",
      note: "Oral",
      selected: true,
      links: { pdf: "#", arxiv: "#", code: "#" },
      bibtex: "@inproceedings{name2027three,\n  title={Paper Title Three},\n  author={Name, Your and A, Coauthor and B, Coauthor and Name, Advisor},\n  booktitle={CONF},\n  year={2027}\n}"
    },
    {
      title: "Paper Title Two",
      authors: "Coauthor C*, Your Name*, Advisor Name",
      venue: "Journal of Something, vol. 12",
      year: 2026,
      type: "journal",
      selected: true,
      links: { pdf: "#", code: "#", slides: "#" }
    },
    {
      title: "Paper Title One",
      authors: "Your Name, Advisor Name",
      venue: "Workshop on Something @ CONF",
      year: 2025,
      type: "workshop",
      note: "Best Paper Award",
      links: { pdf: "#", poster: "#" }
    },
    {
      title: "A Preprint Under Review",
      authors: "Your Name, Coauthor D",
      venue: "arXiv preprint",
      year: 2026,
      type: "preprint",
      links: { arxiv: "#" }
    }
  ],
  publicationsFootnote: "* denotes equal contribution.",

  /* ---------- Activities ---------- */
  activities: [
    {
      heading: "Invited Talks",
      items: [
        { date: "2026-10", text: "<b>Talk title</b> — Some Lab, Some University" },
        { date: "2026-04", text: "<b>Talk title</b> — Reading group, Company" }
      ]
    },
    {
      heading: "Professional Service",
      items: [
        { date: "", text: "Reviewer: CONF 2025, 2026; Journal of Something" },
        { date: "", text: "Program committee: Workshop 2026" }
      ]
    },
    {
      heading: "Teaching",
      items: [
        { date: "Fall 2025", text: "Teaching Assistant, <i>CS 101: Intro to Something</i>" },
        { date: "Spring 2025", text: "Teaching Assistant, <i>CS 202: Advanced Something</i>" }
      ]
    },
    {
      heading: "Mentoring & Outreach",
      items: [
        { date: "2026", text: "Mentored two undergraduate research students" }
      ]
    }
  ],

  /* ---------- Short CV ---------- */
  cv: {
    education: [
      { period: "2023 – present", title: "Ph.D. in Computer Science", place: "Your University", detail: "Advisor: Prof. Advisor Name" },
      { period: "2021 – 2023",    title: "M.S. in Computer Science",  place: "Your University" },
      { period: "2017 – 2021",    title: "B.S. in Something",         place: "Another University", detail: "GPA 3.9/4.0, graduated with honors" }
    ],
    experience: [
      { period: "Summer 2026", title: "Research Intern", place: "Company Research", detail: "Worked on project X with mentor Y." },
      { period: "2022 – 2023", title: "Research Assistant", place: "Some Lab" }
    ],
    awards: [
      { period: "2026", title: "Outstanding Student Award", place: "Your University" },
      { period: "2025", title: "Best Paper Award", place: "Workshop on Something" },
      { period: "2023", title: "Graduate Fellowship", place: "Funding Agency" }
    ],
    skills: ["Python", "PyTorch", "C++", "LaTeX", "Linux"]
  },

  /* ---------- Photos ----------
     Put image files in home/img/gallery/ and list them here. */
  photos: [
    { src: "/home/img/gallery/photo1.svg", caption: "Presenting at Conference 2026" },
    { src: "/home/img/gallery/photo2.svg", caption: "Lab retreat, 2026" },
    { src: "/home/img/gallery/photo3.svg", caption: "Poster session, Workshop 2025" },
    { src: "/home/img/gallery/photo4.svg", caption: "Summer internship team" },
    { src: "/home/img/gallery/photo5.svg", caption: "Hiking after the deadline" },
    { src: "/home/img/gallery/photo6.svg", caption: "Graduation day" }
  ],

  footer: "Last updated: December 2026"
};
