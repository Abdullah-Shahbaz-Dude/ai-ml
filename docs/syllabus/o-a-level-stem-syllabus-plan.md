# Theory of Intelligence — O Level & A Level STEM Syllabus Plan

**Our own syllabus, aligned to Cambridge International exams.**

The topics are aligned to the current Cambridge syllabuses so students can sit the real exams. The ordering, wording, explanations, examples, questions and labs are all written by us.

| Track | Aligned exam codes (current versions) | Level band |
|---|---|---|
| O Level / IGCSE | Maths 4024/0580 · Add Maths 4037/0606 · Physics 5054/0625 · Chemistry 5070/0620 · Computer Science 2210/0478 · Biology 5090/0610 | Beginner → Intermediate |
| AS Level | Maths 9709 (P1, M1, S1) · Physics 9702 (AS) · Chemistry 9701 (AS) · Computer Science 9618 (Papers 1–2) | Intermediate |
| A2 Level | Maths 9709 (P3, M2/S2) · Further Maths 9231 · Physics 9702 (A2) · Chemistry 9701 (A2) · Computer Science 9618 (Papers 3–4) | Advanced |

---

## 0. How to keep it "our own" (copyright rules for the team)

1. **Topic lists are fine, copying text is not.** "Kinematics" or "Quadratic equations" is a fact anyone can use, but Cambridge's sentence-by-sentence learning outcomes are their wording. Rewrite every objective in our own voice, and group and order topics our own way, which the plan below already does.
2. **Never copy past-paper questions or mark schemes verbatim.** Cambridge past papers are copyrighted. Write original questions in the same *style*, for example "a 6-mark show-that on discriminants". Linking students to the official past-paper page is fine.
3. **Never copy textbook explanations, diagrams or exercise sets.** Use the books below to check coverage and depth, then write and draw everything fresh, ideally with our interactive labs.
4. **Branding.** Say "aligned to Cambridge O Level 4024", not "Official Cambridge syllabus". Add a footer line: *"Cambridge, O Level and A Level are trademarks of Cambridge University Press & Assessment. Theory of Intelligence is not affiliated with or endorsed by them."*
   ⚠ The current hub copy in `src/app/academy/components/AcademyHubClient.tsx` says "Official Cambridge Assessment International Education (CAIE) syllabus" and "official mark scheme steps". Change both lines.
5. **Re-check each year.** Cambridge publishes syllabus updates (e.g. CS 2210 is revised for first exam June 2029). Keep a `syllabusVersion` field in each subject's frontmatter.

*(This is practical guidance, not legal advice. If you monetise heavily, a one-time check with a lawyer is worth it.)*

---

## 1. Level design: Beginner → Intermediate → Advanced

The levels work in **two directions**.

### A. Course levels (across the whole track)

| Level | Who it's for | Content |
|---|---|---|
| **L0 Bridge** (Beginner) | Grade 7–8, or weak students starting O Level | Arithmetic fluency, basic algebra, units, the scientific method, typing and simple logic |
| **L1 Core** (Beginner) | O Level Year 1 | The O Level "core" topics |
| **L2 Extended** (Intermediate) | O Level Year 2 / IGCSE Extended | Harder O Level topics and Additional Maths |
| **L3 AS** (Intermediate+) | A Level Year 1 | AS content |
| **L4 A2** (Advanced) | A Level Year 2 | A2 content |
| **L5 Beyond** (Advanced+) | Further Maths, Olympiad, university prep | Further Maths 9231 and a university bridge that connects to your existing AI/ML tracks (`ai-ml/linear-algebra`, `ml/foundations`) |

### B. Lesson levels (inside every single lesson)

Every lesson MDX follows the same 3-tier pattern:

- **🟢 Foundation**: intuition, a worked example, a lab.
- **🟡 Exam**: standard exam-style questions (original, written in Cambridge style).
- **🔴 Stretch**: multi-step, unseen-context or "show that" problems, plus an Olympiad flavour.

