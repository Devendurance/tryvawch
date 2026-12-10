# Vawch Design System

Status: active. Based on the taste canvas in `taste/blobs-crew/` and references A-G.
Default theme: dark. Light theme via a switch.
Last updated: 9 December 2026.

## 1. Direction

Product: audit-grade accounts payable for stablecoin-native businesses.

Character: soft, tactile, editorial, calm, a little playful.

World: a quiet studio desk with clay characters, paper, and one warm lamp. Finance software that feels human, not corporate.

Moments: the blob crew in the hero, the agent card with a live status, the proof card with a seal.

Signature: soft blob mascots with two dot eyes, used as agent avatars and as the logo mark.

## 2. Color tokens

Dark theme, default.

| Token         | Value                   | Use                           |
| ------------- | ----------------------- | ----------------------------- |
| `--ground`    | `#0d0e11`               | Page background               |
| `--panel`     | `#15161a`               | Cards, panels                 |
| `--panel-2`   | `#1b1c21`               | Nested surfaces               |
| `--ink`       | `#f4f1ea`               | Headings, primary text        |
| `--ink-soft`  | `#a8a49b`               | Body, secondary text          |
| `--ink-muted` | `#6f6b64`               | Meta, labels                  |
| `--line`      | `rgba(255,255,255,.09)` | Hairlines, borders            |
| `--clay`      | `#d98a63`               | Primary accent, active states |
| `--blue`      | `#6d86ff`               | Auditor, links, focus         |
| `--sage`      | `#a9c49a`               | Scout, success                |
| `--honey`     | `#e8c47a`               | Treasurer, warning            |
| `--lavender`  | `#b9a7e8`               | Closer, secondary accent      |
| `--cream`     | `#f1e9da`               | Clerk, light text on clay     |

Light theme, via `[data-theme="light"]`.

| Token         | Value               |
| ------------- | ------------------- |
| `--ground`    | `#f6f4ef`           |
| `--panel`     | `#ffffff`           |
| `--panel-2`   | `#f1eee8`           |
| `--ink`       | `#16171a`           |
| `--ink-soft`  | `#57534e`           |
| `--ink-muted` | `#8a857d`           |
| `--line`      | `rgba(22,23,26,.1)` |
| `--clay`      | `#c56f48`           |
| `--blue`      | `#4b63d8`           |

Rules:

- One clay accent per screen. Blue, sage, honey, lavender are for mascots, status, and charts.
- No pure black, no pure white text.
- No hue gradients on surfaces, no gradient text, no neon glow.
- Borders are 1px hairlines at 9% white on dark, 10% ink on light.
- Semantic colors: sage for paid or verified, honey for review, clay for blocked or attention, blue for informational.

## 3. Typography

Families: Geist for UI, Georama for display and the wordmark, Geist Mono for figures, hashes, and meta. The fallback stack is Geist, Georama, system-ui. Never Inter.

| Role       | Weight | Size / line | Tracking          |
| ---------- | ------ | ----------- | ----------------- |
| Display    | 600    | 72 / 68     | -0.04em           |
| H1         | 600    | 40 / 44     | -0.03em           |
| H2         | 600    | 26 / 32     | -0.02em           |
| H3         | 600    | 20 / 26     | -0.02em           |
| Body       | 400    | 16 / 24     | -0.01em           |
| Body small | 400    | 14 / 22     | -0.01em           |
| Meta       | 500    | 11 / 16     | 0.12em, uppercase |
| Mono       | 400    | 12 / 18     | 0                 |

Rules:

- Sentence case for headings and labels. Uppercase only for tiny meta labels.
- Two weights for UI, 400 and 600. Use 500 for buttons.
- Numbers use tabular figures.
- No italic for emphasis.
- No negative tracking on small text.

## 4. Spacing, radius, elevation

Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.

Radius:

- Controls and buttons: 999 (pill) or 14.
- Cards: 24.
- Panels and modals: 28.
- Inputs: 14.
- Nested radius = outer radius - padding, never below 8.

Elevation:

- Dark theme uses surface steps and hairlines. A floating dock or modal may use a soft neutral shadow.
- No colored shadows.
- No glossy highlights except the soft rim on mascots.

## 5. Logo

