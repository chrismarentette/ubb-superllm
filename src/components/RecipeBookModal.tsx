import React, { useState } from 'react';
import { ELEMENTS, RECIPES, SYNERGY_RULES, TOTAL_RECIPES } from '../game/data';
import { formatNumber, getRecipeIngredientsText } from '../game/engine';
import { ElementId } from '../game/types';
import { ElementIcon } from './ElementIcon';

interface RecipeBookModalProps {
  discoveredIds: ElementId[];
  revealedClues: ElementId[];
  views: number;
  onRevealClue: (id: ElementId) => void;
  onClose: () => void;
}

export const RecipeBookModal: React.FC<RecipeBookModalProps> = ({
  discoveredIds,
  revealedClues,
  views,
  onRevealClue,
  onClose,
}) => {
  const [tab, setTab] = useState<'recipes' | 'synergies'>('recipes');
  const discoveredCount = discoveredIds.filter((id) => !ELEMENTS[id].isBase).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Recipe Book"
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] bg-[#0B0F1F] border-2 border-[#22D3EE] flex flex-col anim-pop shadow-[6px_6px_0px_#050712]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* tmux display-popup Header */}
        <div className="px-3 py-2 bg-[#090D1C] border-b border-[#2A3352] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0 font-mono">
            <span className="bg-[#22D3EE] text-[#050712] font-bold text-[11px] px-1.5 py-0.5 shrink-0">
              display-popup
            </span>
            <h2 className="font-pixel text-xs text-white truncate">
              RECIPE-BOOK
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close recipe book"
            className="pixel-btn px-2 py-0.5 bg-[#10162B] hover:bg-[#17203C] border border-[#2A3352] font-mono text-[11px] text-slate-200 cursor-pointer shrink-0"
          >
            [X] ESC
          </button>
        </div>

        {/* Sharp TUI Tab Switcher */}
        <div className="px-3 py-2 bg-[#070A16] border-b border-[#2A3352] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setTab('recipes')}
              className={`px-2.5 py-1 border cursor-pointer transition-colors ${
                tab === 'recipes'
                  ? 'bg-[#22D3EE] border-[#22D3EE] text-[#050712] font-bold'
                  : 'bg-[#0B0F1F] border-[#2A3352] text-slate-300 hover:text-white'
              }`}
            >
              [1] RECIPES ({discoveredCount}/{TOTAL_RECIPES})
            </button>
            <button
              onClick={() => setTab('synergies')}
              className={`px-2.5 py-1 border cursor-pointer transition-colors ${
                tab === 'synergies'
                  ? 'bg-[#A855F7] border-[#D8B4FE] text-white font-bold'
                  : 'bg-[#0B0F1F] border-[#2A3352] text-slate-300 hover:text-white'
              }`}
            >
              [2] SYNERGIES ({SYNERGY_RULES.length})
            </button>
          </div>
          <div className="text-slate-400 tabular-nums">
            VIEWS: <span className="text-[#FACC15] font-bold">{formatNumber(Math.floor(views))}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-3.5 overflow-y-auto flex-1 space-y-4">
          {tab === 'recipes' ? (
            ([1, 2, 3] as const).map((tier) => {
              const items = RECIPES.filter((r) => ELEMENTS[r.id].tier === tier);
              return (
                <div key={tier}>
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#22D3EE] border-b border-[#1E2744] pb-1 mb-2">
                    == TIER {tier}{' '}
                    {tier === 1
                      ? '// FOUNDATIONS'
                      : tier === 2
                      ? '// HOMELAB BUILDS'
                      : '// FLAGSHIP ENDGAME'}{' '}
                    ==
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((recipe) => {
                      const el = ELEMENTS[recipe.id];
                      const unlocked = discoveredIds.includes(recipe.id);
                      const revealed = revealedClues.includes(recipe.id);
                      const canAffordClue = views >= el.clueCostViews;

                      return (
                        <div
                          key={recipe.id}
                          className={`border p-2.5 flex flex-col gap-1.5 ${
                            unlocked
                              ? 'bg-[#10162B] border-[#2E3A5E]'
                              : 'bg-[#070A16] border-[#1F2744]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 bg-[#060914] border border-[#2A3352] flex items-center justify-center shrink-0">
                                {unlocked ? (
                                  <ElementIcon id={el.id} className="w-6 h-6" />
                                ) : (
                                  <span className="font-pixel text-sm text-slate-600">?</span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div
                                  className={`font-mono font-bold text-[12px] truncate ${
                                    unlocked ? 'text-white' : 'text-slate-400'
                                  }`}
                                >
                                  {unlocked ? el.name : 'UNDISCOVERED'}
                                </div>
                                <div className="text-[10px] font-mono text-slate-500 tabular-nums truncate">
                                  {unlocked
                                    ? `${ELEMENTS[recipe.a].name} + ${ELEMENTS[recipe.b].name}`
                                    : `${el.vramGb}G · BENCH +${el.benchBonus}`}
                                </div>
                              </div>
                            </div>

                            {!unlocked && !revealed && (
                              <button
                                onClick={() => onRevealClue(recipe.id)}
                                disabled={!canAffordClue}
                                className={`pixel-btn px-2 py-0.5 border text-[10px] font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                                  canAffordClue
                                    ? 'bg-[#FACC15]/18 border-[#FACC15] text-[#FACC15] hover:bg-[#FACC15] hover:text-[#050712]'
                                    : 'bg-[#0B0F1F] border-[#222B47] text-slate-600'
                                }`}
                              >
                                CLUE:{el.clueCostViews}v
                              </button>
                            )}
                          </div>

                          <p className="text-[11px] font-mono text-slate-300 leading-snug">
                            <span className="text-[#22D3EE] mr-1">&gt;</span>
                            {unlocked ? el.tip : getRecipeIngredientsText(recipe.id, revealed)}
                          </p>

                          {unlocked && (
                            <div className="text-[10px] font-mono text-slate-400 tabular-nums pt-1 border-t border-[#1E2744]">
                              {el.vramGb}G ·{' '}
                              <span className="text-[#22D3EE]">+{el.tokensBonus} tok/s</span> ·{' '}
                              <span className="text-[#FACC15]">+{el.viewsBonus} subs/s</span> · KLD{' '}
                              <span className={el.kldDelta >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}>
                                {el.kldDelta >= 0 ? `+${el.kldDelta}` : el.kldDelta}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SYNERGY_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className="border border-[#A855F7]/70 bg-[#10162B] p-3"
                >
                  <div className="font-mono font-bold text-[12px] text-[#D8B4FE]">
                    ═★ {rule.name}
                  </div>
                  <p className="text-[11px] font-mono text-slate-300 mt-1 leading-snug">
                    {rule.description}
                  </p>
                  <div className="text-[11px] font-mono text-[#22D3EE] font-bold mt-2 pt-1 border-t border-[#1E2744]">
                    {rule.effectLabel}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hotkey Footer */}
        <div className="px-3 py-1.5 bg-[#090D1C] border-t border-[#2A3352] font-mono text-[10px] text-slate-400 flex items-center justify-between gap-2 shrink-0">
          <span>[ESC] close  |  [R] toggle</span>
          <span className="tabular-nums text-[#FACC15]">
            VIEWS {formatNumber(Math.floor(views))}
          </span>
        </div>
      </div>
    </div>
  );
};
