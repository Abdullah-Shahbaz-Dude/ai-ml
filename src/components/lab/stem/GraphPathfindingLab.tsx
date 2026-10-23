"use client";
import React, { useState, useMemo } from 'react';
import { 
  Network, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Play, 
  Pause, 
  ArrowRight,
  Compass
} from 'lucide-react';

interface GraphPathfindingLabProps {
  onOpenChapter?: (key: string) => void;
}

interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface Edge {
  from: string;
  to: string;
  weight: number;
}

const GRAPH_NODES: Node[] = [
  { id: 'A', label: 'Start (A)', x: 60, y: 130 },
  { id: 'B', label: 'B', x: 150, y: 60 },
  { id: 'C', label: 'C', x: 150, y: 200 },
  { id: 'D', label: 'D', x: 250, y: 60 },
  { id: 'E', label: 'E', x: 250, y: 200 },
  { id: 'F', label: 'Goal (F)', x: 340, y: 130 }
];

const GRAPH_EDGES: Edge[] = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'C', weight: 1 },
  { from: 'B', to: 'D', weight: 5 },
  { from: 'C', to: 'E', weight: 8 },
  { from: 'C', to: 'D', weight: 10 },
  { from: 'D', to: 'E', weight: 2 },
  { from: 'D', to: 'F', weight: 6 },
  { from: 'E', to: 'F', weight: 3 }
];

