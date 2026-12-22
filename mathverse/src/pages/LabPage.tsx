import { useEffect, useMemo, useState } from 'react';
import {
  CircleDot,
  Grid3X3,
  Hash,
  LineChart as LineChartIcon,
  Network,
  Pentagon,
  RefreshCw,
} from 'lucide-react';
import {
  bfsShortestPath,
  compileExpression,
  graphAnalysis,
  modInverse,
  modPow,
  pascalsTriangle,
  polygonStats,
  polygonVertices,
  primeFactorization,
  sievePrimes,
  totient,
} from '../lib/math';
import { useStore } from '../lib/store';
import { Badge, Button } from '../components/ui';

type LabTab = 'graph' | 'primes' | 'modular' | 'pascal' | 'graphs' | 'geometry';

const LAB_TABS: Array<{ id: LabTab; label: string; icon: React.ElementType }> = [
  { id: 'graph', label: 'Function Plotter', icon: LineChartIcon },
  { id: 'primes', label: 'Prime Explorer', icon: Hash },
  { id: 'modular', label: 'Modular Wheel', icon: CircleDot },
  { id: 'pascal', label: 'Pascal’s Triangle', icon: Grid3X3 },
  { id: 'graphs', label: 'Graph Sandbox', icon: Network },
  { id: 'geometry', label: 'Polygons & Geometry', icon: Pentagon },
];

