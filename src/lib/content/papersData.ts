export interface LandmarkPaper {
  id: string;
  title: string;
  leadAuthor: string;
  authors: string;
  year: number;
  venue: string;
  category: "Architectures" | "Optimization" | "Generative" | "Systems" | "Reasoning" | "Foundations";
  breakthrough: string;
  keyEquation: string;
  citations: string;
  arxivUrl: string;
  pdfUrl: string;
  badge: string;
  tags: string[];
}

export interface SeminalBook {
  id: string;
  title: string;
  author: string;
  subtitle: string;
  year: number;
  level: "Foundational" | "Intermediate" | "Advanced";
  category: "Deep Learning" | "Machine Learning" | "Math & Theory" | "Systems & Data" | "Reinforcement Learning";
  summary: string;
  keyTopics: string[];
  readUrl: string;
  isFreeOnline: boolean;
  accentColor: string;
  coverImage?: string;
  pricePKR: number;
  priceUSD: number;
  amazonUrl: string;
  isbn: string;
  pages: number;
}

export interface StemTextbook {
  id: string;
  grade: "9th" | "10th" | "11th" | "12th";
  subject: "Physics" | "Mathematics" | "Computer Science" | "Chemistry";
  board: "Punjab Board (PCTB)" | "Federal Board (FBISE / NBF)" | "National Curriculum";
  title: string;
  chaptersCount: number;
  description: string;
  coreTopics: string[];
  portalUrl: string;
  academyHref: string;
  practiceHref: string;
}