export const GraphPathfindingLab: React.FC<GraphPathfindingLabProps> = ({ onOpenChapter }) => {
  const [algorithm, setAlgorithm] = useState<'dijkstra' | 'bfs' | 'dfs'>('dijkstra');
  const [currentStep, setCurrentStep] = useState<number>(3); // 0 to 4 steps

  // Dijkstra shortest path from A to F:
  // A -> C (weight 2)
  // C -> B (weight 2+1=3)
  // B -> D (weight 3+5=8)
  // D -> E (weight 8+2=10) or wait, C->E is 2+8=10
  // D -> F (8+6=14) vs E -> F (10+3=13)
  // Path: A -> B -> D -> E -> F (cost 4+5+2+3=14)
  // Path: A -> C -> B -> D -> E -> F (cost 2+1+5+2+3=13)
  const shortestPath = ['A', 'C', 'B', 'D', 'E', 'F'];
  const shortestCost = 13;

  const visitedNodes = useMemo(() => {
    return shortestPath.slice(0, currentStep + 1);
  }, [currentStep]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-violet-500/10 text-violet-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Network className="w-4 h-4" />
                Computer Science: Graph Theory
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 11 Ch 6
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Graph Traversal & Dijkstra's Shortest Path Algorithm
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Analyze pathfinding on weighted directed acyclic networks. Compare Breadth-First Search (BFS queue), 
              Depth-First Search (DFS stack), and greedy Priority Queue relaxation in Dijkstra's algorithm.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCurrentStep(3);
                setAlgorithm('dijkstra');
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('cs-11-c06')}
                className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 6</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-violet-50 border border-violet-100 text-violet-950">
            <span className="text-[10px] uppercase font-bold text-violet-700 block">Shortest Route Cost</span>
            <span className="text-lg font-black font-mono">{shortestCost} Units</span>
            <span className="text-[10px] text-violet-600 block mt-0.5">A → C → B → D → E → F</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Time Complexity</span>
            <span className="text-lg font-black font-mono">O((V + E) log V)</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Using Min-Heap Priority Queue</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Optimal Substructure</span>
            <span className="text-lg font-black font-mono">Proven Greedy</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Sub-paths of shortest paths are shortest</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Visited Frontier Nodes</span>
            <span className="text-lg font-black font-mono">{visitedNodes.length} / {GRAPH_NODES.length}</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">Active traversal boundary</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-violet-600" />
            <span>Pathfinding Strategy & Traversal Stepper</span>
          </h4>

          {/* Algorithm Type Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Select Search Strategy:</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'dijkstra', label: 'Dijkstra', sub: 'Weighted (Greedy)' },
                { id: 'bfs', label: 'BFS', sub: 'Unweighted (Queue)' },
                { id: 'dfs', label: 'DFS', sub: 'Deep Dive (Stack)' }
              ].map((algo) => (
                <button
                  key={algo.id}
                  onClick={() => setAlgorithm(algo.id as any)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    algorithm === algo.id
                      ? 'border-violet-500 bg-violet-50 text-violet-950 ring-2 ring-violet-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block font-bold">{algo.label}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">{algo.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step-by-Step Traversal Slider */}
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Exploration Step:</span>
              <span className="font-mono font-bold text-violet-700">Step {currentStep + 1} of {shortestPath.length}</span>
            </div>
            <input
              type="range"
              min={0}
              max={shortestPath.length - 1}
              step={1}
              value={currentStep}
              onChange={(e) => setCurrentStep(Number(e.target.value))}
              className="w-full accent-violet-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>Start Node A</span>
              <span>Node D</span>
              <span>Goal Node F</span>
            </div>
          </div>

          {/* Distance Table */}
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            <span className="text-xs font-bold text-stone-800 block">Distance Vector Table d[v]:</span>
            <div className="grid grid-cols-6 gap-1 text-center font-mono text-xs">
              {[
                { node: 'A', dist: '0' },
                { node: 'B', dist: currentStep >= 2 ? '3' : '∞' },
                { node: 'C', dist: currentStep >= 1 ? '2' : '∞' },
                { node: 'D', dist: currentStep >= 3 ? '8' : '∞' },
                { node: 'E', dist: currentStep >= 4 ? '10' : '∞' },
                { node: 'F', dist: currentStep >= 5 ? '13' : '∞' }
              ].map((item) => (
                <div key={item.node} className="p-2 rounded-xl bg-stone-50 border border-stone-200">
                  <div className="text-[10px] font-bold text-stone-500">{item.node}</div>
                  <div className="font-black text-stone-900 mt-0.5">{item.dist}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Graph Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Interactive Weighted Node Canvas
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-mono">
              Min-Cost Path
            </span>
          </div>

          {/* SVG Node Graph */}
          <div className="relative w-full aspect-[16/10] bg-[#070c18] rounded-2xl border border-slate-800 flex items-center justify-center p-2">
            <svg viewBox="0 0 400 260" className="w-full h-full overflow-visible">
              {/* Edges */}
              {GRAPH_EDGES.map((edge, idx) => {
                const n1 = GRAPH_NODES.find(n => n.id === edge.from)!;
                const n2 = GRAPH_NODES.find(n => n.id === edge.to)!;
                const isShortestEdge = 
                  (edge.from === 'A' && edge.to === 'C') ||
                  (edge.from === 'C' && edge.to === 'B') ||
                  (edge.from === 'B' && edge.to === 'D') ||
                  (edge.from === 'D' && edge.to === 'E') ||
                  (edge.from === 'E' && edge.to === 'F');

                const midX = (n1.x + n2.x) / 2;
                const midY = (n1.y + n2.y) / 2;

                return (
                  <g key={idx}>
                    <line
                      x1={n1.x}
                      y1={n1.y}
                      x2={n2.x}
                      y2={n2.y}
                      stroke={isShortestEdge ? '#8b5cf6' : '#334155'}
                      strokeWidth={isShortestEdge ? 3 : 1.5}
                      className={isShortestEdge ? 'filter drop-shadow-[0_0_6px_#8b5cf6]' : ''}
                    />
                    <circle cx={midX} cy={midY} r="8" fill="#0f172a" stroke="#475569" strokeWidth="1" />
                    <text x={midX} y={midY + 3} fill="#94a3b8" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                      {edge.weight}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {GRAPH_NODES.map((node) => {
                const isVisited = visitedNodes.includes(node.id);
                return (
                  <g key={node.id}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="16"
                      fill={isVisited ? '#8b5cf6' : '#1e293b'}
                      stroke={isVisited ? '#c4b5fd' : '#475569'}
                      strokeWidth="2"
                      className={isVisited ? 'filter drop-shadow-[0_0_8px_#8b5cf6]' : ''}
                    />
                    <text x={node.x} y={node.y + 4} fill="#ffffff" fontSize="11" fontWeight="black" textAnchor="middle" fontFamily="monospace">
                      {node.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Edge Relaxation Formula:</strong> If d[u] + weight(u, v) &lt; d[v], then d[v] = d[u] + weight(u, v). 
            Dijkstra guarantees the optimal path provided edge weights are non-negative.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-violet-950/40 to-slate-900 border border-violet-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-violet-500/20 border border-violet-500/30 text-violet-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-violet-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              A* Heuristics, Autonomous Robotics Navigation & Deep Q-Network Route Optimization
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-violet-300 block text-sm">Self-Driving Navigation</span>
            <p>
              Autonomous vehicles (Waymo, Tesla FSD) represent road networks as billion-node weighted graphs. 
              Path planning combines Dijkstra and A* heuristics with real-time neural cost maps (pedestrians, weather, potholes).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-violet-300 block text-sm">Graph Neural Networks (GNNs)</span>
            <p>
              Social recommendation graphs (Instagram, LinkedIn) and drug molecule graphs use message-passing 
              layers that propagate features across edges, directly inheriting Dijkstra's neighbor exploration principles.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-violet-300 block text-sm">RL Value Iteration</span>
            <p>
              In Reinforcement Learning, the Bellman dynamic programming update Q(s, a) = r + γ max Q(s', a') is 
              the continuous stochastic generalization of Dijkstra edge relaxation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
