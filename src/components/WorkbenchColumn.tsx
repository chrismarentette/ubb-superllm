import React, { useMemo, useState } from 'react';
import { FlaskConical, Plus, Server, Sparkles, X } from 'lucide-react';
import { BOB_GPU_LOGO_URL, ELEMENTS, makePairKey } from '../game/data';
import { getUndiscoveredCompatiblePartners, lookupRecipe } from '../game/engine';
import { ElementId, TipBannerState } from '../game/types';
import { ElementIcon } from './ElementIcon';

interface WorkbenchColumnProps {
  discoveredIds: ElementId[];
  equippedIds: (ElementId | null)[];
  triedMissPairs: string[];
  slotA: ElementId | null;
  slotB: ElementId | null;
  hintsEnabled: boolean;
  tipBanner: TipBannerState;
  combineAnim: 'none' | 'pop' | 'shake';
  justDiscoveredId: ElementId | null;
  onPlaceInSlot: (slot: 'A' | 'B', id: ElementId) => void;
  onClearSlot: (slot: 'A' | 'B') => void;
  onSmartPlace: (id: ElementId) => void;
  onQuickEquip: (id: ElementId) => void;
  onCombine: () => void;
}

const ACCENT_BORDER: Record<string, string> = {
  cyan: 'border-[#22D3EE]/50',
  yellow: 'border-[#FACC15]/50',
  violet: 'border-[#A855F7]/50',
  emerald: 'border-[#34D399]/50',
  coral: 'border-[#F87171]/60',
};

const TIER_LABEL: Record<number, string> = {
  0: 'Base',
  1: 'Tier 1',
  2: 'Tier 2',
  3: 'Tier 3',
};

