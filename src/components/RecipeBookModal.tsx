import React, { useState } from 'react';
import { Eye, Lock, Sparkles, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Recipe Book"
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] bg-[#0E1120] border border-[#28304A] rounded-2xl overflow-hidden flex flex-col anim-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#232A42] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-lg text-white">
              Lab Recipe Book
            </h2>
            <p className="text-xs font-mono text-slate-400 tabular-nums mt-0.5">
              {discoveredCount} / {TOTAL_RECIPES} combos discovered · Views available:{' '}
              <span className="text-[#FACC15]">{formatNumber(Math.floor(views))}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close recipe book"
            className="p-1.5 rounded-lg bg-[#141828] hover:bg-[#1C2135] border border-[#28304A] text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-5 pt-3 flex items-center gap-1">
          <div className="flex items-center gap-1 p-1 bg-[#080914] border border-[#232A42] rounded-lg">
            <button
              onClick={() => setTab('recipes')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                tab === 'recipes'
                  ? 'bg-[#1C2135] text-[#22D3EE]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Recipes ({discoveredCount}/{TOTAL_RECIPES})
            </button>
            <button
              onClick={() => setTab('synergies')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                tab === 'synergies'
                  ? 'bg-[#1C2135] text-[#C084FC]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Rack Synergies ({SYNERGY_RULES.length})
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {tab === 'recipes' ? (
            ([1, 2, 3] as const).map((tier) => {
              const items = RECIPES.filter((r) => ELEMENTS[r.id].tier === tier);
              return (
                <div key={tier}>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                    Tier {tier} {tier === 1 ? '· Foundations' : tier === 2 ? '· Homelab Builds' : '· Flagship Endgame'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {items.map((recipe) => {
                      const el = ELEMENTS[recipe.id];
                      const unlocked = discoveredIds.includes(recipe.id);
                      const revealed = revealedClues.includes(recipe.id);
                      const canAffordClue = views >= el.clueCostViews;

                      return (
                        <div
                          key={recipe.id}
                          className={`rounded-xl border p-3 flex flex-col gap-1.5 ${
                            unlocked
                              ? 'bg-[#141828] border-[#2C3552]'
                              : 'bg-[#0B0D1A] border-[#1F253A]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-lg bg-[#080914] border border-[#232A42] flex items-center justify-center shrink-0">
                                {unlocked ? (
                                  <ElementIcon id={el.id} className="w-5 h-5" />
                                ) : (
                                  <Lock className="w-4 h-4 text-slate-600" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className={`font-display font-bold text-sm truncate ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                                  {unlocked ? el.name : 'Undiscovered'}
                                </div>
                                <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                                  {unlocked
                                    ? `${ELEMENTS[recipe.a].name} + ${ELEMENTS[recipe.b].name}`
                                    : `${el.vramGb} GB · Bench +${el.benchBonus}`}
                                </div>
                              </div>
                            </div>

                            {!unlocked && !revealed && (
                              <button
                                onClick={() => onRevealClue(recipe.id)}
                                disabled={!canAffordClue}
                                className={`px-2 py-1 rounded text-[10px] font-mono flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                                  canAffordClue
                                    ? 'bg-[#FACC15]/15 border border-[#FACC15]/50 text-[#FACC15] hover:bg-[#FACC15]/25'
                                    : 'bg-[#141828] border border-[#232A42] text-slate-600'
                                }`}
                              >
                                <Eye className="w-3 h-3" />
                                {el.clueCostViews}v
                              </button>
                            )}
                          </div>

                          <p className="text-xs text-slate-300 leading-snug">
                            {unlocked ? el.tip : getRecipeIngredientsText(recipe.id, revealed)}
                          </p>

                          {unlocked && (
                            <div className="text-[10px] font-mono text-slate-400 tabular-nums pt-1 border-t border-[#202740]">
                              {el.vramGb} GB · <span className="text-[#22D3EE]">+{el.tokensBonus} tok/s</span> ·{' '}
                              <span className="text-[#FACC15]">+{el.viewsBonus} views/s</span> · KLD{' '}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SYNERGY_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-[#2A3350] bg-[#141828] p-3.5"
                >
                  <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[#C084FC]">
                    <Sparkles className="w-4 h-4" />
                    {rule.name}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-snug">{rule.description}</p>
                  <div className="text-[11px] font-mono text-[#22D3EE] mt-2">
                    {rule.effectLabel}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