Tag questions in the `*.questions.json` files with `"tier": "foundation" | "exam" | "stretch"` so the UI can filter by tier.

---

## 2. O Level / IGCSE (L1 Core + L2 Extended)

### 2.1 Mathematics (aligned 4024 / 0580)

| # | Unit | Topics | Level | Lab to reuse |
|---|---|---|---|---|
| 1 | Number Sense | Types of number, primes/HCF/LCM, powers & roots, fractions-decimals-percentages, ordering, standard form | L1 | — |
| 2 | Accuracy & Money | Rounding, sig figs, bounds, ratio & proportion, rates, percentages, simple & compound interest, currency | L1 | — |
| 3 | Algebra Toolkit | Expressions, expanding, factorising, algebraic fractions, indices (incl. fractional/negative), rearranging formulae | L1→L2 | — |
| 4 | Equations & Inequalities | Linear, simultaneous, quadratic (factor, formula, completing square), linear inequalities & regions | L1→L2 | — |
| 5 | Sequences & Functions | nth term (linear, quadratic), function notation, composite, inverse | L2 | — |
| 6 | Graphs | Straight lines, y=mx+c, quadratic/cubic/reciprocal/exponential graphs, gradients of curves, travel graphs | L1→L2 | CalculusTangent |
| 7 | Coordinate Geometry | Distance, midpoint, gradient, parallel/perpendicular lines | L1 | — |
| 8 | Geometry & Constructions | Angle rules, polygons, circle theorems, similarity & congruence, symmetry, loci | L1→L2 | — |
| 9 | Mensuration | Perimeter, area, arc/sector, surface area & volume of solids, similar shapes scale factors | L1 | — |
| 10 | Trigonometry | Pythagoras, SOHCAHTOA, bearings, sine & cosine rules, ½ab sin C, 3D problems | L1→L2 | — |
| 11 | Vectors | Notation, magnitude, column vectors, geometric proofs | L2 | VectorProjection |
| 12 | Matrices & Transformations ✅ *started* | Matrix ops, determinants, inverse, reflection/rotation/enlargement/translation, combined transformations | L2 | MatrixTransform |
| 13 | Probability | Single/combined events, tree diagrams, Venn diagrams, conditional probability | L1→L2 | BayesTheorem |
| 14 | Statistics | Averages, frequency tables, histograms, cumulative frequency, box plots, scatter & correlation | L1→L2 | NormalDistribution (preview) |
| 15 | Sets | Notation, Venn diagrams with 2–3 sets | L1 | — |

**Optional L2+ add-on: Additional Mathematics (4037/0606).** Covers functions, quadratics, polynomials (factor & remainder theorems), logs & exponentials, coordinate geometry of circles, radians & circular measure, trig identities & equations, permutations & combinations, series (binomial, AP/GP), vectors, and an intro to differentiation & integration. **This is the bridge to A Level and is strongly recommended.**

### 2.2 Physics (aligned 5054 / 0625)

| # | Unit | Topics | Lab |
|---|---|---|---|
| 1 | Measurement | SI units, prefixes, scalars & vectors, precision, instruments | — |
| 2 | Motion | Speed, velocity, acceleration, s-t and v-t graphs, free fall | KinematicsSimulator |
| 3 | Forces | Newton's laws, resultant force, friction, terminal velocity, momentum & impulse, circular motion (qualitative) | KinematicsSimulator |
| 4 | Turning & Stability | Moments, centre of gravity, equilibrium | — |
| 5 | Matter & Pressure | Density, pressure in solids/liquids/gases, Hooke's law | — |
| 6 | Energy | Work, energy stores & transfers, power, efficiency, energy resources | — |
| 7 | Thermal Physics | Kinetic particle model, gas laws, specific heat capacity, latent heat, conduction/convection/radiation | GasThermodynamics |
| 8 | Waves | Wave properties, sound, light (reflection, refraction, TIR, lenses), EM spectrum | WaveOptics |
| 9 | Electricity | Charge, current, p.d., resistance, series & parallel circuits, power, safety | ElectricCircuit |
| 10 | Magnetism & EM | Magnetic fields, motor effect, induction, generators, transformers | Electromagnetism |
| 11 | Nuclear Physics | Atomic structure, radioactivity, half-life, safety | NuclearDecay |
| 12 | Space Physics | Solar system, orbits, stars & the universe (IGCSE 0625) | GravitationOrbits |
| ★ | Practical Skills | Planning, tables, graphs, uncertainties (written in our own lab format) | all |

