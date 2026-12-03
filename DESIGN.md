---
name: AlgoVision
description: A hand-cranked machine for algorithms. Every structure moves one step per turn.
colors:
  signal-orange: "#eb5e28"
  signal-deep: "#c4471a"
  signal-wash: "#fbe3d6"
  pulp-white: "#f8f9fa"
  cut-sheet: "#ffffff"
  kraft-board: "#e8dcc4"
  kraft-deep: "#d6c6a4"
  kraft-dark: "#b9a57d"
  paper-grey: "#dcd5c8"
  hairline: "#d9d3c7"
  shadow-ink: "#252422"
  pressed-ash: "#5f594f"
  found-leaf: "#2f7a4b"
  leaf-wash: "#dcebe0"
  removed-rust: "#b3261e"
  rust-wash: "#f6dcd9"
typography:
  display:
    fontFamily: "Big Shoulders Stencil Display Variable, Impact, sans-serif"
    fontSize: "5.25rem"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Big Shoulders Display Variable, Impact, sans-serif"
    fontSize: "2.9rem"
    fontWeight: 800
    lineHeight: 0.92
  title:
    fontFamily: "Big Shoulders Display Variable, Impact, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
  body:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Big Shoulders Display Variable, Impact, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 700
    letterSpacing: "0.06em"
  mono:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "0.85rem"
    fontWeight: 500
    lineHeight: 1.6
rounded:
  cut: "2px"
  tab: "3px"
  sheet: "4px"
  folder: "5px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.signal-orange}"
    textColor: "{colors.shadow-ink}"
    rounded: "{rounded.tab}"
    height: "44px"
    padding: "0 26px"
  button-primary-hover:
    backgroundColor: "#f06a36"
  button-paper:
    backgroundColor: "{colors.cut-sheet}"
    textColor: "{colors.shadow-ink}"
    rounded: "{rounded.tab}"
    height: "44px"
    padding: "0 26px"
  button-ink:
    backgroundColor: "{colors.shadow-ink}"
    textColor: "{colors.pulp-white}"
    rounded: "{rounded.tab}"
    height: "44px"
  field:
    backgroundColor: "{colors.cut-sheet}"
    textColor: "{colors.shadow-ink}"
    rounded: "{rounded.tab}"
    height: "44px"
    padding: "0 14px"
  segmented:
    backgroundColor: "{colors.kraft-board}"
    rounded: "{rounded.sheet}"
    padding: "4px"
  segmented-selected:
    backgroundColor: "{colors.cut-sheet}"
    textColor: "{colors.shadow-ink}"
    rounded: "{rounded.tab}"
  sheet:
    backgroundColor: "{colors.cut-sheet}"
    rounded: "{rounded.sheet}"
    padding: "16px"
  chip:
    rounded: "{rounded.cut}"
    height: "24px"
    padding: "0 8px"
  code-surface:
    backgroundColor: "{colors.shadow-ink}"
    textColor: "#efe9dd"
    rounded: "{rounded.sheet}"
    typography: "{typography.mono}"
---

# Design System: AlgoVision

## Overview

**Creative North Star: "The Hand-Cranked Machine"**

AlgoVision is built like a paper automaton on a workbench. A pulp-white ground holds cut sheets of white paper, the structure that frames them is kraft board, everything is drawn and lettered in shadow ink, and one signal-orange fold marks the part that is moving right now. Every visualizer is a stage set into kraft, driven by the same crank: drag it, click it or press the arrow keys, and the algorithm advances exactly one step.

Density follows the mode. The landing page persuades with stencil capitals at poster scale and one live machine in the first viewport. The workspace operates: a kraft control rail on the left, a white stage on the right, a kraft playback bar beneath it, and small condensed capitals for every label. The landing page and the workspace are one product in one world; there is no separate dark interior.

Purple, indigo, blue and a dark app shell beside a light landing page are rejected outright. That was the look this system replaced.

**Key Characteristics:**
- Paper on paper: white sheets lifted off pulp white by soft cast shadows, framed by kraft.
- One crank drives every visualizer, and each turn is one step.
- Signal orange appears only on what is moving now and on the primary action.
- Condensed caps (stencil for display, plain for the app) over a warm grotesk for reading.
- Code, indices and measurements in mono, and nothing else in mono.

## Colors

A warm paper palette: one hot accent, two paper whites, a family of kraft browns, and ink.

