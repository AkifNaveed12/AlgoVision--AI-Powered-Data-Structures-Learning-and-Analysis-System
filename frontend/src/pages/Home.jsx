import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import HeroMachine from '../components/HeroMachine'
import SplitText from '../components/reactbits/SplitText'
import ArrayVisualizer from '../components/Visualizer/ArrayVisualizer'
import LinkedListVisualizer from '../components/Visualizer/LinkedListVisualizer'
import BSTVisualizer from '../components/Visualizer/BSTVisualizer'
import GraphVisualizer from '../components/Visualizer/GraphVisualizer'
import SortingVisualizer from '../components/Visualizer/SortingVisualizer'
import Markdown from '../components/Markdown'
import { Logo, LogoMark } from '../components/ui'

// ── Structures: the real visualizers, frozen on one telling frame ─────────────
const BST_STATE = {
  type: 'bst', highlight: 'n40', operation: 'compare',
  message: 'Searching for 45: 45 > 30, go right; 45 > 40, go right.',
  nodes: [
    { id: 'n50', value: 50, x: 0, y: 0 }, { id: 'n30', value: 30, x: -130, y: 80 }, { id: 'n70', value: 70, x: 130, y: 80 },
    { id: 'n20', value: 20, x: -195, y: 160 }, { id: 'n40', value: 40, x: -65, y: 160 }, { id: 'n60', value: 60, x: 65, y: 160 }, { id: 'n80', value: 80, x: 195, y: 160 },
  ],
  edges: [['n50', 'n30'], ['n50', 'n70'], ['n30', 'n20'], ['n30', 'n40'], ['n70', 'n60'], ['n70', 'n80']].map(([from, to]) => ({ from, to })),
}
const GRAPH_STATE = {
  current: 'C', visited: ['A', 'B'], frontier: ['D', 'E', 'F'],
  message: 'BFS from A: B is done, C is being visited, D, E and F wait in the queue.',
  nodes: [
    { id: 'A', x: 0, y: -210 }, { id: 'B', x: -190, y: -50 }, { id: 'C', x: 190, y: -50 },
    { id: 'D', x: -270, y: 160 }, { id: 'E', x: -90, y: 160 }, { id: 'F', x: 190, y: 160 },
  ],
  edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F']].map(([from, to]) => ({ from, to })),
}

const STRUCTURES = [
  {
    key: 'array', tab: 'Arrays', path: '/visualizer',
    lede: 'Watch every cell shift when you insert into the middle, and see why it costs O(n).',
    covers: ['Insert at any index', 'Delete and close the gap', 'Linear search, cell by cell'],
    figure: <ArrayVisualizer state={{ elements: [10, 20, 60, 30, 40, 50], highlight: 2, new_value: 60, operation: 'insert', message: 'Inserted 60 at index 2; 30, 40 and 50 each moved one cell right.' }} />,
  },
  {
    key: 'list', tab: 'Linked lists', path: '/visualizer',
    lede: 'Follow the current pointer from the head, one hop per turn, until it finds the node.',
    covers: ['Insert at a position', 'Delete by value', 'Search by walking the pointers'],
    figure: <LinkedListVisualizer state={{ nodes: [10, 20, 30, 40], highlight: 30, operation: 'compare', active_pointer: 'current', message: 'curr is on 30: compare it with the target 40, then hop to next.' }} />,
  },
  {
    key: 'tree', tab: 'Trees', path: '/trees-graphs',
    lede: 'Comparisons travel down a binary search tree; an AVL tree rotates itself back into balance.',
    covers: ['BST insert, delete, search', 'In-, pre- and post-order walks', 'AVL LL, RR, LR and RL rotations'],
    figure: <BSTVisualizer state={BST_STATE} />,
  },
  {
    key: 'graph', tab: 'Graphs', path: '/trees-graphs',
    lede: 'See the frontier spread: a queue for breadth-first search, a stack for depth-first.',
    covers: ['Breadth-first search', 'Depth-first search', 'Your own nodes and edges'],
    figure: <GraphVisualizer state={GRAPH_STATE} />,
  },
  {
    key: 'sort', tab: 'Sorting', path: '/sorting',
    lede: 'Five sorts and binary search, step by step, or raced against each other on the same input.',
    covers: ['Bubble, selection, insertion', 'Merge and quick sort', 'Race mode with operation counts'],
    figure: <SortingVisualizer state={{ elements: [12, 25, 34, 11, 22, 64, 90], highlight: 3, highlight2: 2, operation: 'compare', sorted_indices: [5, 6], message: 'Compare 34 and 11: out of order, so they swap next.' }} />,
  },
]

