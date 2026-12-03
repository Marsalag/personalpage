# hacker terminal — a portfolio on a 1981 IBM PC

A personal site for a security researcher, styled as an old IBM 5151 monochrome
CRT with an interactive shell. Post **blogs/writeups**, showcase **projects**,
**certifications**, **talks**, and **research** — all navigated by typing
commands (or clicking the keys on the beige system unit).

Pure static site — no build step, no framework. HTML + CSS + vanilla JS.

## Run it

Any static file server works. From this folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

or

```bash
npx --yes serve .        # http://localhost:3000
```

Opening `index.html` directly (file://) also works.

## Make it yours

**Everything about you lives in one file:** `assets/js/content.js`.

- `SITE.handle` → the name in the shell prompt (`handle@blackbox:~$`)
- `SITE.name`, `SITE.role`, `SITE.about` → the `about` command
- `SITE.contact` → the `contact` command (drop `""` to hide a field)
- `SITE.blog[]` → writeups. Newest first. The `body` supports mini-markdown:
  `# H1`, `## H2`, `` `code` ``, `**bold**`, `- lists`, `> quotes`, and
  fenced ```` ``` ```` code blocks. URLs auto-link.
- `SITE.projects[]`, `SITE.certs[]`, `SITE.talks[]`, `SITE.research[]`

No IDs to wire up — the terminal reads the arrays directly.

## Commands

`help about blog [n] projects certs talks research contact theme banner clear`
plus a few easter eggs (`whoami`, `id`, `sudo`, `ls`, `uname`, `pwd`, …).

- **↑ / ↓** — command history
- **Tab** — autocomplete
- **Ctrl/Cmd + L** — clear
- Click any list item to open it
- The knob on the monitor (or the `theme` command) cycles the phosphor colour:
  **green → amber → ice**. Choice is remembered.

## Files

```
index.html                the machine (monitor + case markup)
assets/css/style.css       CRT + IBM case styling, themeable via CSS vars
assets/js/content.js       ← YOUR content
assets/js/app.js           terminal engine (boot, parser, renderer)
```

## Deploy

It's static, so anything works: GitHub Pages, Netlify, Vercel, Cloudflare
Pages, or `fly.io` (like the reference site). For GitHub Pages, push this
folder and enable Pages on the branch — no build command needed.
# personalpage