### Primary
- **Signal Orange** (#eb5e28): the fold in motion. The active cell, the current node, the crank's handle, the active "how it moves" frame, and the primary tab button. Ink text sits on it, never white.
- **Signal Deep** (#c4471a): hover text on links that point onward, where orange alone would be too light on white.

### Neutral
- **Pulp White** (#f8f9fa): the page ground, pinned by the team's brand commitment.
- **Cut Sheet** (#ffffff): every lifted surface: stages, panels, inputs, paper buttons.
- **Kraft Board** (#e8dcc4): structure that holds sheets: control rails, playback bars, the app header, folder tabs at rest, the "how it moves" band. Usually carries a faint fibre dot texture.
- **Kraft Deep** (#d6c6a4) / **Kraft Dark** (#b9a57d): pressed kraft, scrollbar thumbs, quiet chart bars, empty-state icons and unwalked graph edges.
- **Paper Grey** (#dcd5c8) / **Hairline** (#d9d3c7): eliminated cells, unused meter segments, dividers.
- **Shadow Ink** (#252422): all text, outlines, edges, the code surface, the winning chart bar and the workbench band.
- **Pressed Ash** (#5f594f): secondary text. It passes AA on pulp white, white and kraft.

### State colours (visualizer vocabulary)
- **Found Leaf** (#2f7a4b) on **Leaf Wash** (#dcebe0): found, placed, accepted, easy.
- **Removed Rust** (#b3261e) on **Rust Wash** (#f6dcd9): removed, missing, errors, hard, AVL imbalance.

### Named Rules
**The One Fold Rule.** Signal orange marks the single thing in motion, plus the primary action. Two orange things on a stage means one of them is lying.

**The Same Word Rule.** A state looks identical in every visualizer: moving now is orange fill, compared is kraft fill, found is leaf, removed is rust, done is ink, queued and pivot are dashed outlines. Never encode a state by colour alone: dashes, lift and captions carry it too.

## Typography

**Display Font:** Big Shoulders Stencil Display (with Impact as an emergency fallback)
**Headline / Label Font:** Big Shoulders Display
**Body Font:** Schibsted Grotesk
**Mono Font:** JetBrains Mono

**Character:** Stencilled poster capitals stamped onto paper, paired with a sturdy newspaper grotesk for reading. All four faces are self-hosted variable fonts through Fontsource.

### Hierarchy
- **Display** (800, 3.6rem to 5.25rem, 0.86): landing headlines and section heads, uppercase stencil.
- **Headline** (800, 2.5rem to 2.9rem, 0.92): workspace page titles, uppercase.
- **Title** (800, 1.35rem, 1): panel and section titles inside the app, uppercase.
- **Body** (400, 1rem, 1.55): prose, captions and controls. Step captions run at 0.93 to 0.95rem, and long text is capped at 65ch.
- **Label** (700, 0.82rem, 0.06em, uppercase): field labels, column heads, segmented tabs and nav tabs.
- **Mono** (500, 0.72 to 0.9rem): code, array indices, step counters and measured values. Always tabular numerals.

### Named Rules
**The Stamped Caps Rule.** Every heading, tab and label is condensed uppercase from the Big Shoulders family. Sentence-case grotesk is for reading and for nothing else.

**The Measurement Rule.** Mono appears only where a value is code, an index or a measurement. It is never a "technical" costume for labels.

## Layout

The landing page runs in a 1280px container (max-w-7xl) with 20 to 32px gutters. Sections alternate grounds to read as separate boards: pulp white, kraft band, pulp white, ink workbench, pulp white. Section padding is 80 to 96px.

Workspace pages sit in a 1152px container (1400px for the compiler, practice and analytics). Every visualizer page uses the Workbench: an 18.5rem control rail, sticky from lg, beside a fluid stage, with the playback bar directly under the stage. Practice uses a three-pane grid: a 15rem problem list, the statement, and the editor. Below lg everything stacks into a single column, and nothing overflows horizontally at 375px.

Spacing steps observed: 4, 8, 12, 16, 20, 28px inside components; 20px gaps between panels.

## Elevation & Depth

Depth is paper lifted off paper: soft, offset, warm-ink cast shadows, never hard blocks and never glows. Surfaces at rest carry the lift shadow; the thing being worked on lifts higher; pressed things sit almost flat.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 1px 0 rgba(37,36,34,.06), 0 8px 18px -10px rgba(37,36,34,.45)`): every sheet, stage and paper button at rest.
- **Lift High** (`box-shadow: 0 2px 0 rgba(37,36,34,.06), 0 16px 28px -14px rgba(37,36,34,.55)`): hover on buttons, and the active cell or node, which also rises 6 to 8px.
- **Press** (`box-shadow: 0 1px 0 rgba(37,36,34,.08), 0 3px 6px -4px rgba(37,36,34,.4)`): caption strips, chips, cells at rest, selected segmented tabs.
- **Slot** (`box-shadow: inset 0 2px 3px rgba(37,36,34,.18)`): inputs and progress tracks, cut into the paper.

### Named Rules
**The Cast Shadow Rule.** A shadow always has an offset and a blur, and it is tinted with shadow ink. A zero-offset glow or a zero-blur block shadow does not exist in this world.

## Shapes

Small, almost square corners: cut paper, not plastic. Corners run 2px for chips and caption strips, 3px for buttons and fields, 4px for sheets and stages, and 5px for the top corners of folder tabs. Circles are reserved for tree and graph nodes and the crank. Tab buttons carry a punched slot near each end, painted in the colour of the surface beneath them, so a button reads as a tab threaded onto its board.

## Components

### Buttons
Tactile paper tabs.
- **Shape:** gently cut corners (3px), height 44px (36px small, 56px large), with a slot punched near each end.
- **Primary:** signal orange with ink text, condensed uppercase label. One per view.
- **Paper:** white tab on lift shadow, for secondary actions.
- **Ink:** shadow-ink tab with pulp-white text, for heavyweight secondary actions such as exporting a report.
- **Hover / Focus:** rises 1px and moves to the Lift High shadow over 200ms with an exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`). Focus shows a 2.5px ink outline offset by 3px.

### Chips
- **Style:** 24px condensed-cap paper slips (2px). Easy and accepted use leaf wash; medium uses kraft; hard and failed use rust wash.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** cut-sheet white for sheets and stages; kraft board for rails and bars.
- **Shadow Strategy:** Lift at rest. Nothing nests a sheet inside a sheet.
- **Internal Padding:** 16px in the app, 24 to 36px on the landing page.

### Inputs / Fields
- **Style:** white field with a hairline border and an inset slot shadow, 44px tall, 3px corners.
- **Focus:** the border turns to ink; no glow.
- **Error:** the border turns rust, and an error line with an icon sits beneath, naming the problem and the fix.

### Navigation
- **App:** a kraft-fibre header. Below the logo row sit folder tabs in condensed caps; the current page's tab is a pulp-white tab joined to the page. On mobile they collapse into a two-column sheet menu.
- **Public:** pulp-white header with kraft folder tabs sitting on its bottom edge, plus a paper "Log in" link and the primary tab button.

### The Crank (signature)
An SVG paper wheel with six peg holes, an ink arm and an orange knob, exposed as an ARIA slider. Dragging rotates it in 60° notches, one step per notch in either direction; a click is one forward step; the arrow keys, Space and Enter step too. Rotation eases over 260ms. It sits at the left of every playback bar and in the base of the landing page's binary-search stage.

### Playback Bar
A kraft panel holding the crank, back / play / forward / restart, a step meter (an ink fill in a slot track with a mono "n / total" readout) and a steps-per-second selector.

### Step Caption
A white paper strip with the press shadow. It names what the current step did in one plain sentence, and it re-registers with a 6px drop-in each time the step changes.

## Do's and Don'ts

### Do:
- **Do** drive every new visualizer with the shared crank and playback bar, using the shared state tones.
- **Do** put signal orange (#eb5e28) only on the element moving now and the one primary action.
- **Do** set headings, tabs and labels in Big Shoulders condensed caps, and reading text in Schibsted Grotesk.
- **Do** lift white sheets off pulp white with the Lift shadow, and frame them with kraft.
- **Do** honour reduced motion: every transition goes instant, and the landing demo does not auto-turn.
- **Do** say plainly when the server is waking up (Render free tier cold start) rather than showing a bare spinner.

### Don't:
- **Don't** use purple, indigo or blue anywhere, and don't build a dark app shell beside a light landing page.
- **Don't** put white text on signal orange; ink carries contrast there.
- **Don't** use emoji or glyphs as icons; use Lucide line icons at one stroke weight, or authored SVG.
- **Don't** put eyebrow labels or kickers above headings, and don't number sections unless the order itself teaches something.
- **Don't** use mono for anything but code, indices and measurements.
- **Don't** invent testimonials, user counts or statistics.
