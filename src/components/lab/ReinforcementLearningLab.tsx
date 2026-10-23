"use client";
import React, { useState, useEffect } from 'react';
import { Gamepad2, Play, Pause, RotateCcw, Sparkles, Sliders, Trophy, Flame, Compass, ChevronRight } from 'lucide-react';

interface ReinforcementLearningLabProps {
  onOpenLessonDetail?: (lesson: any, stageId: number, stageTitle: string) => void;
}

// 4x4 GridWorld
// 0: Empty, 1: Trap/Cliff (-10 reward), 2: Goal (+10 reward)
const GRID_SIZE = 4;
const INITIAL_GRID = [
  [0, 0, 0, 0],
  [0, 1, 0, 1],
  [0, 0, 0, 0],
  [1, 0, 0, 2]
];

const ACTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'] as const;
type Action = typeof ACTIONS[number];

export const ReinforcementLearningLab: React.FC<ReinforcementLearningLabProps> = ({ onOpenLessonDetail }) => {
  const [agentPos, setAgentPos] = useState<[number, number]>([0, 0]);
  const [learningRate, setLearningRate] = useState<number>(0.5); // alpha
  const [discountFactor, setDiscountFactor] = useState<number>(0.9); // gamma
  const [epsilon, setEpsilon] = useState<number>(0.2); // exploration rate
  const [episodesCount, setEpisodesCount] = useState<number>(0);
  const [totalReward, setTotalReward] = useState<number>(0);
  const [isTraining, setIsTraining] = useState<boolean>(false);

  // Q-Table: state (r, c) -> action -> Q-value
  const [qTable, setQTable] = useState<Record<string, Record<Action, number>>>(() => {
    const table: Record<string, Record<Action, number>> = {};
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        table[`${r},${c}`] = { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };
      }
    }
    return table;
  });

  // Step simulation
  const stepEnvironment = (pos: [number, number], action: Action): { nextPos: [number, number]; reward: number; isTerminal: boolean } => {
    let [r, c] = pos;
    if (action === 'UP') r = Math.max(0, r - 1);
    if (action === 'DOWN') r = Math.min(GRID_SIZE - 1, r + 1);
    if (action === 'LEFT') c = Math.max(0, c - 1);
    if (action === 'RIGHT') c = Math.min(GRID_SIZE - 1, c + 1);

    const cellType = INITIAL_GRID[r][c];
    if (cellType === 2) {
      return { nextPos: [r, c], reward: 10, isTerminal: true }; // Goal
    }
    if (cellType === 1) {
      return { nextPos: [r, c], reward: -10, isTerminal: true }; // Trap
    }
    return { nextPos: [r, c], reward: -0.1, isTerminal: false }; // Step cost
  };

  // Run single training step
  const runSingleStep = () => {
    const [r, c] = agentPos;
    const stateKey = `${r},${c}`;
    const qValues = qTable[stateKey] || { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };

    // Epsilon-greedy action choice
    let chosenAction: Action;
    if (Math.random() < epsilon) {
      // Exploration: Random action
      chosenAction = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
    } else {
      // Exploitation: Argmax Q(s, a)
      let bestVal = -Infinity;
      let bestAct: Action = 'RIGHT';
      for (const a of ACTIONS) {
        if (qValues[a] > bestVal) {
          bestVal = qValues[a];
          bestAct = a;
        }
      }
      chosenAction = bestAct;
    }

    const { nextPos, reward, isTerminal } = stepEnvironment(agentPos, chosenAction);
    const nextStateKey = `${nextPos[0]},${nextPos[1]}`;
    const nextQValues = qTable[nextStateKey] || { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };
    const maxNextQ = Math.max(...Object.values(nextQValues));

    // Bellman update: Q(s, a) <- Q(s, a) + alpha * [r + gamma * max Q(s', a') - Q(s, a)]
    const currentQ = qValues[chosenAction];
    const newQ = currentQ + learningRate * (reward + discountFactor * maxNextQ - currentQ);

    setQTable(prev => ({
      ...prev,
      [stateKey]: {
        ...prev[stateKey],
        [chosenAction]: Number(newQ.toFixed(2))
      }
    }));

    setTotalReward(t => Number((t + reward).toFixed(1)));

    if (isTerminal) {
      setAgentPos([0, 0]);
      setEpisodesCount(ep => ep + 1);
    } else {
      setAgentPos(nextPos);
    }
  };

  // Continuous loop
  useEffect(() => {
    let interval: any;
    if (isTraining) {
      interval = setInterval(() => {
        runSingleStep();
      }, 90);
    }
    return () => clearInterval(interval);
  }, [isTraining, agentPos, qTable, learningRate, discountFactor, epsilon]);

  const resetAll = () => {
    setIsTraining(false);
    setAgentPos([0, 0]);
    setEpisodesCount(0);
    setTotalReward(0);
    const table: Record<string, Record<Action, number>> = {};
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        table[`${r},${c}`] = { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };
      }
    }
    setQTable(table);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white flex items-center justify-center shrink-0 shadow-md">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Reinforcement Learning: Q-Learning & Bellman Arena
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-200">
                AI / ML • Reinforcement Learning & MDPs
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Watch an agent learn optimal path navigation through trial and error using the <strong>Bellman Optimality Equation</strong>: 
              {' Q(s, a) ← Q(s, a) + α [r + γ maxₐ\' Q(s\', a\') - Q(s, a)]'}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTraining(!isTraining)}
            className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
              isTraining ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isTraining ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isTraining ? 'Pause Agent' : 'Train Agent Loop'}</span>
          </button>
          <button
            onClick={resetAll}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Q-table & agent"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 4x4 GridWorld Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090d16] text-white border border-stone-800 space-y-4 shadow-inner">
            <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto aspect-square">
              {INITIAL_GRID.map((row, r) =>
                row.map((cellType, c) => {
                  const isAgentHere = agentPos[0] === r && agentPos[1] === c;
                  const stateKey = `${r},${c}`;
                  const qVals = qTable[stateKey] || { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };
                  const maxQ = Math.max(...Object.values(qVals));

                  let cellBg = 'bg-stone-900 border-stone-800';
                  if (cellType === 2) cellBg = 'bg-emerald-950/60 border-emerald-600';
                  else if (cellType === 1) cellBg = 'bg-rose-950/60 border-rose-600';

                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`relative rounded-xl border flex flex-col items-center justify-center p-1.5 transition-all ${cellBg}`}
                    >
                      {/* Cell type icon */}
                      {cellType === 2 && (
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 text-[9px] text-emerald-400 font-bold">
                          <Trophy className="w-3 h-3 text-emerald-400" />
                          <span>+10</span>
                        </div>
                      )}
                      {cellType === 1 && (
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 text-[9px] text-rose-400 font-bold">
                          <Flame className="w-3 h-3 text-rose-400" />
                          <span>-10</span>
                        </div>
                      )}

                      {/* Agent avatar */}
                      {isAgentHere && (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 text-white flex items-center justify-center font-bold text-xs shadow-lg animate-pulse ring-2 ring-cyan-300">
                          AI
                        </div>
                      )}

                      {/* Best Q Value preview */}
                      {!isAgentHere && cellType === 0 && (
                        <div className="text-center font-mono">
                          <span className="text-[10px] text-stone-500 block">max Q</span>
                          <span className={`text-xs font-bold ${maxQ > 0 ? 'text-emerald-400' : maxQ < 0 ? 'text-rose-400' : 'text-stone-400'}`}>
                            {maxQ.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Agent Telemetry */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs text-stone-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
                <span>Active Agent State: <b className="text-white font-mono">({agentPos[0]}, {agentPos[1]})</b></span>
              </span>
              <span className="font-mono">Cumulative Reward: <b className={totalReward >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{totalReward}</b></span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-violet-50 border border-violet-100 text-violet-950">
              <span className="text-[10px] uppercase font-bold text-violet-700 block">Episodes Completed</span>
              <span className="text-base font-extrabold font-mono">{episodesCount} runs</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Learning Rate (α)</span>
              <span className="text-base font-extrabold font-mono">{learningRate}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Exploration (ε)</span>
              <span className="text-base font-extrabold font-mono">{Math.round(epsilon * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Right: Hyperparameter Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-violet-600" />
              <span>RL Hyperparameters</span>
            </h4>

            {/* Learning Rate */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Learning Rate (α):</span>
                <span className="font-mono font-bold text-stone-900">{learningRate}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.1}
                value={learningRate}
                onChange={(e) => setLearningRate(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            {/* Discount Factor */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Discount Factor (γ):</span>
                <span className="font-mono font-bold text-stone-900">{discountFactor}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={0.99}
                step={0.05}
                value={discountFactor}
                onChange={(e) => setDiscountFactor(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            {/* Epsilon */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Exploration vs Exploitation (ε):</span>
                <span className="font-mono font-bold text-stone-900">{Math.round(epsilon * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.5}
                step={0.05}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-violet-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>RLHF & Deep Q-Networks Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              From GridWorld to DeepSeek & ChatGPT RLHF
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              This discrete tabular Q-learning algorithm is the grandfather of <strong>Deep Q-Networks (DQN)</strong> and <strong>RLHF (Reinforcement Learning from Human Feedback)</strong> used to train frontier reasoning models. 
              Instead of a small 4x4 matrix, deep neural networks approximate the Q-value function Q_θ(s, a) over billions of token states!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