export const LANDMARK_PAPERS: LandmarkPaper[] = [
  {
    id: "attention-is-all-you-need",
    title: "Attention Is All You Need",
    leadAuthor: "Ashish Vaswani et al. · Google Brain",
    authors: "Vaswani, Shazeer, Parmar, Uszkoreit, Jones, Gomez, Kaiser, Polosukhin (Google Brain & Research)",
    year: 2017,
    venue: "NeurIPS 2017",
    category: "Architectures",
    breakthrough:
      "Displaced recurrent and convolutional layers with stacked multi-head self-attention, unlocking massive training parallelization and launching modern LLMs.",
    keyEquation: "\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V",
    citations: "140,000+ citations",
    arxivUrl: "https://arxiv.org/abs/1706.03762",
    pdfUrl: "https://arxiv.org/pdf/1706.03762.pdf",
    badge: "Milestone Breakthrough",
    tags: ["Transformers", "Self-Attention", "Foundation Models"],
  },
  {
    id: "deep-residual-learning",
    title: "Deep Residual Learning for Image Recognition",
    leadAuthor: "Kaiming He et al. · Microsoft Research",
    authors: "Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun (Microsoft Research)",
    year: 2015,
    venue: "CVPR 2016 (Best Paper)",
    category: "Architectures",
    breakthrough:
      "Introduced identity skip connections (y = F(x) + x) solving vanishing gradients in ultra-deep networks, making 152+ layer training possible for the first time.",
    keyEquation: "\\mathbf{y} = \\mathcal{F}(\\mathbf{x}, \\{W_i\\}) + \\mathbf{x}",
    citations: "210,000+ citations",
    arxivUrl: "https://arxiv.org/abs/1512.03385",
    pdfUrl: "https://arxiv.org/pdf/1512.03385.pdf",
    badge: "Foundation Architecture",
    tags: ["ResNet", "Skip Connections", "Computer Vision"],
  },
  {
    id: "lora-low-rank-adaptation",
    title: "LoRA: Low-Rank Adaptation of Large Language Models",
    leadAuthor: "Edward J. Hu et al. · Microsoft",
    authors: "Edward J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, Lu Wang, Weizhu Chen (Microsoft)",
    year: 2021,
    venue: "ICLR 2022",
    category: "Systems",
    breakthrough:
      "Froze pre-trained weights and injected low-rank decomposition matrices (ΔW = B·A), reducing trainable parameters by 10,000x with zero inference latency.",
    keyEquation: "h = W_0 x + \\Delta W x = W_0 x + \\frac{\\alpha}{r} B A x",
    citations: "18,000+ citations",
    arxivUrl: "https://arxiv.org/abs/2106.09685",
    pdfUrl: "https://arxiv.org/pdf/2106.09685.pdf",
    badge: "Efficient Finetuning",
    tags: ["LoRA", "PEFT", "LLMOps"],
  },
  {
    id: "ddpm-diffusion",
    title: "Denoising Diffusion Probabilistic Models",
    leadAuthor: "Jonathan Ho et al. · UC Berkeley",
    authors: "Jonathan Ho, Ajay Jain, Pieter Abbeel (UC Berkeley)",
    year: 2020,
    venue: "NeurIPS 2020",
    category: "Generative",
    breakthrough:
      "Bridged non-equilibrium thermodynamics and score-matching into a tractable variational lower bound, turning pure Gaussian noise into photorealistic image synthesis.",
    keyEquation: "L_{\\text{simple}}(\\theta) = \\mathbb{E}_{t, x_0, \\epsilon}[\\|\\epsilon - \\epsilon_\\theta(\\sqrt{\\bar{\\alpha}_t}x_0 + \\sqrt{1-\\bar{\\alpha}_t}\\epsilon, t)\\|^2]",
    citations: "22,000+ citations",
    arxivUrl: "https://arxiv.org/abs/2006.11239",
    pdfUrl: "https://arxiv.org/pdf/2006.11239.pdf",
    badge: "Generative Revolution",
    tags: ["Diffusion", "DDPM", "Generative AI"],
  },
  {
    id: "adam-optimizer",
    title: "Adam: A Method for Stochastic Optimization",
    leadAuthor: "Diederik Kingma & Jimmy Ba · OpenAI / UofT",
    authors: "Diederik P. Kingma, Jimmy Ba (OpenAI & Univ of Toronto)",
    year: 2014,
    venue: "ICLR 2015",
    category: "Optimization",
    breakthrough:
      "Combined exponentially decaying running averages of past gradients (momentum) and squared gradients (AdaGrad/RMSProp) for robust non-convex descent.",
    keyEquation: "m_t = \\beta_1 m_{t-1} + (1-\\beta_1)g_t, \\quad v_t = \\beta_2 v_{t-1} + (1-\\beta_2)g_t^2",
    citations: "165,000+ citations",
    arxivUrl: "https://arxiv.org/abs/1412.6980",
    pdfUrl: "https://arxiv.org/pdf/1412.6980.pdf",
    badge: "De-Facto Standard",
    tags: ["Optimization", "Gradient Descent", "Adam"],
  },
  {
    id: "flash-attention",
    title: "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness",
    leadAuthor: "Tri Dao et al. · Stanford University",
    authors: "Tri Dao, Daniel Y. Fu, Stefano Ermon, Atri Rudra, Christopher Ré (Stanford University)",
    year: 2022,
    venue: "NeurIPS 2022",
    category: "Systems",
    breakthrough:
      "Leveraged GPU memory hierarchy by computing exact softmax in fast on-chip SRAM via tiling, avoiding costly HBM memory transfers for 2-4x end-to-end speedups.",
    keyEquation: "\\text{IO Complexity: } O(N^2) \\to O(N) \\text{ in High-Bandwidth Memory (HBM)}",
    citations: "5,000+ citations",
    arxivUrl: "https://arxiv.org/abs/2205.14135",
    pdfUrl: "https://arxiv.org/pdf/2205.14135.pdf",
    badge: "Hardware & Systems",
    tags: ["FlashAttention", "GPU Acceleration", "Kernel Optimization"],
  },
  {
    id: "deepseek-r1",
    title: "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning",
    leadAuthor: "DeepSeek-AI Team · DeepSeek",
    authors: "DeepSeek-AI Research Collective",
    year: 2025,
    venue: "Technical Report 2025",
    category: "Reasoning",
    breakthrough:
      "Demonstrated that large-scale reinforcement learning without prior supervised finetuning (R1-Zero) self-discovers test-time compute, verification, and extended reasoning.",
    keyEquation: "\\mathcal{J}_{\\text{GRPO}}(\\theta) = \\mathbb{E}\\left[\\frac{1}{G}\\sum_{i=1}^G \\min(r_i\\hat{A}_i, \\text{clip}(r_i, 1-\\epsilon, 1+\\epsilon)\\hat{A}_i) - \\beta D_{\\text{KL}}\\right]",
    citations: "State-of-the-Art 2025",
    arxivUrl: "https://arxiv.org/abs/2501.12948",
    pdfUrl: "https://arxiv.org/pdf/2501.12948.pdf",
    badge: "SOTA Reasoning",
    tags: ["Reasoning", "GRPO", "Chain-of-Thought"],
  },
  {
    id: "gpt3-few-shot",
    title: "Language Models are Few-Shot Learners",
    leadAuthor: "Tom B. Brown et al. · OpenAI",
    authors: "Tom B. Brown et al. (OpenAI)",
    year: 2020,
    venue: "NeurIPS 2020",
    category: "Foundations",
    breakthrough:
      "Scaled autoregressive models to 175B parameters, showing task fine-tuning can be bypassed through in-context few-shot prompt conditioning.",
    keyEquation: "P(x_{1:T}) = \\prod_{t=1}^T P(x_t \\mid x_1, \\dots, x_{t-1})",
    citations: "45,000+ citations",
    arxivUrl: "https://arxiv.org/abs/2005.14165",
    pdfUrl: "https://arxiv.org/pdf/2005.14165.pdf",
    badge: "Scaling Paradigm",
    tags: ["GPT-3", "In-Context Learning", "Scaling Laws"],
  },
  {
    id: "alphago-zero",
    title: "Mastering the Game of Go without Human Knowledge",
    leadAuthor: "David Silver et al. · DeepMind",
    authors: "Silver, Schrittwieser, Simonyan, Antonoglou, Huang, Guez, Hubert, Baker, Lai, Bolton, Chen, Lillicrap, Hui, Sifre, van den Driessche, Graepel, Hassabis (DeepMind)",
    year: 2017,
    venue: "Nature 550, 354–359",
    category: "Reasoning",
    breakthrough:
      "Replaced human expert heuristic games with tabula rasa dual policy-value neural networks trained exclusively by self-play reinforcement learning and MCTS.",
    keyEquation: "l = (z - v)^2 - \\boldsymbol{\\pi}^T \\log \\mathbf{p} + c \\|\\theta\\|^2",
    citations: "16,000+ citations",
    arxivUrl: "https://www.nature.com/articles/nature24270",
    pdfUrl: "https://storage.googleapis.com/deepmind-media/alphago/AlphaGoZeroNaturePaper.pdf",
    badge: "Tabula Rasa AI",
    tags: ["MCTS", "Self-Play RL", "DeepMind"],
  },
  {
    id: "nerf-neural-radiance-fields",
    title: "NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis",
    leadAuthor: "Ben Mildenhall et al. · UC Berkeley",
    authors: "Mildenhall, Srinivasan, Tancik, Barron, Ramamoorthi, Ng (UC Berkeley, Google Research, UCSD)",
    year: 2020,
    venue: "ECCV 2020",
    category: "Generative",
    breakthrough:
      "Parameterized 5D volumetric scenes (x, y, z, θ, φ) into spatial radiance and density with MLPs, synthesizing photorealistic novel views via differentiable volume rendering.",
    keyEquation: "C(\\mathbf{r}) = \\int_{t_n}^{t_f} T(t) \\sigma(\\mathbf{r}(t)) \\mathbf{c}(\\mathbf{r}(t), \\mathbf{d}) \\, dt",
    citations: "11,000+ citations",
    arxivUrl: "https://arxiv.org/abs/2003.08934",
    pdfUrl: "https://arxiv.org/pdf/2003.08934.pdf",
    badge: "3D Spatial AI",
    tags: ["NeRF", "Volume Rendering", "3D Vision"],
  },
  {
    id: "rag-knowledge-intensive",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    leadAuthor: "Patrick Lewis et al. · Meta AI",
    authors: "Patrick Lewis, Ethan Perez, Aleksandara Piktus, Fabio Petroni, Vladimir Karpukhin, Naman Goyal, Heinrich Küttler, Mike Lewis, Wen-tau Yih, Tim Rocktäschel, Sebastian Riedel, Douwe Kiela (Meta AI)",
    year: 2020,
    venue: "NeurIPS 2020",
    category: "Systems",
    breakthrough:
      "Coupled parametric pre-trained language models with dense vector retrieval indices, creating the modern RAG paradigm to eliminate factual hallucinations.",
    keyEquation: "p_{\\text{RAG}}(y \\mid x) = \\sum_{z \\in \\text{top-k}} p_\\eta(z \\mid x) \\prod_{i}^N p_\\theta(y_i \\mid x, z, y_{1:i-1})",
    citations: "7,500+ citations",
    arxivUrl: "https://arxiv.org/abs/2005.11401",
    pdfUrl: "https://arxiv.org/pdf/2005.11401.pdf",
    badge: "Production AI",
    tags: ["RAG", "Vector Search", "Information Retrieval"],
  },
  {
    id: "qlora-quantized-finetuning",
    title: "QLoRA: Efficient Finetuning of Quantized LLMs",
    leadAuthor: "Tim Dettmers et al. · Univ of Washington",
    authors: "Tim Dettmers, Artidoro Pagnoni, Ari Holtzman, Luke Zettlemoyer (Univ of Washington)",
    year: 2023,
    venue: "NeurIPS 2023",
    category: "Optimization",
    breakthrough:
      "Introduced 4-bit NormalFloat (NF4) quantization and Paged Optimizers, enabling fine-tuning of 65B parameter models on a single consumer 48GB GPU.",
    keyEquation: "q_i = \\text{sign}(x) \\cdot \\arg\\min_j |q_j - |x||",
    citations: "6,000+ citations",
    arxivUrl: "https://arxiv.org/abs/2305.14314",
    pdfUrl: "https://arxiv.org/pdf/2305.14314.pdf",
    badge: "Quantization Pioneer",
    tags: ["QLoRA", "4-Bit NF4", "GPU Optimization"],
  },
];

