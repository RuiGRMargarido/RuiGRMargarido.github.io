# CLAUDE.md

Guidance for coding agents working in this repository.

This is the single source of truth. `AGENTS.md` is a pointer to this file, so that Claude Code and Codex share one set of instructions instead of two copies that drift apart. Keep edits here.

## What this is

Rui Margarido's personal portfolio site (`RuiGRMargarido.github.io`): a static HTML/CSS/vanilla-JS single-page site, no framework.

He is a Mechanical Engineer who managed the mesh factory at Baptista e Irmão SA for seven years (04/2018 to 08/2025) **while** taking a Software Engineering degree at ISEP (2023, concluded 2026). The two tracks ran in parallel, not in sequence, and that concurrency is the central story the site is built to communicate. The hero chart (two bars that overlap from 2023 to 2025) and the two track timelines exist specifically to make it visible.

## Commands

```bash
npm install     # installs webpack tooling (only needed for local preview, see below)
npm start       # webpack-dev-server on http://localhost:8080, live-reload
npm run build   # webpack production build into dist/
```

There is no test suite (`npm test` is a placeholder that exits non-zero) and no lint config. Two verification tools under `tools/` stand in for one:

```bash
python tools/audit-content.py <old.html> index.html     # reports any case, skill chip, link, video or image the new page lost
node tools/check-layout.mjs http://127.0.0.1:8092/      # headless Chrome at 13 screen sizes: overflow, nav, track bar, deep links, tap targets...
```

Serve the repo first (`python -m http.server 8092`) for `check-layout.mjs`; it needs Chrome (override the path with `CHROME`). Run the audit against `git show main:index.html` before any large markup change, and both tools before committing.

**Important:** GitHub Pages serves `index.html` and `styles.css` directly from the repository root of the `main` branch. There is no build step in the deployment path. `webpack`/`dist/` exist in the repo but are not what gets published; `npm start` is only a convenience for local preview, and is required for embedded YouTube videos to actually load, since they refuse to embed under a `file://` origin.

A plain static server (`python -m http.server <port>`) is enough for everything except the YouTube embeds, and is the quicker option when checking layout.

## Architecture

Everything lives in two files at the repo root: `index.html` and `styles.css`. All interactive behavior is in inline `<script>` blocks at the bottom of `index.html` (no separate JS files, no build-time bundling of app logic; `js/app.js` is an empty leftover and unused).

Section order in `index.html`:

`header#home` (hero) → `nav#navbar` (sticky) → `#about` → `#projects` (Software track) → `#experience` (Mechanical track) → `footer`

Each track section is a heading, a timeline, a sticky track bar and the full case studies (`.cases > article.case`, ids `proj-*` in `#projects`, `exp-*` in `#experience`).

- **Timelines** (`ol.tl.soft#software-timeline`, `ol.tl.mech#mechanical-timeline`) place every entry by date, newest first, grouped under a year (software) or a period (mechanical), with no numbering. Each project entry is one `a.row[data-y]` link to its case study: a thumbnail, the date label, the short title in `b` and the one-line teaser. Thumbnail source, in order: the case's first figure (SVGs shown whole with `contain`, photos cropped with `cover`), else its first video's YouTube thumbnail, else its first facts-strip number set in type. Milestones (degree started and finished, leaving a job, certifications) are `li.ms` rows in the track colour, linked when they have a target. Ongoing work carries `<span class="ongoing-pill">Ongoing</span>` after the date (today: Rodada, Homelab, This Portfolio Website); remove it when a project ends.
- **Track bar** (`.tbar.soft` / `.tbar.mech`) sticks under the nav while that track's cases are on screen. Its script reads everything from the timeline: the year chip is the matching row's `data-y` and the title is its `b`, so a new case needs its timeline row or the bar falls back to the case's `h3`. Prev/next buttons step through the cases; "Timeline ↑" returns to the timeline.
- **Case studies** keep all their content (facts strip, prose, status, links, "Skills used" chips in `ul.chips`, figures, videos). Videos are click-to-play facades (`button.yt[data-id]`) that swap in a `youtube-nocookie.com` iframe on click; add new videos the same way, never as eager iframes.
- **`#experience`** holds the full-depth mechanical engineering roles (BIL, LWC Metal, Jamarcol), each with logo, dates, description, skills and embedded videos.

The hero includes a `<canvas id="sky">` star-field animation (vanilla JS, no library) with a visible "Pause the stars" button; it starts paused under `prefers-reduced-motion` and stops its `requestAnimationFrame` loop via `IntersectionObserver` when scrolled out of view. Below it, an SVG chart of the two careers; each mark links to its section and shows a tooltip on hover and on keyboard focus.