export function LabPage() {
  const { requestedLabTab, clearRequestedLabTab, recordLabExperiment } = useStore();
  const [tab, setTab] = useState<LabTab>('graph');

  useEffect(() => {
    if (requestedLabTab && LAB_TABS.some((t) => t.id === requestedLabTab)) {
      setTab(requestedLabTab as LabTab);
      clearRequestedLabTab();
    }
  }, [requestedLabTab, clearRequestedLabTab]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
          Math Laboratory
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Live mathematical calculations — tweak any input and watch patterns respond immediately.
        </p>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {LAB_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                recordLabExperiment(t.label);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[12px] border px-3.5 py-2 text-xs font-bold transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[var(--shadow-xs)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'graph' && <FunctionPlotter />}
      {tab === 'primes' && <PrimeExplorer />}
      {tab === 'modular' && <ModularWheel />}
      {tab === 'pascal' && <PascalExplorer />}
      {tab === 'graphs' && <GraphSandbox />}
      {tab === 'geometry' && <GeometryExplorer />}
    </div>
  );
}

/* ---------------- 1. Function Plotter ---------------- */
function FunctionPlotter() {
  const [f1, setF1] = useState('x^2 - 2');
  const [f2, setF2] = useState('sin(x) * 2');
  const [f3, setF3] = useState('0.5x + 1');
  const [range, setRange] = useState(6);

  const W = 680;
  const H = 380;
  const toX = (x: number) => ((x + range) / (2 * range)) * W;
  const toY = (y: number) => H - ((y + range) / (2 * range)) * H;

  const buildPath = (expr: string) => {
    if (!expr.trim()) return { d: '', error: null as string | null };
    try {
      const fn = compileExpression(expr);
      const pts: string[] = [];
      let penDown = false;
      const steps = 260;
      for (let i = 0; i <= steps; i++) {
        const x = -range + (2 * range * i) / steps;
        const y = fn({ x });
        if (!Number.isFinite(y) || Math.abs(y) > range * 6) {
          penDown = false;
          continue;
        }
        pts.push(`${penDown ? 'L' : 'M'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
        penDown = true;
      }
      return { d: pts.join(' '), error: null };
    } catch (e) {
      return { d: '', error: e instanceof Error ? e.message : 'Invalid' };
    }
  };

  const p1 = useMemo(() => buildPath(f1), [f1, range]);
  const p2 = useMemo(() => buildPath(f2), [f2, range]);
  const p3 = useMemo(() => buildPath(f3), [f3, range]);

  const ticks = Array.from({ length: 2 * Math.floor(range) + 1 }, (_, i) => i - Math.floor(range));

  return (
    <div className="mv-card grid gap-6 p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <h2 className="text-lg font-bold text-[var(--ink)]">Coordinate Plane &amp; Plotter</h2>
        {[
          { label: 'f(x)', color: 'var(--accent)', val: f1, set: setF1, err: p1.error },
          { label: 'g(x)', color: 'var(--coral)', val: f2, set: setF2, err: p2.error },
          { label: 'h(x)', color: 'var(--sage)', val: f3, set: setF3, err: p3.error },
        ].map((item) => (
          <div key={item.label}>
            <label className="mb-1 flex items-center gap-2 text-xs font-bold text-[var(--ink-secondary)]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </label>
            <input
              className="mv-input font-mono-math text-sm"
              value={item.val}
              onChange={(e) => item.set(e.target.value)}
              placeholder="e.g. x^3 - 3x"
            />
            {item.err && <div className="mt-1 text-[11px] text-[var(--coral-ink)]">{item.err}</div>}
          </div>
        ))}

        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
            Axis Range: [-{range}, {range}]
          </label>
          <input
            type="range"
            min={3}
            max={12}
            value={range}
            onChange={(e) => setRange(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            ['Parabola & Line', 'x^2 - 1', 'x + 1', ''],
            ['Trig Waves', 'sin(x)*3', 'cos(x)*3', ''],
            ['Rational', '1/x', 'x', '-x'],
          ].map(([label, a, b, c]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setF1(a);
                setF2(b);
                setF3(c);
              }}
              className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)]"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--bg-subtle)] lg:col-span-8">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={toX(t)} y1={0} x2={toX(t)} y2={H} stroke="var(--border)" strokeWidth={t === 0 ? 1.8 : 0.8} />
              <line x1={0} y1={toY(t)} x2={W} y2={toY(t)} stroke="var(--border)" strokeWidth={t === 0 ? 1.8 : 0.8} />
              {t !== 0 && t % 2 === 0 && (
                <text x={toX(t) + 3} y={toY(0) + 12} fill="var(--ink-muted)" fontSize="10">
                  {t}
                </text>
              )}
            </g>
          ))}
          {p1.d && <path d={p1.d} fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />}
          {p2.d && <path d={p2.d} fill="none" stroke="var(--coral)" strokeWidth="2.4" strokeLinecap="round" />}
          {p3.d && <path d={p3.d} fill="none" stroke="var(--sage)" strokeWidth="2.2" strokeLinecap="round" />}
        </svg>
      </div>
    </div>
  );
}

/* ---------------- 2. Prime Number Explorer ---------------- */
function PrimeExplorer() {
  const [limit, setLimit] = useState(100);
  const [inspectNum, setInspectNum] = useState(84);

  const primes = useMemo(() => sievePrimes(limit), [limit]);
  const primeSet = useMemo(() => new Set(primes), [primes]);
  const factors = useMemo(() => primeFactorization(inspectNum), [inspectNum]);
  const phi = useMemo(() => totient(inspectNum), [inspectNum]);

  return (
    <div className="mv-card grid gap-6 p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <h2 className="text-lg font-bold text-[var(--ink)]">Sieve of Eratosthenes</h2>
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
            Explore integers 1 to {limit} ({primes.length} primes)
          </label>
          <input
            type="range"
            min={30}
            max={200}
            step={10}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Inspect Integer
          </div>
          <input
            type="number"
            min={1}
            max={100000}
            className="mv-input mt-2 font-mono-math"
            value={inspectNum}
            onChange={(e) => setInspectNum(Math.max(1, Number(e.target.value) || 1))}
          />
          <div className="mt-3 space-y-1.5 text-sm">
            <div>
              <strong>Classification:</strong>{' '}
              <Badge tone={primeSet.has(inspectNum) || (inspectNum > limit && factors.length === 1 && factors[0].exp === 1) ? 'coral' : 'neutral'}>
                {inspectNum < 2 ? 'Unit / Neither' : factors.length === 1 && factors[0].exp === 1 ? 'Prime' : 'Composite'}
              </Badge>
            </div>
            <div className="font-mono-math text-xs text-[var(--ink)]">
              <strong>Factorization:</strong>{' '}
              {factors.length === 0
                ? '1'
                : factors.map((f) => (f.exp > 1 ? `${f.prime}^${f.exp}` : `${f.prime}`)).join(' × ')}
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
              <strong>Euler’s Totient φ({inspectNum}):</strong> {phi} coprime integers below {inspectNum}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="grid grid-cols-10 gap-1.5">
          {Array.from({ length: limit }, (_, idx) => {
            const n = idx + 1;
            const isP = primeSet.has(n);
            const selected = n === inspectNum;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setInspectNum(n)}
                className={`cursor-pointer rounded-lg py-2 text-center font-mono-math text-xs font-semibold transition-all ${
                  selected
                    ? 'ring-2 ring-[var(--coral)] bg-[var(--coral)] text-white'
                    : isP
                    ? 'bg-[var(--accent)] text-white hover:opacity-90'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. Modular Arithmetic Wheel ---------------- */
function ModularWheel() {
  const [modulus, setModulus] = useState(12);
  const [multiplier, setMultiplier] = useState(5);
  const [mode, setMode] = useState<'multiply' | 'power'>('multiply');

  const R = 136;
  const cx = 190;
  const cy = 190;

  const nodes = Array.from({ length: modulus }, (_, k) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * k) / modulus;
    return { k, x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  });

  const chords = nodes.map((node) => {
    const target =
      mode === 'multiply'
        ? (node.k * multiplier) % modulus
        : modPow(multiplier, node.k, modulus);
    return { from: node, to: nodes[target], target };
  });

  const inv = modInverse(multiplier, modulus);

  return (
    <div className="mv-card grid gap-6 p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <h2 className="text-lg font-bold text-[var(--ink)]">Modular Times &amp; Power Wheel</h2>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={mode === 'multiply' ? 'primary' : 'secondary'}
            onClick={() => setMode('multiply')}
          >
            k → (a·k) mod m
          </Button>
          <Button
            size="sm"
            variant={mode === 'power' ? 'primary' : 'secondary'}
            onClick={() => setMode('power')}
          >
            k → aᵏ mod m
          </Button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
            Modulus m = {modulus}
          </label>
          <input
            type="range"
            min={5}
            max={48}
            value={modulus}
            onChange={(e) => setModulus(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
            Base / Multiplier a = {multiplier}
          </label>
          <input
            type="range"
            min={2}
            max={17}
            value={multiplier}
            onChange={(e) => setMultiplier(Number(e.target.value))}
            className="w-full accent-[var(--coral)]"
          />
        </div>

        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-sm space-y-1.5">
          <div>
            <strong>Inverse mod {modulus}:</strong>{' '}
            {inv !== null
              ? `${multiplier}⁻¹ ≡ ${inv} (mod ${modulus})`
              : `Does not exist (gcd(${multiplier}, ${modulus}) > 1)`}
          </div>
          <div className="font-mono-math text-xs text-[var(--ink-secondary)]">
            {multiplier}^1…^6 mod {modulus} ={' '}
            {[1, 2, 3, 4, 5, 6].map((e) => modPow(multiplier, e, modulus)).join(', ')}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-[16px] border border-[var(--border)] bg-[var(--bg-subtle)]/60 p-4 lg:col-span-7">
        <svg viewBox="0 0 380 380" className="max-h-[380px] w-full">
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
          {chords.map((c, idx) => (
            <line
              key={idx}
              x1={c.from.x}
              y1={c.from.y}
              x2={c.to.x}
              y2={c.to.y}
              stroke={idx % 2 === 0 ? 'var(--accent)' : 'var(--coral)'}
              strokeOpacity="0.62"
              strokeWidth="1.35"
            />
          ))}
          {nodes.map((n) => (
            <g key={n.k}>
              <circle cx={n.x} cy={n.y} r={3.5} fill="var(--ink)" />
              {modulus <= 24 && (
                <text
                  x={cx + (R + 18) * Math.cos(-Math.PI / 2 + (2 * Math.PI * n.k) / modulus)}
                  y={cy + (R + 18) * Math.sin(-Math.PI / 2 + (2 * Math.PI * n.k) / modulus) + 4}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--ink-muted)"
                >
                  {n.k}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/* ---------------- 4. Pascal's Triangle ---------------- */
function PascalExplorer() {
  const [rows, setRows] = useState(10);
  const [modColor, setModColor] = useState<0 | 2 | 3>(2);
  const [selected, setSelected] = useState<{ n: number; k: number; val: number } | null>({
    n: 5,
    k: 2,
    val: 10,
  });

  const tri = useMemo(() => pascalsTriangle(rows), [rows]);

  return (
    <div className="mv-card space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--ink)]">Pascal’s Triangle &amp; Sierpiński Pattern</h2>
          <p className="text-xs text-[var(--ink-muted)]">Click any cell to inspect C(n, k) and row sums (2ⁿ).</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink-secondary)]">
            Rows: {rows}
            <input
              type="range"
              min={5}
              max={15}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
              className="accent-[var(--accent)]"
            />
          </div>
          <select
            className="mv-input !w-auto !py-1.5 text-xs font-semibold"
            value={modColor}
            onChange={(e) => setModColor(Number(e.target.value) as 0 | 2 | 3)}
          >
            <option value={0}>Plain view</option>
            <option value={2}>Highlight mod 2 (Sierpiński)</option>
            <option value={3}>Highlight mod 3</option>
          </select>
        </div>
      </div>

      {selected && (
        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm">
          Selected: <strong>C({selected.n}, {selected.k}) = {selected.val}</strong> · Row {selected.n} sum ={' '}
          <strong>2^{selected.n} = {Math.pow(2, selected.n)}</strong>
        </div>
      )}

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max flex-col items-center gap-1.5">
          {tri.map((row, n) => (
            <div key={n} className="flex items-center gap-1.5">
              {row.map((val, k) => {
                const isSel = selected?.n === n && selected?.k === k;
                const hiMod = modColor > 0 && val % modColor !== 0;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSelected({ n, k, val })}
                    className={`min-w-[38px] cursor-pointer rounded-lg px-2 py-1.5 font-mono-math text-xs font-bold transition-all ${
                      isSel
                        ? 'ring-2 ring-[var(--coral)] bg-[var(--coral)] text-white'
                        : hiMod
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 5. Graph Theory Sandbox ---------------- */
interface GNode {
  id: string;
  x: number;
  y: number;
}
const INITIAL_NODES: GNode[] = [
  { id: 'A', x: 140, y: 90 },
  { id: 'B', x: 300, y: 70 },
  { id: 'C', x: 420, y: 170 },
  { id: 'D', x: 300, y: 270 },
  { id: 'E', x: 140, y: 250 },
];
const INITIAL_EDGES = [
  { from: 'A', to: 'B' },
  { from: 'B', to: 'C' },
  { from: 'C', to: 'D' },
  { from: 'D', to: 'E' },
  { from: 'E', to: 'A' },
];

function GraphSandbox() {
  const [nodes, setNodes] = useState<GNode[]>(INITIAL_NODES);
  const [edges, setEdges] = useState(INITIAL_EDGES);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showColoring, setShowColoring] = useState(false);

  const info = useMemo(
    () => graphAnalysis(nodes.map((n) => n.id), edges),
    [nodes, edges]
  );

  const pathAD = useMemo(
    () => (nodes.length >= 2 ? bfsShortestPath(nodes.map((n) => n.id), edges, nodes[0].id, nodes[Math.min(3, nodes.length - 1)].id) : []),
    [nodes, edges]
  );

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 560;
    const y = ((e.clientY - rect.top) / rect.height) * 340;
    if (nodes.length >= 12) return;
    const nextLetter = String.fromCharCode(65 + nodes.length);
    setNodes((prev) => [...prev, { id: nextLetter, x, y }]);
  };

  const handleNodeClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!selectedNode) {
      setSelectedNode(id);
      return;
    }
    if (selectedNode === id) {
      setSelectedNode(null);
      return;
    }
    const exists = edges.some(
      (ed) =>
        (ed.from === selectedNode && ed.to === id) ||
        (ed.from === id && ed.to === selectedNode)
    );
    if (exists) {
      setEdges((prev) =>
        prev.filter(
          (ed) =>
            !(
              (ed.from === selectedNode && ed.to === id) ||
              (ed.from === id && ed.to === selectedNode)
            )
        )
      );
    } else {
      setEdges((prev) => [...prev, { from: selectedNode, to: id }]);
    }
    setSelectedNode(null);
  };

  return (
    <div className="mv-card grid gap-6 p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-4">
        <h2 className="text-lg font-bold text-[var(--ink)]">Graph Theory Sandbox</h2>
        <p className="text-xs text-[var(--ink-secondary)]">
          Click empty space to add a vertex. Click two vertices to toggle an edge between them.
        </p>

        <div className="space-y-2 rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-sm">
          <div className="flex justify-between"><span>Vertices |V|</span><strong>{info.vertices}</strong></div>
          <div className="flex justify-between"><span>Edges |E|</span><strong>{info.edges}</strong></div>
          <div className="flex justify-between"><span>Sum of degrees (2|E|)</span><strong>{info.handshakeSum}</strong></div>
          <div className="flex justify-between"><span>Components</span><strong>{info.components}</strong></div>
          <div className="flex justify-between">
            <span>Bipartite?</span>
            <Badge tone={info.bipartite ? 'sage' : 'coral'}>{info.bipartite ? 'Yes' : 'No (odd cycle)'}</Badge>
          </div>
          <div className="flex justify-between"><span>Eulerian</span><strong>{info.eulerian}</strong></div>
          <div className="text-xs text-[var(--ink-muted)] pt-1 border-t border-[var(--border)]">
            Shortest path ({nodes[0]?.id}→{nodes[Math.min(3, nodes.length - 1)]?.id}):{' '}
            <strong>{pathAD.length ? pathAD.join(' → ') : 'Disconnected'}</strong>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={showColoring ? 'primary' : 'secondary'} onClick={() => setShowColoring((v) => !v)}>
            2-Coloring View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setNodes(INITIAL_NODES);
              setEdges(INITIAL_EDGES);
              setSelectedNode(null);
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset C₅
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--bg-subtle)]/60 lg:col-span-8">
        <svg viewBox="0 0 560 340" className="h-full w-full cursor-crosshair" onClick={handleCanvasClick}>
          {edges.map((ed, i) => {
            const a = nodes.find((n) => n.id === ed.from);
            const b = nodes.find((n) => n.id === ed.to);
            if (!a || !b) return null;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="var(--ink-secondary)"
                strokeWidth="2.2"
                strokeOpacity="0.65"
              />
            );
          })}
          {nodes.map((n) => {
            const sel = selectedNode === n.id;
            const colIdx = info.colorMap[n.id] ?? 0;
            const fill = sel
              ? 'var(--coral)'
              : showColoring
              ? colIdx === 0
                ? 'var(--accent)'
                : 'var(--coral)'
              : 'var(--surface)';
            return (
              <g key={n.id} onClick={(e) => handleNodeClick(e, n.id)} className="cursor-pointer">
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={19}
                  fill={fill}
                  stroke={sel ? 'var(--coral)' : 'var(--accent)'}
                  strokeWidth={sel ? 3 : 2}
                />
                <text
                  x={n.x}
                  y={n.y + 4.5}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill={sel || showColoring ? '#ffffff' : 'var(--ink)'}
                >
                  {n.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/* ---------------- 6. Polygon & Geometry Explorer ---------------- */
function GeometryExplorer() {
  const [sides, setSides] = useState(6);
  const [showDiagonals, setShowDiagonals] = useState(true);
  const R = 135;
  const cx = 190;
  const cy = 175;

  const verts = useMemo(() => polygonVertices(sides, R, -90, cx, cy), [sides]);
  const stats = useMemo(() => polygonStats(sides, 10), [sides]);

  return (
    <div className="mv-card grid gap-6 p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <h2 className="text-lg font-bold text-[var(--ink)]">Regular Polygon Explorer</h2>
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
            Number of Sides n = {sides}
          </label>
          <input
            type="range"
            min={3}
            max={16}
            value={sides}
            onChange={(e) => setSides(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
          <input
            type="checkbox"
            checked={showDiagonals}
            onChange={(e) => setShowDiagonals(e.target.checked)}
          />
          Show all diagonals ({stats.diagonals})
        </label>

        <div className="space-y-2 rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-sm">
          <div className="flex justify-between"><span>Interior angle</span><strong>{stats.interiorAngle.toFixed(1)}°</strong></div>
          <div className="flex justify-between"><span>Exterior angle</span><strong>{stats.exteriorAngle.toFixed(1)}°</strong></div>
          <div className="flex justify-between"><span>Diagonals n(n−3)/2</span><strong>{stats.diagonals}</strong></div>
          <div className="flex justify-between"><span>Perimeter (r=10)</span><strong>{stats.perimeter.toFixed(2)}</strong></div>
          <div className="flex justify-between"><span>Area (r=10)</span><strong>{stats.area.toFixed(2)}</strong></div>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-[16px] border border-[var(--border)] bg-[var(--bg-subtle)]/60 p-4 lg:col-span-7">
        <svg viewBox="0 0 380 350" className="max-h-[360px] w-full">
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--border-strong)" strokeDasharray="4 4" />
          {showDiagonals &&
            verts.map((a, i) =>
              verts.slice(i + 2).map((b, j) => {
                if (i === 0 && i + 2 + j === verts.length - 1) return null;
                return (
                  <line
                    key={`${i}-${j}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="var(--accent)"
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                  />
                );
              })
            )}
          <polygon
            points={verts.map((v) => `${v.x},${v.y}`).join(' ')}
            fill="var(--accent-soft)"
            fillOpacity="0.45"
            stroke="var(--ink)"
            strokeWidth="2.4"
          />
          {verts.map((v, idx) => (
            <circle key={idx} cx={v.x} cy={v.y} r={4.5} fill="var(--coral)" />
          ))}
        </svg>
      </div>
    </div>
  );
}
