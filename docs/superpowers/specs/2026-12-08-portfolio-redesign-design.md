# Portfolio redesign: the "C1 / proposal A" layout

Date: 2026-12-08. Status: awaiting the owner's approval. Branch: `redesign-c1` (worktree `RuiGRMargarido.github.io - redesign-c1`).

Reference screenshots of the approved prototype sit next to this file in `2026-12-08-portfolio-redesign/`. The prototype itself was a throwaway build outside the repo; this document, not the prototype, is the source of truth.

## 1. Intent

The site has to tell one story at a glance: Rui is both a Software Engineer and a Mechanical Engineer, he ran a factory floor for seven years and took a Computer Engineering degree alongside it, and every project and role behind that claim is shown in full.

The current page does tell it, but in pieces: a long alternating Journey timeline, then a projects grid, then the case studies, then the experience. The redesign keeps every piece of content and reorganises the page into two tracks, each opening with a compact timeline that keeps the sense of time, followed by its full case studies, with navigation that stays usable on every screen size.

The owner reviewed several rounds of prototypes and chose this one ("proposal A") on 2026-12-08, with one correction: the chapter navigation in the top bar must be present at every screen size.

## 2. Goals, non-goals, anti-goals

Goals
- First screen: name, portrait, the two titles "Software Engineer" and "Mechanical Engineer", one paragraph covering the whole career, LinkedIn and GitHub.
- A visible sense of time in both tracks, without the space the current Journey takes.
- Moving between chapters (About, Software, Mechanical) from a sticky top bar at every width, and between case studies inside a track from a sticky track bar.
- Every job, project, link, PDF, embedded video and skill tag that is on the live site today stays on the page.
- Works and reads well from 320px phones to 2560px monitors, in portrait and landscape, with touch, mouse or keyboard.

Non-goals
- No new content and no rewriting of the case-study prose. The copy-lint findings in that prose ("robust", "crucial", several "rather than") are a separate decision for the owner.
- No build step in the deployment path. GitHub Pages keeps serving `index.html` and `styles.css` from the repo root.
- No change to the meta description, Open Graph tags, Google Analytics tag, favicon or `404.html`.
- No dark mode, no print stylesheet.

Anti-goals (would make this a failure even if it technically works)
- Emphasising the number of projects or videos. The owner rejected "14 projects", "fourteen" and 01 to 14 numbering explicitly.
- Losing the "Software Engineer / Mechanical Engineer" message from the first screen.
- Any horizontal scroll of the page body, at any size.
- Navigation that disappears at some widths (the bug that triggered the last correction).
- Claiming a skill that has not been exercised, or a status that contradicts the homelab checklist.
- Content that fades in on scroll, parallax, or anything moving for more than 5 seconds without a pause control.

## 3. Constraints

From `CLAUDE.md` and the owner's standing instructions:
- Never use the em dash in visible copy. Use a comma, colon, semicolon or hyphen.
- Content completeness: everything listed in goal 4 stays.
- Skills claims: the homelab card lists only what `RuiGRMargarido/homelab` `docs/CHECKLIST.md` marks as built; the status bar on the same card stays consistent with it.
- Rodada: never claim it charges real money; never call Rui its "sole developer".
- `main` is the live site. Work on `redesign-c1`, open a PR, merge only when the owner says so.
- Commits reference the issue number `(#N)`; the PR body says `Closes #N`.
- Verify in a browser at desktop and at 375px before committing; this document widens that to the matrix in section 8.
- `styles.css` is one long file with no layers: later rules win at equal specificity. Overrides go later or carry higher specificity.

## 4. Approaches considered

1. **Rewrite `index.html` and `styles.css` in place, by hand, porting the prototype's structure (chosen).** One branch, one PR, the live site changes in one merge. The prototype gives exact markup, CSS and behaviour to port; the content is moved, not retyped, from the current `index.html`. Trade-off: a large diff, so the review has to lean on the verification matrix rather than reading every line.
2. **Generate `index.html` from a content file with a script.** This is how the prototype was built (a Python generator reading the live page). It would make future content edits structured, but it adds a build step and a second source of truth, against the "GitHub Pages serves the repo root" rule. Rejected.
3. **Incremental PRs, one section at a time, each merged.** Smaller diffs, but every merge publishes, so the live site would show a half-old, half-new page for days. Rejected; incremental commits inside the one branch give the same reviewability without that cost.

