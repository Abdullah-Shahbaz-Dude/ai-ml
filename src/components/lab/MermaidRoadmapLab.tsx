"use client";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Workflow, 
  Sparkles, 
  Code, 
  Eye, 
  RotateCcw, 
  Download, 
  Copy, 
  Check, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Minimize2, 
  Save, 
  Trash2, 
  Layers, 
  Plus, 
  AlertCircle, 
  RefreshCw, 
  FolderOpen, 
  ArrowRight,
  BookOpen,
  Cpu,
  GraduationCap,
  Atom,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  X
} from 'lucide-react';
import { renderMermaidSvg } from '@/lib/mermaidHelper';
export type PageId = string;

export interface MermaidRoadmapLabProps {
  onNavigate: (page: PageId) => void;
  onOpenChapterDetail?: (chapterKey: string, meta?: any) => void;
  onOpenLessonDetail?: (lesson: any, stageId: number, stageTitle: string) => void;
}

export interface SavedRoadmapItem {
  id: string;
  title: string;
  category: string;
  code: string;
  savedAt: string;
}

const LAB_ROADMAP_PRESETS = [
  {
    id: 'ai-career-2026',
    title: 'Zero-to-Hero AI/ML Engineering 2026 Roadmap',
    category: 'AI Track',
    badge: 'Flagship Career Track',
    desc: 'From Python fundamentals and linear algebra to LLM Transformers, RAG, and high-throughput vLLM serving.',
    code: `flowchart TD
    subgraph Phase1 ["Phase 1: Mathematical & Python Foundations"]
        A[Python 3.12, OOP & Vectorized NumPy] --> B[Linear Algebra: Matrices, Rank & Determinants]
        B --> C[Multivariable Calculus: Gradients & Chain Rule]
        C --> D[Probability: Normal Distributions & Bayes]
    end

    subgraph Phase2 ["Phase 2: Core Machine Learning & Data"]
        D --> E[Classical ML: Regression, Trees & SVM]
        E --> F[Feature Engineering & Dimensionality Reduction PCA]
        F --> G[Evaluation: ROC-AUC, Precision-Recall & F1]
    end

    subgraph Phase3 ["Phase 3: Deep Learning Architectures"]
        G --> H[PyTorch 2.5 Dynamic Tensors & Autograd]
        H --> I[Multilayer Perceptron MLP & Backpropagation]
        I --> J[Convolutional Neural Networks CNN for Vision]
        J --> K[Sequence Models: LSTM, GRU & Attention]
    end

    subgraph Phase4 ["Phase 4: Frontier LLMs & Agentic AI"]
        K --> L[Transformer Architecture: Self-Attention]
        L --> M[Vector Embeddings & RAG Vector Databases]
        M --> N[Fine-Tuning: LoRA, QLoRA & PEFT]
        N --> O[Agentic Workflows: Tool Calling & Autonomy]
    end

    subgraph Phase5 ["Phase 5: Production MLOps & Hardware"]
        O --> P[FastAPI & Microservices Architecture]
        P --> Q[Quantization: FP8, INT4 & TensorRT]
        Q --> R([Hired: Production AI Systems Engineer 2026])
    end

    style Phase1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style Phase2 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
    style Phase3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px
    style Phase4 fill:#fff7ed,stroke:#ea580c,stroke-width:2px
    style Phase5 fill:#fdf2f8,stroke:#db2777,stroke-width:2px
    style R fill:#ecfdf5,stroke:#059669,stroke-width:3px`
  },
  {
    id: 'fsc-stem-ai-bridge',
    title: 'Pakistani 9th–12th STEM ⇄ Modern AI Bridge Roadmap',
    category: 'STEM ⇄ AI Bridge',
    badge: 'Curriculum Crosswalk',
    desc: 'Direct crosswalk connecting Pakistani matric and FSc textbook chapters to modern computational AI frameworks.',
    code: `flowchart LR
    subgraph MatricFSc ["Pakistani Secondary & Intermediate Syllabus"]
        M1[Class 9 Math: Matrices & Inverses]
        P1[Class 11 Physics: Vectors & Dot Product]
        M2[Class 12 Math: Derivatives & Chain Rule]
        M3[Class 11 Math: Probability & Permutations]
        CS1[Class 11 CS: Boolean Algebra & Logic Gates]
        P2[Class 9/11 Physics: Kinematics & Momentum p=mv]
    end

    subgraph BridgeMechanisms ["Computational Bridge Mechanisms"]
        B1{Matrix Multiply C = AB}
        B2{Cosine Vector Similarity}
        B3{Backpropagation Autograd DAG}
        B4{Softmax Sampling & Diffusion}
        B5{GPU ALU Systolic Arrays}
        B6{SGD with Momentum & AdamW}
    end

    subgraph ModernAI ["Production Frontier AI Application"]
        AI1[Nvidia H100 Tensor Cores & GEMM]
        AI2[Transformer Attention & Semantic RAG]
        AI3[PyTorch Loss Optimization]
        AI4[Token Probability & Stable Diffusion]
        AI5[Quantized INT4 / FP8 Bitwise Ops]
        AI6[Optimizer Arena & Fast Convergence]
    end

    M1 --> B1 --> AI1
    P1 --> B2 --> AI2
    M2 --> B3 --> AI3
    M3 --> B4 --> AI4
    CS1 --> B5 --> AI5
    P2 --> B6 --> AI6

    style MatricFSc fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style BridgeMechanisms fill:#fefce8,stroke:#ca8a04,stroke-width:2px
    style ModernAI fill:#eff6ff,stroke:#2563eb,stroke-width:2px`
  },
  {
    id: 'math-linear-systems',
    title: 'Linear Algebra: System of Equations & Cramer / Matrix Inversion',
    category: 'Mathematics',
    badge: 'Class 9 & 11 Math',
    desc: 'Algorithmic decision tree for solving systems of linear equations AX = B using determinant checks.',
    code: `flowchart TD
    Start([Input: System of Linear Equations AX = B]) --> Extract[Extract Coefficient Matrix A and Constants B]
    Extract --> Det[Compute Determinant |A|]
    Det --> Check{Is Determinant |A| == 0?}
    Check -- Yes --> Singular[Matrix A is Singular]
    Singular --> Fail([No Unique Solution Set Exists])
    Check -- No --> NonSingular[Matrix A is Non-Singular: Unique Solution Exists]
    
    NonSingular --> MethodChoice{Select Solution Method}
    MethodChoice -->|Matrix Inversion| InvMethod[Compute Adjoint adj A]
    InvMethod --> FormulaInv[A^-1 = 1/|A| * adj A]
    FormulaInv --> MultInv[Multiply X = A^-1 * B]
    MultInv --> Solved([Solution Vector X Solved])

    MethodChoice -->|Cramer's Rule| CramMethod[Construct Sub-matrices Ax and Ay]
    CramMethod --> CalcDetSub[Compute |Ax| and |Ay|]
    CalcDetSub --> DivideSub[x = |Ax|/|A|, y = |Ay|/|A|]
    DivideSub --> Solved

    style Start fill:#f1f5f9,stroke:#64748b,stroke-width:2px
    style Check fill:#fef3c7,stroke:#d97706,stroke-width:2px
    style Singular fill:#fee2e2,stroke:#ef4444,stroke-width:2px
    style NonSingular fill:#ecfdf5,stroke:#059669,stroke-width:2px
    style Solved fill:#eff6ff,stroke:#2563eb,stroke-width:3px`
  },
  {
    id: 'physics-momentum-kinematics',
    title: 'Kinematics & Momentum: Conservation to Neural Optimization',
    category: 'Physics',
    badge: 'Class 9 & 11 Physics',
    desc: 'From Newton laws and momentum p=mv to velocity accumulation in AdamW and SGD with Momentum.',
    code: `flowchart TD
    subgraph ClassicalPhysics ["Classical Newtonian Physics"]
        N1[Newton Second Law: F = dp/dt = m*a] --> N2[Linear Momentum: p = m*v]
        N2 --> N3[Conservation of Momentum: m1*u1 + m2*u2 = m1*v1 + m2*v2]
        N3 --> N4[Impulse: J = F * dt = delta p]
    end

    subgraph AnalyticalAbstraction ["Phase Space & Gradient Analogy"]
        N4 --> A1[Loss Landscape as Gravitational Potential V]
        A1 --> A2[Gradient Vector nabla L as Negative Force]
        A2 --> A3[Velocity Vector v accumulates Momentum beta]
    end

    subgraph ModernNeuralAI ["Deep Learning Optimization"]
        A3 --> ML1[SGD with Momentum: v_t = beta*v_t-1 + (1-beta)*g_t]
        ML1 --> ML2[AdamW: Adaptive Second Moments + Weight Decay]
        ML2 --> ML3([Fast Convergence Across Saddle Points])
    end

    style ClassicalPhysics fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style AnalyticalAbstraction fill:#fefce8,stroke:#ca8a04,stroke-width:2px
    style ModernNeuralAI fill:#eff6ff,stroke:#2563eb,stroke-width:2px
    style ML3 fill:#ecfdf5,stroke:#059669,stroke-width:3px`
  },
  {
    id: 'calculus-backprop-flow',
    title: 'Calculus Differentiation ⇄ Neural Backpropagation DAG',
    category: 'Calculus',
    badge: 'Class 12 Math',
    desc: 'How the chain rule dy/dx = (dy/du)*(du/dx) powers the universal backpropagation engine of AI.',
    code: `flowchart TD
    subgraph CalculusBoard ["Class 12 Intermediate Calculus"]
        C1[Secant Line & Limit Definition of Derivative] --> C2[Power Rule & Elementary Gradients]
        C2 --> C3[Composite Functions f(g(x))]
        C3 --> C4[The Chain Rule: dy/dx = dy/du * du/dx]
        C4 --> C5[Partial Derivatives nabla f in Multi-variable Space]
    end

    subgraph AutogradEngine ["PyTorch Autograd Engine"]
        C5 --> AG1[Computational Graph Construction DAG]
        AG1 --> AG2[Forward Pass: Tensor Operations y = W*x + b]
        AG2 --> AG3[Loss Computation: Scalar Loss L]
        AG3 --> AG4[Reverse Topological Traversal backward]
    end

    subgraph WeightUpdates ["Silicon Weight Updates"]
        AG4 --> W1[Local Gradient Chain Rule: dL/dW = dL/dy * dy/dW]
        W1 --> W2[Accumulate into W.grad tensor]
        W2 --> W3[Optimizer Step: W = W - lr * W.grad]
        W3 --> W4([Updated Neural Network Weights])
    end

    style CalculusBoard fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style AutogradEngine fill:#faf5ff,stroke:#9333ea,stroke-width:2px
    style WeightUpdates fill:#eff6ff,stroke:#2563eb,stroke-width:2px
    style W4 fill:#ecfdf5,stroke:#059669,stroke-width:3px`
  },
  {
    id: 'cs-logic-to-systolic',
    title: 'Boolean Logic & Adders ⇄ GPU Tensor Core Systolic Arrays',
    category: 'Computer Science',
    badge: 'Class 11 CS',
    desc: 'From basic AND/OR/XOR gates and full adders to parallel systolic arrays multiplying billions of weights/second.',
    code: `flowchart LR
    subgraph LogicBasics ["High School Computer Science"]
        CS1[Boolean Logic: AND, OR, NOT, XOR] --> CS2[Half Adder & Full Adder Circuits]
        CS2 --> CS3[Binary Multipliers & Accumulators MAC]
    end

    subgraph HardwareArchitecture ["Chip Silicon Architecture"]
        CS3 --> HW1[Fused Multiply-Add FMA Units]
        HW1 --> HW2[2D Grid of Processing Elements PE]
        HW2 --> HW3[Systolic Flow: Inputs Stream Left-to-Right, Weights Stream Top-to-Bottom]
    end

    subgraph ProductionAI ["Nvidia Hopper & Blackwell Tensor Cores"]
        HW3 --> TC1[Matrix Multiplication GEMM C = A*B + C]
        TC1 --> TC2[FP8 & INT4 Quantized Computation]
        TC2 --> TC3([1000+ TFLOPs of LLM Inference])
    end

    style LogicBasics fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style HardwareArchitecture fill:#fefce8,stroke:#ca8a04,stroke-width:2px
    style ProductionAI fill:#eff6ff,stroke:#2563eb,stroke-width:2px`
  },
  {
    id: 'blank-canvas',
    title: 'Blank Custom Flowchart (Create Your Own)',
    category: 'Custom',
    badge: 'Clean Slate',
    desc: 'A minimal starting diagram ready for your own custom nodes, steps, and connections.',
    code: `flowchart TD
    Start([My Project / Concept]) --> Step1[Step 1: Planning & Data]
    Step1 --> Decision{Is Requirement Met?}
    Decision -- Yes --> Step2[Step 2: Core Implementation]
    Decision -- No --> Review[Review & Refactor]
    Review --> Step1
    Step2 --> Final([Goal Accomplished])

    style Start fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style Decision fill:#fef3c7,stroke:#d97706,stroke-width:2px
    style Final fill:#eff6ff,stroke:#2563eb,stroke-width:2px`
  }
];

