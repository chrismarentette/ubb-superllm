import React, { useState } from 'react';
import { BookOpen, Lightbulb, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { BOB_GPU_LOGO_URL, TOTAL_RECIPES } from '../game/data';

interface TopBarProps {
  discoveredRecipes: number;
  bestBenchScore: number;
  hintsEnabled: boolean;
  paused: boolean;
  muted: boolean;
  onOpenRecipeBook: () => void;
  onToggleHints: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onReset: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  discoveredRecipes,
  bestBenchScore,
  hintsEnabled,
  paused,
  muted,
  onOpenRecipeBook,
  onToggleHints,
  onTogglePause,
  onToggleMute,
  onReset,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#080914]/95 backdrop-blur border-b border-[#232A42] px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
      {/* Brand mark */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <div className="w-10 h-7 rounded bg-[#0E1120] border border-[#28304A] overflow-hidden shrink-0 flex items-center justify-center">
          <img
            src={BOB_GPU_LOGO_URL}
            alt="Unbiased Bob GPU emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <h1 className="font-display font-bold text-base sm:text-lg tracking-tight text-white whitespace-nowrap">
          Unbiased Bob: <span className="text-[#22D3EE]">Super LLM</span>
        </h1>
      </div>

      {/* Quiet inline metadata (zero pills) */}
      <div className="hidden md:flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400 whitespace-nowrap">
        <span className="text-slate-200">{discoveredRecipes}/{TOTAL_RECIPES}</span>
        <span>recipes</span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span>Best Bench</span>
        <span className={bestBenchScore >= 51 ? 'text-[#FACC15] font-semibold' : 'text-[#22D3EE]'}>
          {bestBenchScore}
        </span>
        {paused && (
          <>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-[#FACC15]">Paused</span>
          </>
        )}
      </div>

      {/* Concise single-line controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={onOpenRecipeBook}
          className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#141828] hover:bg-[#1C2135] text-slate-100 border border-[#28304A] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#FACC15]" />
          <span className="hidden sm:inline">Recipes</span>
          <span className="font-mono text-[#FACC15] tabular-nums">{discoveredRecipes}/{TOTAL_RECIPES}</span>
        </button>

        <button
          onClick={onToggleHints}
          title="Toggle compatible pair hints on the workbench"
          aria-pressed={hintsEnabled}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
            hintsEnabled
              ? 'bg-[#22D3EE]/12 border-[#22D3EE]/50 text-[#22D3EE]'
              : 'bg-[#141828] border-[#28304A] text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Hints</span>
        </button>

        <button
          onClick={onTogglePause}
          title={paused ? 'Resume idle tick' : 'Pause stream ticks'}
          aria-pressed={paused}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
            paused
              ? 'bg-[#FACC15]/15 border-[#FACC15]/50 text-[#FACC15]'
              : 'bg-[#141828] border-[#28304A] text-slate-300 hover:text-white'
          }`}
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          <span className="hidden lg:inline">{paused ? 'Resume' : 'Pause'}</span>
        </button>

        <button
          onClick={onToggleMute}
          title={muted ? 'Unmute audio' : 'Mute audio'}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="p-1.5 rounded-md bg-[#141828] hover:bg-[#1C2135] border border-[#28304A] text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
        >
          {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-[#22D3EE]" />}
        </button>

        {confirmReset ? (
          <div className="flex items-center gap-1 pl-1">
            <button
              onClick={() => {
                setConfirmReset(false);
                onReset();
              }}
              className="px-2 py-1.5 text-xs font-semibold rounded-md bg-[#F87171] hover:bg-[#ef4444] text-[#080914] cursor-pointer whitespace-nowrap shrink-0"
            >
              Confirm
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-2 py-1.5 text-xs rounded-md bg-[#141828] border border-[#28304A] text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            title="Reset saved stream progress"
            aria-label="Reset progress"
            className="p-1.5 rounded-md bg-[#141828] hover:bg-[#1C2135] border border-[#28304A] text-slate-400 hover:text-[#F87171] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
