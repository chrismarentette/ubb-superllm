import React, { useState } from 'react';
import { BOB_GPU_LOGO_URL, CLOUD_BASELINE, TOTAL_RECIPES } from '../game/data';

interface TopBarProps {
  discoveredRecipes: number;
  bestBenchScore: number;
  hintsEnabled: boolean;
  crtEnabled: boolean;
  paused: boolean;
  muted: boolean;
  onOpenRecipeBook: () => void;
  onToggleHints: () => void;
  onToggleCrt: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onReset: () => void;
}

export const TopBar: React.FC<TopBarProps> = React.memo(({
  discoveredRecipes,
  bestBenchScore,
  hintsEnabled,
  crtEnabled,
  paused,
  muted,
  onOpenRecipeBook,
  onToggleHints,
  onToggleCrt,
  onTogglePause,
  onToggleMute,
  onReset,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-10 bg-[#080B18] border-b border-[#2A3352] px-2.5 flex items-center justify-between gap-2 shrink-0 select-none">
      {/* Brand mark */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
        <img
          src={BOB_GPU_LOGO_URL}
          alt="Unbiased Bob flaming GPU emblem"
          className="w-8 sm:w-10 h-5 sm:h-6 object-cover border border-[#2A3352] pixelated shrink-0"
        />
        <h1 className="font-pixel text-[11px] sm:text-xs tracking-wide text-white whitespace-nowrap leading-none">
          <span className="sm:hidden">UBB</span>
          <span className="hidden sm:inline">UNBIASED BOB</span>{' '}
          <span className="text-[#22D3EE] hidden sm:inline">// SUPER-LLM</span>
        </h1>
      </div>

      {/* Live quiet session telemetry */}
      <div className="hidden xl:flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-400 whitespace-nowrap">
        <span>
          RECIPES <span className="text-[#C084FC] font-semibold">{discoveredRecipes}/{TOTAL_RECIPES}</span>
        </span>
        <span className="text-[#2A3352]" aria-hidden="true">|</span>
        <span>
          BEST BENCH{' '}
          <span className={bestBenchScore >= CLOUD_BASELINE ? 'text-[#FACC15] font-bold' : 'text-[#22D3EE] font-semibold'}>
            {bestBenchScore}
          </span>{' '}
          <span className="text-slate-500">(CLOUD {CLOUD_BASELINE})</span>
        </span>
        {paused && (
          <>
            <span className="text-[#2A3352]" aria-hidden="true">|</span>
            <span className="bg-[#FACC15] text-[#050712] font-bold px-1.5 py-0.5 text-[10px]">
              PAUSED
            </span>
          </>
        )}
      </div>

      {/* Sharp TUI command buttons with hotkey indicators */}
      <div className="flex items-center gap-1 shrink-0 font-mono text-[10px] sm:text-[11px]">
        <button
          onClick={onOpenRecipeBook}
          className="pixel-btn px-1.5 sm:px-2 py-1 bg-[#10162B] hover:bg-[#17203C] border border-[#2A3352] text-[#FACC15] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
          title="Open Recipe Book & Synergies (key R)"
        >
          <span className="hidden sm:inline">[R] RECIPES </span>
          <span className="sm:hidden">REC </span>
          <span className="tabular-nums text-white">{discoveredRecipes}/{TOTAL_RECIPES}</span>
        </button>

        <button
          onClick={onToggleHints}
          aria-pressed={hintsEnabled}
          aria-label="Toggle hints"
          className={`pixel-btn px-1.5 sm:px-2 py-1 border cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] ${
            hintsEnabled
              ? 'bg-[#22D3EE]/16 border-[#22D3EE] text-[#22D3EE]'
              : 'bg-[#10162B] border-[#2A3352] text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle compatible pair hints (key H)"
        >
          <span className="hidden sm:inline">[H] HINTS</span>
          <span className="sm:hidden">H</span>
        </button>

        <button
          onClick={onToggleCrt}
          aria-pressed={crtEnabled}
          className={`hidden sm:inline-flex pixel-btn px-2 py-1 border cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] ${
            crtEnabled
              ? 'bg-[#A855F7]/18 border-[#A855F7] text-[#D8B4FE]'
              : 'bg-[#10162B] border-[#2A3352] text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle CRT scanlines overlay"
        >
          CRT
        </button>

        <button
          onClick={onTogglePause}
          aria-pressed={paused}
          aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
          className={`pixel-btn px-1.5 sm:px-2 py-1 border cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] ${
            paused
              ? 'bg-[#FACC15] border-[#FACC15] text-[#050712] font-bold'
              : 'bg-[#10162B] border-[#2A3352] text-slate-300 hover:text-white'
          }`}
          title={paused ? 'Resume idle ticks (Space)' : 'Pause simulation (Space)'}
        >
          <span className="hidden md:inline">[Space] {paused ? 'RUN' : 'PAUSE'}</span>
          <span className="hidden sm:inline md:hidden">{paused ? 'RUN' : 'PAUSE'}</span>
          <span className="sm:hidden">{paused ? '>' : '||'}</span>
        </button>

        <button
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className={`pixel-btn px-1.5 sm:px-2 py-1 border cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] ${
            muted
              ? 'bg-[#10162B] border-[#2A3352] text-slate-500'
              : 'bg-[#10162B] border-[#2A3352] text-[#22D3EE] hover:bg-[#17203C]'
          }`}
          title={muted ? 'Unmute SFX (M)' : 'Mute SFX (M)'}
        >
          <span className="hidden md:inline">[M] {muted ? 'MUTE' : 'SFX'}</span>
          <span className="hidden sm:inline md:hidden">{muted ? 'MUTE' : 'SFX'}</span>
          <span className="sm:hidden">{muted ? 'M' : 'SFX'}</span>
        </button>

        {confirmReset ? (
          <div className="flex items-center gap-1 pl-0.5">
            <button
              onClick={() => {
                setConfirmReset(false);
                onReset();
              }}
              className="pixel-btn px-2 py-1 bg-[#F87171] border border-[#F87171] text-[#050712] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              CONFIRM
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="pixel-btn px-1.5 py-1 bg-[#10162B] border border-[#2A3352] text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              NO
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            title="Reset saved stream progress"
            aria-label="Reset progress"
            className="pixel-btn px-2 py-1 bg-[#10162B] hover:bg-[#17203C] border border-[#2A3352] text-slate-400 hover:text-[#F87171] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE]"
          >
            RST
          </button>
        )}
      </div>
    </header>
  );
});
TopBar.displayName = 'TopBar';
