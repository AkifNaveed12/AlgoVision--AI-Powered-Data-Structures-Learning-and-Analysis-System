# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: computer-science students learning data structures and algorithms for university courses and interview prep, usually on a laptop, working through a topic step by step. Secondary: recruiters and reviewers opening the project as a portfolio piece for a few minutes; they should see a real, working product, not a showcase page.

## Product Purpose
AlgoVision makes DSA concepts visible: users run operations on real structures and watch each step, ask an AI tutor about the exact step they are looking at, write and run code in the browser, practise problems, and track their performance over time. Success is a student who understands *why* an algorithm behaves as it does, not only what the answer is.

## Positioning
Visualisation, execution and tutoring are one loop in one place: the tutor receives the current structure, operation and step as context, and the same backend that animates an algorithm also runs the student's own code.

## Operating Context
- Students switch between visualiser, compiler, tutor and practice inside one session.
- Accounts via Supabase (email + password). Accounts are created pre-confirmed.
- Backend on Render free tier: the first request after idle can take ~50s while it wakes; the UI must say so instead of looking broken.

## Capabilities and Constraints
- Visualisers: arrays, linked lists, BST, AVL, graphs (BFS/DFS), sorting (bubble, selection, insertion, merge, quick), binary search, algorithm race.
- In-browser compiler: Python, C, C++, Java, JavaScript.
- AI tutor (Groq, `openai/gpt-oss-120b`), context-aware, with follow-up questions.
- Practice problems (10 seeded) with Easy/Medium/Hard difficulty, hints, submissions, streaks.
- Performance history and comparison charts; PDF learning reports.
- Stack: React 18 + Vite + Tailwind 3 (frontend, Vercel), FastAPI (backend, Render, Docker), Supabase.

## Brand Commitments
- Name: AlgoVision. Existing tree-mark logo.
- Palette commitment from the team: canvas `#f8f9fa`, ink `#252422`, accent `#eb5e28`.
- Explicitly rejected: purple/indigo/blue "AI" aesthetics; the previous dark-navy interior that did not match the light landing page. Landing and app must read as one product.
- Team credit (Akif · Arslan · Ruman) stays in the footer.

## Evidence on Hand
No testimonials, user counts, ratings or institutional endorsements exist. Never fabricate them. The product itself (live visualisers, real code execution) is the proof.

## Product Principles
1. Show the step, not the summary: every concept is something you can watch and replay.
2. One product, one language: landing and workspace share type, colour and components.
3. Honest states: loading, waking server, errors and empty states say what is happening and what to do.
4. The tool disappears into the task inside the app; persuasion lives only on the landing page.

## Accessibility & Inclusion
WCAG AA contrast, full keyboard operation, visible focus, `prefers-reduced-motion` respected, nothing conveyed by colour alone (visualiser states also use labels/shape).