The owner described outcomes and left the how open, so the choice of approach 1 is the builder's call recorded here, not something the owner picked.

## 5. The design

### 5.1 Page structure

```
header#home.hero        portrait, name, two titles, career paragraph, LinkedIn + GitHub, "See the work", career chart, "Pause the stars"
nav#navbar (sticky)     Rui Margarido | About  Software  Mechanical | GitHub  LinkedIn  [Message me]
section#about           four existing paragraphs | education list + four "at a glance" facts
section#projects        Software track: heading, timeline by year, track bar (sticky), 14 case studies
section#experience      Mechanical track: heading, timeline by period, track bar (sticky), 3 roles
footer                  "Write to me about a project or a role", LinkedIn + GitHub, legal line
```

Section ids stay `about`, `projects` and `experience`, so existing links to the site keep working; only the visible labels change to Software and Mechanical. Case ids (`proj-*`, `exp-*`) stay as they are. `#journey` disappears.

### 5.2 Hero

- Keep the existing constellation canvas and its behaviour: two track colours, reacts to the pointer, pauses off-screen through `IntersectionObserver`, and does not animate under `prefers-reduced-motion`. Add the "Pause the stars" / "Play the stars" toggle button (`aria-pressed`) that the prototype has.
- Content, centred: portrait (`Eu.jpg`, 150px circle), the name "Rui Margarido" as a small label, then `h1` with two lines "Software Engineer" and "Mechanical Engineer", each with a short underline in its track colour that draws once on load.
- Career paragraph, exactly: "Mechanical engineer since 2013, with eleven years in metalworking, the last seven running the mesh factory at Baptista e Irmão. In 2023 I started Computer Engineering at ISEP alongside that job; I finished it in 2026 and now build software, from degree projects to an app in production."
- Two buttons: LinkedIn ("LinkedIn · Message me", white) and GitHub (outline), real logos.
- "See the work ↓" link to `#projects`, at least 44px tall.
- The career chart, in a glass panel under the hero text: a mechanical lane (Aveiro degree, Jamarcol, LWC Metal, Baptista e Irmão as bars; certifications as dots), a software lane (ISEP bar, one dot per project), and a shaded "Both tracks, 2023 to 2025" band. Every mark is a link with a tooltip on hover and focus: roles go to their `exp-*` case, projects to their `proj-*` case, certifications to the mechanical timeline, the two degrees to `#about`. Bars grow and dots pop once on load; nothing replays on scroll.
- Chart colours on the dark panel: copper `#d6843f` and teal `#2fa797`. These replace the prototype's `#e09a5a` / `#4fc1b3`, which failed the lightness check of the dataviz palette validator on `#0b1220`; the new pair passes every check and looks almost the same. (Builder's call; the owner saw the old pair.)

### 5.3 Top navigation

- Sticky at the top once the hero scrolls away, white with a bottom border.
- Left: "Rui Margarido" (link to `#home`). Centre-left: About, Software, Mechanical (to `#about`, `#projects`, `#experience`). Right: GitHub and LinkedIn icon links (44px targets, accessible names), and a "Message me" button to LinkedIn.
- The active chapter is marked by a 2px teal underline that sits on the nav's bottom edge, driven by the section in view (scroll spy).
- Name, links and icons share one vertical centre line. The prototype found a bug where a generic `.links` margin rule pushed the nav links down; the nav's rules must not inherit margins from unrelated components.
- Responsive behaviour is in section 6. The rule that matters: the three chapter links are visible at every width.
- The existing smooth in-page scrolling with a nav-height offset stays, updated for the new offsets. The "Journey card links" part of that script goes.

### 5.4 About

