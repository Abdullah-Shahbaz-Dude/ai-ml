import { ClassLevel, SubjectId } from './examPrepData';

export interface BoardMcq {
  id: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  question: string;
  options: string[];
  correctAnswer: number;
  boardSource: string;
  explanation: string;
}

export const COMPREHENSIVE_MCQ_BANK: BoardMcq[] = [
  // ================= CLASS 9 =================
  // Class 9 Math
  {
    id: 'm9-1',
    classLevel: '9',
    subject: 'math',
    question: 'The order of the transpose of a matrix of order 2x3 is:',
    options: ['2x3', '3x2', '2x2', '3x3'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / BISE Lahore 2023',
    explanation: 'Transposing a matrix swaps its rows and columns. Therefore, an m×n matrix becomes an n×m matrix.'
  },
  {
    id: 'm9-2',
    classLevel: '9',
    subject: 'math',
    question: 'If |A| = 0, then the square matrix A is called a:',
    options: ['Non-singular matrix', 'Singular matrix', 'Identity matrix', 'Scalar matrix'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Faisalabad 2022',
    explanation: 'A matrix with determinant equal to zero is singular; its multiplicative inverse does not exist.'
  },
  {
    id: 'm9-3',
    classLevel: '9',
    subject: 'math',
    question: 'The value of log_a(1) for any positive real base a ≠ 1 is:',
    options: ['0', '1', 'a', 'Undefined'],
    correctAnswer: 0,
    boardSource: 'FBISE 2023 / Gujranwala 2024',
    explanation: 'Since a^0 = 1 for any non-zero real number a, log_a(1) = 0.'
  },
  {
    id: 'm9-4',
    classLevel: '9',
    subject: 'math',
    question: 'The distance between the Cartesian points (0, 0) and (3, 4) is:',
    options: ['7 units', '5 units', '1 unit', '25 units'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'd = √[(3 - 0)² + (4 - 0)²] = √(9 + 16) = √25 = 5 units.'
  },

  // Class 9 Physics
  {
    id: 'p9-1',
    classLevel: '9',
    subject: 'physics',
    question: 'A ball is thrown vertically upward with 20 m/s. Its velocity at the highest apex point will be:',
    options: ['20 m/s', '10 m/s', '0 m/s', '9.8 m/s'],
    correctAnswer: 2,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'At the apex of vertical projectile motion, the vertical velocity instantaneously drops to 0 m/s before descending.'
  },
  {
    id: 'p9-2',
    classLevel: '9',
    subject: 'physics',
    question: 'The rate of change of momentum of a body is equal to:',
    options: ['Torque', 'Applied Net Force', 'Impulse', 'Acceleration'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2024 / FBISE 2022',
    explanation: 'Newton\'s Second Law in terms of momentum states that F = Δp / Δt.'
  },
  {
    id: 'p9-3',
    classLevel: '9',
    subject: 'physics',
    question: 'The SI unit of pressure is Pascal (Pa), which is equivalent to:',
    options: ['1 N m', '1 N m⁻²', '1 N m²', '1 J s⁻¹'],
    correctAnswer: 1,
    boardSource: 'BISE Multan 2023 / Karachi 2022',
    explanation: 'Pressure = Force / Area => 1 Pa = 1 Newton per square meter (N m⁻²).'
  },

  // Class 9 Chemistry
  {
    id: 'c9-1',
    classLevel: '9',
    subject: 'chemistry',
    question: 'The number of particles present in one mole of any substance is Avogadro\'s number, equal to:',
    options: ['6.022 x 10²³', '6.022 x 10⁻²³', '3.011 x 10²³', '1.66 x 10⁻²⁴'],
    correctAnswer: 0,
    boardSource: 'FBISE 2024 / BISE Lahore 2023',
    explanation: 'Avogadro\'s constant NA is precisely 6.022 × 10²³ entities per mole.'
  },
  {
    id: 'c9-2',
    classLevel: '9',
    subject: 'chemistry',
    question: 'Which of the following elements has the highest electronegativity value on the Pauling scale?',
    options: ['Chlorine', 'Oxygen', 'Fluorine', 'Nitrogen'],
    correctAnswer: 2,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'Fluorine has the highest electronegativity of 4.0 due to its small atomic size and high effective nuclear charge.'
  },
  {
    id: 'c9-3',
    classLevel: '9',
    subject: 'chemistry',
    question: 'Boyle\'s Law states that at constant temperature, the volume of a given mass of gas is:',
    options: ['Directly proportional to pressure', 'Inversely proportional to pressure', 'Directly proportional to Kelvin temperature', 'Independent of pressure'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: 'P ∝ 1/V at constant temperature (P1 V1 = P2 V2).'
  },

  // Class 9 Computer Science
  {
    id: 'cs9-1',
    classLevel: '9',
    subject: 'cs',
    question: 'Which component of the Central Processing Unit (CPU) is responsible for arithmetic and logical decisions?',
    options: ['Control Unit (CU)', 'Arithmetic Logic Unit (ALU)', 'Cache Memory', 'Register File'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'The ALU executes all arithmetic operations (+, -, *, /) and Boolean logic decisions (AND, OR, NOT).'
  },
  {
    id: 'cs9-2',
    classLevel: '9',
    subject: 'cs',
    question: 'In which network topology is every node connected to a central device such as a Switch or Hub?',
    options: ['Bus Topology', 'Star Topology', 'Ring Topology', 'Mesh Topology'],
    correctAnswer: 1,
    boardSource: 'All Boards Matric Computer Science',
    explanation: 'Star topology uses a central hub or switch; if one branch cable fails, other nodes remain operational.'
  },
  {
    id: 'cs9-3',
    classLevel: '9',
    subject: 'cs',
    question: 'How many bits are in an IPv4 address?',
    options: ['16 bits', '32 bits', '64 bits', '128 bits'],
    correctAnswer: 1,
    boardSource: 'FBISE 2023 / Rawalpindi 2024',
    explanation: 'IPv4 uses 32 bits arranged in 4 octets separated by dots (e.g. 192.168.1.1).'
  },

  // ================= CLASS 10 =================
  // Class 10 Math
  {
    id: 'm10-1',
    classLevel: '10',
    subject: 'math',
    question: 'The nature of roots of ax² + bx + c = 0 when the discriminant b² - 4ac > 0 and is a perfect square is:',
    options: ['Real, Rational and Unequal', 'Real, Irrational and Unequal', 'Real and Equal', 'Imaginary (Complex Conjugates)'],
    correctAnswer: 0,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'When discriminant is positive and a perfect square, √Δ is rational, making the two roots real, rational, and unequal.'
  },
  {
    id: 'm10-2',
    classLevel: '10',
    subject: 'math',
    question: 'The sum of all three cube roots of unity (1 + ω + ω²) is always equal to:',
    options: ['1', '0', '-1', '3'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2023 / Karachi 2023',
    explanation: 'The fundamental identity of cube roots of unity is 1 + ω + ω² = 0, and their product is ω³ = 1.'
  },
  {
    id: 'm10-3',
    classLevel: '10',
    subject: 'math',
    question: 'The relationship between radius (r), arc length (s), and central angle (θ in radians) is:',
    options: ['s = r / θ', 's = r * θ', 'θ = s * r', 's = 2πr * θ'],
    correctAnswer: 1,
    boardSource: 'BISE Faisalabad 2023 / Peshawar 2022',
    explanation: 'By definition of radian angle, θ = s / r => s = r * θ.'
  },

  // Class 10 Physics
  {
    id: 'p10-1',
    classLevel: '10',
    subject: 'physics',
    question: 'If the length of a simple pendulum is quadrupled (multiplied by 4), its time period will:',
    options: ['Double', 'Become half', 'Quadruple', 'Remain unchanged'],
    correctAnswer: 0,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'T = 2π√(L/g). Since T is proportional to √L, multiplying L by 4 multiplies T by √4 = 2.'
  },
  {
    id: 'p10-2',
    classLevel: '10',
    subject: 'physics',
    question: 'Three capacitors each of 6 µF are connected in series. Their equivalent capacitance is:',
    options: ['18 µF', '6 µF', '2 µF', '12 µF'],
    correctAnswer: 2,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'In series: 1/Ceq = 1/6 + 1/6 + 1/6 = 3/6 = 1/2 => Ceq = 2 µF.'
  },
  {
    id: 'p10-3',
    classLevel: '10',
    subject: 'physics',
    question: 'Which logic gate produces an output of 0 only when both of its inputs are 1?',
    options: ['AND Gate', 'OR Gate', 'NAND Gate', 'NOR Gate'],
    correctAnswer: 2,
    boardSource: 'FBISE 2023 / Rawalpindi 2024',
    explanation: 'A NAND gate is an inverted AND gate: 1 AND 1 = 1, inverted gives 0.'
  },

  // Class 10 Chemistry
  {
    id: 'c10-1',
    classLevel: '10',
    subject: 'chemistry',
    question: 'For a reaction with Kc >> 1 (very large value), it indicates that at equilibrium:',
    options: ['Reaction mixture contains mostly reactants', 'Reaction mixture consists almost entirely of products', 'Reaction has stopped', 'Reactants and products are in equal amounts'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'A very large numerical value of Kc means the forward reaction is almost complete and products dominate.'
  },
  {
    id: 'c10-2',
    classLevel: '10',
    subject: 'chemistry',
    question: 'According to Lewis concept, a base is a substance that can:',
    options: ['Donate a proton', 'Accept a proton', 'Donate a pair of electrons', 'Accept a pair of electrons'],
    correctAnswer: 2,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'Lewis base is an electron pair donor (e.g., NH3 with a lone pair); Lewis acid is an electron pair acceptor.'
  },
  {
    id: 'c10-3',
    classLevel: '10',
    subject: 'chemistry',
    question: 'The general molecular formula for Alkynes (hydrocarbons with triple bond) is:',
    options: ['CnH2n+2', 'CnH2n', 'CnH2n-2', 'CnH2n-4'],
    correctAnswer: 2,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: 'Alkynes have general formula CnH2n-2 (e.g. Ethyne C2H2).'
  },

  // Class 10 Computer Science
  {
    id: 'cs10-1',
    classLevel: '10',
    subject: 'cs',
    question: 'Which of the following is an exit-controlled loop in C programming?',
    options: ['for loop', 'while loop', 'do-while loop', 'nested if'],
    correctAnswer: 2,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'The do-while loop tests its condition at the bottom after executing the loop body at least once.'
  },
  {
    id: 'cs10-2',
    classLevel: '10',
    subject: 'cs',
    question: 'In C, what is the format specifier used to read or print a float variable?',
    options: ['%d', '%c', '%f', '%s'],
    correctAnswer: 2,
    boardSource: 'All Boards Matric 2023',
    explanation: '%f is for standard single-precision float; %d is integer; %c is character; %lf is double.'
  },
  {
    id: 'cs10-3',
    classLevel: '10',
    subject: 'cs',
    question: 'What is the output of the C expression: 14 % 4 ?',
    options: ['3.5', '3', '2', '0'],
    correctAnswer: 2,
    boardSource: 'BISE Gujranwala 2023 / FBISE 2022',
    explanation: 'The modulo operator % returns the remainder of integer division: 14 = (4 * 3) + 2.'
  },

  // ================= CLASS 11 =================
  // Class 11 Math
  {
    id: 'm11-1',
    classLevel: '11',
    subject: 'math',
    question: 'The value of i^19 (where i is the imaginary unit) is:',
    options: ['1', '-1', 'i', '-i'],
    correctAnswer: 3,
    boardSource: 'FBISE HSSC-I 2024 / Lahore 2023',
    explanation: 'i^19 = (i^18) * i = ((i²)⁹) * i = ((-1)⁹) * i = -1 * i = -i.'
  },
  {
    id: 'm11-2',
    classLevel: '11',
    subject: 'math',
    question: 'If two vectors u and v are orthogonal (perpendicular), their scalar dot product u · v is:',
    options: ['1', '0', '|u||v|', '-1'],
    correctAnswer: 1,
    boardSource: 'All Boards 2023',
    explanation: 'u · v = |u||v| cos(90°) = 0, since cos(90°) = 0.'
  },
  {
    id: 'm11-3',
    classLevel: '11',
    subject: 'math',
    question: 'The sum of an infinite geometric progression a1 + a1*r + a1*r² + ... converges only when:',
    options: ['|r| > 1', '|r| < 1', 'r = 1', 'r = 0'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-I 2023 / Rawalpindi 2022',
    explanation: 'The sum to infinity S_inf = a1 / (1 - r) converges strictly when the common ratio satisfies |r| < 1.'
  },

  // Class 11 Physics
  {
    id: 'p11-1',
    classLevel: '11',
    subject: 'physics',
    question: 'A projectile is launched with velocity v₀ at angle θ. Its horizontal range is maximum when θ equals:',
    options: ['30°', '45°', '60°', '90°'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023 / Karachi 2023',
    explanation: 'Range R = (v₀² sin 2θ) / g. Maximum occurs when sin(2θ) = 1 => 2θ = 90° => θ = 45°.'
  },
  {
    id: 'p11-2',
    classLevel: '11',
    subject: 'physics',
    question: 'In an elastic collision between two isolated bodies, which of the following quantities are conserved?',
    options: ['Total momentum only', 'Total kinetic energy only', 'Both total momentum and total kinetic energy', 'Neither momentum nor kinetic energy'],
    correctAnswer: 2,
    boardSource: 'All Boards HSSC-I Physics',
    explanation: 'By definition, an elastic collision conserves both total linear momentum and total kinetic energy.'
  },
  {
    id: 'p11-3',
    classLevel: '11',
    subject: 'physics',
    question: 'The thermodynamic efficiency of a Carnot heat engine operating between temperatures T1 (source) and T2 (sink) is:',
    options: ['1 - T2/T1', '1 - T1/T2', 'T2/T1', '1 + T2/T1'],
    correctAnswer: 0,
    boardSource: 'BISE Multan 2023 / Peshawar 2022',
    explanation: 'Carnot efficiency η = (T1 - T2) / T1 = 1 - T2/T1, where temperatures are in Kelvin.'
  },

  // Class 11 Chemistry
  {
    id: 'c11-1',
    classLevel: '11',
    subject: 'chemistry',
    question: 'The volume occupied by 1.0 mole of any ideal gas at Standard Temperature and Pressure (STP) is:',
    options: ['24.0 dm³', '22.414 dm³', '11.2 dm³', '1.0 dm³'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-I 2024 / Lahore 2023',
    explanation: 'Standard molar volume of an ideal gas at STP (0°C, 1 atm) is 22.414 dm³ (or liters).'
  },
  {
    id: 'c11-2',
    classLevel: '11',
    subject: 'chemistry',
    question: 'According to Molecular Orbital Theory (MOT), the bond order of Oxygen (O₂) molecule is:',
    options: ['1', '2', '3', '0'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'Bond order = (Nb - Na) / 2 = (10 - 6) / 2 = 2. It has two unpaired electrons in π* orbitals.'
  },
  {
    id: 'c11-3',
    classLevel: '11',
    subject: 'chemistry',
    question: 'Hess\'s Law of Constant Heat Summation is an application of:',
    options: ['First Law of Thermodynamics', 'Second Law of Thermodynamics', 'Law of Conservation of Mass', 'Le Chatelier\'s Principle'],
    correctAnswer: 0,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: 'Hess\'s Law is a direct statement of the Law of Conservation of Energy (First Law of Thermodynamics).'
  },

  // Class 11 Computer Science
  {
    id: 'cs11-1',
    classLevel: '11',
    subject: 'cs',
    question: 'Which layer of the OSI model is responsible for end-to-end reliability and flow control?',
    options: ['Network Layer', 'Transport Layer', 'Data Link Layer', 'Session Layer'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'The Transport Layer (Layer 4, implementing TCP) handles segmenting, flow control, and end-to-end reliability.'
  },
  {
    id: 'cs11-2',
    classLevel: '11',
    subject: 'cs',
    question: 'Which CPU register holds the memory address of the next instruction to be fetched and executed?',
    options: ['Instruction Register (IR)', 'Program Counter (PC)', 'Memory Buffer Register (MBR)', 'Accumulator (AC)'],
    correctAnswer: 1,
    boardSource: 'All Boards HSSC-I CS 2023',
    explanation: 'The Program Counter (PC) stores the memory location of the next sequential machine code instruction.'
  },
  {
    id: 'cs11-3',
    classLevel: '11',
    subject: 'cs',
    question: 'A communication transmission mode where data flows in both directions simultaneously is called:',
    options: ['Simplex', 'Half Duplex', 'Full Duplex', 'Multiplex'],
    correctAnswer: 2,
    boardSource: 'BISE Multan 2023 / Rawalpindi 2022',
    explanation: 'Full duplex enables simultaneous bi-directional data flow (e.g. telephone conversation or full-duplex Ethernet).'
  },

  // ================= CLASS 12 =================
  // Class 12 Math
  {
    id: 'm12-1',
    classLevel: '12',
    subject: 'math',
    question: 'The derivative of y = ln(sec x) with respect to x is:',
    options: ['sec x', 'tan x', 'sec x tan x', '1 / sec x'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-II 2024 / Rawalpindi 2023',
    explanation: 'd/dx [ln(u)] = (1/u) * u\'. Thus, (1/sec x) * (sec x tan x) = tan x.'
  },
  {
    id: 'm12-2',
    classLevel: '12',
    subject: 'math',
    question: 'The value of the definite integral ∫ from 0 to π/2 of cos(x) dx is:',
    options: ['0', '1', '-1', 'π/2'],
    correctAnswer: 1,
    boardSource: 'Lahore Board 2023 / Multan 2022',
    explanation: '∫ cos(x) dx = sin(x). Evaluating from 0 to π/2: sin(π/2) - sin(0) = 1 - 0 = 1.'
  },
  {
    id: 'm12-3',
    classLevel: '12',
    subject: 'math',
    question: 'Two straight lines with non-zero slopes m1 and m2 are perpendicular if and only if:',
    options: ['m1 = m2', 'm1 * m2 = 1', 'm1 * m2 = -1', 'm1 + m2 = 0'],
    correctAnswer: 2,
    boardSource: 'All Boards 2024 (Analytic Geometry)',
    explanation: 'Perpendicular lines have negative reciprocal slopes: m1 * m2 = -1.'
  },
  {
    id: 'm12-4',
    classLevel: '12',
    subject: 'math',
    question: 'The eccentricity e of an ellipse is always in the range:',
    options: ['e = 0', '0 < e < 1', 'e = 1', 'e > 1'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-II 2023 / Gujranwala 2024',
    explanation: 'For an ellipse, 0 < e < 1. For a circle e = 0, parabola e = 1, and hyperbola e > 1.'
  },

  // Class 12 Physics
  {
    id: 'p12-1',
    classLevel: '12',
    subject: 'physics',
    question: 'According to Gauss\'s Law, the total electric flux through a closed surface enclosing a net charge Q is:',
    options: ['Q * ε₀', 'Q / ε₀', 'ε₀ / Q', 'Zero'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'Gauss\'s Law states that total electric flux Φ = Q_enclosed / ε₀.'
  },
  {
    id: 'p12-2',
    classLevel: '12',
    subject: 'physics',
    question: 'The closed loop gain of an inverting Operational Amplifier circuit with input resistor R1 and feedback resistor R2 is:',
    options: ['- R2 / R1', '1 + R2 / R1', '- R1 / R2', 'R2 / R1'],
    correctAnswer: 0,
    boardSource: 'All Punjab Boards HSSC-II 2023',
    explanation: 'Due to virtual ground at inverting terminal: Vout = - (R2 / R1) * Vin => Gain = - R2 / R1.'
  },
  {
    id: 'p12-3',
    classLevel: '12',
    subject: 'physics',
    question: 'In photoelectric effect, increasing the intensity of incident light above threshold frequency increases:',
    options: ['Maximum kinetic energy of emitted photoelectrons', 'Number of emitted photoelectrons per second (photocurrent)', 'Stopping potential', 'Threshold wavelength'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2023',
    explanation: 'Intensity corresponds to photon flux (number of photons per second), which proportionally increases the number of emitted photoelectrons.'
  },

  // Class 12 Chemistry
  {
    id: 'c12-1',
    classLevel: '12',
    subject: 'chemistry',
    question: 'The extra stability and resistance to addition reactions in Benzene is primarily due to:',
    options: ['High electronegativity of carbon', 'Localized double bonds', 'Delocalized π (pi) electron cloud', 'High molecular weight'],
    correctAnswer: 2,
    boardSource: 'FBISE HSSC-II 2024 / Lahore 2023',
    explanation: 'The delocalized continuous sextet of π electrons provides a resonance stabilization energy of 150.5 kJ/mol.'
  },
  {
    id: 'c12-2',
    classLevel: '12',
    subject: 'chemistry',
    question: 'Tertiary alkyl halides undergo nucleophilic substitution predominantly via which mechanism?',
    options: ['SN2 mechanism', 'SN1 mechanism', 'E2 mechanism only', 'Electrophilic addition'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'Tertiary alkyl halides form stable 3° carbocations and face steric hindrance, favouring two-step unimolecular SN1.'
  },
  {
    id: 'c12-3',
    classLevel: '12',
    subject: 'chemistry',
    question: 'Aldol condensation is given by aldehydes and ketones containing at least one:',
    options: ['α-hydrogen (alpha hydrogen)', 'β-hydrogen (beta hydrogen)', 'Halogen atom', 'Aromatic phenyl ring'],
    correctAnswer: 0,
    boardSource: 'BISE Faisalabad 2023 / Peshawar 2022',
    explanation: 'Base-catalyzed aldol condensation requires an acidic alpha-hydrogen to form the enolate nucleophile.'
  },

  // Class 12 Computer Science
  {
    id: 'cs12-1',
    classLevel: '12',
    subject: 'cs',
    question: 'In C programming, what will be the value of x after executing: int x = 7 % 4; ?',
    options: ['1.75', '1', '3', '0'],
    correctAnswer: 2,
    boardSource: 'All Boards HSSC-II Computer Science',
    explanation: 'The modulo operator % returns the integer remainder of division: 7 divided by 4 leaves remainder 3.'
  },
  {
    id: 'cs12-2',
    classLevel: '12',
    subject: 'cs',
    question: 'A relation is in Second Normal Form (2NF) if it is in 1NF and contains no:',
    options: ['Repeating groups', 'Partial functional dependencies', 'Transitive functional dependencies', 'Foreign keys'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: '2NF requires that all non-key attributes are fully functionally dependent on the entire composite primary key (no partial dependencies).'
  },
  {
    id: 'cs12-3',
    classLevel: '12',
    subject: 'cs',
    question: 'Which operator in C programming is used to get the memory address of a variable?',
    options: ['* (asterisk)', '& (ampersand)', '-> (arrow)', '% (percent)'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: '& is the address-of operator; * is the indirection/dereference operator.'
  }
];
