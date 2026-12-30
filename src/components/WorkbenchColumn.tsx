import React, { useMemo, useState } from 'react';
import { BOB_GPU_LOGO_URL, ELEMENTS, makePairKey } from '../game/data';
import { getUndiscoveredCompatiblePartners, lookupRecipe } from '../game/engine';
import { ElementId, TipBannerState } from '../game/types';
import { ElementIcon } from './ElementIcon';

interface WorkbenchColumnProps {
  isActivePane: boolean;
  onboardingStep: 0 | 1 | 2 | 3;
  discoveredIds: ElementId[];
  equippedIds: (ElementId | null)[];
  triedMissPairs: string[];
  slotA: ElementId | null;
  slotB: ElementId | null;
  hintsEnabled: boolean;
  tipBanner: TipBannerState;
  combineAnim: 'none' | 'pop' | 'shake';
  justDiscoveredId: ElementId | null;
  inspectedId: ElementId | null;
  onFocusPane: () => void;
  onInspectElement: (id: ElementId) => void;
  onPlaceInSlot: (slot: 'A' | 'B', id: ElementId) => void;
  onClearSlot: (slot: 'A' | 'B') => void;
  onSmartPlace: (id: ElementId) => void;
  onQuickEquip: (id: ElementId) => void;
  onCombine: () => void;
}

const ACCENT_BORDER: Record<string, string> = {
  cyan: 'border-[#22D3EE]',
  yellow: 'border-[#FACC15]',
  violet: 'border-[#A855F7]',
  emerald: 'border-[#34D399]',
  coral: 'border-[#F87171]',
};