- The four existing first-person paragraphs, unchanged.
- Beside them (below them on narrow screens): the existing education list (Computer Engineering, ISEP, 2023 to 2026; Integrated Master's in Mechanical Engineering, Universidade de Aveiro, 2008 to 2013), then four "at a glance" facts:
  - 2023-25: running the factory and studying at ISEP at the same time
  - 7: years running the mesh factory at Baptista e Irmão
  - 11: years in metalworking, across three companies
  - 2: degrees, mechanical in 2013, computer engineering in 2026
- No project count anywhere.

### 5.5 Software track (`#projects`)

Heading block
- Small label: a teal square and "Software track · 2023 to now".
- `h2`: "Software Engineer: from the degree to production".
- Lede: "Every integrative project of the degree, a homelab and a live app, laid out by year with the moments that framed them. Pick one, or read on in order."

Timeline (replaces the Journey section and the projects index grid)
- A vertical spine in teal with a ring per year. The year sits in a column to the left of the spine (112px); that year's entries sit to the right.
- Years are calendar years, placed by date: 2026, 2025, 2024, 2023. Academic terms map to the calendar year in which the term ends (odd semesters and LAPR1 fall in the autumn of the first year, even semesters and LEI-PROJ / INFOR in the spring of the second). The prototype's date function is the reference.
- Entries in a year sit in two columns, newest first, reading left to right. Each entry is one link to its case study: a 16:9 thumbnail, the date label as the site shows it today ("10/2026", "Sem 6 · 2025/26", "LEI-PROJ · 2025/26"), the short title, and the one-line teaser, both taken from today's index cards, clamped to one line.
- Ongoing work keeps its "Ongoing" pill next to the date, as on today's Journey: Rodada, Homelab and This Portfolio Website. (The prototype left this out; it is required.)
- Thumbnail source, in order: the case study's first figure (an SVG, such as the homelab diagram, is shown whole on white with `object-fit: contain`; photos and screenshots are cropped with `cover`); else its first video's YouTube thumbnail; else its first fact on a dark tile (PTD shows "72,027").
- Milestones are full-width tinted rows between the entries, at their date:
  - 2026: "Finished Computer Engineering at ISEP" (teal)
  - 08/2025: "Left Baptista e Irmão after seven years running the mesh factory" (copper, links to `#exp-bil`)
  - 2023: "Started Computer Engineering at ISEP, while running the factory" (teal)
- No 01 to 14 numbering, anywhere.

Track bar (sticky)
- Sits between the timeline and the first case and sticks under the nav while the track's cases are on screen.
- Contents, left to right: a teal square, the label "SOFTWARE", a divider, a year chip and the title of the case currently being read, then previous and next buttons (‹ ›, 44px) and a "Timeline ↑" link back to the timeline.
- Before the first case it reads "Full case studies" with no chip. The year chip comes from the case's timeline entry (its calendar year); the title is the short title from the timeline, falling back to the case's `h3`.
- Previous on the first case goes back to the timeline; next on the last case is disabled (`aria-disabled`, faded). Buttons carry `aria-label`s that name the target ("Next: Homelab Infrastructure"). The title region is `aria-live="polite"`.
- A 3px progress line along the bar's bottom edge fills as the track is read.
- The current case is the last one whose top has passed 35% of the viewport height. Updates run in a `requestAnimationFrame`-throttled passive scroll listener. The title swaps with a 120ms opacity fade, skipped under reduced motion.

Case studies
- The 14 existing case studies, in today's order, with all their content: track label and date, `h3`, the facts strip, prose, the homelab status block, links (live app, GitHub, Bitbucket, PDFs with their icons), "Skills used" with count and chips, figures with their notes, and videos.
- Layout: prose and aside on one grid, 1.6fr and 1fr with a 4rem gap, on the same edges as the timeline. A single video spans the prose column; galleries follow the existing patterns.
- The facts strip is new: up to four figures under the case title, each a number in display type with a short label. Every figure comes from that case's own prose or status block; check each one against the text while porting, and drop any that does not match. The prototype used:

  | Case | Facts |
  |---|---|
  | Rodada | 7 modules; 31 use cases; 128 decision records; 78 migrations |
  | Homelab | 90 of 123 tasks done; 4 network zones; 10 phases (must match the status block, which follows `docs/CHECKLIST.md`) |
  | XAI Energy Chatbot | 6 explainability methods; 4 pipeline stages |
  | PTD Load Prediction | 72,027 transformer stations; 5 algorithms; 0.6669 F1 macro |
  | RetailMax: Power BI | 6 dashboards; 4 source datasets |
  | RetailMax: BPMN | 5 processes; 5 systems mapped |
  | Sustainable Port Logistics | 6 courses integrated; 3 sprints |
  | Campus Network (RCOMP) | 4 buildings; 3 sprints; 5 VLANs in Building 1 |
  | Drone Light Show | 4 courses integrated |
  | Industrial Production | 3 sprints |

  Green Space Management, This Portfolio Website, Organizador de Garantias and Euler & Runge-Kutta have no strip.
- No numbering badge in the case header.
- Each case ends with a "Next project" link naming the next case; the last one says "Next: The mechanical track".
- Videos load as click-to-play facades: a button showing the YouTube thumbnail and a play icon, swapped for a `youtube-nocookie.com` iframe on click, with the video's title as the accessible name. This replaces today's 21 eager iframes, which cost a lot of page weight and third-party requests on load. (Builder's call; the prototype used it throughout.)

### 5.6 Mechanical track (`#experience`)

Heading block
- Small label: a copper square and "Mechanical track · 2008 to 2025".
- `h2`: "Mechanical Engineer: eleven years in metalworking".
- Lede: the existing experience intro paragraph, unchanged (it holds the note that most videos are illustrative).

Timeline by period, copper spine, newest first. Each period shows its start year large and "to YYYY" under it:
- 2018 to 2025: Baptista e Irmão role entry (logo tile, "04/2018 - 08/2025", "Production Manager at Baptista e Irmão SA", teaser "Welded wire mesh and fencing panels, plus the distribution of tubes and metal sheets"), then milestones:
  - 2023 "Started Computer Engineering at ISEP alongside this job" (teal, links to `#projects`)
  - Since 2021 "Ordem dos Engenheiros, effective member No. 86522"
  - 2021 "HVAC Designer certification, AS Formação"
- 2016 to 2018: LWC Metal role entry ("02/2016 - 03/2018", "Engineer at LWC Metal", teaser "Natural ventilation, smoke and heat extraction, daylighting and fire protection; part of the TESTA Group"), then:
  - 2016 "Solidworks Essentials Plus Training, Sqedio"
  - 2016 "Continuous Improvement Training, Kaizen Institute"
- 2014 to 2016: Jamarcol role entry ("04/2014 - 01/2016", "Engineer at Jamarcol", teaser "Metalworking services, from sheet and tube forming and welding to surface treatment and assembly").
- 2008 to 2013: Universidade de Aveiro entry (copper "MSc" tile, "2008 to 2013", "Integrated Master's degree in Mechanical Engineering"), linking to `#about`.

The role teasers are new copy condensed from each role's first paragraph; the owner has seen them in the prototype. Certification milestones are not links, since the separate certifications section no longer exists.

Then the mechanical track bar (copper variant, label "MECHANICAL", chips like "2018-2025") and the three role articles, unchanged in content: logo, dates, title, the TESTA Group note for LWC, description, company link, technical skills, embedded videos and stills.

The current "Degree and certifications" list is removed: every item in it is already on the timeline above, and the degree is also in About.

### 5.7 Footer

Navy close section: "Write to me about a project or a role", one line ("I answer on LinkedIn. The code behind the projects is on GitHub, and every report is linked from its case study."), the LinkedIn and GitHub buttons, then a legal line with "© 2024–2026 Rui Margarido", "Software Engineer · Mechanical Engineer" and "Mira, between Aveiro and Coimbra". Everything in today's footer (name, tagline, both profile links, copyright) is covered by it.

### 5.8 Visual system

- Tokens stay those at the top of `styles.css`: `--navy`, `--star`, `--ink`, `--paper` (white), `--copper`, `--teal`, their soft variants, Lora for display and Inter for body. The mechanical track sits on a warm tint (`#faf7f2`).
- Small copper text (dates, labels and milestone dates in the mechanical track, the copper track-bar label and chip) uses the darker copper `#8a4a12`: plain `#b5651d` measures 4.15:1 on white and 3.77:1 on the milestone tint, below 4.5:1. Plain copper stays for bars, spines and other non-text marks.
- Body text left-aligned (the site's justified text is already switched off under 640px; the new layout drops it everywhere, since the timeline and grids read worse justified).
- Hover layer: linked entries underline their title and zoom their thumbnail 1.04; buttons lift and press; prev/next nudge 2px in their direction; icon links lift 2px. All gated by `(hover: hover)`, so touch devices do not get sticky hover states.
- Focus: every interactive element shows a visible focus ring; the timeline entries, chart marks and track-bar buttons included.

## 6. Screen sizes

The layout is built mobile-safe first and verified at every size in section 8. Breakpoints are width queries in CSS pixels unless noted; height and input queries come after.

### 6.1 Width breakpoints

| Range | Typical devices | Nav | Hero | Timelines | Case studies | Track bar |
|---|---|---|---|---|---|---|
| 1101px and up | laptops, desktops, 1920 and 2560 monitors | one row: name, three links, icons, "Message me" | chart in panel, full width of the wrap | year column (112px) left of the spine; software entries in 2 columns | prose and aside side by side (1.6fr / 1fr) | label, chip, title, ‹ ›, "Timeline ↑"; `top` = nav height + 10px |
| 901 to 1100px | small laptops, tablets in landscape | as above | as above | as above | prose then aside, one column | as above |
| 641 to 900px | tablets in portrait (768, 820), phones in landscape, half-screen windows at 125% scaling | one row: name, three links, icons; "Message me" hidden | chart pans horizontally inside its panel (min-width 760px) | year becomes a heading row above its entries, spine on the left edge; entries in one column | one column | as above |
| 640px and below | phones in portrait (320 to 430) | two rows: name and icons on row 1 (52px); the three links on row 2 as full-width tabs, each 44px tall, scrollable sideways inside the row if ever needed | as above, portrait 150px, h1 scales with `clamp()` | as 641 to 900, smaller thumbnails (88px software, 64px logos), teaser hidden, milestone date above its text | one column, buttons full width | label and "Timeline ↑" hidden; chip, title (ellipsis), ‹ › remain; `top` = 106px |

Notes on the table:
- The content wrap is `min(1180px, 100% - 3rem)` and centred; on 1920 and 2560 screens the page keeps that measure and the hero and track grounds run full-bleed. Body text line length stays under about 80 characters through the prose column width.
- The nav breakpoint at 640px was chosen by measurement: at 641px, the name, the three links and the two icons fit in one row with room to spare; below 640px they do not reliably fit at 320 and 375px.
- `scroll-margin-top` on cases must clear the nav plus the track bar: about 150px above 640px, about 184px at 640px and below. The timelines clear the nav only (about 90px and 112px).

### 6.2 Height and orientation

| Condition | Typical devices | Behaviour |
|---|---|---|
| height 600px and below | phones in landscape, 1366x768 browsers with toolbars | hero compacts: portrait 92px, smaller `h1` (`clamp(1.9rem, 4.2vw, 2.8rem)`), smaller paragraph, less top padding, so name and both titles fit on the first screen |
| height 500px and below | phones in landscape (e.g. 844x390) | the track bar stops sticking (`position: relative`) so nav plus bar never cover a third of the screen; case `scroll-margin-top` drops to about 80px |

The hero uses `min-height: 100svh` (small viewport height) so mobile browser toolbars do not cut it. The "Pause the stars" button sits top-right on wide screens and bottom-right at 900px and below, never over the text.

### 6.3 Input and device features

- Touch: every link and control outside running text is at least 44px tall, with at least 8px between neighbouring targets. Chart marks have transparent hit areas larger than the visible mark. Hover-only information does not exist: tooltips also show on focus, and every mark is a link anyway.
- Keyboard: Tab order follows the visual order; the track-bar buttons, timeline entries and chart marks are reachable; focus is never hidden under the sticky nav or track bar (this is what the `scroll-margin-top` values are for).
- Notched phones: the wrap width subtracts `env(safe-area-inset-left)` and `env(safe-area-inset-right)`, so landscape content clears the notch. The viewport meta does not disable zoom.
- Zoom and reflow: at 400% zoom on a 1280px window (equivalent to 320px) the page reflows to the phone layout with no horizontal scroll (WCAG 1.4.10).
- Reduced motion: the canvas draws one still frame, the bars and underlines appear without animating, the title swap does not fade.
- Wide content (the hero chart below 900px, the homelab network diagram) pans inside its own container; the page body never scrolls sideways.

## 7. What is removed, and what `CLAUDE.md` must say afterwards

Removed from `index.html` and `styles.css`
- The `#journey` section, its CSS (alternating `left` / `right` timeline, `nav-break`) and the "Journey card links" part of the smooth-scroll script.
- The `.projects-index` grid of `.index-card`s and its `+N` skill counters, and the split heading between index and deep dive.
- The separate "Degree and certifications" list.
- Eager YouTube iframes, replaced by facades.

`CLAUDE.md` updates, in the same PR
- Section order becomes `header#home` → `nav#navbar` → `#about` → `#projects` (Software track) → `#experience` (Mechanical track) → `footer`.
- Replace the Journey paragraph (left/right alternation rule) with the timeline rules: entries placed by date, newest first, milestones as rows, "Ongoing" pills on ongoing work, no numbering.
- Replace the projects-index paragraph and its `+N` rule: the timeline entry of a project uses its index teaser and the thumbnail rule in 5.5.
- Describe the track bar and its data source (the timeline entries).
- Mobile notes: the nav keeps its links at every width (two rows at 640px and below); `nav-break` is gone.
- Keep the content completeness, skills-claims and homelab-percentage rules as they are.

## 8. Verification

Before the PR is marked ready:

Sizes, each in a real browser (headless Chrome screenshots are fine), checking for no horizontal scroll, nothing overlapping, every image rendering, the nav links visible, the track bar under the nav, and the first screen showing the name and both titles:

| Width x height | Stands for |
|---|---|
| 320 x 640 | smallest phones, 400% zoom |
| 375 x 812, 390 x 844, 430 x 932 | current phones in portrait |
| 844 x 390 | phone in landscape |
| 768 x 1024, 820 x 1180 | tablets in portrait |
| 1024 x 768 | tablet in landscape |
| 1100 x 800, 1366 x 768 | small laptops, the 1100px breakpoint |
| 1440 x 900 | reference desktop |
| 1920 x 1080, 2560 x 1440 | large monitors |

Behaviour checks
- Scroll spy marks the right chapter in the nav; the track bar shows the right year and title, previous and next land on the right cases, "Timeline ↑" returns to the timeline.
- Keyboard only: reach and operate every link, button, chart mark and video facade; focus always visible and never under a sticky bar.
- `prefers-reduced-motion: reduce`: nothing animates, nothing stays hidden.
- Tooltips on the hero chart on hover and on focus.
- Contrast: all text at 4.5:1 or above (the copper text rule in 5.8 exists for this).
- Content audit against today's live page: 14 case studies, 3 roles, every link (live app, company sites, GitHub, Bitbucket, PDFs), every video (21), every skill tag, every figure and note. A script that counts these on `main` and on the branch, and lists differences, is the reliable way to do it.
- No em dash in visible copy.

The prototype passed these at 320, 390, 640, 641, 700, 768, 820, 844x390, 900, 1100, 1366x768 and 1440, after fixes; the large monitor sizes, 375, 430 and 1024x768 are still to be checked on the real build.

## 9. Left to the builder

- Exact class names and how the CSS is organised inside `styles.css`, as long as the cascade-order rule in `CLAUDE.md` is respected.
- Whether the timeline markup is written by hand or produced once by a throwaway script from the current page and pasted in; the result is static HTML either way.
- Thumbnail sizes and `loading="lazy"` / `decoding` attributes; image weight is the builder's to keep reasonable.
- The exact wording of `aria-label`s, following the patterns above.
- Commit granularity inside the branch.

## 10. Calls made during this design (for the owner to check)

1. Section ids stay `#projects` and `#experience` (labels change to Software and Mechanical) so outside links keep working; `#journey` links will land at the top of the page.
2. Hero chart colours move to the validated dark pair `#d6843f` / `#2fa797`.
3. Videos become click-to-play facades on `youtube-nocookie.com`.
4. "Ongoing" pills carry over from the Journey to the timeline entries.
5. The nav keeps one row down to 641px and splits into two rows at 640px and below; "Message me" hides at 900px and below (LinkedIn stays as an icon).
6. Small copper text uses `#8a4a12` for contrast.
7. The track bar stops sticking on screens 500px tall or less.
8. Body text is left-aligned at every width.
9. The facts strip under each case title is a new element; its figures are checked against each case's own text while porting.
