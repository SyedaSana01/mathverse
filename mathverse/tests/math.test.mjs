import test from 'node:test';
import assert from 'node:assert/strict';
import * as math from '../src/lib/math.ts';

test('safe expression parser evaluates implicit multiplication and functions', () => {
  assert.equal(math.evaluateExpression('2x + 3', { x: 4 }), 11);
  assert.equal(math.evaluateExpression('(x+1)(x-1)', { x: 5 }), 24);
  assert.ok(Math.abs(math.evaluateExpression('sin(pi / 2)') - 1) < 1e-9);
});

test('algebraic equivalence checker accepts equivalent forms', () => {
  assert.equal(math.checkAlgebraicEquivalence('(x-3)(x+3)', 'x^2 - 9').valid, true);
  assert.equal(math.checkAlgebraicEquivalence('2x + 4', '2(x+2)').valid, true);
  assert.equal(math.checkAlgebraicEquivalence('x^2 + 9', 'x^2 - 9').valid, false);
});

test('number theory helpers compute primes, factorization, modular powers & inverses', () => {
  assert.equal(math.isPrime(97), true);
  assert.equal(math.isPrime(91), false);
  assert.deepEqual(math.sievePrimes(20), [2, 3, 5, 7, 11, 13, 17, 19]);
  assert.deepEqual(math.primeFactorization(84), [
    { prime: 2, exp: 2 },
    { prime: 3, exp: 1 },
    { prime: 7, exp: 1 },
  ]);
  assert.equal(math.gcd(48, 18), 6);
  assert.equal(math.lcm(12, 18), 36);
  assert.equal(math.modPow(3, 100, 7), 4);
  assert.equal(math.modPow(2, 100, 7), 2);
  assert.equal(math.modInverse(5, 12), 5);
  assert.equal(math.modInverse(6, 10), null);
  assert.equal(math.totient(12), 4);
});

test('combinatorics and geometry helpers are exact', () => {
  assert.equal(math.binomial(7, 2), 21);
  const tri = math.pascalsTriangle(5);
  assert.deepEqual(tri[4], [1, 4, 6, 4, 1]);
  const oct = math.polygonStats(8, 10);
  assert.equal(oct.interiorAngle, 135);
  assert.equal(oct.diagonals, 20);
});

test('graph analysis detects bipartiteness, handshaking sum, and BFS shortest path', () => {
  const nodes = ['A', 'B', 'C', 'D', 'E'];
  const c5 = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
    { from: 'C', to: 'D' },
    { from: 'D', to: 'E' },
    { from: 'E', to: 'A' },
  ];
  const res = math.graphAnalysis(nodes, c5);
  assert.equal(res.handshakeSum, 10);
  assert.equal(res.bipartite, false);
  assert.equal(res.eulerian, 'Eulerian Circuit');
  assert.deepEqual(math.bfsShortestPath(nodes, c5, 'A', 'D'), ['A', 'E', 'D']);

  const c4 = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
    { from: 'C', to: 'D' },
    { from: 'D', to: 'A' },
  ];
  assert.equal(math.graphAnalysis(['A', 'B', 'C', 'D'], c4).bipartite, true);
});