### 2.3 Chemistry (aligned 5070 / 0620)

| # | Unit | Topics | Lab |
|---|---|---|---|
| 1 | States of Matter | Particle model, diffusion, changes of state | — |
| 2 | Atoms & Bonding | Atomic structure, isotopes, ionic/covalent/metallic bonding, giant structures | AtomicOrbitals |
| 3 | Stoichiometry | Formulae, equations, the mole, reacting masses, gas volumes, concentration, % yield | — |
| 4 | Electrochemistry | Electrolysis, fuel cells | — |
| 5 | Energetics | Exo/endothermic, bond energies, energy profiles | — |
| 6 | Rates & Equilibrium | Collision theory, factors affecting rate, reversible reactions, Haber/Contact | ChemicalKinetics, ChemicalEquilibrium |
| 7 | Acids, Bases & Salts | pH, neutralisation, salt preparation, titration | AcidBaseTitration |
| 8 | Periodic Table | Groups I, VII, transition metals, noble gases, trends | PeriodicOrbitals |
| 9 | Metals | Reactivity series, extraction, corrosion, alloys | — |
| 10 | Chemistry of the Environment | Air, water, pollution, greenhouse gases | — |
| 11 | Organic Chemistry | Alkanes, alkenes, alcohols, carboxylic acids, polymers | OrganicMolecules |
| 12 | Experimental Techniques | Separation, purity, chromatography, ion & gas tests | — |

### 2.4 Computer Science (aligned 2210 / 0478)

| # | Unit | Topics | Lab |
|---|---|---|---|
| 1 | Data Representation | Binary/denary/hex, two's complement, text/sound/images, file size, compression | — |
| 2 | Data Transmission | Packets, USB/serial/parallel, error detection (parity, checksum, ARQ), encryption | — |
| 3 | Hardware | CPU, fetch-execute, cores/cache/clock, embedded systems, I/O, storage | — |
| 4 | Software | System vs application, OS, interrupts, languages, translators, IDEs | — |
| 5 | Internet & Security | Web, URLs, HTTP(S), DNS, cookies, cyber threats & defences | — |
| 6 | Automated & Emerging Tech | Sensors, robotics, AI basics | — |
| 7 | Algorithm Design | Decomposition, flowcharts, pseudocode, trace tables, linear search, bubble sort, validation | SortingAlgorithm |
| 8 | Programming (Python) | Variables, selection, iteration, strings, arrays (1D/2D), procedures/functions, files | — |
| 9 | Databases | Single-table DB, SQL SELECT/WHERE/ORDER BY | — |
| 10 | Boolean Logic | Gates, truth tables, logic expressions, circuits | LogicCircuit |

Your 9th/10th computer content (OS, number systems, logic design, Python, data science) can be **re-tagged and reused** for units 1, 3, 4, 8 and 10.

### 2.5 Biology (aligned 5090 / 0610) *(not on the hub yet, but strongly recommended to complete "STEM")*

Cells → Movement in/out of cells → Biological molecules → Enzymes → Plant nutrition → Human nutrition → Transport (plants & humans) → Disease & immunity → Gas exchange & respiration → Excretion → Coordination & response → Drugs → Reproduction → Inheritance → Variation & selection → Organisms & environment → Biotechnology.
Labs: EnzymeKinetics, MendelianGenetics, DnaTranscription, ActionPotential.