Mark: a rounded square with a soft blue gradient, two dark dot eyes, and a small top-left highlight. It reads as a blob face at 24px and as an app icon at 128px.

Wordmark: "Vawch" in Geist 600, tracking -0.04em.

Variants:

- Dark: blue mark, cream wordmark.
- Light: blue mark, ink wordmark.
- Mono: one-color mark for favicons and small sizes.

Do not add a sparkle, gradient wordmark, or extra tagline inside the mark.

## 6. Mascots

Five blob agents, one per core role. They are soft, asymmetrical, and lit from the top left. Each has two dot eyes, no mouth by default, and one simple prop.

| Agent     | Color              | Shape                      | Prop          |
| --------- | ------------------ | -------------------------- | ------------- |
| Clerk     | Cream `#f1e9da`    | Tall, rounded, slight lean | Folded paper  |
| Scout     | Sage `#a9c49a`     | Round, short, wide base    | Magnifier     |
| Auditor   | Blue `#6d86ff`     | Tall, narrow, upright      | Round glasses |
| Treasurer | Honey `#e8c47a`    | Wide, low, heavy           | Coin          |
| Closer    | Lavender `#b9a7e8` | Tall, soft, tapered        | Wax seal      |

Rules:

- Use SVG or CSS blobs. No generated raster mascots in the product UI.
- Eyes are 8 to 12px at card size, set wide and low.
- One prop at most. No text, logos, or screens on the mascot.
- Mascots are decorative. Use `aria-hidden="true"` and no pointer events.
- In the hero, vary height, lean, and color. Never mirror the same shape.
- In the dashboard, use one mascot per agent card, at 48 to 64px.

## 7. Mobile dock

Five items: Inbox, Approve, Agents, Proof, Settings.

- Floating dock, 28 radius, 8 padding, blurred dark panel, 1px hairline.
- 48px minimum tap target.
- Active item: clay at 14% background, clay icon and label.
- Inactive: muted ink.
- Labels 9 to 10px, sentence case.
- Hide on desktop. Desktop uses the left rail.

## 8. Dashboard

- Left rail 56 to 64px with icon buttons.
- Main content max width 1440.
- Header: eyebrow, page title, one primary action, status pill.
- First row: three or four stat cards with a big figure and a comparison.
- Main row: invoice table plus proof card.
- Proof card: seal, root hash in mono, leaf count, anchor link, verified badge.
- Agent strip: four small agent cards with live status.
- No gradients on surfaces. The only color is the mascots, status dots, and one accent.

## 9. Components

- Button: primary (cream on dark, ink on light), secondary (hairline), ghost.
- Input: 14 radius, panel-2, hairline, focus ring blue.
- Card: 24 radius, panel, hairline.
- Status pill: 999 radius, semantic tint at 12%, text at full semantic color.
- Table: 12/16 padding, hairline rows, right-aligned amounts, tabular figures.
- Timeline: vertical line, dot per state, current state in clay.
- Proof link: mono hash, copy button, external link.
- Agent card: mascot, name, role, status segmented list, open button.
- Chat: user bubble panel-2, assistant bubble transparent with hairline, structured cards.
- Empty state: one mascot, one sentence, one action.
- Error: clay icon, plain-language message, retry action.

## 10. Motion

- One easing: `cubic-bezier(.2,.8,.2,1)`.
- Durations: 120ms feedback, 180ms hover and color, 260ms enter.
- Hover changes color or background only. No lift, no scale on cards.
- Press scales a button to 0.98.
- Agent status dot may pulse only when the run is live. Respect reduced motion.
- SSE events animate the graph edge and status, not the whole page.

## 11. Accessibility

- WCAG AA contrast. Clay on dark passes for large text and controls. Use cream text on clay.
- Focus ring: 2px blue, 2px offset.
- Keyboard access to every action.
- Reduced motion: no pulsing dots, no graph animation, instant state changes.
- Semantic headings, table headers, labels.
- Mascots and stickers are decorative and hidden from assistive tech.
- Mobile dock has accessible names and `aria-current`.

## 12. Stickers

Two sets, one hand-painted style from the `make-stickers` generator. No text, logos, borders, shadows, gradients, or backgrounds. Every agent has a sticker: Clerk, Scout, Auditor, Treasurer, Reconciler, Closer, Chaser, Orchestrator.

