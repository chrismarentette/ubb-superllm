import React, { useState } from 'react';
import { ELEMENTS, TOTAL_RECIPES, VRAM_TIERS } from '../game/data';
import { formatNumber } from '../game/engine';
import {
  BenchRunPoint,
  DerivedRigStats,
  ElementId,
  PromptLogEntry,
} from '../game/types';
import { BobBenchChart } from './BobBenchChart';
import { ElementIcon } from './ElementIcon';

interface StreamRigColumnProps {
  isActivePane: boolean;
  onboardingStep: 0 | 1 | 2 | 3;
  tokens: number;
  views: number;
  discoveredRecipes: number;
  vramTierIndex: number;
  equippedIds: (ElementId | null)[];
  stats: DerivedRigStats;
  benchHistory: BenchRunPoint[];
  promptLog: PromptLogEntry[];
  limitActive: boolean;
  promptBurst: { id: number; amount: number } | null;
  onFocusPane: () => void;
  onInspectElement: (id: ElementId) => void;
  onRunPrompt: () => void;
  onRunBench: () => void;
  onUpgradeVram: () => void;
  onUnequipSlot: (slotIndex: number) => void;
  onDropOnRigSlot: (
    slotIndex: number,
    payload: { source: 'tray' | 'rig'; elementId: ElementId; fromSlot?: number }
  ) => void;
  onSwapRigSlots: (slotA: number, slotB: number) => void;
}

const PROGRESS_COLORS = [
  '#0E7490',
  '#06B6D4',
  '#22D3EE',
  '#22D3EE',
  '#67E8F9',
  '#818CF8',
  '#A855F7',
  '#A855F7',
  '#C084FC',
  '#D8B4FE',
  '#F59E0B',
  '#FACC15',
  '#FEF08A',
];

