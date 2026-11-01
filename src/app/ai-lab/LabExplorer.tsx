"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Sparkles,
  Network,
  Compass,
  Database,
  Binary,
  Rocket,
  Flame,
  BarChart2,
  Waves,
  Zap,
  Beaker,
  Dna,
  Gamepad2,
  Search,
  CheckCircle2,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Layers,
  Calculator,
  TrendingUp,
  Atom,
  Workflow,
  Cpu,
  RefreshCw,
  ArrowLeft,
  X,
  Brain,
} from "lucide-react";

// AI Workstations
import { NeuralPlayground } from "@/components/lab/NeuralPlayground";
import { AttentionStudio } from "@/components/lab/AttentionStudio";
import { ConvolutionStudio } from "@/components/lab/ConvolutionStudio";
import { OptimizerArena } from "@/components/lab/OptimizerArena";
import { VectorRagExplorer } from "@/components/lab/VectorRagExplorer";
import { TokenSamplerStudio } from "@/components/lab/TokenSamplerStudio";
import { QuantizationStudio } from "@/components/lab/QuantizationStudio";
import { ReinforcementLearningLab } from "@/components/lab/ReinforcementLearningLab";
import { DiffusionNoiseLab } from "@/components/lab/DiffusionNoiseLab";
import { LoRAAdapterLab } from "@/components/lab/LoRAAdapterLab";
import { MixtureOfExpertsLab } from "@/components/lab/MixtureOfExpertsLab";
import { PromptHallucinationLab } from "@/components/lab/PromptHallucinationLab";
import { AgenticToolCallStudio } from "@/components/lab/AgenticToolCallStudio";

// STEM Workstations
// Physics
import { KinematicsSimulator } from "@/components/lab/stem/KinematicsSimulator";
import { WaveOpticsLab } from "@/components/lab/stem/WaveOpticsLab";
import { ElectricCircuitLab } from "@/components/lab/stem/ElectricCircuitLab";
import { IdealGasCarnotLab } from "@/components/lab/stem/IdealGasCarnotLab";
import { LorentzElectromagnetismLab } from "@/components/lab/stem/LorentzElectromagnetismLab";

// Mathematics
import { MatrixTransformLab } from "@/components/lab/stem/MatrixTransformLab";
import { CalculusTangentLab } from "@/components/lab/stem/CalculusTangentLab";
import { VectorProjectionLab } from "@/components/lab/stem/VectorProjectionLab";
import { RiemannIntegralLab } from "@/components/lab/stem/RiemannIntegralLab";
import { NormalDistributionLab } from "@/components/lab/stem/NormalDistributionLab";
import { FourierTransformLab } from "@/components/lab/stem/FourierTransformLab";

// Chemistry
import { ChemicalKineticsLab } from "@/components/lab/stem/ChemicalKineticsLab";
import { AcidBaseTitrationLab } from "@/components/lab/stem/AcidBaseTitrationLab";
import { AtomicOrbitalsLab } from "@/components/lab/stem/AtomicOrbitalsLab";
import { ChemicalEquilibriumLab } from "@/components/lab/stem/ChemicalEquilibriumLab";

// Computer Science
import { LogicCircuitLab } from "@/components/lab/stem/LogicCircuitLab";
import { SortingAlgorithmLab } from "@/components/lab/stem/SortingAlgorithmLab";
import { GraphPathfindingLab } from "@/components/lab/stem/GraphPathfindingLab";
import { DataStructureTreeLab } from "@/components/lab/stem/DataStructureTreeLab";

// Biology
import { DnaTranscriptionLab } from "@/components/lab/stem/DnaTranscriptionLab";
import { MendelianGeneticsLab } from "@/components/lab/stem/MendelianGeneticsLab";
import { EnzymeKineticsLab } from "@/components/lab/stem/EnzymeKineticsLab";

// D3 Graph & Mermaid Roadmap
import { DependencyGraph } from "@/components/lab/DependencyGraph";
import { MermaidRoadmapLab } from "@/components/lab/MermaidRoadmapLab";

export type LabCategoryKey =
  | "all"
  | "ai"
  | "math"
  | "physics"
  | "compsci"
  | "chemistry"
  | "biology"
  | "graph";

export type TrackKey = "all" | "stem" | "aiml";

export interface LabDefinition {
  id: string;
  track: "stem" | "aiml";
  category: "ai" | "math" | "physics" | "compsci" | "chemistry" | "biology" | "graph";
  categoryLabel: string;
  label: string;
  badge: string;
  iconName: string;
  schoolTopic: string;
  aiBridgeTopic: string;
  component: React.ComponentType<any>;
}

export const AIML_LAB_REGISTRY: LabDefinition[] = [
  // --- AI FLAGSHIPS ---
  {
    id: "attention-studio",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Self-Attention QKV & Heatmaps",
    badge: "Transformers",
    iconName: "Zap",
    schoolTopic: "Dot Products & Matrix Normalization",
    aiBridgeTopic: "Transformer Multi-Head Scaled Dot-Product Attention Core",
    component: AttentionStudio,
  },
  {
    id: "neural-playground",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Neural Playground & Non-Linear Boundaries",
    badge: "Deep Learning",
    iconName: "Brain",
    schoolTopic: "Nonlinear Functions & Optimization",
    aiBridgeTopic: "Multi-layer Perceptron, ReLU activations & Gradient Backprop",
    component: NeuralPlayground,
  },
  {
    id: "vector-rag",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Vector RAG & Semantic Chunk Search",
    badge: "Information Retrieval",
    iconName: "Database",
    schoolTopic: "High-Dimensional Vector Geometry",
    aiBridgeTopic: "Dense Embeddings, Cosine Similarity & LLM Knowledge Augmentation",
    component: VectorRagExplorer,
  },
  {
    id: "quantization-studio",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Weight Quantization (FP32 → INT8/INT4)",
    badge: "Systems & Edge",
    iconName: "Cpu",
    schoolTopic: "Binary Bit Representation & Rounding Error",
    aiBridgeTopic: "Model Compression, Tensor Core Acceleration & On-Device LLMs",
    component: QuantizationStudio,
  },
  {
    id: "lora-adapter",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "LoRA Low-Rank Decomposition (W₀ + BA)",
    badge: "Fine-Tuning",
    iconName: "Layers",
    schoolTopic: "Matrix Rank & Low-Rank Approximations",
    aiBridgeTopic: "Parameter-Efficient Fine-Tuning (PEFT) of 70B+ Frontier Models",
    component: LoRAAdapterLab,
  },
  {
    id: "moe-lab",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Mixture-of-Experts (MoE) Routing",
    badge: "Architecture",
    iconName: "Workflow",
    schoolTopic: "Conditional Probability & Softmax Gating",
    aiBridgeTopic: "Sparse Router Top-K Dispatching in Mixtral, Gemini & DeepSeek",
    component: MixtureOfExpertsLab,
  },
  {
    id: "diffusion-noise",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Diffusion Forward & Reverse Denoising",
    badge: "Generative AI",
    iconName: "Sparkles",
    schoolTopic: "Markov Chains & Gaussian Noise Perturbations",
    aiBridgeTopic: "Score-Based Reverse Diffusion & Latent Image Generation",
    component: DiffusionNoiseLab,
  },
  {
    id: "optimizer-arena",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Optimizer Arena (SGD vs Momentum vs Adam)",
    badge: "Training",
    iconName: "Sliders",
    schoolTopic: "Multivariable Calculus Gradients & Saddles",
    aiBridgeTopic: "Loss Landscape Traversal, Learning Rates & Gradient Acceleration",
    component: OptimizerArena,
  },
  {
    id: "token-sampler",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Token Sampler (Temp, Top-K, Top-P)",
    badge: "Inference",
    iconName: "Sliders",
    schoolTopic: "Discrete Probability Mass Functions",
    aiBridgeTopic: "Decoding Strategies, Determinism vs Creativity in LLM Outputs",
    component: TokenSamplerStudio,
  },
  {
    id: "convolution-studio",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "2D Convolution Kernel Filtering",
    badge: "Computer Vision",
    iconName: "Layers",
    schoolTopic: "Matrix Sliding Windows & Kernels",
    aiBridgeTopic: "Feature Maps, Edge Detection & Convolutional Neural Networks",
    component: ConvolutionStudio,
  },
  {
    id: "rl-lab",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Reinforcement Learning & Q-Learning Agent",
    badge: "RL & RLHF",
    iconName: "Gamepad2",
    schoolTopic: "State-Action Markov Decision Processes",
    aiBridgeTopic: "Bellman Optimality, Policy Optimization & Alignment (RLHF)",
    component: ReinforcementLearningLab,
  },
  {
    id: "agentic-tools",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Agentic Function Calling & JSON Schemas",
    badge: "Agents",
    iconName: "Cpu",
    schoolTopic: "Deterministic State Machines & APIs",
    aiBridgeTopic: "Autonomous Tool Use, Reflection Loops & Multi-Agent Coordination",
    component: AgenticToolCallStudio,
  },
  {
    id: "prompt-hallucination",
    track: "aiml",
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Prompt Engineering & Grounding Studio",
    badge: "Prompting",
    iconName: "Sparkles",
    schoolTopic: "Context Window Compression & Evidence",
    aiBridgeTopic: "System Prompt Steering, Few-Shot In-Context Learning & Citation Guardrails",
    component: PromptHallucinationLab,
  },

  // --- KNOWLEDGE GRAPH & ROADMAP ---
  {
    id: "stem-ai-graph",
    track: "aiml",
    category: "graph",
    categoryLabel: "Knowledge Graph",
    label: "D3 Interactive STEM ⇄ AI Dependency Graph",
    badge: "Knowledge Graph",
    iconName: "Network",
    schoolTopic: "Pakistani Matric & Intermediate STEM Curricula",
    aiBridgeTopic: "Every High School Formula Mapped to Frontier AI Systems",
    component: DependencyGraph,
  },
  {
    id: "roadmap-studio",
    track: "aiml",
    category: "graph",
    categoryLabel: "Roadmap Studio",
    label: "Mermaid Interactive AI Roadmap & Architect",
    badge: "Curriculum",
    iconName: "Workflow",
    schoolTopic: "Curriculum Pathways & Milestones",
    aiBridgeTopic: "Comprehensive Stage 0 to Stage 5 AI Engineer Trajectory",
    component: MermaidRoadmapLab,
  },

];

