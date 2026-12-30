import React, { useState } from 'react';
import { ArrowUpCircle, Gauge, Play, Sparkles, X } from 'lucide-react';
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
  tokens: number;
  views: number;
  discoveredRecipes: number;
  vramTierIndex: number;
  equippedIds: (ElementId | null)[];
  stats: DerivedRigStats;
  benchHistory: BenchRunPoint[];
  promptLog: PromptLogEntry[];
  limitActive: boolean;
  onRunPrompt: () => void;
  onRunBench: () => void;
  onUpgradeVram: () => void;
  onUnequipSlot: (slotIndex: number) => void;
  onDropOnRigSlot: (slotIndex: number, payload: { source: 'tray' | 'rig'; elementId: ElementId; fromSlot?: number }) => void;
  onSwapRigSlots: (slotA: number, slotB: number) => void;
}

export const StreamRigColumn: React.FC<StreamRigColumnProps> = ({
  tokens,
  views,
  discoveredRecipes,
  vramTierIndex,
  equippedIds,
  stats,
  benchHistory,
  promptLog,
  limitActive,
  onRunPrompt,
  onRunBench,
  onUpgradeVram,
  onUnequipSlot,
  onDropOnRigSlot,
  onSwapRigSlots,
}) => {
  const [selectedSwapSlot, setSelectedSwapSlot] = useState<number | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [bursts, setBursts] = useState<{ id: number; amount: number }[]>([]);

  const tier = VRAM_TIERS[vramTierIndex];
  const nextTier = VRAM_TIERS[vramTierIndex + 1];
  const canUpgrade = nextTier ? tokens >= nextTier.tokenCost : false;
  const canBench = tokens >= tier.benchTargetCost;
  const progressPct = Math.round((discoveredRecipes / TOTAL_RECIPES) * 100);
  const vramPct = Math.min(100, (stats.usedVram / stats.maxVram) * 100);
  const clickBurstAmount = Math.max(5, 3 + Math.round(stats.tokensPerSec * 0.4));

  const handlePromptClick = () => {
    onRunPrompt();
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-4), { id, amount: clickBurstAmount }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 800);
  };

  const handleSlotClick = (idx: number) => {
    if (selectedSwapSlot === null) {
      if (equippedIds[idx]) {
        setSelectedSwapSlot(idx);
      }
      return;
    }
    if (selectedSwapSlot === idx) {
      // Clicking selected slot twice clears selection
      setSelectedSwapSlot(null);
      return;
    }
    onSwapRigSlots(selectedSwapSlot, idx);
    setSelectedSwapSlot(null);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverSlot(idx);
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

  const isSlotSynergized = (idx: number) =>
    stats.activeSynergies.some((s) => s.slotA === idx || s.slotB === idx);

  const kldColor =
    stats.kld >= 80
      ? 'bg-[#34D399]'
      : stats.kld >= 60
      ? 'bg-[#FACC15]'
      : 'bg-[#F87171]';

  const kldTextColor =
    stats.kld >= 80
      ? 'text-[#34D399]'
      : stats.kld >= 60
      ? 'text-[#FACC15]'
      : 'text-[#F87171]';

  return (
    <aside className="flex flex-col gap-3 bg-[#0E1120] border border-[#232A42] rounded-xl p-4 h-full">
      {/* Hardware Tier + Progress */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display font-bold text-lg leading-tight text-white truncate">
            {tier.name}
          </div>
          <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">
            {tier.priceLabel} · {tier.flavor}
          </div>
        </div>
        {nextTier && (
          <button
            onClick={onUpgradeVram}
            disabled={!canUpgrade}
            className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
              canUpgrade
                ? 'bg-[#FACC15] hover:bg-[#fde047] text-[#080914]'
                : 'bg-[#141828] border border-[#28304A] text-slate-500'
            }`}
            title={`Upgrade to ${nextTier.name} (${nextTier.vramGb} GB VRAM)`}
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">{formatNumber(nextTier.tokenCost)}</span>
          </button>
        )}
      </div>

      {/* Super LLM Progress Bar */}
      <div>
        <div className="flex items-center justify-between text-[11px] font-mono mb-1 tabular-nums">
          <span className="text-slate-400">Super LLM Progress</span>
          <span className="text-[#A855F7] font-semibold">{progressPct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#171C2E] overflow-hidden border border-[#232A42]">
          <div
            className="h-full bg-gradient-to-r from-[#22D3EE] via-[#A855F7] to-[#FACC15] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Bob-Bench Live Chart */}
      <BobBenchChart
        history={benchHistory}
        projectedScore={stats.benchScore}
        projectedGrade={stats.benchGrade}
      />

      {/* Core Metrics Row */}
      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <div className="bg-[#141828] border border-[#232A42] rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-slate-400 font-mono">Tokens/s</div>
          <div className="text-sm font-mono font-bold text-[#22D3EE] tabular-nums">
            +{formatNumber(stats.tokensPerSec)}
          </div>
          {limitActive && !stats.immunities.noFiveHrLimit && (
            <div className="text-[9px] text-[#F87171] font-mono">-70% limit</div>
          )}
        </div>
        <div className="bg-[#141828] border border-[#232A42] rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-slate-400 font-mono">Tokens</div>
          <div className="text-sm font-mono font-bold text-white tabular-nums">
            {formatNumber(Math.floor(tokens))}
          </div>
        </div>
        <div className="bg-[#141828] border border-[#232A42] rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-slate-400 font-mono">Views/Subs</div>
          <div className="text-sm font-mono font-bold text-[#FACC15] tabular-nums">
            {formatNumber(Math.floor(views))}
          </div>
          <div className="text-[9px] text-slate-400 font-mono tabular-nums">
            {stats.kldDegraded ? 'paused' : `+${formatNumber(stats.effectiveViewsPerSec)}/s`}
          </div>
        </div>
      </div>

      {/* KLD Quality Meter */}
      <div className="bg-[#141828] border border-[#232A42] rounded-lg px-3 py-2">
        <div className="flex items-center justify-between text-[11px] font-mono mb-1 tabular-nums">
          <span className="text-slate-300">KLD Quality</span>
          <span className={`font-semibold ${kldTextColor}`}>
            {stats.kld}% · {stats.kldStatus}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[#0B0D1A] overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${kldColor}`}
            style={{ width: `${stats.kld}%` }}
          />
        </div>
      </div>

      {/* 4-Slot Active Synergy Rack + VRAM Budget */}
      <div className="bg-[#111525] border border-[#232A42] rounded-lg p-3">
        <div className="flex items-center justify-between text-[11px] font-mono mb-1.5 tabular-nums">
          <span className="text-slate-200 font-semibold">Active Rig Rack</span>
          <span className={stats.isOffloaded ? 'text-[#F59E0B] font-semibold' : 'text-slate-400'}>
            VRAM {stats.usedVram}/{stats.maxVram} GB
            {stats.isOffloaded ? ' · RAM Offload' : ''}
          </span>
        </div>

        <div className="h-1.5 rounded-full bg-[#080914] overflow-hidden mb-2.5">
          <div
            className={`h-full transition-all duration-200 ${
              stats.isOffloaded ? 'bg-[#F59E0B]' : 'bg-[#22D3EE]'
            }`}
            style={{ width: `${vramPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {equippedIds.map((id, idx) => {
            const el = id ? ELEMENTS[id] : null;
            const isSelected = selectedSwapSlot === idx;
            const isDragOver = dragOverSlot === idx;
            const hasSyn = isSlotSynergized(idx);
            return (
              <div
                key={idx}
                draggable={Boolean(el)}
                onDragStart={(e) => {
                  if (!el) return;
                  e.dataTransfer.setData(
                    'application/x-bob-element',
                    JSON.stringify({ source: 'rig', elementId: el.id, fromSlot: idx })
                  );
                }}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragLeave={() => setDragOverSlot(null)}
                onDrop={(e) => handleDrop(e, idx)}
                onClick={() => handleSlotClick(idx)}
                className={`relative rounded-lg p-2 min-h-[68px] border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#22D3EE]/15 border-[#22D3EE]'
                    : isDragOver
                    ? 'bg-[#A855F7]/20 border-[#A855F7]'
                    : hasSyn
                    ? 'bg-[#191C32] border-[#A855F7]/70'
                    : el
                    ? 'bg-[#161B2E] border-[#2C3552] hover:border-[#22D3EE]/60'
                    : 'bg-[#0B0D1A] border-dashed border-[#28304A] hover:border-slate-500'
                }`}
              >
                {el ? (
                  <>
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <ElementIcon id={el.id} className="w-4 h-4 shrink-0" />
                        <span className="text-[11px] font-semibold text-white truncate">
                          {el.name}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (selectedSwapSlot === idx) setSelectedSwapSlot(null);
                          onUnequipSlot(idx);
                        }}
                        aria-label={`Unequip ${el.name}`}
                        className="text-slate-500 hover:text-[#F87171] p-0.5 cursor-pointer shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 tabular-nums leading-tight mt-1">
                      {el.vramGb}GB · +{el.tokensBonus}t/s
                      {el.kldDelta !== 0 ? (
                        <span className={el.kldDelta > 0 ? ' text-[#34D399]' : ' text-[#F87171]'}>
                          {` · ${el.kldDelta > 0 ? '+' : ''}${el.kldDelta}k`}
                        </span>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <div className="text-[10px] font-mono text-slate-500 m-auto text-center">
                    Slot {idx + 1}
                    <br />
                    <span className="text-slate-600">{selectedSwapSlot !== null ? 'Move here' : 'Drop or equip'}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Synergy Links */}
        {stats.activeSynergies.length > 0 ? (
          <div className="mt-2 pt-2 border-t border-[#232A42] space-y-1">
            {stats.activeSynergies.map((syn, i) => (
              <div key={`${syn.rule.id}-${i}`} className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="text-[#C084FC] flex items-center gap-1 truncate">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  {syn.rule.name} ({syn.slotA + 1}↔{syn.slotB + 1})
                </span>
                <span className="text-[#22D3EE] shrink-0">{syn.rule.effectLabel}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-2 text-[10px] font-mono text-slate-500">
            Tip: Swap adjacent slots to trigger synergy bonuses.
          </div>
        )}
      </div>

      {/* Action Buttons: Run Prompt + Run Bob-Bench */}
      <div className="grid grid-cols-2 gap-2 relative">
        <div className="relative">
          <button
            onClick={handlePromptClick}
            className="w-full py-2.5 px-3 rounded-lg bg-[#22D3EE] hover:bg-[#38bdf8] active:scale-[0.98] text-[#080914] font-display font-bold text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Play className="w-4 h-4 fill-current" />
            Run Prompt
          </button>
          {bursts.map((b) => (
            <span
              key={b.id}
              className="pointer-events-none anim-float-burst absolute -top-2 left-1/2 -translate-x-1/2 font-mono font-bold text-xs text-[#22D3EE] drop-shadow"
            >
              +{b.amount}
            </span>
          ))}
        </div>

        <button
          onClick={onRunBench}
          disabled={!canBench}
          className={`w-full py-2.5 px-2.5 rounded-lg font-display font-bold text-sm flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
            canBench
              ? 'bg-[#A855F7] hover:bg-[#c084fc] active:scale-[0.98] text-white'
              : 'bg-[#141828] border border-[#28304A] text-slate-500'
          }`}
          title={`Run Bob-Bench evaluation (${tier.benchTargetCost} Tokens)`}
        >
          <Gauge className="w-4 h-4" />
          <span>Bench</span>
          <span className="font-mono text-[11px] opacity-90 tabular-nums">({tier.benchTargetCost})</span>
        </button>
      </div>

      {/* Live Stream Prompt Output Log */}
      <div className="bg-[#080914] border border-[#232A42] rounded-lg p-2.5 flex-1 min-h-[76px] max-h-[115px] overflow-y-auto font-mono text-[11px] space-y-1.5">
        {promptLog.length === 0 ? (
          <div className="text-slate-500">
            Hit <span className="text-[#22D3EE]">Run Prompt</span> to test your rig live on stream.
          </div>
        ) : (
          promptLog.slice(-3).map((entry) => (
            <div key={entry.id} className="anim-slide-fade border-b border-[#181D30] pb-1.5 last:border-b-0 last:pb-0">
              <div className="text-slate-400 truncate">
                &gt; {entry.prompt}
                <span className="text-[#22D3EE] ml-1.5">+{entry.tokensEarned}</span>
              </div>
              <div className={entry.gibberish ? 'text-[#F87171]' : 'text-[#34D399]'}>
                {entry.output}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};
