/* ============================================================
   app.js — the terminal OS running on the fake IBM PC
   ============================================================ */
(function () {
  "use strict";

  const $  = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const machine  = $("#machine");
  const screen   = $("#screen");
  const terminal = $("#terminal");
  const output   = $("#output");
  const inputLine= $("#input-line");
  const promptEl = $("#prompt-label");
  const cmdEl    = $("#cmd");
  const led      = $("#led");
  const hint     = $("#hint");

  const PROMPT = `${SITE.handle}@${SITE.host}:~$`;
  promptEl.textContent = PROMPT;

  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let buffer  = "";           // current typed command
  let history = [];           // command history
  let hIndex  = -1;
  let busy    = false;        // typing animation in progress -> ignore input

  /* ---------- output helpers ---------- */
  function scroll() { terminal.scrollTop = terminal.scrollHeight; }

  function print(html, cls) {
    const d = el("div", "line" + (cls ? " " + cls : ""), html);
    output.appendChild(d);
    scroll();
    return d;
  }
  function blank() { print("&nbsp;"); }

  // print an array of raw text lines (escaped)
  function printLines(arr, cls) {
    arr.forEach((l) => print(l === "" ? "&nbsp;" : esc(l), cls));
  }

  // typewriter print, resolves when done
  function type(text, cls, speed = 8) {
    return new Promise((resolve) => {
      if (prefersReduced) { print(esc(text), cls); return resolve(); }
      const d = print("", cls);
      let i = 0;
      const step = () => {
        d.innerHTML = esc(text.slice(0, i)) + '<span class="cursor">&#9608;</span>';
        i++;
        scroll();
        if (i <= text.length) setTimeout(step, speed);
        else { d.innerHTML = esc(text); resolve(); }
      };
      step();
    });
  }

  /* ---------- mini markdown ---------- */
  function inline(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, '<span class="inv">$1</span>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<span class="bright">$1</span>');
    // bare URLs -> links
    s = s.replace(/(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener">$1</a>');
    return s;
  }
  function renderMarkdown(lines) {
    let inCode = false;
    lines.forEach((raw) => {
      if (raw.trim().startsWith("```")) {
        inCode = !inCode;
        print(inCode ? '<span class="rule">┌─ code ' + "─".repeat(24) + "</span>"
                     : '<span class="rule">└' + "─".repeat(31) + "</span>");
        return;
      }
      if (inCode) { print("<span class='dim'>│ </span>" + esc(raw)); return; }
      if (raw === "") { blank(); return; }
      if (raw.startsWith("# "))  return void print('<span class="bright h1">' + inline(raw.slice(2)) + "</span>");
      if (raw.startsWith("## ")) return void print('<span class="bright">» ' + inline(raw.slice(3)) + "</span>");
      if (raw.startsWith("> "))  return void print('<span class="dim">┃ ' + inline(raw.slice(2)) + "</span>");
      if (/^\s*-\s+/.test(raw))  return void print('<span class="dim"> • </span>' + inline(raw.replace(/^\s*-\s+/, "")));
      print(inline(raw));
    });
  }

  /* ---------- clickable rows ---------- */
  function rowLink(text, cmd) {
    const d = print(text);
    d.classList.add("row");
    d.addEventListener("click", () => run(cmd));
    return d;
  }

  /* ============================================================
     COMMANDS
     ============================================================ */
  const banner = [
"  ███╗   ██╗ ██████╗  ██████╗████████╗    ██████╗ ███████╗",
"  ████╗  ██║██╔═████╗██╔════╝╚══██╔══╝    ██╔══██╗██╔════╝",
"  ██╔██╗ ██║██║██╔██║██║        ██║       ██████╔╝███████╗",
"  ██║╚██╗██║████╔╝██║██║        ██║       ██╔═══╝ ╚════██║",
"  ██║ ╚████║╚██████╔╝╚██████╗   ██║       ██║     ███████║",
"  ╚═╝  ╚═══╝ ╚═════╝  ╚═════╝   ╚═╝       ╚═╝     ╚══════╝",
  ];

  const commands = {
    help() {
      print('<span class="bright">available commands</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      const rows = [
        ["about",     "who I am"],
        ["blog [n]",  "list writeups, or open number n"],
        ["projects",  "things I've built"],
        ["certs",     "certifications"],
        ["talks",     "talks & presentations"],
        ["research",  "research I'm working on"],
        ["contact",   "how to reach me"],
        ["theme",     "cycle phosphor colour (green/amber/ice)"],
        ["banner",    "redraw the header"],
        ["clear",     "wipe the screen"],
        ["help",      "this list"],
      ];
      rows.forEach(([c, d]) =>
        print(`  <span class="bright">${c.padEnd(11)}</span><span class="dim">${d}</span>`));
      blank();
      print('<span class="faint">tip: ↑/↓ history · Tab autocompletes · click list items</span>');
    },

    about() {
      print('<span class="bright h1">' + esc(SITE.name) + "</span>");
      print('<span class="dim">' + esc(SITE.role) + "</span>");
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      printLines(SITE.about);
    },

    whoami() { print(SITE.handle); },
    id()     { print(`uid=1337(${SITE.handle}) gid=1337(hackers) groups=1337(hackers),0(root?)`); },

    blog(arg) {
      const n = parseInt(arg, 10);
      if (!isNaN(n)) return openPost(n - 1);
      print('<span class="bright">writeups & blog</span> <span class="faint">— `blog <n>` to open</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      SITE.blog.forEach((p, i) => {
        const d = el("div", "row");
        d.innerHTML =
          `<span class="bright">[${String(i + 1).padStart(2, "0")}]</span> ` +
          `<span>${esc(p.title)}</span>  <span class="faint">${esc(p.date)}</span><br>` +
          `     <span class="dim">${esc(p.summary)}</span><br>` +
          `     ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}`;
        d.addEventListener("click", () => run("blog " + (i + 1)));
        output.appendChild(d);
      });
      scroll();
    },

    projects() {
      print('<span class="bright">projects</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      SITE.projects.forEach((p) => {
        print(`<span class="bright">▸ ${esc(p.name)}</span>`);
        print(`  <span class="dim">${esc(p.blurb)}</span>`);
        print(`  <span class="faint">stack:</span> ${p.stack.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}`);
        if (p.url) print(`  <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)}</a>`);
        blank();
      });
    },

    certs() {
      print('<span class="bright">certifications</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      SITE.certs.forEach((c) => {
        print(`  <span class="bright">${esc(c.name).padEnd(8)}</span>` +
              `<span class="dim">${esc(c.org).padEnd(18)}</span>` +
              `<span class="faint">${esc(c.year)}   ${esc(c.id || "")}</span>`);
      });
    },
    certifications() { commands.certs(); },

    talks() {
      print('<span class="bright">talks & presentations</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      SITE.talks.forEach((t) => {
        print(`<span class="bright">▸ ${esc(t.title)}</span>`);
        print(`  <span class="dim">${esc(t.venue)}</span> <span class="faint">· ${esc(t.date)}</span>`);
        if (t.note) print(`  <span class="dim">${esc(t.note)}</span>`);
        if (t.url)  print(`  <a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.url)}</a>`);
        blank();
      });
    },

    research() {
      print('<span class="bright">research</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      SITE.research.forEach((r) => {
        print(`<span class="bright">▸ ${esc(r.title)}</span> ` +
              `<span class="tag">${esc(r.status)}</span> <span class="faint">${esc(r.year)}</span>`);
        print(`  <span class="dim">${esc(r.summary)}</span>`);
        if (r.url) print(`  <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a>`);
        blank();
      });
    },

    contact() {
      const c = SITE.contact;
      print('<span class="bright">contact</span>');
      print('<span class="rule">' + "─".repeat(46) + "</span>");
      if (c.email)    print(`  <span class="dim">email   </span> <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
      if (c.github)   print(`  <span class="dim">github  </span> <a href="${esc(c.github)}" target="_blank" rel="noopener">${esc(c.github)}</a>`);
      if (c.twitter)  print(`  <span class="dim">x/twttr </span> <a href="${esc(c.twitter)}" target="_blank" rel="noopener">${esc(c.twitter)}</a>`);
      if (c.linkedin) print(`  <span class="dim">linkedin</span> <a href="${esc(c.linkedin)}" target="_blank" rel="noopener">${esc(c.linkedin)}</a>`);
      if (c.pgp)      print(`  <span class="dim">pgp     </span> <span class="faint">${esc(c.pgp)}</span>`);
    },

    theme() { cycleTheme(); },
    banner() { banner.forEach((l) => print('<span class="bright">' + esc(l) + "</span>")); },

    clear() { output.innerHTML = ""; },
    cls()   { output.innerHTML = ""; },

    ls() {
      print("about  blog/  projects/  certs/  talks/  research/  contact  <span class='dim'>.secrets</span>");
    },
    cat(a) {
      if (a === ".secrets") return print('<span class="err">cat: .secrets: Permission denied</span>');
      if (a) return print(`<span class="err">cat: ${esc(a)}: No such file</span>`);
      print("usage: cat &lt;file&gt;");
    },
    sudo() {
      print('<span class="err">' + esc(SITE.handle) + " is not in the sudoers file. This incident will be reported.</span>");
    },
    exit()  { print('<span class="dim">nice try. there is no escape from the mainframe.</span>'); },
    pwd()   { print("/home/" + SITE.handle); },
    date()  { print(new Date().toString()); },
    echo(a, raw) { print(esc(raw || "")); },
    uname() { print("BlackBox OS 3.30 (IBM 5150) i8088 phosphor-green"); },
  };

  // aliases
  commands.home = commands.about;
  commands["--help"] = commands.help;

  function openPost(idx) {
    const p = SITE.blog[idx];
    if (!p) return print('<span class="err">no such post. try `blog`.</span>');
    print('<span class="rule">' + "═".repeat(46) + "</span>");
    print(`<span class="faint">${esc(p.date)} · ${p.tags.join(", ")}</span>`);
    blank();
    renderMarkdown(p.body);
    blank();
    print('<span class="rule">' + "═".repeat(46) + "</span>");
    rowLink('<span class="dim">← back to `blog` index</span>', "blog");
  }

  /* ============================================================
     RUN / PARSE
     ============================================================ */
  function run(raw) {
    const line = raw.trim();
    // echo the command as a prompt line
    print(`<span class="prompt">${PROMPT}</span> ${esc(line)}`);
    if (!line) return;

    history.unshift(line);
    hIndex = -1;

    const [name, ...rest] = line.split(/\s+/);
    const arg = rest.join(" ");
    const fn = commands[name.toLowerCase()];
    if (fn) {
      try { fn(rest[0], arg); }
      catch (e) { print('<span class="err">error: ' + esc(e.message) + "</span>"); }
    } else {
      print(`<span class="err">command not found: ${esc(name)}</span> <span class="faint">— type \`help\`</span>`);
    }
  }

  /* ============================================================
     INPUT
     ============================================================ */
  function render() { cmdEl.textContent = buffer; }

  function autocomplete() {
    const names = Object.keys(commands).filter((k) => typeof commands[k] === "function");
    const uniq = [...new Set(names)];
    const m = uniq.filter((c) => c.startsWith(buffer.toLowerCase()));
    if (m.length === 1) { buffer = m[0] + " "; render(); }
    else if (m.length > 1) {
      print(`<span class="prompt">${PROMPT}</span> ${esc(buffer)}`);
      print('<span class="dim">' + m.join("  ") + "</span>");
    }
  }

  function onKey(e) {
    if (busy) return;
    // ignore modifier combos except our own
    if (e.metaKey || e.ctrlKey) {
      if (e.key.toLowerCase() === "l") { e.preventDefault(); commands.clear(); }
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = buffer; buffer = ""; render();
      run(cmd);
    } else if (e.key === "Backspace") {
      e.preventDefault(); buffer = buffer.slice(0, -1); render();
    } else if (e.key === "Tab") {
      e.preventDefault(); autocomplete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIndex < history.length - 1) { hIndex++; buffer = history[hIndex] || ""; render(); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIndex > 0) { hIndex--; buffer = history[hIndex] || ""; }
      else { hIndex = -1; buffer = ""; }
      render();
    } else if (e.key.length === 1) {
      buffer += e.key; render();
    }
  }

  /* ---------- theme ---------- */
  const themes = ["green", "amber", "ice"];
  function cycleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "green";
    const next = themes[(themes.indexOf(cur) + 1) % themes.length];
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("phos", next); } catch (_) {}
    print(`<span class="dim">phosphor set to ${next}.</span>`);
  }
  (function initTheme() {
    let t = "green";
    try { t = localStorage.getItem("phos") || "green"; } catch (_) {}
    document.documentElement.setAttribute("data-theme", t);
  })();

  /* ============================================================
     BOOT SEQUENCE
     ============================================================ */
  const bootLines = [
    { t: "IBM Personal Computer  ·  BlackBox BIOS v3.30", d: 120 },
    { t: "(C) 1981, 2025  no-rights-reserved                 ", d: 60 },
    { t: "", d: 40 },
    { t: "Testing memory ...", d: 120 },
  ];

  async function boot() {
    led.classList.add("on");
    machine.classList.add("powering");
    hint.textContent = "";

    if (prefersReduced) { finishBoot(true); return; }

    await wait(650);
    for (const b of bootLines) { print('<span class="dim">' + esc(b.t) + "</span>"); await wait(b.d); }

    // memory count-up
    const memLine = print('<span class="dim">0 KB OK</span>');
    for (let k = 0; k <= 640; k += 64) {
      memLine.innerHTML = `<span class="dim">${k} KB OK</span>`;
      await wait(35);
    }
    await wait(200);
    print('<span class="dim">Detecting drives ... </span><span class="bright">FDD0 HDD0 OK</span>');
    await wait(160);
    print('<span class="dim">Loading BlackBox OS from C: ...</span>');
    await wait(300);
    print('<span class="dim">Starting shell ...</span>');
    await wait(350);
    commands.clear();
    finishBoot(false);
  }

  async function finishBoot(instant) {
    banner.forEach((l) => print('<span class="bright">' + esc(l) + "</span>"));
    blank();
    if (instant) {
      print('<span class="dim">' + esc(SITE.name) + " · " + esc(SITE.role) + "</span>");
    } else {
      await type(SITE.name + " · " + SITE.role, "dim", 10);
    }
    blank();
    print('<span class="faint">' + '─'.repeat(46) + '</span>');
    print('type <span class="bright">help</span> for commands, or click a key below. try <span class="bright">about</span>.');
    blank();
    inputLine.hidden = false;
    hint.innerHTML = 'click the screen and type <code>help</code> · or tap a key below';
    scroll();
    terminal.focus();
    busy = false;
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ============================================================
     WIRING
     ============================================================ */
  // keyboard: capture typing anywhere once booted
  document.addEventListener("keydown", (e) => {
    // let the user copy with ctrl+c etc when selecting
    if (window.getSelection().toString() && (e.ctrlKey || e.metaKey)) return;
    onKey(e);
  });

  // focus the terminal when clicking the screen
  screen.addEventListener("click", () => { if (!window.getSelection().toString()) terminal.focus(); });

  // quick-link keys on the system unit
  document.querySelectorAll(".quicklinks button").forEach((b) => {
    b.addEventListener("click", () => { if (!busy) run(b.dataset.cmd); terminal.focus(); });
  });

  // theme knob
  $("#theme-toggle").addEventListener("click", cycleTheme);

  // "P" toggles theme as a shortcut when not typing letters into a command...
  // (handled via command `theme`; knob + command cover it)

  busy = true;
  boot();
})();