Design tokens live at the top of `styles.css` as CSS custom properties: `--paper`, `--ink`, `--navy` (hero), `--copper` (mechanical track), `--teal` (software track), their `-ink` and `-wash` variants, `--font-display` (Lora) and `--font-body` (Inter). Small copper text uses `--copper-ink` (#8a4a12): `--copper` on white is only 4.15:1. The hero chart draws on the dark panel with `#d6843f` and `#2fa797`, a pair checked for colour-blind separation. The file is grouped by section (Tokens, Base, Hero, Nav, About, Timeline, Track bar, Cases, Footer) with every media query at the end, in the order 1100px, 900px, 640px wide, then 600px and 500px tall, then reduced motion. See git history and `docs/superpowers/specs/` for the design and the directions rejected before it.

`assets/` holds the linked PDFs and the homelab network diagram (SVG).

### Things that have bitten before

- **Cascade order.** `styles.css` is one long file with no layers. A rule added near the top loses to an equally specific rule further down, and the media queries all sit at the end, so they beat base rules of equal specificity. Give an override higher specificity rather than relying on where it lands. Example: the timeline rows are `a.row.role`, so `.role .logo` (meant for the case headers) matches them too, and the timeline thumbnail rule has to be `.row .th.logo` to win.
- **Mobile.** Body text is left-aligned everywhere (justified text left ragged gaps on phones). The nav keeps its three chapter links at every width: one row above 640px, and at 640px and below a second row of full-width 44px tabs under the name and icons. The track bar sits under that taller nav (`top: 106px`), and `scroll-margin-top` on cases clears nav plus bar (about 150px, 184px on phones; 80px at heights of 500px and below, where the bar stops sticking). Wide content (the hero chart) pans horizontally inside its own container rather than shrinking; the page body must never scroll sideways.
- **Every `img` needs its intrinsic `width` and `height`.** A lazy image without them has no height until it loads; four case figures loading during the chapter nav's smooth scroll once pushed the target section more than a screen down. `check-layout.mjs` catches it with `nav_click`.
- **Verify in a browser, at both desktop and 375px, before committing.** Several regressions here were invisible in the diff. `tools/check-layout.mjs` covers the screen-size matrix but not how things look.

### Content completeness constraint

Every job, project, link (company site / GitHub / Bitbucket / PDF), embedded video and skill tag in `index.html` is real content the owner asked to keep. None of it is placeholder. When editing, preserve all of it; this is a reorganization and update target, not something to trim for brevity.

**Do not claim skills that have not been exercised.** The homelab card is the live example: its "Skills Used" list covers only what the project's own `docs/CHECKLIST.md` marks as built, and the status bar on the same card has to stay consistent with it. Listing a technology whose phase shows 0% contradicts the page itself.

That card used to carry a second, visually muted "Planned for later phases" list holding the roadmap keywords (Kubernetes, OpenTofu, Ansible, Prometheus, Grafana, GitHub Actions), precisely so they could appear without being claimed. It was removed in September 2026 when all six became real: Phase 4 went from 0/10 to 14/17 and the keywords graduated into the main list. Bring the pattern back, with its CSS, if another project ever needs to show a roadmap it has not built yet.

## Writing style

- **Never use the em dash (`—`) in site copy.** Use a comma, colon, semicolon or hyphen. This applies to visible text; existing CSS comments are not worth churning.
- Prose should not read as AI-generated. Prefer concrete facts over three sentences restating the same claim.
- The About section is first-person and personal; keep that register.

## Git workflow for this project

`main` is the live, published site. Merging into it publishes immediately, with no review or staging environment, so treat a merge to `main` as a deliberate publish action rather than routine integration. Work on a branch, open a PR, and merge only when the owner says so.

For an initiative that benefits from running in parallel without blocking other work, use a **git worktree**: a separate sibling folder, e.g. `RuiGRMargarido.github.io - <branch-name>`, rather than switching branches in place.

Reference the relevant issue number in commit messages (e.g. `(#25)`) so GitHub cross-links the commit to its card; use `Closes #N` in the PR body, not in individual commits, so the issue auto-closes on merge.

Work is tracked on a GitHub Project board ("Portfolio Redesign", https://github.com/users/RuiGRMargarido/projects/5) with a `Track` field (Design / Content) and a `Status` field (Backlog / Todo / In Progress / Done). Prefer real Issues over draft cards so commits and PRs can link to them.

### GitHub Actions

`.github/workflows/auto-assign.yml` is the only workflow in this repo. It fires on `issues.opened` and `pull_request.opened` and assigns the new issue/PR to `RuiGRMargarido` via `actions/github-script`. There is no CI, build or deploy workflow: GitHub Pages publishes `main` directly, so nothing here runs tests or builds anything.

## Related repositories

- **`RuiGRMargarido/homelab`** (public) is the source for the homelab project card. Its `README.md` and `docs/CHECKLIST.md` are the source of truth for that card's description, network diagram and progress numbers. **The percentages on the site are copied by hand and go stale**; recount from the checklist when the project moves on.
- **`RuiGRMargarido/career-profile`** (private, local) holds the CV, LinkedIn and per-niche ATS keyword analysis. Useful when deciding which keywords the site should carry.
