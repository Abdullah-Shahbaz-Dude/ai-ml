// Pre-indexed RAG Corpus for Class 9-12 STEM to AI
export interface RagDocument {
  id: string;
  grade: string;
  subject: string;
  chapter: string;
  chapterKey: string;
  title: string;
  content: string;
  embedding: number[]; // 5-dimensional normalized vector
  keywords: string[];
}

export const RAG_CORPUS: RagDocument[] = [
  {
    id: 'doc-1',
    grade: 'Class 9',
    subject: 'Mathematics',
    chapter: 'Unit 1: Matrices & Determinants',
    chapterKey: 'g9-math-ch1',
    title: 'Matrix Multiplication & Inverses',
    content: 'Matrices represent linear systems of equations. Matrix product AB requires columns of A equal rows of B. The multiplicative inverse A⁻¹ = (1/|A|)·Adj(A) exists if |A| ≠ 0. In deep learning, weight tensors compute Y = WX + b.',
    embedding: [0.92, 0.25, 0.10, 0.15, 0.22],
    keywords: ['matrix', 'inverse', 'cramer', 'determinant', 'linear', 'weights', 'tensor', 'algebra', 'linear layer']
  },
  {
    id: 'doc-2',
    grade: 'Class 9',
    subject: 'Physics',
    chapter: 'Unit 2: Kinematics',
    chapterKey: 'g9-phy-ch2',
    title: 'Equations of Motion & Acceleration',
    content: 'Kinematics studies motion without reference to force. The three equations of motion are v_f = v_i + at, S = v_i·t + 0.5at², and 2aS = v_f² - v_i². Self-driving cars and robot trajectory planners use these equations to predict vehicle state.',
    embedding: [0.18, 0.88, 0.35, 0.12, 0.20],
    keywords: ['kinematics', 'velocity', 'acceleration', 'speed', 'motion', 'trajectory', 'robot', 'autonomous', 'vehicle']
  },
  {
    id: 'doc-3',
    grade: 'Class 10',
    subject: 'Mathematics',
    chapter: 'Unit 6: Basic Statistics',
    chapterKey: 'g10-math-ch6',
    title: 'Mean, Variance & Standard Deviation',
    content: 'Basic statistics measures central tendency and dispersion. Standard deviation sigma = sqrt(sum((x - mu)²)/N) quantifies data spread. Deep networks use Batch Normalization and Layer Normalization based on mean and variance to prevent exploding gradients.',
    embedding: [0.45, 0.20, 0.85, 0.25, 0.15],
    keywords: ['statistics', 'mean', 'variance', 'standard deviation', 'dispersion', 'normalization', 'batchnorm', 'layernorm', 'gaussian']
  },
  {
    id: 'doc-4',
    grade: 'Class 11',
    subject: 'Physics',
    chapter: 'Unit 2: Vectors & Equilibrium',
    chapterKey: 'g11-phy-ch2',
    title: 'Vector Dot Product & Cosine Angle',
    content: 'Vectors have magnitude and direction. The scalar dot product A·B = |A||B|cos(theta) measures alignment. In AI, vector databases use cosine similarity to retrieve relevant text chunks in Retrieval-Augmented Generation (RAG).',
    embedding: [0.82, 0.38, 0.22, 0.89, 0.18],
    keywords: ['vector', 'dot product', 'cosine', 'angle', 'similarity', 'rag', 'embedding', 'database', 'semantic']
  },
  {
    id: 'doc-5',
    grade: 'Class 11',
    subject: 'Mathematics',
    chapter: 'Unit 7: Probability & Permutations',
    chapterKey: 'g11-math-ch7',
    title: 'Conditional Probability & Softmax',
    content: 'Probability measures likelihood of events between 0 and 1. Conditional probability P(A|B) = P(A and B) / P(B). Large language models output a probability distribution over the vocabulary using the Softmax function.',
    embedding: [0.35, 0.15, 0.78, 0.30, 0.90],
    keywords: ['probability', 'conditional', 'permutation', 'combination', 'softmax', 'sampling', 'temperature', 'distribution', 'bayes']
  },
  {
    id: 'doc-6',
    grade: 'Class 12',
    subject: 'Mathematics',
    chapter: 'Unit 2: Differentiation',
    chapterKey: 'g12-math-ch2',
    title: 'Calculus Derivatives & Chain Rule',
    content: 'The derivative dy/dx gives the instantaneous rate of change and slope of tangent. The chain rule dy/dx = (dy/du)·(du/dx) enables backpropagation in neural networks, allowing optimizers to compute parameter gradients dL/dw.',
    embedding: [0.65, 0.40, 0.30, 0.25, 0.95],
    keywords: ['differentiation', 'derivative', 'calculus', 'chain rule', 'backpropagation', 'gradient', 'autograd', 'slope', 'optimization']
  },
  {
    id: 'doc-7',
    grade: 'Class 9',
    subject: 'Mathematics',
    chapter: 'Unit 3: Logarithms',
    chapterKey: 'g9-math-ch3',
    title: 'Logarithms & Cross-Entropy Loss',
    content: 'Logarithms transform products into sums: log(ab) = log(a) + log(b). In machine learning, Cross-Entropy Loss uses negative log-likelihood Loss = -sum(y * log(p)) to compute penalty for inaccurate predictions without numerical underflow.',
    embedding: [0.70, 0.18, 0.65, 0.20, 0.80],
    keywords: ['logarithm', 'log', 'cross-entropy', 'loss', 'likelihood', 'numerical stability', 'classification']
  },
  {
    id: 'doc-8',
    grade: 'Class 10',
    subject: 'Computer Science',
    chapter: 'Unit 1-3: C Programming & Logic',
    chapterKey: 'g10-cs-ch1',
    title: 'Loops, Arrays & Quantization',
    content: 'C programming introduces memory pointers, for-loops, and arrays. In high-performance AI systems, model weights are stored in contiguous memory buffers and quantized from 32-bit float to 8-bit integer (INT8) for 4x memory savings.',
    embedding: [0.55, 0.30, 0.25, 0.35, 0.45],
    keywords: ['programming', 'c language', 'arrays', 'memory', 'quantization', 'int8', 'cuda', 'hardware', 'speed']
  }
];