export const StreamRigColumn: React.FC<StreamRigColumnProps> = React.memo(({
  isActivePane,
  onboardingStep,
  tokens,
  views,
  discoveredRecipes,
  vramTierIndex,
  equippedIds,
  stats,
  benchHistory,
  promptLog,
  limitActive,
  promptBurst,
  onFocusPane,
  onInspectElement,
  onRunPrompt,
  onRunBench,
  onUpgradeVram,
  onUnequipSlot,
  onDropOnRigSlot,
  onSwapRigSlots,
}) => {
  const [selectedSwapSlot, setSelectedSwapSlot] = useState<number | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  const tier = VRAM_TIERS[vramTierIndex];
  const nextTier = VRAM_TIERS[vramTierIndex + 1];
  const canUpgrade = nextTier ? tokens >= nextTier.tokenCost : false;
  const canBench = tokens >= tier.benchTargetCost;
  const progressPct = Math.round((discoveredRecipes / TOTAL_RECIPES) * 100);

  // Discrete pixel block meters
  const vramSegments = 12;
  const filledVramBlocks = Math.min(
    vramSegments,
    Math.ceil((stats.usedVram / Math.max(1, stats.maxVram)) * vramSegments)
  );
  const kldSegments = 12;
  const filledKldBlocks = Math.round((stats.kld / 100) * kldSegments);
  const kldBlockColor =
    stats.kld >= 80 ? 'bg-[#34D399]' : stats.kld >= 60 ? 'bg-[#FACC15]' : 'bg-[#F87171]';
  const kldTextColor =
    stats.kld >= 80 ? 'text-[#34D399]' : stats.kld >= 60 ? 'text-[#FACC15]' : 'text-[#F87171]';

  const firstEmptySlotIdx = equippedIds.findIndex((id) => id === null);

  const handleSlotClick = (idx: number) => {
    if (selectedSwapSlot === null) {
      if (equippedIds[idx]) {
        onInspectElement(equippedIds[idx]!);
        setSelectedSwapSlot(idx);
      }
      return;
    }
    if (selectedSwapSlot === idx) {
      setSelectedSwapSlot(null);
      return;
    }
    onSwapRigSlots(selectedSwapSlot, idx);
    setSelectedSwapSlot(null);
  };

  const handleDrop = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverSlot(null);
    try {
      const raw = e.dataTransfer.getData('application/x-bob-element');
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        source: 'tray' | 'rig';
        elementId: ElementId;
        fromSlot?: number;
      };
      onDropOnRigSlot(idx, parsed);
    } catch {
      // ignore invalid drops
    }
  };

  return (
    <aside
      id="pane-0"
      onClickCapture={onFocusPane}
      className={`scroll-mt-24 tmux-pane ${
        isActivePane ? 'tmux-pane-active' : ''
      } flex flex-col min-h-0 min-w-0 pt-2.5`}
    >
      {/* Classic tmux top-border pane title tab */}
      <div
        className={`absolute -top-2.5 left-2.5 px-1.5 font-mono text-[11px] leading-tight z-10 ${
          isActivePane
            ? 'bg-[#22D3EE] text-[#050712] font-bold'
            : 'bg-[#0B0F1F] text-slate-400 border border-[#2A3352]'
        }`}
      >
        [0:bob-bench]
      </div>

      <div className="flex flex-col gap-2.5 p-2.5 flex-1 min-h-0 overflow-y-auto">
        {/* Hardware Tier Header + Upgrade Button */}
        <div className="flex items-start justify-between gap-2 border-b border-[#1E2744] pb-2">
          <div className="min-w-0">
            <div className="font-pixel text-[11px] text-white leading-tight truncate">
              {tier.name}
            </div>
            <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5 truncate">
              {tier.priceLabel} · {tier.flavor}
            </div>
          </div>
          {nextTier && (
            <button
              onClick={onUpgradeVram}
              disabled={!canUpgrade}
              className={`pixel-btn px-2 py-1 text-[10px] font-mono font-bold border shrink-0 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                canUpgrade
                  ? 'bg-[#FACC15] border-[#FACC15] text-[#050712] hover:brightness-110'
                  : 'bg-[#10162B] border-[#2A3352] text-slate-500'
              }`}
              title={`Upgrade to ${nextTier.name} (${nextTier.vramGb} GB VRAM)`}
            >
              ^ {formatNumber(nextTier.tokenCost)}t
            </button>
          )}
        </div>

        {/* 13-Segment Pixel Super LLM Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-[10px] font-mono mb-1 tabular-nums">
            <span className="text-slate-400">SUPER-LLM BUILD</span>
            <span className="text-[#D8B4FE] font-bold">
              {discoveredRecipes}/{TOTAL_RECIPES} ({progressPct}%)
            </span>
          </div>
          <div className="grid grid-cols-13 gap-0.5 bg-[#060914] p-0.5 border border-[#2A3352]">
            {Array.from({ length: TOTAL_RECIPES }).map((_, i) => (
              <div
                key={i}
                className="h-2"
                style={{
                  backgroundColor: i < discoveredRecipes ? PROGRESS_COLORS[i] : '#141B33',
                }}
              />
            ))}
          </div>
        </div>

        {/* Pixel Oscilloscope Bob-Bench Chart */}
        <BobBenchChart
          history={benchHistory}
          projectedScore={stats.benchScore}
          projectedGrade={stats.benchGrade}
        />

        {/* Compact 3-Cell Terminal Telemetry Row */}
        <div className="grid grid-cols-3 gap-1.5 font-mono tabular-nums">
          <div className="bg-[#060914] border border-[#2A3352] px-2 py-1.5">
            <div className="text-[9px] text-slate-500">TOK/S</div>
            <div className="text-xs font-bold text-[#22D3EE]">
              +{formatNumber(stats.tokensPerSec)}
            </div>
            {limitActive && !stats.immunities.noFiveHrLimit && (
              <div className="text-[9px] text-[#F87171]">-70% LIM</div>
            )}
          </div>
          <div className="bg-[#060914] border border-[#2A3352] px-2 py-1.5">
            <div className="text-[9px] text-slate-500">TOKENS</div>
            <div className="text-xs font-bold text-white">
              {formatNumber(Math.floor(tokens))}
            </div>
          </div>
          <div className="bg-[#060914] border border-[#2A3352] px-2 py-1.5">
            <div className="text-[9px] text-slate-500">SUBS</div>
            <div className="text-xs font-bold text-[#FACC15]">
              {formatNumber(Math.floor(views))}
            </div>
            <div className="text-[9px] text-slate-400">
              {stats.kldDegraded ? 'PAUSED' : `+${formatNumber(stats.effectiveViewsPerSec)}/s`}
            </div>
          </div>
        </div>

        {/* Discrete Pixel KLD Bar */}
        <div className="bg-[#060914] border border-[#2A3352] px-2 py-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono mb-1 tabular-nums">
            <span className="text-slate-400">KLD FIDELITY</span>
            <span className={`font-bold ${kldTextColor}`}>
              {stats.kld}% [{stats.kldStatus.toUpperCase()}]
            </span>
          </div>
          <div className="grid grid-cols-12 gap-0.5">
            {Array.from({ length: kldSegments }).map((_, i) => (
              <div
                key={i}
                className={`h-2 ${i < filledKldBlocks ? kldBlockColor : 'bg-[#141B33]'}`}
              />
            ))}
          </div>
        </div>

        {/* Discrete Pixel VRAM Block Gauge + 4-Slot Vertical Rack with Pixel Bus Traces */}
        <div className="bg-[#070A16] border border-[#2A3352] p-2">
          <div className="flex items-center justify-between text-[10px] font-mono mb-1 tabular-nums gap-1">
            <span className="text-slate-200 font-bold">RIG RACK (4-BAY)</span>
            <span className={stats.isOffloaded ? 'text-[#F59E0B] font-bold' : 'text-[#22D3EE]'}>
              VRAM {stats.usedVram}/{stats.maxVram}G
              {stats.isOffloaded && (
                <span className="ml-1 text-[#F87171] anim-blink">[RAM!]</span>
              )}
            </span>
          </div>

          {/* Chunky pixel VRAM memory segments */}
          <div className="flex items-center gap-0.5 mb-2.5 bg-[#050712] p-0.5 border border-[#1E2744]">
            {Array.from({ length: vramSegments }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-2.5 ${
                  i < filledVramBlocks
                    ? stats.isOffloaded
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#22D3EE]'
                    : 'bg-[#141B33]'
                }`}
              />
            ))}
            {stats.isOffloaded && (
              <>
                <div className="w-px h-2.5 bg-[#F87171] mx-0.5" aria-hidden="true" />
                {[0, 1, 2].map((j) => (
                  <div key={`ram-${j}`} className="w-2.5 h-2.5 anim-offload-blink" title="RAM offload spillover" />
                ))}
                <span className="text-[8px] font-mono text-[#F87171] font-bold pl-0.5">RAM</span>
              </>
            )}
          </div>

          {/* 4-Slot Vertical Rack + Adjacent Pixel Bus Connectors */}
          <div className="flex flex-col">
            {equippedIds.map((id, idx) => {
              const el = id ? ELEMENTS[id] : null;
              const isSelected = selectedSwapSlot === idx;
              const isDragOver = dragOverSlot === idx;
              const isGuidedEquipSlot = onboardingStep === 2 && idx === firstEmptySlotIdx;
              const linkSynergy =
                idx < equippedIds.length - 1
                  ? stats.activeSynergies.find((s) => s.slotA === idx && s.slotB === idx + 1)
                  : undefined;

              return (
                <React.Fragment key={idx}>
                  <div
                    draggable={Boolean(el)}
                    onDragStart={(e) => {
                      if (!el) return;
                      e.dataTransfer.setData(
                        'application/x-bob-element',
                        JSON.stringify({ source: 'rig', elementId: el.id, fromSlot: idx })
                      );
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlot(idx);
                    }}
                    onDragLeave={() => setDragOverSlot(null)}
                    onDrop={(e) => handleDrop(e, idx)}
                    onClick={() => handleSlotClick(idx)}
                    onMouseEnter={() => el && onInspectElement(el.id)}
                    className={`min-h-[38px] px-2 py-1 border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#22D3EE]/16 border-[#22D3EE]'
                        : isDragOver
                        ? 'bg-[#A855F7]/20 border-[#A855F7]'
                        : isGuidedEquipSlot
                        ? 'bg-[#22D3EE]/10 border-[#22D3EE] border-dashed'
                        : el
                        ? 'bg-[#10162B] border-[#2A3352] hover:border-[#22D3EE]/70'
                        : 'bg-[#060914] border-dashed border-[#242D4A] hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-slate-500 w-4 shrink-0">
                        S{idx + 1}
                      </span>
                      {el ? (
                        <>
                          <ElementIcon id={el.id} className="w-5 h-5" />
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-100 truncate leading-tight">
                              {el.name}
                            </div>
                            <div className="text-[9px] font-mono text-slate-400 tabular-nums leading-tight">
                              {el.vramGb}G · +{el.tokensBonus}t
                              {el.kldDelta !== 0 && (
                                <span className={el.kldDelta > 0 ? ' text-[#34D399]' : ' text-[#F87171]'}>
                                  {` · ${el.kldDelta > 0 ? '+' : ''}${el.kldDelta}k`}
                                </span>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <span className={`font-mono text-[10px] truncate ${isGuidedEquipSlot ? 'text-[#22D3EE] font-bold' : 'text-slate-500'}`}>
                          {selectedSwapSlot !== null ? (
                            '>> MOVE HERE'
                          ) : isGuidedEquipSlot ? (
                            <>
                              <span className="anim-blink inline-block mr-1">►</span>
                              EQUIP NEW BUILD
                            </>
                          ) : (
                            '[ empty bay ]'
                          )}
                        </span>
                      )}
                    </div>

                    {el && (
                      <button
                        draggable={false}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (selectedSwapSlot === idx) setSelectedSwapSlot(null);
                          onUnequipSlot(idx);
                        }}
                        aria-label={`Unequip ${el.name}`}
                        className="font-mono text-[10px] px-1 text-slate-500 hover:text-[#F87171] hover:bg-[#17203C] cursor-pointer shrink-0"
                      >
                        [x]
                      </button>
                    )}
                  </div>

                  {/* Pixel Bus Trace between adjacent Rack Slots */}
                  {idx < equippedIds.length - 1 && (
                    linkSynergy ? (
                      <div className="mx-3 px-2 py-0.5 bg-[#A855F7]/20 border-x-2 border-[#22D3EE] text-[9px] font-mono text-[#D8B4FE] flex items-center justify-between gap-1 anim-bus-glow">
                        <span className="truncate font-bold">
                          ═★ {linkSynergy.rule.name}
                        </span>
                        <span className="text-[#22D3EE] shrink-0">
                          {linkSynergy.rule.effectLabel}
                        </span>
                      </div>
                    ) : (
                      <div className="h-1.5 mx-7 border-l border-r border-[#1F2744]" aria-hidden="true" />
                    )
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Terminal Command Action Buttons */}
        <div className="grid grid-cols-2 gap-1.5 relative font-mono text-[11px]">
          <div className="relative">
            <button
              onClick={onRunPrompt}
              className={`pixel-btn w-full py-2 px-2 bg-[#22D3EE] hover:bg-[#38BDF8] text-[#050712] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap border border-[#22D3EE] ${
                onboardingStep === 3 && !canBench ? 'ring-1 ring-[#FACC15]' : ''
              }`}
            >
              {onboardingStep === 3 && !canBench && (
                <span className="anim-blink">►</span>
              )}
              <span>&gt; run_prompt</span>
              <span className="opacity-75 text-[10px]">[P]</span>
            </button>
            {promptBurst && (
              <span
                key={promptBurst.id}
                className="pointer-events-none anim-float-burst absolute -top-2 left-1/2 -translate-x-1/2 font-mono font-bold text-xs text-[#FACC15]"
              >
                +{promptBurst.amount}t
              </span>
            )}
          </div>

          <button
            onClick={onRunBench}
            disabled={!canBench}
            className={`pixel-btn w-full py-2 px-2 font-bold flex items-center justify-center gap-1 border cursor-pointer whitespace-nowrap disabled:cursor-not-allowed ${
              canBench
                ? `bg-[#A855F7] hover:bg-[#C084FC] border-[#D8B4FE] text-white ${
                    onboardingStep === 3 ? 'ring-2 ring-[#FACC15]' : ''
                  }`
                : 'bg-[#10162B] border-[#2A3352] text-slate-500'
            }`}
            title={`Run Bob-Bench evaluation (${tier.benchTargetCost} Tokens)`}
          >
            {onboardingStep === 3 && canBench && (
              <span className="anim-blink text-[#FACC15]">►</span>
            )}
            <span>&gt; bench</span>
            <span className="text-[10px] opacity-90 tabular-nums">
              [B] {tier.benchTargetCost}
            </span>
          </button>
        </div>

        {/* Live Stream Prompt Terminal Output */}
        <div className="bg-[#060914] border border-[#2A3352] p-2 min-h-[60px] max-h-[96px] overflow-y-auto font-mono text-[11px] space-y-1.5 flex-1">
          {promptLog.length === 0 ? (
            <div className="text-slate-500">
              $ press <span className="text-[#22D3EE]">[P]</span> or click{' '}
              <span className="text-[#22D3EE]">run_prompt</span> to test live.
            </div>
          ) : (
            promptLog.slice(-3).map((entry) => (
              <div
                key={entry.id}
                className="anim-slide-fade border-b border-[#182038] pb-1 last:border-b-0 last:pb-0"
              >
                <div className="text-slate-400 truncate">
                  $ {entry.prompt}{' '}
                  <span className="text-[#22D3EE]">+{entry.tokensEarned}t</span>
                </div>
                <div className={entry.gibberish ? 'text-[#F87171]' : 'text-[#34D399]'}>
                  {entry.output}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
});
StreamRigColumn.displayName = 'StreamRigColumn';