---

## 3. AS Level (L3, Intermediate)

### 3.1 Mathematics 9709: Pure 1, Mechanics 1, Statistics 1

**Pure 1 (P1)**
1. Quadratics ✅ *started* (completing the square, discriminant, quadratic inequalities, disguised quadratics)
2. Functions (domain/range, composite, inverse, transformations of graphs)
3. Coordinate Geometry (lines, circles, intersections)
4. Circular Measure (radians, arc length, sector area)
5. Trigonometry (graphs, exact values, identities, equations)
6. Series (binomial expansion, AP, GP, sum to infinity)
7. Differentiation (rules, chain rule, tangents/normals, stationary points, rates of change)
8. Integration (reverse differentiation, areas, volumes of revolution)

**Mechanics 1 (M1)**: forces & equilibrium, kinematics in 1D, Newton's laws, energy/work/power, momentum.
**Statistics 1 (S1)**: data representation, permutations & combinations, probability, discrete random variables, binomial & geometric distributions, normal distribution.

### 3.2 Physics 9702 (AS)
Physical quantities & units · Kinematics · Dynamics · Forces, density & pressure · Work, energy & power · Deformation of solids · Waves · Superposition · Electricity · D.C. circuits · Particle physics. *(Plus practical skills & uncertainties.)*

### 3.3 Chemistry 9701 (AS) *(add to hub)*
Atomic structure · Bonding · States of matter · Chemical energetics · Electrochemistry (redox) · Equilibria · Reaction kinetics · Periodic table (Period 3, Group 2, Group 17, nitrogen & sulfur) · Intro to organic chemistry · Hydrocarbons · Halogen compounds · Hydroxy compounds · Carbonyl compounds · Carboxylic acids · Nitrogen compounds · Polymerisation · Analytical techniques (IR, mass spec).

### 3.4 Computer Science 9618 (Papers 1–2)
Information representation · Communication · Hardware · Processor fundamentals (incl. assembly) · System software · Security, privacy & integrity · Ethics & ownership · Databases (normalisation, SQL) · Algorithm design & problem-solving · Data types & structures (arrays, records, files, stacks, queues, linked lists) · Programming · Software development (life cycle, testing).

---

## 4. A2 Level (L4, Advanced)

### 4.1 Mathematics 9709
**Pure 3 (P3)**: algebra (modulus, partial fractions, binomial for any n) · logarithms & exponentials · trig (sec/cosec/cot, compound & double angle, R-formula) · differentiation (product, quotient, implicit, parametric) · integration (substitution, parts, partial fractions) · numerical methods (iteration) · vectors (lines in 3D) · differential equations · complex numbers.
**Then choose:** Mechanics 2 (projectiles, circular motion, elasticity, variable force) **or** Statistics 2 (Poisson, linear combinations, continuous RVs, sampling, hypothesis testing).

### 4.2 Physics 9702 (A2)
Motion in a circle · Gravitational fields · Temperature · Ideal gases · Thermodynamics · Oscillations · Electric fields · Capacitance · Magnetic fields · Alternating currents · Quantum physics · Nuclear physics · Medical physics · Astronomy & cosmology.
Labs: GravitationOrbits, IdealGasCarnot, LorentzElectromagnetism, NuclearDecay, FourierTransform.

### 4.3 Chemistry 9701 (A2)
Chemical energetics (lattice energy, Born–Haber, entropy, Gibbs) · Electrochemistry (E°, Nernst, electrolysis quantitative) · Equilibria (Kp, Ksp, buffers, pH) · Reaction kinetics (rate equations, mechanisms) · Group 2 & transition elements · Organic: arenes, acyl chlorides, amines, amino acids, polymers, organic synthesis · Analysis (NMR, chromatography).

