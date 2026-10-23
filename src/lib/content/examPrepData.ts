export type BoardRegion = 'fbise' | 'punjab' | 'sindh' | 'kpk';
export type ClassLevel = '9' | '10' | '11' | '12';
export type SubjectId = 'math' | 'physics' | 'chemistry' | 'cs';

export interface BoardProfile {
  id: BoardRegion;
  name: string;
  shortName: string;
  description: string;
  paperPattern: {
    mcqPercent: number;
    shortPercent: number;
    longPercent: number;
    specialRules: string[];
  };
}

export const BOARD_PROFILES: Record<BoardRegion, BoardProfile> = {
  fbise: {
    id: 'fbise',
    name: 'Federal Board of Intermediate & Secondary Education (FBISE Islamabad)',
    shortName: 'Federal Board (FBISE)',
    description: 'Strict SLO (Student Learning Outcomes) based assessment focusing on conceptual understanding, analytical application, and unseen problem-solving rather than rote memorization.',
    paperPattern: {
      mcqPercent: 20,
      shortPercent: 50,
      longPercent: 30,
      specialRules: [
        'SLO Conceptual Questions: 50% Knowledge, 30% Understanding, 20% Application.',
        'Section A (MCQs) filled on computerized OMR Bubble Sheets with strict 20-minute cutoff.',
        'E-Marking System: Step marks are awarded strictly per official rubrics.'
      ]
    }
  },
  punjab: {
    id: 'punjab',
    name: 'Punjab Boards (BISE Lahore, Rawalpindi, Faisalabad, Multan, Gujranwala, Sargodha, Sahiwal, Bahawalpur, DG Khan)',
    shortName: 'Punjab Boards (BISE)',
    description: 'Follows the official Punjab Curriculum and Textbook Board (PCTB) pairing scheme. High emphasis on textbook exercise questions, standard proofs, and numerical examples.',
    paperPattern: {
      mcqPercent: 20,
      shortPercent: 50,
      longPercent: 30,
      specialRules: [
        'Strict Question-Pairing Scheme: Theory (part a) and Numerical (part b) come from designated paired chapters.',
        'Choice: Section B (attempt 8/12 or 6/9 short questions), Section C (attempt 3 out of 5 long questions).',
        'Textbook exercise review questions carry over 70% weightage.'
      ]
    }
  },
  sindh: {
    id: 'sindh',
    name: 'Sindh Boards (BSEK / BIEK Karachi, Hyderabad, Sukkur, Larkana, Mirpurkhas)',
    shortName: 'Sindh Boards (BSEK/BIEK)',
    description: 'Sindh Textbook Board (STBB) curriculum. Emphasizes extensive derivations, descriptive reasoning, and comprehensive numerical exercises.',
    paperPattern: {
      mcqPercent: 20,
      shortPercent: 40,
      longPercent: 40,
      specialRules: [
        'Long Questions carry high mark weightage (typically 8 to 10 marks per question).',
        'Definitions and differences carry high frequency in Section B (Reasoning & Differences).',
        'Scientific diagrams in Physics and Chemistry must be labeled with pencils.'
      ]
    }
  },
  kpk: {
    id: 'kpk',
    name: 'KPK Boards (BISE Peshawar, Abbottabad, Mardan, Swat, Malakand, Kohat, Bannu, DI Khan)',
    shortName: 'KPK Boards (BISE)',
    description: 'KPK Textbook Board curriculum transitioning towards SLO conceptual frameworks with high focus on fundamental physics and calculus definitions.',
    paperPattern: {
      mcqPercent: 20,
      shortPercent: 50,
      longPercent: 30,
      specialRules: [
        'SLO alignment with 30% conceptual application questions.',
        'Rigid step marks on mathematical proofs and derivation statements.'
      ]
    }
  }
};

export interface PairingScheme {
  classLevel: ClassLevel;
  subject: SubjectId;
  title: string;
  totalMarks: number;
  timeAllowed: string;
  mcqDistribution: { chapter: string; mcqs: number }[];
  shortQuestionsGroups: {
    groupNumber: number;
    rule: string;
    chapters: { ch: string; count: number }[];
  }[];
  longQuestionsPairing: {
    questionNo: number;
    partA: string;
    partB: string;
    marks: string;
  }[];
}

export interface GuessPaperItem {
  id: string;
  classLevel: ClassLevel;
  subject: SubjectId;
  chapter: string;
  priority: 'High (Must Prepare)' | 'Very High (100% Probability)' | 'Critical SLO';
  question: string;
  type: 'Long Derivation' | 'Numerical' | 'Conceptual Short' | 'Theorem / Proof';
  expectedMarks: string;
  frequentBoards: string;
  targetBoards: BoardRegion[];
  stepTips: string[];
}

export interface ExamFormulaCard {
  subject: SubjectId;
  classLevel: ClassLevel;
  title: string;
  formulas: { name: string; expr: string; notes: string }[];
}

