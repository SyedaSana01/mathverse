/**
 * Safe mathematical engine for MathVerse.
 * Uses a recursive-descent parser (never eval / new Function) for plotting and
 * algebraic equivalence checks, plus number theory, combinatorics, geometry,
 * and graph theory helpers.
 */

type TokenType = 'number' | 'ident' | 'op' | 'lparen' | 'rparen' | 'comma';

interface Token {
  type: TokenType;
  value: string;
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
};

const FUNCTIONS: Record<string, (args: number[]) => number> = {
  sin: ([x]) => Math.sin(x),
  cos: ([x]) => Math.cos(x),
  tan: ([x]) => Math.tan(x),
  asin: ([x]) => Math.asin(x),
  acos: ([x]) => Math.acos(x),
  atan: ([x]) => Math.atan(x),
  abs: ([x]) => Math.abs(x),
  sqrt: ([x]) => Math.sqrt(x),
  ln: ([x]) => Math.log(x),
  log: ([x, b]) => (b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b)),
  exp: ([x]) => Math.exp(x),
  floor: ([x]) => Math.floor(x),
  ceil: ([x]) => Math.ceil(x),
  round: ([x]) => Math.round(x),
  min: (args) => Math.min(...args),
  max: (args) => Math.max(...args),
};

function tokenize(expr: string): Token[] {
  const cleaned = expr.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi');
  const raw: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        num += cleaned[i++];
      }
      if (!/^\d*\.?\d+$/.test(num)) {
        throw new Error(`Invalid number: ${num}`);
      }
      raw.push({ type: 'number', value: num });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < cleaned.length && /[a-zA-Z0-9_]/.test(cleaned[i])) {
        id += cleaned[i++];
      }
      raw.push({ type: 'ident', value: id.toLowerCase() });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      raw.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      raw.push({ type: 'lparen', value: ch });
      i++;
      continue;
    }
    if (ch === ')') {
      raw.push({ type: 'rparen', value: ch });
      i++;
      continue;
    }
    if (ch === ',') {
      raw.push({ type: 'comma', value: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected character: ${ch}`);
  }

  // Insert implicit multiplication tokens (e.g., 2x, 2(x+1), x(x-1), (x+1)(x-1))
  const out: Token[] = [];
  for (let idx = 0; idx < raw.length; idx++) {
    const curr = raw[idx];
    const prev = out[out.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'number' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && !(prev.value in FUNCTIONS));
      const currStartsValue =
        curr.type === 'ident' || curr.type === 'lparen' || curr.type === 'number';
      if (prevEndsValue && currStartsValue) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

export function compileExpression(expr: string): (vars: Record<string, number>) => number {
  const tokens = tokenize(expr);
  if (tokens.length === 0) {
    throw new Error('Empty expression');
  }

  return (vars: Record<string, number>) => {
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseExpr = (): number => {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseUnary();
      while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    };

    const parseUnary = (): number => {
      if (peek()?.type === 'op' && peek().value === '+') {
        consume();
        return parseUnary();
      }
      if (peek()?.type === 'op' && peek().value === '-') {
        consume();
        return -parseUnary();
      }
      return parsePower();
    };

    const parsePower = (): number => {
      const base = parsePrimary();
      if (peek()?.type === 'op' && peek().value === '^') {
        consume();
        const exponent = parseUnary();
        return Math.pow(base, exponent);
      }
      return base;
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');
      if (tok.type === 'number') {
        consume();
        return parseFloat(tok.value);
      }
      if (tok.type === 'lparen') {
        consume();
        const val = parseExpr();
        if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis');
        consume();
        return val;
      }
      if (tok.type === 'ident') {
        consume();
        if (tok.value in FUNCTIONS && peek()?.type === 'lparen') {
          consume();
          const args: number[] = [];
          if (peek()?.type !== 'rparen') {
            args.push(parseExpr());
            while (peek()?.type === 'comma') {
              consume();
              args.push(parseExpr());
            }
          }
          if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis');
          consume();
          return FUNCTIONS[tok.value](args);
        }
        if (tok.value in vars) return vars[tok.value];
        if (tok.value in CONSTANTS) return CONSTANTS[tok.value];
        throw new Error(`Unknown identifier: ${tok.value}`);
      }
      throw new Error(`Unexpected token: ${tok.value}`);
    };

    const result = parseExpr();
    if (pos < tokens.length) {
      throw new Error(`Unexpected token: ${tokens[pos].value}`);
    }
    return result;
  };
}

export function evaluateExpression(expr: string, vars: Record<string, number> = {}): number {
  return compileExpression(expr)(vars);
}

export function checkAlgebraicEquivalence(
  studentExpr: string,
  targetExpr: string,
  variable = 'x'
): { valid: boolean; error?: string } {
  try {
    const f = compileExpression(studentExpr);
    const g = compileExpression(targetExpr);
    const testPoints = [-3.1, -1.7, -0.5, 0.3, 1.2, 2.4, 3.7, 5.1];
    let compared = 0;

    for (const pt of testPoints) {
      const a = f({ [variable]: pt });
      const b = g({ [variable]: pt });
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      compared++;
      if (Math.abs(a - b) > 1e-4 * (1 + Math.abs(b))) {
        return { valid: false };
      }
    }
    return { valid: compared >= 3 };
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid expression' };
  }
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function sievePrimes(limit: number): number[] {
  const max = Math.min(Math.max(Math.floor(limit), 2), 50000);
  const composite = new Uint8Array(max + 1);
  const primes: number[] = [];
  for (let p = 2; p <= max; p++) {
    if (!composite[p]) {
      primes.push(p);
      for (let m = p * p; m <= max; m += p) {
        composite[m] = 1;
      }
    }
  }
  return primes;
}

export function primeFactorization(n: number): Array<{ prime: number; exp: number }> {
  let rem = Math.floor(Math.abs(n));
  if (rem < 2) return [];
  const factors: Array<{ prime: number; exp: number }> = [];
  for (let d = 2; d * d <= rem; d += d === 2 ? 1 : 2) {
    if (rem % d === 0) {
      let exp = 0;
      while (rem % d === 0) {
        rem /= d;
        exp++;
      }
      factors.push({ prime: d, exp });
    }
  }
  if (rem > 1) factors.push({ prime: rem, exp: 1 });
  return factors;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.floor(a));
  let y = Math.abs(Math.floor(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.floor(a / gcd(a, b)) * Math.floor(b));
}

export function modPow(base: number, exp: number, mod: number): number {
  if (mod <= 0) throw new Error('Modulus must be positive');
  if (mod === 1) return 0;
  let result = 1;
  let b = ((Math.floor(base) % mod) + mod) % mod;
  let e = Math.floor(exp);
  if (e < 0) {
    const inv = modInverse(b, mod);
    if (inv === null) throw new Error('Modular inverse does not exist');
    b = inv;
    e = -e;
  }
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
}

export function modInverse(a: number, mod: number): number | null {
  let t = 0;
  let newT = 1;
  let r = mod;
  let newR = ((Math.floor(a) % mod) + mod) % mod;

  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r > 1) return null;
  return t < 0 ? t + mod : t;
}

export function totient(n: number): number {
  const num = Math.floor(n);
  if (num < 1) return 0;
  let result = num;
  for (const { prime } of primeFactorization(num)) {
    result -= result / prime;
  }
  return Math.round(result);
}

export function binomial(n: number, k: number): number {
  const nn = Math.floor(n);
  const kk = Math.floor(k);
  if (kk < 0 || kk > nn || nn < 0) return 0;
  const r = Math.min(kk, nn - kk);
  let res = 1;
  for (let i = 1; i <= r; i++) {
    res = (res * (nn - r + i)) / i;
  }
  return Math.round(res);
}

export function pascalsTriangle(rows: number): number[][] {
  const count = Math.min(Math.max(Math.floor(rows), 1), 16);
  const tri: number[][] = [];
  for (let n = 0; n < count; n++) {
    const row: number[] = [];
    for (let k = 0; k <= n; k++) {
      row.push(k === 0 || k === n ? 1 : tri[n - 1][k - 1] + tri[n - 1][k]);
    }
    tri.push(row);
  }
  return tri;
}

export interface Point2D {
  x: number;
  y: number;
}

export function polygonVertices(
  sides: number,
  radius: number,
  rotationDeg = -90,
  cx = 0,
  cy = 0
): Point2D[] {
  const n = Math.min(Math.max(Math.floor(sides), 3), 24);
  const rad0 = (rotationDeg * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => {
    const angle = rad0 + (2 * Math.PI * i) / n;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });
}

export function polygonStats(sides: number, radius: number) {
  const n = Math.min(Math.max(Math.floor(sides), 3), 24);
  const interiorAngle = ((n - 2) * 180) / n;
  const exteriorAngle = 360 / n;
  const sideLength = 2 * radius * Math.sin(Math.PI / n);
  const perimeter = n * sideLength;
  const apothem = radius * Math.cos(Math.PI / n);
  const area = 0.5 * perimeter * apothem;
  const diagonals = (n * (n - 3)) / 2;
  return { n, interiorAngle, exteriorAngle, sideLength, perimeter, apothem, area, diagonals };
}

export interface SimpleEdge {
  from: string;
  to: string;
}

export function buildAdjacency(nodeIds: string[], edges: SimpleEdge[]): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  nodeIds.forEach((id) => adj.set(id, []));
  edges.forEach(({ from, to }) => {
    if (from === to) return;
    if (!adj.has(from)) adj.set(from, []);
    if (!adj.has(to)) adj.set(to, []);
    if (!adj.get(from)!.includes(to)) adj.get(from)!.push(to);
    if (!adj.get(to)!.includes(from)) adj.get(to)!.push(from);
  });
  return adj;
}

export function bfsShortestPath(
  nodeIds: string[],
  edges: SimpleEdge[],
  start: string,
  end: string
): string[] {
  if (start === end) return [start];
  const adj = buildAdjacency(nodeIds, edges);
  const visited = new Set<string>([start]);
  const parent = new Map<string, string>();
  const queue: string[] = [start];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adj.get(curr) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        parent.set(next, curr);
        if (next === end) {
          const path = [end];
          let step: string | undefined = end;
          while (step && step !== start) {
            step = parent.get(step);
            if (step) path.unshift(step);
          }
          return path;
        }
        queue.push(next);
      }
    }
  }
  return [];
}

export function graphAnalysis(nodeIds: string[], edges: SimpleEdge[]) {
  const adj = buildAdjacency(nodeIds, edges);
  const degrees = Object.fromEntries(nodeIds.map((id) => [id, (adj.get(id) ?? []).length]));
  const visited = new Set<string>();
  const color = new Map<string, number>();
  let components = 0;
  let bipartite = true;

  for (const id of nodeIds) {
    if (visited.has(id)) continue;
    components++;
    const queue = [id];
    visited.add(id);
    color.set(id, 0);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          color.set(next, 1 - (color.get(curr) ?? 0));
          queue.push(next);
        } else if (color.get(next) === color.get(curr)) {
          bipartite = false;
        }
      }
    }
  }

  const oddDegreeCount = Object.values(degrees).filter((d) => d % 2 === 1).length;
  const eulerian =
    components === 1 && edges.length > 0 && (oddDegreeCount === 0 || oddDegreeCount === 2)
      ? oddDegreeCount === 0
        ? 'Eulerian Circuit'
        : 'Eulerian Trail'
      : 'None';

  return {
    vertices: nodeIds.length,
    edges: edges.length,
    degrees,
    components,
    bipartite,
    colorMap: Object.fromEntries(color.entries()),
    eulerian,
    handshakeSum: Object.values(degrees).reduce((s, d) => s + d, 0),
  };
}