export const SEMINAL_BOOKS: SeminalBook[] = [
  {
    id: "deep-learning-goodfellow",
    title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
    subtitle: "The definitive MIT Press foundational textbook on deep learning theory and applied architectures",
    year: 2016,
    level: "Foundational",
    category: "Deep Learning",
    summary:
      "Widely known as the 'Deep Learning Bible'. Begins with linear algebra and numerical optimization, then thoroughly builds convolutional networks, sequence models, and deep generative models.",
    keyTopics: [
      "Applied Math & Linear Algebra",
      "Backpropagation & Numerical Optimization",
      "Convolutional Networks (CNNs)",
      "Recurrent & Recursive Networks",
      "Deep Generative Models & VAEs",
    ],
    readUrl: "https://www.deeplearningbook.org/",
    isFreeOnline: true,
    accentColor: "from-blue-600 to-indigo-700",
    pricePKR: 1850,
    priceUSD: 65,
    amazonUrl: "https://www.amazon.com/dp/0262035618",
    isbn: "978-0262035613",
    pages: 800,
  },
  {
    id: "prml-bishop",
    title: "Pattern Recognition and Machine Learning",
    author: "Christopher M. Bishop",
    subtitle: "The gold-standard Bayesian and probabilistic treatment of statistical machine learning",
    year: 2006,
    level: "Intermediate",
    category: "Machine Learning",
    summary:
      "A rigorous, mathematically exact masterpiece. Formulates machine learning through Bayesian probability theory, maximum likelihood, kernel methods, variational inference, and graphical models.",
    keyTopics: [
      "Bayesian Probability & Distributions",
      "Linear Models for Regression & Classification",
      "Kernel Methods & Gaussian Processes",
      "EM Algorithm & Mixture Models",
      "Bayesian Graphical Models",
    ],
    readUrl: "https://www.microsoft.com/en-us/research/people/cmbishop/prml-book/",
    isFreeOnline: true,
    accentColor: "from-teal-600 to-emerald-700",
    pricePKR: 1950,
    priceUSD: 85,
    amazonUrl: "https://www.amazon.com/dp/0387310738",
    isbn: "978-0387310732",
    pages: 738,
  },
  {
    id: "reinforcement-learning-sutton-barto",
    title: "Reinforcement Learning: An Introduction",
    author: "Richard S. Sutton & Andrew G. Barto",
    subtitle: "The authoritative MIT Press reference for Markov decision processes, dynamic programming, and actor-critic algorithms",
    year: 2018,
    level: "Intermediate",
    category: "Reinforcement Learning",
    summary:
      "Written by the pioneers of RL. Provides deep intuitive and formal derivations for multi-armed bandits, finite MDPs, Bellman equations, Monte Carlo methods, TD learning, and policy gradients.",
    keyTopics: [
      "Markov Decision Processes & Bellman Equations",
      "Dynamic Programming & Policy Iteration",
      "Temporal-Difference (TD) Learning",
      "Function Approximation & Deep Q-Networks",
      "Policy Gradients & Actor-Critic Architectures",
    ],
    readUrl: "http://incompleteideas.net/book/the-book-2nd.html",
    isFreeOnline: true,
    accentColor: "from-amber-600 to-orange-700",
    pricePKR: 1750,
    priceUSD: 60,
    amazonUrl: "https://www.amazon.com/dp/0262039249",
    isbn: "978-0262039246",
    pages: 552,
  },
  {
    id: "designing-data-intensive-applications",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    subtitle: "The big ideas behind reliable, scalable, and maintainable data systems powering modern AI",
    year: 2017,
    level: "Advanced",
    category: "Systems & Data",
    summary:
      "The undisputed classic for understanding the systems layer beneath AI. Examines LSM-trees, B-trees, data encoding, replication topologies, distributed consensus (Paxos/Raft), and stream processing.",
    keyTopics: [
      "Storage Engines (LSM-Trees vs B-Trees)",
      "Replication, Quorums & Leaderless Consistency",
      "Partitioning & Distributed Transactions",
      "Consensus Protocols & Split-Brain Mitigation",
      "Batch & Stream Processing Pipelines",
    ],
    readUrl: "https://dataintensive.net/",
    isFreeOnline: false,
    accentColor: "from-rose-600 to-red-700",
    pricePKR: 1650,
    priceUSD: 42,
    amazonUrl: "https://www.amazon.com/dp/1449373321",
    isbn: "978-1449373320",
    pages: 616,
  },
  {
    id: "understanding-deep-learning-prince",
    title: "Understanding Deep Learning",
    author: "Simon J.D. Prince",
    subtitle: "Modern MIT Press textbook with unmatched visual intuition bridging math to Transformers and Diffusion",
    year: 2023,
    level: "Foundational",
    category: "Deep Learning",
    summary:
      "A modern tour de force that translates abstract matrix transformations into intuitive 2D/3D geometric visualisations. Covers loss landscapes, self-attention, diffusion models, and alignment.",
    keyTopics: [
      "Geometric Visualizations of Linear Models",
      "Loss Surfaces & Optimization Geometry",
      "Modern Residual Networks & LayerNorm",
      "Transformers & Multi-Head Self-Attention",
      "Diffusion Models & Continuous Flow Matching",
    ],
    readUrl: "https://udlbook.github.io/udlbook/",
    isFreeOnline: true,
    accentColor: "from-purple-600 to-violet-700",
    pricePKR: 1950,
    priceUSD: 70,
    amazonUrl: "https://www.amazon.com/dp/0262048647",
    isbn: "978-0262048644",
    pages: 544,
  },
  {
    id: "math-for-machine-learning",
    title: "Mathematics for Machine Learning",
    author: "Marc Peter Deisenroth, A. Aldo Faisal, Cheng Soon Ong",
    subtitle: "The mathematical foundations: linear algebra, calculus, probability, and optimization in one volume",
    year: 2020,
    level: "Foundational",
    category: "Math & Theory",
    summary:
      "Splits machine learning into two halves: Part I lays out linear algebra, analytic geometry, matrix decompositions, vector calculus, and probability. Part II shows how these construct PCA and SVMs.",
    keyTopics: [
      "Vector Spaces & Basis Transformations",
      "Matrix Decompositions (SVD & Eigendecomposition)",
      "Vector Calculus & Matrix Gradients",
      "Continuous Probability & Gaussian Processes",
      "Dimensionality Reduction (PCA) from First Principles",
    ],
    readUrl: "https://mml-book.github.io/",
    isFreeOnline: true,
    accentColor: "from-cyan-600 to-blue-700",
    pricePKR: 1550,
    priceUSD: 48,
    amazonUrl: "https://www.amazon.com/dp/110845514X",
    isbn: "978-1108455145",
    pages: 398,
  },
];