export const STEM_LAB_REGISTRY: LabDefinition[] = [
  // --- MATHEMATICS ---
  {
    id: "matrix-transform",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "2D Linear Transformations & Eigenvectors",
    badge: "Linear Algebra",
    iconName: "Layers",
    schoolTopic: "Class 9 & 11 Math: Determinants, Inverses & Coordinate Bases",
    aiBridgeTopic: "Tensor Core GEMM, PCA, SVD & Embedding Space Projections",
    component: MatrixTransformLab,
  },
  {
    id: "calculus-tangent",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Differential Calculus & Tangent Slopes",
    badge: "Calculus",
    iconName: "TrendingUp",
    schoolTopic: "Class 12 Math Ch 2: Limits, Secants, Chain Rule & Extrema",
    aiBridgeTopic: "Automatic Differentiation (Autograd) & Gradient Descent Trajectories",
    component: CalculusTangentLab,
  },
  {
    id: "vector-projection",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Vector Projections & Dot Products",
    badge: "Vectors",
    iconName: "Compass",
    schoolTopic: "Class 11 Math Ch 7: Scalar Products & Projections",
    aiBridgeTopic: "Cosine Similarity, Document Ranking & Semantic Closeness",
    component: VectorProjectionLab,
  },
  {
    id: "riemann-integral",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Riemann Integration & Slice Sums",
    badge: "Integration",
    iconName: "Calculator",
    schoolTopic: "Class 12 Math Ch 3: Definite Integrals & Fundamental Theorem",
    aiBridgeTopic: "Area Under Curve (ROC-AUC) & Continuous Expectation Integrals",
    component: RiemannIntegralLab,
  },
  {
    id: "normal-dist",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Gaussian Distribution & Variance",
    badge: "Statistics",
    iconName: "BarChart2",
    schoolTopic: "Class 10 & 11 Math: Mean, Variance & Z-Scores",
    aiBridgeTopic: "LayerNorm, Weight Initialization & Diffusion Noise Schedules",
    component: NormalDistributionLab,
  },
  {
    id: "fourier-transform",
    track: "stem",
    category: "math",
    categoryLabel: "Mathematics",
    label: "Discrete Fourier Transform (DFT)",
    badge: "Signals",
    iconName: "Waves",
    schoolTopic: "Class 11 & 12: Trigonometric Series & Harmonics",
    aiBridgeTopic: "Audio Spectrograms (Whisper), Signal AI & Vision Fourier Features",
    component: FourierTransformLab,
  },

  // --- PHYSICS ---
  {
    id: "kinematics",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Kinematics & Parabolic Trajectories",
    badge: "Mechanics",
    iconName: "Rocket",
    schoolTopic: "Class 9 & 11 Physics: Projectile Equations of Motion",
    aiBridgeTopic: "Robot Kinematics, Autonomous Vehicle Pathing & Physics-Informed ML (PINNs)",
    component: KinematicsSimulator,
  },
  {
    id: "wave-optics",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Wave Optics & Interference Fringes",
    badge: "Optics",
    iconName: "Waves",
    schoolTopic: "Class 11 Physics Ch 9: Double-Slit Diffraction & Phase",
    aiBridgeTopic: "Rotary Position Embeddings (RoPE) & Sinusoidal Attention Biases",
    component: WaveOpticsLab,
  },
  {
    id: "electric-circuits",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "RC Circuits & Exponential Decay",
    badge: "Electricity",
    iconName: "Zap",
    schoolTopic: "Class 10 Ch 14 & Class 12 Ch 13: Ohm's Law & Capacitance",
    aiBridgeTopic: "Spiking Neural Networks (SNNs) & Neuromorphic Chip Computing",
    component: ElectricCircuitLab,
  },
  {
    id: "ideal-gas",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Thermodynamics & Carnot Cycle",
    badge: "Thermodynamics",
    iconName: "Flame",
    schoolTopic: "Class 11 Physics Ch 11: Gas Laws & Thermodynamic Efficiency",
    aiBridgeTopic: "Simulated Annealing & Energy-Based Generative Models",
    component: IdealGasCarnotLab,
  },
  {
    id: "lorentz-force",
    track: "stem",
    category: "physics",
    categoryLabel: "Physics",
    label: "Lorentz Force & Cyclotron Radius",
    badge: "Electromagnetism",
    iconName: "Zap",
    schoolTopic: "Class 12 Physics Ch 14: Cross-Product F = q(v × B)",
    aiBridgeTopic: "Hamiltonian Neural Networks & Fusion Plasma AI Control",
    component: LorentzElectromagnetismLab,
  },

  // --- COMPUTER SCIENCE ---
  {
    id: "logic-circuits",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Logic Gates & Boolean Algebra",
    badge: "Hardware",
    iconName: "Binary",
    schoolTopic: "Class 10 CS: AND, OR, XOR Gates & Truth Tables",
    aiBridgeTopic: "Digital Circuit Synthesis & Silicon ASIC Acceleration",
    component: LogicCircuitLab,
  },
  {
    id: "sorting-algorithms",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Sorting Algorithms Benchmark",
    badge: "Algorithms",
    iconName: "Sliders",
    schoolTopic: "Class 11 CS: Bubble, Selection, Merge & Quick Sort",
    aiBridgeTopic: "Algorithmic Complexity, Vector Top-K Selection & Parallel Kernels",
    component: SortingAlgorithmLab,
  },
  {
    id: "graph-pathfinding",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Graph Pathfinding (Dijkstra / A*)",
    badge: "Graph Theory",
    iconName: "Network",
    schoolTopic: "Class 12 CS: Graphs, Adjacency Lists & Heuristics",
    aiBridgeTopic: "Graph Neural Networks (GNNs) & Tree Search in Reasoning Models",
    component: GraphPathfindingLab,
  },
  {
    id: "data-structures-tree",
    track: "stem",
    category: "compsci",
    categoryLabel: "Computer Science",
    label: "Binary Search Trees & Traversals",
    badge: "Data Structures",
    iconName: "Workflow",
    schoolTopic: "Class 11 CS: Trees, Nodes & Recursion",
    aiBridgeTopic: "Decision Tree Ensembles (XGBoost), KD-Trees & KD-Vector Search",
    component: DataStructureTreeLab,
  },

  // --- CHEMISTRY ---
  {
    id: "chemical-kinetics",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Reaction Rates & Activation Energy",
    badge: "Physical Chem",
    iconName: "Beaker",
    schoolTopic: "Class 11 Chemistry: Arrhenius Equation & Catalysis",
    aiBridgeTopic: "Molecular Dynamics AI & Generative Drug Discovery",
    component: ChemicalKineticsLab,
  },
  {
    id: "titration-lab",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Acid-Base Titration & pH Curves",
    badge: "Equilibrium",
    iconName: "Beaker",
    schoolTopic: "Class 10 & 11 Chemistry: Buffer Solutions & Equivalence Points",
    aiBridgeTopic: "Chemical Equilibrium Optimization & Continuous Process AI",
    component: AcidBaseTitrationLab,
  },
  {
    id: "atomic-orbitals",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Quantum Atomic Orbitals (s, p, d)",
    badge: "Quantum Chem",
    iconName: "Atom",
    schoolTopic: "Class 11 Chemistry: Quantum Numbers & Electron Clouds",
    aiBridgeTopic: "Equivariant Graph Neural Networks for Quantum Molecular Modeling",
    component: AtomicOrbitalsLab,
  },
  {
    id: "chemical-equilibrium",
    track: "stem",
    category: "chemistry",
    categoryLabel: "Chemistry",
    label: "Le Chatelier's Equilibrium Shifts",
    badge: "Thermodynamics",
    iconName: "Beaker",
    schoolTopic: "Class 11 Chemistry: Equilibrium Constant Kc & Stresses",
    aiBridgeTopic: "Constraint Satisfaction & Dynamic System Equilibrium",
    component: ChemicalEquilibriumLab,
  },

  // --- BIOLOGY ---
  {
    id: "dna-transcription",
    track: "stem",
    category: "biology",
    categoryLabel: "Biology",
    label: "DNA Transcription & Genetic Codons",
    badge: "Genetics",
    iconName: "Dna",
    schoolTopic: "Class 12 Biology: Central Dogma & Protein Synthesis",
    aiBridgeTopic: "Genomic Large Language Models (Evo, DNABERT) & Protein Folding",
    component: DnaTranscriptionLab,
  },
  {
    id: "mendelian-genetics",
    track: "stem",
    category: "biology",
    categoryLabel: "Biology",
    label: "Punnett Squares & Inheritance",
    badge: "Genetics",
    iconName: "Dna",
    schoolTopic: "Class 10 & 12 Biology: Dominant/Recessive Alleles",
    aiBridgeTopic: "Genetic Algorithms & Evolutionary Optimization in Hyperparameter Tuning",
    component: MendelianGeneticsLab,
  },
  {
    id: "enzyme-kinetics",
    track: "stem",
    category: "biology",
    categoryLabel: "Biology",
    label: "Michaelis-Menten Enzyme Saturation",
    badge: "Biochemistry",
    iconName: "Dna",
    schoolTopic: "Class 11 Biology: Substrate Binding & Vmax",
    aiBridgeTopic: "Non-Linear Curve Fitting & Bio-Informatics Neural Surrogates",
    component: EnzymeKineticsLab,
  },
];