const TUTOR_ANSWER = `**Binary search** halves the range on every look.

- 8 items: at most 4 looks
- 1,000 items: at most 10 looks
- Time: \`O(log n)\`, extra space: \`O(1)\``

const KIT = [
  { title: 'Practice', text: 'Problems graded against hidden tests, with hints that get more specific each time you ask.', path: '/practice' },
  { title: 'Analytics', text: 'Every run is timed and measured, so you can compare algorithms on time, memory and steps.', path: '/performance' },
  { title: 'Reports', text: 'One click turns your history and charts into a PDF you can keep or hand in.', path: '/reports' },
]

function SectionHead({ id, title, children }) {
  return (
    <header className="max-w-2xl mb-10">
      <h2 id={id} className="font-stencil font-extrabold uppercase text-[2.9rem] sm:text-[3.6rem] leading-[0.9]">{title}</h2>
      {children && <p className="mt-4 text-[1.05rem] text-ash max-w-xl">{children}</p>}
    </header>
  )
}

export default function Home() {
  const { user } = useAuth()
  const [active, setActive] = useState('array')
  const s = STRUCTURES.find((x) => x.key === active)
  const primary = user ? { to: '/visualizer', label: 'Open the visualizer' } : { to: '/signup', label: 'Start learning free' }

  const onTabKey = (e, i) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = STRUCTURES[(i + (e.key === 'ArrowRight' ? 1 : -1) + STRUCTURES.length) % STRUCTURES.length]
    setActive(next.key)
    document.getElementById(`tab-${next.key}`)?.focus()
  }

  return (
    <div className="overflow-x-clip">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 lg:pt-20 pb-20 grid grid-cols-1 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] gap-12 lg:gap-14 items-center">
        <div>
          <h1 className="font-stencil font-extrabold uppercase text-[3.6rem] sm:text-[4.6rem] xl:text-[5.25rem] leading-[0.86] tracking-[0.005em]" aria-label="Algorithms, one turn at a time.">
            {['Algorithms,', 'one turn', 'at a time.'].map((line, i) => (
              <span key={line} className="block" aria-hidden="true">
                <SplitText text={line} tag="span" splitType="chars" delay={18} duration={0.55} ease="expo.out" effect="rise" trigger="load" textAlign="left" className={i === 1 ? 'text-signal' : ''} />
              </span>
            ))}
          </h1>
          <p className="mt-7 text-[1.1rem] sm:text-[1.18rem] leading-relaxed max-w-[34rem]">
            AlgoVision is a hand-cranked machine for data structures. Load an array, a tree or a graph, turn the crank, and watch every comparison, swap and pointer move. A compiler, practice problems and an AI tutor share the same bench.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to={primary.to} className="tab-btn tab-btn-primary tab-btn-lg">{primary.label} <ArrowRight size={19} aria-hidden="true" /></Link>
            {!user && <Link to="/login" className="tab-btn tab-btn-lg">Log in</Link>}
          </div>
          <p className="mt-5 text-[0.88rem] text-ash">Free account, no card. Built for CS students learning DSA.</p>
        </div>
        <HeroMachine />
      </section>

      {/* ── How it moves ───────────────────────────────────────────────── */}
      <section id="how-it-moves" aria-labelledby="how-title" className="kraft-fiber scroll-mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
          <SectionHead id="how-title" title="Every algorithm runs on the same crank">
            Run an operation and AlgoVision records every step it takes. Then you drive: forward, back, or let it play at the speed you can follow.
          </SectionHead>
          <div role="list" className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ '--notch-bg': 'var(--kraft)' }}>
            {[
              ['1', 'Load', 'Type your own numbers, nodes or edges, or start from the sample data on every page.'],
              ['2', 'Turn', 'Each turn of the crank is exactly one step: one comparison, one swap, one pointer hop. Drag it, click it or use the arrow keys.'],
              ['3', 'Read', 'A caption names what just happened, and the run is measured: time, memory and how many steps it took.'],
            ].map(([n, t, d]) => (
                <div key={n} role="listitem" className="sheet h-full p-6">
                  <span className="font-stencil font-extrabold text-[4rem] leading-none text-signal tabular" aria-hidden="true">{n}</span>
                  <h3 className="font-display font-extrabold uppercase text-[1.6rem] leading-none mt-3 mb-2">{t}</h3>
                  <p className="text-ash">{d}</p>
                </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Structures ─────────────────────────────────────────────────── */}
      <section id="structures" aria-labelledby="structures-title" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24 scroll-mt-20">
        <SectionHead id="structures-title" title="Five drawers of moving parts">
          Each drawer below holds a real frame from the app, exactly as it renders when you run it.
        </SectionHead>

        <div role="tablist" aria-label="Data structures" className="flex gap-1 overflow-x-auto -mb-px relative z-10 px-1">
          {STRUCTURES.map((x, i) => {
            const on = x.key === active
            return (
              <button
                key={x.key} id={`tab-${x.key}`} type="button" role="tab" aria-selected={on} aria-controls="structure-panel" tabIndex={on ? 0 : -1}
                onClick={() => setActive(x.key)} onKeyDown={(e) => onTabKey(e, i)}
                className={`shrink-0 h-12 px-5 rounded-t-[5px] font-display font-extrabold uppercase text-[1.1rem] tracking-[0.04em] transition-colors duration-150 ${on ? 'bg-sheet text-ink shadow-[0_-4px_10px_-6px_rgba(37,36,34,.35)]' : 'bg-kraft text-ash hover:text-ink hover:bg-kraft-deep'}`}
              >
                {x.tab}
              </button>
            )
          })}
        </div>
        <div id="structure-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="sheet grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] overflow-hidden">
          <div className="bg-paper min-h-[22rem] flex items-center justify-center border-b lg:border-b-0 lg:border-r border-line">
            <div key={active} className="w-full animate-register">{s.figure}</div>
          </div>
          <div className="p-7 sm:p-9 flex flex-col">
            <h3 className="font-display font-extrabold uppercase text-[2.2rem] leading-none">{s.tab}</h3>
            <p className="mt-3 text-[1.05rem]">{s.lede}</p>
            <ul className="mt-6 space-y-2.5">
              {s.covers.map((c) => (
                <li key={c} className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-ink shrink-0" aria-hidden="true" />{c}
                </li>
              ))}
            </ul>
            <Link to={user ? s.path : '/signup'} className="mt-auto pt-8 inline-flex items-center gap-2 font-display font-extrabold uppercase tracking-[0.05em] text-[1.05rem] hover:text-signal-deep transition-colors self-start">
              Try it in the visualizer <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Workbench ──────────────────────────────────────────────────── */}
      <section id="workbench" aria-labelledby="bench-title" className="bg-ink text-paper scroll-mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
          <header className="max-w-2xl mb-12">
            <h2 id="bench-title" className="font-stencil font-extrabold uppercase text-[2.9rem] sm:text-[3.6rem] leading-[0.9] text-paper">Then write it yourself</h2>
            <p className="mt-4 text-[1.05rem] text-[#cfc8ba] max-w-xl">Watching is the start. The rest of the bench is for building the algorithm with your own hands, and asking when you get stuck.</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-5 items-start">
            <figure className="rounded-[4px] bg-[#2f2d2a] shadow-[0_18px_40px_-20px_rgba(0,0,0,.8)] overflow-hidden">
              <figcaption className="flex items-center justify-between px-4 h-11 border-b border-white/10">
                <span className="font-display font-extrabold uppercase tracking-[0.05em]">Compiler</span>
                <span className="font-mono text-[0.75rem] text-[#b9b2a4]">Python · C++ · Java · JS · C</span>
              </figcaption>
              <pre className="font-mono text-[0.84rem] leading-6 p-5 overflow-x-auto text-[#efe9dd]"><code>{`def binary_search(row, target):
    low, high = 0, len(row) - 1
    while low <= high:
        mid = (low + high) // 2
        if row[mid] == target:
            return mid
        if row[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(binary_search([3, 8, 12, 17, 23, 31, 42, 56], 31))`}</code></pre>
              <div className="border-t border-white/10 px-5 py-3 flex items-center justify-between font-mono text-[0.8rem]">
                <span><span className="text-[#b9b2a4]">output</span>  5</span>
                <span className="chip bg-leaf text-paper">Accepted</span>
              </div>
            </figure>

            <figure className="rounded-[4px] bg-sheet text-ink shadow-[0_18px_40px_-20px_rgba(0,0,0,.8)] flex flex-col">
              <figcaption className="flex items-center justify-between px-4 h-11 border-b border-line">
                <span className="font-display font-extrabold uppercase tracking-[0.05em]">AI tutor</span>
                <span className="text-[0.78rem] text-ash">answers with complexity</span>
              </figcaption>
              <div className="p-5 space-y-4">
                <p className="ml-auto w-fit max-w-[85%] bg-ink text-paper rounded-[4px] px-4 py-2.5 text-[0.95rem]">Why is binary search so fast?</p>
                <div className="flex gap-3 items-start">
                  <LogoMark size={26} />
                  <Markdown content={TUTOR_ANSWER} />
                </div>
              </div>
              <p className="px-5 pb-4 text-[0.78rem] text-ash">Example exchange. Real answers include a worked example and follow-up questions.</p>
            </figure>
          </div>

          <ul className="mt-12 grid grid-cols-1 md:grid-cols-3 border-t border-white/15">
            {KIT.map((k) => (
              <li key={k.title} className="py-7 md:pr-8 border-b md:border-b-0 border-white/15">
                <p className="font-display font-extrabold uppercase text-[1.5rem] leading-none">{k.title}</p>
                <p className="mt-3 text-[#cfc8ba] max-w-sm">{k.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Closing ────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-24 sm:py-28 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-end">
        <div>
          <h2 className="font-stencil font-extrabold uppercase text-[3.4rem] sm:text-[4.8rem] leading-[0.86]">Your first turn<br />is on us.</h2>
          <p className="mt-5 text-[1.08rem] text-ash max-w-lg">Make an account with just an email, and your runs, practice and reports are saved from the first click.</p>
        </div>
        <Link to={primary.to} className="tab-btn tab-btn-primary tab-btn-lg self-end">{primary.label} <ArrowRight size={19} aria-hidden="true" /></Link>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="border-t border-line" aria-label="Site footer">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Logo />
            <p className="mt-3 text-[0.9rem] text-ash">AI-powered data structures learning and analysis.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[0.92rem]">
            <a href="#how-it-moves" className="hover:underline">How it moves</a>
            <a href="#structures" className="hover:underline">Structures</a>
            <a href="#workbench" className="hover:underline">Workbench</a>
            <Link to={user ? '/visualizer' : '/login'} className="hover:underline">{user ? 'Workspace' : 'Log in'}</Link>
          </nav>
        </div>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-8 text-[0.85rem] text-ash flex flex-col sm:flex-row justify-between gap-2">
          <span>Built by Akif · Arslan · Ruman</span>
          <span>© 2026 AlgoVision</span>
        </div>
      </footer>
    </div>
  )
}