export const PAIRING_SCHEMES: PairingScheme[] = [
  // ================= CLASS 9 =================
  // Class 9 Math
  {
    classLevel: '9',
    subject: 'math',
    title: 'Class 9 Mathematics Official Board Pairing Scheme',
    totalMarks: 75,
    timeAllowed: '2 Hours 30 Minutes',
    mcqDistribution: [
      { chapter: 'Unit 1: Matrices & Determinants', mcqs: 2 },
      { chapter: 'Unit 2: Real & Complex Numbers', mcqs: 2 },
      { chapter: 'Unit 3: Logarithms', mcqs: 2 },
      { chapter: 'Unit 4: Algebraic Expressions', mcqs: 2 },
      { chapter: 'Unit 5: Factorization', mcqs: 1 },
      { chapter: 'Unit 6: Algebraic Manipulation', mcqs: 1 },
      { chapter: 'Unit 7: Linear Equations & Inequalities', mcqs: 1 },
      { chapter: 'Unit 9: Coordinate Geometry', mcqs: 1 },
      { chapter: 'Unit 12: Line Bisectors & Angle Bisectors', mcqs: 1 },
      { chapter: 'Unit 17: Practical Geometry', mcqs: 2 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 1 (Matrices)', count: 2 },
          { ch: 'Unit 2 (Real Numbers)', count: 2 },
          { ch: 'Unit 3 (Logarithms)', count: 2 },
          { ch: 'Unit 4 (Algebraic Formulas)', count: 2 },
          { ch: 'Unit 5 (Factorization)', count: 1 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 6 (HCF & LCM)', count: 2 },
          { ch: 'Unit 7 (Linear Equations)', count: 2 },
          { ch: 'Unit 8 (Linear Graphs)', count: 2 },
          { ch: 'Unit 9 (Coordinate Geometry & Distance)', count: 2 },
          { ch: 'Unit 10/11 (Congruent Triangles)', count: 1 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 12 (Line Bisectors)', count: 1 },
          { ch: 'Unit 13/14 (Sides & Angles of Triangles)', count: 2 },
          { ch: 'Unit 15 (Pythagoras Theorem)', count: 2 },
          { ch: 'Unit 16 (Theorems on Area)', count: 1 },
          { ch: 'Unit 17 (Practical Geometry Circles & Triangles)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 1 (Matrices: Cramer\'s Rule or Matrix Inversion Method)', partB: 'Unit 2 (Complex Numbers & Radical Equations)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Unit 3 (Logarithms: Laws of Logarithms numerical)', partB: 'Unit 4 (Algebraic Expressions: Surds & Conjugates)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Unit 5 (Factor Theorem & Polynomial Factorization)', partB: 'Unit 6 (Square Root by Division Method or HCF)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 8, partA: 'Unit 7 (Absolute Value Equations)', partB: 'Unit 17 (Practical Geometry: Circumcircle / Incircle construction)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 9, partA: 'Unit 12 Theorem (Right Bisector of a line segment) [COMPULSORY QUESTION]', partB: 'Unit 16 Theorem (Parallelograms on same base) [OR Choice]', marks: '8 Marks (Compulsory Theorem)' }
    ]
  },

  // Class 9 Physics
  {
    classLevel: '9',
    subject: 'physics',
    title: 'Class 9 Physics Official Board Pairing Scheme',
    totalMarks: 60,
    timeAllowed: '2 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Physical Quantities & Measurement', mcqs: 1 },
      { chapter: 'Unit 2: Kinematics', mcqs: 2 },
      { chapter: 'Unit 3: Dynamics (Force & Momentum)', mcqs: 2 },
      { chapter: 'Unit 4: Turning Effect of Forces', mcqs: 1 },
      { chapter: 'Unit 5: Gravitation', mcqs: 1 },
      { chapter: 'Unit 6: Work & Energy', mcqs: 1 },
      { chapter: 'Unit 7: Properties of Matter', mcqs: 2 },
      { chapter: 'Unit 8: Thermal Properties of Matter', mcqs: 1 },
      { chapter: 'Unit 9: Transfer of Heat', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 1 (Measurements)', count: 3 },
          { ch: 'Unit 2 (Kinematics)', count: 3 },
          { ch: 'Unit 3 (Dynamics)', count: 2 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 4 (Torque & Equilibrium)', count: 3 },
          { ch: 'Unit 5 (Gravitation)', count: 2 },
          { ch: 'Unit 6 (Work, Power & Energy)', count: 3 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 7 (Density, Pascal & Archimedes)', count: 3 },
          { ch: 'Unit 8 (Specific Heat & Latent Heat)', count: 3 },
          { ch: 'Unit 9 (Conduction, Convection & Radiation)', count: 2 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory: Unit 2 (Equations of Motion) or Unit 3 (Conservation of Momentum)', partB: 'Numerical: Unit 2 or Unit 3 (F = ma, Momentum, or Uniform Acceleration)', marks: '4 (Theory) + 5 (Numerical) = 9 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 4 (Resolution of Vectors / Equilibrium) or Unit 6 (Kinetic & Potential Energy)', partB: 'Numerical: Unit 4 (Torque) or Unit 6 (Work & Power)', marks: '4 (Theory) + 5 (Numerical) = 9 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 7 (Archimedes Principle / Pascal\'s Law) or Unit 8 (Latent Heat)', partB: 'Numerical: Unit 7 (Liquid Pressure P = ρgh) or Unit 8 (Heat Q = mcΔT)', marks: '4 (Theory) + 5 (Numerical) = 9 Marks' }
    ]
  },

  // Class 9 Chemistry
  {
    classLevel: '9',
    subject: 'chemistry',
    title: 'Class 9 Chemistry Official Board Pairing Scheme',
    totalMarks: 60,
    timeAllowed: '2 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Fundamentals of Chemistry', mcqs: 2 },
      { chapter: 'Unit 2: Structure of Atoms', mcqs: 1 },
      { chapter: 'Unit 3: Periodic Table & Periodicity', mcqs: 2 },
      { chapter: 'Unit 4: Structure of Molecules', mcqs: 2 },
      { chapter: 'Unit 5: Physical States of Matter', mcqs: 1 },
      { chapter: 'Unit 6: Solutions', mcqs: 2 },
      { chapter: 'Unit 7: Electrochemistry', mcqs: 1 },
      { chapter: 'Unit 8: Chemical Reactivity', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 1 (Empirical Formula, Mole)', count: 3 },
          { ch: 'Unit 2 (Bohr/Rutherford Models)', count: 2 },
          { ch: 'Unit 3 (Ionization Energy, Electronegativity)', count: 3 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 4 (Ionic, Covalent & Coordinate Bonds)', count: 3 },
          { ch: 'Unit 5 (Boyle\'s & Charles\'s Law)', count: 3 },
          { ch: 'Unit 6 (Molarity & Solubility)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 7 (Oxidation/Reduction & Galvanic Cell)', count: 4 },
          { ch: 'Unit 8 (Reactivity of Metals & Non-metals)', count: 4 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory: Unit 1 (Mole Concept & Avogadro\'s Number) or Unit 2 (Bohr\'s Atomic Model)', partB: 'Theory / Numerical: Unit 1 (Calculation of Molar Mass / Empirical Formula)', marks: '5 + 4 = 9 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 4 (Types of Chemical Bonds: Ionic vs Covalent) or Unit 5 (Boyle\'s Law Experimental Verification)', partB: 'Theory / Numerical: Unit 6 (Molarity calculation & percentage solutions)', marks: '5 + 4 = 9 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 7 (Manufacture of Sodium from Down\'s Cell or Nelson\'s Cell)', partB: 'Theory: Unit 8 (Comparison of Alkali and Alkaline Earth Metals)', marks: '5 + 4 = 9 Marks' }
    ]
  },

  // Class 9 Computer Science
  {
    classLevel: '9',
    subject: 'cs',
    title: 'Class 9 Computer Science Official Board Pairing Scheme',
    totalMarks: 50,
    timeAllowed: '2 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Fundamentals of Computer', mcqs: 3 },
      { chapter: 'Unit 2: Fundamentals of Operating System', mcqs: 2 },
      { chapter: 'Unit 3: Office Automation', mcqs: 1 },
      { chapter: 'Unit 4: Data Communication & Computer Networks', mcqs: 3 },
      { chapter: 'Unit 5: Computer Security & Ethics', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 4 questions out of 6 (8 Marks)',
        chapters: [
          { ch: 'Unit 1 (Generations of Computer, Hardware Components)', count: 3 },
          { ch: 'Unit 2 (Functions of OS, Interface Types GUI vs CLI)', count: 3 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 4 questions out of 6 (8 Marks)',
        chapters: [
          { ch: 'Unit 3 (Word Processing & Spreadsheets)', count: 2 },
          { ch: 'Unit 4 (Network Topologies & Transmission Media)', count: 4 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 4 questions out of 6 (8 Marks)',
        chapters: [
          { ch: 'Unit 4 (IP Addressing, LAN vs WAN)', count: 3 },
          { ch: 'Unit 5 (Malware, Antivirus, Cyber Ethics & Copyright)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 1: Von Neumann Architecture & System Buses (Data, Address, Control)', partB: 'Classification of Computers by Size and Capacity (Micro, Mini, Mainframe, Super)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Unit 4: Network Topologies (Star, Bus, Ring, Mesh with Diagrams)', partB: 'Guided vs Unguided Transmission Media (Twisted Pair, Coaxial, Fiber Optics)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Unit 5: Types of Cyber Threats (Viruses, Worms, Trojan Horses, Spyware)', partB: 'Methods of Safeguarding Data (Authentication, Encryption, Firewalls)', marks: '4 + 4 = 8 Marks' }
    ]
  },

  // ================= CLASS 10 =================
  // Class 10 Math
  {
    classLevel: '10',
    subject: 'math',
    title: 'Class 10 Mathematics Official Board Pairing Scheme',
    totalMarks: 75,
    timeAllowed: '2 Hours 30 Minutes',
    mcqDistribution: [
      { chapter: 'Unit 1: Quadratic Equations', mcqs: 2 },
      { chapter: 'Unit 2: Theory of Quadratic Equations', mcqs: 2 },
      { chapter: 'Unit 3: Variations', mcqs: 2 },
      { chapter: 'Unit 4: Partial Fractions', mcqs: 1 },
      { chapter: 'Unit 5: Sets and Functions', mcqs: 2 },
      { chapter: 'Unit 6: Basic Statistics', mcqs: 1 },
      { chapter: 'Unit 7: Introduction to Trigonometry', mcqs: 2 },
      { chapter: 'Unit 9: Chords of a Circle', mcqs: 1 },
      { chapter: 'Unit 13: Practical Geometry Circles', mcqs: 2 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 1 (Quadratic Formula & Factorization)', count: 3 },
          { ch: 'Unit 2 (Cube Roots of Unity, Discriminant)', count: 4 },
          { ch: 'Unit 3 (Direct & Inverse Variation)', count: 2 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 4 (Partial Fractions)', count: 2 },
          { ch: 'Unit 5 (De Morgan\'s Laws, Binary Relations)', count: 4 },
          { ch: 'Unit 6 (Mean, Median, Standard Deviation)', count: 3 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 7 (Trigonometric Identities & Heights)', count: 4 },
          { ch: 'Unit 8/9 (Circle Geometry Definitions)', count: 2 },
          { ch: 'Unit 13 (Tangents to a Circle)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 1 (Quadratic Equations: Ex 1.1 / 1.2 / 1.3)', partB: 'Unit 2 (Cube Roots of Unity or Symmetric Functions Ex 2.2 / 2.5)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Unit 3 (Theorem on Proportions & k-Method Ex 3.6)', partB: 'Unit 4 (Partial Fractions Ex 4.1 / 4.2)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Unit 5 (De Morgan\'s Laws or Functions Ex 5.2 / 5.5)', partB: 'Unit 6 (Standard Deviation or Variance Calculation Ex 6.3)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 8, partA: 'Unit 7 (Trigonometric Identities Ex 7.4)', partB: 'Unit 13 (Draw Tangents to Circle from External Point Ex 13.3)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 9, partA: 'Unit 9 Theorem: A straight line drawn from center of circle to bisect a chord is perpendicular [COMPULSORY]', partB: 'Unit 12 Theorem: Tangent to a circle and the radial segment [OR Choice]', marks: '8 Marks (Compulsory Theorem)' }
    ]
  },

  // Class 10 Physics
  {
    classLevel: '10',
    subject: 'physics',
    title: 'Class 10 Physics Official Board Pairing Scheme',
    totalMarks: 60,
    timeAllowed: '2 Hours',
    mcqDistribution: [
      { chapter: 'Unit 10: Simple Harmonic Motion & Waves', mcqs: 1 },
      { chapter: 'Unit 11: Sound', mcqs: 1 },
      { chapter: 'Unit 12: Geometrical Optics', mcqs: 2 },
      { chapter: 'Unit 13: Electrostatics', mcqs: 2 },
      { chapter: 'Unit 14: Current Electricity', mcqs: 2 },
      { chapter: 'Unit 15: Electromagnetism', mcqs: 1 },
      { chapter: 'Unit 16: Basic Electronics', mcqs: 1 },
      { chapter: 'Unit 17: Information & Communication Tech', mcqs: 1 },
      { chapter: 'Unit 18: Atomic & Nuclear Physics', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 10 (SHM & Pendulum)', count: 3 },
          { ch: 'Unit 11 (Sound Waves & Echo)', count: 2 },
          { ch: 'Unit 12 (Optics & Snell\'s Law)', count: 3 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 13 (Coulomb\'s Law & Capacitors)', count: 3 },
          { ch: 'Unit 14 (Ohm\'s Law & Resistors)', count: 3 },
          { ch: 'Unit 15 (Electromagnetism & Faraday)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 16 (Logic Gates & Cathode Ray)', count: 3 },
          { ch: 'Unit 17 (Information Tech & Fibre Optics)', count: 2 },
          { ch: 'Unit 18 (Radioactivity & Half Life)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory: Unit 10 (Motion of Simple Pendulum as SHM) or Unit 11 (Characteristics of Sound)', partB: 'Numerical: Unit 10 (Time period T = 2π√(L/g)) or Unit 12 (Mirror Formula 1/f = 1/p + 1/q)', marks: '4 + 5 = 9 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 13 (Series/Parallel Combination of Capacitors) or Unit 14 (Ohm\'s Law & Factors of Resistance)', partB: 'Numerical: Unit 13 (Equivalent Capacitance C = Q/V) or Unit 14 (Joule\'s Law & Electric Power)', marks: '4 + 5 = 9 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 15 (Mutual Induction / Transformer working) or Unit 16 (Logic Gates AND/OR/NAND)', partB: 'Numerical: Unit 15 (Transformer Equation Ns/Np = Vs/Vp) or Unit 18 (Radioactive Half-Life)', marks: '4 + 5 = 9 Marks' }
    ]
  },

  // Class 10 Chemistry
  {
    classLevel: '10',
    subject: 'chemistry',
    title: 'Class 10 Chemistry Official Board Pairing Scheme',
    totalMarks: 60,
    timeAllowed: '2 Hours',
    mcqDistribution: [
      { chapter: 'Unit 9: Chemical Equilibrium', mcqs: 2 },
      { chapter: 'Unit 10: Acids, Bases and Salts', mcqs: 2 },
      { chapter: 'Unit 11: Organic Chemistry', mcqs: 2 },
      { chapter: 'Unit 12: Hydrocarbons', mcqs: 1 },
      { chapter: 'Unit 13: Biochemistry', mcqs: 1 },
      { chapter: 'Unit 14: Environmental Chemistry I (Atmosphere)', mcqs: 2 },
      { chapter: 'Unit 15: Environmental Chemistry II (Water)', mcqs: 1 },
      { chapter: 'Unit 16: Chemical Industries', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 9 (Law of Mass Action, Kc)', count: 4 },
          { ch: 'Unit 10 (Arrhenius, Bronsted-Lowry, Lewis Concepts)', count: 4 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 11 (Homologous Series, Functional Groups)', count: 3 },
          { ch: 'Unit 12 (Alkanes, Alkenes, Alkynes Reactions)', count: 3 },
          { ch: 'Unit 13 (Carbohydrates, Proteins, Lipids)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 5 questions out of 8 (10 Marks)',
        chapters: [
          { ch: 'Unit 14 (Greenhouse Effect, Acid Rain)', count: 3 },
          { ch: 'Unit 15 (Water Hardness, Waterborne Diseases)', count: 3 },
          { ch: 'Unit 16 (Solvay\'s Process, Urea Manufacture)', count: 2 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory: Unit 9 (Law of Mass Action and Derivation of Equilibrium Constant Kc)', partB: 'Theory / Numerical: Unit 10 (Arrhenius & Bronsted-Lowry Theory or pH/pOH calculation)', marks: '5 + 4 = 9 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 11 (Classification of Organic Compounds & Functional Groups)', partB: 'Theory: Unit 12 (Chemical Reactions of Alkanes & Combustion of Ethyne)', marks: '5 + 4 = 9 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 15 (Methods of Removing Permanent and Temporary Hardness of Water)', partB: 'Theory: Unit 16 (Manufacture of Urea with Flowsheet Diagram or Solvay\'s Process)', marks: '5 + 4 = 9 Marks' }
    ]
  },

  // Class 10 Computer Science
  {
    classLevel: '10',
    subject: 'cs',
    title: 'Class 10 Computer Science Official Board Pairing Scheme',
    totalMarks: 50,
    timeAllowed: '2 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Programming Techniques (Problem Solving)', mcqs: 2 },
      { chapter: 'Unit 2: Programming in C (Basics & Data Types)', mcqs: 3 },
      { chapter: 'Unit 3: Input / Output Handling in C', mcqs: 2 },
      { chapter: 'Unit 4: Control Structures (if-else, switch, loops)', mcqs: 3 },
      { chapter: 'Unit 5: Functions in C', mcqs: 2 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 4 questions out of 6 (8 Marks)',
        chapters: [
          { ch: 'Unit 1 (Algorithm, Flowchart Symbols)', count: 3 },
          { ch: 'Unit 2 (Variables, Constants, Reserved Words)', count: 3 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 4 questions out of 6 (8 Marks)',
        chapters: [
          { ch: 'Unit 3 (printf, scanf, Format Specifiers)', count: 3 },
          { ch: 'Unit 4 (if-else statements, relational operators)', count: 3 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 4 questions out of 6 (8 Marks)',
        chapters: [
          { ch: 'Unit 4 (for loop, while loop, do-while loop)', count: 3 },
          { ch: 'Unit 5 (Built-in vs User-Defined Functions, Return types)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 1: Draw a flowchart and write algorithm to find largest among three numbers', partB: 'Unit 2: Basic structure of a C Program with preprocessor directives and main()', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Unit 4: Compare switch statement with if-else-if ladder with example code', partB: 'Unit 4: Write a C program to print multiplication table or Fibonacci series using for-loop', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Unit 5: User-defined functions: Function declaration, definition, and calling with arguments', partB: 'Scope of variables: Local variables vs Global variables with code example', marks: '4 + 4 = 8 Marks' }
    ]
  },

  // ================= CLASS 11 =================
  // Class 11 Math
  {
    classLevel: '11',
    subject: 'math',
    title: 'Class 11 Mathematics (FSc Part-I) Official Board Pairing Scheme',
    totalMarks: 100,
    timeAllowed: '3 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Number Systems', mcqs: 1 },
      { chapter: 'Unit 2: Sets, Functions and Groups', mcqs: 2 },
      { chapter: 'Unit 3: Matrices and Determinants', mcqs: 2 },
      { chapter: 'Unit 4: Quadratic Equations', mcqs: 2 },
      { chapter: 'Unit 6: Sequences and Series', mcqs: 2 },
      { chapter: 'Unit 7: Permutation, Combination and Probability', mcqs: 2 },
      { chapter: 'Unit 8: Mathematical Induction & Binomial Theorem', mcqs: 2 },
      { chapter: 'Unit 9: Fundamentals of Trigonometry', mcqs: 2 },
      { chapter: 'Unit 10: Trigonometric Identities', mcqs: 2 },
      { chapter: 'Unit 12: Application of Trigonometry', mcqs: 2 },
      { chapter: 'Unit 13/14: Inverse Trig Functions & Solutions', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 1 (Complex Numbers)', count: 2 },
          { ch: 'Unit 2 (Groups & Functions)', count: 4 },
          { ch: 'Unit 3 (Rank & Inverse of Matrix)', count: 3 },
          { ch: 'Unit 4 (Roots of Quadratic Equations)', count: 3 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 5 (Partial Fractions)', count: 2 },
          { ch: 'Unit 6 (Arithmetic & Geometric Progressions)', count: 4 },
          { ch: 'Unit 7 (Permutations & Factorial)', count: 4 },
          { ch: 'Unit 8 (Binomial Expansion)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 9 questions out of 13 (18 Marks)',
        chapters: [
          { ch: 'Unit 9 (Radian Measure & Arc Length)', count: 3 },
          { ch: 'Unit 10 (Deductions from Fundamental Law)', count: 3 },
          { ch: 'Unit 11 (Period of Trigonometric Functions)', count: 1 },
          { ch: 'Unit 12 (Law of Sines, Cosines, Tangents)', count: 3 },
          { ch: 'Unit 13/14 (Principal Values & Trig Equations)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 2 (Binary Operations and Group Verification Ex 2.8)', partB: 'Unit 3 (Properties of Determinants without expansion Ex 3.3)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 6, partA: 'Unit 4 (Reducible Quadratic Equations Ex 4.2 / 4.6)', partB: 'Unit 6 (Sum of n terms of AP/GP Ex 6.4 / 6.8)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 7, partA: 'Unit 7 (Probability of Events Ex 7.8)', partB: 'Unit 8 (Principle of Mathematical Induction Ex 8.1)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 8, partA: 'Unit 9 (Fundamental Identity Proofs Ex 9.3)', partB: 'Unit 10 (Trigonometric Formulas Ex 10.2 / 10.3)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 9, partA: 'Unit 12 (Circles connected with Triangles Ex 12.8)', partB: 'Unit 13 (Sum and Difference of Inverse Trig Functions Ex 13.2)', marks: '5 + 5 = 10 Marks' }
    ]
  },

  // Class 11 Physics
  {
    classLevel: '11',
    subject: 'physics',
    title: 'Class 11 Physics (FSc Part-I) Official Board Pairing Scheme',
    totalMarks: 85,
    timeAllowed: '3 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Measurements', mcqs: 1 },
      { chapter: 'Unit 2: Vectors and Equilibrium', mcqs: 2 },
      { chapter: 'Unit 3: Motion and Force', mcqs: 2 },
      { chapter: 'Unit 4: Work and Energy', mcqs: 1 },
      { chapter: 'Unit 5: Circular Motion', mcqs: 2 },
      { chapter: 'Unit 6: Fluid Dynamics', mcqs: 1 },
      { chapter: 'Unit 7: Oscillations', mcqs: 1 },
      { chapter: 'Unit 8: Waves', mcqs: 2 },
      { chapter: 'Unit 9: Physical Optics', mcqs: 2 },
      { chapter: 'Unit 10: Optical Instruments', mcqs: 1 },
      { chapter: 'Unit 11: Heat and Thermodynamics', mcqs: 2 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 1 (Dimensions & Precision)', count: 2 },
          { ch: 'Unit 2 (Cross & Dot Products)', count: 4 },
          { ch: 'Unit 3 (Elastic Collisions, Projectile)', count: 4 },
          { ch: 'Unit 6 (Terminal Velocity & Bernoulli)', count: 2 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 4 (Escape Velocity & Work-Energy)', count: 3 },
          { ch: 'Unit 5 (Angular Momentum & Geostationary)', count: 4 },
          { ch: 'Unit 7 (Simple Harmonic Motion & Resonance)', count: 3 },
          { ch: 'Unit 8 (Doppler Effect & Beats)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 9 (Young\'s Double Slit & Diffraction)', count: 3 },
          { ch: 'Unit 10 (Magnifying Power of Telescope)', count: 2 },
          { ch: 'Unit 11 (Carnot Engine & Entropy)', count: 4 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory: Unit 2 (Addition of Vectors by Rectangular Components)', partB: 'Numerical: Unit 3 (Projectile Motion Range / Height or Momentum)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 3 (Elastic Collision in One Dimension)', partB: 'Numerical: Unit 4 (Escape Velocity or Work done by Gravitational Field)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 5 (Centripetal Acceleration or Moment of Inertia)', partB: 'Numerical: Unit 7 (Mass-Spring Frequency / Pendulum Period)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 8, partA: 'Theory: Unit 8 (Stationary Waves in Air Columns / Doppler Effect)', partB: 'Numerical: Unit 9 (Young\'s Double Slit Experiment Fringe Width)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 9, partA: 'Theory: Unit 11 (Carnot Engine and Second Law of Thermodynamics)', partB: 'Numerical: Unit 11 (Efficiency of Heat Engine / First Law ΔQ = ΔU + W)', marks: '5 + 3 = 8 Marks' }
    ]
  },

  // Class 11 Chemistry
  {
    classLevel: '11',
    subject: 'chemistry',
    title: 'Class 11 Chemistry (FSc Part-I) Official Board Pairing Scheme',
    totalMarks: 85,
    timeAllowed: '3 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Basic Concepts (Stoichiometry)', mcqs: 2 },
      { chapter: 'Unit 2: Experimental Techniques', mcqs: 1 },
      { chapter: 'Unit 3: Gases', mcqs: 2 },
      { chapter: 'Unit 4: Liquids and Solids', mcqs: 2 },
      { chapter: 'Unit 5: Atomic Structure', mcqs: 2 },
      { chapter: 'Unit 6: Chemical Bonding', mcqs: 2 },
      { chapter: 'Unit 7: Thermochemistry', mcqs: 1 },
      { chapter: 'Unit 8: Chemical Equilibrium', mcqs: 2 },
      { chapter: 'Unit 9: Solutions', mcqs: 1 },
      { chapter: 'Unit 10: Electrochemistry', mcqs: 1 },
      { chapter: 'Unit 11: Reaction Kinetics', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 1 (Limiting Reactant, Yield)', count: 4 },
          { ch: 'Unit 2 (Filtration & Chromatography)', count: 2 },
          { ch: 'Unit 3 (Graham\'s Law, Dalton\'s Law)', count: 4 },
          { ch: 'Unit 8 (Le Chatelier\'s Principle)', count: 2 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 4 (Hydrogen Bonding, Liquid Crystals)', count: 4 },
          { ch: 'Unit 5 (Quantum Numbers, Heisenberg)', count: 4 },
          { ch: 'Unit 9 (Raoult\'s Law, Colligative Properties)', count: 2 },
          { ch: 'Unit 11 (Order of Reaction, Half-life)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 6 (VSEPR Theory, MOT, Hybridization)', count: 4 },
          { ch: 'Unit 7 (Hess\'s Law, Born-Haber Cycle)', count: 2 },
          { ch: 'Unit 10 (Electrode Potential, Fuel Cells)', count: 3 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory / Numerical: Unit 1 (Stoichiometry: Limiting Reagent calculation)', partB: 'Theory: Unit 5 (Bohr\'s Model Radius Derivation or Quantum Numbers)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 3 (General Gas Equation PV = nRT & van der Waals Corrections)', partB: 'Theory: Unit 4 (Hydrogen Bonding in biological systems & boiling point anomalies)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 6 (VSEPR Theory shapes of molecules or MOT for O2 / N2)', partB: 'Theory: Unit 7 (Hess\'s Law of Constant Heat Summation & Applications)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 8, partA: 'Theory / Numerical: Unit 8 (Le Chatelier\'s Principle Industrial Applications: Haber process)', partB: 'Theory / Numerical: Unit 9 (Elevation of Boiling Point / Freezing Point Depression)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 9, partA: 'Theory: Unit 10 (Standard Hydrogen Electrode (SHE) & Electrochemical Series)', partB: 'Theory: Unit 11 (Arrhenius Equation for Rate Constant & Activation Energy)', marks: '4 + 4 = 8 Marks' }
    ]
  },

  // Class 11 Computer Science
  {
    classLevel: '11',
    subject: 'cs',
    title: 'Class 11 Computer Science (ICS Part-I) Official Board Pairing Scheme',
    totalMarks: 75,
    timeAllowed: '2 Hours 30 Minutes',
    mcqDistribution: [
      { chapter: 'Unit 1: Basics of Information Technology', mcqs: 3 },
      { chapter: 'Unit 2: Information Networks', mcqs: 3 },
      { chapter: 'Unit 3: Data Communications', mcqs: 2 },
      { chapter: 'Unit 4: Applications and Uses of Computers', mcqs: 1 },
      { chapter: 'Unit 5: Computer Architecture', mcqs: 3 },
      { chapter: 'Unit 6: Security, Copyright and the Law', mcqs: 2 },
      { chapter: 'Unit 7: Windows Operating System', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 1 (Hardware, Software, Barcode & OCR)', count: 4 },
          { ch: 'Unit 2 (OSI Model Layers 1-4)', count: 5 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 3 (Modem, Bandwidth, Multiplexing)', count: 4 },
          { ch: 'Unit 5 (CPU Registers, Instruction Cycle)', count: 5 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 4 (CAD/CAM, E-Commerce, ATM)', count: 3 },
          { ch: 'Unit 6 (Viruses, Backup, Data Protection)', count: 4 },
          { ch: 'Unit 7 (Multitasking, File Management)', count: 2 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 1: System Software vs Application Software with extensive classification', partB: 'Unit 2: OSI Model 7 Layers Architecture with functions of each layer', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Unit 3: Data Transmission Modes (Simplex, Half Duplex, Full Duplex) with examples', partB: 'Unit 5: Computer Bus Architecture (System Bus, Expansion Bus, Data Bus, Address Bus)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Unit 5: CPU Fetch-Decode-Execute Instruction Cycle with block diagram', partB: 'Unit 6: Computer Virus types and Data Security prevention policies', marks: '4 + 4 = 8 Marks' }
    ]
  },

  // ================= CLASS 12 =================
  // Class 12 Math
  {
    classLevel: '12',
    subject: 'math',
    title: 'Class 12 Mathematics (FSc Part-II) Official Board Pairing Scheme',
    totalMarks: 100,
    timeAllowed: '3 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Functions & Limits', mcqs: 2 },
      { chapter: 'Unit 2: Differentiation', mcqs: 4 },
      { chapter: 'Unit 3: Integration', mcqs: 4 },
      { chapter: 'Unit 4: Introduction to Analytic Geometry', mcqs: 4 },
      { chapter: 'Unit 5: Linear Inequalities & Linear Programming', mcqs: 1 },
      { chapter: 'Unit 6: Conic Sections (Circle, Parabola, Ellipse)', mcqs: 3 },
      { chapter: 'Unit 7: Vectors', mcqs: 2 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 1 (Functions & Limits)', count: 3 },
          { ch: 'Unit 2 (Differentiation & Chain Rule)', count: 9 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 3 (Integration by Parts & Substitution)', count: 10 },
          { ch: 'Unit 5 (Feasible Region & Linear Programming)', count: 2 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 9 questions out of 13 (18 Marks)',
        chapters: [
          { ch: 'Unit 4 (Straight Lines & Distance)', count: 4 },
          { ch: 'Unit 6 (Conics: Circle, Parabola, Ellipse, Hyperbola)', count: 5 },
          { ch: 'Unit 7 (Vectors Dot & Cross Product)', count: 4 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Unit 1 (Limits Proof: lim [x^n - a^n]/[x - a] or Sandwich Theorem lim [sin θ/θ])', partB: 'Unit 2 (Chain Rule & Implicit Differentiation: Exercise 2.5 / 2.6)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 6, partA: 'Unit 2 (Taylor\'s Series / Maclaurin Series / Extrema Ex 2.8 / 2.9)', partB: 'Unit 3 (Integration by Parts & Special Substitutions Ex 3.4 / 3.6)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 7, partA: 'Unit 3 (Differential Equations Ex 3.8)', partB: 'Unit 5 (Linear Programming: Corner Point Method Ex 5.3)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 8, partA: 'Unit 4 (Equation of Straight Line & Distance Ex 4.3 / 4.4)', partB: 'Unit 6 (Tangents & Normals to Conics Ex 6.2 / 6.4 / 6.6)', marks: '5 + 5 = 10 Marks' },
      { questionNo: 9, partA: 'Unit 6 (Eccentricity & Foci of Ellipse / Hyperbola Ex 6.7 / 6.8)', partB: 'Unit 7 (Scalar Triple Product & Work done / Torque by Vectors Ex 7.4 / 7.5)', marks: '5 + 5 = 10 Marks' }
    ]
  },

  // Class 12 Physics
  {
    classLevel: '12',
    subject: 'physics',
    title: 'Class 12 Physics (FSc Part-II) Official Board Pairing Scheme',
    totalMarks: 85,
    timeAllowed: '3 Hours',
    mcqDistribution: [
      { chapter: 'Unit 12: Electrostatics', mcqs: 2 },
      { chapter: 'Unit 13: Current Electricity', mcqs: 1 },
      { chapter: 'Unit 14: Electromagnetism', mcqs: 2 },
      { chapter: 'Unit 15: Electromagnetic Induction', mcqs: 2 },
      { chapter: 'Unit 16: Alternating Current', mcqs: 2 },
      { chapter: 'Unit 17: Physics of Solids', mcqs: 1 },
      { chapter: 'Unit 18: Electronics', mcqs: 2 },
      { chapter: 'Unit 19: Dawn of Modern Physics', mcqs: 2 },
      { chapter: 'Unit 20: Atomic Spectra', mcqs: 1 },
      { chapter: 'Unit 21: Nuclear Physics', mcqs: 2 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 12 (Gauss\'s Law, Electric Potential)', count: 4 },
          { ch: 'Unit 14 (Ampere\'s Law, e/m ratio)', count: 4 },
          { ch: 'Unit 15 (Faraday\'s Law, Lenz\'s Law)', count: 4 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 13 (Kirchhoff\'s Rules, Wheatstone)', count: 3 },
          { ch: 'Unit 16 (RLC Series Resonance Circuit)', count: 3 },
          { ch: 'Unit 17 (Band Theory of Solids, Superconductors)', count: 3 },
          { ch: 'Unit 18 (Operational Amplifiers as Inverting)', count: 3 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 19 (Photoelectric Effect, Compton Effect)', count: 3 },
          { ch: 'Unit 20 (Hydrogen Spectrum, Laser working)', count: 2 },
          { ch: 'Unit 21 (Mass Defect, Nuclear Fission & Fusion)', count: 4 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Theory: Unit 12 (Gauss\'s Law Applications: Electric Field intensity)', partB: 'Numerical: Unit 13 (Kirchhoff\'s Rules / Resistor circuit equivalent)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 6, partA: 'Theory: Unit 14 (Force on a Moving Charge / e/m ratio of electron)', partB: 'Numerical: Unit 15 (Motional EMF or Mutual / Self Inductance)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 7, partA: 'Theory: Unit 16 (RLC Series Alternating Resonance Circuit)', partB: 'Numerical: Unit 17 (Stress, Strain & Young\'s Modulus in wires)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 8, partA: 'Theory: Unit 18 (Operational Amplifier as Inverting & Non-Inverting Amplifier)', partB: 'Numerical: Unit 19 (Photoelectric Effect cutoff frequency / Compton Shift)', marks: '5 + 3 = 8 Marks' },
      { questionNo: 9, partA: 'Theory: Unit 20 (Bohr\'s Theory of Hydrogen Atom Energy levels) or Unit 21 (Nuclear Reactor / Fission)', partB: 'Numerical: Unit 21 (Binding Energy and Radioactive Half-Life calculation)', marks: '5 + 3 = 8 Marks' }
    ]
  },

  // Class 12 Chemistry
  {
    classLevel: '12',
    subject: 'chemistry',
    title: 'Class 12 Chemistry (FSc Part-II) Official Board Pairing Scheme',
    totalMarks: 85,
    timeAllowed: '3 Hours',
    mcqDistribution: [
      { chapter: 'Unit 1: Periodic Classification', mcqs: 1 },
      { chapter: 'Unit 2: s-Block Elements', mcqs: 1 },
      { chapter: 'Unit 3: Group IIIA and IVA Elements', mcqs: 1 },
      { chapter: 'Unit 4: Group VA and VIA Elements', mcqs: 1 },
      { chapter: 'Unit 5: Halogens and Noble Gases', mcqs: 1 },
      { chapter: 'Unit 6: Transition Elements', mcqs: 2 },
      { chapter: 'Unit 7: Fundamental Principles of Organic Chem', mcqs: 1 },
      { chapter: 'Unit 8: Aliphatic Hydrocarbons', mcqs: 2 },
      { chapter: 'Unit 9: Aromatic Hydrocarbons (Benzene)', mcqs: 1 },
      { chapter: 'Unit 10: Alkyl Halides', mcqs: 1 },
      { chapter: 'Unit 11: Alcohols, Phenols and Ethers', mcqs: 1 },
      { chapter: 'Unit 12: Aldehydes and Ketones', mcqs: 1 },
      { chapter: 'Unit 13: Carboxylic Acids', mcqs: 1 },
      { chapter: 'Unit 14: Macromolecules (Polymers)', mcqs: 1 },
      { chapter: 'Unit 15/16: Environmental & Chemical Industries', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 1 (Periodic Trends & Hydrides)', count: 2 },
          { ch: 'Unit 2 (Peculiar Behaviour of Lithium/Beryllium)', count: 2 },
          { ch: 'Unit 3 (Boric Acid & Borax Bead Test)', count: 3 },
          { ch: 'Unit 4 (Nitric Acid by Birkeland-Eyde Process)', count: 3 },
          { ch: 'Unit 5 (Disproportionation of Chlorine)', count: 2 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 8 questions out of 12 (16 Marks)',
        chapters: [
          { ch: 'Unit 6 (Color of Transition complexes, Nomenclature)', count: 3 },
          { ch: 'Unit 7 (Isomerism: Structural vs Geometric)', count: 2 },
          { ch: 'Unit 8 (Kolbe\'s Electrolysis & Markovnikov)', count: 4 },
          { ch: 'Unit 9 (Resonance Structure of Benzene & Stability)', count: 3 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 10 (SN1 vs SN2 Nucleophilic Substitution)', count: 3 },
          { ch: 'Unit 11 (Lucas Test for Alcohols, Acidity of Phenol)', count: 2 },
          { ch: 'Unit 12 (Aldol Condensation & Cannizzaro)', count: 2 },
          { ch: 'Unit 13/14 (Amino Acids, Nylon-6,6 structure)', count: 2 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Inorganic: Unit 1 (Hydrides and Halides periodic variations)', partB: 'Inorganic: Unit 2 (Manufacture of Sodium Carbonate or Role of Lime)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'Inorganic: Unit 4 (Manufacture of Sulphuric Acid by Contact Process with Flowchart)', partB: 'Inorganic: Unit 6 (Nomenclature and Bonding in Coordination Complexes)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'Organic: Unit 7 (Cracking of Petroleum and Reforming) or Unit 8 (Preparation of Ethene/Ethyne)', partB: 'Organic: Unit 9 (Electrophilic substitution in Benzene: Nitration / Friedel-Crafts)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 8, partA: 'Organic: Unit 10 (Mechanism of SN1 and SN2 reactions with stereochemistry)', partB: 'Organic: Unit 11 (Synthesis and Chemical properties of Phenol)', marks: '4 + 4 = 8 Marks' },
      { questionNo: 9, partA: 'Organic: Unit 12 (Nucleophilic addition reactions: Aldol Condensation mechanism)', partB: 'Organic: Unit 13 (Preparation and Reactions of Carboxylic Acids & Esters)', marks: '4 + 4 = 8 Marks' }
    ]
  },

  // Class 12 Computer Science
  {
    classLevel: '12',
    subject: 'cs',
    title: 'Class 12 Computer Science (ICS Part-II) Official Board Pairing Scheme',
    totalMarks: 75,
    timeAllowed: '2 Hours 30 Minutes',
    mcqDistribution: [
      { chapter: 'Unit 1: Data Basics', mcqs: 1 },
      { chapter: 'Unit 2: Basic Concepts & Terminology of Databases', mcqs: 1 },
      { chapter: 'Unit 3: Database Design Process', mcqs: 1 },
      { chapter: 'Unit 4: Data Integrity and Normalization (1NF, 2NF, 3NF)', mcqs: 2 },
      { chapter: 'Unit 5: Introduction to Microsoft Access', mcqs: 1 },
      { chapter: 'Unit 8: Getting Started with C', mcqs: 2 },
      { chapter: 'Unit 9: Elements of C', mcqs: 1 },
      { chapter: 'Unit 10: Input / Output in C', mcqs: 1 },
      { chapter: 'Unit 11: Decision Constructs in C', mcqs: 2 },
      { chapter: 'Unit 12: Loop Constructs in C', mcqs: 2 },
      { chapter: 'Unit 13: Functions in C', mcqs: 1 }
    ],
    shortQuestionsGroups: [
      {
        groupNumber: 2,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 1 (Field, Record, File types)', count: 2 },
          { ch: 'Unit 2 (Entity, Attribute, Primary Key vs Foreign Key)', count: 3 },
          { ch: 'Unit 3 (ERD Diagram Symbols, Feasibility)', count: 2 },
          { ch: 'Unit 4 (Functional Dependency, 1NF, 2NF, 3NF)', count: 2 }
        ]
      },
      {
        groupNumber: 3,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 8 (Compilers, Linkers, Preprocessor)', count: 2 },
          { ch: 'Unit 9 (Constants, Identifiers, Operator Precedence)', count: 3 },
          { ch: 'Unit 10 (Format Specifiers, getch vs getche)', count: 4 }
        ]
      },
      {
        groupNumber: 4,
        rule: 'Attempt any 6 questions out of 9 (12 Marks)',
        chapters: [
          { ch: 'Unit 11 (if-else, conditional operator ? :)', count: 3 },
          { ch: 'Unit 12 (while vs do-while vs for loop)', count: 4 },
          { ch: 'Unit 13 (Function arguments by value vs reference)', count: 2 }
        ]
      }
    ],
    longQuestionsPairing: [
      { questionNo: 5, partA: 'Database Section: What is a Database Management System (DBMS)? Explain 4 core advantages over Traditional File System', partB: 'Database Section: What is Normalization? Explain 1NF, 2NF, and 3NF with an unnormalized table example', marks: '4 + 4 = 8 Marks' },
      { questionNo: 6, partA: 'C Programming: Explain switch statement with syntax, rules, and working flowchart', partB: 'C Programming: Write a complete C program using a while loop to find whether a number is Prime or Composite', marks: '4 + 4 = 8 Marks' },
      { questionNo: 7, partA: 'C Programming: What are user-defined functions? Explain Pass by Value vs Pass by Reference with code examples', partB: 'C Programming: Write a C program to swap two variables using a separate function', marks: '4 + 4 = 8 Marks' }
    ]
  }
];

export const GUESS_PAPERS: GuessPaperItem[] = [
  // ================= CLASS 9 GUESSES =================
  // Class 9 Math
  {
    id: 'g9m-1',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 1: Matrices & Determinants',
    priority: 'Very High (100% Probability)',
    question: 'Solve the system of linear equations using Cramer\'s Rule and Matrix Inversion Method:\n3x - 2y = 1\n2x + 3y = 8',
    type: 'Long Derivation',
    expectedMarks: '4 Marks (Section C)',
    frequentBoards: 'FBISE 2024, 2023, 2022 | BISE Lahore, Rawalpindi, Gujranwala',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Write down matrices A, X, and B clearly with bracket notations.',
      'Check determinant |A| ≠ 0 and write: "As |A| ≠ 0, therefore the solution is possible". (Losing this statement costs 1 mark!)',
      'For Cramer\'s rule: construct Ax and Ay by replacing column 1 and column 2 with matrix B.',
      'Box final answers: x = 19/13, y = 22/13.'
    ]
  },
  {
    id: 'g9m-2',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 12: Line Bisectors & Angle Bisectors',
    priority: 'Very High (100% Probability)',
    question: 'Theorem 12.1: Prove that "Any point on the right bisector of a line segment is equidistant from its end points."',
    type: 'Theorem / Proof',
    expectedMarks: '8 Marks (Compulsory Q9)',
    frequentBoards: 'All Punjab Boards & Federal Board (Repeated every alternate year)',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Draw the neat geometric figure with a sharpened pencil and ruler (Worth 1 Mark, compulsory to get any theorem marks).',
      'List "Given", "To Prove", and "Construction" headings clearly (3 Marks).',
      'Write the two-column Proof: "Statements" on the left, "Reasons" on the right (4 Marks).',
      'Quote the S.A.S. congruence postulate (side-angle-side) accurately.'
    ]
  },
  {
    id: 'g9m-3',
    classLevel: '9',
    subject: 'math',
    chapter: 'Unit 3: Logarithms',
    priority: 'High (Must Prepare)',
    question: 'Prove the First Law of Logarithms: log_a(m * n) = log_a(m) + log_a(n). Then evaluate: (0.8176 * 13.64) / (2.69)^3 using log tables.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'FBISE, BISE Faisalabad, Sargodha, Multan',
    targetBoards: ['fbise', 'punjab'],
    stepTips: [
      'Assume log_a(m) = x and log_a(n) = y; convert to exponential form a^x = m and a^y = n.',
      'For numerical: write let x = expression, take log on both sides, write characteristic and mantissa separately.',
      'Always show antilog step clearly at the end.'
    ]
  },

  // Class 9 Physics
  {
    id: 'g9p-1',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 2: Kinematics',
    priority: 'Very High (100% Probability)',
    question: 'Derive the Third Equation of Motion (2aS = vf² - vi²) with the help of a speed-time graph.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks (Section C)',
    frequentBoards: 'FBISE 2024, Lahore 2023, Rawalpindi 2022, Karachi 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Draw the speed-time graph showing slope = acceleration (a) and initial velocity vi to final velocity vf.',
      'Total distance S = area of trapezium OABD = (Sum of parallel sides / 2) * base.',
      'Substitute time t = (vf - vi) / a from 1st equation of motion.',
      'State final result with proper SI units: meters (m).'
    ]
  },
  {
    id: 'g9p-2',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 3: Dynamics',
    priority: 'Very High (100% Probability)',
    question: 'State and prove the Law of Conservation of Momentum for an isolated system of two colliding spheres.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks (Section C)',
    frequentBoards: 'All Boards 2024, 2022',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Define "Isolated System" explicitly in the first 2 lines.',
      'Draw masses m1 and m2 before collision, during collision (action-reaction force), and after collision.',
      'Apply Newton\'s 3rd Law: Action = -Reaction (F1 = -F2).',
      'Arrive at: m1*u1 + m2*u2 = m1*v1 + m2*v2.'
    ]
  },
  {
    id: 'g9p-3',
    classLevel: '9',
    subject: 'physics',
    chapter: 'Unit 7: Properties of Matter',
    priority: 'High (Must Prepare)',
    question: 'State Archimedes Principle. Derive the mathematical expression for upthrust of a liquid (F = ρ * g * V).',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'Punjab Boards & Sindh Board',
    targetBoards: ['punjab', 'sindh'],
    stepTips: [
      'Consider a cylinder of cross-sectional area A submerged in liquid of density ρ.',
      'Calculate downward force F1 = P1*A = ρ*g*h1*A and upward force F2 = P2*A = ρ*g*h2*A.',
      'Upthrust = F2 - F1 = ρ*g*A*(h2 - h1) = ρ*g*V.'
    ]
  },

  // Class 9 Chemistry
  {
    id: 'g9c-1',
    classLevel: '9',
    subject: 'chemistry',
    chapter: 'Unit 1: Fundamentals of Chemistry',
    priority: 'Very High (100% Probability)',
    question: 'Define Limiting Reactant with 2 real-world examples. How is theoretical yield distinguished from actual yield, and why is actual yield almost always less than theoretical yield?',
    type: 'Conceptual Short',
    expectedMarks: '4 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Karachi 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Give exact definition: "A reactant that controls the amount of product formed in a chemical reaction due to its smaller amount".',
      'List 3 distinct reasons for lower actual yield: side reactions, mechanical loss during filtration/crystallization, and reversible equilibrium.'
    ]
  },
  {
    id: 'g9c-2',
    classLevel: '9',
    subject: 'chemistry',
    chapter: 'Unit 2: Structure of Atoms',
    priority: 'Very High (100% Probability)',
    question: 'Describe Rutherford\'s Gold Foil Experiment. State its 4 key observations and 3 major defects that led to Bohr\'s Model.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'All Punjab Boards & Federal Board',
    targetBoards: ['fbise', 'punjab', 'kpk'],
    stepTips: [
      'State alpha particle source (Polonium) and target (0.00004 cm thin gold foil).',
      'State observations: majority passed undeflected, few deflected at large angles, 1 in 20,000 rebounded.',
      'Defects: classical physics Maxwell theory predicts continuous spiral collapse into nucleus.'
    ]
  },

  // Class 9 Computer Science
  {
    id: 'g9cs-1',
    classLevel: '9',
    subject: 'cs',
    chapter: 'Unit 4: Computer Networks',
    priority: 'Very High (100% Probability)',
    question: 'Explain Network Topologies: Star Topology and Bus Topology with neat diagrams, advantages, and disadvantages.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Rawalpindi 2023',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Draw Star Topology showing central switch/hub connecting client nodes with dedicated point-to-point links.',
      'Draw Bus Topology showing central trunk cable (backbone) with terminators at both ends.',
      'Mention: Star failure of one cable does not bring down the network; Bus failure of backbone collapses entire network.'
    ]
  },

  // ================= CLASS 10 GUESSES =================
  // Class 10 Math
  {
    id: 'g10m-1',
    classLevel: '10',
    subject: 'math',
    chapter: 'Unit 1: Quadratic Equations',
    priority: 'Very High (100% Probability)',
    question: 'Solve the equation using Quadratic Formula: 2x² - 7x + 3 = 0, or derive the Quadratic Formula from ax² + bx + c = 0 by completing the square.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'All Boards 2024, 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Divide by a: x² + (b/a)x + c/a = 0.',
      'Add [b / (2a)]² to both sides to complete the perfect square.',
      'Show positive and negative roots clearly: x = [-b ± √(b² - 4ac)] / (2a).'
    ]
  },
  {
    id: 'g10m-2',
    classLevel: '10',
    subject: 'math',
    chapter: 'Unit 9: Chords of a Circle',
    priority: 'Very High (100% Probability)',
    question: 'Theorem 9.1: Prove that "A straight line drawn from the center of a circle to bisect a chord (which is not a diameter) is perpendicular to the chord."',
    type: 'Theorem / Proof',
    expectedMarks: '8 Marks (Compulsory Q9)',
    frequentBoards: 'All Punjab Boards & Federal Board',
    targetBoards: ['fbise', 'punjab', 'kpk'],
    stepTips: [
      'Draw the circle with center O, chord AB, and midpoint M.',
      'Given: M is midpoint of chord AB. To Prove: OM ⊥ AB.',
      'Use S.S.S. congruence of ΔOAM and ΔOBM.',
      'Conclude: ∠OMA + ∠OMB = 180° (linear pair) => each is 90°.'
    ]
  },

  // Class 10 Physics
  {
    id: 'g10p-1',
    classLevel: '10',
    subject: 'physics',
    chapter: 'Unit 10: Simple Harmonic Motion',
    priority: 'Very High (100% Probability)',
    question: 'Prove that the motion of a ball in a bowl or a mass attached to a spring is Simple Harmonic Motion (SHM). Write its formula for time period.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks (Section C)',
    frequentBoards: 'FBISE 2024, Lahore 2023, Karachi 2023, Peshawar 2024',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'State Hooke\'s Law: F = -kx (explain the negative sign indicates restoring force directed towards mean position).',
      'Apply Newton\'s 2nd Law F = ma => a = -(k/m)*x => a ∝ -x.',
      'Write the concluding statement: Acceleration is directly proportional to displacement and always directed towards mean position.'
    ]
  },
  {
    id: 'g10p-2',
    classLevel: '10',
    subject: 'physics',
    chapter: 'Unit 13: Electrostatics',
    priority: 'Very High (100% Probability)',
    question: 'Derive the equivalent capacitance for three capacitors connected in: (a) Series combination (b) Parallel combination.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'All Punjab Boards & Federal Board',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Draw neat circuit diagrams showing battery voltage V and charges Q1, Q2, Q3.',
      'In Series: Charge Q is same, V = V1 + V2 + V3 => 1/Ceq = 1/C1 + 1/C2 + 1/C3.',
      'In Parallel: Voltage V is same, Q = Q1 + Q2 + Q3 => Ceq = C1 + C2 + C3.'
    ]
  },

  // Class 10 Chemistry
  {
    id: 'g10c-1',
    classLevel: '10',
    subject: 'chemistry',
    chapter: 'Unit 9: Chemical Equilibrium',
    priority: 'Very High (100% Probability)',
    question: 'State the Law of Mass Action. Derive the expression for the equilibrium constant (Kc) for the general reversible reaction: aA + bB ⇌ cC + dD.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'All Boards 2024, 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Formulated by Guldberg and Waage in 1869.',
      'Rate of forward reaction Rf = kf * [A]^a * [B]^b.',
      'Rate of reverse reaction Rr = kr * [C]^c * [D]^d.',
      'At equilibrium Rf = Rr => Kc = kf / kr = ([C]^c [D]^d) / ([A]^a [B]^b).'
    ]
  },

  // Class 10 Computer Science
  {
    id: 'g10cs-1',
    classLevel: '10',
    subject: 'cs',
    chapter: 'Unit 4: Control Structures',
    priority: 'Very High (100% Probability)',
    question: 'Compare for loop, while loop, and do-while loop with syntax and flowchart. Write a C program to calculate the factorial of a positive integer entered by the user.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Rawalpindi 2023',
    targetBoards: ['fbise', 'punjab', 'kpk'],
    stepTips: [
      'Highlight do-while is an exit-controlled loop (guaranteed to execute at least once).',
      'Provide clean indented C code with #include <stdio.h> and proper formatting.',
      'Handle edge case: if n == 0, factorial is 1.'
    ]
  },

  // ================= CLASS 11 GUESSES =================
  // Class 11 Math
  {
    id: 'g11m-1',
    classLevel: '11',
    subject: 'math',
    chapter: 'Unit 3: Matrices and Determinants',
    priority: 'Very High (100% Probability)',
    question: 'Without expanding, prove that the determinant of a 3x3 cyclic matrix equals (a - b)(b - c)(c - a)(a + b + c).',
    type: 'Theorem / Proof',
    expectedMarks: '5 Marks',
    frequentBoards: 'FBISE HSSC-I, Lahore 2023, Rawalpindi 2023',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Apply elementary row and column operations: R1 -> R1 - R2, R2 -> R2 - R3.',
      'Take common factors (a - b) and (b - c) out of the determinant rows.',
      'Expand along the column containing two zeroes to obtain the result.'
    ]
  },
  {
    id: 'g11m-2',
    classLevel: '11',
    subject: 'math',
    chapter: 'Unit 8: Mathematical Induction',
    priority: 'Very High (100% Probability)',
    question: 'Use Mathematical Induction to prove that 1 + 3 + 5 + ... + (2n - 1) = n² for all positive integers n.',
    type: 'Theorem / Proof',
    expectedMarks: '5 Marks',
    frequentBoards: 'All Punjab & Federal Boards',
    targetBoards: ['fbise', 'punjab'],
    stepTips: [
      'Condition 1: Check n = 1, LHS = 1, RHS = 1² = 1 (True).',
      'Condition 2 Induction hypothesis: Assume true for n = k => 1 + 3 + ... + (2k - 1) = k².',
      'Show for n = k + 1: Add [2(k+1) - 1] to both sides: k² + 2k + 1 = (k + 1)². QED.'
    ]
  },

  // Class 11 Physics
  {
    id: 'g11p-1',
    classLevel: '11',
    subject: 'physics',
    chapter: 'Unit 3: Motion and Force',
    priority: 'Critical SLO',
    question: 'Derive the equations for maximum height (H), time of flight (T), and horizontal range (R) of a projectile launched at an angle θ with velocity v₀.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Karachi 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Resolve launch velocity into vx = v₀ cos θ and vy = v₀ sin θ.',
      'Time to reach apex: vy = 0 => t = (v₀ sin θ) / g => Total Flight Time T = 2t = (2v₀ sin θ) / g.',
      'Maximum height H = (v₀² sin² θ) / (2g).',
      'Range R = vx * T = (v₀² sin 2θ) / g.'
    ]
  },
  {
    id: 'g11p-2',
    classLevel: '11',
    subject: 'physics',
    chapter: 'Unit 11: Thermodynamics',
    priority: 'Very High (100% Probability)',
    question: 'Explain the working of Carnot Heat Engine. Derive an expression for its thermodynamic efficiency η = 1 - T2/T1.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'All Boards HSSC-I',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Draw the Carnot cycle P-V indicator diagram showing 4 reversible processes: Isothermal expansion, Adiabatic expansion, Isothermal compression, Adiabatic compression.',
      'Show net work done equals area enclosed by the cycle: W = Q1 - Q2.',
      'Efficiency η = W / Q1 = 1 - Q2/Q1 = 1 - T2/T1.'
    ]
  },

  // Class 11 Chemistry
  {
    id: 'g11c-1',
    classLevel: '11',
    subject: 'chemistry',
    chapter: 'Unit 6: Chemical Bonding',
    priority: 'Very High (100% Probability)',
    question: 'Explain Molecular Orbital Theory (MOT). Construct the molecular orbital energy diagram for oxygen (O₂) and nitrogen (N₂) molecules and explain paramagnetism of O₂.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Rawalpindi 2023',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Draw energy level diagram showing σ(2s), σ*(2s), σ(2px), π(2py) = π(2pz), π*(2py) = π*(2pz), σ*(2px).',
      'Bond order calculation: (bonding electrons - antibonding electrons) / 2 = (10 - 6) / 2 = 2 for O2.',
      'Explain two unpaired electrons in degenerate π*(2py) and π*(2pz) cause paramagnetism.'
    ]
  },

  // Class 11 Computer Science
  {
    id: 'g11cs-1',
    classLevel: '11',
    subject: 'cs',
    chapter: 'Unit 2: Information Networks',
    priority: 'Very High (100% Probability)',
    question: 'Describe the 7 layers of the Open Systems Interconnection (OSI) reference model with their primary responsibilities and protocols.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'All Boards HSSC-I CS',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'List all 7 layers in exact order from top to bottom: Application, Presentation, Session, Transport, Network, Data Link, Physical.',
      'Give one protocol for each layer (e.g. HTTP, SSL/TLS, TCP/UDP, IP, Ethernet).',
      'Mnemonic tip: "All People Seem To Need Data Processing".'
    ]
  },

  // ================= CLASS 12 GUESSES =================
  // Class 12 Math
  {
    id: 'g12m-1',
    classLevel: '12',
    subject: 'math',
    chapter: 'Unit 1: Functions & Limits',
    priority: 'Critical SLO',
    question: 'Prove the fundamental trigonometric limit: lim (θ -> 0) [sin θ / θ] = 1, where θ is measured in radians (Sandwich / Squeeze Theorem).',
    type: 'Theorem / Proof',
    expectedMarks: '5 Marks (Section C)',
    frequentBoards: 'FBISE HSSC-II 2024, Lahore 2023, Rawalpindi 2023',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Draw the unit circle with central angle θ, showing Sector OAC, Triangle OAC, and Triangle OBD.',
      'Establish inequality: Area of ΔOAC < Area of Sector OAC < Area of ΔOBD.',
      'Divide by (1/2)*sin θ and take reciprocals: cos θ < sin θ / θ < 1.',
      'Apply Sandwich Theorem as θ -> 0: since lim cos θ = 1, therefore lim (sin θ / θ) = 1.'
    ]
  },
  {
    id: 'g12m-2',
    classLevel: '12',
    subject: 'math',
    chapter: 'Unit 2: Differentiation',
    priority: 'Very High (100% Probability)',
    question: 'If y = (tan^(-1) x)², prove that (1 + x²)² * y2 + 2x(1 + x²) * y1 - 2 = 0.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'All Boards (Classic High-Yield Board Problem Ex 2.7)',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Differentiate once: y1 = 2(tan^(-1) x) * (1 / (1 + x²)).',
      'Multiply (1 + x²) to the left side: (1 + x²)*y1 = 2 tan^(-1) x (Never apply quotient rule on right!).',
      'Differentiate again using product rule on left: (1 + x²)*y2 + 2x*y1 = 2 * (1 / (1 + x²)).',
      'Multiply through by (1 + x²) to complete the proof.'
    ]
  },
  {
    id: 'g12m-3',
    classLevel: '12',
    subject: 'math',
    chapter: 'Unit 3: Integration',
    priority: 'Very High (100% Probability)',
    question: 'Evaluate the integral by parts: ∫ e^(ax) * sin(bx) dx, or find the area bounded by the curve y = x³ - 4x and the x-axis.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'FBISE, Lahore, Rawalpindi, Peshawar',
    targetBoards: ['fbise', 'punjab', 'kpk'],
    stepTips: [
      'Let I = ∫ e^(ax) * sin(bx) dx, apply integration by parts twice using ILATE rule.',
      'Notice the recurring integral I on right side, shift to left: I * [1 + b²/a²] = ...',
      'Always add constant of integration + C at the final step.'
    ]
  },

  // Class 12 Physics
  {
    id: 'g12p-1',
    classLevel: '12',
    subject: 'physics',
    chapter: 'Unit 12: Electrostatics',
    priority: 'Very High (100% Probability)',
    question: 'State Gauss\'s Law. Apply it to find the electric field intensity: (a) Inside a hollow charged sphere (b) Due to an infinite sheet of charge.',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'All Boards 2024, 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Total electric flux through any closed surface is 1/ε₀ times the total charge enclosed: Φ = Q / ε₀.',
      'Inside hollow sphere: Q = 0 => E = 0 (electrostatic shielding).',
      'Infinite sheet: cylindrical Gaussian surface passing through sheet with area A, E = σ / (2ε₀).'
    ]
  },
  {
    id: 'g12p-2',
    classLevel: '12',
    subject: 'physics',
    chapter: 'Unit 18: Electronics',
    priority: 'Very High (100% Probability)',
    question: 'Explain the working of an Operational Amplifier as: (a) Inverting Amplifier (Gain = -R2/R1) (b) Non-inverting Amplifier (Gain = 1 + R2/R1).',
    type: 'Long Derivation',
    expectedMarks: '5 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Karachi 2023',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'State virtual ground concept: since open-loop gain A ≈ ∞, V+ - V- ≈ 0 => V- ≈ V+ = 0.',
      'Input resistance is infinite, so no current enters inverting terminal: I1 = I2.',
      'Derive Gain = Vout / Vin.'
    ]
  },

  // Class 12 Chemistry
  {
    id: 'g12c-1',
    classLevel: '12',
    subject: 'chemistry',
    chapter: 'Unit 9: Aromatic Hydrocarbons',
    priority: 'Very High (100% Probability)',
    question: 'Explain Kekule and Resonance structures of Benzene. Give electrophilic substitution reaction mechanisms of Benzene: (a) Nitration (b) Friedel-Crafts Alkylation.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'All Boards HSSC-II Chemistry',
    targetBoards: ['fbise', 'punjab', 'sindh', 'kpk'],
    stepTips: [
      'Draw Kekule structures and Dewar structures showing resonance hybrid with delocalized 6 pi electrons.',
      'Nitration mechanism: HNO3 + 2H2SO4 -> NO2+ (nitronium ion electrophile) + H3O+ + 2HSO4-.',
      'Step 1: Electrophile attacks benzene ring forming arenium carbocation intermediate.',
      'Step 2: Base abstracts proton to restore aromaticity.'
    ]
  },

  // Class 12 Computer Science
  {
    id: 'g12cs-1',
    classLevel: '12',
    subject: 'cs',
    chapter: 'Unit 4: Data Integrity and Normalization',
    priority: 'Very High (100% Probability)',
    question: 'What is Normalization? Explain First Normal Form (1NF), Second Normal Form (2NF), and Third Normal Form (3NF) with a relational table example.',
    type: 'Long Derivation',
    expectedMarks: '4 Marks',
    frequentBoards: 'FBISE 2024, Lahore 2023, Rawalpindi 2023',
    targetBoards: ['fbise', 'punjab', 'kpk', 'sindh'],
    stepTips: [
      'Define Normalization: process of organizing data in a database to reduce data redundancy and improve data integrity.',
      '1NF: Remove repeating groups; ensure all attribute values are atomic.',
      '2NF: Must be in 1NF and eliminate partial functional dependency (non-key attributes dependent on part of composite primary key).',
      '3NF: Must be in 2NF and eliminate transitive dependency (non-key attribute dependent on another non-key attribute).'
    ]
  }
];

export const EXAM_FORMULA_VAULT: ExamFormulaCard[] = [
  // Class 9 Math
  {
    subject: 'math',
    classLevel: '9',
    title: 'Class 9 Math · High-Yield Formulas',
    formulas: [
      { name: 'Determinant of 2x2 Matrix', expr: 'det(A) = ad - bc', notes: 'Singular if det=0, non-singular if det≠0' },
      { name: 'Cramer\'s Rule', expr: 'x = |Ax| / |A|,  y = |Ay| / |A|', notes: 'Matrix inversion: X = A^(-1) * B' },
      { name: 'Distance Formula', expr: 'd = √[(x2 - x1)² + (y2 - y1)²]', notes: 'Midpoint: M = ((x1+x2)/2, (y1+y2)/2)' },
      { name: 'Laws of Logarithms', expr: 'log(mn) = log m + log n;  log(m/n) = log m - log n;  log(m^n) = n log m', notes: 'Base change: log_b(a) = log_c(a) / log_c(b)' }
    ]
  },
  // Class 9 Physics
  {
    subject: 'physics',
    classLevel: '9',
    title: 'Class 9 Physics · Golden Equations',
    formulas: [
      { name: '1st Equation of Motion', expr: 'vf = vi + at', notes: 'Under gravity: replace a with g' },
      { name: '2nd Equation of Motion', expr: 'S = vi*t + (1/2)*a*t²', notes: 'Distance traveled under uniform acceleration' },
      { name: '3rd Equation of Motion', expr: '2aS = vf² - vi²', notes: 'Independent of time variable t' },
      { name: 'Newton\'s 2nd Law & Momentum', expr: 'F = ma,  F = Δp / Δt', notes: 'Force equals time rate of change of momentum' },
      { name: 'Law of Gravitation', expr: 'F = G * (m1 * m2) / r²', notes: 'G = 6.673 x 10^(-11) N m² kg^(-2)' }
    ]
  },
  // Class 9 Chemistry
  {
    subject: 'chemistry',
    classLevel: '9',
    title: 'Class 9 Chemistry · Stoichiometry & Gas Laws',
    formulas: [
      { name: 'Number of Moles', expr: 'Moles (n) = Mass in grams / Molar mass', notes: 'Number of particles = Moles * 6.022 x 10²³' },
      { name: 'Boyle\'s Law', expr: 'P1 * V1 = P2 * V2 (at constant T)', notes: 'Pressure is inversely proportional to volume' },
      { name: 'Charles\'s Law', expr: 'V1 / T1 = V2 / T2 (at constant P)', notes: 'Temperature must be in Kelvin (K = °C + 273)' },
      { name: 'Molarity of Solution', expr: 'M = (Mass of solute / Molar mass) * (1 / Volume in dm³)', notes: 'Concentration in mol/dm³' }
    ]
  },
  // Class 9 Computer Science
  {
    subject: 'cs',
    classLevel: '9',
    title: 'Class 9 Computer Science · Hardware & Networking',
    formulas: [
      { name: 'Byte Memory Units', expr: '1 KB = 1024 Bytes, 1 MB = 1024 KB, 1 GB = 1024 MB', notes: '1 Byte = 8 bits, 1 Nibble = 4 bits' },
      { name: 'Bus Bandwidth', expr: 'Data Transfer Rate = Bus Width (bits) * Clock Speed (Hz)', notes: 'Measured in MB/s or GB/s' },
      { name: 'IPv4 Address Structure', expr: '32-bit address divided into 4 octets (0.0.0.0 to 255.255.255.255)', notes: 'Classes A, B, C, D, E' }
    ]
  },

  // Class 10 Math
  {
    subject: 'math',
    classLevel: '10',
    title: 'Class 10 Math · Quadratic & Trigonometry',
    formulas: [
      { name: 'Quadratic Formula', expr: 'x = [-b ± √(b² - 4ac)] / (2a)', notes: 'Discriminant = b² - 4ac' },
      { name: 'Cube Roots of Unity', expr: '1, ω = (-1 + √3 i)/2, ω² = (-1 - √3 i)/2', notes: '1 + ω + ω² = 0, ω³ = 1' },
      { name: 'Trigonometric Identities', expr: 'sin²θ + cos²θ = 1,  1 + tan²θ = sec²θ,  1 + cot²θ = csc²θ', notes: 'Fundamental Pythagorean identities' },
      { name: 'Arc Length & Sector Area', expr: 's = r * θ,  Area = (1/2) * r² * θ', notes: 'θ must be measured in radians!' }
    ]
  },
  // Class 10 Physics
  {
    subject: 'physics',
    classLevel: '10',
    title: 'Class 10 Physics · Waves & Electrostatics',
    formulas: [
      { name: 'Wave Equation', expr: 'v = f * λ', notes: 'v = wave speed, f = frequency, λ = wavelength' },
      { name: 'Time Period of Simple Pendulum', expr: 'T = 2π * √(L / g)', notes: 'Independent of mass and amplitude' },
      { name: 'Coulomb\'s Law', expr: 'F = k * (q1 * q2) / r²', notes: 'k = 1 / (4πε₀) = 9 x 10⁹ N m² C⁻²' },
      { name: 'Capacitance & Energy', expr: 'C = Q / V,  Series: 1/Ceq = Σ(1/Ci),  Parallel: Ceq = Σ Ci', notes: 'Energy stored = (1/2) * C * V²' }
    ]
  },
  // Class 10 Chemistry
  {
    subject: 'chemistry',
    classLevel: '10',
    title: 'Class 10 Chemistry · Equilibrium & pH Formulas',
    formulas: [
      { name: 'Equilibrium Constant (Kc)', expr: 'Kc = [Products]^coefficients / [Reactants]^coefficients', notes: 'Pure solids and liquids excluded from Kc' },
      { name: 'pH and pOH Relationship', expr: 'pH = -log[H⁺],  pOH = -log[OH⁻],  pH + pOH = 14', notes: 'At 25°C in aqueous solution' },
      { name: 'General Formula of Hydrocarbons', expr: 'Alkanes: CnH2n+2,  Alkenes: CnH2n,  Alkynes: CnH2n-2', notes: 'Saturated vs Unsaturated' }
    ]
  },
  // Class 10 Computer Science
  {
    subject: 'cs',
    classLevel: '10',
    title: 'Class 10 Computer Science · C Programming Basics',
    formulas: [
      { name: 'Basic C Skeleton', expr: '#include <stdio.h>\nint main() {\n  /* code */\n  return 0;\n}', notes: 'Entry point of every C program' },
      { name: 'Format Specifiers', expr: '%d (int), %f (float), %c (char), %s (string), %lf (double)', notes: 'Used in printf() and scanf("&var")' },
      { name: 'Conditional Ternary Operator', expr: 'condition ? expression_if_true : expression_if_false;', notes: 'Compact alternative to simple if-else' }
    ]
  },

  // Class 11 Math
  {
    subject: 'math',
    classLevel: '11',
    title: 'Class 11 Math · Algebra & Trigonometry',
    formulas: [
      { name: 'Arithmetic & Geometric n-th term', expr: 'AP: an = a1 + (n - 1)d,  GP: an = a1 * r^(n - 1)', notes: 'Sum of AP: Sn = (n/2)[2a1 + (n - 1)d]' },
      { name: 'Sum of Infinite GP', expr: 'S_inf = a1 / (1 - r), for |r| < 1', notes: 'Divergent if |r| ≥ 1' },
      { name: 'Law of Sines & Cosines', expr: 'a / sin α = b / sin β = c / sin γ;  a² = b² + c² - 2bc cos α', notes: 'Applies to any oblique triangle' },
      { name: 'Double Angle Formulas', expr: 'sin 2α = 2 sin α cos α,  cos 2α = cos²α - sin²α = 2cos²α - 1', notes: 'Half angle: sin(α/2) = √[(1 - cos α)/2]' }
    ]
  },
  // Class 11 Physics
  {
    subject: 'physics',
    classLevel: '11',
    title: 'Class 11 Physics · Mechanics & Thermodynamics',
    formulas: [
      { name: 'Scalar & Vector Products', expr: 'A · B = AB cos θ,  A x B = (AB sin θ) n̂', notes: 'Work = F · d, Torque = r x F' },
      { name: 'Centripetal Force & Acceleration', expr: 'ac = v² / r = r * ω²,  Fc = m*v² / r', notes: 'Directed radially inward' },
      { name: 'Bernoulli\'s Equation', expr: 'P + (1/2)*ρ*v² + ρ*g*h = Constant', notes: 'Conservation of energy for ideal streamline fluid flow' },
      { name: 'Carnot Engine Efficiency', expr: 'η = 1 - (T2 / T1) = (Q1 - Q2) / Q1', notes: 'T1 and T2 must be in Kelvin' }
    ]
  },
  // Class 11 Chemistry
  {
    subject: 'chemistry',
    classLevel: '11',
    title: 'Class 11 Chemistry · Physical Chemistry',
    formulas: [
      { name: 'Ideal Gas Law', expr: 'P * V = n * R * T', notes: 'R = 0.0821 dm³ atm K⁻¹ mol⁻¹ = 8.314 J K⁻¹ mol⁻¹' },
      { name: 'van der Waals Equation', expr: '(P + a*n² / V²) * (V - nb) = n * R * T', notes: 'Corrects for intermolecular attraction (a) and molecular volume (b)' },
      { name: 'Arrhenius Equation for Rate Constant', expr: 'k = A * exp(-Ea / (R * T))', notes: 'ln(k2/k1) = (Ea / R) * [1/T1 - 1/T2]' }
    ]
  },
  // Class 11 Computer Science
  {
    subject: 'cs',
    classLevel: '11',
    title: 'Class 11 Computer Science · Architecture & Data Comm',
    formulas: [
      { name: 'Shannon Capacity Theorem', expr: 'C = B * log2(1 + S/N)', notes: 'Maximum data rate over noisy channel in bps' },
      { name: 'Nyquist Bit Rate', expr: 'BitRate = 2 * Bandwidth * log2(L)', notes: 'L is number of signal levels in noiseless channel' },
      { name: 'Instruction Cycle Execution Time', expr: 'Execution Time = Instruction Count * CPI * Clock Cycle Time', notes: 'CPI = Cycles Per Instruction' }
    ]
  },

  // Class 12 Math
  {
    subject: 'math',
    classLevel: '12',
    title: 'Class 12 Math · Calculus Master Sheet',
    formulas: [
      { name: 'Product Rule (Derivatives)', expr: 'd/dx [u * v] = u*(dv/dx) + v*(du/dx)', notes: 'Quotient rule: [v*u\' - u*v\'] / v²' },
      { name: 'Chain Rule', expr: 'dy/dx = (dy/du) * (du/dx)', notes: 'Core engine of neural backpropagation' },
      { name: 'Integration by Parts', expr: '∫ u * v dx = u ∫ v dx - ∫ [u\' * (∫ v dx)] dx', notes: 'ILATE priority: Inverse, Log, Algebraic, Trig, Exp' },
      { name: 'Slope-Intercept Line', expr: 'y - y1 = m(x - x1),  m = -a/b for ax+by+c=0', notes: 'Perpendicular condition: m1 * m2 = -1' }
    ]
  },
  // Class 12 Physics
  {
    subject: 'physics',
    classLevel: '12',
    title: 'Class 12 Physics · Electromagnetism & Modern Physics',
    formulas: [
      { name: 'Gauss\'s Law Flux', expr: 'Φ = ∮ E · dA = Q_enclosed / ε₀', notes: 'Electric field of infinite sheet: E = σ / (2ε₀)' },
      { name: 'Ampere\'s Circuital Law', expr: '∮ B · dL = μ₀ * I_enclosed', notes: 'Magnetic field of solenoid: B = μ₀ * n * I' },
      { name: 'Faraday\'s Law of Electromagnetic Induction', expr: 'EMF (ε) = -N * (ΔΦ / Δt)', notes: 'Negative sign represents Lenz\'s Law opposition' },
      { name: 'Photoelectric Equation', expr: 'K.E._max = h * f - Φ_workfunction = e * V0', notes: 'h = Planck\'s constant = 6.63 x 10⁻³⁴ J s' }
    ]
  },
  // Class 12 Chemistry
  {
    subject: 'chemistry',
    classLevel: '12',
    title: 'Class 12 Chemistry · Organic Reactions & Transitions',
    formulas: [
      { name: 'Grignard Reagent Formation', expr: 'R-X + Mg (dry ether) -> R-Mg-X', notes: 'Reacts with formaldehyde to give primary alcohol, aldehydes for secondary, ketones for tertiary' },
      { name: 'Electrophilic Aromatic Substitution', expr: 'Benzene + E⁺ -> [Arenium Ion Intermediate] -> Substituted Benzene + H⁺', notes: 'Activating ortho/para directors vs deactivating meta directors' },
      { name: 'SN1 vs SN2 Kinetics', expr: 'SN1 Rate = k[Alkyl Halide] (2 steps, carbocation),  SN2 Rate = k[Alkyl Halide][Nu⁻] (1 step, backside attack)', notes: '3° favours SN1, 1° favours SN2' }
    ]
  },
  // Class 12 Computer Science
  {
    subject: 'cs',
    classLevel: '12',
    title: 'Class 12 Computer Science · Database & Advanced C',
    formulas: [
      { name: 'Database Normal Forms Progression', expr: 'Unnormalized -> 1NF (Atomic) -> 2NF (No Partial Dep) -> 3NF (No Transitive Dep)', notes: 'Ensures minimum anomaly and null redundancy' },
      { name: 'Pointer Dereference in C', expr: 'int *ptr = &var;  printf("%d", *ptr);', notes: '& is address-of operator, * is dereference operator' },
      { name: 'Pass by Reference (Pointers)', expr: 'void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }', notes: 'Caller syntax: swap(&x, &y)' }
    ]
  }
];
