# Portfolio redesign (proposal A) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the live single page with the approved two-track layout (timelines, sticky track bars, chapter nav at every width) without losing any content.

**Architecture:** Static `index.html` + `styles.css` at the repo root, inline scripts at the bottom of `index.html`, no build step. The new markup, CSS and scripts are produced once from the approved prototype's generator (reading the current `index.html`), then cleaned and committed as plain static files. Two small verification tools, committed under `tools/`, act as the test suite.

**Tech Stack:** HTML, CSS, vanilla JS; Python 3 (stdlib only) and Node 22 with headless Chrome over CDP for verification.

**Spec:** `docs/superpowers/specs/2026-12-08-portfolio-redesign-design.md`

## Global Constraints

- No em dash (U+2014) in visible copy.
- Every job, project, link, PDF, video and skill tag on today's page stays (spec section 3).
- No project counts, no "fourteen", no 01 to 14 numbering (spec section 2, anti-goals).
- Section ids `about`, `projects`, `experience`; case ids `proj-*` and `exp-*` unchanged; `#journey` removed (spec 5.1).
- Hero chart colours on the dark panel: copper `#d6843f`, teal `#2fa797` (spec 5.2).
- Small copper text `#8a4a12` (spec 5.8).
- Breakpoints: 1100px, 900px, 640px widths; 600px and 500px heights (spec 6).
- Tokens keep the documented names: `--paper`, `--ink`, `--copper`, `--teal`, `--font-display`, `--font-body`.
- Head, meta tags, Google Analytics tag, favicon and `404.html` unchanged.
- Commits reference `(#42)`; commit messages in Portuguese like the repo history; end with the Co-Authored-By line.

## Review Focus

1. A phone between 321 and 430px with long titles in the track bar: title ellipsis, buttons never pushed off screen. Pinned by check-layout at 320, 375, 390, 430 (Task 1 test `trackbar_fits`).
2. Landing on a deep link (`/#proj-homelab`, `/#experience`) from outside: the target lands below the sticky nav and track bar, not under them. Pinned by `deep_link_offset` (Task 1).
3. A keyboard user tabbing through the timeline and the hero chart: focus is visible and tooltips show on focus. Pinned by `focus_tooltip` (Task 1).
4. A video facade clicked on a phone: the iframe replaces the facade at the same size and uses `youtube-nocookie.com`. Pinned by `facade_swap` (Task 1).
5. A visitor with `prefers-reduced-motion: reduce`: the stars stand still, nothing is hidden. Pinned by `reduced_motion` (Task 1).

---

### Task 1: Verification tools

**Files:**
- Create: `tools/audit-content.py`
- Create: `tools/check-layout.mjs`

**Interfaces:**
- Produces: `python tools/audit-content.py <old.html> <new.html>`, exit 0 when nothing was lost, prints one line per difference. `node tools/check-layout.mjs <url>`, exit 0 when every check passes at every size, prints `PASS <check> <size>` / `FAIL <check> <size>: <detail>`. Env `CHROME` overrides the Chrome path.

- [ ] **Step 1: Write `audit-content.py`** (stdlib `html.parser`). It collects from each file: the set of case ids (`id` starting `proj-` or `exp-`); per case id, the list of skill chip texts; the set of external `href`s (http, https, and links to `.pdf`); the set of YouTube video ids found in `youtube.com/embed/`, `youtube-nocookie.com/embed/` or `data-id` attributes; the set of local `img src`. It reports anything in old missing from new. Expected differences are none.

- [ ] **Step 2: Write `check-layout.mjs`** with these checks, run at 320x640, 375x812, 390x844, 430x932, 844x390, 768x1024, 820x1180, 1024x768, 1100x800, 1366x768, 1440x900, 1920x1080, 2560x1440:
  - `no_overflow`: `documentElement.scrollWidth === clientWidth`.
  - `images`: no `img` with `complete && naturalWidth === 0` after scrolling the page.
  - `hero_titles`: `h1` text contains "Software Engineer" and "Mechanical Engineer".
  - `nav_links`: three visible links in `#navbar` named About, Software, Mechanical; at width 640 or less each is at least 44px tall.
  - `trackbar_fits`: after scrolling to `#proj-homelab` + 200px, `.tbar` right edge within the viewport, its chip reads `2026` and its title `Homelab Infrastructure`; when height > 500, `.tbar` top is between nav bottom + 4 and + 14; when height 500 or less, its computed position is not `sticky`.
  - `deep_link_offset`: load `<url>#proj-homelab`; the case `h3` top is below the nav bottom and below the track bar bottom (height > 500).
  - `scroll_spy` (1440x900 and 390x844): after scrolling to `#experience` + 200px, the Mechanical nav link has class `on` and the others do not.
  - `no_counts`: visible text matches neither `/\b(14|fourteen)\b\s+(software\s+)?projects/i` nor contains U+2014; no element with class `num` inside `.case`.
  - `tap_targets`: every visible `a`/`button` not inside `p`, `.prose`, `svg` or a figure note is at least 44px tall.
  - At 1440x900 only: `focus_tooltip` (focus the first hero chart mark, expect a visible `.tipbox.on`), `facade_swap` (click the first `.yt`, expect an `iframe` whose `src` contains `youtube-nocookie.com/embed/`), `reduced_motion` (emulate `prefers-reduced-motion: reduce`, reload, expect the pause button text `Play the stars`).

- [ ] **Step 3: Run both against today's page to see them fail on the new requirements**

