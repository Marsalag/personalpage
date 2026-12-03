/* ============================================================
   CONTENT  —  edit everything about you here.
   This is the ONE file you touch to add blogs / projects / etc.
   Markdown-ish is supported in blog bodies:
     # H1   ## H2   `code`   **bold**   - list   ``` fenced code ```
   ============================================================ */

const SITE = {
  banner: "beingLuky",
  /* who you are ------------------------------------------------ */
  handle: "n0ct",                 // shows up in the shell prompt: n0ct@blackbox:~$
  name:   "Your Name",
  role:   "Security Researcher · Penetration Tester · CTF Player",
  host:   "blackbox",

  about: [
    "I break things on purpose so they don't break by accident.",
    "",
    "By day I'm a penetration tester focused on web app and cloud security.",
    "By night I play CTFs, write about exploits I find interesting, and",
    "reverse-engineer whatever refuses to explain itself.",
    "",
    "Interests: web exploitation · binary reversing · cloud/AD attack paths ·",
    "detection engineering · building small offensive tooling.",
    "",
    "Type `help` to see everything this terminal can do.",
  ],

  /* how to reach you ------------------------------------------ */
  contact: {
    email:    "you@example.com",
    github:   "https://github.com/yourhandle",
    twitter:  "https://x.com/yourhandle",
    linkedin: "https://www.linkedin.com/in/yourhandle",
    pgp:      "0xDEADBEEFCAFEBABE",   // set "" to hide
  },

  /* ---------------- BLOG / WRITEUPS ---------------- */
  /* newest first. `body` uses the mini-markdown above.           */
  blog: [
    {
      id: "protecting-database-lookups",
      title: "Protecting database lookups from SQL injection",
      date: "2025-07-28",
      tags: ["web", "secure-coding"],
      summary: "Treat lookup values as data and limit what the application can read.",
      body: [
        "# Protecting database lookups",
        "",
        "Pass lookup values to parameterized queries so the database treats them as data.",
        "Check permissions on the server before returning a record, and give the application account only the database access it needs.",
        "Test that the lookup handles unexpected input and rejects requests for records the caller cannot read.",
      ],
    },
    {
      id: "hello-phosphor",
      title: "Booting the lab: why I write these up",
      date: "2025-06-01",
      tags: ["meta", "notes"],
      summary: "Notes-to-self that turned into a blog. What you'll find here and how it's organised.",
      body: [
        "# Booting the lab",
        "",
        "Every box I own or am paid to test leaves a trail of half-finished",
        "notes. This is where the good ones get cleaned up.",
        "",
        "Expect: **web exploitation**, **reversing**, **cloud/AD**, and the",
        "occasional bit of offensive tooling I couldn't help writing.",
        "",
        "- Writeups are sanctioned targets or CTFs only.",
        "- If a technique is dual-use, I lean on the defensive takeaway.",
        "- Tooling links live under `projects`.",
        "",
        "Type `blog` to see the index, or `blog <n>` to open one.",
      ],
    },
  ],

  /* ---------------- PROJECTS ---------------- */
  projects: [
    {
      name: "recon-forge",
      blurb: "Async recon orchestrator: subdomain enum + probing + screenshotting into one report.",
      stack: ["Go", "SQLite", "chromedp"],
      url: "https://github.com/yourhandle/recon-forge",
    },
    {
      name: "burp-notes",
      blurb: "Burp extension that turns marked requests into structured markdown findings.",
      stack: ["Java", "Montoya API"],
      url: "https://github.com/yourhandle/burp-notes",
    },
    {
      name: "ctf-scaffold",
      blurb: "One command to spin up a per-challenge workspace: notes, exploit.py, and a solve harness.",
      stack: ["Python", "pwntools"],
      url: "https://github.com/yourhandle/ctf-scaffold",
    },
  ],

  /* ---------------- CERTIFICATIONS ---------------- */
  certs: [
    { name: "OSCP",  org: "OffSec",       year: "2024", id: "OS-XXXXX" },
    { name: "OSWE",  org: "OffSec",       year: "2025", id: "OS-XXXXX" },
    { name: "CRTP",  org: "Altered Sec.", year: "2023", id: "—" },
    { name: "eJPT",  org: "INE",          year: "2022", id: "—" },
  ],

  /* ---------------- TALKS ---------------- */
  talks: [
    {
      title: "Sealed records & string-built SQL: anatomy of a CTF chain",
      venue: "Local Sec Meetup",
      date:  "2025-09",
      url:   "",
      note:  "Live walkthrough of the Pentower chain.",
    },
    {
      title: "From foothold to domain: cloud + AD attack paths",
      venue: "BSides (submitted)",
      date:  "2025-11",
      url:   "",
      note:  "How identity misconfig becomes lateral movement.",
    },
  ],

  /* ---------------- RESEARCH ---------------- */
  research: [
    {
      title: "Cache deception in edge-rendered apps",
      status: "ongoing",
      year: "2025",
      summary: "Mapping when CDN/edge caches can be tricked into serving another user's authenticated response.",
      url: "",
    },
    {
      title: "Deserialization sinks in modern Java frameworks",
      status: "draft",
      year: "2024",
      summary: "A survey of gadget availability after recent JDK hardening.",
      url: "",
    },
  ],
};