Paper trail, wired into the UI:

- Invoice
- Paper plane
- Wax seal
- Magnifier
- Lockbox
- Coin stack

Agent crew:

- Clerk
- Scout
- Auditor
- Treasurer
- Reconciler
- Closer
- Chaser
- Orchestrator

Palette: warm clay. Cream and sand neutrals, apricot, honey, caramel, peach, rose, tomato, sage, ice, lavender, cocoa. One family per sticker plus one accent.

Files live in `apps/web/public/stickers/`. `preview.html` shows both sets at 96px and 48px.

Placement:

- Landing: one paper plane at the top right of the hero stage.
- Empty states: invoice on the desk, magnifier and paper plane in approvals, paper plane in Mission Control, wax seal in the close, lockbox in settings.
- Decorative only. `aria-hidden`, `pointer-events: none`, never over text or controls.

## 13. References

- `design/ui-canvas.html` is the working source for the seven screens. Open it in a browser to review the whole flow.
- Figma file: `https://www.figma.com/design/HL1Hp5jrCTKRhIadkBWAzK` (Vawch · Audit-grade AP).
- `taste/blobs-crew/index.html`
- Images A-C: blobs landing, SAMS agent cards, layout variations.
- Image D: smart assistant app icon.
- Image E: cloud app icon set.
- Image F: mobile dock styles.
- Image G: dashboard with dock rail and clouds.

## 14. Screens

| Screen          | Size      | Purpose                                                    |
| --------------- | --------- | ---------------------------------------------------------- |
| Landing         | 1440x1024 | Promise, the crew, the three-step story, proof strip       |
| Landing, light  | 1440x1024 | Proves the theme switch keeps the same hierarchy           |
| AP Desk         | 1440x1024 | Inbox, stats, proof card, agent crew                       |
| Invoice         | 1440x1024 | Document, extraction receipt, policy checks, payment route |
| Approve         | 390x844   | Mobile 2-of-2 signature with sticky action bar             |
| Mission Control | 1440x1024 | Agent graph, event log, run output, chat                   |
| Proof of Close  | 1440x1024 | Root, leaves, verify, tamper test, manifest                |

Rules that hold across screens:

- Every screen has one primary action.
- Real demo data only: INV-EMAIL-002, INV-LIVE-008, INV-LIVE-007, INV-TEST-001, the 2-of-2 and autopilot transactions, the 35-leaf root.
- Amounts use tabular figures and a smaller unit label.
- The rail is 76px on desktop. The mobile dock is 28 radius with 48px targets.
- Status color is semantic: sage ready or paid, honey review, clay blocked, blue reconciled.

## 15. v2 interaction layer

- Display type: Georama for the hero, app titles, section heads and footer wordmark. Geist stays the UI face. The fallback is Georama, never Inter.
- Smooth scroll: Lenis, 1.05s, disabled under reduced motion. Internal app panes keep native scroll.
- Scrollbar: transparent track, clay-to-honey thumb, colors come from the theme tokens.
- CTAs: `btn invert` goes filled to outline, `btn invert-ghost` goes outline to filled. Both invert on dark and light.
- Hero: a Three.js crew of five bots. They walk, talk to themselves, fall, get up, and jump when clicked. WebGL failure and reduced motion fall back to the SVG crew. The scene pauses off screen and when the tab is hidden.
- Dashboard backdrop: `clouds-dark.png` and `clouds-light.png`, a generated pixel-art sky, under a ground gradient so the panels stay readable.
- Landing: the problem section is a bento with the $120M fake vendor story, the 2026 $1B allegation, the missing proof and the fix. The proof desk is a bento with the six steps, the eight-agent crew, and a split workspace preview.
- Footer: full viewport, cloud sky, a giant Georama wordmark, real links, status, theme toggle, and a final CTA.
- Workspace: chat on the left, Mission Control on the right. Each agent card shows status, tool, latency and trace hash. A duplicate or block loops to the Chaser. The approval node is a locked card, and a banner surfaces the pause. The stop button cancels the run.
- Demo path: a five-step bar on every app screen. Desk, Invoice, Approval, Crew, Proof. No wallet.
- Motion level: level 2 on the landing, level 1 in the app. One easing, one reveal, no scroll hijacking.
