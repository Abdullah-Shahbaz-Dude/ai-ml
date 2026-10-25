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
  chapter: string;
  chapterNo: number;
  cognitiveLevel?: 'Knowledge' | 'Understanding' | 'Application';
  difficulty?: 'easy' | 'medium' | 'hard';
}

export const COMPREHENSIVE_MCQ_BANK: BoardMcq[] = [
  // =========================================================================
  // CLASS 9 MATHEMATICS
  // =========================================================================
  {
    id: 'm9-1',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 1: Matrices & Determinants',
    chapterNo: 1,
    cognitiveLevel: 'Understanding',
    difficulty: 'easy',
    question: 'The order of the transpose of a matrix of order 2x3 is:',
    options: ['2x3', '3x2', '2x2', '3x3'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / BISE Lahore 2023',
    explanation: 'Transposing a matrix swaps rows into columns and columns into rows. An m×n matrix becomes an n×m matrix, so a 2×3 matrix becomes 3×2.'
  },
  {
    id: 'm9-2',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 1: Matrices & Determinants',
    chapterNo: 1,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'If |A| = 0 for a square matrix A, then matrix A is called a:',
    options: ['Non-singular matrix', 'Singular matrix', 'Identity matrix', 'Scalar matrix'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Faisalabad 2022',
    explanation: 'A matrix with determinant equal to zero is singular; its multiplicative inverse does not exist.'
  },
  {
    id: 'm9-1b',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 1: Matrices & Determinants',
    chapterNo: 1,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
    question: 'If A = [[2, 1], [4, x]] is singular, the value of x is:',
    options: ['1', '2', '4', '8'],
    correctAnswer: 1,
    boardSource: 'BISE Gujranwala 2024 / FBISE 2023',
    explanation: 'For singular matrix |A| = 0 => (2)(x) - (1)(4) = 0 => 2x = 4 => x = 2.'
  },
  {
    id: 'm9-2a',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 2: Real & Complex Numbers',
    chapterNo: 2,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'The imaginary part of 2(3 - 4i) is:',
    options: ['6', '-8', '-8i', '8'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2024',
    explanation: '2(3 - 4i) = 6 - 8i. The imaginary part Im(z) is the real coefficient of i, which is -8.'
  },
  {
    id: 'm9-3',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 3: Logarithms',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The value of log_a(1) for any positive real base a ≠ 1 is:',
    options: ['0', '1', 'a', 'Undefined'],
    correctAnswer: 0,
    boardSource: 'FBISE 2023 / Gujranwala 2024',
    explanation: 'Since a^0 = 1 for any non-zero real number a, log_a(1) = 0.'
  },
  {
    id: 'm9-3b',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 3: Logarithms',
    chapterNo: 3,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
    question: 'If log_2(x) = 5, then the value of x is:',
    options: ['10', '25', '32', '64'],
    correctAnswer: 2,
    boardSource: 'BISE Multan 2023 / Lahore 2022',
    explanation: 'In exponential form, log_b(y) = c <=> b^c = y. Here 2^5 = x => x = 32.'
  },
  {
    id: 'm9-4a',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 4: Algebraic Expressions',
    chapterNo: 4,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
    question: 'The conjugate of the surd binomial 3 + √7 is:',
    options: ['3 - √7', '-3 + √7', '-3 - √7', '√7 - 3'],
    correctAnswer: 0,
    boardSource: 'FBISE 2024 / Rawalpindi 2023',
    explanation: 'The conjugate of (a + √b) is obtained by changing the sign of the radical part: 3 - √7.'
  },
  {
    id: 'm9-5a',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 5: Factorization',
    chapterNo: 5,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'The factors of x² - 7x + 12 are:',
    options: ['(x - 3)(x - 4)', '(x + 3)(x + 4)', '(x - 2)(x - 6)', '(x + 2)(x - 6)'],
    correctAnswer: 0,
    boardSource: 'All Boards Matric 2023',
    explanation: 'We need two numbers with sum -7 and product 12: (-3) + (-4) = -7, (-3)*(-4) = 12. Thus (x - 3)(x - 4).'
  },
  {
    id: 'm9-4',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 9: Coordinate Geometry',
    chapterNo: 9,
    cognitiveLevel: 'Application',
    difficulty: 'easy',
    question: 'The distance between the Cartesian points (0, 0) and (3, 4) is:',
    options: ['7 units', '5 units', '1 unit', '25 units'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2023',
    explanation: 'd = √[(3 - 0)² + (4 - 0)²] = √(9 + 16) = √25 = 5 units.'
  },

  // =========================================================================
  // CLASS 9 PHYSICS
  // =========================================================================
  {
    id: 'p9-1a',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 1: Physical Quantities & Measurement',
    chapterNo: 1,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'Which of the following is a derived physical quantity in SI units?',
    options: ['Mass', 'Length', 'Speed', 'Time'],
    correctAnswer: 2,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'Mass, length, and time are base quantities. Speed is derived: speed = distance / time (m s⁻¹).'
  },
  {
    id: 'p9-1',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 2: Kinematics',
    chapterNo: 2,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 3: Dynamics (Force & Momentum)',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The rate of change of momentum of a body is equal to:',
    options: ['Torque', 'Applied Net Force', 'Impulse', 'Acceleration'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2024 / FBISE 2022',
    explanation: 'Newton\'s Second Law in terms of momentum states that F = Δp / Δt.'
  },
  {
    id: 'p9-2b',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 4: Turning Effect of Forces',
    chapterNo: 4,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'A body is in complete mechanical equilibrium if:',
    options: ['ΣF = 0 only', 'Στ = 0 only', 'Both ΣF = 0 and Στ = 0', 'Velocity is zero'],
    correctAnswer: 2,
    boardSource: 'All Punjab Boards 2024',
    explanation: 'Complete mechanical equilibrium requires translational equilibrium (ΣF = 0) and rotational equilibrium (Στ = 0).'
  },
  {
    id: 'p9-2c',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 5: Gravitation',
    chapterNo: 5,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
    question: 'The value of gravitational acceleration g at the center of the Earth is:',
    options: ['9.8 m s⁻²', 'Infinite', '0 m s⁻²', '4.9 m s⁻²'],
    correctAnswer: 2,
    boardSource: 'FBISE 2023 / Multan 2023',
    explanation: 'At the center of the Earth, mass symmetry pulls equally in all directions, so the net gravitational field g is zero.'
  },
  {
    id: 'p9-2d',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 6: Work & Energy',
    chapterNo: 6,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
    question: 'If the speed of a moving car is doubled, its kinetic energy increases by a factor of:',
    options: ['2 times', '4 times', '8 times', 'Remains same'],
    correctAnswer: 1,
    boardSource: 'BISE Lahore 2024 / Karachi 2023',
    explanation: 'Kinetic energy KE = 1/2 m v². Since KE ∝ v², doubling velocity increases KE by 2² = 4 times.'
  },
  {
    id: 'p9-3',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 7: Properties of Matter',
    chapterNo: 7,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The SI unit of pressure is Pascal (Pa), which is equivalent to:',
    options: ['1 N m', '1 N m⁻²', '1 N m²', '1 J s⁻¹'],
    correctAnswer: 1,
    boardSource: 'BISE Multan 2023 / Karachi 2022',
    explanation: 'Pressure = Force / Area => 1 Pa = 1 Newton per square meter (N m⁻²).'
  },

  // =========================================================================
  // CLASS 9 CHEMISTRY
  // =========================================================================
  {
    id: 'c9-1',
    classLevel: '9',
    subject: 'chemistry',
    chapter: 'Unit 1: Fundamentals of Chemistry',
    chapterNo: 1,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The number of particles present in one mole of any substance is Avogadro\'s number, equal to:',
    options: ['6.022 x 10²³', '6.022 x 10⁻²³', '3.011 x 10²³', '1.66 x 10⁻²⁴'],
    correctAnswer: 0,
    boardSource: 'FBISE 2024 / BISE Lahore 2023',
    explanation: 'Avogadro\'s constant NA is precisely 6.022 × 10²³ entities per mole.'
  },
  {
    id: 'c9-1b',
    classLevel: '9',
    subject: 'chemistry',
    chapter: 'Unit 2: Structure of Atoms',
    chapterNo: 2,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The maximum capacity of an atomic d-subshell to hold electrons is:',
    options: ['2 electrons', '6 electrons', '10 electrons', '14 electrons'],
    correctAnswer: 2,
    boardSource: 'FBISE 2023 / Rawalpindi 2024',
    explanation: 'Subshells hold: s = 2, p = 6, d = 10, f = 14 electrons.'
  },
  {
    id: 'c9-2',
    classLevel: '9',
    subject: 'chemistry',
    chapter: 'Unit 3: Periodic Table & Periodicity',
    chapterNo: 3,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 5: Physical States of Matter',
    chapterNo: 5,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'Boyle\'s Law states that at constant temperature, the volume of a given mass of gas is:',
    options: ['Directly proportional to pressure', 'Inversely proportional to pressure', 'Directly proportional to Kelvin temperature', 'Independent of pressure'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: 'P ∝ 1/V at constant temperature (P1 V1 = P2 V2).'
  },

  // =========================================================================
  // CLASS 9 COMPUTER SCIENCE
  // =========================================================================
  {
    id: 'cs9-1',
    classLevel: '9',
    subject: 'cs',
    chapter: 'Unit 1: Fundamentals of Computers',
    chapterNo: 1,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 2: Fundamentals of Operating System',
    chapterNo: 2,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'Which software program directly controls hardware and acts as an intermediary between users and computer components?',
    options: ['Compiler', 'Operating System', 'Word Processor', 'Database Engine'],
    correctAnswer: 1,
    boardSource: 'BISE Multan 2024 / FBISE 2023',
    explanation: 'An Operating System (OS) manages CPU, memory, storage devices, and provides an API/interface for applications.'
  },
  {
    id: 'cs9-3a',
    classLevel: '9',
    subject: 'cs',
    chapter: 'Unit 4: Data Communication',
    chapterNo: 4,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 5: Computer Networks & Security',
    chapterNo: 5,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'How many bits are in an IPv4 address?',
    options: ['16 bits', '32 bits', '64 bits', '128 bits'],
    correctAnswer: 1,
    boardSource: 'FBISE 2023 / Rawalpindi 2024',
    explanation: 'IPv4 uses 32 bits arranged in 4 octets separated by dots (e.g. 192.168.1.1).'
  },

  // =========================================================================
  // CLASS 10 MATHEMATICS
  // =========================================================================
  {
    id: 'm10-1',
    classLevel: '10',
    subject: 'math',
    chapter: 'Unit 1: Quadratic Equations',
    chapterNo: 1,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The standard form of a quadratic equation in one variable x is:',
    options: ['ax + b = 0', 'ax² + bx + c = 0 (a ≠ 0)', 'ax³ + bx² + c = 0', 'ax² + by² = c'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2024',
    explanation: 'A quadratic equation in standard polynomial form is ax² + bx + c = 0 where a, b, c are real numbers and a ≠ 0.'
  },
  {
    id: 'm10-1b',
    classLevel: '10',
    subject: 'math',
    chapter: 'Unit 2: Theory of Quadratic Equations',
    chapterNo: 2,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 2: Theory of Quadratic Equations',
    chapterNo: 2,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 7: Introduction to Trigonometry',
    chapterNo: 7,
    cognitiveLevel: 'Understanding',
    difficulty: 'easy',
    question: 'The relationship between radius (r), arc length (s), and central angle (θ in radians) is:',
    options: ['s = r / θ', 's = r * θ', 'θ = s * r', 's = 2πr * θ'],
    correctAnswer: 1,
    boardSource: 'BISE Faisalabad 2023 / Peshawar 2022',
    explanation: 'By definition of radian angle, θ = s / r => s = r * θ.'
  },
  {
    id: 'm10-3b',
    classLevel: '10',
    subject: 'math',
    chapter: 'Unit 7: Introduction to Trigonometry',
    chapterNo: 7,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The trigonometric identity 1 + tan²(θ) is equal to:',
    options: ['sin²(θ)', 'cos²(θ)', 'sec²(θ)', 'cosec²(θ)'],
    correctAnswer: 2,
    boardSource: 'FBISE 2024 / Gujranwala 2023',
    explanation: 'From Pythagorean identity: sin²θ + cos²θ = 1. Dividing by cos²θ yields 1 + tan²θ = sec²θ.'
  },

  // =========================================================================
  // CLASS 10 PHYSICS
  // =========================================================================
  {
    id: 'p10-1',
    classLevel: '10',
    subject: 'physics',
    chapter: 'Unit 10: Simple Harmonic Motion & Waves',
    chapterNo: 10,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
    question: 'If the length of a simple pendulum is quadrupled (multiplied by 4), its time period will:',
    options: ['Double', 'Become half', 'Quadruple', 'Remain unchanged'],
    correctAnswer: 0,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'T = 2π√(L/g). Since T is proportional to √L, multiplying L by 4 multiplies T by √4 = 2.'
  },
  {
    id: 'p10-1b',
    classLevel: '10',
    subject: 'physics',
    chapter: 'Unit 11: Sound',
    chapterNo: 11,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The normal human audible frequency range for sound waves is:',
    options: ['2 Hz to 2,000 Hz', '20 Hz to 20,000 Hz', '200 Hz to 200,000 Hz', 'Below 20 Hz only'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2024',
    explanation: 'Human ears detect acoustic frequencies between 20 Hz and 20 kHz (20,000 Hz).'
  },
  {
    id: 'p10-2',
    classLevel: '10',
    subject: 'physics',
    chapter: 'Unit 13: Electrostatics',
    chapterNo: 13,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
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
    chapter: 'Unit 16: Basic Electronics',
    chapterNo: 16,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'Which logic gate produces an output of 0 only when both of its inputs are 1?',
    options: ['AND Gate', 'OR Gate', 'NAND Gate', 'NOR Gate'],
    correctAnswer: 2,
    boardSource: 'FBISE 2023 / Rawalpindi 2024',
    explanation: 'A NAND gate is an inverted AND gate: 1 AND 1 = 1, inverted gives 0.'
  },

  // =========================================================================
  // CLASS 10 CHEMISTRY
  // =========================================================================
  {
    id: 'c10-1',
    classLevel: '10',
    subject: 'chemistry',
    chapter: 'Unit 9: Chemical Equilibrium',
    chapterNo: 9,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 10: Acids, Bases and Salts',
    chapterNo: 10,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 12: Hydrocarbons',
    chapterNo: 12,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The general molecular formula for Alkynes (hydrocarbons with triple bond) is:',
    options: ['CnH2n+2', 'CnH2n', 'CnH2n-2', 'CnH2n-4'],
    correctAnswer: 2,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: 'Alkynes have general formula CnH2n-2 (e.g. Ethyne C2H2).'
  },

  // =========================================================================
  // CLASS 10 COMPUTER SCIENCE
  // =========================================================================
  {
    id: 'cs10-1',
    classLevel: '10',
    subject: 'cs',
    chapter: 'Unit 3: Control Structures in C',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 2: Data Types, Assignment & I/O',
    chapterNo: 2,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 2: Data Types, Assignment & I/O',
    chapterNo: 2,
    cognitiveLevel: 'Application',
    difficulty: 'easy',
    question: 'What is the output of the C expression: 14 % 4 ?',
    options: ['3.5', '3', '2', '0'],
    correctAnswer: 2,
    boardSource: 'BISE Gujranwala 2023 / FBISE 2022',
    explanation: 'The modulo operator % returns the remainder of integer division: 14 = (4 * 3) + 2.'
  },

  // =========================================================================
  // CLASS 11 MATHEMATICS (FSc Part-I)
  // =========================================================================
  {
    id: 'm11-1',
    classLevel: '11',
    subject: 'math',
    chapter: 'Unit 1: Number Systems',
    chapterNo: 1,
    cognitiveLevel: 'Application',
    difficulty: 'easy',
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
    chapter: 'Unit 3: Matrices & Determinants',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 6: Sequences & Series',
    chapterNo: 6,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'The sum of an infinite geometric progression a1 + a1*r + a1*r² + ... converges only when:',
    options: ['|r| > 1', '|r| < 1', 'r = 1', 'r = 0'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-I 2023 / Rawalpindi 2022',
    explanation: 'The sum to infinity S_inf = a1 / (1 - r) converges strictly when the common ratio satisfies |r| < 1.'
  },
  {
    id: 'm11-4',
    classLevel: '11',
    subject: 'math',
    chapter: 'Unit 9: Fundamentals of Trigonometry',
    chapterNo: 9,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'One radian is approximately equal to how many degrees?',
    options: ['45°', '57.3°', '60°', '90°'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-I 2024 / Multan 2023',
    explanation: '1 rad = 180° / π ≈ 180 / 3.14159 ≈ 57.296° ≈ 57.3°.'
  },

  // =========================================================================
  // CLASS 11 PHYSICS (FSc Part-I)
  // =========================================================================
  {
    id: 'p11-1a',
    classLevel: '11',
    subject: 'physics',
    chapter: 'Unit 2: Vectors & Equilibrium',
    chapterNo: 2,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'The magnitude of cross product of two parallel vectors A and B is:',
    options: ['AB', 'Zero', 'AB cos θ', '1'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2024 / Lahore 2023',
    explanation: '|A × B| = AB sin(0°) = 0, because the angle between parallel vectors is 0°.'
  },
  {
    id: 'p11-1',
    classLevel: '11',
    subject: 'physics',
    chapter: 'Unit 3: Motion & Force',
    chapterNo: 3,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 3: Motion & Force',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 11: Heat & Thermodynamics',
    chapterNo: 11,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'The thermodynamic efficiency of a Carnot heat engine operating between temperatures T1 (source) and T2 (sink) is:',
    options: ['1 - T2/T1', '1 - T1/T2', 'T2/T1', '1 + T2/T1'],
    correctAnswer: 0,
    boardSource: 'BISE Multan 2023 / Peshawar 2022',
    explanation: 'Carnot efficiency η = (T1 - T2) / T1 = 1 - T2/T1, where temperatures are in Kelvin.'
  },

  // =========================================================================
  // CLASS 11 CHEMISTRY (FSc Part-I)
  // =========================================================================
  {
    id: 'c11-1',
    classLevel: '11',
    subject: 'chemistry',
    chapter: 'Unit 1: Basic Concepts & Stoichiometry',
    chapterNo: 1,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 6: Chemical Bonding',
    chapterNo: 6,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 7: Thermochemistry',
    chapterNo: 7,
    cognitiveLevel: 'Understanding',
    difficulty: 'easy',
    question: 'Hess\'s Law of Constant Heat Summation is an application of:',
    options: ['First Law of Thermodynamics', 'Second Law of Thermodynamics', 'Law of Conservation of Mass', 'Le Chatelier\'s Principle'],
    correctAnswer: 0,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: 'Hess\'s Law is a direct statement of the Law of Conservation of Energy (First Law of Thermodynamics).'
  },

  // =========================================================================
  // CLASS 11 COMPUTER SCIENCE (ICS Part-I)
  // =========================================================================
  {
    id: 'cs11-1',
    classLevel: '11',
    subject: 'cs',
    chapter: 'Unit 2: Information Networks & OSI Model',
    chapterNo: 2,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 5: Computer Architecture & CPU Registers',
    chapterNo: 5,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 3: Data Communications',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'A communication transmission mode where data flows in both directions simultaneously is called:',
    options: ['Simplex', 'Half Duplex', 'Full Duplex', 'Multiplex'],
    correctAnswer: 2,
    boardSource: 'BISE Multan 2023 / Rawalpindi 2022',
    explanation: 'Full duplex enables simultaneous bi-directional data flow (e.g. telephone conversation or full-duplex Ethernet).'
  },

  // =========================================================================
  // CLASS 12 MATHEMATICS (FSc Part-II)
  // =========================================================================
  {
    id: 'm12-1a',
    classLevel: '12',
    subject: 'math',
    chapter: 'Unit 1: Functions and Limits',
    chapterNo: 1,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'The limit as x approaches 0 of sin(x)/x (where x is in radians) is:',
    options: ['0', '1', 'Undefined', 'Infinity'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-II 2024 / Lahore 2023',
    explanation: 'Fundamental trigonometric limit: lim_{x -> 0} [sin(x)/x] = 1.'
  },
  {
    id: 'm12-1',
    classLevel: '12',
    subject: 'math',
    chapter: 'Unit 2: Differentiation',
    chapterNo: 2,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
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
    chapter: 'Unit 3: Integration',
    chapterNo: 3,
    cognitiveLevel: 'Application',
    difficulty: 'medium',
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
    chapter: 'Unit 4: Introduction to Analytical Geometry',
    chapterNo: 4,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 6: Conic Sections',
    chapterNo: 6,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'The eccentricity e of an ellipse is always in the range:',
    options: ['e = 0', '0 < e < 1', 'e = 1', 'e > 1'],
    correctAnswer: 1,
    boardSource: 'FBISE HSSC-II 2023 / Gujranwala 2024',
    explanation: 'For an ellipse, 0 < e < 1. For a circle e = 0, parabola e = 1, and hyperbola e > 1.'
  },

  // =========================================================================
  // CLASS 12 PHYSICS (FSc Part-II)
  // =========================================================================
  {
    id: 'p12-1',
    classLevel: '12',
    subject: 'physics',
    chapter: 'Unit 12: Electrostatics',
    chapterNo: 12,
    cognitiveLevel: 'Understanding',
    difficulty: 'easy',
    question: 'According to Gauss\'s Law, the total electric flux through a closed surface enclosing a net charge Q is:',
    options: ['Q * ε₀', 'Q / ε₀', 'ε₀ / Q', 'Zero'],
    correctAnswer: 1,
    boardSource: 'FBISE 2024 / Lahore 2023',
    explanation: 'Gauss\'s Law states that total electric flux Φ = Q_enclosed / ε₀.'
  },
  {
    id: 'p12-1b',
    classLevel: '12',
    subject: 'physics',
    chapter: 'Unit 13: Current Electricity',
    chapterNo: 13,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'Kirchhoff\'s First Rule (Current Rule, ΣI = 0) is a consequence of the law of conservation of:',
    options: ['Energy', 'Charge', 'Momentum', 'Mass'],
    correctAnswer: 1,
    boardSource: 'All Punjab Boards 2024',
    explanation: 'Kirchhoff\'s current rule represents conservation of electric charge: charge cannot accumulate at an ideal junction node.'
  },
  {
    id: 'p12-2',
    classLevel: '12',
    subject: 'physics',
    chapter: 'Unit 18: Electronics & Operational Amplifiers',
    chapterNo: 18,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 19: Dawn of Modern Physics & Photoelectric Effect',
    chapterNo: 19,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
    question: 'In photoelectric effect, increasing the intensity of incident light above threshold frequency increases:',
    options: ['Maximum kinetic energy of emitted photoelectrons', 'Number of emitted photoelectrons per second (photocurrent)', 'Stopping potential', 'Threshold wavelength'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2023',
    explanation: 'Intensity corresponds to photon flux (number of photons per second), which proportionally increases the number of emitted photoelectrons.'
  },

  // =========================================================================
  // CLASS 12 CHEMISTRY (FSc Part-II)
  // =========================================================================
  {
    id: 'c12-1',
    classLevel: '12',
    subject: 'chemistry',
    chapter: 'Unit 9: Aromatic Hydrocarbons (Benzene)',
    chapterNo: 9,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 10: Alkyl Halides',
    chapterNo: 10,
    cognitiveLevel: 'Understanding',
    difficulty: 'medium',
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
    chapter: 'Unit 12: Aldehydes and Ketones',
    chapterNo: 12,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'Aldol condensation is given by aldehydes and ketones containing at least one:',
    options: ['α-hydrogen (alpha hydrogen)', 'β-hydrogen (beta hydrogen)', 'Halogen atom', 'Aromatic phenyl ring'],
    correctAnswer: 0,
    boardSource: 'BISE Faisalabad 2023 / Peshawar 2022',
    explanation: 'Base-catalyzed aldol condensation requires an acidic alpha-hydrogen to form the enolate nucleophile.'
  },

  // =========================================================================
  // CLASS 12 COMPUTER SCIENCE (ICS Part-II)
  // =========================================================================
  {
    id: 'cs12-1',
    classLevel: '12',
    subject: 'cs',
    chapter: 'Unit 9: Elements of C & Data Types',
    chapterNo: 9,
    cognitiveLevel: 'Application',
    difficulty: 'easy',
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
    chapter: 'Unit 3: Database Normalization',
    chapterNo: 3,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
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
    chapter: 'Unit 14: Pointers and File Handling',
    chapterNo: 14,
    cognitiveLevel: 'Knowledge',
    difficulty: 'easy',
    question: 'Which operator in C programming is used to get the memory address of a variable?',
    options: ['* (asterisk)', '& (ampersand)', '-> (arrow)', '% (percent)'],
    correctAnswer: 1,
    boardSource: 'BISE Rawalpindi 2023 / Karachi 2022',
    explanation: '& is the address-of operator; * is the indirection/dereference operator.'
  }
];