const LOCAL_STORAGE_KEY = 'ilm_lab_saved_custom_roadmaps';

export const MermaidRoadmapLab: React.FC<MermaidRoadmapLabProps> = ({
  onNavigate,
  onOpenChapterDetail,
  onOpenLessonDetail
}) => {
  // Current active preset
  const [selectedPresetId, setSelectedPresetId] = useState<string>(LAB_ROADMAP_PRESETS[0].id);
  const selectedPreset = useMemo(() => {
    return LAB_ROADMAP_PRESETS.find(p => p.id === selectedPresetId) || LAB_ROADMAP_PRESETS[0];
  }, [selectedPresetId]);

  // Mermaid script code
  const [mermaidCode, setMermaidCode] = useState<string>(LAB_ROADMAP_PRESETS[0].code);
  const [svgContent, setSvgContent] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);

  // Editor layout
  const [editorLayout, setEditorLayout] = useState<'split' | 'visual' | 'code'>('split');
  const [theme, setTheme] = useState<'default' | 'neutral' | 'dark' | 'forest'>('default');

  // Interactive Pan & Zoom
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const portalCanvasRef = useRef<HTMLDivElement>(null);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [resizeNonce, setResizeNonce] = useState<number>(0);

  // Toggle fullscreen mode with pan/zoom reset and dimension sync
  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      setPan({ x: 0, y: 0 });
      setZoomLevel(1);
      requestAnimationFrame(() => {
        setResizeNonce((n) => n + 1);
      });
      return next;
    });
  };

  // Close fullscreen on ESC key
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Monitor canvas container dimensions and parent display changes to ensure SVG re-initializes
  useEffect(() => {
    let observer: ResizeObserver | null = null;

    const setupObserver = () => {
      const target = isFullscreen ? portalCanvasRef.current : canvasContainerRef.current;
      if (!target) return false;

      observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            setResizeNonce((n) => n + 1);
          }
        }
      });
      observer.observe(target);
      return true;
    };

    // If target is not yet mounted (e.g. portal mounting), retry on next animation frame
    if (!setupObserver()) {
      const raf = requestAnimationFrame(() => {
        setupObserver();
      });
      return () => {
        cancelAnimationFrame(raf);
        if (observer) observer.disconnect();
      };
    }

    // Trigger immediate re-render nonce when isFullscreen or editorLayout changes
    const timer = setTimeout(() => {
      setResizeNonce((n) => n + 1);
    }, 60);

    return () => {
      clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  }, [isFullscreen, editorLayout]);

  // Saved Roadmaps Drawer
  const [savedRoadmaps, setSavedRoadmaps] = useState<SavedRoadmapItem[]>(() => {
    try {
      const data = localStorage.getItem(LOCAL_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  });
  const [showSavedModal, setShowSavedModal] = useState<boolean>(false);
  const [saveTitleInput, setSaveTitleInput] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Switch preset
  const handleSelectPreset = (preset: typeof LAB_ROADMAP_PRESETS[0]) => {
    setSelectedPresetId(preset.id);
    setMermaidCode(preset.code);
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
  };

  // Compile Mermaid SVG on code, theme, layout, or resize change
  useEffect(() => {
    let isCancelled = false;
    setIsRendering(true);

    const timer = setTimeout(async () => {
      try {
        const { svg, error } = await renderMermaidSvg(mermaidCode, theme);
        if (!isCancelled) {
          if (error) {
            setRenderError(error);
            setSvgContent('');
          } else {
            setRenderError(null);
            setSvgContent(svg);
          }
          setIsRendering(false);
        }
      } catch (err: any) {
        if (!isCancelled) {
          setRenderError(err.message || 'Failed to render flowchart');
          setIsRendering(false);
        }
      }
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [mermaidCode, theme, isFullscreen, editorLayout, resizeNonce]);

  // Insert code snippet into editor
  const insertSnippet = (snippet: string) => {
    setMermaidCode(prev => prev + '\n' + snippet);
  };

  // Toggle direction between TD and LR
  const toggleDirection = () => {
    setMermaidCode(prev => {
      if (prev.includes('flowchart TD')) {
        return prev.replace('flowchart TD', 'flowchart LR');
      }
      if (prev.includes('flowchart LR')) {
        return prev.replace('flowchart LR', 'flowchart TD');
      }
      if (prev.includes('graph TD')) {
        return prev.replace('graph TD', 'graph LR');
      }
      if (prev.includes('graph LR')) {
        return prev.replace('graph LR', 'graph TD');
      }
      return 'flowchart TD\n' + prev;
    });
  };

  // Save custom roadmap to localStorage
  const handleSaveCustom = () => {
    const titleToUse = saveTitleInput.trim() || `${selectedPreset.title} (Custom)`;
    const newItem: SavedRoadmapItem = {
      id: `custom_${Date.now()}`,
      title: titleToUse,
      category: selectedPreset.category,
      code: mermaidCode,
      savedAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    const updated = [newItem, ...savedRoadmaps.filter(r => r.title !== titleToUse)];
    setSavedRoadmaps(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setSaveTitleInput('');
    setSaveSuccessMsg(`Saved "${titleToUse}" successfully!`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  // Load a saved roadmap
  const handleLoadSaved = (item: SavedRoadmapItem) => {
    setMermaidCode(item.code);
    setShowSavedModal(false);
    setZoomLevel(1);
    setPan({ x: 0, y: 0 });
    setSaveSuccessMsg(`Loaded "${item.title}"`);
    setTimeout(() => setSaveSuccessMsg(null), 2500);
  };

  // Delete a saved roadmap
  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedRoadmaps.filter(r => r.id !== id);
    setSavedRoadmaps(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Copy code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(mermaidCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Download SVG
  const handleDownloadSvg = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedPreset.id}_flowchart_roadmap.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Pan event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsPanning(true);
    panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - panStartRef.current.x,
      y: e.clientY - panStartRef.current.y
    });
  };

  const handleMouseUp = () => setIsPanning(false);

  return (
    <div className="space-y-6">
      
      {/* Pavilion Introduction Banner */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 text-white flex items-center justify-center shrink-0 shadow-md">
              <Workflow className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 font-['Sora',sans-serif]">
                  Editable Mermaid.js Roadmap Studio
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Live Browser Canvas
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Auto-Compiling
                </span>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-3xl leading-relaxed">
                Design, customize, and save interactive STEM & AI curriculum roadmaps and decision flowcharts directly in your browser. 
                Modify text labels, insert decision diamonds, connect nodes, and export production-ready vector SVG diagrams.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap self-end md:self-auto">
            <button
              onClick={() => setShowSavedModal(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-amber-600" />
              <span>Saved Roadmaps ({savedRoadmaps.length})</span>
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2.5 px-3.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600 shadow-sm active:scale-95"
              title="Expand to Fullscreen Mode"
            >
              <Maximize2 className="w-4 h-4 text-white" />
              <span>Open Full Mode</span>
            </button>
          </div>
        </div>

        {/* Preset Selector Carousel */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-500 font-bold uppercase tracking-wider">
            <span>Curated STEM & AI Roadmaps:</span>
            <span>Click any preset to load</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {LAB_ROADMAP_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20 shadow-xs'
                      : 'bg-white border-stone-200 hover:border-indigo-300 hover:bg-stone-50/70'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                      {preset.category}
                    </span>
                    <h4 className="text-xs font-bold text-stone-900 line-clamp-1">
                      {preset.title}
                    </h4>
                  </div>
                  <span className="text-[10px] text-stone-500 mt-2 block line-clamp-1">
                    {preset.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Dual-Pane Studio Container */}
      <div className="bg-stone-900 rounded-3xl border border-stone-800 shadow-xl overflow-hidden flex flex-col min-h-[660px]">
        
        {/* Studio Top Control Toolbar */}
        <div className="bg-stone-950 px-4 py-3 border-b border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white text-xs">
          
          {/* Active Preset Title & Direction */}
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono text-[10px] border border-indigo-500/30 shrink-0">
              {selectedPreset.category}
            </span>
            <span className="font-bold text-stone-100 truncate text-xs sm:text-sm">
              {selectedPreset.title}
            </span>
            {isRendering && <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400 shrink-0" />}
          </div>

          {/* Controls: Layout, Orient, Theme, Copy, Export, Fullscreen */}
          <div className="flex items-center gap-1.5 flex-wrap self-end sm:self-auto">
            {/* Split / Visual / Code layout selector */}
            <div className="inline-flex p-0.5 bg-stone-900 rounded-xl border border-stone-800">
              <button
                onClick={() => setEditorLayout('split')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  editorLayout === 'split' ? 'bg-indigo-600 text-white shadow-xs' : 'text-stone-400 hover:text-white'
                }`}
              >
                Split
              </button>
              <button
                onClick={() => setEditorLayout('visual')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  editorLayout === 'visual' ? 'bg-indigo-600 text-white shadow-xs' : 'text-stone-400 hover:text-white'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Canvas</span>
              </button>
              <button
                onClick={() => setEditorLayout('code')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  editorLayout === 'code' ? 'bg-indigo-600 text-white shadow-xs' : 'text-stone-400 hover:text-white'
                }`}
              >
                <Code className="w-3 h-3" />
                <span>Code</span>
              </button>
            </div>

            {/* Orientation Toggle */}
            <button
              onClick={toggleDirection}
              className="px-2.5 py-1 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white font-mono text-[11px] transition-colors cursor-pointer"
              title="Toggle Layout Orientation: Top-to-Bottom (TD) vs Left-to-Right (LR)"
            >
              Orient: <span className="font-bold text-indigo-400">{mermaidCode.includes('TD') ? 'TD' : 'LR'}</span>
            </button>

            {/* Theme Selector */}
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as any)}
              className="px-2 py-1 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 text-[11px] outline-none cursor-pointer"
            >
              <option value="default">Theme: Default Slate</option>
              <option value="neutral">Theme: Neutral</option>
              <option value="dark">Theme: Midnight Dark</option>
              <option value="forest">Theme: Forest Emerald</option>
            </select>

            {/* Copy Button */}
            <button
              onClick={handleCopyCode}
              className="p-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Copy Mermaid Script"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {/* Download SVG */}
            <button
              onClick={handleDownloadSvg}
              className="p-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Download Vector SVG"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              className="p-1.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
              title="Expand to Fullscreen View"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Full Mode</span>
            </button>
          </div>
        </div>

        {/* Quick Shape Inserter Toolbar */}
        <div className="bg-stone-950/60 px-4 py-2 border-b border-stone-800/80 flex items-center justify-between gap-2 overflow-x-auto text-[11px] font-mono">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-stone-500 text-[10px] font-bold uppercase font-sans mr-1">
              + Insert Node:
            </span>
            <button
              onClick={() => insertSnippet('    NodeBox[Process Description]')}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            >
              + Process [ ]
            </button>
            <button
              onClick={() => insertSnippet('    NodeDecision{Is Valid?}')}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            >
              + Decision &#123; &#125;
            </button>
            <button
              onClick={() => insertSnippet('    NodeStart([Start / End Milestone])')}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            >
              + Milestone ([ ])
            </button>
            <button
              onClick={() => insertSnippet('    NodeDB[(Vector Database / Memory)]')}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            >
              + Database [( )]
            </button>
            <button
              onClick={() => insertSnippet('    subgraph GroupName ["Phase: Advanced Stage"]\n        N1 --> N2\n    end')}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            >
              + Subgraph
            </button>
            <button
              onClick={() => insertSnippet('    style NodeBox fill:#eff6ff,stroke:#2563eb,stroke-width:2px')}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            >
              + Color Style
            </button>
          </div>

          {/* Save Status / Feedback */}
          {saveSuccessMsg && (
            <span className="text-emerald-400 font-sans text-xs font-semibold flex items-center gap-1 shrink-0 animate-in fade-in">
              <Check className="w-3.5 h-3.5" />
              {saveSuccessMsg}
            </span>
          )}
        </div>

        {/* Dual-Pane Core Grid */}
        <div className={`grid ${
          editorLayout === 'split' 
            ? 'grid-cols-1 lg:grid-cols-12' 
            : 'grid-cols-1'
        } min-h-[560px]`}>
          
          {/* ===================================================== */}
          {/* LEFT: EDITABLE MERMAID CODE TEXTAREA                   */}
          {/* ===================================================== */}
          {(editorLayout === 'split' || editorLayout === 'code') && (
            <div className={`${
              editorLayout === 'split' ? 'lg:col-span-5' : 'w-full'
            } bg-stone-900 border-b lg:border-b-0 lg:border-r border-stone-800 flex flex-col justify-between overflow-hidden`}>
              
              <div className="p-2.5 px-4 bg-stone-950/80 border-b border-stone-800 flex items-center justify-between text-xs text-stone-400 font-mono">
                <span className="flex items-center gap-1.5 text-stone-300">
                  <Code className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Mermaid Source Script</span>
                </span>
                <span className="text-[11px] text-stone-500 font-mono">
                  {mermaidCode.split('\n').length} lines
                </span>
              </div>

              {/* Textarea Editor */}
              <div className="relative flex-1 min-h-[360px] p-3">
                <textarea
                  value={mermaidCode}
                  onChange={(e) => setMermaidCode(e.target.value)}
                  className="w-full h-full min-h-[340px] bg-transparent text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-indigo-800 selection:text-white"
                  spellCheck={false}
                  placeholder="flowchart TD\n    A[Step 1] --> B[Step 2]"
                />

                {/* Error Banner */}
                {renderError && (
                  <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-rose-950/90 border border-rose-600 text-rose-200 text-xs space-y-1 backdrop-blur-xs shadow-lg">
                    <div className="flex items-center gap-1.5 font-bold text-rose-300">
                      <AlertCircle className="w-4 h-4" />
                      <span>Mermaid Syntax Warning:</span>
                    </div>
                    <p className="text-[11px] leading-tight font-mono">{renderError}</p>
                  </div>
                )}
              </div>

              {/* Editor Bottom Bar: Save Custom Form */}
              <div className="p-3 bg-stone-950 border-t border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-1">
                  <input
                    type="text"
                    value={saveTitleInput}
                    onChange={(e) => setSaveTitleInput(e.target.value)}
                    placeholder="Enter custom roadmap title..."
                    className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-white text-xs placeholder-stone-500 flex-1 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={handleSaveCustom}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>

                <button
                  onClick={() => setMermaidCode(selectedPreset.code)}
                  className="text-[11px] text-stone-400 hover:text-white underline cursor-pointer self-end sm:self-auto shrink-0"
                >
                  Reset to Preset
                </button>
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* RIGHT: INTERACTIVE VECTOR SVG CANVAS                  */}
          {/* ===================================================== */}
          {(editorLayout === 'split' || editorLayout === 'visual') && (
            <div className={`${
              editorLayout === 'split' ? 'lg:col-span-7' : 'w-full'
            } bg-slate-900/60 relative flex flex-col justify-between overflow-hidden`}>
              
              {/* Floating Zoom & Pan Controls */}
              <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 bg-stone-950/90 backdrop-blur-md p-1.5 rounded-2xl border border-stone-800 shadow-lg text-white">
                <button
                  onClick={() => setZoomLevel(prev => Math.min(2.5, prev + 0.2))}
                  className="p-1.5 hover:bg-stone-800 rounded-xl text-stone-300 hover:text-white transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="text-[10px] font-mono font-bold text-center text-stone-400">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  onClick={() => setZoomLevel(prev => Math.max(0.4, prev - 0.2))}
                  className="p-1.5 hover:bg-stone-800 rounded-xl text-stone-300 hover:text-white transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setZoomLevel(1); setPan({ x: 0, y: 0 }); }}
                  className="p-1.5 hover:bg-stone-800 rounded-xl text-stone-400 hover:text-white transition-colors cursor-pointer border-t border-stone-800"
                  title="Reset Pan & Zoom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Canvas Surface with Drag to Pan */}
              <div
                ref={canvasContainerRef}
                className="relative flex-1 min-h-[460px] bg-[#0c121e] bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:18px_18px] overflow-hidden cursor-grab active:cursor-grabbing p-6 select-none flex items-center justify-center"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                {renderError ? (
                  <div className="max-w-md p-5 rounded-2xl bg-rose-950/90 border border-rose-600 text-rose-200 text-xs space-y-2 text-center shadow-2xl">
                    <AlertCircle className="w-6 h-6 text-rose-400 mx-auto" />
                    <h4 className="font-bold text-sm text-rose-200">Mermaid Syntax Warning</h4>
                    <p className="text-[11px] font-mono text-rose-300 leading-relaxed bg-black/40 p-2.5 rounded-xl border border-rose-800/80">
                      {renderError}
                    </p>
                    <p className="text-[11px] text-stone-400">
                      Tip: Ensure matching brackets <code>[ ]</code>, <code>( )</code>, <code>&#123; &#125;</code> and valid directional connectors <code>--&gt;</code>.
                    </p>
                  </div>
                ) : svgContent ? (
                  <div
                    className="mermaid-diagram-canvas transition-transform duration-75 origin-center w-full max-w-full flex items-center justify-center select-none"
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`
                    }}
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                  />
                ) : (
                  <div className="text-stone-500 text-xs flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                    <span>Compiling vector roadmap...</span>
                  </div>
                )}

                {/* Floating Pan Hint */}
                <div className="absolute bottom-3 left-4 text-[10px] text-stone-500 pointer-events-none bg-stone-900/80 px-2.5 py-1 rounded-md border border-stone-800">
                  Drag to pan • Use +/- to zoom • Edit source code on the left
                </div>
              </div>

              {/* Bottom Context Bar */}
              <div className="bg-stone-950 px-4 py-2 border-t border-stone-800 flex items-center justify-between text-[11px] text-stone-400 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>Mermaid Vector Engine active</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onNavigate('academic')}
                    className="text-stone-300 hover:text-indigo-400 transition-colors cursor-pointer flex items-center gap-1 font-semibold"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Browse 9–12 Chapters</span>
                  </button>
                  <button
                    onClick={() => onNavigate('ai-ml')}
                    className="text-stone-300 hover:text-indigo-400 transition-colors cursor-pointer flex items-center gap-1 font-semibold"
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Browse AI Modules</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* ========================================================= */}
      {/* FULLSCREEN PORTAL MODAL (100% VIEWPORT COVERAGE)          */}
      {/* ========================================================= */}
      {isFullscreen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[99999] w-screen h-screen bg-[#070b14] text-stone-100 flex flex-col overflow-hidden select-none animate-in fade-in duration-100">
          
          {/* Fullscreen Header Bar */}
          <div className="bg-stone-950 px-3 sm:px-5 py-2.5 border-b border-stone-800 flex items-center justify-between gap-3 text-white text-xs shrink-0 shadow-md">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Workflow className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-stone-100 text-xs sm:text-sm truncate">
                    {selectedPreset.title}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[10px] border border-indigo-500/30 hidden md:inline">
                    Full Mode
                  </span>
                </div>
                <span className="text-[11px] text-stone-400 hidden sm:block truncate">
                  Category: {selectedPreset.category} • Press Esc to exit
                </span>
              </div>
              {isRendering && <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400 shrink-0" />}
            </div>

            {/* Preset Selector Dropdown inside Fullscreen */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-stone-300">
              <span className="text-[11px] text-stone-500">Preset:</span>
              <select
                value={selectedPresetId}
                onChange={(e) => {
                  const p = LAB_ROADMAP_PRESETS.find(x => x.id === e.target.value);
                  if (p) handleSelectPreset(p);
                }}
                className="bg-stone-900 border border-stone-800 rounded-xl px-2.5 py-1 text-xs text-stone-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {LAB_ROADMAP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.category}: {p.title}</option>
                ))}
              </select>
            </div>

            {/* Controls & Exit Full Mode */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Layout toggle */}
              <div className="inline-flex p-0.5 bg-stone-900 rounded-xl border border-stone-800">
                <button
                  onClick={() => setEditorLayout('split')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    editorLayout === 'split' ? 'bg-indigo-600 text-white' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  Split
                </button>
                <button
                  onClick={() => setEditorLayout('visual')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    editorLayout === 'visual' ? 'bg-indigo-600 text-white' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Canvas</span>
                </button>
                <button
                  onClick={() => setEditorLayout('code')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    editorLayout === 'code' ? 'bg-indigo-600 text-white' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <Code className="w-3 h-3" />
                  <span>Code</span>
                </button>
              </div>

              {/* Orientation */}
              <button
                onClick={toggleDirection}
                className="px-2.5 py-1 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 font-mono text-[11px] cursor-pointer"
                title="Toggle Orientation: Top-to-Bottom (TD) vs Left-to-Right (LR)"
              >
                Orient: <span className="font-bold text-indigo-400">{mermaidCode.includes('TD') ? 'TD' : 'LR'}</span>
              </button>

              {/* Theme */}
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="px-2 py-1 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 text-[11px] outline-none cursor-pointer hidden sm:block"
              >
                <option value="default">Slate</option>
                <option value="neutral">Neutral</option>
                <option value="dark">Dark</option>
                <option value="forest">Forest</option>
              </select>

              {/* Download SVG */}
              <button
                onClick={handleDownloadSvg}
                className="p-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
                title="Download Vector SVG"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              {/* Saved Drawer */}
              <button
                onClick={() => setShowSavedModal(true)}
                className="p-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer hidden sm:block"
                title="My Saved Custom Roadmaps"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
              </button>

              {/* Exit Full Mode Button */}
              <button
                onClick={toggleFullscreen}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                title="Exit Fullscreen Mode (or press Esc)"
              >
                <Minimize2 className="w-4 h-4 text-amber-400" />
                <span>Exit Full Mode</span>
                <kbd className="hidden md:inline px-1 py-0.2 rounded bg-amber-950/60 border border-amber-800 text-[10px] font-mono text-amber-300">Esc</kbd>
              </button>
            </div>
          </div>

          {/* Quick Shape Insert Bar */}
          <div className="bg-stone-950/70 px-4 py-1.5 border-b border-stone-800/80 flex items-center justify-between gap-2 overflow-x-auto text-[11px] font-mono shrink-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-stone-500 text-[10px] font-bold uppercase font-sans mr-1">
                + Insert Node:
              </span>
              <button
                onClick={() => insertSnippet('    NodeBox[Process Description]')}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
              >
                + Process [ ]
              </button>
              <button
                onClick={() => insertSnippet('    NodeDecision{Is Valid?}')}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
              >
                + Decision &#123; &#125;
              </button>
              <button
                onClick={() => insertSnippet('    NodeStart([Start / End Milestone])')}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
              >
                + Milestone ([ ])
              </button>
              <button
                onClick={() => insertSnippet('    NodeDB[(Vector Database / Memory)]')}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
              >
                + Database [( )]
              </button>
              <button
                onClick={() => insertSnippet('    subgraph GroupName ["Phase: Advanced Stage"]\n        N1 --> N2\n    end')}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
              >
                + Subgraph
              </button>
              <button
                onClick={() => insertSnippet('    style NodeBox fill:#eff6ff,stroke:#2563eb,stroke-width:2px')}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
              >
                + Color Style
              </button>
            </div>

            {saveSuccessMsg && (
              <span className="text-emerald-400 font-sans text-xs font-semibold flex items-center gap-1 shrink-0 animate-in fade-in">
                <Check className="w-3.5 h-3.5" />
                {saveSuccessMsg}
              </span>
            )}
          </div>

          {/* Fullscreen Main Workspace */}
          <div className={`flex-1 w-full min-h-0 overflow-hidden flex ${
            editorLayout === 'split' ? 'flex-col lg:flex-row' : 'flex-col'
          }`}>
            {/* LEFT: Code editor */}
            {(editorLayout === 'split' || editorLayout === 'code') && (
              <div className={`${
                editorLayout === 'split' ? 'w-full lg:w-5/12 border-b lg:border-b-0 lg:border-r h-1/2 lg:h-full' : 'w-full h-full'
              } min-h-0 bg-stone-900 border-stone-800 flex flex-col justify-between overflow-hidden shrink-0`}>
                <div className="p-2 px-4 bg-stone-950/80 border-b border-stone-800 flex items-center justify-between text-xs text-stone-400 font-mono shrink-0">
                  <span className="flex items-center gap-1.5 text-stone-300">
                    <Code className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Mermaid Source Script</span>
                  </span>
                  <span className="text-[11px] text-stone-500 font-mono">
                    {mermaidCode.split('\n').length} lines
                  </span>
                </div>

                <div className="relative flex-1 min-h-0 p-3 overflow-hidden flex flex-col">
                  <textarea
                    value={mermaidCode}
                    onChange={(e) => setMermaidCode(e.target.value)}
                    className="w-full flex-1 min-h-0 bg-transparent text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-indigo-800 selection:text-white"
                    spellCheck={false}
                    placeholder="flowchart TD\n    A[Step 1] --> B[Step 2]"
                  />

                  {renderError && (
                    <div className="p-2.5 rounded-xl bg-rose-950/90 border border-rose-600 text-rose-200 text-xs space-y-1 shrink-0 mt-2">
                      <div className="flex items-center gap-1.5 font-bold text-rose-300">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Mermaid Syntax Warning:</span>
                      </div>
                      <p className="text-[11px] font-mono leading-tight">{renderError}</p>
                    </div>
                  )}
                </div>

                <div className="p-2.5 px-3 bg-stone-950 border-t border-stone-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 flex-1">
                    <input
                      type="text"
                      value={saveTitleInput}
                      onChange={(e) => setSaveTitleInput(e.target.value)}
                      placeholder="Custom roadmap title..."
                      className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-white text-xs placeholder-stone-500 flex-1 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={handleSaveCustom}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setMermaidCode(selectedPreset.code)}
                    className="text-[11px] text-stone-400 hover:text-white underline cursor-pointer self-end sm:self-auto shrink-0"
                  >
                    Reset to Preset
                  </button>
                </div>
              </div>
            )}

            {/* RIGHT: SVG Canvas */}
            {(editorLayout === 'split' || editorLayout === 'visual') && (
              <div className={`${
                editorLayout === 'split' ? 'w-full lg:w-7/12 h-1/2 lg:h-full' : 'w-full h-full'
              } min-h-0 bg-[#090e18] relative flex flex-col justify-between overflow-hidden flex-1`}>
                {/* Floating Zoom Controls */}
                <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-stone-950/90 backdrop-blur-md p-1.5 rounded-2xl border border-stone-800 shadow-lg text-white">
                  <button
                    onClick={() => setZoomLevel(prev => Math.min(2.5, prev + 0.2))}
                    className="p-1.5 hover:bg-stone-800 rounded-xl text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] font-mono font-bold text-center text-stone-400">
                    {Math.round(zoomLevel * 100)}%
                  </span>
                  <button
                    onClick={() => setZoomLevel(prev => Math.max(0.4, prev - 0.2))}
                    className="p-1.5 hover:bg-stone-800 rounded-xl text-stone-300 hover:text-white transition-colors cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setZoomLevel(1); setPan({ x: 0, y: 0 }); }}
                    className="p-1.5 hover:bg-stone-800 rounded-xl text-stone-400 hover:text-white transition-colors cursor-pointer border-t border-stone-800"
                    title="Reset Pan & Zoom"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Canvas Viewport */}
                <div
                  ref={portalCanvasRef}
                  className="relative flex-1 w-full h-full min-h-0 bg-[#080d1a] bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:18px_18px] overflow-hidden cursor-grab active:cursor-grabbing p-4 sm:p-6 select-none flex items-center justify-center"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  {renderError ? (
                    <div className="max-w-md p-5 rounded-2xl bg-rose-950/90 border border-rose-600 text-rose-200 text-xs space-y-2 text-center shadow-2xl">
                      <AlertCircle className="w-6 h-6 text-rose-400 mx-auto" />
                      <h4 className="font-bold text-sm text-rose-200">Mermaid Syntax Warning</h4>
                      <p className="text-[11px] font-mono text-rose-300 leading-relaxed bg-black/40 p-2.5 rounded-xl border border-rose-800/80">
                        {renderError}
                      </p>
                      <p className="text-[11px] text-stone-400">
                        Tip: Ensure matching brackets <code>[ ]</code>, <code>( )</code>, <code>&#123; &#125;</code> and valid directional connectors <code>--&gt;</code>.
                      </p>
                    </div>
                  ) : svgContent ? (
                    <div
                      className="mermaid-diagram-canvas transition-transform duration-75 origin-center w-full max-w-full flex items-center justify-center p-4 sm:p-8 select-none"
                      style={{
                        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`
                      }}
                      dangerouslySetInnerHTML={{ __html: svgContent }}
                    />
                  ) : (
                    <div className="text-stone-500 text-xs flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                      <span>Compiling vector roadmap...</span>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-4 text-[10px] text-stone-500 pointer-events-none bg-stone-900/80 px-2.5 py-1 rounded-md border border-stone-800">
                    Drag to pan • Use +/- to zoom • Press Esc to exit Full Mode
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================= */}
      {/* SAVED ROADMAPS MODAL DRAWER                               */}
      {/* ========================================================= */}
      {showSavedModal && (
        <div className="fixed inset-0 z-[10000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-base text-stone-900">
                  My Saved Custom Roadmaps ({savedRoadmaps.length})
                </h3>
              </div>
              <button
                onClick={() => setShowSavedModal(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {savedRoadmaps.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <Workflow className="w-10 h-10 text-stone-300 mx-auto" />
                <p className="text-sm font-bold text-stone-700">No Custom Roadmaps Saved Yet</p>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Edit any diagram in the editor, enter a title, and click "Save" to keep your customized study roadmaps.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {savedRoadmaps.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleLoadSaved(item)}
                    className="p-3.5 rounded-2xl border border-stone-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-stone-900 group-hover:text-indigo-700 transition-colors">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-stone-500 mt-1">
                        <span className="px-1.5 py-0.2 rounded bg-stone-100 font-mono text-stone-600">{item.category}</span>
                        <span>Saved {item.savedAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => handleDeleteSaved(item.id, e)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete saved roadmap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-indigo-600 flex items-center gap-0.5">
                        Load →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-stone-100 flex justify-end">
              <button
                onClick={() => setShowSavedModal(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