Run: `python tools/audit-content.py index.html index.html` → exit 0 (sanity).
Run: `python -m http.server 8092` in the worktree, then `node tools/check-layout.mjs http://127.0.0.1:8092/index.html`
Expected: FAIL lines for `trackbar_fits`, `deep_link_offset`, `facade_swap`, `reduced_motion` (today's page has none of these) and PASS for `no_overflow`.

- [ ] **Step 4: Commit** `tools/` with message `Adiciona ferramentas de verificação de conteúdo e de layout (#42)`.

### Task 2: New page markup and scripts

**Files:**
- Modify: `index.html` (body and inline scripts replaced; `<head>` and the gtag block kept byte for byte)
- Create: `assets/icons/github.svg`, `assets/icons/linkedin.svg`, `assets/icons/bitbucket.svg`, `assets/icons/pdf.svg` (CC0, gilbarbara/logos; PDF icon is a plain document glyph)
- Generator (throwaway, outside the repo): `<scratchpad>/hybrids-src/extract.py`, `build.py`, `build_c.py`, `build_c1v3.py`

**Interfaces:**
- Consumes: Task 1 tools.
- Produces: the DOM contract Task 3 styles and Task 1 checks rely on: `header#home.hero` with `canvas#sky` and `button.pause`; `nav#navbar.top` with `.name`, `.links a[href="#about|#projects|#experience"]`, `.nav-r`; `main#main-content`; `section#about`; `section#projects.track.soft` containing `ol.tl.soft#software-timeline`, `.tbar.soft`, `.cases > article.case#proj-*`; `section#experience.track.mech` containing `ol.tl.mech#mechanical-timeline`, `.tbar.mech`, `.cases > article.case.role#exp-*`; timeline rows `a.row[data-y]` with `b` short title; `footer.close`.

- [ ] **Step 1: Regenerate content from the worktree's `index.html`** with `extract.py`, so the content matches `main` exactly.
- [ ] **Step 2: Update the generator** to the spec where the prototype differs:
  - ids: `software` → `projects`, `mechanical` → `experience`, `software-index` → `software-timeline`, `mechanical-index` → `mechanical-timeline`, skip-link target `main-content`; the nav brand links to `#home`.
  - "Ongoing" pill after the date on timeline rows whose journey entry has `ongoing: true` (Rodada, Homelab, This Portfolio Website), markup `<span class="ongoing-pill">Ongoing</span>`.
  - hero chart colours `#d6843f` / `#2fa797`.
  - icon paths `assets/icons/*.svg`.
  - output only `<body>` content plus the scripts; the page shell is today's `<head>` and gtag block.
- [ ] **Step 3: Format the markup** with one block element per line and two-space indentation (section, header, nav, main, footer, div, article, aside, ol, ul, li, p, h1 to h4, figure, dl), leaving inline content untouched.
- [ ] **Step 4: Run the content audit**

Run: `git show main:index.html > ../old-index.html && python tools/audit-content.py ../old-index.html index.html`
Expected: exit 0, no missing ids, chips, links, videos or images.
- [ ] **Step 5: Commit** `Reescreve a página em duas vertentes com linhas temporais (#42)`.

### Task 3: Stylesheet

**Files:**
- Modify: `styles.css` (replaced)

**Interfaces:**
- Consumes: Task 2 DOM contract.

- [ ] **Step 1: Take the prototype's final stylesheet** (the inline `<style>` of the approved `c1-a.html`, regenerated with Task 2's changes) and prune rules whose selectors match nothing in the new `index.html`, using the browser (`document.querySelector` per selector; keep `:root`, `@keyframes`, `@media` wrappers with surviving rules, and state selectors such as `:hover`, `.on`, `[aria-pressed]`, `.swap`, `[hidden]` by testing the selector with the state part removed).
- [ ] **Step 2: Rename tokens** `--display` → `--font-display`, `--body` → `--font-body`; keep `--paper`, `--ink`, `--copper`, `--teal`, their variants and `--copper-ink: #8a4a12`.
- [ ] **Step 3: Format** one declaration block per rule, comments kept as section headers (Tokens, Base, Hero, Nav, About, Timeline, Track bar, Cases, Footer, Responsive), media queries at the end of the file in the order 1100, 900, 640, height 600, height 500, reduced motion.
- [ ] **Step 4: Prove the cleanup changed nothing visible:** record, at 390x844 and 1440x900, the page height and the `getBoundingClientRect()` of every element with an `id` plus every `h2`/`h3`, first with the unpruned CSS and then with the final file.
Expected: identical numbers.
- [ ] **Step 5: Run the layout checks**

Run: `node tools/check-layout.mjs http://127.0.0.1:8092/index.html`
Expected: PASS for every check at every size.
- [ ] **Step 6: Commit** `Substitui o styles.css pelo sistema do redesign (#42)`.

### Task 4: Documentation

**Files:**
- Modify: `CLAUDE.md` (Architecture, mobile notes; spec section 7)

- [ ] **Step 1:** Rewrite the section order, replace the Journey and projects-index paragraphs with the timeline and track-bar rules, update the mobile notes (nav links at every width, two rows at 640px and below, no `nav-break`), mention `tools/audit-content.py` and `tools/check-layout.mjs` under Commands.
- [ ] **Step 2:** the count of U+2014 in `CLAUDE.md` unchanged from before the edit (existing ones only), and no mention of `#journey`, `.index-card` or `+N` left.
- [ ] **Step 3: Commit** `Atualiza o CLAUDE.md para a nova estrutura (#42)`.

### Task 5: Final verification

- [ ] **Step 1:** Re-run both tools; expected all PASS and exit 0.
- [ ] **Step 2:** Screenshot 390x844 and 1440x900 at hero, software timeline, a case with the track bar, mechanical timeline, footer; read each against the spec.
- [ ] **Step 3:** Check every fact in the facts strips against its case text (spec 5.5 table); drop any that does not match.
- [ ] **Step 4:** Report to the owner; push and PR only on the owner's word.