export const LAB_REGISTRY: LabDefinition[] = [
  ...STEM_LAB_REGISTRY,
  ...AIML_LAB_REGISTRY,
];

export const LAB_ALIASES: Record<string, string> = {
  "matrix-mixing-eigenvectors": "matrix-transform",
  "gaussian-distributions": "normal-dist",
  "boolean-logic-gates": "logic-circuits",
  "vector-decomposition": "vector-projection",
  "simple-harmonic-motion": "wave-optics",
  "shm": "wave-optics",
  "logic-gates": "logic-circuits",
  "sorting": "sorting-algorithms",
  "pathfinding": "graph-pathfinding",
  "quantization": "quantization-studio",
  "attention": "attention-studio",
  "convolution": "convolution-studio",
  "optimizer": "optimizer-arena",
  "neural": "neural-playground",
  "kinematics-simulator": "kinematics",
  "wave-optics-lab": "wave-optics",
};

export const STEM_CATEGORY_TABS = [
  { id: "all", label: `All STEM (${STEM_LAB_REGISTRY.length})` },
  { id: "math", label: `Mathematics (${STEM_LAB_REGISTRY.filter((l) => l.category === "math").length})` },
  { id: "physics", label: `Physics (${STEM_LAB_REGISTRY.filter((l) => l.category === "physics").length})` },
  { id: "compsci", label: `Computer Science (${STEM_LAB_REGISTRY.filter((l) => l.category === "compsci").length})` },
  { id: "chemistry", label: `Chemistry (${STEM_LAB_REGISTRY.filter((l) => l.category === "chemistry").length})` },
  { id: "biology", label: `Biology (${STEM_LAB_REGISTRY.filter((l) => l.category === "biology").length})` },
];

export const AIML_CATEGORY_TABS = [
  { id: "all", label: `All AI / ML (${AIML_LAB_REGISTRY.length})` },
  { id: "ai", label: `AI Flagships (${AIML_LAB_REGISTRY.filter((l) => l.category === "ai").length})` },
  { id: "graph", label: `Roadmap & Graphs (${AIML_LAB_REGISTRY.filter((l) => l.category === "graph").length})` },
];

export const ALL_CATEGORY_TABS = [
  { id: "all", label: `All Labs (${LAB_REGISTRY.length})` },
  { id: "stem", label: `STEM Curriculum (${STEM_LAB_REGISTRY.length})` },
  { id: "aiml", label: `AI / ML Engineering (${AIML_LAB_REGISTRY.length})` },
  { id: "math", label: `Math (${STEM_LAB_REGISTRY.filter((l) => l.category === "math").length})` },
  { id: "physics", label: `Physics (${STEM_LAB_REGISTRY.filter((l) => l.category === "physics").length})` },
  { id: "compsci", label: `CS (${STEM_LAB_REGISTRY.filter((l) => l.category === "compsci").length})` },
  { id: "chemistry", label: `Chem (${STEM_LAB_REGISTRY.filter((l) => l.category === "chemistry").length})` },
  { id: "biology", label: `Bio (${STEM_LAB_REGISTRY.filter((l) => l.category === "biology").length})` },
  { id: "ai", label: `AI (${AIML_LAB_REGISTRY.filter((l) => l.category === "ai").length})` },
  { id: "graph", label: `Graph (${AIML_LAB_REGISTRY.filter((l) => l.category === "graph").length})` },
];

