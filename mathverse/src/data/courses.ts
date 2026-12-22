import type { Course } from '../types';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'sumac-foundations',
    title: 'SUMaC Mathematics — Advanced Foundations',
    subtitle: '10-chapter proof-ready course shell ready for your 100-problem import',
    description:
      'Built to mirror the 10-chapter SUMaC Mathematics Preparation Book structure. Includes rich starter notes, theorems, worked examples, and an instant Markdown/JSON importer to load all 100 exact problems without rewriting or inventing a single question.',
    category: 'Number Theory',
    difficulty: 'Olympiad',
    estimatedHours: 40,
    coverImage: '/images/sumac-course.jpg',
    accent: 'lavender',
    isFeatured: true,
    isSumacShell: true,
    objectives: [
      'Construct clear direct, contrapositive, contradiction, and induction proofs.',
      'Reason fluently with divisibility, congruences, primes, and algebraic invariants.',
      'Connect combinatorial counting with graph structure and geometric insight.',
      'Prepare a structured notebook and mistake journal for advanced math programs.',
    ],
    chapters: [
      {
        id: 'sumac-ch-1',
        courseId: 'sumac-foundations',
        number: 1,
        title: 'Divisibility, Primes & Modular Arithmetic',
        topic: 'Number Theory',
        difficulty: 'Hard',
        estimatedMinutes: 55,
        summary: 'GCD, Euclidean algorithm, Bézout’s identity, prime factorizations, and congruences.',
        introduction:
          'Number theory is the laboratory of proof writing. Because integers are discrete and rigid, a single divisibility clue often collapses an entire problem into something crystalline.',
        objectives: [
          'Compute $\\gcd(a, b)$ using the Euclidean algorithm and write it as $ax + by$.',
          'Apply modular arithmetic to remainders, cycles, and impossibility proofs.',
          'Use the Fundamental Theorem of Arithmetic to compare prime exponents.',
        ],
        theorySections: [
          {
            heading: 'Division Algorithm & Greatest Common Divisor',
            body: 'For any integer $a$ and positive integer $b$, there exist unique integers $q, r$ such that $a = bq + r$ with $0 \\le r < b$. Repeated division preserves the gcd: $\\gcd(a, b) = \\gcd(b, r)$. This gives a fast algorithm and unlocks linear combinations.',
          },
          {
            heading: 'Thinking in Congruences',
            body: 'Writing $a \\equiv b \\pmod{m}$ means $m \\mid (a - b)$. Addition, subtraction, and multiplication respect congruences, so we can reduce large powers step by step. For division, always check that $\\gcd(c, m) = 1$ before cancelling $c$.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-bezout',
            kind: 'theorem',
            title: 'Bézout’s Identity',
            statement: 'For integers $a, b$ not both zero, there exist integers $x, y$ such that $ax + by = \\gcd(a, b)$. Moreover, every integer combination $ax + by$ is a multiple of $\\gcd(a, b)$.',
          },
          {
            id: 'thm-flt',
            kind: 'theorem',
            title: 'Fermat’s Little Theorem',
            statement: 'If $p$ is prime and $p \\nmid a$, then $a^{p-1} \\equiv 1 \\pmod{p}$. Equivalently, for every integer $a$, $a^p \\equiv a \\pmod{p}$.',
            note: 'Test small primes and bases in the Modular Wheel inside the Math Laboratory.',
          },
          {
            id: 'def-coprime',
            kind: 'definition',
            title: 'Relatively Prime (Coprime)',
            statement: 'Two integers $a$ and $b$ are coprime if $\\gcd(a, b) = 1$.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-1-1',
            title: 'Remainder of a high power',
            prompt: 'Find the remainder when $3^{100}$ is divided by $7$.',
            steps: [
              'Notice $7$ is prime and $7 \\nmid 3$. By Fermat’s Little Theorem, $3^{6} \\equiv 1 \\pmod{7}$.',
              'Divide the exponent by $6$: $100 = 6 \\cdot 16 + 4$.',
              'Therefore $3^{100} = (3^6)^{16} \\cdot 3^4 \\equiv 1^{16} \\cdot 81 \\pmod{7}$.',
              'Since $81 = 7 \\cdot 11 + 4$, we get $3^{100} \\equiv 4 \\pmod{7}$.',
            ],
            answer: '4',
          },
          {
            id: 'ex-1-2',
            title: 'An impossible square',
            prompt: 'Prove that no integer of the form $4k + 3$ can be expressed as a sum of two squares.',
            steps: [
              'Check squares modulo $4$: if $n = 2m$, then $n^2 = 4m^2 \\equiv 0 \\pmod{4}$.',
              'If $n = 2m + 1$, then $n^2 = 4m^2 + 4m + 1 \\equiv 1 \\pmod{4}$.',
              'So $a^2 + b^2 \\pmod{4}$ can only be $0+0=0$, $0+1=1$, or $1+1=2$.',
              'It can never be $3 \\pmod{4}$. Hence $4k+3$ is never a sum of two squares.',
            ],
            answer: 'Proved via mod 4',
          },
        ],
        labLink: 'modular',
        revisionSummary: [
          'Squares are only $0, 1 \\pmod{4}$ and $0, 1 \\pmod{3}$.',
          'To cancel $c$ in $ca \\equiv cb \\pmod{m}$, verify $\\gcd(c, m) = 1$.',
          'Use exponent lifting or Fermat/Euler to shrink huge powers.',
        ],
        sourceStatus: 'sample-starter',
      },
      {
        id: 'sumac-ch-2',
        courseId: 'sumac-foundations',
        number: 2,
        title: 'Polynomials, Identities & Functional Equations',
        topic: 'Algebra',
        difficulty: 'Hard',
        estimatedMinutes: 50,
        summary: 'Factoring patterns, Vieta’s formulas, remainder theorem, and substitution tricks.',
        introduction:
          'Algebra becomes thrilling when you treat expressions as structured objects rather than symbols to expand blindly. Symmetry, factoring, and smart substitutions reveal roots effortlessly.',
        objectives: [
          'Relate roots and coefficients using Vieta’s formulas.',
          'Apply the Factor Theorem and Remainder Theorem for polynomial proofs.',
          'Test strategic inputs ($x=0, 1, -1, y=0$) in functional equations.',
        ],
        theorySections: [
          {
            heading: 'Symmetry & Vieta’s Formulas',
            body: 'For a monic quadratic $x^2 - sx + p = 0$ with roots $r_1, r_2$, we always have $r_1 + r_2 = s$ and $r_1 r_2 = p$. Expressions such as $r_1^2 + r_2^2 = s^2 - 2p$ can be evaluated without solving for the roots directly.',
          },
          {
            heading: 'Sophie Germain & Classic Factorizations',
            body: 'Look out for hidden structure like $a^4 + 4b^4 = (a^2 + 2b^2 - 2ab)(a^2 + 2b^2 + 2ab)$ and $a^3 + b^3 + c^3 - 3abc = (a+b+c)(a^2+b^2+c^2-ab-bc-ca)$.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-remainder',
            kind: 'theorem',
            title: 'Polynomial Remainder Theorem',
            statement: 'When a polynomial $P(x)$ is divided by $x - r$, the remainder is exactly $P(r)$. Thus $(x - r) \\mid P(x)$ if and only if $P(r) = 0$.',
          },
          {
            id: 'thm-amgm',
            kind: 'theorem',
            title: 'AM–GM Inequality',
            statement: 'For nonnegative real numbers $a_1, \\dots, a_n$, $\\frac{a_1 + \\dots + a_n}{n} \\ge \\sqrt[n]{a_1 \\cdots a_n}$, with equality iff all $a_i$ are equal.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-2-1',
            title: 'Sum of squared roots',
            prompt: 'If $r_1, r_2$ are roots of $x^2 - 7x + 9 = 0$, compute $r_1^2 + r_2^2$.',
            steps: [
              'By Vieta’s formulas, $r_1 + r_2 = 7$ and $r_1 r_2 = 9$.',
              'Expand $(r_1 + r_2)^2 = r_1^2 + 2r_1 r_2 + r_2^2$.',
              'Rearrange: $r_1^2 + r_2^2 = 7^2 - 2(9) = 49 - 18 = 31$.',
            ],
            answer: '31',
          },
        ],
        labLink: 'graph',
        revisionSummary: [
          'Always factor before expanding.',
          'For integer polynomials, $(a - b) \\mid (P(a) - P(b))$ is a goldmine.',
          'Check equality conditions in every inequality proof.',
        ],
        sourceStatus: 'sample-starter',
      },
      {
        id: 'sumac-ch-3',
        courseId: 'sumac-foundations',
        number: 3,
        title: 'Synthetic Geometry & Invariants',
        topic: 'Geometry',
        difficulty: 'Hard',
        estimatedMinutes: 60,
        summary: 'Angle chasing, cyclic quadrilaterals, power of a point, and regular polygons.',
        introduction:
          'A clean geometric proof feels like turning on a light in a dark room. By combining angle chasing with cyclic quadrilaterals and symmetry, tangled diagrams untangle themselves.',
        objectives: [
          'Recognize cyclic quadrilaterals using opposite and subtended angles.',
          'Compute interior, exterior, and diagonal counts for $n$-gons.',
          'Apply the triangle inequality and area ratios cleanly.',
        ],
        theorySections: [
          {
            heading: 'Cyclic Quadrilaterals',
            body: 'Four points $A, B, C, D$ lie on a common circle precisely when $\\angle A + \\angle C = 180^\\circ$ (for convex $ABCD$), or equivalently when $\\angle BAC = \\angle BDC$ on the same side of $BC$.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-ngon',
            kind: 'property',
            title: 'Regular $n$-gon Angles & Diagonals',
            statement: 'Each interior angle measures $\\frac{(n-2)\\cdot 180^\\circ}{n}$, each exterior angle measures $\\frac{360^\\circ}{n}$, and the total number of diagonals is $\\frac{n(n-3)}{2}$.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-3-1',
            title: 'Counting diagonals',
            prompt: 'How many diagonals does a regular decagon ($n=10$) have?',
            steps: [
              'Each vertex connects to $10 - 3 = 7$ non-adjacent vertices.',
              'Counting from all 10 vertices counts each diagonal twice.',
              'So total diagonals $= \\frac{10 \\times 7}{2} = 35$.',
            ],
            answer: '35',
          },
        ],
        labLink: 'geometry',
        revisionSummary: [
          'Look for right angles first — they create cyclic quads on diameters.',
          'Always distinguish directed vs. undirected angles.',
        ],
        sourceStatus: 'sample-starter',
      },
      {
        id: 'sumac-ch-4',
        courseId: 'sumac-foundations',
        number: 4,
        title: 'Counting, Bijections & Pigeonhole Principle',
        topic: 'Combinatorics',
        difficulty: 'Medium',
        estimatedMinutes: 45,
        summary: 'Binomial coefficients, Pascal’s triangle, double counting, and Pigeonhole arguments.',
        introduction:
          'Combinatorics trains you to count without listing every case. When two expressions count the same set in different ways, you obtain an instant proof of an identity.',
        objectives: [
          'Use Pascal’s identity $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$.',
          'Apply the Pigeonhole Principle to guarantee collisions or structure.',
          'Construct bijections and stars-and-bars models.',
        ],
        theorySections: [
          {
            heading: 'Double Counting & Pascal’s Triangle',
            body: 'To choose $k$ students from $n$, either fix student 1 and include them (leaving $\\binom{n-1}{k-1}$ choices) or exclude them (leaving $\\binom{n-1}{k}$ choices). Summing the $n$-th row yields $\\sum_{k=0}^n \\binom{n}{k} = 2^n$.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-pigeonhole',
            kind: 'theorem',
            title: 'Pigeonhole Principle',
            statement: 'If $kn + 1$ objects are placed into $n$ boxes, at least one box contains at least $k + 1$ objects.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-4-1',
            title: 'Row sum of Pascal’s triangle',
            prompt: 'Compute $\\binom{6}{0} + \\binom{6}{1} + \\dots + \\binom{6}{6}$.',
            steps: [
              'This counts all subsets of a $6$-element set.',
              'Each element is independently either included or excluded ($2$ choices).',
              'Total $= 2^6 = 64$.',
            ],
            answer: '64',
          },
        ],
        labLink: 'pascal',
        revisionSummary: [
          'Label what your "pigeons" and "pigeonholes" represent before concluding.',
          'Row $n$ of Pascal’s triangle sums to $2^n$; alternating sum is $0$ for $n\\ge 1$.',
        ],
        sourceStatus: 'sample-starter',
      },
      {
        id: 'sumac-ch-5',
        courseId: 'sumac-foundations',
        number: 5,
        title: 'Graphs, Trees & Eulerian Paths',
        topic: 'Graph Theory',
        difficulty: 'Medium',
        estimatedMinutes: 50,
        summary: 'Degrees, Handshaking Lemma, bipartiteness, trees, and shortest paths.',
        introduction:
          'Whenever a problem describes people shaking hands, cities connected by roads, or tournaments, draw a graph. Vertices represent objects and edges represent relationships.',
        objectives: [
          'Apply the Handshaking Lemma $\\sum \\deg(v) = 2|E|$.',
          'Recognize bipartite graphs via 2-coloring and odd cycles.',
          'Classify Eulerian circuits and trails from vertex degrees.',
        ],
        theorySections: [
          {
            heading: 'Handshaking Lemma & Parity',
            body: 'Every edge contributes $1$ to the degree of each of its two endpoints, so the sum of all degrees is $2|E|$ — always even. Consequently, every finite graph has an even number of vertices of odd degree.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-handshake',
            kind: 'lemma',
            title: 'Handshaking Lemma',
            statement: 'For any finite undirected simple graph $G = (V, E)$, $\\sum_{v \\in V} \\deg(v) = 2|E|$.',
          },
          {
            id: 'thm-tree',
            kind: 'theorem',
            title: 'Characterization of Trees',
            statement: 'A connected simple graph on $n$ vertices is a tree (acyclic) if and only if it has exactly $n - 1$ edges.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-5-1',
            title: 'Possible degree sequences',
            prompt: 'Can a simple graph have 5 vertices each of degree 3?',
            steps: [
              'Sum the degrees: $5 \\times 3 = 15$.',
              'By the Handshaking Lemma, the degree sum must be even ($2|E|$).',
              'Since $15$ is odd, no such graph exists.',
            ],
            answer: 'No (odd degree sum)',
          },
        ],
        labLink: 'graphs',
        revisionSummary: [
          'Parity of odd-degree vertices is always even.',
          'Connected + 0 odd vertices = Eulerian circuit; 2 odd vertices = Eulerian trail.',
        ],
        sourceStatus: 'sample-starter',
      },
      {
        id: 'sumac-ch-6',
        courseId: 'sumac-foundations',
        number: 6,
        title: 'Proof Logic, Induction & Contradiction',
        topic: 'Mathematical Logic',
        difficulty: 'Medium',
        estimatedMinutes: 45,
        summary: 'Quantifiers, contrapositives, strong induction, and extremal principle.',
        introduction:
          'Before writing complex proofs, you need razor-sharp precision with quantifiers (“for all” vs. “there exists”), implications, and negations.',
        objectives: [
          'Negate quantified statements accurately.',
          'Distinguish direct, contrapositive, and contradiction strategies.',
          'Structure base case, inductive hypothesis, and inductive step cleanly.',
        ],
        theorySections: [
          {
            heading: 'Mathematical Induction',
            body: 'Induction works like toppling dominoes: establish a base case $P(n_0)$, then prove that assuming $P(k)$ holds implies $P(k+1)$ holds. Strong induction allows assuming $P(n_0), \\dots, P(k)$ simultaneously.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'def-contrapositive',
            kind: 'definition',
            title: 'Contrapositive Equivalence',
            statement: 'The implication $P \\implies Q$ is logically equivalent to $\\neg Q \\implies \\neg P$, whereas its converse $Q \\implies P$ is not generally equivalent.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-6-1',
            title: 'Sum of first $n$ odd numbers',
            prompt: 'Verify the inductive step for $1 + 3 + \\dots + (2n-1) = n^2$.',
            steps: [
              'Base case $n=1$: $1 = 1^2$. True.',
              'Assume $1 + 3 + \\dots + (2k-1) = k^2$.',
              'Add the next odd term $2k+1$ to both sides: $k^2 + 2k + 1 = (k+1)^2$.',
              'Thus $P(k+1)$ holds; by induction, the identity holds for all $n \\ge 1$.',
            ],
            answer: 'Proved by induction',
          },
        ],
        revisionSummary: [
          'Never assume the conclusion in your inductive step.',
          'To disprove "for all $x$, $P(x)$", a single counterexample suffices.',
        ],
        sourceStatus: 'sample-starter',
      },
      {
        id: 'sumac-ch-7',
        courseId: 'sumac-foundations',
        number: 7,
        title: 'Groups, Symmetries & Clock Structures',
        topic: 'Abstract Algebra',
        difficulty: 'Olympiad',
        estimatedMinutes: 55,
        summary: 'Closure, identity, inverses, dihedral symmetries, and cyclic groups $\\mathbb{Z}_n$.',
        introduction:
          'Abstract algebra zooms out from numbers to uncover the shared skeleton behind rotations, permutations, modular addition, and symmetries of polygons.',
        objectives: [
          'Verify the four group axioms on familiar sets.',
          'Find the order of elements in $(\\mathbb{Z}_n, +)$ and $(\\mathbb{Z}_p^\\times, \\cdot)$.',
        ],
        theorySections: [
          {
            heading: 'What Makes a Group?',
            body: 'A group $(G, *)$ is a set with a binary operation that is closed, associative, has an identity element $e$, and gives every element $g$ an inverse $g^{-1}$. Commutativity ($ab = ba$) is extra — when it holds, the group is called abelian.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-lagrange',
            kind: 'theorem',
            title: 'Lagrange’s Theorem',
            statement: 'For any finite group $G$ and subgroup $H \\le G$, the order $|H|$ divides $|G|$. In particular, the order of every element divides $|G|$.',
          },
        ],
        workedExamples: [],
        labLink: 'modular',
        revisionSummary: ['A group does not have to be commutative — triangle symmetries are not!'],
        sourceStatus: 'pending-import',
      },
      {
        id: 'sumac-ch-8',
        courseId: 'sumac-foundations',
        number: 8,
        title: 'Sequences, Bounds & Real Analysis Intuition',
        topic: 'Real Analysis',
        difficulty: 'Olympiad',
        estimatedMinutes: 55,
        summary: 'Monotonicity, completeness, limits, and $\\varepsilon$–$N$ reasoning.',
        introduction:
          'Analysis turns geometric intuition about approaching a limit into airtight finite inequalities.',
        objectives: [
          'Bound sequences above and below to demonstrate convergence.',
          'Read and write basic $\\varepsilon$–$N$ convergence arguments.',
        ],
        theorySections: [
          {
            heading: 'Formalizing “Gets Arbitrarily Close”',
            body: 'Saying $\\lim_{n\\to\\infty} a_n = L$ means: for every challenge tolerance $\\varepsilon > 0$, there exists an index $N$ such that whenever $n \\ge N$, we have $|a_n - L| < \\varepsilon$.',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-mct',
            kind: 'theorem',
            title: 'Monotone Convergence Theorem',
            statement: 'Every bounded monotone sequence of real numbers converges to a finite limit in $\\mathbb{R}$.',
          },
        ],
        workedExamples: [],
        labLink: 'graph',
        revisionSummary: ['To prove convergence, pick $N$ as a function of $\\varepsilon$ after bounding $|a_n - L|$.'],
        sourceStatus: 'pending-import',
      },
      {
        id: 'sumac-ch-9',
        courseId: 'sumac-foundations',
        number: 9,
        title: 'Vectors, Matrices & Linear Transformations',
        topic: 'Linear Algebra',
        difficulty: 'Hard',
        estimatedMinutes: 50,
        summary: 'Linear independence, span, determinants as signed area, and eigenvalues intuition.',
        introduction:
          'Matrices are not just grids of numbers — they are geometric machines that rotate, stretch, reflect, and shear space.',
        objectives: [
          'Interpret a $2 \\times 2$ matrix via where it sends $\\hat{i}$ and $\\hat{j}$.',
          'Use determinants to test invertibility and measure area scaling.',
        ],
        theorySections: [
          {
            heading: 'Columns Tell the Story',
            body: 'The first column of a $2 \\times 2$ matrix $A$ is literally $A(1, 0)^T$, and the second column is $A(0, 1)^T$. Every other vector transforms by linearity!',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'def-det',
            kind: 'definition',
            title: '2×2 Determinant',
            statement: 'For $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, $\\det(A) = ad - bc$. $A$ is invertible iff $\\det(A) \\neq 0$.',
          },
        ],
        workedExamples: [],
        revisionSummary: ['Invertibility $\\iff \\det(A) \\neq 0 \\iff$ columns are linearly independent.'],
        sourceStatus: 'pending-import',
      },
      {
        id: 'sumac-ch-10',
        courseId: 'sumac-foundations',
        number: 10,
        title: 'Open Investigations & Research Habits',
        topic: 'Advanced Mathematical Investigations',
        difficulty: 'Olympiad',
        estimatedMinutes: 60,
        summary: 'Small-case experimentation, conjecturing, counterexamples, and polishing write-ups.',
        introduction:
          'Mathematicians rarely see the proof first. They compute small cases, notice patterns, formulate a conjecture, try hard to break it, and only then assemble a proof.',
        objectives: [
          'Run systematic tables for $n = 1, 2, 3, 4, 5$.',
          'Document dead ends and conjectures in your digital mistake journal.',
        ],
        theorySections: [
          {
            heading: 'The Cycle of Mathematical Discovery',
            body: 'Compute → Observe → Conjecture → Test extreme cases → Prove (or find a counterexample) → Generalize. This chapter is ready to receive the final block of your SUMaC 100-problem book via the Content Manager.',
          },
        ],
        definitionsAndTheorems: [],
        workedExamples: [],
        labLink: 'primes',
        revisionSummary: ['Keep failed attempts in your notebook — they often become the key lemma.'],
        sourceStatus: 'pending-import',
      },
    ],
  },
  {
    id: 'number-theory-explorer',
    title: 'Modular Worlds & Prime Secrets',
    subtitle: 'Visual introduction to clock arithmetic, factorization & cryptography ideas',
    description:
      'A welcoming bridge from school arithmetic to olympiad number theory using live experiments in the Math Laboratory.',
    category: 'Number Theory',
    difficulty: 'Easy',
    estimatedHours: 8,
    accent: 'coral',
    objectives: [
      'Spot divisibility rules using modular arithmetic.',
      'Explore prime gaps and fundamental factorization.',
    ],
    chapters: [
      {
        id: 'nt-intro-1',
        courseId: 'number-theory-explorer',
        number: 1,
        title: 'Clock Arithmetic & Remainders',
        topic: 'Number Theory',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        summary: 'Why adding 9 hours to 5 o’clock gives 2 o’clock — and why that unlocks powers.',
        introduction:
          'You already use modular arithmetic every day when you read a 12-hour clock or calculate what day of the week falls 100 days from now.',
        objectives: [
          'Translate wrap-around counting into $a \\equiv b \\pmod{m}$.',
          'Predict last digits of powers using mod 10 cycles.',
        ],
        theorySections: [
          {
            heading: 'Finding Cycles',
            body: 'Powers modulo $m$ must eventually repeat by the Pigeonhole Principle, because there are only $m$ possible remainders. Once you know the cycle length, any exponent shrinks instantly!',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'def-mod-intro',
            kind: 'definition',
            title: 'Congruence Modulo $m$',
            statement: 'Two integers $a$ and $b$ are congruent modulo $m$ ($a \\equiv b \\pmod{m}$) when they leave the same remainder upon division by $m$.',
          },
        ],
        workedExamples: [
          {
            id: 'ex-nt-1',
            title: 'Last digit of $7^{2026}$',
            prompt: 'Find the units digit of $7^{2026}$.',
            steps: [
              'List powers of $7$ mod $10$: $7^1 \\equiv 7$, $7^2 \\equiv 9$, $7^3 \\equiv 3$, $7^4 \\equiv 1$.',
              'The cycle repeats every $4$ steps.',
              '$2026 = 4 \\cdot 506 + 2$, so $7^{2026} \\equiv 7^2 \\equiv 9 \\pmod{10}$.',
            ],
            answer: '9',
          },
        ],
        labLink: 'modular',
        revisionSummary: ['Last digits are always mod $10$; mod $10$ cycles have length dividing $4$ for units coprime to $10$.'],
        sourceStatus: 'complete',
      },
    ],
  },
  {
    id: 'combinatorics-visual',
    title: 'Visual Combinatorics & Pascal Patterns',
    subtitle: 'Counting paths, subsets, grids, and clever bijections',
    description:
      'Turn intimidating counting questions into crisp visual diagrams and Pascal’s triangle identities.',
    category: 'Combinatorics',
    difficulty: 'Medium',
    estimatedHours: 10,
    accent: 'sage',
    objectives: [
      'Connect lattice paths to binomial coefficients.',
      'Prove identities by counting one set in two ways.',
    ],
    chapters: [
      {
        id: 'comb-1',
        courseId: 'combinatorics-visual',
        number: 1,
        title: 'Pathways Through Pascal’s Triangle',
        topic: 'Combinatorics',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        summary: 'Why every entry counts shortest walks on a diamond grid.',
        introduction:
          'To reach row $n$, entry $k$, you must step down-left or down-right from row $n-1$. That single observation reproduces the entire triangle!',
        objectives: [
          'Interpret $\\binom{n}{k}$ both algebraically and geometrically.',
          'Spot the hockey-stick identity and Fibonacci diagonals inside Pascal’s triangle.',
        ],
        theorySections: [
          {
            heading: 'Hidden Sequences',
            body: 'Highlight odd numbers in Pascal’s triangle inside the Math Laboratory to watch Sierpiński’s fractal triangle emerge right out of simple addition modulo $2$!',
          },
        ],
        definitionsAndTheorems: [
          {
            id: 'thm-pascal-id',
            kind: 'theorem',
            title: 'Pascal’s Identity',
            statement: 'For $1 \\le k \\le n - 1$, $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$.',
          },
        ],
        workedExamples: [],
        labLink: 'pascal',
        revisionSummary: ['Open Pascal & Combinatorics in the Lab to toggle mod-2 Sierpiński coloring.'],
        sourceStatus: 'complete',
      },
    ],
  },
  {
    id: 'graph-theory-playground',
    title: 'Networks, Bridges & Graph Proofs',
    subtitle: 'From Königsberg bridges to bipartite matching and shortest paths',
    description:
      'Build intuition for graphs by constructing networks directly and proving what is possible and impossible.',
    category: 'Graph Theory',
    difficulty: 'Medium',
    estimatedHours: 9,
    accent: 'midnight',
    objectives: [
      'Model real puzzles as vertices and edges.',
      'Diagnose Eulerian trails and bipartite graphs.',
    ],
    chapters: [
      {
        id: 'graph-1',
        courseId: 'graph-theory-playground',
        number: 1,
        title: 'Two-Coloring & Odd Cycles',
        topic: 'Graph Theory',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        summary: 'When can a network be split cleanly into two conflict-free teams?',
        introduction:
          'Try coloring vertices alternating lavender and coral along any path. You only hit a contradiction if you return to your start after an odd number of steps!',
        objectives: ['Determine bipartiteness via BFS 2-coloring in the Graph Sandbox.'],
        theorySections: [
          {
            heading: 'The Odd-Cycle Criterion',
            body: 'A graph is bipartite (2-colorable) if and only if it contains no cycle of odd length.',
          },
        ],
        definitionsAndTheorems: [],
        workedExamples: [],
        labLink: 'graphs',
        revisionSummary: ['Even cycles are bipartite; triangles ($C_3$) and pentagons ($C_5$) are not.'],
        sourceStatus: 'complete',
      },
    ],
  },
];