export const WorkbenchColumn: React.FC<WorkbenchColumnProps> = ({
  discoveredIds,
  equippedIds,
  triedMissPairs,
  slotA,
  slotB,
  hintsEnabled,
  tipBanner,
  combineAnim,
  justDiscoveredId,
  onPlaceInSlot,
  onClearSlot,
  onSmartPlace,
  onQuickEquip,
  onCombine,
}) => {
  const [tierFilter, setTierFilter] = useState<'all' | 0 | 1 | 2 | 3>('all');
  const [dragOverBenchSlot, setDragOverBenchSlot] = useState<'A' | 'B' | null>(null);

  const compatiblePartners = useMemo(() => {
    if (!hintsEnabled) return new Set<ElementId>();
    const activeAnchor = slotA && !slotB ? slotA : slotB && !slotA ? slotB : slotA;
    return getUndiscoveredCompatiblePartners(activeAnchor, discoveredIds);
  }, [hintsEnabled, slotA, slotB, discoveredIds]);

  const pairStatus = useMemo(() => {
    if (!slotA || !slotB) return null;
    const key = makePairKey(slotA, slotB);
    const result = lookupRecipe(slotA, slotB);
    if (result && discoveredIds.includes(result)) {
      return { kind: 'known' as const, text: `Already discovered: ${ELEMENTS[result].name}` };
    }
    if (triedMissPairs.includes(key)) {
      return { kind: 'miss' as const, text: 'Already tried — no valid kernel' };
    }
    if (hintsEnabled && result) {
      return { kind: 'new' as const, text: 'Untried combo! Looks promising...' };
    }
    return { kind: 'ready' as const, text: 'Ready to test live on stream' };
  }, [slotA, slotB, discoveredIds, triedMissPairs, hintsEnabled]);

  const visibleElements = useMemo(() => {
    const list = discoveredIds.map((id) => ELEMENTS[id]);
    const filtered = tierFilter === 'all' ? list : list.filter((e) => e.tier === tierFilter);
    return filtered.sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
  }, [discoveredIds, tierFilter]);

  const handleDropOnBench = (e: React.DragEvent, slot: 'A' | 'B') => {
    e.preventDefault();
    setDragOverBenchSlot(null);
    try {
      const raw = e.dataTransfer.getData('application/x-bob-element');
      if (!raw) return;
      const parsed = JSON.parse(raw) as { elementId: ElementId };
      if (parsed.elementId) {
        onPlaceInSlot(slot, parsed.elementId);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const tipAccent =
    tipBanner.kind === 'discovery' || tipBanner.kind === 'synergy'
      ? 'bg-[#A855F7]/12 border-[#A855F7]/45 text-slate-100'
      : tipBanner.kind === 'miss' || tipBanner.kind === 'crisis'
      ? 'bg-[#F87171]/10 border-[#F87171]/40 text-slate-100'
      : tipBanner.kind === 'bench' || tipBanner.kind === 'upgrade'
      ? 'bg-[#FACC15]/10 border-[#FACC15]/40 text-slate-100'
      : 'bg-[#141828] border-[#28304A] text-slate-200';

  const tipTitleColor =
    tipBanner.kind === 'discovery' || tipBanner.kind === 'synergy'
      ? 'text-[#C084FC]'
      : tipBanner.kind === 'miss' || tipBanner.kind === 'crisis'
      ? 'text-[#F87171]'
      : tipBanner.kind === 'bench' || tipBanner.kind === 'upgrade'
      ? 'text-[#FACC15]'
      : 'text-[#22D3EE]';

  return (
    <main className="flex flex-col gap-4 bg-[#0E1120] border border-[#232A42] rounded-xl p-4 h-full min-w-0">
      {/* Bob's Stream Tip / Onboarding / Discovery Toast */}
      <div className={`rounded-lg border px-4 py-3 transition-colors ${tipAccent}`}>
        <div className="flex items-start gap-3">
          {tipBanner.elementId ? (
            <div className="w-9 h-9 rounded-lg bg-[#080914] border border-[#28304A] flex items-center justify-center shrink-0 mt-0.5">
              <ElementIcon id={tipBanner.elementId} className="w-5 h-5" />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-lg bg-[#080914] border border-[#28304A] flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-[#22D3EE]" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className={`text-xs font-mono font-semibold uppercase tracking-wide ${tipTitleColor}`}>
              {tipBanner.title}
            </div>
            <p className="text-sm text-slate-200 leading-snug mt-0.5">{tipBanner.body}</p>
          </div>
        </div>
      </div>

      {/* The 2-Slot Fusion Workbench */}
      <section className="relative rounded-xl border border-[#28304A] bg-[#0B0D1A] overflow-hidden p-4 sm:p-5">
        {/* Ultra-subtle flaming GPU backdrop echoing Bob's studio */}
        <img
          src={BOB_GPU_LOGO_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.09]"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#22D3EE]" />
              The Workbench
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Drag or click 2 elements
            </span>
          </div>

          <div
            className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 ${
              combineAnim === 'pop' ? 'anim-pop' : combineAnim === 'shake' ? 'anim-shake' : ''
            }`}
          >
            {(['A', 'B'] as const).map((slot, idx) => {
              const id = slot === 'A' ? slotA : slotB;
              const el = id ? ELEMENTS[id] : null;
              const isOver = dragOverBenchSlot === slot;
              return (
                <React.Fragment key={slot}>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverBenchSlot(slot);
                    }}
                    onDragLeave={() => setDragOverBenchSlot(null)}
                    onDrop={(e) => handleDropOnBench(e, slot)}
                    onClick={() => el && onClearSlot(slot)}
                    className={`rounded-xl border-2 min-h-[104px] p-3 flex flex-col items-center justify-center text-center transition-all ${
                      isOver
                        ? 'bg-[#22D3EE]/15 border-[#22D3EE]'
                        : el
                        ? `bg-[#141828] ${ACCENT_BORDER[el.accent]} cursor-pointer hover:bg-[#191E33]`
                        : 'bg-[#080914]/80 border-dashed border-[#2A3350]'
                    }`}
                  >
                    {el ? (
                      <>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-1">
                          <span>Slot {slot}</span>
                          <span aria-hidden="true">·</span>
                          <span>click to clear</span>
                        </div>
                        <ElementIcon id={el.id} className="w-8 h-8 mb-1.5" />
                        <div className="font-display font-bold text-sm text-white leading-tight">
                          {el.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums">
                          {el.vramGb} GB · {TIER_LABEL[el.tier]}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-xs font-mono text-slate-500">Slot {slot}</div>
                        <div className="text-[11px] text-slate-600 mt-1">Drop element</div>
                      </>
                    )}
                  </div>
                  {idx === 0 && (
                    <div className="w-8 h-8 rounded-full bg-[#141828] border border-[#28304A] flex items-center justify-center text-[#22D3EE] shrink-0">
                      <Plus className="w-4 h-4" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs font-mono min-h-[18px]">
              {pairStatus ? (
                <span
                  className={
                    pairStatus.kind === 'new'
                      ? 'text-[#C084FC] font-semibold'
                      : pairStatus.kind === 'known'
                      ? 'text-[#FACC15]'
                      : pairStatus.kind === 'miss'
                      ? 'text-[#F87171]'
                      : 'text-slate-300'
                  }
                >
                  {pairStatus.text}
                </span>
              ) : (
                <span className="text-slate-500">
                  Tip: Self-pairs work too (try Quant + Quant!).
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              {(slotA || slotB) && (
                <button
                  onClick={() => {
                    onClearSlot('A');
                    onClearSlot('B');
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-medium bg-[#141828] hover:bg-[#1C2135] border border-[#28304A] text-slate-300 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
              <button
                onClick={onCombine}
                disabled={!slotA || !slotB}
                className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-lg font-display font-bold text-sm transition-all whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                  slotA && slotB
                    ? 'bg-gradient-to-r from-[#22D3EE] to-[#A855F7] hover:brightness-110 active:scale-[0.98] text-[#080914] shadow-lg shadow-[#22D3EE]/15'
                    : 'bg-[#141828] border border-[#28304A] text-slate-500'
                }`}
              >
                Combine!
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Discovered Elements Tray */}
      <section className="flex flex-col flex-1 min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h3 className="font-display font-bold text-sm text-white">
            Discovered Elements{' '}
            <span className="font-mono font-normal text-xs text-slate-400 tabular-nums">
              ({discoveredIds.length}/18)
            </span>
          </h3>

          {/* Functional interactive filter tabs */}
          <div className="flex items-center gap-1 bg-[#080914] p-1 rounded-lg border border-[#232A42]">
            {(['all', 0, 1, 2, 3] as const).map((tier) => (
              <button
                key={String(tier)}
                onClick={() => setTierFilter(tier)}
                className={`px-2 py-1 text-[11px] font-mono rounded transition-colors cursor-pointer whitespace-nowrap ${
                  tierFilter === tier
                    ? 'bg-[#1C2135] text-[#22D3EE] font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tier === 'all' ? 'All' : `T${tier}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 overflow-y-auto pr-1 pb-1 flex-1 content-start">
          {visibleElements.map((el) => {
            const isEquipped = equippedIds.includes(el.id);
            const isHintMatch = compatiblePartners.has(el.id);
            const isFresh = justDiscoveredId === el.id;
            const anchor = slotA && !slotB ? slotA : slotB && !slotA ? slotB : null;
            const alreadyMissedWithAnchor =
              anchor !== null && triedMissPairs.includes(makePairKey(anchor, el.id));

            return (
              <div
                key={el.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(
                    'application/x-bob-element',
                    JSON.stringify({ source: 'tray', elementId: el.id })
                  );
                }}
                onClick={() => onSmartPlace(el.id)}
                className={`group rounded-lg border p-2.5 transition-all cursor-pointer select-none flex flex-col justify-between ${
                  isFresh
                    ? 'anim-pop bg-[#A855F7]/18 border-[#A855F7]'
                    : isHintMatch
                    ? 'bg-[#171C32] border-[#22D3EE] shadow-[0_0_0_1px_rgba(34,211,238,0.28)]'
                    : alreadyMissedWithAnchor
                    ? 'bg-[#0C0F1C] border-[#1F2538] opacity-55 hover:opacity-90'
                    : 'bg-[#141828] border-[#262E48] hover:border-[#22D3EE]/60 hover:bg-[#191E33]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-[#0B0D1A] border border-[#232A42] flex items-center justify-center shrink-0">
                      <ElementIcon id={el.id} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs text-white truncate">
                        {el.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {TIER_LABEL[el.tier]} · {el.vramGb} GB
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickEquip(el.id);
                    }}
                    title={isEquipped ? 'Already equipped in rig' : `Equip ${el.name} in rig`}
                    className={`p-1.5 rounded border text-[10px] transition-colors cursor-pointer shrink-0 ${
                      isEquipped
                        ? 'bg-[#22D3EE]/15 border-[#22D3EE]/50 text-[#22D3EE]'
                        : 'bg-[#0B0D1A] border-[#28304A] text-slate-400 hover:text-[#FACC15] hover:border-[#FACC15]/50'
                    }`}
                  >
                    <Server className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-[#202740] text-[10px] font-mono tabular-nums">
                  <span className="text-slate-300">
                    <span className="text-[#22D3EE]">+{el.tokensBonus}t</span>
                    {' · '}
                    <span className="text-[#FACC15]">+{el.viewsBonus}v</span>
                    {el.kldDelta !== 0 && (
                      <span className={el.kldDelta > 0 ? ' text-[#34D399]' : ' text-[#F87171]'}>
                        {` · ${el.kldDelta > 0 ? '+' : ''}${el.kldDelta}k`}
                      </span>
                    )}
                  </span>
                  {isHintMatch && (
                    <span className="text-[#22D3EE] font-semibold">Match?</span>
                  )}
                  {el.immunity && !isHintMatch && (
                    <span className="text-[#34D399]">
                      {el.immunity === 'all'
                        ? 'All-Shield'
                        : el.immunity === 'no_5hr_limit'
                        ? 'No Limit'
                        : 'No Poison'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