function getLabIcon(iconName: string) {
  switch (iconName) {
    case "Zap":
      return <Zap className="h-5 w-5" />;
    case "Brain":
      return <Brain className="h-5 w-5" />;
    case "Database":
      return <Database className="h-5 w-5" />;
    case "Cpu":
      return <Cpu className="h-5 w-5" />;
    case "Layers":
      return <Layers className="h-5 w-5" />;
    case "Workflow":
      return <Workflow className="h-5 w-5" />;
    case "Sparkles":
      return <Sparkles className="h-5 w-5" />;
    case "Sliders":
      return <Sliders className="h-5 w-5" />;
    case "Compass":
      return <Compass className="h-5 w-5" />;
    case "Calculator":
      return <Calculator className="h-5 w-5" />;
    case "TrendingUp":
      return <TrendingUp className="h-5 w-5" />;
    case "BarChart2":
      return <BarChart2 className="h-5 w-5" />;
    case "Waves":
      return <Waves className="h-5 w-5" />;
    case "Atom":
      return <Atom className="h-5 w-5" />;
    case "Beaker":
      return <Beaker className="h-5 w-5" />;
    case "Binary":
      return <Binary className="h-5 w-5" />;
    case "Dna":
      return <Dna className="h-5 w-5" />;
    case "Network":
      return <Network className="h-5 w-5" />;
    case "Gamepad2":
      return <Gamepad2 className="h-5 w-5" />;
    case "Rocket":
      return <Rocket className="h-5 w-5" />;
    case "Flame":
      return <Flame className="h-5 w-5" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

export function LabExplorer() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const activeLabId = searchParams.get("lab");
  const trackParam = searchParams.get("track");

  const [selectedTrack, setSelectedTrack] = useState<TrackKey>(() => {
    return trackParam === "stem" || trackParam === "aiml" ? trackParam : "all";
  });
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectedLabId, setInspectedLabId] = useState<string>("attention-studio");
  const [viewMode, setViewMode] = useState<"cockpit" | "matrix">("cockpit");

  // Pagination constants
  const CATALOG_PAGE_SIZE = 8;
  const DRAWER_PAGE_SIZE = 6;

  // Catalog pagination state
  const [catalogPage, setCatalogPage] = useState(1);

  // In-Workstation side-by-side navigation states
  const [isNavRailOpen, setIsNavRailOpen] = useState(true);
  const [navRailTrack, setNavRailTrack] = useState<TrackKey>("all");
  const [navRailSearch, setNavRailSearch] = useState("");
  const [navRailCategory, setNavRailCategory] = useState<string>("all");
  const [navRailPage, setNavRailPage] = useState(1);

  // Sync track and category from URL if present
  useEffect(() => {
    const t = searchParams.get("track");
    if (t === "stem" || t === "aiml" || t === "all") {
      setSelectedTrack(t);
    }
    const cat = searchParams.get("category");
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  const activeLab = useMemo(() => {
    if (!activeLabId) return null;
    const resolvedId = LAB_ALIASES[activeLabId] || activeLabId;
    return LAB_REGISTRY.find((l) => l.id === resolvedId) || null;
  }, [activeLabId]);

  // Sync nav rail track with active lab when active lab mounts
  useEffect(() => {
    if (activeLab) {
      setNavRailTrack(activeLab.track);
    }
  }, [activeLab?.id]);

  const currentLabIndex = useMemo(() => {
    if (!activeLab) return -1;
    return LAB_REGISTRY.findIndex((l) => l.id === activeLab.id);
  }, [activeLab]);

  const prevLab = useMemo(() => {
    if (currentLabIndex <= 0) return null;
    return LAB_REGISTRY[currentLabIndex - 1];
  }, [currentLabIndex]);

  const nextLab = useMemo(() => {
    if (currentLabIndex < 0 || currentLabIndex >= LAB_REGISTRY.length - 1) return null;
    return LAB_REGISTRY[currentLabIndex + 1];
  }, [currentLabIndex]);

  const handleTrackChange = (track: TrackKey) => {
    setSelectedTrack(track);
    setSelectedCategory("all");
    setCatalogPage(1);
  };

  const currentCategoryTabs = useMemo(() => {
    if (selectedTrack === "stem") return STEM_CATEGORY_TABS;
    if (selectedTrack === "aiml") return AIML_CATEGORY_TABS;
    return ALL_CATEGORY_TABS;
  }, [selectedTrack]);

  const trackLabs = useMemo(() => {
    if (selectedTrack === "stem") return STEM_LAB_REGISTRY;
    if (selectedTrack === "aiml") return AIML_LAB_REGISTRY;
    return LAB_REGISTRY;
  }, [selectedTrack]);

  // Catalog filtering & pagination
  const filteredLabs = useMemo(() => {
    return trackLabs.filter((lab) => {
      const matchesCategory =
        selectedCategory === "all" ||
        lab.category === selectedCategory ||
        (selectedTrack === "all" && lab.track === selectedCategory);
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lab.label.toLowerCase().includes(q) ||
        lab.badge.toLowerCase().includes(q) ||
        lab.schoolTopic.toLowerCase().includes(q) ||
        lab.aiBridgeTopic.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [trackLabs, selectedCategory, searchQuery, selectedTrack]);

  const totalCatalogPages = Math.max(
    1,
    Math.ceil(filteredLabs.length / CATALOG_PAGE_SIZE)
  );

  const paginatedCatalogLabs = useMemo(() => {
    const start = (catalogPage - 1) * CATALOG_PAGE_SIZE;
    return filteredLabs.slice(start, start + CATALOG_PAGE_SIZE);
  }, [filteredLabs, catalogPage]);

  // Reset catalog page on filter/search/track change
  useEffect(() => {
    setCatalogPage(1);
  }, [selectedCategory, searchQuery, selectedTrack]);

  // Keep inspected lab in sync with current paginated results
  useEffect(() => {
    if (
      paginatedCatalogLabs.length > 0 &&
      !paginatedCatalogLabs.some((l) => l.id === inspectedLabId)
    ) {
      setInspectedLabId(paginatedCatalogLabs[0].id);
    }
  }, [paginatedCatalogLabs, inspectedLabId]);

  const inspectedLab = useMemo(() => {
    return (
      LAB_REGISTRY.find((l) => l.id === inspectedLabId) ||
      paginatedCatalogLabs[0] ||
      LAB_REGISTRY[0]
    );
  }, [inspectedLabId, paginatedCatalogLabs]);

  // Drawer filtering & pagination
  const navRailCurrentCategoryTabs = useMemo(() => {
    if (navRailTrack === "stem") return STEM_CATEGORY_TABS;
    if (navRailTrack === "aiml") return AIML_CATEGORY_TABS;
    return ALL_CATEGORY_TABS;
  }, [navRailTrack]);

  const navRailTrackLabs = useMemo(() => {
    if (navRailTrack === "stem") return STEM_LAB_REGISTRY;
    if (navRailTrack === "aiml") return AIML_LAB_REGISTRY;
    return LAB_REGISTRY;
  }, [navRailTrack]);

  const navRailFilteredLabs = useMemo(() => {
    return navRailTrackLabs.filter((lab) => {
      const matchesCategory =
        navRailCategory === "all" ||
        lab.category === navRailCategory ||
        (navRailTrack === "all" && lab.track === navRailCategory);
      const q = navRailSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lab.label.toLowerCase().includes(q) ||
        lab.badge.toLowerCase().includes(q) ||
        lab.schoolTopic.toLowerCase().includes(q) ||
        lab.aiBridgeTopic.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [navRailTrackLabs, navRailCategory, navRailSearch, navRailTrack]);

  const totalNavRailPages = Math.max(
    1,
    Math.ceil(navRailFilteredLabs.length / DRAWER_PAGE_SIZE)
  );

  const paginatedNavRailLabs = useMemo(() => {
    const start = (navRailPage - 1) * DRAWER_PAGE_SIZE;
    return navRailFilteredLabs.slice(start, start + DRAWER_PAGE_SIZE);
  }, [navRailFilteredLabs, navRailPage]);

  // Reset nav rail page on drawer search/category/track change
  useEffect(() => {
    setNavRailPage(1);
  }, [navRailCategory, navRailSearch, navRailTrack]);

  // Automatically sync nav rail page so activeLab is always displayed
  useEffect(() => {
    if (activeLab) {
      const idx = navRailFilteredLabs.findIndex((l) => l.id === activeLab.id);
      if (idx !== -1) {
        setNavRailPage(Math.floor(idx / DRAWER_PAGE_SIZE) + 1);
      }
    }
  }, [activeLab?.id, navRailFilteredLabs]);

  const selectLab = (id: string | null) => {
    if (id) {
      router.push(`/ai-lab?lab=${id}`);
    } else {
      router.push(`/ai-lab`);
    }
  };

  // Exit active workstation on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeLab) {
        selectLab(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLab]);

  const renderCatalogPagination = () => {
    if (totalCatalogPages <= 1) return null;
    const startItem = (catalogPage - 1) * CATALOG_PAGE_SIZE + 1;
    const endItem = Math.min(catalogPage * CATALOG_PAGE_SIZE, filteredLabs.length);

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-slate-200/80 dark:border-[#1F1F1F]">
        <div className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
          Showing <span className="font-bold text-[#0F172A] dark:text-white">{startItem}</span>-
          <span className="font-bold text-[#0F172A] dark:text-white">{endItem}</span> of{" "}
          <span className="font-bold text-[#0F172A] dark:text-white">{filteredLabs.length}</span> workstations
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={catalogPage <= 1}
            onClick={() => setCatalogPage((p) => Math.max(1, p - 1))}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
              catalogPage <= 1
                ? "border-slate-100 text-slate-300 dark:border-[#1F1F1F] dark:text-slate-600 cursor-not-allowed bg-slate-50/50 dark:bg-[#0D0D0D]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:bg-[#1A1A1A] cursor-pointer shadow-2xs"
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalCatalogPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setCatalogPage(p)}
                className={`h-8 w-8 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center ${
                  catalogPage === p
                    ? "bg-[#0F172A] text-[#00D2B4] shadow-xs dark:bg-[#1E293B]"
                    : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-400 dark:hover:bg-[#1A1A1A] dark:hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={catalogPage >= totalCatalogPages}
            onClick={() => setCatalogPage((p) => Math.min(totalCatalogPages, p + 1))}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
              catalogPage >= totalCatalogPages
                ? "border-slate-100 text-slate-300 dark:border-[#1F1F1F] dark:text-slate-600 cursor-not-allowed bg-slate-50/50 dark:bg-[#0D0D0D]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:bg-[#1A1A1A] cursor-pointer shadow-2xs"
            }`}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  // If a lab is actively selected, render it directly in full-screen workstation mode with side-by-side navigation
  if (activeLab) {
    const LabComponent = activeLab.component;
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#f7f9fb] dark:bg-[#000000] text-[#0F172A] dark:text-slate-100 p-3 sm:p-5">
        <div className="w-full max-w-[1920px] mx-auto px-2 sm:px-4 space-y-4">
          {/* Top Control & Stepper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-[#1F1F1F]">
            {/* Left Action Group */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => selectLab(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] border border-slate-200/80 dark:border-[#1F1F1F] px-3.5 py-2 text-xs font-bold text-[#0F172A] dark:text-white hover:bg-slate-50 dark:hover:bg-[#1A1A1A] transition shadow-2xs cursor-pointer group"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>All {LAB_REGISTRY.length} Labs</span>
              </button>

              {/* Toggle Sidebar Button */}
              <button
                type="button"
                onClick={() => setIsNavRailOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition shadow-2xs cursor-pointer ${
                  isNavRailOpen
                    ? "bg-[#0F172A] text-white border-[#0F172A] dark:bg-[#1E293B] dark:border-[#334155]"
                    : "bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50 dark:bg-[#121212] dark:text-slate-300 dark:border-[#1F1F1F] dark:hover:bg-[#1A1A1A]"
                }`}
                title={isNavRailOpen ? "Hide Workstation Drawer" : "Show Workstation Drawer"}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isNavRailOpen ? "view_sidebar" : "menu_open"}
                </span>
                <span className="hidden sm:inline">
                  {isNavRailOpen ? "Drawer Active" : `${LAB_REGISTRY.length} Workstations`}
                </span>
              </button>

              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>

              {/* Lab Title & Category Badges */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="font-bold text-xs sm:text-sm text-[#0F172A] dark:text-white max-w-[280px] truncate">
                  {activeLab.label}
                </span>
                <span className="rounded-md bg-teal-50 dark:bg-[#00D2B4]/10 px-2 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                  {activeLab.categoryLabel}
                </span>
                <span className="rounded-md bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[11px] font-mono font-medium text-slate-600 dark:text-slate-400">
                  {activeLab.badge}
                </span>
              </div>
            </div>

            {/* Center/Right Sequential Steppers & Window Controls */}
            <div className="flex items-center gap-2">
              {/* Previous / Next Stepper */}
              <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#121212] rounded-xl border border-slate-200/80 dark:border-[#1F1F1F] shadow-2xs">
                <button
                  type="button"
                  disabled={!prevLab}
                  onClick={() => prevLab && selectLab(prevLab.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    prevLab
                      ? "text-slate-700 hover:text-[#0F172A] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#1A1A1A] cursor-pointer"
                      : "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                  }`}
                  title={prevLab ? `Previous: ${prevLab.label}` : "First Workstation"}
                >
                  <span>←</span>
                  <span className="hidden md:inline">Prev</span>
                </button>

                <span className="font-mono text-[11px] font-bold text-slate-400 dark:text-slate-500 px-2 select-none">
                  {currentLabIndex + 1} / {LAB_REGISTRY.length}
                </span>

                <button
                  type="button"
                  disabled={!nextLab}
                  onClick={() => nextLab && selectLab(nextLab.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    nextLab
                      ? "text-slate-700 hover:text-[#0F172A] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#1A1A1A] cursor-pointer"
                      : "text-slate-300 dark:text-slate-600 cursor-not-allowed"
                  }`}
                  title={nextLab ? `Next: ${nextLab.label}` : "Last Workstation"}
                >
                  <span className="hidden md:inline">Next</span>
                  <span>→</span>
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => selectLab(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#1A1A1A] transition shadow-2xs cursor-pointer"
                title="Exit Workstation (Esc)"
              >
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              SIDE-BY-SIDE ACTIVE WORKSTATION STAGE WITH DIRECTORY RAIL
             ========================================================================= */}
          <div className="flex flex-col lg:flex-row items-start gap-6">
            {/* Collapsible In-Situ Workstation Navigation Rail */}
            {isNavRailOpen && (
              <aside className="w-full lg:w-80 lg:shrink-0 lg:sticky lg:top-24 flex flex-col rounded-3xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-4 shadow-sm animate-in fade-in slide-in-from-left-2 duration-150">
                {/* Top Header of the rail */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1F1F1F]">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-[#00A890] dark:text-[#00D2B4]">
                      grid_view
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-white font-mono">
                      Workstations ({navRailFilteredLabs.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNavRailOpen(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                    title="Collapse sidebar"
                  >
                    <span className="material-symbols-outlined text-sm">chevron_left</span>
                  </button>
                </div>

                {/* In-Drawer Track Switcher (STEM vs AI/ML vs All) */}
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-[#141414] rounded-xl my-2 text-[10px] font-mono font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setNavRailTrack("stem");
                      setNavRailCategory("all");
                    }}
                    className={`py-1 rounded-lg transition text-center cursor-pointer ${
                      navRailTrack === "stem"
                        ? "bg-[#00A890] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    STEM ({STEM_LAB_REGISTRY.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNavRailTrack("aiml");
                      setNavRailCategory("all");
                    }}
                    className={`py-1 rounded-lg transition text-center cursor-pointer ${
                      navRailTrack === "aiml"
                        ? "bg-[#0F172A] text-[#00D2B4] shadow-xs dark:bg-[#1E293B]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    AI/ML ({AIML_LAB_REGISTRY.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNavRailTrack("all");
                      setNavRailCategory("all");
                    }}
                    className={`py-1 rounded-lg transition text-center cursor-pointer ${
                      navRailTrack === "all"
                        ? "bg-slate-900 text-white shadow-xs dark:bg-[#2A2A2A]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    All ({LAB_REGISTRY.length})
                  </button>
                </div>

                {/* Quick search inside rail */}
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder={`Search ${navRailTrackLabs.length} workstations...`}
                    value={navRailSearch}
                    onChange={(e) => setNavRailSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212] py-1.5 pl-8 pr-3 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-[#141414] focus:border-[#00D2B4] focus:outline-none"
                  />
                  {navRailSearch && (
                    <button
                      type="button"
                      onClick={() => setNavRailSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Mini category chip selector - dynamic to track, wrapped cleanly without horizontal scrollbar */}
                <div className="flex flex-wrap items-center gap-1 pb-2 mb-1 text-[10px] font-mono">
                  {navRailCurrentCategoryTabs.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNavRailCategory(c.id)}
                      className={`px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                        navRailCategory === c.id
                          ? "bg-[#0F172A] text-white dark:bg-[#00D2B4] dark:text-slate-950"
                          : "bg-slate-100 dark:bg-[#161616] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#222222]"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {/* Paginated list of workstations with instant switching */}
                <div className="space-y-1.5 py-1">
                  {paginatedNavRailLabs.map((lab) => {
                    const isActive = activeLab.id === lab.id;
                    return (
                      <button
                        key={lab.id}
                        type="button"
                        onClick={() => selectLab(lab.id)}
                        className={`w-full text-left flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer group ${
                          isActive
                            ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#141414] dark:border dark:border-[#00D2B4]/60"
                            : "hover:bg-slate-100/80 dark:hover:bg-[#141414] text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all ${
                              isActive
                                ? "bg-[#00D2B4] text-[#0F172A]"
                                : "bg-teal-50 dark:bg-[#161616] text-[#00A890] dark:text-[#00D2B4] group-hover:bg-[#0F172A] group-hover:text-[#00D2B4]"
                            }`}
                          >
                            {getLabIcon(lab.iconName)}
                          </div>
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-bold truncate ${
                                isActive
                                  ? "text-white"
                                  : "text-[#0F172A] dark:text-white group-hover:text-[#00A890] dark:group-hover:text-[#00D2B4]"
                              }`}
                            >
                              {lab.label}
                            </div>
                            <div
                              className={`text-[10px] font-mono truncate ${
                                isActive ? "text-slate-300" : "text-slate-400"
                              }`}
                            >
                              {lab.categoryLabel} • {lab.badge}
                            </div>
                          </div>
                        </div>

                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-[#00D2B4] shrink-0 ml-2 animate-pulse" />
                        )}
                      </button>
                    );
                  })}
                  {paginatedNavRailLabs.length === 0 && (
                    <div className="py-6 text-center text-xs text-slate-400 font-mono">
                      No matching workstations
                    </div>
                  )}
                </div>

                {/* Drawer Pagination Controls */}
                {totalNavRailPages > 1 && (
                  <div className="pt-3 mt-2 border-t border-slate-100 dark:border-[#1F1F1F] flex items-center justify-between gap-1 text-[11px] font-mono">
                    <button
                      type="button"
                      disabled={navRailPage <= 1}
                      onClick={() => setNavRailPage((p) => Math.max(1, p - 1))}
                      className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg border text-[11px] font-bold transition ${
                        navRailPage <= 1
                          ? "border-slate-100 text-slate-300 dark:border-[#1F1F1F] dark:text-slate-600 cursor-not-allowed bg-slate-50/50 dark:bg-[#0D0D0D]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:bg-[#1A1A1A] cursor-pointer"
                      }`}
                    >
                      <ChevronLeft className="h-3 w-3" />
                      <span>Prev</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalNavRailPages }, (_, i) => i + 1).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNavRailPage(p)}
                          className={`h-6 w-6 rounded-md text-[11px] font-bold transition cursor-pointer flex items-center justify-center ${
                            navRailPage === p
                              ? "bg-[#0F172A] text-[#00D2B4] shadow-xs dark:bg-[#1E293B]"
                              : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] hover:text-slate-800 dark:hover:text-white"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={navRailPage >= totalNavRailPages}
                      onClick={() => setNavRailPage((p) => Math.min(totalNavRailPages, p + 1))}
                      className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg border text-[11px] font-bold transition ${
                        navRailPage >= totalNavRailPages
                          ? "border-slate-100 text-slate-300 dark:border-[#1F1F1F] dark:text-slate-600 cursor-not-allowed bg-slate-50/50 dark:bg-[#0D0D0D]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-slate-300 dark:hover:bg-[#1A1A1A] cursor-pointer"
                      }`}
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </aside>
            )}

            {/* Main Stage (Simulation Canvas) */}
            <main className="flex-1 min-w-0 w-full">
              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-4 sm:p-6 shadow-2xs overflow-hidden">
                <LabComponent onNavigate={() => {}} onOpenChapter={() => {}} />
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  // Workstation Hub Catalog View
  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-[#000000] text-[#0F172A] dark:text-slate-100 selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL HERO SECTION (EDITORIAL HOMEPAGE & ACADEMY ALIGNED)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Massive Bold Headlines (3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9]">
                Experiment
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>Artificial</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  intelligence.
                </span>
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 dark:text-slate-600 uppercase leading-[0.9]">
                In Real Time.
              </h1>
            </div>

            {/* Asymmetric Subtitle & Action Grid */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-300 leading-snug max-w-2xl font-sans">
                  Bridge foundational mathematics, physics, and computing
                  directly to frontier AI models. Manipulate attention
                  heatmaps, low-rank matrices, token sampling probabilities, and
                  loss landscapes in your browser.
                </p>
              </div>

              {/* Action Buttons: Obsidian Pill + White Pill */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <a
                  href="#workstations"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:text-slate-950 px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#00baa0] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>Explore {LAB_REGISTRY.length}+ Workstations</span>
                  <span className="text-[#00D2B4] dark:text-slate-950 font-mono text-sm group-hover:translate-x-1 transition-transform">
                    ↓
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => selectLab("stem-ai-graph")}
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#141414] dark:border dark:border-[#1F1F1F] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white transition-all hover:bg-slate-50 dark:hover:bg-[#1F1F1F] shadow-sm active:scale-95 border-0 cursor-pointer"
                >
                  <span>STEM ⇄ AI Dependency Graph</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR (CRISP WHITE WITH 4 ACCENT PILLARS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] bg-white dark:bg-[#070707] py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                {LAB_REGISTRY.length}+
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Visual Workstations
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                100%
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                In-Browser Client Compute
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                6
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                STEM Disciplines
              </div>
            </div>
            <div className="border-l-[3px] border-[#52C69D] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] dark:text-[#00D2B4] font-sans">
                0.0s
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Setup & Install Time
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. WORKSTATION CATALOG & FILTER CONTROLS
           ========================================================================= */}
        <div
          id="workstations"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-8"
        >
          {/* =========================================================================
              DUAL-TRACK MASTER SELECTION DECK (STEM STUDENTS VS AI/ML LABS)
             ========================================================================= */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* STEM Students Wing Card Button */}
              <button
                type="button"
                onClick={() => handleTrackChange("stem")}
                className={`p-6 rounded-3xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                  selectedTrack === "stem"
                    ? "bg-[#0F172A] border-[#0F172A] text-white shadow-xl ring-2 ring-[#00A890]/40 dark:bg-[#091512] dark:border-[#00D2B4]/60 dark:ring-[#00D2B4]/25"
                    : "bg-white border-slate-200/90 text-slate-800 hover:border-slate-300 hover:bg-slate-50/80 shadow-2xs dark:bg-[#0D0D0D] dark:border-[#1F1F1F] dark:text-white dark:hover:border-[#333333] dark:hover:bg-[#121212]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all ${
                        selectedTrack === "stem"
                          ? "bg-[#00A890] text-white shadow-sm"
                          : "bg-emerald-50 text-[#00A890] group-hover:bg-[#0F172A] group-hover:text-white dark:bg-[#00D2B4]/10 dark:text-[#00D2B4] dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[26px]">science</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-lg font-black tracking-tight">STEM Students Lab</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold ${
                            selectedTrack === "stem"
                              ? "bg-emerald-500/20 text-[#00D2B4]"
                              : "bg-emerald-50 text-[#00A890] dark:bg-[#00D2B4]/15 dark:text-[#00D2B4]"
                          }`}
                        >
                          {STEM_LAB_REGISTRY.length} Labs
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          selectedTrack === "stem" ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        Interactive curriculum experiments for Class 9–12, Matric & FSc across Mathematics, Physics, Chemistry, Biology & Computer Science.
                      </p>
                    </div>
                  </div>
                  {selectedTrack === "stem" && (
                    <span className="h-3 w-3 rounded-full bg-[#00D2B4] shrink-0 mt-1 animate-pulse" />
                  )}
                </div>
              </button>

              {/* AI/ML Engineering Wing Card Button */}
              <button
                type="button"
                onClick={() => handleTrackChange("aiml")}
                className={`p-6 rounded-3xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                  selectedTrack === "aiml"
                    ? "bg-[#0F172A] border-[#0F172A] text-white shadow-xl ring-2 ring-[#00D2B4]/40 dark:bg-[#091512] dark:border-[#00D2B4]/60 dark:ring-[#00D2B4]/25"
                    : "bg-white border-slate-200/90 text-slate-800 hover:border-slate-300 hover:bg-slate-50/80 shadow-2xs dark:bg-[#0D0D0D] dark:border-[#1F1F1F] dark:text-white dark:hover:border-[#333333] dark:hover:bg-[#121212]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all ${
                        selectedTrack === "aiml"
                          ? "bg-[#00D2B4] text-[#0F172A] shadow-sm"
                          : "bg-teal-50 text-[#00A890] group-hover:bg-[#0F172A] group-hover:text-[#00D2B4] dark:bg-[#00D2B4]/10 dark:text-[#00D2B4] dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[26px]">psychology</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-lg font-black tracking-tight">AI / ML Engineering Lab</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold ${
                            selectedTrack === "aiml"
                              ? "bg-teal-500/20 text-[#00D2B4]"
                              : "bg-teal-50 text-[#00A890] dark:bg-[#00D2B4]/15 dark:text-[#00D2B4]"
                          }`}
                        >
                          {AIML_LAB_REGISTRY.length} Labs
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          selectedTrack === "aiml" ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        Developer-grade workstations exploring Transformers, Multi-Head Attention, Diffusion, LoRA, Quantization & Loss Landscapes.
                      </p>
                    </div>
                  </div>
                  {selectedTrack === "aiml" && (
                    <span className="h-3 w-3 rounded-full bg-[#00D2B4] shrink-0 mt-1 animate-pulse" />
                  )}
                </div>
              </button>
            </div>

            {/* Quick Track Status Bar */}
            <div className="flex items-center justify-between px-1 text-xs font-mono">
              <span className="text-slate-400">
                Current View:{" "}
                <span className="font-bold text-[#0F172A] dark:text-white">
                  {selectedTrack === "stem"
                    ? "STEM Students Lab (22 Labs)"
                    : selectedTrack === "aiml"
                    ? "AI / ML Engineering Lab (15 Labs)"
                    : `Complete Unified Catalog (${LAB_REGISTRY.length} Labs)`}
                </span>
              </span>
              <button
                type="button"
                onClick={() => handleTrackChange(selectedTrack === "all" ? "stem" : "all")}
                className="text-slate-500 dark:text-slate-400 hover:text-[#00A890] dark:hover:text-[#00D2B4] font-bold transition cursor-pointer underline underline-offset-4"
              >
                {selectedTrack === "all" ? "Filter to STEM Students Lab" : "View Complete Catalog (All 37)"}
              </button>
            </div>
          </div>

          {/* Controls Bar: Category Tabs + Search + View Mode Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200/70 dark:border-[#1F1F1F]">
            {/* Category Filter Tabs (Track Scoped) */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100/80 dark:bg-[#121212] rounded-2xl border border-slate-200/60 dark:border-[#1F1F1F]">
              {currentCategoryTabs.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setCatalogPage(1);
                    }}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#1E1E1E] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_12px_rgba(0,210,180,0.15)]"
                        : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-white dark:hover:bg-[#1A1A1A]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Search + View Mode Toggle */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Input */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={`Search ${LAB_REGISTRY.length}+ workstations...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] py-2 pl-10 pr-8 text-xs font-medium text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-[#00D2B4] dark:focus:border-[#00D2B4] focus:outline-none focus:ring-1 focus:ring-[#00D2B4] shadow-2xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* View Switcher: Studio Cockpit vs Ledger Matrix */}
              <div className="flex items-center gap-1 p-1 bg-slate-100/80 dark:bg-[#121212] rounded-xl border border-slate-200/60 dark:border-[#1F1F1F] shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("cockpit")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "cockpit"
                      ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#1E1E1E] dark:text-white dark:border dark:border-[#00D2B4]/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                  }`}
                  title="Studio Cockpit View"
                >
                  <span className="material-symbols-outlined text-[16px]">view_sidebar</span>
                  <span className="hidden sm:inline">Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("matrix")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "matrix"
                      ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#1E1E1E] dark:text-white dark:border dark:border-[#00D2B4]/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                  }`}
                  title="Engineering Ledger Table"
                >
                  <span className="material-symbols-outlined text-[16px]">table_rows</span>
                  <span className="hidden sm:inline">Ledger</span>
                </button>
              </div>
            </div>
          </div>

          {/* =========================================================================
              VIEW MODE A: STUDIO COCKPIT (SIDE-BY-SIDE INTERACTIVE MATRIX)
             ========================================================================= */}
          {viewMode === "cockpit" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Workstation Directory Ledger (7 cols) */}
              <div className="lg:col-span-7 space-y-2.5">
                <div className="flex items-center justify-between pb-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  <span>
                    Workstations (Showing {(catalogPage - 1) * CATALOG_PAGE_SIZE + 1}-
                    {Math.min(catalogPage * CATALOG_PAGE_SIZE, filteredLabs.length)} of {filteredLabs.length})
                  </span>
                  <span>Hover to Preview · Click to Inspect</span>
                </div>

                {paginatedCatalogLabs.map((lab, idx) => {
                  const isInspected = inspectedLab?.id === lab.id;
                  const globalIndex = (catalogPage - 1) * CATALOG_PAGE_SIZE + idx + 1;
                  const num = String(globalIndex).padStart(2, "0");
                  return (
                    <div
                      key={lab.id}
                      onClick={() => setInspectedLabId(lab.id)}
                      onMouseEnter={() => setInspectedLabId(lab.id)}
                      className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-150 cursor-pointer ${
                        isInspected
                          ? "bg-[#0F172A] border-[#0F172A] text-white shadow-md dark:bg-[#091512] dark:border-[#00D2B4]/60 dark:shadow-[0_0_20px_rgba(0,210,180,0.15)]"
                          : "bg-white border-slate-200/80 text-[#0F172A] hover:border-slate-300 hover:bg-slate-50/80 dark:bg-[#0A0A0A] dark:border-[#1F1F1F] dark:text-white dark:hover:border-[#333333] dark:hover:bg-[#121212]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Number pill */}
                        <span
                          className={`font-mono text-xs font-bold px-2 py-1 rounded-md shrink-0 ${
                            isInspected
                              ? "bg-white/10 text-[#00D2B4]"
                              : "bg-slate-100 text-slate-500 dark:bg-[#161616] dark:text-slate-400"
                          }`}
                        >
                          #{num}
                        </span>

                        {/* Icon */}
                        <div
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                            isInspected
                              ? "bg-[#00D2B4] text-[#0F172A]"
                              : "bg-teal-50 text-[#00A890] group-hover:bg-[#0F172A] group-hover:text-[#00D2B4] dark:bg-[#00D2B4]/10 dark:text-[#00D2B4] dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950"
                          }`}
                        >
                          {getLabIcon(lab.iconName)}
                        </div>

                        {/* Title & Topic info */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-bold truncate transition-colors ${
                                isInspected
                                  ? "text-white"
                                  : "text-[#0F172A] dark:text-white group-hover:text-[#00D2B4] dark:group-hover:text-[#00D2B4]"
                              }`}
                            >
                              {lab.label}
                            </span>
                          </div>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              isInspected ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {lab.schoolTopic}
                          </p>
                        </div>
                      </div>

                      {/* Right badge & Quick Action */}
                      <div className="flex items-center gap-2 shrink-0 pl-3">
                        <span
                          className={`hidden sm:inline-block rounded-md px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider ${
                            isInspected
                              ? "bg-white/10 text-slate-200"
                              : "bg-slate-100 text-[#0F172A] dark:bg-[#161616] dark:text-slate-300"
                          }`}
                        >
                          {lab.badge}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectLab(lab.id);
                          }}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isInspected
                              ? "bg-[#00D2B4] text-[#0F172A] hover:bg-[#00baa0]"
                              : "bg-slate-100 text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-white dark:bg-[#181818] dark:text-white dark:border dark:border-[#262626] dark:group-hover:bg-[#00D2B4] dark:group-hover:text-slate-950"
                          }`}
                        >
                          <span>Launch</span>
                          <span className="font-mono text-xs">→</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Studio Cockpit Pagination Controls */}
                {renderCatalogPagination()}
              </div>

              {/* Right Column: Sticky Live Inspection Deck (5 cols) */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 h-fit">
                {inspectedLab ? (
                  <div className="rounded-3xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-7 shadow-lg dark:shadow-[0_12px_45px_rgba(0,0,0,0.85)] space-y-6 animate-in fade-in duration-150">
                    {/* Header with Icon, Category & Badge */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A] dark:bg-[#141414] dark:border dark:border-[#222222] text-[#00D2B4] shadow-xs">
                        {getLabIcon(inspectedLab.iconName)}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="rounded-md bg-teal-50 dark:bg-[#00D2B4]/10 px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                          {inspectedLab.categoryLabel}
                        </span>
                        <span className="rounded-md bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:text-slate-400">
                          {inspectedLab.badge}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                        Workstation Inspection Deck
                      </span>
                      <h3 className="text-xl font-black tracking-tight text-[#0F172A] dark:text-white">
                        {inspectedLab.label}
                      </h3>
                    </div>

                    {/* Deep Dual-Bridge Breakdown */}
                    <div className="space-y-3.5 rounded-2xl bg-slate-50/80 dark:bg-[#121212] p-5 border border-slate-200/60 dark:border-[#1F1F1F]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                          <span className="material-symbols-outlined text-[16px] text-[#0F172A] dark:text-white">
                            school
                          </span>
                          <span>Foundational STEM Anchor</span>
                        </div>
                        <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-200 leading-relaxed">
                          {inspectedLab.schoolTopic}
                        </p>
                      </div>

                      <div className="h-px bg-slate-200/70 dark:bg-[#1F1F1F]" />

                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4] font-mono">
                          <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">
                            bolt
                          </span>
                          <span>Frontier AI Model Application</span>
                        </div>
                        <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-200 leading-relaxed">
                          {inspectedLab.aiBridgeTopic}
                        </p>
                      </div>
                    </div>

                    {/* Workstation Tech Specs Pill List */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-100/60 dark:bg-[#141414] dark:border dark:border-[#1F1F1F]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00D2B4]" />
                        <span>Client WebGL/Canvas</span>
                      </div>
                      <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-100/60 dark:bg-[#141414] dark:border dark:border-[#1F1F1F]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00D2B4]" />
                        <span>0.0s Zero Backend</span>
                      </div>
                    </div>

                    {/* Primary Launch CTA */}
                    <button
                      type="button"
                      onClick={() => selectLab(inspectedLab.id)}
                      className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#0F172A] py-4 px-6 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-xl hover:shadow-slate-900/20 active:scale-[0.99] group cursor-pointer dark:bg-[#00D2B4] dark:hover:bg-[#00baa0] dark:text-slate-950 font-bold"
                    >
                      <span>Launch Interactive Simulation</span>
                      <span className="text-[#00D2B4] dark:text-slate-950 font-mono text-base group-hover:translate-x-1 transition-transform">
                        →
                      </span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* =========================================================================
              VIEW MODE B: ENGINEERING LEDGER MATRIX (TABULAR DATA MATRIX)
             ========================================================================= */}
          {viewMode === "matrix" && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#121212] text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4 w-12 text-center">#</th>
                      <th className="py-3.5 px-4 min-w-[200px]">Workstation</th>
                      <th className="py-3.5 px-4 min-w-[220px]">Foundational STEM Anchor</th>
                      <th className="py-3.5 px-4 min-w-[240px]">Frontier AI Model Bridge</th>
                      <th className="py-3.5 px-4 w-28 text-center">Discipline</th>
                      <th className="py-3.5 px-4 w-28 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1F1F1F]">
                    {paginatedCatalogLabs.map((lab, idx) => {
                      const globalIndex = (catalogPage - 1) * CATALOG_PAGE_SIZE + idx + 1;
                      const num = String(globalIndex).padStart(2, "0");
                      return (
                        <tr
                          key={lab.id}
                          onClick={() => selectLab(lab.id)}
                          className="hover:bg-teal-50/30 dark:hover:bg-[#141414] transition-colors cursor-pointer group"
                        >
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-400 group-hover:text-[#00A890] dark:group-hover:text-[#00D2B4]">
                            #{num}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 dark:bg-[#161616] text-[#00A890] dark:text-[#00D2B4] group-hover:bg-[#0F172A] group-hover:text-[#00D2B4] transition-all">
                                {getLabIcon(lab.iconName)}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 dark:text-white group-hover:text-[#00D2B4] transition-colors">
                                  {lab.label}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                                  {lab.badge}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium">
                            {lab.schoolTopic}
                          </td>
                          <td className="py-3.5 px-4 text-slate-800 dark:text-slate-100 font-semibold">
                            {lab.aiBridgeTopic}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span className="rounded-md bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                              {lab.categoryLabel}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] dark:bg-[#00D2B4] px-2.5 py-1 font-bold text-[11px] text-white dark:text-slate-950 group-hover:bg-[#00D2B4] group-hover:text-[#0F172A] transition-all">
                              <span>Launch</span>
                              <span className="font-mono">→</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Ledger Matrix Pagination Controls */}
              {renderCatalogPagination()}
            </div>
          )}

          {filteredLabs.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 dark:border-[#2A2A2A] p-12 text-center bg-white dark:bg-[#0A0A0A]">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No interactive workstations match your search "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="mt-3 text-xs font-bold text-[#00A890] dark:text-[#00D2B4] hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
