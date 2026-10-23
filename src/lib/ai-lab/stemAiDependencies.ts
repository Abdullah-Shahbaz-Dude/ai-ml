export type NodeCategory = 
  | 'stem-physics' 
  | 'stem-math' 
  | 'stem-cs' 
  | 'stem-chem' 
  | 'ai-core' 
  | 'ai-vision' 
  | 'ai-nlp' 
  | 'ai-mlops';

export type NodeType = 'stem' | 'ai';

export interface ChapterNavigationTarget {
  chapterKey: string;
  meta: {
    classNumber: '9' | '10' | '11' | '12';
    subjectName: string;
    num: string;
    title: string;
    key: string;
  };
}

export interface LessonNavigationTarget {
  stageId: number;
  stageTitle: string;
  lesson: {
    num: string;
    title: string;
    desc: string;
    type: string;
    snippet?: string;
    topicId?: string;
  };
}

export interface NestedSubTopic {
  id: string;
  title: string;
  stemConcept: string; // Specific STEM concept involved
  aiApplication: string; // Real-world AI application
  formula?: string;
  exampleSnippet?: string;
}

export interface DependencyNode {
  id: string;
  name: string;
  shortName: string;
  type: NodeType;
  category: NodeCategory;
  categoryLabel: string;
  gradeOrStage: string;
  icon: string;
  summary: string;
  boardTextbookTopic?: string;
  curriculumObjective?: string;
  coreFormula?: string;
  aiApplication?: string;
  industryImpact: string;
  industrySystems?: string[];
  commonStudentTrap?: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced' | 'Frontier';
  tags: string[];
  specificStemConcepts: string[]; // List of specific STEM concepts
  realWorldAiApplications: string[]; // List of real-world AI applications
  subtopics: NestedSubTopic[]; // Nested sub-topics for drill-down
  chapterTarget?: ChapterNavigationTarget;
  lessonTarget?: LessonNavigationTarget;
  // D3 force simulation properties
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface DependencyLink {
  source: string | DependencyNode;
  target: string | DependencyNode;
  strength: number; // 1 to 3
  relationship: string;
  explanation: string;
  formulaBridge?: string;
  practicalExample: string;
  codeSnippet?: string;
  whyItMatters2026: string;
  interviewQuestion?: {
    question: string;
    answer: string;
  };
}

export const DEPENDENCY_NODES: DependencyNode[] = [
  // ==========================================
  // STEM FOUNDATIONS (9th - 12th Grade)
  // ==========================================
  {
    id: 'stem-matrix-det',
    name: 'Matrices & Determinants',
    shortName: 'Matrices',
    type: 'stem',
    category: 'stem-math',
    categoryLabel: 'Mathematics',
    gradeOrStage: 'Class 9 (Ch 1) & Class 11 (Ch 3)',
    icon: '📐',
    summary: 'Row-column rectangular arrays, matrix multiplication, inversion, and determinants for linear systems.',
    boardTextbookTopic: 'FBISE Class 9 Math Ch 1: Matrices and Cramer\'s Rule; Class 11 Math Ch 3: Matrices and Determinants.',
    curriculumObjective: 'Compute adjoint, determinant |A|, matrix inverse A⁻¹ = (1/|A|)·Adj(A), and solve simultaneous linear systems via Cramer\'s Rule.',
    coreFormula: 'C_{ij} = \\sum_{k=1}^n A_{ik} B_{kj}, \\quad A^{-1} = \\frac{1}{|A|} \\text{adj}(A)',
    industryImpact: 'Powers 100% of forward and backward passes in deep neural network layers across all GPUs.',
    industrySystems: ['Nvidia Hopper H100 Tensor Cores', 'PyTorch 2.5 torch.matmul', 'Google TPU v5e Matrix Units'],
    commonStudentTrap: 'Multiplying matrices element-wise instead of row-by-column, or attempting AB when columns of A ≠ rows of B.',
    difficulty: 'Foundation',
    tags: ['Linear Algebra', 'Multiplication', 'Inverse', 'Determinants'],
    specificStemConcepts: [
      'Order of a Matrix (m × n) and Rectangular Arrays (Class 9 Math Section 1.1)',
      'Row-by-Column Matrix Multiplication Condition: cols(A) == rows(B) (Section 1.4)',
      'Singular vs Non-Singular Matrices determined by |A| == 0 test (Section 1.5)',
      'Adjoint Adj(A) and Multiplicative Inverse A⁻¹ = (1/|A|)·Adj(A) (Section 1.5)',
      'Cramer\'s Rule and Matrix Inversion Method for simultaneous linear equations (Section 1.6)'
    ],
    realWorldAiApplications: [
      'Neural Layer Forward Pass: Computing Y = X·W^T + b across thousands of batch vectors',
      'Attention Key-Query Projections: Multiplying token representations by linear projection matrices',
      'Weight Inversion & Regularization: Solving Ridge regression and normal equations analytically',
      'GPU Tensor Core Acceleration: Hardware systolic arrays multiplying 16×16 matrices in 1 clock cycle'
    ],
    subtopics: [
      {
        id: 'sub-matrix-1',
        title: 'Matrix Dimensions & Vector Stacking',
        stemConcept: 'Matrix order (m × n), column vectors, row vectors, and rectangular array representation of linear equations.',
        aiApplication: 'Batching in neural networks: Stacking 64 prompt tokens into a (64 × 768) matrix for single-cycle GPU execution.',
        formula: 'X \\in \\mathbb{R}^{B \\times D}',
        exampleSnippet: 'X = torch.randn(64, 768) # 64 tokens, 768 features'
      },
      {
        id: 'sub-matrix-2',
        title: 'Row-Column Dot Multiplication',
        stemConcept: 'Sum of products of row elements of A with corresponding column elements of B.',
        aiApplication: 'Dense Linear Layer forward pass: Projecting token embeddings into hidden representations.',
        formula: 'Y_{ij} = \\sum_{k} X_{ik} W_{jk}',
        exampleSnippet: 'Y = torch.matmul(X, W.t())'
      },
      {
        id: 'sub-matrix-3',
        title: 'Determinants & Rank Invariance',
        stemConcept: 'Scalar volume scaling factor |A|; testing linear independence of coordinate basis vectors.',
        aiApplication: 'Preventing mode collapse in Normalizing Flows; ensuring reversible transformations in generative models.',
        formula: '|A| = ad - bc \\neq 0',
        exampleSnippet: 'det = torch.linalg.det(weight_matrix)'
      },
      {
        id: 'sub-matrix-4',
        title: 'Cramer\'s Rule & Linear Inversion',
        stemConcept: 'Solving linear systems x = |Ax|/|A| using determinant quotients.',
        aiApplication: 'Closed-form Ordinary Least Squares (OLS) regression: W = (X^T X)⁻¹ X^T Y.',
        formula: '\\mathbf{w} = (X^T X)^{-1} X^T \\mathbf{y}',
        exampleSnippet: 'w = torch.linalg.solve(X.t() @ X, X.t() @ y)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g9-math-ch1',
      meta: {
        classNumber: '9',
        subjectName: 'Mathematics',
        num: 'CHAPTER 01',
        title: 'Matrices & Determinants',
        key: 'g9-math-ch1'
      }
    }
  },
  {
    id: 'stem-vectors-dot',
    name: 'Vectors & Dot Products',
    shortName: 'Vectors',
    type: 'stem',
    category: 'stem-physics',
    categoryLabel: 'Physics',
    gradeOrStage: 'Class 11 Physics (Ch 2)',
    icon: '🧭',
    summary: 'Vector components in 2D/3D space, scalar dot product, magnitude, and directional projections.',
    boardTextbookTopic: 'FBISE Class 11 Physics Ch 2: Vectors and Equilibrium; Dot & Cross products.',
    curriculumObjective: 'Resolve vectors into rectangular components, compute scalar product A·B = |A||B|cosθ, and determine orthogonal projections.',
    coreFormula: '\\vec{A} \\cdot \\vec{B} = |\\vec{A}||\\vec{B}| \\cos\\theta = A_x B_x + A_y B_y + A_z B_z',
    industryImpact: 'Foundational metric for semantic similarity in vector databases and attention scoring in LLMs.',
    industrySystems: ['Pinecone Vector DB', 'OpenAI text-embedding-3-large', 'Transformer Multi-Head Attention'],
    commonStudentTrap: 'Confusing scalar dot product (produces a number) with cross product (produces a perpendicular vector).',
    difficulty: 'Foundation',
    tags: ['Dot Product', 'Projections', 'Cosine Similarity', 'Equilibrium'],
    specificStemConcepts: [
      'Rectangular Components of a Vector: Ax = A cosθ, Ay = A sinθ (Class 11 Physics Sec 2.2)',
      'Vector Magnitude: |A| = sqrt(Ax² + Ay² + Az²) (Sec 2.2)',
      'Scalar (Dot) Product: A·B = |A||B| cosθ = AxBx + AyBy + AzBz (Sec 2.3)',
      'Orthogonal Vector Condition: A·B = 0 when vectors are perpendicular (Sec 2.3)',
      'Direction Cosines and Unit Normal Projections (Sec 2.3)'
    ],
    realWorldAiApplications: [
      'Semantic Text Embeddings: Measuring query-to-document similarity in ChatGPT & Gemini',
      'Transformer Attention Scores: Query-Key alignment scores computed via dot products',
      'Vector Search Engines: Sub-millisecond similarity search across billions of document vectors',
      'Facial Recognition Verification: Verifying biometric vectors via cosine distance thresholds'
    ],
    subtopics: [
      {
        id: 'sub-vec-1',
        title: 'Scalar Dot Product & Cosine Metric',
        stemConcept: 'Projection of vector A onto vector B multiplied by magnitude of B: A·B = |A||B|cosθ.',
        aiApplication: 'Cosine similarity metric in RAG vector search: Measuring text relevance regardless of document length.',
        formula: '\\cos\\theta = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{\\|\\mathbf{u}\\| \\|\\mathbf{v}\\|}',
        exampleSnippet: 'sim = torch.cosine_similarity(query_emb, doc_emb)'
      },
      {
        id: 'sub-vec-2',
        title: 'Vector Normalization & Unit Vectors',
        stemConcept: 'Dividing a vector by its Euclidean norm to produce a direction unit vector |û| = 1.',
        aiApplication: 'L2 Normalization of embedding vectors so dot product directly equals cosine similarity.',
        formula: '\\hat{\\mathbf{u}} = \\frac{\\mathbf{u}}{\\sqrt{\\sum u_i^2}}',
        exampleSnippet: 'u_norm = F.normalize(u, p=2, dim=-1)'
      },
      {
        id: 'sub-vec-3',
        title: 'Orthogonality & Subspace Projections',
        stemConcept: 'Two vectors are orthogonal if their dot product equals zero (cos 90° = 0).',
        aiApplication: 'Gram-Schmidt orthogonalization and PCA: Removing redundant correlated features.',
        formula: '\\mathbf{u} \\cdot \\mathbf{v} = 0',
        exampleSnippet: 'is_orthogonal = torch.dot(u, v).abs() < 1e-6'
      }
    ],
    chapterTarget: {
      chapterKey: 'g11-phy-ch2',
      meta: {
        classNumber: '11',
        subjectName: 'Physics',
        num: 'CHAPTER 02',
        title: 'Vectors & Equilibrium',
        key: 'g11-phy-ch2'
      }
    }
  },
  {
    id: 'stem-differentiation-chain',
    name: 'Derivatives & Chain Rule',
    shortName: 'Calculus',
    type: 'stem',
    category: 'stem-math',
    categoryLabel: 'Mathematics',
    gradeOrStage: 'Class 12 Math (Ch 2)',
    icon: '📈',
    summary: 'Instantaneous rates of change, tangent slopes, and composite function derivative propagation.',
    boardTextbookTopic: 'FBISE Class 12 Math Ch 2: Differentiation, Product Rule, Quotient Rule, Chain Rule.',
    curriculumObjective: 'Apply the Chain Rule dy/dx = (dy/du)·(du/dx) to composite trigonometric, exponential, and algebraic functions.',
    coreFormula: '\\frac{dy}{dx} = \\lim_{\\Delta x \\to 0} \\frac{f(x+\\Delta x) - f(x)}{\\Delta x}, \\quad \\frac{df}{dx} = \\frac{df}{du} \\cdot \\frac{du}{dx}',
    industryImpact: 'The bedrock of backpropagation in PyTorch, JAX, and TensorFlow computational graphs.',
    industrySystems: ['PyTorch torch.autograd engine', 'JAX autodiff grad()', 'TensorFlow GradientTape'],
    commonStudentTrap: 'Forgetting to multiply by the inner function derivative when differentiating nested composite terms.',
    difficulty: 'Intermediate',
    tags: ['Calculus', 'Chain Rule', 'Slopes', 'Extrema'],
    specificStemConcepts: [
      'Derivative as Slope of Tangent Line: dy/dx = lim Δx->0 (f(x+Δx) - f(x))/Δx (Class 12 Math Sec 2.1)',
      'Power Rule: d(x^n)/dx = n x^(n-1) (Sec 2.3)',
      'Chain Rule for Composite Functions: dy/dx = (dy/du) · (du/dx) (Sec 2.4)',
      'Critical Points and Second Derivative Test for Minima/Maxima: d²y/dx² > 0 (Sec 2.9)',
      'Derivatives of Exponential & Logarithmic Functions: d(e^x)/dx = e^x, d(ln x)/dx = 1/x (Sec 2.6)'
    ],
    realWorldAiApplications: [
      'Reverse-Mode Backpropagation: Propagating loss gradients backwards through 100+ neural layers',
      'Activation Function Derivatives: Computing slopes for ReLU (1 if x>0), Sigmoid (σ(1-σ)), and GELU',
      'Loss Landscape Optimization: Finding parameter weights that minimize error function minima',
      'Physics-Informed Neural Networks (PINNs): Enforcing differential equations directly inside loss'
    ],
    subtopics: [
      {
        id: 'sub-diff-1',
        title: 'Composite Functions & The Chain Rule',
        stemConcept: 'Differentiating nested functions f(g(x)) by multiplying external derivative by internal derivative.',
        aiApplication: 'Backpropagation across sequential layers: dL/dW1 = (dL/dy) · (dy/dz) · (dz/dW1).',
        formula: '\\frac{\\partial \\mathcal{L}}{\\partial w_i} = \\frac{\\partial \\mathcal{L}}{\\partial a} \\cdot \\frac{\\partial a}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w_i}',
        exampleSnippet: 'loss.backward() # Computes chain rule across DAG'
      },
      {
        id: 'sub-diff-2',
        title: 'Tangent Slopes & Gradient Vectors',
        stemConcept: 'First derivative indicates slope direction; zero slope indicates stationary critical points.',
        aiApplication: 'Gradient descent direction: Stepping opposite to the gradient vector down the loss slope.',
        formula: '\\nabla f = \\left[ \\frac{\\partial f}{\\partial x_1}, \\dots, \\frac{\\partial f}{\\partial x_n} \\right]^T',
        exampleSnippet: 'weight.grad = torch.autograd.grad(loss, weight)[0]'
      },
      {
        id: 'sub-diff-3',
        title: 'Second Derivatives & Curvature (Hessian)',
        stemConcept: 'Second derivative d²y/dx² determines local concave vs convex curvature.',
        aiApplication: 'Second-order optimizers (Newton-Raphson, L-BFGS) that scale step size by curvature.',
        formula: 'H_{ij} = \\frac{\\partial^2 f}{\\partial x_i \\partial x_j}',
        exampleSnippet: 'hessian = torch.autograd.functional.hessian(loss_fn, w)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g12-math-ch2',
      meta: {
        classNumber: '12',
        subjectName: 'Mathematics',
        num: 'CHAPTER 02',
        title: 'Differentiation',
        key: 'g12-math-ch2'
      }
    }
  },
  {
    id: 'stem-kinematics-momentum',
    name: 'Kinematics & Momentum',
    shortName: 'Momentum',
    type: 'stem',
    category: 'stem-physics',
    categoryLabel: 'Physics',
    gradeOrStage: 'Class 9 (Ch 2,3) & Class 11 (Ch 3)',
    icon: '🚀',
    summary: 'Newton\'s laws of motion, velocity acceleration, mass inertia, and linear momentum conservation.',
    boardTextbookTopic: 'FBISE Class 9 Ch 2 & Class 11 Physics Ch 3: Motion and Force; Momentum p = mv.',
    curriculumObjective: 'Derive second law F = dp/dt = ma, analyze momentum conservation in elastic/inelastic collisions.',
    coreFormula: '\\vec{F} = \\frac{d\\vec{p}}{dt} = m\\vec{a}, \\quad \\vec{v} = \\vec{v}_0 + \\vec{a}t, \\quad \\vec{p} = m\\vec{v}',
    industryImpact: 'Directly translated into optimization algorithms (SGD with Momentum, Adam) to escape saddle points.',
    industrySystems: ['AdamW Optimizer in Llama 3', 'MuZero Reinforcement Learning', 'Robotics Trajectory Planning'],
    commonStudentTrap: 'Treating momentum as a scalar instead of a vector quantity with direction.',
    difficulty: 'Foundation',
    tags: ['Newton Laws', 'Velocity', 'Inertia', 'Acceleration'],
    specificStemConcepts: [
      'Inertia & Newton\'s First Law: Resistance of mass to change in velocity (Class 11 Physics Sec 3.2)',
      'Linear Momentum: p = mv (Sec 3.3)',
      'Force as Time-Rate of Change of Momentum: F = dp/dt = m(dv/dt) = ma (Sec 3.3)',
      'Law of Conservation of Linear Momentum: Initial momentum == Final momentum (Sec 3.5)',
      'Frictional Damping Forces: Opposing motion proportional to velocity (Sec 3.8)'
    ],
    realWorldAiApplications: [
      'SGD with Momentum: Accumulating past gradient velocity to smooth parameter trajectories',
      'AdamW Optimizer: First-moment velocity tracking (beta1 = 0.9) to bypass flat loss plateaus',
      'Physics Simulation Engines: Simulating rigid body dynamics in robotics training (Isaac Gym)',
      'Self-Driving Vehicle Kinematics: Predicting stopping distances using equations of motion'
    ],
    subtopics: [
      {
        id: 'sub-mom-1',
        title: 'Velocity Accumulation & Inertia',
        stemConcept: 'An object in motion retains velocity unless acted on by external unbalanced force.',
        aiApplication: 'Momentum parameter update: Carrying a fraction β of previous step direction.',
        formula: 'v_t = \\beta v_{t-1} + (1-\\beta) g_t',
        exampleSnippet: 'v = beta * v + (1 - beta) * grad'
      },
      {
        id: 'sub-mom-2',
        title: 'Damped Friction & Resistance',
        stemConcept: 'Opposing resistive drag force dissipating kinetic energy into thermal equilibrium.',
        aiApplication: 'Weight decay / L2 regularization: Gently decaying weight magnitude each epoch.',
        formula: 'w_{t+1} = (1 - \\lambda \\eta) w_t - \\eta v_t',
        exampleSnippet: 'param.data.mul_(1 - lr * weight_decay)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g9-phy-ch2',
      meta: {
        classNumber: '9',
        subjectName: 'Physics',
        num: 'CHAPTER 02',
        title: 'Kinematics & Motion',
        key: 'g9-phy-ch2'
      }
    }
  },
  {
    id: 'stem-probability-normal',
    name: 'Probability & Normal Distributions',
    shortName: 'Probability',
    type: 'stem',
    category: 'stem-math',
    categoryLabel: 'Mathematics',
    gradeOrStage: 'Class 10 & Class 11 Math (Ch 7)',
    icon: '🎲',
    summary: 'Sample spaces, permutations, combinations, Gaussian normal distribution curves, and variance.',
    boardTextbookTopic: 'FBISE Class 11 Math Ch 7: Permutations, Combinations & Probability.',
    curriculumObjective: 'Compute probabilities of mutually exclusive and independent events, and calculate mean and standard deviation.',
    coreFormula: 'P(A) = \\frac{n(A)}{n(S)}, \\quad f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}} e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}',
    industryImpact: 'Essential for token sampling, temperature scaling, Bayes classification, and diffusion noise models.',
    industrySystems: ['ChatGPT Top-p Nucleus Sampler', 'Stable Diffusion DDPM Scheduler', 'Gaussian Mixture Models'],
    commonStudentTrap: 'Assuming all probabilities are uniformly distributed, or adding probabilities that are not mutually exclusive.',
    difficulty: 'Intermediate',
    tags: ['Probability', 'Gaussian', 'Distribution', 'Variance'],
    specificStemConcepts: [
      'Sample Spaces & Event Sets: P(A) = n(A) / n(S) (Class 11 Math Sec 7.5)',
      'Addition Law for Mutually Exclusive Events: P(A ∪ B) = P(A) + P(B) (Sec 7.6)',
      'Mean (μ) and Variance (σ²) of Continuous Distributions',
      'Standard Normal Variable (Z-Score): Z = (X - μ) / σ',
      'The Gaussian Bell Curve: 68-95-99.7 Empirical Rule'
    ],
    realWorldAiApplications: [
      'Softmax Normalization: Converting arbitrary logits into a valid probability distribution summing to 1',
      'Diffusion Models (Stable Diffusion): Injecting and subtracting Gaussian noise N(0, I) at each timestep',
      'Batch Normalization: Centering mini-batch activations to mean 0 and variance 1',
      'Bayesian Neural Networks: Representing model weights as probability distributions over functions'
    ],
    subtopics: [
      {
        id: 'sub-prob-1',
        title: 'Partition Functions & Categorical Distributions',
        stemConcept: 'Total probability axiom: Sum of all mutually exclusive event probabilities must equal 1.',
        aiApplication: 'Softmax layer in LLMs: Dividing exponentiated logits by the partition sum.',
        formula: 'P(y_i) = \\frac{e^{z_i}}{\\sum_j e^{z_j}}, \\quad \\sum_i P(y_i) = 1',
        exampleSnippet: 'probs = torch.softmax(logits, dim=-1)'
      },
      {
        id: 'sub-prob-2',
        title: 'Gaussian Bell Curve & Standard Scores (Z-Score)',
        stemConcept: 'Normal distribution characterized by mean μ and dispersion standard deviation σ.',
        aiApplication: 'BatchNorm & LayerNorm: Subtracting batch mean and dividing by standard deviation.',
        formula: 'Z = \\frac{X - \\mu}{\\sigma}',
        exampleSnippet: 'norm_x = (x - x.mean()) / (x.std() + 1e-5)'
      },
      {
        id: 'sub-prob-3',
        title: 'Gaussian Noise Addition (Markov Chains)',
        stemConcept: 'Sum of independent Gaussian random variables yields another Gaussian variable.',
        aiApplication: 'Forward diffusion process: Corrupting clean image latent vectors with Gaussian noise.',
        formula: 'q(x_t | x_0) = \\mathcal{N}(x_t; \\sqrt{\\bar{\\alpha}_t}x_0, (1-\\bar{\\alpha}_t)I)',
        exampleSnippet: 'noisy_latents = sqrt_alpha * x + sqrt_one_minus_alpha * noise'
      }
    ],
    chapterTarget: {
      chapterKey: 'g11-math-ch7',
      meta: {
        classNumber: '11',
        subjectName: 'Mathematics',
        num: 'CHAPTER 07',
        title: 'Permutations, Combinations & Probability',
        key: 'g11-math-ch7'
      }
    }
  },
  {
    id: 'stem-boolean-logic',
    name: 'Boolean Logic & Digital Gates',
    shortName: 'Logic Gates',
    type: 'stem',
    category: 'stem-cs',
    categoryLabel: 'Computer Science',
    gradeOrStage: 'Class 9 & 11 CS (Ch 2/3)',
    icon: '💻',
    summary: 'AND, OR, NOT, XOR gates, truth tables, binary representation, and full adder arithmetic.',
    boardTextbookTopic: 'FBISE Class 9 & 11 Computer Science: Digital Logic Design and Binary Data Representation.',
    curriculumObjective: 'Construct truth tables for combinational logic circuits and design half/full binary adders.',
    coreFormula: 'A \\oplus B = (A \\cdot \\bar{B}) + (\\bar{A} \\cdot B), \\quad \\text{Sum} = A \\oplus B, \\quad \\text{C}_{out} = A \\cdot B',
    industryImpact: 'Forms the physical hardware ALU and Tensor Core systolic arrays that execute GPU matrix ops.',
    industrySystems: ['TSMC 3nm Transistor Logic', 'Nvidia Blackwell Tensor Cores', 'FPGA AI Accelerators'],
    commonStudentTrap: 'Confusing logical bitwise XOR with inclusive OR in multi-input truth table evaluations.',
    difficulty: 'Foundation',
    tags: ['Logic Gates', 'Binary', 'ALU', 'Hardware'],
    specificStemConcepts: [
      'Fundamental Logic Gates: AND, OR, NOT and their truth tables (Class 9 CS Sec 2.2)',
      'Derived Gates: NAND, NOR, XOR, XNOR (Class 11 CS Sec 3.2)',
      'Binary Half Adder and Full Adder circuit equations (Sec 3.4)',
      'Boolean Algebra Theorems (De Morgan\'s Laws): (A·B)\' = A\' + B\' (Sec 3.3)',
      'Binary Fixed-Point & Two\'s Complement Integer Representation (Sec 2.4)'
    ],
    realWorldAiApplications: [
      'Multiply-Accumulate (MAC) Units: Billions of XOR full adders executing GPU dot products',
      'Quantized INT4 / INT8 Inference: Fast bitwise operations on low-precision integer weights',
      'Attention Masking: Applying boolean binary masks (True/False) to prevent looking at future tokens',
      'BitNet 1-bit LLMs: Ternary weight models (-1, 0, +1) eliminating floating point multipliers'
    ],
    subtopics: [
      {
        id: 'sub-logic-1',
        title: 'Binary Adders & Systolic ALUs',
        stemConcept: 'Full adder combining XOR and AND gates to compute Sum and Carry bits.',
        aiApplication: 'Hardware Multiply-Accumulate (MAC) pipeline in Nvidia Tensor Cores.',
        formula: 'S = A \\oplus B \\oplus C_{in}, \\quad C_{out} = (A \\cdot B) + (C_{in} \\cdot (A \\oplus B))',
        exampleSnippet: 'c_out = (a & b) | (c_in & (a ^ b))'
      },
      {
        id: 'sub-logic-2',
        title: 'Boolean Masks & Causal Attention',
        stemConcept: 'Truth condition gating: Multiplying by 1 preserves signal; multiplying by 0 blocks it.',
        aiApplication: 'Causal triangular attention masks in GPT models to prevent looking at future tokens.',
        formula: 'M_{ij} = \\begin{cases} 0 & \\text{if } j \\le i \\\\ -\\infty & \\text{if } j > i \\end{cases}',
        exampleSnippet: 'scores = scores.masked_fill(mask == 0, -1e9)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g9-cs-ch2',
      meta: {
        classNumber: '9',
        subjectName: 'Computer Science',
        num: 'CHAPTER 02',
        title: 'Digital Logic & Binary Data',
        key: 'g9-cs-ch2'
      }
    }
  },
  {
    id: 'stem-pointers-memory',
    name: 'Memory Pointers & Array Strides',
    shortName: 'Memory & Arrays',
    type: 'stem',
    category: 'stem-cs',
    categoryLabel: 'Computer Science',
    gradeOrStage: 'Class 11 & 12 CS',
    icon: '💾',
    summary: 'Contiguous RAM allocation, pointer arithmetic, memory offsets, byte alignment, and cache hierarchy.',
    boardTextbookTopic: 'FBISE Class 11/12 Computer Science: Arrays, C/C++ Pointers, and Memory Allocation.',
    curriculumObjective: 'Understand 2D array row-major memory mapping, pointer dereferencing, and dynamic heap allocation.',
    coreFormula: '\\text{Address}(A[i][j]) = \\text{Base} + (i \\cdot \\text{cols} + j) \\times \\text{sizeof}(T)',
    industryImpact: 'Directly dictates GPU VRAM bandwidth, model quantization (INT8/FP4), and Triton kernel performance.',
    industrySystems: ['OpenAI Triton GPU Compiler', 'FlashAttention-3 Memory Layouts', 'CUDA Unified Memory'],
    commonStudentTrap: 'Creating memory leaks by losing pointer handles or causing buffer overruns with wrong strides.',
    difficulty: 'Intermediate',
    tags: ['Pointers', 'Caches', 'Strides', 'VRAM'],
    specificStemConcepts: [
      'Contiguous 1D Array Allocation in RAM (Class 11 CS Sec 4.1)',
      'Row-Major vs Column-Major 2D Memory Strides (Class 12 CS Sec 3.2)',
      'Pointer Dereferencing (*p) and Pointer Arithmetic (p + offset)',
      'Static Stack Memory vs Dynamic Heap Allocation (malloc / free)',
      'Memory Alignment and Byte Padding for CPU/GPU bus architectures'
    ],
    realWorldAiApplications: [
      'GPU VRAM Tensor Strides: Transposing matrices without copying data (torch.as_strided)',
      'FlashAttention IO-Aware Memory: Tiling matrix multiply chunks to fit in 256KB SRAM cache',
      'PagedAttention (vLLM): Virtual memory paging for KV-cache to serve 10x more concurrent users',
      'INT4 Packing: Storing two 4-bit weights inside a single 8-bit uint8 memory address'
    ],
    subtopics: [
      {
        id: 'sub-mem-1',
        title: 'Row-Major Memory Strides',
        stemConcept: 'Flattening 2D/3D grids into linear RAM addresses via stride offsets.',
        aiApplication: 'PyTorch tensor views: Reshaping tensors in O(1) time without reallocating VRAM.',
        formula: '\\text{Index} = i \\cdot s_0 + j \\cdot s_1 + k \\cdot s_2',
        exampleSnippet: 'tensor.view(b, -1) # Zero-copy stride reinterpretation'
      },
      {
        id: 'sub-mem-2',
        title: 'SRAM Cache Tiling (IO-Aware Computing)',
        stemConcept: 'Memory hierarchy: Fast L1/L2 cache vs slower high-capacity main memory.',
        aiApplication: 'FlashAttention: Tiling Q, K, V blocks into fast GPU SRAM to avoid HBM memory bottleneck.',
        formula: '\\text{Memory Bandwidth Speedup} = \\mathcal{O}\\left(\\frac{N^2 d}{M}\\right)',
        exampleSnippet: 'flash_attn_func(q, k, v) # Fused GPU SRAM kernel'
      }
    ],
    chapterTarget: {
      chapterKey: 'g11-cs-ch3',
      meta: {
        classNumber: '11',
        subjectName: 'Computer Science',
        num: 'CHAPTER 03',
        title: 'Pointers & Memory Architecture',
        key: 'g11-cs-ch3'
      }
    }
  },
  {
    id: 'stem-wave-fourier',
    name: 'Waves, Frequencies & Superposition',
    shortName: 'Waves',
    type: 'stem',
    category: 'stem-physics',
    categoryLabel: 'Physics',
    gradeOrStage: 'Class 11 Physics (Ch 8)',
    icon: '🌊',
    summary: 'Sinusoidal oscillations, wave interference, superposition, phase angles, and harmonic frequencies.',
    boardTextbookTopic: 'FBISE Class 11 Physics Ch 8: Waves, Periodic Motion, and Superposition.',
    curriculumObjective: 'Analyze sinusoidal wave equations y(x,t) = A sin(kx - ωt) and construct standing wave harmonics.',
    coreFormula: 'y(x,t) = A \\sin(kx - \\omega t + \\phi), \\quad \\omega = 2\\pi f = \\frac{2\\pi}{T}',
    industryImpact: 'Forms Rotary Position Embeddings (RoPE) and sinusoidal positional encodings in Transformer models.',
    industrySystems: ['Llama 3 RoPE Attention', 'Whisper Audio Spectrograms', 'Sun-o Music Generation'],
    commonStudentTrap: 'Confusing wave velocity v = fλ with transverse particle velocity dy/dt.',
    difficulty: 'Intermediate',
    tags: ['Sinusoids', 'Frequencies', 'Phase', 'Superposition'],
    specificStemConcepts: [
      'Sinusoidal Wave Equation: y(x,t) = A sin(2π(x/λ - t/T)) (Class 11 Physics Sec 8.2)',
      'Wave Parameters: Amplitude A, Wavelength λ, Frequency f, Angular Frequency ω = 2πf',
      'Principle of Superposition: Resultant displacement y = y1 + y2 (Sec 8.4)',
      'Phase Angle and Phase Difference Δφ (Sec 8.3)',
      'Fourier Harmonics: Any periodic signal decomposes into a sum of sines and cosines'
    ],
    realWorldAiApplications: [
      'Sinusoidal Positional Embeddings: Injecting sequence word order into permutation-invariant Transformers',
      'Audio AI (OpenAI Whisper): Decomposing raw microphone waveforms into Fourier spectrograms',
      'Rotary Position Embedding (RoPE): Rotating query/key vectors at geometric frequencies',
      'Speech Synthesis (ElevenLabs): Generating vocoder waveforms via reverse harmonic diffusion'
    ],
    subtopics: [
      {
        id: 'sub-wave-1',
        title: 'Sinusoidal Geometric Wavelengths',
        stemConcept: 'Encoding positions using a spectrum of geometric frequency bands from high to low.',
        aiApplication: 'Original Attention Is All You Need positional encodings across embedding channels.',
        formula: 'PE_{(pos, 2i)} = \\sin\\left(\\frac{pos}{10000^{2i/d}}\\right), \\quad PE_{(pos, 2i+1)} = \\cos\\left(\\frac{pos}{10000^{2i/d}}\\right)',
        exampleSnippet: 'pe[:, 0::2] = torch.sin(pos / (10000 ** (2*i / d)))'
      },
      {
        id: 'sub-wave-2',
        title: 'Waveform Phase Shift for Token Distances',
        stemConcept: 'Phase difference Δφ between two wave sources equals 2π (Δx / λ).',
        aiApplication: 'Relative position encoding in modern LLMs: Attention score decays with token distance phase difference.',
        formula: '\\Delta \\phi = m\\theta_i - n\\theta_i = (m - n)\\theta_i',
        exampleSnippet: 'relative_phase = (pos_q - pos_k) * freq'
      }
    ],
    chapterTarget: {
      chapterKey: 'g11-phy-ch8',
      meta: {
        classNumber: '11',
        subjectName: 'Physics',
        num: 'CHAPTER 08',
        title: 'Waves, Oscillations & Superposition',
        key: 'g11-phy-ch8'
      }
    }
  },
  {
    id: 'stem-coulomb-pot',
    name: 'Electrostatics & Potential Wells',
    shortName: 'Potential Fields',
    type: 'stem',
    category: 'stem-physics',
    categoryLabel: 'Physics',
    gradeOrStage: 'Class 12 Physics (Ch 12)',
    icon: '⚡',
    summary: 'Coulomb\'s law, electric field intensity, scalar potential fields, and conservative force equilibria.',
    boardTextbookTopic: 'FBISE Class 12 Physics Ch 12: Electrostatics and Electric Potential.',
    curriculumObjective: 'Derive relation E = -dV/dr, calculate electric potential due to point charges, and find potential energy.',
    coreFormula: '\\vec{E} = -\\nabla V, \\quad U = \\frac{1}{4\\pi \\epsilon_0} \\frac{q_1 q_2}{r}',
    industryImpact: 'Physical intuition for non-convex loss function topology and attractor basins in optimization.',
    industrySystems: ['Energy-Based Models (LeCun EBM)', 'Diffusion Score Matching', 'PINNs (Physics-Informed NNs)'],
    commonStudentTrap: 'Assuming electric potential is a vector instead of a scalar quantity.',
    difficulty: 'Intermediate',
    tags: ['Potential', 'Gradient', 'Energy Wells', 'Forces'],
    specificStemConcepts: [
      'Coulomb\'s Inverse Square Law: F = (1/4πε₀) · (q1·q2 / r²) (Class 12 Physics Sec 12.1)',
      'Electric Field Intensity as Negative Potential Gradient: E = -dV/dr (Sec 12.4)',
      'Conservative Force Fields and Scalar Potential Energy U (Sec 12.5)',
      'Equipotential Surfaces where Work Done dW = 0 (Sec 12.6)',
      'Potential Wells and Stable vs Unstable Equilibrium Points'
    ],
    realWorldAiApplications: [
      'Energy-Based Models (EBMs): Assigning low energy values to valid images and high energy to anomalies',
      'Score-Based Generative Diffusion: Moving noisy particles along the gradient of log data density ∇_x log p(x)',
      'Physics-Informed Neural Networks (PINNs): Solving Poisson and Helmholtz field equations',
      'Loss Surface Basin Modeling: Identifying wide flat minima that generalize well to unseen test data'
    ],
    subtopics: [
      {
        id: 'sub-pot-1',
        title: 'Force as Negative Potential Gradient',
        stemConcept: 'An electric charge moves spontaneously from high potential to low potential: F = -∇V.',
        aiApplication: 'Gradient descent: Model parameters step down the negative gradient of the scalar loss surface.',
        formula: '\\mathbf{F} = -\\nabla U \\iff \\Delta \\mathbf{w} = -\\eta \\nabla \\mathcal{L}(\\mathbf{w})',
        exampleSnippet: 'w.data -= lr * loss.grad # Force step down potential'
      },
      {
        id: 'sub-pot-2',
        title: 'Energy Wells & Basin Attractors',
        stemConcept: 'Stable equilibrium occurs at local potential energy minima where net force equals zero.',
        aiApplication: 'Hopfield networks & associative memory: Memories are stored as energy minimum attractors.',
        formula: 'E(\\mathbf{x}) = -\\frac{1}{2} \\mathbf{x}^T \\mathbf{W} \\mathbf{x}',
        exampleSnippet: 'energy = -0.5 * (x @ W @ x.t())'
      }
    ],
    chapterTarget: {
      chapterKey: 'g12-phy-ch12',
      meta: {
        classNumber: '12',
        subjectName: 'Physics',
        num: 'CHAPTER 12',
        title: 'Electrostatics & Electric Fields',
        key: 'g12-phy-ch12'
      }
    }
  },
  {
    id: 'stem-chem-stoichiometry',
    name: 'Chemical Kinetics & Bonds',
    shortName: 'Molecules',
    type: 'stem',
    category: 'stem-chem',
    categoryLabel: 'Chemistry',
    gradeOrStage: 'Class 11 Chem (Ch 6 & 11)',
    icon: '🧪',
    summary: 'Covalent spatial bonding, reaction kinetics, activation energy barriers, and molecular geometries.',
    boardTextbookTopic: 'FBISE Class 11 Chemistry Ch 6: Chemical Bonding (VSEPR); Ch 11: Reaction Kinetics.',
    curriculumObjective: 'Predict molecular geometry with VSEPR theory and calculate activation energy using the Arrhenius equation.',
    coreFormula: 'k = A e^{-\\frac{E_a}{RT}}, \\quad \\text{Rate} = k [A]^m [B]^n',
    industryImpact: 'Modeled via Graph Neural Networks (GNNs) for automated drug discovery and chemical property synthesis.',
    industrySystems: ['DeepMind AlphaFold 3', 'Schrödinger Molecular AI', 'MIT DiffDock'],
    commonStudentTrap: 'Confusing reaction molecularity (theoretical) with reaction order (empirically determined).',
    difficulty: 'Intermediate',
    tags: ['Molecules', 'Bonds', 'Reaction Rates', 'GNN'],
    specificStemConcepts: [
      'Covalent Bonds & Electron Sharing (Class 11 Chem Sec 6.2)',
      'VSEPR Theory: Spatial bond angles (109.5° tetrahedral, 120° planar) (Sec 6.4)',
      'Chemical Reaction Rates and Rate Laws: Rate = k [A]^m [B]^n (Class 11 Chem Sec 11.2)',
      'Arrhenius Equation: Temperature dependence and activation energy barrier Ea (Sec 11.5)',
      'Molecular Polarity and Dipole Moments (Sec 6.5)'
    ],
    realWorldAiApplications: [
      'AlphaFold 3 Protein Prediction: Modeling amino acid backbone dihedral angles and hydrogen bonds',
      'De Novo Drug Discovery: Designing novel candidate molecules with high target binding affinity',
      'Reaction Yield Prediction: Machine learning models predicting chemical synthetic pathways',
      'Material Science AI: Discovering novel solid-state battery electrolytes and solar perovskites'
    ],
    subtopics: [
      {
        id: 'sub-chem-1',
        title: 'Molecular Topology as Graphs',
        stemConcept: 'Atoms represent vertices; covalent bonds represent directed chemical edges with valence orders.',
        aiApplication: 'Molecular Graph Neural Networks (GNNs): Atoms are node embeddings; bonds are edge feature tensors.',
        formula: 'G = (V, E), \\quad v_i \\in \\mathbb{R}^{d_v}, \\quad e_{ij} \\in \\mathbb{R}^{d_e}',
        exampleSnippet: 'data = torch_geometric.data.Data(x=atom_feats, edge_index=bonds)'
      },
      {
        id: 'sub-chem-2',
        title: 'Activation Energy & Thermal Annealing',
        stemConcept: 'Molecules must overcome activation energy barrier Ea to transition into product states.',
        aiApplication: 'Simulated annealing & temperature sampling: Higher temperature enables jumping over energy barriers.',
        formula: 'k = A \\exp\\left(-\\frac{E_a}{k_B T}\\right)',
        exampleSnippet: 'accept_prob = torch.exp(-delta_energy / temperature)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g11-chem-ch6',
      meta: {
        classNumber: '11',
        subjectName: 'Chemistry',
        num: 'CHAPTER 06',
        title: 'Chemical Bonding & Molecular Shapes',
        key: 'g11-chem-ch6'
      }
    }
  },
  {
    id: 'stem-quadratic-opt',
    name: 'Quadratic Curves & Extrema',
    shortName: 'Parabolic Curves',
    type: 'stem',
    category: 'stem-math',
    categoryLabel: 'Mathematics',
    gradeOrStage: 'Class 10 & 11 Math (Ch 4)',
    icon: '📊',
    summary: 'Parabolas, discriminant roots, completing the square, and quadratic function vertex extrema.',
    boardTextbookTopic: 'FBISE Class 10 Math Ch 1; Class 11 Math Ch 4: Quadratic Equations & Roots.',
    curriculumObjective: 'Determine the nature of roots using discriminant b² - 4ac, find parabola vertex (-b/2a, -D/4a).',
    coreFormula: 'f(x) = ax^2 + bx + c, \\quad x_{\\text{vertex}} = -\\frac{b}{2a}, \\quad D = b^2 - 4ac',
    industryImpact: 'Basis for Mean Squared Error (MSE) convex loss parabolas and second-order Taylor approximations.',
    industrySystems: ['Linear Regression Optimizers', 'L-BFGS Second-Order Solvers', 'Kalman Filter Tracking'],
    commonStudentTrap: 'Assuming a quadratic function has no real roots when the vertex touches the x-axis (it has two equal real roots).',
    difficulty: 'Foundation',
    tags: ['Parabola', 'Extrema', 'Convexity', 'Discriminant'],
    specificStemConcepts: [
      'Standard Quadratic Form: ax² + bx + c = 0 (Class 10 Math Sec 1.1)',
      'Completing the Square: Transforming to vertex form a(x - h)² + k (Sec 1.2)',
      'Parabolic Symmetry & Vertex Minimum: x_min = -b / 2a (Class 11 Math Sec 4.1)',
      'Discriminant D = b² - 4ac indicating nature of roots (Sec 4.3)',
      'Second-Order Taylor Series Quadratic Approximation around local points'
    ],
    realWorldAiApplications: [
      'Mean Squared Error (MSE) Loss: Convex quadratic loss function with exactly one global minimum',
      'Learning Rate Calibration: Approximating loss bowl curvature to choose optimal step size η = 1/a',
      'Second-Order Optimization: Newton-Raphson quadratic steps Δw = -H⁻¹ g',
      'Support Vector Machines (SVM): Quadratic programming optimization with convex duality'
    ],
    subtopics: [
      {
        id: 'sub-quad-1',
        title: 'Convex Parabolic Loss Bowls',
        stemConcept: 'Parabola opening upwards (a > 0) has a unique guaranteed global minimum at its vertex.',
        aiApplication: 'MSE Loss in linear models: No saddle points or local traps; gradient descent is guaranteed to converge.',
        formula: '\\mathcal{L}(w) = \\frac{1}{2N} \\sum_{i=1}^N (y_i - w x_i)^2',
        exampleSnippet: 'loss = F.mse_loss(preds, targets)'
      },
      {
        id: 'sub-quad-2',
        title: 'Optimal Step Size from Vertex Curvature',
        stemConcept: 'Vertex minimum can be reached in 1 step if second derivative coefficient a is known: x* = x - (f\'(x) / 2a).',
        aiApplication: 'Newton\'s optimization method: Solving step size exactly when loss is approximately quadratic.',
        formula: '\\Delta w = -\\frac{f\'(w)}{f\'\'(w)} = -\\frac{g}{H}',
        exampleSnippet: 'step = -grad / (hessian + 1e-4)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g10-math-ch1',
      meta: {
        classNumber: '10',
        subjectName: 'Mathematics',
        num: 'CHAPTER 01',
        title: 'Quadratic Equations & Extrema',
        key: 'g10-math-ch1'
      }
    }
  },
  {
    id: 'stem-complex-numbers',
    name: 'Complex Numbers & Polar Rotation',
    shortName: 'Complex Math',
    type: 'stem',
    category: 'stem-math',
    categoryLabel: 'Mathematics',
    gradeOrStage: 'Class 11 Math (Ch 1)',
    icon: '🔄',
    summary: 'Imaginary unit i, complex plane Argand diagram, Euler\'s formula e^(iθ) = cosθ + i sinθ, and 2D rotations.',
    boardTextbookTopic: 'FBISE Class 11 Math Ch 1: Number Systems & Complex Numbers; De Moivre\'s Theorem.',
    curriculumObjective: 'Convert complex numbers from rectangular (a + bi) to polar form r(cosθ + i sinθ) and perform rotations.',
    coreFormula: 'z = r e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta), \\quad z_1 z_2 = r_1 r_2 e^{i(\\theta_1 + \\theta_2)}',
    industryImpact: 'Direct mathematical engine for Rotary Position Embedding (RoPE) in Llama 3, Gemini, and Mistral.',
    industrySystems: ['Meta Llama 3 RoPE Kernels', 'Signal Processing DSP', 'Quantum Circuit Simulation'],
    commonStudentTrap: 'Assuming i² = 1 instead of -1, or misidentifying argument angle θ in quadrants 2, 3, or 4.',
    difficulty: 'Intermediate',
    tags: ['Complex Numbers', 'Argand Plane', 'Euler Formula', 'Rotations'],
    specificStemConcepts: [
      'Imaginary Unit: i = √(-1), i² = -1, i³ = -i, i⁴ = 1 (Class 11 Math Sec 1.2)',
      'Argand Diagram: Real axis (x) and Imaginary axis (y) representing 2D plane (Sec 1.3)',
      'Modulus |z| = √(a² + b²) and Argument θ = arctan(b/a) (Sec 1.3)',
      'Polar Form: z = r (cosθ + i sinθ) = r e^(iθ) (Sec 1.4)',
      'Multiplication in Polar Form as Angle Addition: Rotates point in 2D space by θ (Sec 1.4)'
    ],
    realWorldAiApplications: [
      'Rotary Position Embedding (RoPE): Multiplying query and key 2D vectors by e^(i m θ) in Llama 3',
      'Relative Position Invariance: Inner product depends only on relative token distance m - n',
      'Fourier Neural Operators (FNOs): Solving partial differential equations in complex frequency space',
      'Quantum Machine Learning: Complex Hilbert state vector rotations on qubit registers'
    ],
    subtopics: [
      {
        id: 'sub-comp-1',
        title: 'Euler\'s Formula & 2D Rotation Matrices',
        stemConcept: 'Multiplying by e^(iθ) rotates any vector in the complex 2D plane by angle θ without scaling.',
        aiApplication: 'RoPE rotation matrix applied to 2D channel pairs of query and key embeddings in transformers.',
        formula: 'R_\\theta = \\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}',
        exampleSnippet: 'x_rot = torch.view_as_complex(x) * freqs_cis'
      },
      {
        id: 'sub-comp-2',
        title: 'Relative Distance by Complex Conjugate',
        stemConcept: 'Dot product of complex numbers z1* · z2 evaluates to r1 r2 e^(i(θ2 - θ1)).',
        aiApplication: 'Ensuring attention score q_m^T k_n depends exclusively on relative token distance (m - n).',
        formula: '\\langle \\mathbf{R}_m \\mathbf{q}, \\mathbf{R}_n \\mathbf{k} \\rangle = g(\\mathbf{q}, \\mathbf{k}, m - n)',
        exampleSnippet: 'attn_score = (q_rot * k_rot.conj()).real.sum(-1)'
      }
    ],
    chapterTarget: {
      chapterKey: 'g11-math-ch7',
      meta: {
        classNumber: '11',
        subjectName: 'Mathematics',
        num: 'CHAPTER 07',
        title: 'Number Systems & Complex Numbers',
        key: 'g11-math-ch7'
      }
    }
  },

  // ==========================================
  // AI / ML CAREER TRACK APPLICATIONS
  // ==========================================
  {
    id: 'ai-tensors-gpu',
    name: 'Tensor Algebra & GPU Kernels',
    shortName: 'Tensors',
    type: 'ai',
    category: 'ai-core',
    categoryLabel: 'AI / ML Core',
    gradeOrStage: 'Stage 1: Math & Tensors',
    icon: '🧠',
    summary: 'Multi-dimensional arrays (tensors), broadcasting semantics, vectorized batching, and CUDA execution.',
    aiApplication: 'PyTorch torch.Tensor operations with parallelized GPU hardware acceleration.',
    coreFormula: 'Y = X W^T + b, \\quad X \\in \\mathbb{R}^{B \\times D_{in}}, \\; W \\in \\mathbb{R}^{D_{out} \\times D_{in}}',
    industryImpact: 'Enables real-time inference and training of 100B+ parameter deep learning models.',
    industrySystems: ['PyTorch 2.5 torch.compile', 'Nvidia cuBLAS', 'Google XLA Compiler'],
    commonStudentTrap: 'Performing Python for-loops over tensor elements instead of vectorized matrix operations.',
    difficulty: 'Intermediate',
    tags: ['PyTorch', 'GPU', 'Broadcasting', 'Tensors'],
    specificStemConcepts: [
      'Generalization of Class 9 2D Matrices to N-Dimensional Tensors',
      'Cartesian Product Indexing across multi-dimensional coordinate spaces',
      'Row-major contiguous memory indexing from Class 11 Computer Science',
      'Scalar and matrix broadcasting rules across trailing dimensions'
    ],
    realWorldAiApplications: [
      'Mini-Batch Processing: Processing 64 conversational prompts simultaneously on a GPU',
      'PyTorch Dynamic Execution: Building computation graphs on the fly with GPU kernels',
      'TensorRT Inference Acceleration: Fusing matrix multiply and activation layers into 1 kernel',
      'Distributed Tensor Parallelism: Sharding large weight matrices across 8 H100 GPUs (Megatron-LM)'
    ],
    subtopics: [
      {
        id: 'sub-aiten-1',
        title: 'Tensor Shapes & Broadcasting Semantics',
        stemConcept: 'Alignment of matching matrix dimensions and automatic singleton dimension expansion.',
        aiApplication: 'Adding bias vectors (1 × D) to batch matrices (B × D) without data copying.',
        formula: '(B, 1, D) + (1, S, D) \\to (B, S, D)',
        exampleSnippet: 'broadcasted = x + bias.unsqueeze(0)'
      },
      {
        id: 'sub-aiten-2',
        title: 'GPU Contiguity & Memory Layouts',
        stemConcept: 'Linear memory addressing: Storing multidimensional grids in 1D memory buffers.',
        aiApplication: 'Eliminating GPU memory copy overhead during matrix transposition.',
        formula: '\\text{Contiguous} \\iff \\text{stride}[i] = \\prod_{j=i+1}^{d-1} \\text{shape}[j]',
        exampleSnippet: 'x = x.contiguous().view(-1, 768)'
      }
    ],
    lessonTarget: {
      stageId: 1,
      stageTitle: 'Mathematics & Optimization for AI',
      lesson: {
        num: '1.1',
        title: 'Vector Spaces, Matrices & Tensor Operations in PyTorch',
        desc: 'Vectorized tensor operations, broadcasting semantics, and GPU memory layouts.',
        type: 'Core Mathematical Module',
        snippet: 'torch.matmul(X, W.t())',
        topicId: 'math-01'
      }
    }
  },
  {
    id: 'ai-gradient-descent',
    name: 'Gradient Descent & Autograd',
    shortName: 'Backprop',
    type: 'ai',
    category: 'ai-core',
    categoryLabel: 'AI / ML Core',
    gradeOrStage: 'Stage 1 & Stage 4: Deep Learning',
    icon: '⚡',
    summary: 'Automated reverse-mode differentiation that computes loss gradients with respect to every weight.',
    aiApplication: 'PyTorch loss.backward() and torch.autograd dynamic directed acyclic graphs (DAG).',
    coreFormula: '\\theta_{t+1} = \\theta_t - \\eta \\nabla_{\\theta} \\mathcal{L}(\\theta_t)',
    industryImpact: 'Universal learning engine for every neural network from basic linear models to GPT-4.',
    industrySystems: ['PyTorch Autograd Engine', 'JAX Dynamic Gradients', 'Megatron-LM Distributed Backprop'],
    commonStudentTrap: 'Forgetting optimizer.zero_grad() before loss.backward(), which causes gradients to accumulate infinitely.',
    difficulty: 'Advanced',
    tags: ['Autograd', 'Optimization', 'Loss Slopes', 'Chain Rule'],
    specificStemConcepts: [
      'Partial Derivatives from Class 12 Calculus: ∂L/∂w_i holding other parameters constant',
      'Vector Chain Rule: Propagating derivatives across composite functions',
      'Tangent Gradient Vector pointing along steepest rate of ascent',
      'Negative Gradient Direction pointing toward local loss minimum'
    ],
    realWorldAiApplications: [
      'End-to-End Deep Learning: Updating billions of neural parameters across all modern models',
      'Reinforcement Learning (PPO): Policy gradient steps optimizing reward functions in robotics',
      'Generative Adversarial Networks (GANs): Alternating gradient descent between generator & discriminator',
      'LoRA Fine-Tuning: Computing gradients only for low-rank adapter matrices to save VRAM'
    ],
    subtopics: [
      {
        id: 'sub-aigrad-1',
        title: 'Dynamic Computational Graphs (DAGs)',
        stemConcept: 'Tracking dependencies of nested composite functions from inputs to output scalar.',
        aiApplication: 'Reverse-mode autodiff: Accumulating gradients backwards from loss in PyTorch.',
        formula: '\\frac{\\partial \\mathcal{L}}{\\partial x} = \\sum_{y \\in \\text{children}(x)} \\frac{\\partial \\mathcal{L}}{\\partial y} \\frac{\\partial y}{\\partial x}',
        exampleSnippet: 'loss.backward() # Walks DAG in reverse topological order'
      },
      {
        id: 'sub-aigrad-2',
        title: 'Learning Rate & Step Size Schedules',
        stemConcept: 'Tangent slope gives direction; step size η determines step magnitude along slope.',
        aiApplication: 'Cosine learning rate warmup and decay schedules preventing gradient blowup.',
        formula: '\\eta_t = \\eta_{\\min} + \\frac{1}{2}(\\eta_{\\max} - \\eta_{\\min})\\left(1 + \\cos\\frac{t\\pi}{T}\\right)',
        exampleSnippet: 'scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=100)'
      }
    ],
    lessonTarget: {
      stageId: 1,
      stageTitle: 'Mathematics & Optimization for AI',
      lesson: {
        num: '1.2',
        title: 'Multivariable Calculus, Jacobians & Computational Autograd',
        desc: 'Reverse-mode automatic differentiation, gradient descent, and loss landscapes.',
        type: 'Core Mathematical Module',
        snippet: 'loss.backward()',
        topicId: 'math-02'
      }
    }
  },
  {
    id: 'ai-attention-transformers',
    name: 'Self-Attention & Transformers',
    shortName: 'Self-Attention',
    type: 'ai',
    category: 'ai-nlp',
    categoryLabel: 'NLP & LLMs',
    gradeOrStage: 'Stage 4: Deep Learning & LLMs',
    icon: '✨',
    summary: 'Scaled dot-product token routing that models contextual relationships across arbitrary sequence lengths.',
    aiApplication: 'The foundational architectural block powering Gemini, ChatGPT, Claude, and Llama.',
    coreFormula: '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V',
    industryImpact: 'Transformed natural language processing, computer vision, and multimodal artificial intelligence.',
    industrySystems: ['Google Gemini Multimodal', 'OpenAI GPT-4o', 'Anthropic Claude 3.5 Sonnet'],
    commonStudentTrap: 'Assuming attention score complexity is linear O(N) when vanilla full attention scales quadratically O(N²).',
    difficulty: 'Advanced',
    tags: ['Transformer', 'LLMs', 'Dot Product', 'Softmax'],
    specificStemConcepts: [
      'Vector Dot Product from Class 11 Physics as a measure of semantic alignment',
      'Matrix Multiplication from Class 9 Math to project tokens into Query, Key, Value spaces',
      'Normalizing Probability Functions summing to 1 from Class 11 Probability',
      'Square Root Normalization factor √(d_k) to control dot product variance'
    ],
    realWorldAiApplications: [
      'Large Language Models (LLMs): Generating coherent text by attending to previous tokens',
      'Vision Transformers (ViT): Treating 16×16 image patches as tokens for image classification',
      'Code Completion: Linking function definitions with variable usages across 10,000 lines',
      'Speech Recognition: Aligning acoustic audio frames with transcript phonemes'
    ],
    subtopics: [
      {
        id: 'sub-aiatt-1',
        title: 'Query, Key, Value Projections',
        stemConcept: 'Linear transformation of coordinates using learned matrix multipliers.',
        aiApplication: 'Projecting each token into what it searches for (Q), what it offers (K), and content (V).',
        formula: 'Q = X W_Q, \\quad K = X W_K, \\quad V = X W_V',
        exampleSnippet: 'q = self.q_proj(x); k = self.k_proj(x); v = self.v_proj(x)'
      },
      {
        id: 'sub-aiatt-2',
        title: 'Scaled Dot-Product Matrix Scoring',
        stemConcept: 'Evaluating alignment matrix Q·K^T scaled by inverse square root dimension.',
        aiApplication: 'Computing attention matrix representing how strongly token i attends to token j.',
        formula: 'A = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right)',
        exampleSnippet: 'attn = F.softmax((q @ k.transpose(-2, -1)) / (d_k ** 0.5), dim=-1)'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.3',
        title: 'Scaled Dot-Product Self-Attention & Transformer Architecture',
        desc: 'Query, Key, Value projections, multi-head routing, and attention mask matrices.',
        type: 'Advanced AI Architecture',
        snippet: 'F.scaled_dot_product_attention(Q, K, V)',
        topicId: 'dl-transformers'
      }
    }
  },
  {
    id: 'ai-embeddings-rag',
    name: 'Vector Embeddings & RAG Search',
    shortName: 'RAG & Embeddings',
    type: 'ai',
    category: 'ai-nlp',
    categoryLabel: 'NLP & LLMs',
    gradeOrStage: 'Stage 2 & Stage 5: Production MLOps',
    icon: '📚',
    summary: 'High-dimensional semantic vector spaces paired with cosine distance k-nearest neighbor retrieval.',
    aiApplication: 'Retrieval-Augmented Generation (RAG) pipelines in enterprise search (Chroma, Pinecone, Qdrant).',
    coreFormula: '\\text{sim}(u, v) = \\frac{u \\cdot v}{\\|u\\|_2 \\|v\\|_2} = \\frac{\\sum_{i} u_i v_i}{\\sqrt{\\sum u_i^2}\\sqrt{\\sum v_i^2}}',
    industryImpact: 'Grounds generative LLMs in private documents without hallucination or costly re-training.',
    industrySystems: ['Pinecone Vector DB', 'Milvus / Qdrant Distributed Search', 'Cohere Rerank v3'],
    commonStudentTrap: 'Retrieving too many irrelevant chunks, which exceeds LLM context windows and dilutes answer accuracy.',
    difficulty: 'Intermediate',
    tags: ['Cosine Similarity', 'RAG', 'Vector DB', 'Retrieval'],
    specificStemConcepts: [
      'Unit Vector Normalization: u / |u| from Class 11 Physics',
      'Cosine Metric between high-dimensional spatial coordinates',
      'Euclidean Distance metrics in N-dimensional space: d = sqrt(sum (x_i - y_i)²)',
      'High-dimensional hyper-planes and spatial clustering'
    ],
    realWorldAiApplications: [
      'Enterprise Document Chat: Answering queries grounded in company PDF handbooks without hallucination',
      'Semantic Search Engines: Matching user intent instead of exact keyword spelling',
      'Recommendation Systems: Matching user preference vectors with movie/product vectors (Spotify, Netflix)',
      'Cross-Lingual Information Retrieval: Finding Urdu answers to English queries via shared vector space'
    ],
    subtopics: [
      {
        id: 'sub-airag-1',
        title: 'Semantic Vector Embedding Spaces',
        stemConcept: 'Mapping symbolic entities into dense continuous coordinate vectors.',
        aiApplication: 'Generating 1536-dimensional vectors where semantically similar text clusters close together.',
        formula: 'f: \\text{Text} \\to \\mathbb{R}^{1536}',
        exampleSnippet: 'emb = embedding_model.encode("Class 9 Matrices")'
      },
      {
        id: 'sub-airag-2',
        title: 'k-Nearest Neighbors (kNN) Indexing',
        stemConcept: 'Sorting spatial distance metrics to find the top k closest vectors to a query coordinate.',
        aiApplication: 'HNSW (Hierarchical Navigable Small World) graphs for sub-5ms vector search over millions of items.',
        formula: '\\arg\\max_{d_i \\in \\mathcal{D}} \\cos(\\mathbf{q}, \\mathbf{d}_i)',
        exampleSnippet: 'results = vector_db.query(vector=query_emb, top_k=5)'
      }
    ],
    lessonTarget: {
      stageId: 5,
      stageTitle: 'Production MLOps & Applied Systems',
      lesson: {
        num: '5.2',
        title: 'Retrieval-Augmented Generation (RAG) & Vector Database Search',
        desc: 'Cosine distance kNN indexing, document chunking, and embedding pipelines.',
        type: 'Applied AI Pipeline',
        snippet: 'F.cosine_similarity(query_emb, doc_emb)',
        topicId: 'ops-rag'
      }
    }
  },
  {
    id: 'ai-conv-vision',
    name: '2D Convolutions & Vision Feature Maps',
    shortName: 'CNN Vision',
    type: 'ai',
    category: 'ai-vision',
    categoryLabel: 'Computer Vision',
    gradeOrStage: 'Stage 4: Deep Learning',
    icon: '👁️',
    summary: 'Learnable spatial filter kernels sliding across pixel matrices to extract edges, textures, and objects.',
    aiApplication: 'Convolutional Neural Networks (ResNet, YOLO, EfficientNet) for medical scans and autonomous driving.',
    coreFormula: 'S(i,j) = (I * K)(i,j) = \\sum_m \\sum_n I(i-m, j-n) K(m,n)',
    industryImpact: 'Drives autonomous vehicle perception, satellite image segmentation, and medical diagnostic scanning.',
    industrySystems: ['Tesla Full Self-Driving Vision', 'YOLOv10 Real-Time Detection', 'Pathology Diagnostic AI'],
    commonStudentTrap: 'Not padding the input image borders, causing spatial dimensions to shrink prematurely before deep layers.',
    difficulty: 'Intermediate',
    tags: ['CNN', 'Kernels', 'Filters', 'Computer Vision'],
    specificStemConcepts: [
      '2D Discrete Matrix Multiplication from Class 9 Math',
      'Spatial Derivative Gradients (Sobel filters measuring horizontal/vertical pixel intensity change)',
      'Translation Invariance: Identifying objects regardless of where they appear in the matrix grid',
      'Stride and Padding geometry formulas: (W - K + 2P)/S + 1'
    ],
    realWorldAiApplications: [
      'Autonomous Driving (Tesla FSD, Waymo): Real-time pedestrian and lane detection at 60 FPS',
      'Medical Imaging AI: Detecting malignant tumors in MRI and CT radiology scans',
      'Satellite Remote Sensing: Agricultural crop yield monitoring and flood damage mapping',
      'Face Unlock Biometrics: Extracting invariant facial landmark features on smartphones'
    ],
    subtopics: [
      {
        id: 'sub-aiconv-1',
        title: 'Sliding Kernel Dot Products',
        stemConcept: 'Local matrix multiplication sliding across an image grid.',
        aiApplication: 'Feature map extraction: Converting raw RGB pixels into edges, corners, and object textures.',
        formula: 'O_{i,j} = \\sum_{m=-1}^1 \\sum_{n=-1}^1 I_{i+m, j+n} K_{m,n}',
        exampleSnippet: 'nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, padding=1)'
      },
      {
        id: 'sub-aiconv-2',
        title: 'Spatial Downsampling & Pooling',
        stemConcept: 'Local extrema selection: Keeping maximum value in a 2×2 submatrix grid.',
        aiApplication: 'MaxPool2d: Reducing spatial resolution by 50% while preserving dominant visual activations.',
        formula: 'P_{i,j} = \\max_{m,n \\in \\{0,1\\}} X_{2i+m, 2j+n}',
        exampleSnippet: 'nn.MaxPool2d(kernel_size=2, stride=2)'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.2',
        title: 'Convolutional Neural Networks & 2D Spatial Feature Maps',
        desc: 'Sliding kernel dot products, stride, padding, and receptive fields in vision backbones.',
        type: 'Deep Learning Architecture',
        snippet: 'nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3)',
        topicId: 'dl-cnn'
      }
    }
  },
  {
    id: 'ai-momentum-adam',
    name: 'Momentum & Adam Optimizers',
    shortName: 'Adam Optimizer',
    type: 'ai',
    category: 'ai-core',
    categoryLabel: 'AI / ML Core',
    gradeOrStage: 'Stage 3 & 4: Model Optimization',
    icon: '🏎️',
    summary: 'First and second moment exponential moving averages that stabilize gradient updates through noisy ravines.',
    aiApplication: 'Standard default optimizer torch.optim.AdamW for all modern foundational model training.',
    coreFormula: 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t, \\quad v_t = \\beta_2 v_{t-1} + (1-\\beta_2)g_t^2',
    industryImpact: 'Prevents gradient explosion/vanishing and accelerates convergence by 5x-10x over pure SGD.',
    industrySystems: ['Llama 3 Foundation Training', 'DeepSpeed Zero Optimizer', 'PyTorch AdamW Kernel'],
    commonStudentTrap: 'Setting learning rate too high, causing second moment estimates v_t to blow up and parameters to diverge.',
    difficulty: 'Advanced',
    tags: ['Adam', 'Momentum', 'Convergence', 'Optimization'],
    specificStemConcepts: [
      'Newtonian Momentum p = mv: An object carries forward its velocity against small perturbations',
      'Frictional Damping: Exponential moving averages acting as viscous resistance',
      'Variance and Second-Order Moment Estimates: E[X²] scaling step sizes inversely in noisy ravines',
      'Bias Correction for Initial Timesteps (dividing by 1 - β^t)'
    ],
    realWorldAiApplications: [
      'Foundation Model Training: Training Llama 3, Gemini, and Claude on clusters of 24,000 GPUs',
      'Noisy Mini-Batch Stabilization: Filtering out stochastic gradient noise from random data sampling',
      'Weight Decay Disentanglement (AdamW): Preventing parameter drift and overfitting',
      'Reinforcement Learning from Human Feedback (RLHF): Stable fine-tuning of chat models'
    ],
    subtopics: [
      {
        id: 'sub-aiadam-1',
        title: 'First-Moment Velocity (Momentum)',
        stemConcept: 'Accumulating vector velocity to push particles through friction-less shallow dips.',
        aiApplication: 'Damping gradient oscillations perpendicular to the optimal ravine descent direction.',
        formula: 'm_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t',
        exampleSnippet: 'm = beta1 * m + (1 - beta1) * grad'
      },
      {
        id: 'sub-aiadam-2',
        title: 'Second-Moment Adaptive Scaling',
        stemConcept: 'Scaling steps inversely proportional to the standard deviation of historical updates.',
        aiApplication: 'Giving frequently updated weights smaller steps, and rarely updated weights larger steps.',
        formula: 'w_{t+1} = w_t - \\frac{\\eta}{\\sqrt{v_t} + \\epsilon} m_t',
        exampleSnippet: 'param.data.addcdiv_(m_hat, v_hat.sqrt().add(eps), value=-lr)'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.1',
        title: 'Modern Deep Learning Optimizers: SGD Momentum, RMSprop & AdamW',
        desc: 'First and second moment exponential moving averages for loss surface traversal.',
        type: 'Optimization Module',
        snippet: 'torch.optim.AdamW(model.parameters(), lr=1e-4)',
        topicId: 'dl-optimizers'
      }
    }
  },
  {
    id: 'ai-batch-norm',
    name: 'Batch Normalization & Scaling',
    shortName: 'BatchNorm',
    type: 'ai',
    category: 'ai-core',
    categoryLabel: 'AI / ML Core',
    gradeOrStage: 'Stage 4: Deep Learning',
    icon: '⚖️',
    summary: 'Zero-mean and unit-variance standardization across mini-batches to smooth loss landscape curvature.',
    aiApplication: 'BatchNorm2d in vision backbones and LayerNorm / RMSNorm across Transformer blocks.',
    coreFormula: '\\hat{x}_i = \\frac{x_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}, \\quad y_i = \\gamma \\hat{x}_i + \\beta',
    industryImpact: 'Allowed networks to scale from 10 layers to 100+ layers without catastrophic gradient breakdown.',
    industrySystems: ['ResNet-152 Vision Backbone', 'RMSNorm in Llama 3', 'LayerNorm in GPT Models'],
    commonStudentTrap: 'Leaving model in training mode during inference (model.train() vs model.eval()), causing batch statistics to fluctuate.',
    difficulty: 'Intermediate',
    tags: ['Normalization', 'Standardization', 'Variance', 'Deep Learning'],
    specificStemConcepts: [
      'Standard Normal Z-Score transformation from Class 11 Statistics',
      'Empirical Sample Mean (μ) and Sample Variance (σ²)',
      'Linear Affine Transformations: y = γx + β preserving representational capacity',
      'Running Exponential Moving Average of population statistics'
    ],
    realWorldAiApplications: [
      'Deep ResNets: Enabling 152-layer networks to train stably without exploding activations',
      'RMSNorm in LLMs (Llama 3, Mistral): Normalizing token channels by root-mean-square for 15% faster speed',
      'LayerNorm in Self-Attention: Stabilizing cross-token residual stream additions',
      'Quantization Stabilization: Keeping tensor activations centered around zero for 8-bit integer mapping'
    ],
    subtopics: [
      {
        id: 'sub-ainorm-1',
        title: 'Feature Standardization (Z-Score)',
        stemConcept: 'Subtracting mean and dividing by standard deviation to produce unit variance.',
        aiApplication: 'Smoothing the loss landscape so learning rates can be set 10x higher without divergence.',
        formula: '\\hat{x} = \\frac{x - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}}',
        exampleSnippet: 'norm_x = (x - mean) / torch.sqrt(var + 1e-5)'
      },
      {
        id: 'sub-ainorm-2',
        title: 'Learnable Scale and Shift (γ, β)',
        stemConcept: 'Linear transformation y = ax + b allowing the model to recover original scale if optimal.',
        aiApplication: 'Preserving non-linear activation expression across deep neural layers.',
        formula: 'y = \\gamma \\hat{x} + \\beta',
        exampleSnippet: 'out = gamma * norm_x + beta'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.1',
        title: 'Normalization Layers: BatchNorm, LayerNorm & RMSNorm',
        desc: 'Feature standardization, covariate shift mitigation, and scaling weights.',
        type: 'Deep Learning Module',
        snippet: 'nn.BatchNorm2d(64)',
        topicId: 'dl-norm'
      }
    }
  },
  {
    id: 'ai-softmax-sampling',
    name: 'Token Sampling & Softmax Temperature',
    shortName: 'Token Sampling',
    type: 'ai',
    category: 'ai-nlp',
    categoryLabel: 'NLP & LLMs',
    gradeOrStage: 'Stage 4: Deep Learning & LLMs',
    icon: '🎯',
    summary: 'Normalizing raw uncalibrated network logits into probability distributions with stochastic top-p/top-k.',
    aiApplication: 'Controls creativity versus deterministic precision in Gemini, ChatGPT, and code completion tools.',
    coreFormula: 'P(y_i) = \\frac{e^{z_i / T}}{\\sum_{j=1}^K e^{z_j / T}}',
    industryImpact: 'Governs hallucination rates, factual grounding, and creative writing diversity in all GenAI.',
    industrySystems: ['OpenAI API Temperature Control', 'vLLM Top-p Token Sampling', 'Ollama Local Serving'],
    commonStudentTrap: 'Setting temperature to absolute zero (T = 0), which can cause infinite repeating token loops.',
    difficulty: 'Intermediate',
    tags: ['Softmax', 'Temperature', 'Logits', 'Probability'],
    specificStemConcepts: [
      'Probability Distribution Axiom from Class 11 Math: All probabilities must sum to exactly 1',
      'Exponential Function e^x mapping real numbers (-∞, +∞) strictly to positive values (0, +∞)',
      'Temperature Scaling Parameter T acting as a thermodynamic entropy regulator',
      'Cumulative Probability Sums: Truncating sample spaces at cumulative threshold p (Top-p)'
    ],
    realWorldAiApplications: [
      'Coding & Math AI: Using low temperature (T = 0.2) for strictly logical deterministic code',
      'Creative Writing & Brainstorming: Using high temperature (T = 0.8) for diverse story plots',
      'Top-p (Nucleus) Sampling: Dynamically pruning the long tail of low-probability nonsense words',
      'Safety Moderation Filters: Rejecting outputs where toxic token probability exceeds safe thresholds'
    ],
    subtopics: [
      {
        id: 'sub-aisamp-1',
        title: 'Thermodynamic Temperature Scaling',
        stemConcept: 'Exponent dividing by temperature T: Lower T sharpens peak; higher T flattens distribution.',
        aiApplication: 'Tuning creativity vs determinism in LLM text generation.',
        formula: 'P_i(T) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}',
        exampleSnippet: 'probs = torch.softmax(logits / temperature, dim=-1)'
      },
      {
        id: 'sub-aisamp-2',
        title: 'Top-p (Nucleus) Cumulative Sampling',
        stemConcept: 'Selecting the smallest subset of outcomes whose cumulative probability exceeds threshold p.',
        aiApplication: 'Filtering out thousands of improbable tokens from the 128,000-word vocabulary.',
        formula: '\\sum_{i=1}^k P(y_{(i)}) \\ge p',
        exampleSnippet: 'filtered_logits[cumulative_probs > p] = -float("Inf")'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.4',
        title: 'Autoregressive Decoding, Softmax Temperature & Token Sampling',
        desc: 'Top-k, Top-p (nucleus), min-p, and temperature scaling on vocabulary logits.',
        type: 'LLM Generation Module',
        snippet: 'torch.softmax(logits / temperature, dim=-1)',
        topicId: 'dl-sampling'
      }
    }
  },
  {
    id: 'ai-quantization',
    name: 'Model Quantization (FP16 to INT4)',
    shortName: 'Quantization',
    type: 'ai',
    category: 'ai-mlops',
    categoryLabel: 'MLOps & Systems',
    gradeOrStage: 'Stage 5: Production MLOps',
    icon: '🗜️',
    summary: 'Linear scaling and affine mapping that packs 32-bit floating weights into 8-bit or 4-bit integer registers.',
    aiApplication: 'vLLM, Ollama, llama.cpp, and AWQ serving engines running 70B models on commodity laptop GPUs.',
    coreFormula: 'q = \\text{clamp}\\left(\\text{round}\\left(\\frac{x}{S}\\right) + Z, \\; q_{\\min}, \\; q_{\\max}\\right)',
    industryImpact: 'Reduces server GPU VRAM costs by 75% and enables on-device private mobile inference.',
    industrySystems: ['vLLM AWQ/GPTQ Kernels', 'Apple Silicon Metal Llama.cpp', 'Qualcomm Snapdragon NPU'],
    commonStudentTrap: 'Quantizing activation outlier channels without per-channel scaling, which destroys model perplexity.',
    difficulty: 'Advanced',
    tags: ['Quantization', 'VRAM', 'Inference', 'Efficiency'],
    specificStemConcepts: [
      'Binary Data Types from Class 11 CS: 32-bit Float (FP32), 16-bit Float (FP16), 8-bit Int (INT8), 4-bit (INT4)',
      'Linear Affine Mapping: q = round(x / S) + Z mapping continuous floats into discrete integer bins',
      'Rounding and Clamping functions: bounding values between [q_min, q_max]',
      'Bitwise Shifting & Masking: Packing two 4-bit values into one 8-bit byte memory register'
    ],
    realWorldAiApplications: [
      'Local Laptop Inference: Running 70B parameter models in 38 GB VRAM instead of 140 GB',
      'Edge Mobile AI: Running voice assistants directly on smartphone Snapdragon and Apple neural engines',
      'Cloud Server Cost Optimization: Quadrupling tokens-per-second throughput per GPU in production clusters',
      'AWQ (Activation-Aware Weight Quantization): Protecting top 1% critical weights to preserve model intelligence'
    ],
    subtopics: [
      {
        id: 'sub-aiquant-1',
        title: 'Linear Scale & Zero-Point Mapping',
        stemConcept: 'Linear transformation projecting interval [x_min, x_max] into integer range [-8, 7].',
        aiApplication: 'INT4 weight quantization: Storing weights as 4-bit integers with a single float scale per block.',
        formula: 'S = \\frac{x_{\\max} - x_{\\min}}{q_{\\max} - q_{\\min}}, \\quad Z = \\text{round}\\left(-\\frac{x_{\\min}}{S}\\right) + q_{\\min}',
        exampleSnippet: 'scale = (w.max() - w.min()) / 15; q_w = torch.round(w / scale)'
      },
      {
        id: 'sub-aiquant-2',
        title: 'Bitwise Nibble Packing in Memory',
        stemConcept: 'Bit shifting: Shifting 4 bits left and OR-ing with another 4-bit integer: (v1 << 4) | v2.',
        aiApplication: 'Packing two INT4 weights into a single uint8 byte to cut memory bus traffic in half.',
        formula: '\\text{Byte} = (q_1 \\ll 4) \\lor (q_2 \\;\\&\\; 0x0F)',
        exampleSnippet: 'packed = (q1 << 4) | (q2 & 0x0F)'
      }
    ],
    lessonTarget: {
      stageId: 5,
      stageTitle: 'Production MLOps & Applied Systems',
      lesson: {
        num: '5.4',
        title: 'Model Quantization & Inference Engines (FP16, INT8, INT4 AWQ)',
        desc: 'Symmetric/asymmetric linear quantization, register packing, and vLLM acceleration.',
        type: 'MLOps Systems Module',
        snippet: 'BitsAndBytesConfig(load_in_4bit=True)',
        topicId: 'ops-quant'
      }
    }
  },
  {
    id: 'ai-systolic-arrays',
    name: 'GPU Tensor Cores & Systolic Hardware',
    shortName: 'Tensor Cores',
    type: 'ai',
    category: 'ai-mlops',
    categoryLabel: 'MLOps & Systems',
    gradeOrStage: 'Stage 5: Production MLOps & Systems',
    icon: '🖥️',
    summary: 'Hardware 2D grids of Multiply-Accumulate (MAC) circuits where data streams across neighboring cells.',
    aiApplication: 'Nvidia H100/B200 Tensor Cores and Google TPU v5 matrix multiply units.',
    coreFormula: 'D = A \\times B + C, \\quad \\text{Cycles} = 2N - 1 \\text{ for an } N \\times N \\text{ matrix grid}',
    industryImpact: 'Delivers 1000+ TFLOPS compute density enabling modern training of frontier AI models.',
    industrySystems: ['Nvidia H100 4th Gen Tensor Cores', 'Google TPU v5p Pods', 'AMD MI300X Matrix Cores'],
    commonStudentTrap: 'Thinking matrix operations on GPUs run one element at a time like standard CPU instruction cycles.',
    difficulty: 'Frontier',
    tags: ['Tensor Cores', 'Hardware', 'TPU', 'Systolic Array'],
    specificStemConcepts: [
      'Digital Logic ALUs and XOR Half/Full Adders from Class 9 Computer Science',
      'Clock Cycle Synchronization: Rhythmically passing data to adjacent silicon cells',
      '2D Matrix Multiplication Algorithms: Staggering inputs to maintain continuous MAC pipeline throughput',
      'Reduced Precision Arithmetic: FP8 and FP4 execution in silicon'
    ],
    realWorldAiApplications: [
      'Nvidia Blackwell B200 GPUs: Delivering 20 PFLOPS of FP4 AI compute per chip',
      'Google Cloud TPUs: Powering Gemini training across 50,000 interconnected matrix multiply pods',
      'OpenAI Custom Triton Kernels: Hand-tuned GPU assembly code maximizing memory bandwidth',
      'Real-Time Robotic Vision: Microsecond object detection on edge Jetson chips'
    ],
    subtopics: [
      {
        id: 'sub-aisys-1',
        title: 'Pipelined Multiply-Accumulate (MAC) Grid',
        stemConcept: 'Streaming data through a 2D mesh of processing elements without reading from registers every cycle.',
        aiApplication: 'Achieving 90%+ theoretical peak TFLOPS compute utilization on GPU Tensor Cores.',
        formula: 'D_{ij} = \\sum_k A_{ik} B_{kj} + C_{ij} \\quad \\text{in } 2N - 1 \\text{ clock ticks}',
        exampleSnippet: 'nvcuda::wmma::mma_sync(d, a, b, c); // CUDA Warp MAC execution'
      },
      {
        id: 'sub-aisys-2',
        title: 'Warp-Level Thread Matrix Synchronization',
        stemConcept: 'SIMD (Single Instruction Multiple Data): 32 lockstep threads operating in lockstep.',
        aiApplication: 'CUDA warp matrix multiply: 32 threads cooperatively multiplying 16×16 matrices.',
        formula: '\\text{Warp Size} = 32 \\text{ threads in lockstep execution}',
        exampleSnippet: '__syncwarp(); // Warp synchronization primitive'
      }
    ],
    lessonTarget: {
      stageId: 5,
      stageTitle: 'Production MLOps & Applied Systems',
      lesson: {
        num: '5.5',
        title: 'GPU Tensor Cores, TPU Matrix Units & Triton Kernel Architecture',
        desc: 'Multiply-Accumulate (MAC) systolic array silicon pipelines and CUDA warp math.',
        type: 'Hardware Systems Module',
        snippet: 'nvcuda::wmma::mma_sync(...)',
        topicId: 'ops-hardware'
      }
    }
  },
  {
    id: 'ai-gnn-molecular',
    name: 'Graph Neural Networks (Molecular AI)',
    shortName: 'Molecular GNNs',
    type: 'ai',
    category: 'ai-vision',
    categoryLabel: 'AI / ML Core',
    gradeOrStage: 'Stage 4: Advanced Scientific AI',
    icon: '🔬',
    summary: 'Message passing networks that operate directly on topological non-Euclidean graphs of atoms and bonds.',
    aiApplication: 'AlphaFold protein structure prediction and AI-designed antibiotic molecules.',
    coreFormula: 'h_v^{(l+1)} = \\text{UPDATE}\\left(h_v^{(l)}, \\; \\text{AGGREGATE}_{u \\in \\mathcal{N}(v)}\\left(M(h_v^{(l)}, h_u^{(l)}, e_{vu})\\right)\\right)',
    industryImpact: 'Compressed 50-year structural biology research into minutes for global medicine discovery.',
    industrySystems: ['DeepMind AlphaFold 3', 'PyG (PyTorch Geometric)', 'DGL (Deep Graph Library)'],
    commonStudentTrap: 'Treating molecular bonds as rigid Euclidean vectors instead of permutation-invariant graphs.',
    difficulty: 'Frontier',
    tags: ['GNN', 'Molecular AI', 'AlphaFold', 'Graph'],
    specificStemConcepts: [
      'Chemical Valence Bonds from Class 11 Chemistry (Single, Double, Aromatic bonds)',
      'Graph Theory: Vertices (V) and Edges (E) with adjacency matrix A_ij',
      'Permutation Invariance: Graph properties must not change if node indices are reordered',
      '3D Spatial Dihedral and Torsion Bond Angles'
    ],
    realWorldAiApplications: [
      'DeepMind AlphaFold 3: Predicting atomic structures of proteins, DNA, RNA, and ligands',
      'Antibiotic Discovery: Screening 100 million chemical compounds in days to kill drug-resistant bacteria',
      'Polymer & Battery Materials Design: Discovering solid-state electrolyte crystal lattices',
      'Social & Financial Network Fraud Detection: Detecting money-laundering rings across transaction graphs'
    ],
    subtopics: [
      {
        id: 'sub-aignn-1',
        title: 'Message Passing Neural Networks (MPNN)',
        stemConcept: 'Gathering neighbor atomic valence states and aggregating them via permutation-invariant sums.',
        aiApplication: 'Updating atom representation based on all neighboring bonded atoms in a molecule.',
        formula: 'm_v = \\sum_{u \\in \\mathcal{N}(v)} f(h_u, h_v, e_{uv})',
        exampleSnippet: 'out = self.propagate(edge_index, x=x, edge_attr=edge_attr)'
      },
      {
        id: 'sub-aignn-2',
        title: 'SE(3) Equivariance & 3D Spatial Symmetry',
        stemConcept: 'Physical molecular energy is invariant to 3D rotation and translation in space.',
        aiApplication: 'Equivariant graph networks: Ensuring predicted molecular properties rotate correctly in 3D.',
        formula: 'f(R \\mathbf{x} + \\mathbf{t}) = R f(\\mathbf{x})',
        exampleSnippet: 'coords = equivariant_layer(coords, edge_index)'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.5',
        title: 'Geometric Deep Learning & Molecular Graph Neural Networks (GNNs)',
        desc: 'Message passing networks on molecular bond graphs and protein 3D geometries.',
        type: 'Scientific AI Module',
        snippet: 'pyg_nn.GCNConv(in_channels=16, out_channels=64)',
        topicId: 'dl-gnn'
      }
    }
  },
  {
    id: 'ai-diffusion-models',
    name: 'Diffusion & Score-Based Generative Models',
    shortName: 'Diffusion AI',
    type: 'ai',
    category: 'ai-vision',
    categoryLabel: 'Computer Vision',
    gradeOrStage: 'Stage 4: Deep Learning & GenAI',
    icon: '🎨',
    summary: 'Gradual thermodynamic entropy noise injection paired with learned reverse denoising Markov steps.',
    aiApplication: 'Stable Diffusion, Midjourney, and Imagen generating photorealistic 4K visual assets.',
    coreFormula: 'x_{t-1} = \\frac{1}{\\sqrt{\\alpha_t}}\\left(x_t - \\frac{1-\\alpha_t}{\\sqrt{1-\\bar{\\alpha}_t}}\\epsilon_\\theta(x_t, t)\\right) + \\sigma_t z',
    industryImpact: 'Revolutionized film production, game asset generation, and graphic design workflows worldwide.',
    industrySystems: ['Stable Diffusion 3 Medium', 'Midjourney v6', 'Runway Gen-3 Alpha Video'],
    commonStudentTrap: 'Trying to predict the clean image directly instead of predicting the injected Gaussian noise vector.',
    difficulty: 'Frontier',
    tags: ['Diffusion', 'Generative AI', 'Denoising', 'Vision'],
    specificStemConcepts: [
      'Thermodynamic Entropy and Brownian Motion (Particles diffusing from order to disorder)',
      'Gaussian Normal Distributions and Langevin Stochastic Differential Equations (SDEs)',
      'Markov Chains: Next state depends solely on current state P(x_t | x_{t-1})',
      'Negative Potential Gradient Score: ∇_x log p(x) directing particles toward high-density data modes'
    ],
    realWorldAiApplications: [
      'Text-to-Image Generation (Midjourney, DALL-E 3): Generating photorealistic 4K illustrations',
      'Text-to-Video Synthesis (Sora, Runway): Synthesizing temporally consistent cinematic camera shots',
      'Audio Waveform Denoising: Removing background static noise from degraded audio recordings',
      'Protein Backbone Generation: Sampling viable synthetic protein shapes from random coordinates'
    ],
    subtopics: [
      {
        id: 'sub-aidiff-1',
        title: 'Forward Brownian Noise Injection (Markov Chain)',
        stemConcept: 'Iteratively adding tiny Gaussian noise increments until signal dissolves into pure entropy.',
        aiApplication: 'Creating the training dataset: Corrupting clean images with precise noise variance schedules.',
        formula: 'q(x_t | x_0) = \\mathcal{N}\\left(x_t; \\; \\sqrt{\\bar{\\alpha}_t} x_0, \\; (1 - \\bar{\\alpha}_t) \\mathbf{I}\\right)',
        exampleSnippet: 'noisy_latents = scheduler.add_noise(latents, noise, timesteps)'
      },
      {
        id: 'sub-aidiff-2',
        title: 'Learned Reverse Score Matching (U-Net Denoising)',
        stemConcept: 'Reversing entropy: Training a network to predict the exact noise vector added at timestep t.',
        aiApplication: 'Subtracting predicted noise step-by-step from TV static to reveal crisp high-resolution images.',
        formula: '\\mathcal{L}_{\\text{simple}} = \\mathbb{E}_{t, x_0, \\epsilon}\\left[\\|\\epsilon - \\epsilon_\\theta(x_t, t)\\|^2\\right]',
        exampleSnippet: 'pred_noise = unet(noisy_latents, timestep, text_embeddings)'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.6',
        title: 'Diffusion Models & Stochastic Denoising (DDPM, Score-Based SDEs)',
        desc: 'Markov chain forward Gaussian noise addition and reverse U-Net score matching.',
        type: 'Generative AI Module',
        snippet: 'x_noisy = sqrt_alpha * x + sqrt_one_minus_alpha * noise',
        topicId: 'dl-diffusion'
      }
    }
  },
  {
    id: 'ai-rope-embeddings',
    name: 'Rotary Position Embeddings (RoPE)',
    shortName: 'RoPE Attention',
    type: 'ai',
    category: 'ai-nlp',
    categoryLabel: 'NLP & LLMs',
    gradeOrStage: 'Stage 4: Deep Learning & LLMs',
    icon: '🔄',
    summary: 'Representing token distances by multiplying 2D query/key chunks by complex 2D rotation matrices.',
    aiApplication: 'Enables 128k+ long context windows in modern models (Llama 3, Gemini 1.5, Mistral, Qwen).',
    coreFormula: 'R_{\\Theta, m}^d = \\text{diag}\\left(R_{\\theta_1, m}, \\dots, R_{\\theta_{d/2}, m}\\right), \\quad \\tilde{q}_m = R_{\\Theta, m} q_m',
    industryImpact: 'Allowed language models to expand context lengths from 2,048 tokens to 1,000,000+ tokens.',
    industrySystems: ['Meta Llama 3 128k Context', 'Google Gemini 1.5 Long Context', 'Mistral Large 2'],
    commonStudentTrap: 'Confusing absolute sinusoidal position addition with multiplicative complex rotation matrices.',
    difficulty: 'Frontier',
    tags: ['RoPE', 'Complex Math', 'Long Context', 'Transformers'],
    specificStemConcepts: [
      'Complex Numbers & Euler Form e^(iθ) = cosθ + i sinθ from Class 11 Math',
      '2D Coordinate Rotation Matrices: Multiplying vector [x, y] by [[cosθ, -sinθ], [sinθ, cosθ]]',
      'Angle Addition Law in Polar Multiplications: e^(i m θ) · e^(-i n θ) = e^(i (m - n) θ)',
      'Decay of Inner Products with Increasing Distance: Natural long-range regularization'
    ],
    realWorldAiApplications: [
      '1 Million Token Context (Gemini 1.5): Answering questions across entire books and hour-long videos',
      'Repository-Scale Code Generation: Understanding references across entire Git codebases (Cursor, Copilot)',
      'Long-Document Legal Analysis: Comparing 500-page contracts without chunking loss',
      'Multi-Turn Chat Persistence: Remembering conversation history across thousands of dialogue turns'
    ],
    subtopics: [
      {
        id: 'sub-airope-1',
        title: 'Complex Pairwise 2D Rotation',
        stemConcept: 'Decomposing high-dimensional vector into d/2 independent 2D complex pairs and rotating each.',
        aiApplication: 'Rotating query and key vectors by token position angle m·θ without modifying magnitude.',
        formula: '\\mathbf{R}_{\\Theta, m}^d \\mathbf{x}_m = \\text{cat}\\left(\\begin{pmatrix} x_{2i} \\cos m\\theta_i - x_{2i+1} \\sin m\\theta_i \\\\ x_{2i} \\sin m\\theta_i + x_{2i+1} \\cos m\\theta_i \\end{pmatrix}\\right)',
        exampleSnippet: 'q_rot = apply_rotary_pos_emb(q, freqs_cos, freqs_sin)'
      },
      {
        id: 'sub-airope-2',
        title: 'Relative Distance Invariance in Dot Product',
        stemConcept: 'Rotation of Q by m and K by n causes inner product to depend purely on m - n.',
        aiApplication: 'Ensuring attention between words 5 and 10 is mathematically identical to words 105 and 110.',
        formula: '\\langle \\mathbf{R}_m \\mathbf{q}, \\mathbf{R}_n \\mathbf{k} \\rangle = g(\\mathbf{q}, \\mathbf{k}, m - n)',
        exampleSnippet: 'attn_weights = (q_rot @ k_rot.transpose(-2, -1))'
      }
    ],
    lessonTarget: {
      stageId: 4,
      stageTitle: 'Deep Learning, Transformers & Generative AI',
      lesson: {
        num: '4.3',
        title: 'Rotary Position Embeddings (RoPE) & Long-Context Attention',
        desc: 'Complex rotation operations on token dimensions to extend context windows.',
        type: 'Advanced AI Architecture',
        snippet: 'apply_rotary_emb(q, k, freqs_cis)',
        topicId: 'dl-rope'
      }
    }
  }
];

export const DEPENDENCY_LINKS: DependencyLink[] = [
  // Matrices -> Tensors
  {
    source: 'stem-matrix-det',
    target: 'ai-tensors-gpu',
    strength: 3,
    relationship: 'Direct Foundation',
    explanation: 'Class 9 & 11 matrix multiplication $C_{ij} = \\sum A_{ik} B_{kj}$ is generalized to N-dimensional tensors. Every dense layer and multi-head attention projection executes this exact linear map.',
    formulaBridge: 'Y = X W^T + b \\iff Y_{b,j} = \\sum_k X_{b,k} W_{j,k} + b_j',
    practicalExample: 'In PyTorch, model.linear = nn.Linear(768, 3072) performs a matrix multiply between a batch of 64 tokens and the weight matrix.',
    codeSnippet: 'import torch\n# Batch of 64 tokens, 768 dimensions\nX = torch.randn(64, 768)\nW = torch.randn(3072, 768)\n# Forward pass: GPU matrix multiplication\nY = torch.matmul(X, W.t()) # Shape: [64, 3072]',
    whyItMatters2026: 'In 2026, over 90% of GPU compute time in data centers is spent executing BLAS matrix multiply kernels.',
    interviewQuestion: {
      question: 'How does matrix multiplication dimension compatibility guarantee valid neural layer stacking?',
      answer: 'For X (batch × in_features) and W (out_features × in_features), the inner dimensions match only when X is multiplied by W^T, resulting in (batch × out_features).'
    }
  },
  // Matrices -> Convolutions
  {
    source: 'stem-matrix-det',
    target: 'ai-conv-vision',
    strength: 3,
    relationship: 'Spatial Array Operation',
    explanation: 'An image is represented as a 2D matrix of pixel intensity numbers. Convolutions slide a 3x3 weight matrix across this image matrix to compute dot products that identify visual patterns.',
    formulaBridge: 'S(i,j) = \\sum_{m=-1}^1 \\sum_{n=-1}^1 I(i-m, j-n) K(m,n)',
    practicalExample: 'Sobel edge detection filters in computer vision use two 3x3 matrices to find horizontal and vertical derivative gradients in image pixels.',
    codeSnippet: 'import torch.nn as nn\n# 2D Convolution with 3x3 matrix kernels\nconv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, padding=1)',
    whyItMatters2026: 'Real-time camera frames in robotics and autonomous cars process billions of 2D matrix convolutions per second.',
    interviewQuestion: {
      question: 'How is 2D convolution formulated as a single large matrix multiplication (im2col)?',
      answer: 'By unrolling each image patch into a column vector and stacking them into a matrix, convolution becomes a standard GEMM (General Matrix Multiply).'
    }
  },
  // Vectors -> Self-Attention
  {
    source: 'stem-vectors-dot',
    target: 'ai-attention-transformers',
    strength: 3,
    relationship: 'Direct Mathematical Core',
    explanation: 'Class 11 dot product $\\vec{A} \\cdot \\vec{B} = |A||B| \\cos\\theta$ measures alignment. In Transformer self-attention, every token is projected into Query and Key vectors; their dot product measures how much attention one token pays to another.',
    formulaBridge: '\\text{AttentionScore}(q_i, k_j) = \\frac{\\vec{q}_i \\cdot \\vec{k}_j}{\\sqrt{d_k}} = \\frac{1}{\\sqrt{d_k}} \\sum_{m=1}^{d_k} q_{im} k_{jm}',
    practicalExample: 'In the sentence "The animal didn\'t cross the street because it was tired", the dot product between "it" and "animal" is high, correctly binding the pronoun.',
    codeSnippet: '# Scaled dot-product attention in PyTorch\nscores = torch.matmul(Q, K.transpose(-2, -1)) / (d_k ** 0.5)\nweights = torch.softmax(scores, dim=-1)\noutput = torch.matmul(weights, V)',
    whyItMatters2026: 'Attention is the core computational kernel of every modern LLM including Gemini 1.5, GPT-4, and Claude 3.5.',
    interviewQuestion: {
      question: 'Why do we divide the dot product Q·K^T by sqrt(d_k)?',
      answer: 'Without scaling, for large vector dimensions d_k, the dot product variance grows large, pushing softmax into extreme regions with near-zero gradients.'
    }
  },
  // Vectors -> Embeddings & RAG
  {
    source: 'stem-vectors-dot',
    target: 'ai-embeddings-rag',
    strength: 3,
    relationship: 'Geometric Metric',
    explanation: 'High school vector cosine angle $\\cos\\theta = \\frac{\\vec{u} \\cdot \\vec{v}}{\\|u\\| \\|v\\|}$ is used directly in vector databases to measure the semantic similarity of text embeddings without needing word-for-word matching.',
    formulaBridge: '\\text{CosineSimilarity}(\\vec{u}, \\vec{v}) = \\frac{\\vec{u} \\cdot \\vec{v}}{\\sqrt{\\vec{u} \\cdot \\vec{u}} \\sqrt{\\vec{v} \\cdot \\vec{v}}}',
    practicalExample: 'Searching for "automobile mechanics" will retrieve "car repair engine" because their vector embeddings point in nearly the same directional angle in 1536-dimensional space.',
    codeSnippet: 'import torch.nn.functional as F\n# Calculate cosine similarity between query and doc chunks\nsim = F.cosine_similarity(query_emb, doc_embs, dim=-1)',
    whyItMatters2026: 'Enterprise AI relies heavily on RAG vector retrieval to eliminate hallucinations without fine-tuning.',
    interviewQuestion: {
      question: 'Why is cosine similarity preferred over Euclidean distance for high-dimensional embeddings?',
      answer: 'Cosine similarity is invariant to vector magnitude, focusing strictly on semantic direction rather than text token length.'
    }
  },
  // Differentiation -> Gradient Descent
  {
    source: 'stem-differentiation-chain',
    target: 'ai-gradient-descent',
    strength: 3,
    relationship: 'Fundamental Derivation',
    explanation: 'Class 12 differentiation and the Chain Rule $\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$ allow calculating the gradient of error with respect to any weight deep inside a 50-layer neural network.',
    formulaBridge: '\\frac{\\partial \\mathcal{L}}{\\partial W^{(l)}} = \\frac{\\partial \\mathcal{L}}{\\partial a^{(l)}} \\cdot \\frac{\\partial a^{(l)}}{\\partial z^{(l)}} \\cdot \\frac{\\partial z^{(l)}}{\\partial W^{(l)}}',
    practicalExample: 'PyTorch autograd recursively executes the chain rule backwards through every operation in the forward computational graph during loss.backward().',
    codeSnippet: '# PyTorch automatic differentiation\nloss = criterion(model(inputs), targets)\nloss.backward() # Computes gradients using Chain Rule\noptimizer.step() # Updates weights: W = W - lr * grad',
    whyItMatters2026: 'Every artificial intelligence model on earth updates its knowledge by calculating these exact calculus derivatives.',
    interviewQuestion: {
      question: 'What is the vanishing gradient problem and how does the chain rule explain it?',
      answer: 'When repeatedly multiplying derivatives smaller than 1 across many layers via the chain rule, gradients shrink exponentially toward zero.'
    }
  },
  // Kinematics & Momentum -> Adam Optimizer
  {
    source: 'stem-kinematics-momentum',
    target: 'ai-momentum-adam',
    strength: 3,
    relationship: 'Physical Analogy & Math',
    explanation: 'In Class 11 physics, momentum $\\vec{p} = m\\vec{v}$ prevents an object from stopping instantly when an opposing force is applied. In deep learning, momentum accumulates past gradients to push the optimizer through flat plateaus and shallow local minima.',
    formulaBridge: 'v_t = \\gamma v_{t-1} + \\eta \\nabla \\mathcal{L}(\\theta) \\iff p_{t} = p_{t-1} + F \\Delta t',
    practicalExample: 'Without momentum, training on ill-conditioned loss ravines oscillates wildly between canyon walls instead of speeding down the valley floor toward the optimum.',
    codeSnippet: 'optimizer = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)',
    whyItMatters2026: 'AdamW with momentum is the standard default optimizer used to train frontier foundation models.',
    interviewQuestion: {
      question: 'How does momentum accelerate gradient descent in narrow valleys?',
      answer: 'Components of gradient oscillations in perpendicular directions cancel out over time, while components along the valley floor add up constructively.'
    }
  },
  // Probability -> Softmax Sampling
  {
    source: 'stem-probability-normal',
    target: 'ai-softmax-sampling',
    strength: 3,
    relationship: 'Mathematical Formulation',
    explanation: 'Class 11 probability requires that all outcome probabilities sum to 1. Softmax exponentiates raw model outputs and divides by the partition function to produce a valid categorical distribution.',
    formulaBridge: '\\sum_{i=1}^V P(y_i) = 1, \\quad P(y_i) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}',
    practicalExample: 'Adjusting temperature $T$ flattens or sharpens the probability curve. At $T=0.1$, the highest probability token is almost always chosen (strict reasoning); at $T=1.0$, diversity increases (creative writing).',
    codeSnippet: 'probs = torch.softmax(logits / temperature, dim=-1)\nnext_token = torch.multinomial(probs, num_samples=1)',
    whyItMatters2026: 'Controls the balance between factual deterministic code generation and imaginative creative writing.',
    interviewQuestion: {
      question: 'What mathematical limit occurs as temperature T approaches 0 in softmax sampling?',
      answer: 'As T → 0, softmax converges to the argmax function (one-hot vector for the highest logit token).'
    }
  },
  // Probability -> BatchNorm
  {
    source: 'stem-probability-normal',
    target: 'ai-batch-norm',
    strength: 2,
    relationship: 'Statistical Standardization',
    explanation: 'Standard normal scores (Z-score: $z = \\frac{x - \\mu}{\\sigma}$) taught in high school statistics ensure that inputs to activation functions stay centered around zero with unit variance, preventing gradient saturation.',
    formulaBridge: 'Z = \\frac{X - \\mu}{\\sigma} \\iff \\hat{x}_i = \\frac{x_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}',
    practicalExample: 'Without normalization, deep networks suffer from internal covariate shift: activations explode in later layers, causing numerical overflow and NaN errors.',
    codeSnippet: 'bn = nn.BatchNorm2d(num_features=64)',
    whyItMatters2026: 'All transformer architectures include LayerNorm or RMSNorm to stabilize 100+ layer deep networks.',
    interviewQuestion: {
      question: 'Why are learnable scale (gamma) and shift (beta) parameters added after normalization?',
      answer: 'They allow the network to recover the original representational capacity if a non-zero mean or non-unit variance is optimal.'
    }
  },
  // Probability -> Diffusion Models
  {
    source: 'stem-probability-normal',
    target: 'ai-diffusion-models',
    strength: 2,
    relationship: 'Stochastic Process',
    explanation: 'High school Gaussian bell curves form the mathematical basis of forward diffusion: gradually corrupting an image by adding small Gaussian noise $\\mathcal{N}(0, I)$ at each timestep until pure noise remains.',
    formulaBridge: 'q(x_t | x_{t-1}) = \\mathcal{N}\\left(x_t; \\; \\sqrt{1-\\beta_t} x_{t-1}, \\; \\beta_t I\\right)',
    practicalExample: 'Stable Diffusion and Imagen train a U-Net to predict and subtract the exact Gaussian noise pattern injected at step $t$, turning random TV static into photorealistic art.',
    codeSnippet: '# Forward diffusion step\nnoise = torch.randn_like(x_start)\nx_noisy = sqrt_alpha_cumprod * x_start + sqrt_one_minus_alpha * noise',
    whyItMatters2026: 'Powers modern image, video, and audio synthesis in media production worldwide.',
    interviewQuestion: {
      question: 'What is the reparameterization trick in diffusion and VAEs?',
      answer: 'It expresses a random variable as a deterministic function of parameters plus an independent noise term, enabling gradient backpropagation through stochastic nodes.'
    }
  },
  // Boolean Logic -> Tensor Cores
  {
    source: 'stem-boolean-logic',
    target: 'ai-systolic-arrays',
    strength: 3,
    relationship: 'Direct Hardware Silicon',
    explanation: 'The truth tables, XOR adders, and AND gates learned in Class 9 & 11 Computer Science are etched billions of times into Nvidia Hopper and Blackwell silicon chips as Multiply-Accumulate (MAC) circuits.',
    formulaBridge: '\\text{MAC}(A, B, C) = A \\cdot B + C \\;\\text{in single silicon cycle}',
    practicalExample: 'A single Nvidia H100 GPU contains 528 fourth-generation Tensor Cores that execute trillions of boolean logic switching operations every second to train LLMs.',
    codeSnippet: '// CUDA C++ Tensor Core WMMA (Warp Matrix Multiply and Accumulate)\nnvcuda::wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);',
    whyItMatters2026: 'Understanding hardware logic gates is critical for high-performance AI systems engineering and kernel optimization.',
    interviewQuestion: {
      question: 'What is a systolic array and why is it more energy-efficient than standard CPU caching?',
      answer: 'In a systolic array, data flows rhythmically between adjacent processing cells without having to read from and write to register files every cycle.'
    }
  },
  // Pointers & Memory -> Quantization
  {
    source: 'stem-pointers-memory',
    target: 'ai-quantization',
    strength: 3,
    relationship: 'Systems & Bit Layout',
    explanation: 'Class 11 CS memory addressing and data types (float vs int) explain why models are quantized. Storing weights as 4-bit integers instead of 16-bit floats cuts memory bandwidth pressure by 4x, making LLMs run fast on local devices.',
    formulaBridge: '\\text{Memory Savings} = \\frac{\\text{Bits}_{\\text{FP16}} - \\text{Bits}_{\\text{INT4}}}{\\text{Bits}_{\\text{FP16}}} = \\frac{16 - 4}{16} = 75\\%',
    practicalExample: 'A 70-billion parameter model that requires 140 GB VRAM in FP16 can comfortably fit into 38 GB VRAM when quantized to 4 bits with AWQ or GGUF.',
    codeSnippet: '# Loading model in 4-bit precision with BitsAndBytes\nfrom transformers import AutoModelForCausalLM, BitsAndBytesConfig\nq_config = BitsAndBytesConfig(load_in_4bit=True)',
    whyItMatters2026: 'Quantization allows consumer laptops and smartphones to run 70B+ parameter intelligence locally.',
    interviewQuestion: {
      question: 'What is the trade-off between uniform integer quantization and non-uniform float (like NF4)?',
      answer: 'NF4 allocates more quantization bins to values near zero (where normally distributed weights concentrate), preserving higher accuracy.'
    }
  },
  // Wave Superposition -> Transformers
  {
    source: 'stem-wave-fourier',
    target: 'ai-attention-transformers',
    strength: 2,
    relationship: 'Harmonic Representation',
    explanation: 'Because attention has no inherent concept of word order (it is permutation invariant), positions are encoded using sinusoidal frequencies of varying wavelengths, directly borrowing from Class 11 wave physics.',
    formulaBridge: 'PE_{(pos, 2i)} = \\sin\\left(\\frac{pos}{10000^{2i/d}}\\right), \\quad PE_{(pos, 2i+1)} = \\cos\\left(\\frac{pos}{10000^{2i/d}}\\right)',
    practicalExample: 'Sinusoidal positional encoding gives the model a continuous geometric coordinate for word distances across paragraphs.',
    codeSnippet: '# Sinusoidal position encoding\npe[:, 0::2] = torch.sin(position * div_term)\npe[:, 1::2] = torch.cos(position * div_term)',
    whyItMatters2026: 'Every attention mechanism requires positional encoding to distinguish "dog bites man" from "man bites dog".',
    interviewQuestion: {
      question: 'Why are different frequency wavelengths used across different embedding channels?',
      answer: 'Higher frequencies track immediate adjacent word order, while lower frequencies capture long-range paragraph relationships.'
    }
  },
  // Complex Numbers -> RoPE Embeddings
  {
    source: 'stem-complex-numbers',
    target: 'ai-rope-embeddings',
    strength: 3,
    relationship: 'Direct 2D Complex Rotation',
    explanation: 'Class 11 complex multiplication $z e^{i m \\theta}$ rotates a 2D vector by angle $m\\theta$. Rotary Position Embeddings (RoPE) split query and key vector dimensions into 2D pairs and rotate each pair by an angle proportional to the token position $m$.',
    formulaBridge: '\\mathbf{R}_{\\Theta, m}^d \\mathbf{x}_m = \\begin{pmatrix} x_1 \\cos m\\theta_1 - x_2 \\sin m\\theta_1 \\\\ x_1 \\sin m\\theta_1 + x_2 \\cos m\\theta_1 \\end{pmatrix}',
    practicalExample: 'When computing inner product $q_m^T k_n$, the dot product depends solely on the relative position distance $m - n$ due to complex angle subtraction.',
    codeSnippet: '# Rotary embedding complex multiplication in PyTorch\ndef apply_rotary_emb(x, freqs_cis):\n    x_complex = torch.view_as_complex(x.float().reshape(*x.shape[:-1], -1, 2))\n    x_rotated = x_complex * freqs_cis\n    return torch.view_as_real(x_rotated).flatten(-2)',
    whyItMatters2026: 'RoPE enabled modern LLMs (Llama 3, Gemini 1.5) to reliably scale context lengths from 2k tokens to 128k+ tokens.',
    interviewQuestion: {
      question: 'Why does RoPE naturally generalize to long context lengths better than absolute positional embeddings?',
      answer: 'Because inner products decay smoothly as relative token distance increases, mimicking physical wave phase coherence.'
    }
  },
  // Chemistry Bonds -> Molecular GNNs
  {
    source: 'stem-chem-stoichiometry',
    target: 'ai-gnn-molecular',
    strength: 3,
    relationship: 'Graph Topology',
    explanation: 'Class 11 chemical bonding and atomic valencies map directly to graph data structures: atoms are node feature vectors, and covalent electron bonds are directed edge tensors with distance attributes.',
    formulaBridge: 'G = (V, E), \\quad v_i \\in \\{\\text{C, H, O, N}\\}, \\quad e_{ij} \\in \\{\\text{single, double, aromatic}\\}',
    practicalExample: 'DeepMind\'s AlphaFold uses graph neural networks to predict the 3D atomic coordinates of 200+ million known proteins based on bond angle constraints.',
    codeSnippet: 'import torch_geometric.nn as pyg_nn\n# Molecular graph convolutional network\nconv = pyg_nn.GCNConv(in_channels=num_atom_features, out_channels=128)',
    whyItMatters2026: 'Accelerates novel pharmaceutical and cancer therapeutic drug discovery by orders of magnitude.',
    interviewQuestion: {
      question: 'Why fail standard CNNs on molecular representations?',
      answer: 'Molecules are non-Euclidean graphs that are invariant to 3D rotation and translation; standard CNNs assume rigid grid pixel adjacency.'
    }
  },
  // Quadratic Curves -> Gradient Descent
  {
    source: 'stem-quadratic-opt',
    target: 'ai-gradient-descent',
    strength: 2,
    relationship: 'Convexity & Loss Surfaces',
    explanation: 'The parabolic curve $y = ax^2 + bx + c$ from Class 10 math is the exact 1D slice of Mean Squared Error (MSE) loss. The vertex represents zero error, and the tangent slope indicates which direction to step.',
    formulaBridge: '\\mathcal{L}(w) = \\frac{1}{2}(y - wx)^2 = \\frac{1}{2}x^2 w^2 - xyw + \\frac{1}{2}y^2 \\;\\text{(Standard Quadratic Form)}',
    practicalExample: 'When training linear regression, the loss function is guaranteed to be a strictly convex bowl with exactly one global minimum and no local traps.',
    codeSnippet: '# Quadratic loss calculation\nloss = torch.mean((predictions - targets) ** 2)',
    whyItMatters2026: 'Local quadratic approximations (Taylor series second-order expansions) determine adaptive step sizes in optimizers.',
    interviewQuestion: {
      question: 'What is the role of the Hessian matrix in quadratic optimization surfaces?',
      answer: 'The Hessian matrix of second derivatives describes the curvature in all directions, revealing whether a stationary point is a minimum, maximum, or saddle.'
    }
  },
  // Potential Fields -> Gradient Descent
  {
    source: 'stem-coulomb-pot',
    target: 'ai-gradient-descent',
    strength: 2,
    relationship: 'Conservative Potential Gradient',
    explanation: 'Just as an electric charge accelerates along negative potential gradient $\\vec{E} = -\\nabla V$, gradient descent moves model parameters down the negative loss slope $-\\nabla \\mathcal{L}$ toward low-energy equilibrium.',
    formulaBridge: '\\vec{F} = -\\nabla U \\iff \\Delta \\theta = -\\eta \\nabla \\mathcal{L}(\\theta)',
    practicalExample: 'Simulating neural loss landscapes with physical potential wells helps researchers understand why overparameterized models generalize well without getting trapped.',
    codeSnippet: '# Gradient step as a negative potential force\ngrad = torch.autograd.grad(loss, weights)[0]\nweights.data -= learning_rate * grad',
    whyItMatters2026: 'Physics-informed machine learning models enforce conservative field equations directly inside loss calculations.',
    interviewQuestion: {
      question: 'How do saddle points in high-dimensional loss landscapes differ from physical saddle points?',
      answer: 'In high dimensions, almost all critical points with zero gradient are saddle points (sloping up in some directions, down in others) rather than true local minima.'
    }
  }
];
