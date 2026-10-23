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
  ChevronRight,
  Maximize2,
  Layers,
  Calculator,
  TrendingUp,
  Atom,
  Workflow,
  Cpu,
  RefreshCw,
  ArrowLeft,
  X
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

export interface LabDefinition {
  id: string;
  category: "ai" | "math" | "physics" | "compsci" | "chemistry" | "biology" | "graph";
  categoryLabel: string;
  label: string;
  badge: string;
  iconName: string;
  schoolTopic: string;
  aiBridgeTopic: string;
  component: React.ComponentType<any>;
}

export const LAB_REGISTRY: LabDefinition[] = [
  // --- AI FLAGSHIPS ---
  {
    id: "attention-studio",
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
    category: "ai",
    categoryLabel: "AI / ML",
    label: "Prompt Engineering & Grounding Studio",
    badge: "Prompting",
    iconName: "Sparkles",
    schoolTopic: "Context Window Compression & Evidence",
    aiBridgeTopic: "System Prompt Steering, Few-Shot In-Context Learning & Citation Guardrails",
    component: PromptHallucinationLab,
  },

  // --- MATHEMATICS ---
  {
    id: "matrix-transform",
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
    category: "biology",
    categoryLabel: "Biology",
    label: "Michaelis-Menten Enzyme Saturation",
    badge: "Biochemistry",
    iconName: "Dna",
    schoolTopic: "Class 11 Biology: Substrate Binding & Vmax",
    aiBridgeTopic: "Non-Linear Curve Fitting & Bio-Informatics Neural Surrogates",
    component: EnzymeKineticsLab,
  },

  // --- KNOWLEDGE GRAPH & ROADMAP ---
  {
    id: "stem-ai-graph",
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

export function LabExplorer() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const activeLabId = searchParams.get("lab");
  const [selectedCategory, setSelectedCategory] = useState<LabCategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync category from URL if present
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && ["all", "ai", "math", "physics", "compsci", "chemistry", "biology", "graph"].includes(cat)) {
      setSelectedCategory(cat as LabCategoryKey);
    }
  }, [searchParams]);

  const activeLab = useMemo(() => {
    if (!activeLabId) return null;
    return LAB_REGISTRY.find((l) => l.id === activeLabId) || null;
  }, [activeLabId]);

  const filteredLabs = useMemo(() => {
    return LAB_REGISTRY.filter((lab) => {
      const matchesCategory =
        selectedCategory === "all" || lab.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lab.label.toLowerCase().includes(q) ||
        lab.badge.toLowerCase().includes(q) ||
        lab.schoolTopic.toLowerCase().includes(q) ||
        lab.aiBridgeTopic.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const selectLab = (id: string | null) => {
    if (id) {
      router.push(`/ai-lab?lab=${id}`);
    } else {
      router.push(`/ai-lab`);
    }
  };

  // If a lab is actively selected, render it in full workstation mode
  if (activeLab) {
    const LabComponent = activeLab.component;
    return (
      <div className={`space-y-4 ${isFullscreen ? "fixed inset-0 z-50 bg-slate-900 p-4 overflow-y-auto" : ""}`}>
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button
              onClick={() => selectLab(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              All Workstations
            </button>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 uppercase tracking-wider">
                  {activeLab.categoryLabel}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {activeLab.badge}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {activeLab.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Maximize2 className="h-4 w-4" />
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </button>
            <button
              onClick={() => selectLab(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              title="Close workstation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Pedagogical Bridge Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-white to-purple-50/70 p-4 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-indigo-700 font-semibold">
              <span className="material-symbols-outlined text-sm">school</span>
              School & Board Foundation
            </div>
            <p className="text-slate-700 leading-relaxed">{activeLab.schoolTopic}</p>
          </div>
          <div className="space-y-1 border-t md:border-t-0 md:border-l border-indigo-100 pt-2 md:pt-0 md:pl-4">
            <div className="flex items-center gap-1.5 text-purple-700 font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Direct AI Engineering Bridge
            </div>
            <p className="text-slate-700 leading-relaxed">{activeLab.aiBridgeTopic}</p>
          </div>
        </div>

        {/* Live Interactive Lab Component */}
        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <LabComponent onNavigate={() => {}} />
        </div>
      </div>
    );
  }

  // Workstation Hub Catalog View
  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            33+ Production Interactive Workstations
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            AI & STEM Interactive Laboratory
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Bridge high school mathematics, physics, and computing directly to frontier AI models.
            Manipulate attention heatmaps, low-rank matrices, token sampling probabilities, and neural loss landscapes in real-time.
          </p>
        </div>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All Labs" },
            { id: "ai", label: "AI Flagships (13)" },
            { id: "math", label: "Mathematics (6)" },
            { id: "physics", label: "Physics (5)" },
            { id: "compsci", label: "Computer Science (4)" },
            { id: "chemistry", label: "Chemistry (4)" },
            { id: "biology", label: "Biology (3)" },
            { id: "graph", label: "Graph & Roadmap (2)" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as LabCategoryKey)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search workstations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Grid of Workstation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLabs.map((lab) => (
          <div
            key={lab.id}
            onClick={() => selectLab(lab.id)}
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md cursor-pointer"
          >
            <div>
              {/* Badges */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  {lab.categoryLabel}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  {lab.badge}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">
                {lab.label}
              </h3>

              {/* School Topic */}
              <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                  <span className="material-symbols-outlined text-[13px] text-slate-400 mt-0.5">
                    school
                  </span>
                  <span>{lab.schoolTopic}</span>
                </div>

                {/* AI Bridge */}
                <div className="flex items-start gap-1.5 text-[11px] text-indigo-600 font-medium">
                  <Sparkles className="h-3 w-3 text-indigo-500 mt-0.5 shrink-0" />
                  <span>{lab.aiBridgeTopic}</span>
                </div>
              </div>
            </div>

            {/* Launch CTA */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-indigo-600 group-hover:text-indigo-700">
              <span>Launch Workstation</span>
              <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </div>
        ))}
      </div>

      {filteredLabs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            No interactive workstations match your search "{searchQuery}".
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="mt-3 text-xs font-semibold text-indigo-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