export const WorkbenchColumn: React.FC<WorkbenchColumnProps> = React.memo(({
  isActivePane,
  onboardingStep,
  discoveredIds,
  equippedIds,
  triedMissPairs,
  slotA,
  slotB,
  hintsEnabled,
  tipBanner,
  combineAnim,
  justDiscoveredId,
  inspectedId,
  onFocusPane,
  onInspectElement,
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

  const pairOutcome = useMemo(() => {
    if (!slotA || !slotB) return null;
    const key = makePairKey(slotA, slotB);
    const result = lookupRecipe(slotA, slotB);
    if (result && discoveredIds.includes(result)) {
      return {
        kind: 'known' as const,
        resultId: result,
        text: `KNOWN: ${ELEMENTS[result].name}`,
      };
    }
    if (triedMissPairs.includes(key)) {
      return { kind: 'miss' as const, text: 'NO KERNEL MATCH (already tried)' };
    }
    if (hintsEnabled && result) {
      return { kind: 'new' as const, text: 'PROMISING PAIR -- press [Enter] to combine!' };
    }
    return { kind: 'ready' as const, text: 'READY -- press [Enter] or [C] to combine' };
  }, [slotA, slotB, discoveredIds, triedMissPairs, hintsEnabled]);

  const visibleElements = useMemo(() => {
    const list = discoveredIds.map((id) => ELEMENTS[id]);
    const filtered = tierFilter === 'all' ? list : list.filter((e) => e.tier === tierFilter);
    return filtered.sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
  }, [discoveredIds, tierFilter]);

  // Resolved element shown in the pinned bottom TUI Inspector Bar
  const activeInspectId: ElementId =
    inspectedId ?? justDiscoveredId ?? slotB ?? slotA ?? 'base_weights';
  const inspectedEl = ELEMENTS[activeInspectId] ?? ELEMENTS.base_weights;

  const firstCraftedId = discoveredIds.find((id) => !ELEMENTS[id].isBase) ?? null;

  const handleDropOnBench = (e: React.DragEvent, slot: 'A' | 'B') => {
    e.preventDefault();
    setDragOverBenchSlot(null);
    try {
      const raw = e.dataTransfer.getData('application/x-bob-element');
      if (!raw) return;
      const parsed = JSON.parse(raw) as { elementId: ElementId };
      if (parsed.elementId) {
        onPlaceInSlot(slot, parsed.elementId);
        onInspectElement(parsed.elementId);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const tipPrefix =
    tipBanner.kind === 'discovery' || tipBanner.kind === 'synergy'
      ? { tag: '[NEW]', color: 'text-[#D8B4FE]', border: 'border-[#A855F7]/70 bg-[#A855F7]/10' }
      : tipBanner.kind === 'miss' || tipBanner.kind === 'crisis'
      ? { tag: '[ERR]', color: 'text-[#F87171]', border: 'border-[#F87171]/70 bg-[#F87171]/10' }
      : tipBanner.kind === 'bench' || tipBanner.kind === 'upgrade'
      ? { tag: '[BENCH]', color: 'text-[#FACC15]', border: 'border-[#FACC15]/70 bg-[#FACC15]/10' }
      : { tag: '[LOG]', color: 'text-[#22D3EE]', border: 'border-[#2A3352] bg-[#070A16]' };

  const bothGuidedLoaded =
    onboardingStep === 1 &&
    Boolean(slotA && slotB) &&
    ((slotA === 'base_weights' && slotB === 'quant') ||
      (slotA === 'quant' && slotB === 'base_weights'));

  return (
    <main
      id="pane-1"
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
        [1:workbench]
      </div>

      {/* Main padded scrollable workspace */}
      <div className="flex flex-col gap-2.5 p-2.5 flex-1 min-h-0">
        {/* Guided First-3-Step Strip */}
        {onboardingStep > 0 && (
          <div className="border border-[#FACC15]/80 bg-[#FACC15]/10 px-2.5 py-1.5 font-mono text-[12px] text-[#FEF08A] flex items-center gap-2 shrink-0">
            <span className="anim-blink text-[#FACC15] shrink-0">►</span>
            <span className="truncate sm:whitespace-normal">
              {onboardingStep === 1 && (
                <>
                  <strong>STEP 1/3:</strong> Click <strong>Base Weights</strong> +{' '}
                  <strong>Quant</strong> below, then press <strong>[Enter] COMBINE</strong>!
                </>
              )}
              {onboardingStep === 2 && (
                <>
                  <strong>STEP 2/3:</strong> Click <strong>[+RIG]</strong> on your new build to
                  slot it into <strong>[0:bob-bench]</strong>!
                </>
              )}
              {onboardingStep === 3 && (
                <>
                  <strong>STEP 3/3:</strong> Press <strong>[B] bench</strong> (or{' '}
                  <strong>[P] run_prompt</strong>) to climb toward <strong>Cloud 51</strong>!
                </>
              )}
            </span>
          </div>
        )}

        {/* Compact Single-Bar Status / Tip Ticker */}
        <div className={`border px-2.5 py-1.5 flex items-center gap-2.5 shrink-0 ${tipPrefix.border}`}>
          {tipBanner.elementId ? (
            <div className="w-7 h-7 bg-[#060914] border border-[#2A3352] flex items-center justify-center shrink-0">
              <ElementIcon id={tipBanner.elementId} className="w-5 h-5" />
            </div>
          ) : (
            <span className={`font-mono text-[11px] font-bold shrink-0 ${tipPrefix.color}`}>
              {tipPrefix.tag}
            </span>
          )}
          <div className="min-w-0 flex-1 text-[12px] leading-snug">
            <span className={`font-mono font-bold mr-1.5 ${tipPrefix.color}`}>
              {tipBanner.title}:
            </span>
            <span className="text-slate-200">{tipBanner.body}</span>
          </div>
        </div>

        {/* 2-Slot Fusion Chamber: [ A ] + [ B ] => [ ??? ] */}
        <section className="relative border border-[#2A3352] bg-[#070A16] p-3 overflow-hidden shrink-0">
          <img
            src={BOB_GPU_LOGO_URL}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-[0.07] pixelated"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-pixel text-[11px] text-white tracking-wide">
                FUSION CHAMBER
              </h2>
              <span className="text-[10px] font-mono text-slate-400">
                Click or drag 2 elements · self-pairs OK
              </span>
            </div>

            <div
              className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(96px,0.72fr)] items-center gap-2 ${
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
                      onMouseEnter={() => el && onInspectElement(el.id)}
                      className={`border min-h-[78px] px-2 py-2 flex flex-col items-center justify-center text-center transition-colors ${
                        isOver
                          ? 'bg-[#22D3EE]/18 border-[#22D3EE]'
                          : el
                          ? `bg-[#10162B] ${ACCENT_BORDER[el.accent]} cursor-pointer hover:bg-[#17203C]`
                          : 'bg-[#060914]/90 border-dashed border-[#2A3352]'
                      }`}
                    >
                      {el ? (
                        <>
                          <ElementIcon id={el.id} className="w-8 h-8 mb-1" />
                          <div className="font-mono font-bold text-[12px] text-white leading-tight truncate max-w-full">
                            {el.name}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">
                            [click clear]
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-pixel text-[10px] text-slate-500">
                            SLOT {slot}
                          </div>
                          <div className="text-[10px] font-mono text-slate-600 mt-1">
                            drop / click
                          </div>
                        </>
                      )}
                    </div>
                    {idx === 0 && (
                      <span className="font-pixel text-base text-[#22D3EE] select-none">+</span>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Output Preview Box (visible on sm+) */}
              <span className="hidden sm:inline font-pixel text-sm text-[#A855F7] select-none">
                =&gt;
              </span>
              <div
                className={`hidden sm:flex border min-h-[78px] px-2 py-2 flex-col items-center justify-center text-center ${
                  pairOutcome?.kind === 'new'
                    ? 'border-[#A855F7] bg-[#A855F7]/15'
                    : pairOutcome?.kind === 'known'
                    ? 'border-[#FACC15]/70 bg-[#FACC15]/10'
                    : pairOutcome?.kind === 'miss'
                    ? 'border-[#F87171]/70 bg-[#F87171]/10'
                    : 'border-[#2A3352] bg-[#060914]'
                }`}
              >
                {pairOutcome?.kind === 'known' && pairOutcome.resultId ? (
                  <>
                    <ElementIcon id={pairOutcome.resultId} className="w-7 h-7 mb-1" />
                    <span className="font-mono text-[10px] font-bold text-[#FACC15]">KNOWN</span>
                  </>
                ) : pairOutcome?.kind === 'miss' ? (
                  <>
                    <span className="font-pixel text-lg text-[#F87171]">X</span>
                    <span className="font-mono text-[10px] text-[#F87171]">NO MATCH</span>
                  </>
                ) : pairOutcome?.kind === 'new' ? (
                  <>
                    <span className="font-pixel text-lg text-[#D8B4FE] anim-blink">?!</span>
                    <span className="font-mono text-[10px] text-[#D8B4FE] font-bold">NEW</span>
                  </>
                ) : (
                  <>
                    <span className="font-pixel text-lg text-slate-500">?</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {pairOutcome ? 'TEST' : 'OUTPUT'}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Action bar */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono min-h-[16px]">
                {pairOutcome ? (
                  <span
                    className={
                      pairOutcome.kind === 'new'
                        ? 'text-[#D8B4FE] font-bold'
                        : pairOutcome.kind === 'known'
                        ? 'text-[#FACC15]'
                        : pairOutcome.kind === 'miss'
                        ? 'text-[#F87171]'
                        : 'text-slate-300'
                    }
                  >
                    &gt; {pairOutcome.text}
                  </span>
                ) : (
                  <span className="text-slate-500">
                    {hintsEnabled
                      ? '> Hint: try Quant + Quant for a surprise...'
                      : '> Select 2 elements to test a kernel pairing.'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                {(slotA || slotB) && (
                  <button
                    onClick={() => {
                      onClearSlot('A');
                      onClearSlot('B');
                    }}
                    className="pixel-btn px-2.5 py-1.5 bg-[#10162B] hover:bg-[#17203C] border border-[#2A3352] text-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    [ESC] CLR
                  </button>
                )}
                <button
                  onClick={onCombine}
                  disabled={!slotA || !slotB}
                  className={`pixel-btn px-4 py-1.5 font-bold border cursor-pointer whitespace-nowrap disabled:cursor-not-allowed ${
                    slotA && slotB
                      ? `bg-[#22D3EE] hover:bg-[#38BDF8] border-[#67E8F9] text-[#050712] ${
                          bothGuidedLoaded ? 'ring-2 ring-[#FACC15]' : ''
                        }`
                      : 'bg-[#10162B] border-[#2A3352] text-slate-500'
                  }`}
                >
                  {bothGuidedLoaded && <span className="anim-blink mr-1">►</span>}
                  &gt; COMBINE [Enter]
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Uncluttered Element Inventory Grid */}
        <section className="flex flex-col flex-1 min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 shrink-0">
            <h3 className="font-pixel text-[11px] text-white">
              INVENTORY{' '}
              <span className="font-mono text-[11px] font-normal text-slate-400 tabular-nums">
                ({discoveredIds.length}/18)
              </span>
            </h3>

            {/* Sharp TUI tier filters */}
            <div className="flex items-center gap-0.5 bg-[#060914] p-0.5 border border-[#2A3352] font-mono text-[10px]">
              {(['all', 0, 1, 2, 3] as const).map((tier) => (
                <button
                  key={String(tier)}
                  onClick={() => setTierFilter(tier)}
                  className={`px-2 py-0.5 cursor-pointer transition-colors whitespace-nowrap ${
                    tierFilter === tier
                      ? 'bg-[#22D3EE] text-[#050712] font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tier === 'all' ? 'ALL' : `T${tier}`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 overflow-y-auto flex-1 min-h-0 content-start pr-1 pb-1">
            {visibleElements.map((el) => {
              const isEquipped = equippedIds.includes(el.id);
              const isHintMatch = compatiblePartners.has(el.id);
              const isFresh = justDiscoveredId === el.id;
              const isInspected = activeInspectId === el.id;
              const anchor = slotA && !slotB ? slotA : slotB && !slotA ? slotB : null;
              const alreadyMissedWithAnchor =
                anchor !== null && triedMissPairs.includes(makePairKey(anchor, el.id));

              // Guided onboarding pointers
              const isStep1Target =
                onboardingStep === 1 &&
                ((el.id === 'base_weights' && slotA !== 'base_weights' && slotB !== 'base_weights') ||
                  (el.id === 'quant' && slotA !== 'quant' && slotB !== 'quant'));
              const isStep2Target =
                onboardingStep === 2 && el.id === firstCraftedId && !isEquipped;

              return (
                <div
                  key={el.id}
                  draggable
                  tabIndex={0}
                  onMouseEnter={() => onInspectElement(el.id)}
                  onFocus={() => onInspectElement(el.id)}
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      'application/x-bob-element',
                      JSON.stringify({ source: 'tray', elementId: el.id })
                    );
                  }}
                  onClick={() => {
                    onInspectElement(el.id);
                    onSmartPlace(el.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      e.stopPropagation();
                      onInspectElement(el.id);
                      onSmartPlace(el.id);
                    }
                  }}
                  className={`group relative border px-2 py-2 flex items-center justify-between gap-1.5 cursor-pointer select-none transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#22D3EE] ${
                    isFresh
                      ? 'anim-pop bg-[#A855F7]/22 border-[#A855F7]'
                      : isStep1Target || isStep2Target
                      ? 'bg-[#17203C] border-[#FACC15]'
                      : isHintMatch
                      ? 'bg-[#121D38] border-[#22D3EE]'
                      : alreadyMissedWithAnchor
                      ? 'bg-[#080B18] border-[#1A2138] opacity-50 hover:opacity-90'
                      : isInspected
                      ? 'bg-[#141D36] border-[#3E4C78]'
                      : 'bg-[#0E1428] border-[#252E4C] hover:border-[#22D3EE]/70 hover:bg-[#141D36]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 bg-[#060914] border border-[#222B47] flex items-center justify-center shrink-0 relative">
                      <ElementIcon id={el.id} className="w-6 h-6" />
                      {isHintMatch && (
                        <span
                          className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#22D3EE] text-[#050712] text-[8px] font-bold flex items-center justify-center leading-none"
                          title="Compatible undiscovered recipe partner"
                        >
                          *
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 min-w-0">
                        {isStep1Target && (
                          <span className="anim-blink text-[#FACC15] text-[10px] shrink-0">►</span>
                        )}
                        <span className="text-[12px] font-medium text-slate-100 truncate leading-tight">
                          {el.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono tabular-nums text-slate-400 mt-0.5">
                        <span>{el.vramGb}G</span>
                        {isEquipped && (
                          <span className="text-[#22D3EE] font-bold">EQ</span>
                        )}
                        {isHintMatch && (
                          <span className="text-[#22D3EE] font-bold">PAIR</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    draggable={false}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectElement(el.id);
                      onQuickEquip(el.id);
                    }}
                    title={isEquipped ? 'Already equipped in rig (click to slot again)' : `Equip ${el.name} in rig`}
                    className={`font-mono text-[10px] font-bold px-1.5 py-1 border cursor-pointer shrink-0 transition-colors ${
                      isStep2Target
                        ? 'bg-[#FACC15] border-[#FACC15] text-[#050712]'
                        : isEquipped
                        ? 'bg-[#22D3EE]/16 border-[#22D3EE]/60 text-[#22D3EE]'
                        : 'bg-[#060914] border-[#2A3352] text-slate-400 hover:text-[#FACC15] hover:border-[#FACC15]'
                    }`}
                  >
                    {isStep2Target && <span className="anim-blink mr-0.5">►</span>}
                    +RIG
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Pinned TUI Inspector Footer — All Detailed Stats Live Here */}
      <div className="border-t border-[#2A3352] bg-[#070A16] px-2.5 py-2 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] tabular-nums min-w-0">
            <ElementIcon id={inspectedEl.id} className="w-5 h-5" />
            <span className="font-bold text-white uppercase">{inspectedEl.name}</span>
            <span className="text-slate-400">[T{inspectedEl.tier}]</span>
            <span className="text-slate-300">VRAM:{inspectedEl.vramGb}G</span>
            <span className="text-[#22D3EE]">TOK:+{inspectedEl.tokensBonus}/s</span>
            <span className="text-[#FACC15]">SUB:+{inspectedEl.viewsBonus}/s</span>
            <span
              className={
                inspectedEl.kldDelta > 0
                  ? 'text-[#34D399]'
                  : inspectedEl.kldDelta < 0
                  ? 'text-[#F87171]'
                  : 'text-slate-400'
              }
            >
              KLD:{inspectedEl.kldDelta >= 0 ? `+${inspectedEl.kldDelta}` : inspectedEl.kldDelta}%
            </span>
            <span className="text-[#D8B4FE]">BENCH:+{inspectedEl.benchBonus}</span>
            {inspectedEl.immunity && (
              <span className="px-1 py-0.5 bg-[#34D399]/18 border border-[#34D399]/70 text-[#34D399] text-[10px] font-bold">
                {inspectedEl.immunity === 'all'
                  ? 'ALL-SHIELD'
                  : inspectedEl.immunity === 'no_5hr_limit'
                  ? 'NO 5HR LIMIT'
                  : 'NO POISON'}
              </span>
            )}
          </div>
          <button
            onClick={() => onQuickEquip(inspectedEl.id)}
            className="pixel-btn px-2 py-0.5 bg-[#10162B] hover:bg-[#17203C] border border-[#2A3352] text-[#FACC15] font-mono text-[10px] font-bold cursor-pointer whitespace-nowrap"
          >
            [EQUIP]
          </button>
        </div>
        <p className="text-[12px] font-mono text-slate-300 leading-snug truncate sm:whitespace-normal">
          <span className="text-[#22D3EE] mr-1">&gt;</span>
          {inspectedEl.tip}
        </p>
      </div>
    </main>
  );
});
WorkbenchColumn.displayName = 'WorkbenchColumn';