### 4.4 Computer Science 9618 (Papers 3–4)
Data representation (floating point) · Communication & internet technologies · Hardware & virtual machines · System software (OS, compilers, BNF/RPN) · Security (encryption, certificates) · Artificial intelligence (graphs, A*/Dijkstra, ML) · Computational thinking (recursion, searching, sorting, Big O) · Further programming (OOP, exceptions, files, declarative/Prolog) · ADTs (stacks, queues, linked lists, trees, graphs, hash tables).
Labs: BinaryTree, DataStructureTree, HashTable, GraphPathfinding, FiniteAutomata, SortingAlgorithm.

---

## 5. Beyond (L5, Advanced+)

### 5.1 Further Mathematics 9231
- **Further Pure 1**: roots of polynomials, rational functions & graphs, summation of series, proof by induction, matrices (3×3, transformations, invariants), polar coordinates, vectors (planes).
- **Further Pure 2**: hyperbolic functions, matrices (eigenvalues/eigenvectors), differentiation & integration (reduction formulae, arc length, surface area), complex numbers (de Moivre, roots of unity), differential equations (2nd order).
- **Further Mechanics** and **Further Probability & Statistics** (optional).
- Labs: ArgandPlane, MatrixTransform, RiemannIntegral, FourierTransform.

### 5.2 University Bridge (our unique selling point)
Link A2 content directly to your existing AI tracks: Matrices → `ai-ml/linear-algebra`; Statistics → `ml/foundations`; CS ADTs → `be/architecture-and-distributed-systems`. **No other O/A Level site does this**, so make it visible on the hub.

---

## 6. Reference books (for checking coverage only; never copy from them)

### Cambridge-endorsed (primary)
| Subject | Book | Publisher |
|---|---|---|
| O Level Maths | *Cambridge O Level Mathematics*, 2nd ed. (Seager, Handbury et al.) | Hodder |
| IGCSE Maths | *Cambridge IGCSE & O Level Complete Mathematics* (Audrey Simpson / Deb Morrison) | Oxford / Cambridge UP |
| Add Maths | *Cambridge IGCSE & O Level Additional Mathematics* (Val Hanrahan / Sue Pemberton) | Hodder / Cambridge UP |
| O Level Physics | *Cambridge O Level Physics* (Heather Kennett); *Complete Physics for Cambridge IGCSE* (Stephen Pople) | Hodder / Oxford |
| O Level Chemistry | *Cambridge O Level Chemistry* (Bryan Earl, Doug Wilford); *Complete Chemistry for Cambridge IGCSE* (RoseMarie Gallagher) | Hodder / Oxford |
| O Level CS | *Cambridge IGCSE & O Level Computer Science* (David Watson, Helen Williams) | Hodder |
| AS/A Maths 9709 | *Pure Mathematics 1 / 2&3, Mechanics, Probability & Statistics 1/2* coursebooks (Sue Pemberton, Jan Dangerfield et al.); Hodder series (Sophie Goldie) | Cambridge UP / Hodder |
| Further Maths 9231 | *Further Pure Mathematics 1 & 2, Further Mechanics, Further Statistics* | Cambridge UP / Hodder |
| AS/A Physics 9702 | *Cambridge International AS & A Level Physics Coursebook* (David Sang, Graham Jones et al.) | Cambridge UP |
| AS/A Chemistry 9701 | *Cambridge International AS & A Level Chemistry Coursebook* (Lawrie Ryan, Roger Norris) | Cambridge UP |
| AS/A CS 9618 | *Cambridge International AS & A Level Computer Science* (David Watson, Helen Williams, ISBN 9781510457591); CUP edition (Langfield, Duddell) | Hodder / Cambridge UP |