export const STEM_TEXTBOOKS: StemTextbook[] = [
  {
    id: "pctb-physics-11",
    grade: "11th",
    subject: "Physics",
    board: "Punjab Board (PCTB)",
    title: "Physics Class 11 (FSc Pre-Engineering)",
    chaptersCount: 11,
    description:
      "Official curriculum textbook covering measurements, vectors, motion, work and energy, rotational mechanics, fluid dynamics, oscillations, physical optics, and thermodynamics.",
    coreTopics: [
      "Vectors & Equilibrium",
      "Force & Motion (Newton's Laws & Momentum)",
      "Work, Energy & Gravitational Potential",
      "Circular Motion & Moment of Inertia",
      "Thermodynamics & Carnot Engine",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/11th/physics",
    practiceHref: "/academy/exam-prep?grade=11th",
  },
  {
    id: "pctb-math-11",
    grade: "11th",
    subject: "Mathematics",
    board: "Punjab Board (PCTB)",
    title: "Mathematics Class 11 (Algebra & Trigonometry)",
    chaptersCount: 14,
    description:
      "Foundational pure mathematics for engineering. Complex numbers, matrices & determinants, quadratic equations, permutations & combinations, mathematical induction, and trigonometric identities.",
    coreTopics: [
      "Complex Number System & Argand Diagrams",
      "Matrices, Inverses & Cramer's Rule",
      "Sequences, Series & Binomial Theorem",
      "Fundamental Trigonometric Identities",
      "Inverse Trigonometric Functions",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/11th/math",
    practiceHref: "/academy/exam-prep?grade=11th",
  },
  {
    id: "pctb-physics-12",
    grade: "12th",
    subject: "Physics",
    board: "Punjab Board (PCTB)",
    title: "Physics Class 12 (Electromagnetism & Modern Physics)",
    chaptersCount: 10,
    description:
      "Advanced school physics covering electrostatics, current electricity, electromagnetism, electromagnetic induction, alternating current, physics of solids, electronics, and nuclear physics.",
    coreTopics: [
      "Electrostatics & Gauss's Law",
      "Ampere's Law & Faraday's Induction",
      "Alternating Currents (RLC Circuits)",
      "Semiconductor Diodes & Transistors",
      "Special Relativity & Atomic Spectra",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/12th/physics",
    practiceHref: "/academy/exam-prep?grade=12th",
  },
  {
    id: "pctb-math-12",
    grade: "12th",
    subject: "Mathematics",
    board: "Punjab Board (PCTB)",
    title: "Mathematics Class 12 (Calculus & Analytic Geometry)",
    chaptersCount: 7,
    description:
      "The critical mathematical prerequisite for artificial intelligence: limits, continuous functions, derivatives, integration techniques, analytic geometry (lines, circles, conics), and vectors in 3D.",
    coreTopics: [
      "Functions & Limits (Epsilon-Delta Intuition)",
      "Differentiation & Chain Rule",
      "Integration Techniques & Area Under Curves",
      "Analytic Geometry of Straight Lines",
      "Conic Sections (Parabola, Ellipse, Hyperbola)",
      "Vectors & Cross Products in 3-Space",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/12th/math",
    practiceHref: "/academy/exam-prep?grade=12th",
  },
  {
    id: "pctb-cs-11",
    grade: "11th",
    subject: "Computer Science",
    board: "Punjab Board (PCTB)",
    title: "Computer Science Class 11 (Hardware, Networks & OS)",
    chaptersCount: 10,
    description:
      "Introduction to information technology: computing systems, system architecture, CPU registers, data communication, network topologies, computer security, and operating system kernels.",
    coreTopics: [
      "Basics of Information Technology",
      "Information Networks & Topologies",
      "Data Communications & Modems",
      "CPU Architecture, Registers & Bus Cycles",
      "Computer Security & Antivirus Concepts",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/11th/computer",
    practiceHref: "/academy/exam-prep?grade=11th",
  },
  {
    id: "pctb-cs-12",
    grade: "12th",
    subject: "Computer Science",
    board: "Punjab Board (PCTB)",
    title: "Computer Science Class 12 (C Programming & Relational Databases)",
    chaptersCount: 14,
    description:
      "Core procedural software engineering: relational database systems (ER models, SQL, normalization) and structured programming in C (variables, control structures, loops, functions, and pointers).",
    coreTopics: [
      "Data Basics & Database Management Systems",
      "Entity-Relationship (ER) Modeling & Normalization",
      "MS Access & Structured Query Language (SQL)",
      "Getting Started with C Language & Syntax",
      "Control Structures (If-Else, Switch, Loops)",
      "Functions & Pointers in C",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/12th/computer",
    practiceHref: "/academy/exam-prep?grade=12th",
  },
  {
    id: "pctb-physics-9",
    grade: "9th",
    subject: "Physics",
    board: "Punjab Board (PCTB)",
    title: "Physics Class 9 (Mechanics & Matter)",
    chaptersCount: 9,
    description:
      "First exposure to classical physics: physical quantities and measurements, kinematics, dynamics, turning effect of forces, gravitation, work and energy, properties of matter, and thermal properties.",
    coreTopics: [
      "Physical Quantities & Vernier/Screw Gauge",
      "Kinematics (Equations of Motion)",
      "Dynamics (Newton's Laws & Friction)",
      "Turning Effect of Forces & Center of Gravity",
      "Universal Gravitation & Orbital Velocity",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/9th/physics",
    practiceHref: "/academy/exam-prep?grade=9th",
  },
  {
    id: "pctb-math-9",
    grade: "9th",
    subject: "Mathematics",
    board: "Punjab Board (PCTB)",
    title: "Mathematics Class 9 (Real Numbers, Matrices & Geometry)",
    chaptersCount: 17,
    description:
      "Matrices and determinants, real and complex numbers, logarithms, algebraic expressions and formulas, algebraic manipulation, linear equations, coordinate geometry, and congruent triangles.",
    coreTopics: [
      "Matrices, Determinants & Inverse Methods",
      "Real & Complex Number Operations",
      "Logarithms & Scientific Notation",
      "Algebraic Formulas & Factorization",
      "Coordinate Geometry & Distance Formula",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/9th/math",
    practiceHref: "/academy/exam-prep?grade=9th",
  },
  {
    id: "pctb-physics-10",
    grade: "10th",
    subject: "Physics",
    board: "Punjab Board (PCTB)",
    title: "Physics Class 10 (Waves, Electricity & Nuclear)",
    chaptersCount: 9,
    description:
      "Simple harmonic motion and waves, sound, geometrical optics, electrostatics, current electricity, electromagnetism, basic electronics, information and communication technology, and atomic physics.",
    coreTopics: [
      "Simple Harmonic Motion & Resonance",
      "Geometrical Optics, Lenses & Mirrors",
      "Coulomb's Law, Capacitance & Electric Field",
      "Ohm's Law, Series & Parallel Resistors",
      "Logic Gates & Digital Electronics",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/10th/physics",
    practiceHref: "/academy/exam-prep?grade=10th",
  },
  {
    id: "pctb-math-10",
    grade: "10th",
    subject: "Mathematics",
    board: "Punjab Board (PCTB)",
    title: "Mathematics Class 10 (Quadratic Equations, Sets & Statistics)",
    chaptersCount: 13,
    description:
      "Quadratic equations and formulas, theory of quadratic equations, variations, partial fractions, sets and functions, basic statistics (mean, variance, standard deviation), and practical geometry.",
    coreTopics: [
      "Quadratic Formula & Completing Square",
      "Discriminant & Roots Analysis",
      "Partial Fraction Decomposition",
      "Sets, Venn Diagrams & Binary Relations",
      "Measures of Central Dispersion (Variance & SD)",
    ],
    portalUrl: "https://pctb.punjab.gov.pk/E-Books",
    academyHref: "/academy/10th/math",
    practiceHref: "/academy/exam-prep?grade=10th",
  },
];
