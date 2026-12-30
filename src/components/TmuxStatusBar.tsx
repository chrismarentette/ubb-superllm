import React from 'react';
import { TOTAL_RECIPES } from '../game/data';

interface TmuxStatusBarProps {
  activePane: 0 | 1 | 2;
  discoveredRecipes: number;
  usedVram: number;
  maxVram: number;
  isOffloaded: boolean;
  kld: number;
  paused: boolean;
  muted: boolean;
  crtEnabled: boolean;
  hasCrisis: boolean;
  onSelectPane: (pane: 0 | 1 | 2) => void;
  onOpenRecipeBook: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleCrt: () => void;
}

export const TmuxStatusBar: React.FC<TmuxStatusBarProps> = React.memo(
  ({
    activePane,
    discoveredRecipes,
    usedVram,
    maxVram,
    isOffloaded,
    kld,
    paused,
    muted,
    crtEnabled,
    hasCrisis,
    onSelectPane,
    onOpenRecipeBook,
    onTogglePause,
    onToggleMute,
    onToggleCrt,
  }) => {
    const kldColor =
      kld >= 80
        ? 'text-[#34D399]'
        : kld >= 60
        ? 'text-[#FACC15]'
        : 'text-[#F87171]';

    const windowBtnClass = (pane: 0 | 1 | 2) =>
      `px-1.5 py-0.5 cursor-pointer transition-colors whitespace-nowrap ${
        activePane === pane
          ? 'bg-[#22D3EE]/18 text-[#22D3EE] font-bold'
          : 'text-slate-400 hover:text-slate-100 hover:bg-[#17203C]'
      }`;

    return (
      <footer
        className="h-7 bg-[#090D1C] border-t border-[#2A3352] font-mono text-[11px] tabular-nums flex items-center justify-between gap-2 px-1.5 shrink-0 select-none overflow-x-auto"
        role="status"
        aria-label="tmux session status bar"
      >
        {/* Left: session badge + window selectors */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="bg-[#22D3EE] text-[#050712] font-bold px-1.5 py-0.5 mr-1 whitespace-nowrap">
            [ubb]
          </span>
          <button
            onClick={() => onSelectPane(0)}
            className={windowBtnClass(0)}
            title="Focus [0:bob-bench] pane (key 1)"
          >
            0:bench{activePane === 0 ? '*' : ''}
          </button>
          <button
            onClick={() => onSelectPane(1)}
            className={windowBtnClass(1)}
            title="Focus [1:workbench] pane (key 2)"
          >
            1:lab{activePane === 1 ? '*' : ''}
          </button>
          <button
            onClick={() => onSelectPane(2)}
            className={`${windowBtnClass(2)} ${hasCrisis ? '!text-[#F87171]' : ''}`}
            title="Focus [2:stream-chat] pane (key 3)"
          >
            2:chat{activePane === 2 ? '*' : ''}
            {hasCrisis ? '!' : ''}
          </button>
          <button
            onClick={onOpenRecipeBook}
            className="px-1.5 py-0.5 text-[#FACC15] hover:bg-[#17203C] cursor-pointer whitespace-nowrap"
            title="Open Recipe Book (key R)"
          >
            [R] recipes
          </button>
        </div>

        {/* Right: strictly live telemetry & quick toggles */}
        <div className="flex items-center gap-2 shrink-0 text-slate-300">
          <span
            className={
              isOffloaded
                ? 'text-[#F59E0B] font-bold animate-pulse whitespace-nowrap'
                : 'text-slate-300 whitespace-nowrap'
            }
          >
            VRAM {usedVram}/{maxVram}G
          </span>
          <span className="text-[#2A3352]" aria-hidden="true">|</span>
          <span className={`${kldColor} whitespace-nowrap`}>
            KLD {kld}%
          </span>
          <span className="text-[#2A3352] hidden sm:inline" aria-hidden="true">|</span>
          <span className="hidden sm:inline text-[#C084FC] whitespace-nowrap">
            {discoveredRecipes}/{TOTAL_RECIPES}
          </span>
          <span className="text-[#2A3352]" aria-hidden="true">|</span>
          <button
            onClick={onTogglePause}
            className={`px-1 py-0.5 cursor-pointer whitespace-nowrap ${
              paused ? 'bg-[#FACC15] text-[#050712] font-bold' : 'text-slate-300 hover:text-white'
            }`}
            title="Pause or Resume simulation (Space)"
          >
            [Space] {paused ? 'PAUSED' : 'RUN'}
          </button>
          <span className="text-[#2A3352] hidden md:inline" aria-hidden="true">|</span>
          <button
            onClick={onToggleMute}
            className="hidden md:inline px-1 py-0.5 text-slate-300 hover:text-[#22D3EE] cursor-pointer whitespace-nowrap"
            title="Mute or Unmute SFX (M)"
          >
            [M] {muted ? 'MUTE' : 'SFX'}
          </button>
          <span className="text-[#2A3352] hidden md:inline" aria-hidden="true">|</span>
          <button
            onClick={onToggleCrt}
            className={`hidden md:inline px-1 py-0.5 cursor-pointer whitespace-nowrap ${
              crtEnabled ? 'text-[#22D3EE]' : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle CRT scanlines overlay"
          >
            CRT:{crtEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </footer>
    );
  }
);
TmuxStatusBar.displayName = 'TmuxStatusBar';