### Classic depth books (for 🔴 Stretch and L5)
- **Maths:** *Pure Mathematics* (Bostock & Chandler), *Art of Problem Solving: Intro to Algebra / Counting & Probability*, *Calculus* (Spivak) for L5.
- **Physics:** *Physics* (Halliday, Resnick & Walker), *Understanding Physics* (Mansfield & O'Sullivan), *Physics for Scientists and Engineers* (Serway).
- **Chemistry:** *Chemistry* (Atkins & Jones), *Calculations in AS/A Level Chemistry* (Jim Clark), *Organic Chemistry* (Clayden) for L5.
- **CS:** *Think Python* (Downey, free CC licence), *Introduction to Algorithms* (CLRS) for L5, *Code* (Petzold) for the hardware intuition.

### Free / openly licensed (you *can* adapt these with attribution)
- **OpenStax** (CC BY 4.0): *College Physics*, *Chemistry 2e*, *Precalculus*, *Calculus Vol 1–3*, *Introductory Statistics*, *Biology 2e*. You may remix these legally with attribution, which saves a lot of writing time.
- **LibreTexts** (mostly CC BY-NC-SA), **CK-12**, **Khan Academy** (videos linkable, not copyable).

---

## 7. Content format (fits the existing repo)

```
content/academy/o-level/math/
  01-number-sense/
    chapter.mdx                      # unit overview, objectives (our wording), level tags
    1-1-types-of-number.mdx          # lesson: 🟢 / 🟡 / 🔴 sections + <Lab/> embed
    exercise-1-1.mdx
    exercise-1-1.questions.json      # each q has "tier" + "syllabusRef": "4024-C1.1"
    exercise-1-1/q1/solution.mdx
    questions-multiple-choice.mdx    # same pattern as 9th/10th
```

Frontmatter additions: `level: L1|L2|L3|L4|L5`, `alignedTo: ["4024","0580"]`, `syllabusVersion: "2025-2027"`.

---

## 8. Build roadmap (suggested order)

| Phase | Weeks | Deliverable | Why first |
|---|---|---|---|
| 1 | 1–2 | Fix hub copy ("aligned to", disclaimer), add `level`/`alignedTo` frontmatter, fix the hub's chapter counts to match this plan | Legal safety and correct structure |
| 2 | 3–8 | **O Level Maths** units 1–15 (L1→L2) | Highest demand, and it reuses 9th/10th maths |
| 3 | 6–10 | **O Level CS** (reuse 9th/10th computer content) | Fastest win: content mostly exists |
| 4 | 9–16 | **O Level Physics + Chemistry** with labs | Labs already built |
| 5 | 14–22 | **AS Maths P1 + S1**, **AS CS 9618** | Pipeline from O Level students |
| 6 | 20–30 | AS Physics, AS Chemistry, then A2 everything | — |
| 7 | 30+ | Further Maths 9231, Biology, University Bridge | Premium / differentiator |

Per unit, budget roughly: 1 chapter overview, 3–6 lessons, 1 exercise set (10–15 original questions across 3 tiers), 1 MCQ set, and worked solutions.

---

### Sources consulted
- Cambridge O Level Maths 4024 syllabus update 2025–2027: https://www.cambridgeinternational.org/Images/709713-2025-2027-syllabus-update.pdf
- Cambridge AS & A Level Physics 9702 2025–2027 syllabus: https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf and 2028–2030: https://www.cambridgeinternational.org/Images/744626-2028-2030-syllabus.pdf
- Cambridge O Level CS 2210 2026–2028 syllabus: https://www.cambridgeinternational.org/Images/697326-2026-2028-syllabus.pdf
- 9618 endorsed resources: https://cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/endorsed-resources
- Hodder O Level Maths 2nd ed.: https://www.hachette.co.uk/titles/brian-seager-2/cambridge-o-level-mathematics-second-edition/9781398373877
- Hodder AS/A CS: https://www.hachette.co.uk/titles/david-watson-2/cambridge-international-as-a-level-computer-science/9781510457591
- Syllabus changes 2027–2029 (CS 2210 revised for 2029): https://www.tutopiya.com/tools/for-schools/school-blog/cambridge-syllabus-changes-2027-2029-complete-list-school/
