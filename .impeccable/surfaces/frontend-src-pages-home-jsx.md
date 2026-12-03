---
version: 1
slug: "frontend-src-pages-home-jsx"
primary_target: "frontend/src/pages/Home.jsx"
related_targets: ["frontend/src/App.jsx"]
---

# Surface brief: AlgoVision web (landing + authenticated workspace)

Scope: landing page `/` (Persuade) and every authenticated route plus auth pages (Operate), one world across both.
Audience/job: CS students learning DSA step by step; reviewers skimming a portfolio piece. Action: start learning (sign up) / open the visualizer. Proof: the product running live in the first viewport; no invented stats or testimonials.
Constraints: palette pinned by the team (#f8f9fa, #252422, #eb5e28); no purple/blue; landing and app are one product; WCAG AA; reduced motion honoured.

## Direction contract

THESIS: AlgoVision is a hand-cranked machine for algorithms: one crank drives every structure and each turn is exactly one step. It refuses the category default of a dark terminal mock beside a headline over a grid of identical icon cards.

OWN-WORLD: Pulp-white #f8f9fa ground; kraft board #e8dcc4 for rails, stages and side panels; shadow ink #252422 for type, outlines and cast shadows; paper grey #dcd5c8 and pressed ash #6b655c for quiet surfaces and secondary text; one signal-orange #eb5e28 fold reserved for the element currently moving. Components are cut paper: tab buttons with a slot notch and pin, caption strips under figures, stages with a crank slot, soft lifted shadows. Big Shoulders (stencil caps on the landing, display caps in the app) for headings and tabs, Schibsted Grotesk for UI and prose, JetBrains Mono only for code, indices and measurements.

STORY: The visitor sees a binary search sitting on a paper stage, turns the crank and watches each comparison happen, understands that every algorithm here can be stepped and replayed, and starts learning (sign up) or opens the visualizer.

FIRST VIEWPORT: Left 45%: stencil headline at ~84px in three lines, one sentence of subcopy, primary tab button "Start learning free" and secondary "Open the visualizer". Right 55%: the automaton stage on kraft board: eight paper cells holding a sorted array, low/mid/high markers, the crank set into the stage base (drag, click or arrow keys advances one step), a three-frame "how it moves" strip down the right edge, and a caption strip under the stage naming the current step. Nav is a row of paper tabs across the top.

FORM: Paper Automata Crank, the user-chosen competitive challenger (catalog kinetic-sculpture-automata-crank-paper-menagerie), over the assigned Punch Card Deck. seed:fe209e07a2718d7c. Signature interaction: the crank, which also drives playback in every app visualizer. Motion grammar: steps register in reading order, 200-260ms exponential ease-out, paper lifts on hover by deepening its cast shadow; reduced motion makes every change instant.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