// 2D Convolution Presets
export interface ConvKernelPreset {
  id: string;
  name: string;
  desc: string;
  matrix: number[][];
  scale: number;
  bias: number;
}

export const CONV_PRESETS: ConvKernelPreset[] = [
  {
    id: 'sobel-h',
    name: 'Sobel Horizontal (Edge dy)',
    desc: 'Calculates the vertical intensity derivative (Class 12 Calculus dy/dx applied to pixels)',
    matrix: [
      [-1, -2, -1],
      [ 0,  0,  0],
      [ 1,  2,  1]
    ],
    scale: 1,
    bias: 0
  },
  {
    id: 'sobel-v',
    name: 'Sobel Vertical (Edge dx)',
    desc: 'Calculates horizontal intensity gradient to identify vertical boundaries in image tensors',
    matrix: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1]
    ],
    scale: 1,
    bias: 0
  },
  {
    id: 'laplacian',
    name: 'Laplacian 2nd Derivative (Omnidirectional Edges)',
    desc: 'Approximates the second spatial derivative d²I/dx² + d²I/dy² to detect all edges',
    matrix: [
      [ 0,  1,  0],
      [ 1, -4,  1],
      [ 0,  1,  0]
    ],
    scale: 1,
    bias: 0
  },
  {
    id: 'sharpen',
    name: 'Sharpening Filter',
    desc: 'Enhances high-frequency spatial gradients, accentuating edges and fine texture',
    matrix: [
      [ 0, -1,  0],
      [-1,  5, -1],
      [ 0, -1,  0]
    ],
    scale: 1,
    bias: 0
  },
  {
    id: 'gaussian',
    name: 'Gaussian Blur (Normal Smoothing)',
    desc: 'Applies 2D Gaussian bell-curve weights (Class 10 Statistics) to reduce sensor noise',
    matrix: [
      [1, 2, 1],
      [2, 4, 2],
      [1, 2, 1]
    ],
    scale: 1 / 16,
    bias: 0
  },
  {
    id: 'identity',
    name: 'Identity Filter (Pass-through)',
    desc: 'Leaves the image unchanged, serving as the baseline unit matrix',
    matrix: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0]
    ],
    scale: 1,
    bias: 0
  }
];

// Sample 6x6 pixel images for Convolution
export const SAMPLE_IMAGES = {
  diagonalLine: [
    [0, 0, 0, 0, 200, 255],
    [0, 0, 0, 200, 255, 0],
    [0, 0, 200, 255, 0, 0],
    [0, 200, 255, 0, 0, 0],
    [200, 255, 0, 0, 0, 0],
    [255, 0, 0, 0, 0, 0]
  ],
  boxBorder: [
    [255, 255, 255, 255, 255, 255],
    [255,   0,   0,   0,   0, 255],
    [255,   0, 180, 180,   0, 255],
    [255,   0, 180, 180,   0, 255],
    [255,   0,   0,   0,   0, 255],
    [255, 255, 255, 255, 255, 255]
  ],
  plusSign: [
    [  0,   0, 255, 255,   0,   0],
    [  0,   0, 255, 255,   0,   0],
    [255, 255, 255, 255, 255, 255],
    [255, 255, 255, 255, 255, 255],
    [  0,   0, 255, 255,   0,   0],
    [  0,   0, 255, 255,   0,   0]
  ]
};

// Optimizer Arena Surface Types
export type LossSurfaceType = 'bowl' | 'valley' | 'saddle';

export interface OptimizerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  path: { x: number; y: number }[];
}
