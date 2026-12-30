import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChatCamColumn } from './components/ChatCamColumn';
import { OfflineModal } from './components/OfflineModal';
import { RecipeBookModal } from './components/RecipeBookModal';
import { StreamRigColumn } from './components/StreamRigColumn';
import { TmuxStatusBar } from './components/TmuxStatusBar';
import { TopBar } from './components/TopBar';
import { VictoryModal } from './components/VictoryModal';
import { WorkbenchColumn } from './components/WorkbenchColumn';
import { synth } from './game/audio';
import {
  AMBIENT_CHAT_LINES,
  CHAT_HANDLES,
  CLOUD_BASELINE,
  DEADPAN_MISS_VERDICTS,
  ELEMENTS,
  GIBBERISH_OUTPUTS,
  makePairKey,
  STREAM_PROMPTS,
  TOTAL_RECIPES,
  VRAM_TIERS,
} from './game/data';
import { evaluateRigStats, lookupRecipe } from './game/engine';
import { clearSavedState, createInitialState, loadSavedState, saveState } from './game/storage';
import {
  BobMood,
  ChatMessage,
  ElementId,
  PromptLogEntry,
  SaveState,
  TipBannerState,
} from './game/types';

const CRT_STORAGE_KEY = 'unbiased_bob_crt_v1';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function App() {
  const initialLoadRef = useRef<{ state: SaveState; offlineSeconds: number } | null>(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadSavedState();
  }

  const [state, setState] = useState<SaveState>(() => initialLoadRef.current!.state);
  const [slotA, setSlotA] = useState<ElementId | null>(null);
  const [slotB, setSlotB] = useState<ElementId | null>(null);
  const [combineAnim, setCombineAnim] = useState<'none' | 'pop' | 'shake'>('none');
  const [justDiscoveredId, setJustDiscoveredId] = useState<ElementId | null>(null);
  const [recipeBookOpen, setRecipeBookOpen] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [hypedUntil, setHypedUntil] = useState(0);
  const [promptLog, setPromptLog] = useState<PromptLogEntry[]>([]);
  const [activePane, setActivePane] = useState<0 | 1 | 2>(1);
  const [inspectedId, setInspectedId] = useState<ElementId | null>('base_weights');
  const [promptBurst, setPromptBurst] = useState<{ id: number; amount: number } | null>(null);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CRT_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [offlineSummary, setOfflineSummary] = useState<{
    seconds: number;
    tokens: number;
    views: number;
  } | null>(null);

  const nextMsgId = useRef(10);
  const burstTimerRef = useRef<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      author: 'System',
      platform: 'system',
      color: '#22D3EE',
      text: 'tmux session [ubb] live · Pause anytime [Space], zero pressure.',
    },
    {
      id: 2,
      author: '@UnbiasedBob',
      platform: 'youtube',
      color: '#FACC15',
      text: 'Chat, click Base Weights + Quant into the Fusion Chamber to kick things off!',
      isBob: true,
    },
    {
      id: 3,
      author: '@livenapalm',
      platform: 'youtube',
      color: '#f472b6',
      text: 'Loyal 6GB trust me bro, let’s build a Super LLM!',
    },
    {
      id: 4,
      author: '@Graaka',
      platform: 'twitch',
      color: '#c084fc',
      text: 'Here for the hype-free benchmarks.',
    },
  ]);

  const [tipBanner, setTipBanner] = useState<TipBannerState>(() =>
    initialLoadRef.current!.state.onboardingDone
      ? {
          kind: 'onboarding',
          title: "Bob's Lab",
          body: 'Combine elements to unlock all 13 recipes, then tune adjacent rig bays to beat Cloud (51) on Bob-Bench.',
        }
      : {
          kind: 'onboarding',
          title: "Bob's Stream Tip",
          body: 'Click Base Weights + Quant into the workbench, then hit Combine!',
        }
  );

  // Sync audio mute state
  useEffect(() => {
    synth.setMuted(state.muted);
  }, [state.muted]);

  // Persist CRT toggle separately from SaveState v2
  const handleToggleCrt = useCallback(() => {
    setCrtEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(CRT_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  // Apply gentle offline bonus once on boot if user stepped away
  useEffect(() => {
    const offSec = initialLoadRef.current?.offlineSeconds ?? 0;
    if (offSec > 0) {
      const statsSnapshot = evaluateRigStats(initialLoadRef.current!.state);
      const earnedTok = Math.round(statsSnapshot.tokensPerSec * offSec * 0.65);
      const earnedViews = Math.round(statsSnapshot.effectiveViewsPerSec * offSec * 0.65);
      if (earnedTok > 0 || earnedViews > 0) {
        setState((prev) => ({
          ...prev,
          tokens: prev.tokens + earnedTok,
          totalTokensEarned: prev.totalTokensEarned + earnedTok,
          views: prev.views + earnedViews,
        }));
        setOfflineSummary({ seconds: offSec, tokens: earnedTok, views: earnedViews });
      }
    }
  }, []);

  const pushChat = useCallback((text: string, isBob = false, isSystem = false) => {
    const id = ++nextMsgId.current;
    if (isSystem) {
      setMessages((prev) => [
        ...prev.slice(-45),
        { id, author: 'System', platform: 'system', color: '#22D3EE', text },
      ]);
      return;
    }
    if (isBob) {
      setMessages((prev) => [
        ...prev.slice(-45),
        { id, author: '@UnbiasedBob', platform: 'youtube', color: '#FACC15', text, isBob: true },
      ]);
      return;
    }
    const handle = pickRandom(CHAT_HANDLES);
    setMessages((prev) => [
      ...prev.slice(-45),
      { id, author: handle.author, platform: handle.platform, color: handle.color, text },
    ]);
  }, []);

  const stats = useMemo(
    () => evaluateRigStats(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      state.vramTierIndex,
      state.equippedIds,
      state.discoveredIds,
      state.crisis.limitActive,
      state.crisis.poisonPenalty,
    ]
  );
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const discoveredRecipesCount = useMemo(
    () => state.discoveredIds.filter((id) => !ELEMENTS[id].isBase).length,
    [state.discoveredIds]
  );

  const bestBenchOverall = useMemo(
    () => Math.max(0, ...Object.values(state.bestByBracket)),
    [state.bestByBracket]
  );

  // Guided first-3-step loop derived strictly from real progress
  const onboardingStep: 0 | 1 | 2 | 3 = useMemo(() => {
    const hasCraftedRecipe = discoveredRecipesCount >= 1;
    const hasEquippedCrafted = state.equippedIds.some((id) => id !== null && !ELEMENTS[id].isBase);
    const hasRunManualBench = state.benchHistory.length > 1;
    if (!hasCraftedRecipe) return 1;
    if (!hasEquippedCrafted) return 2;
    if (!hasRunManualBench) return 3;
    return 0;
  }, [discoveredRecipesCount, state.equippedIds, state.benchHistory.length]);

  // Derived Bob mood
  const hasActiveLimit = state.crisis.limitActive && !stats.immunities.noFiveHrLimit;
  const hasActivePoison = state.crisis.poisonActive && !stats.immunities.blockPoison;
  const hasCrisis = hasActiveLimit || hasActivePoison || stats.kldDegraded;
  const mood: BobMood = hasCrisis
    ? 'panicking'
    : Date.now() < hypedUntil
    ? 'hyped'
    : 'chill';

  // Autosave gently every 2.5s and on page hide
  const latestStateRef = useRef(state);
  latestStateRef.current = state;
  useEffect(() => {
    const timer = window.setInterval(() => saveState(latestStateRef.current), 2500);
    const onHide = () => saveState(latestStateRef.current);
    window.addEventListener('beforeunload', onHide);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('beforeunload', onHide);
    };
  }, []);

  // Main cozy 250ms (4Hz) tick loop (respects Pause cleanly!)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (prev.paused) return prev;
        const s = statsRef.current;
        const dt = 0.25;

        const nextTokens = prev.tokens + s.tokensPerSec * dt;
        const nextTotalTokens = prev.totalTokensEarned + s.tokensPerSec * dt;
        const nextViews = prev.views + s.effectiveViewsPerSec * dt;

        let nextCrisis = prev.crisis;
        let crisisChanged = false;

        if (prev.crisis.limitActive) {
          if (s.immunities.noFiveHrLimit) {
            nextCrisis = { ...nextCrisis, limitActive: false, limitRemaining: 0 };
            crisisChanged = true;
          } else {
            const rem = Math.max(0, prev.crisis.limitRemaining - dt);
            nextCrisis = {
              ...nextCrisis,
              limitRemaining: rem,
              limitActive: rem > 0,
            };
            crisisChanged = true;
          }
        }

        if (prev.crisis.poisonActive) {
          if (s.immunities.blockPoison) {
            nextCrisis = { ...nextCrisis, poisonActive: false, poisonPenalty: 0 };
            crisisChanged = true;
          } else if (prev.crisis.poisonPenalty < 35) {
            // Soft capped drain so AFK never wipes player progress to 0
            nextCrisis = {
              ...nextCrisis,
              poisonPenalty: Math.min(35, prev.crisis.poisonPenalty + 1.0 * dt),
            };
            crisisChanged = true;
          }
        }

        return {
          ...prev,
          tokens: nextTokens,
          totalTokensEarned: nextTotalTokens,
          views: nextViews,
          crisis: crisisChanged ? nextCrisis : prev.crisis,
        };
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, []);

  // Trigger cozy hype flash
  const triggerHyped = useCallback((ms = 2400) => {
    setHypedUntil(Date.now() + ms);
  }, []);

  // Turn-stepped crisis check (fires gently ONLY on player stream actions)
  const advanceTurnCrisisCheck = useCallback(
    (prev: SaveState, curStats: typeof stats) => {
      let c = {
        ...prev.crisis,
        turnsUntilLimit: prev.crisis.turnsUntilLimit - 1,
        turnsUntilPoison: prev.crisis.turnsUntilPoison - 1,
      };
      let triggered: 'limit' | 'poison' | null = null;

      if (c.turnsUntilLimit <= 0 && !c.limitActive) {
        if (!curStats.immunities.noFiveHrLimit && prev.discoveredIds.length >= 6) {
          c.limitActive = true;
          c.limitRemaining = 15;
          triggered = 'limit';
        }
        c.turnsUntilLimit = 10 + Math.floor(Math.random() * 5);
      } else if (c.turnsUntilPoison <= 0 && !c.poisonActive) {
        if (!curStats.immunities.blockPoison && prev.discoveredIds.length >= 6) {
          c.poisonActive = true;
          c.poisonPenalty = 4;
          triggered = 'poison';
        }
        c.turnsUntilPoison = 14 + Math.floor(Math.random() * 6);
      }

      if (triggered === 'limit') {
        synth.playCrisis();
        pushChat('Alert: Hit the 5-Hour Cloud Limit! Press [S] Switch to Local.', false, true);
        pushChat('Not the 5-hour limit live on stream!!', false);
        setTipBanner({
          kind: 'crisis',
          title: '5-Hour Limit Hit',
          body: 'Cloud throttled Tokens/s by 70%. Press [S] in chat—or craft Pocket Model for permanent immunity.',
        });
      } else if (triggered === 'poison') {
        synth.playCrisis();
        pushChat('Alert: KV Cache Poisoning detected! Press [F] Flush KV Cache.', false, true);
        pushChat('bro who pasted binary soup into the context window', false);
        setTipBanner({
          kind: 'crisis',
          title: 'KV Cache Poisoned',
          body: 'KLD is drifting down. Press [F] to flush—or equip Clean Context to block it forever.',
        });
      }

      return c;
    },
    [pushChat]
  );

  // Manual action: Run Prompt
  const handleRunPrompt = useCallback(() => {
    synth.playPromptClick();
    const curStats = statsRef.current;
    const earned = Math.max(5, 3 + Math.round(curStats.tokensPerSec * 0.4));
    const p = pickRandom(STREAM_PROMPTS);
    const gibberish = curStats.kldDegraded;
    const output = gibberish ? pickRandom(GIBBERISH_OUTPUTS) : p.good;

    setPromptBurst({ id: Date.now() + Math.random(), amount: earned });
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    burstTimerRef.current = window.setTimeout(() => setPromptBurst(null), 780);

    setPromptLog((prev) => [
      ...prev.slice(-12),
      { id: Date.now() + Math.random(), prompt: p.prompt, output, gibberish, tokensEarned: earned },
    ]);

    setState((prev) => {
      const nextCrisis = advanceTurnCrisisCheck(prev, curStats);
      return {
        ...prev,
        tokens: prev.tokens + earned,
        totalTokensEarned: prev.totalTokensEarned + earned,
        totalPromptsRun: prev.totalPromptsRun + 1,
        turnsTaken: prev.turnsTaken + 1,
        crisis: nextCrisis,
      };
    });

    if (gibberish && Math.random() < 0.7) {
      pushChat(`"${output.slice(0, 38)}..." chat I'm crying 1-bit KLD moment`);
    } else if (Math.random() < 0.25) {
      pushChat(pickRandom(AMBIENT_CHAT_LINES));
    }
  }, [advanceTurnCrisisCheck, pushChat]);

  // Manual action: Run Bob-Bench evaluation
  const handleRunBench = useCallback(() => {
    const tier = VRAM_TIERS[state.vramTierIndex];
    if (state.tokens < tier.benchTargetCost) return;

    const curStats = statsRef.current;
    const prevBestBracket = state.bestByBracket[tier.vramGb] ?? 0;
    const isRecord = curStats.benchScore > prevBestBracket;
    const beatCloudNow = curStats.beatsCloud;

    synth.playBench(isRecord || beatCloudNow);
    if (isRecord || beatCloudNow) {
      triggerHyped(2800);
    }

    setState((prev) => {
      const runNum = (prev.benchHistory[prev.benchHistory.length - 1]?.run ?? 0) + 1;
      const nextBest = {
        ...prev.bestByBracket,
        [tier.vramGb]: Math.max(prev.bestByBracket[tier.vramGb] ?? 0, curStats.benchScore),
      };
      const nextCrisis = advanceTurnCrisisCheck(prev, curStats);

      return {
        ...prev,
        tokens: prev.tokens - tier.benchTargetCost,
        turnsTaken: prev.turnsTaken + 1,
        benchHistory: [
          ...prev.benchHistory.slice(-19),
          {
            run: runNum,
            score: curStats.benchScore,
            grade: curStats.benchGrade,
            vramGb: tier.vramGb,
            kld: curStats.kld,
            tokPerSec: curStats.tokensPerSec,
            offloaded: curStats.isOffloaded,
          },
        ],
        bestByBracket: nextBest,
        crisis: nextCrisis,
      };
    });

    const headline = beatCloudNow
      ? `S-Tier! Local (${curStats.benchScore}) BEAT Cloud (${CLOUD_BASELINE})!`
      : isRecord
      ? `New ${tier.vramGb} GB record: ${curStats.benchScore} (${curStats.benchGrade})`
      : `Bench complete: ${curStats.benchScore} (${curStats.benchGrade})`;

    setTipBanner({
      kind: 'bench',
      title: 'Bob-Bench Wide Result',
      body: `${headline} · KLD ${curStats.kld}% · ${curStats.isOffloaded ? 'RAM offload penalty active' : 'Fits cleanly in VRAM'}.`,
    });

    if (beatCloudNow) {
      pushChat(`WE JUST BEAT CLOUD (${CLOUD_BASELINE}) ON ${tier.vramGb}GB!!`, true);
      pushChat('Gonna have to expand the Y axis!! S+ tier!!');
    } else if (isRecord) {
      pushChat(`New ${tier.vramGb}GB PB: ${curStats.benchScore} (${curStats.benchGrade}). Nice!`);
    } else if (curStats.isOffloaded) {
      pushChat('Careful chat, VRAM spilled into RAM offload.');
    }
  }, [state.vramTierIndex, state.tokens, state.bestByBracket, advanceTurnCrisisCheck, triggerHyped, pushChat]);

  // Upgrade VRAM hardware tier
  const handleUpgradeVram = useCallback(() => {
    const nextTier = VRAM_TIERS[state.vramTierIndex + 1];
    if (!nextTier || state.tokens < nextTier.tokenCost) return;

    synth.playUpgrade();
    triggerHyped(2600);
    setState((prev) => ({
      ...prev,
      tokens: prev.tokens - nextTier.tokenCost,
      vramTierIndex: prev.vramTierIndex + 1,
    }));
    setTipBanner({
      kind: 'upgrade',
      title: `Rig Upgraded: ${nextTier.name}`,
      body: `You now have ${nextTier.vramGb} GB VRAM (${nextTier.priceLabel} flavor). Slot heavier models with zero RAM offload!`,
    });
    pushChat(`Upgraded to ${nextTier.name}! ${nextTier.flavor}.`, true);
    pushChat(`No more loyal 6GB, we're moving up to ${nextTier.vramGb}GB!`);
  }, [state.vramTierIndex, state.tokens, triggerHyped, pushChat]);

  // Workbench interactions
  const handlePlaceInSlot = useCallback((slot: 'A' | 'B', id: ElementId) => {
    synth.playPlace();
    setInspectedId(id);
    if (slot === 'A') setSlotA(id);
    else setSlotB(id);
  }, []);

  const handleClearSlot = useCallback((slot: 'A' | 'B') => {
    if (slot === 'A') setSlotA(null);
    else setSlotB(null);
  }, []);

  const handleSmartPlace = useCallback(
    (id: ElementId) => {
      synth.playPlace();
      setInspectedId(id);
      if (!slotA) setSlotA(id);
      else if (!slotB) setSlotB(id);
      else setSlotB(id);
    },
    [slotA, slotB]
  );

  const triggerCombineAnim = (kind: 'pop' | 'shake') => {
    setCombineAnim(kind);
    window.setTimeout(() => setCombineAnim('none'), 280);
  };

  const handleCombine = useCallback(() => {
    if (!slotA || !slotB) return;
    const result = lookupRecipe(slotA, slotB);

    if (!result) {
      synth.playCombineMiss();
      triggerCombineAnim('shake');
      const key = makePairKey(slotA, slotB);
      setState((prev) => ({
        ...prev,
        triedMissPairs: prev.triedMissPairs.includes(key)
          ? prev.triedMissPairs
          : [...prev.triedMissPairs, key],
      }));
      setTipBanner({
        kind: 'miss',
        title: 'No Kernel Match',
        body: pickRandom(DEADPAN_MISS_VERDICTS),
      });
      return;
    }

    const el = ELEMENTS[result];
    setInspectedId(result);
    if (state.discoveredIds.includes(result)) {
      synth.playCombineKnown();
      triggerCombineAnim('pop');
      setTipBanner({
        kind: 'known',
        title: `Already Unlocked: ${el.name}`,
        body: el.tip,
        elementId: result,
      });
      setSlotA(null);
      setSlotB(null);
      return;
    }

    // New discovery!
    synth.playCombineSuccess();
    triggerCombineAnim('pop');
    triggerHyped(3000);
    setJustDiscoveredId(result);
    window.setTimeout(() => setJustDiscoveredId(null), 900);

    const nextDiscovered = [...state.discoveredIds, result];
    const nextRecipeCount = nextDiscovered.filter((id) => !ELEMENTS[id].isBase).length;
    const hitVictory = nextRecipeCount >= TOTAL_RECIPES && !state.victoryShown;

    setState((prev) => ({
      ...prev,
      discoveredIds: nextDiscovered,
      onboardingDone: true,
      tokens: prev.tokens + el.tier * 20,
      totalTokensEarned: prev.totalTokensEarned + el.tier * 20,
      views: prev.views + el.tier * 12,
      victoryShown: hitVictory ? true : prev.victoryShown,
    }));

    setTipBanner({
      kind: 'discovery',
      title: `Discovered: ${el.name} (T${el.tier})`,
      body: el.tip,
      elementId: result,
    });

    pushChat(`NEW COMBO: ${el.name} (${nextRecipeCount}/${TOTAL_RECIPES})!`, false, true);
    if (result === 'one_bit_gremlin') {
      pushChat('oh no the 1-Bit Gremlin is loose! check KLD!', false);
    } else if (result === 'pocket_model') {
      pushChat('Equip Pocket Model to kill the 5-hour limit forever!', true);
    } else if (result === 'clean_context') {
      pushChat('Clean Context unlocked — cache poisoning who?', true);
    } else if (result === 'super_llm') {
      pushChat('WE BUILT THE SUPER LLM LIVE ON STREAM!!', true);
    } else {
      pushChat(`Clean discovery: ${el.name}. Try slotting it next to a synergy match!`);
    }

    setSlotA(null);
    setSlotB(null);

    if (hitVictory) {
      window.setTimeout(() => {
        synth.playVictory();
        setShowVictory(true);
      }, 450);
    }
  }, [slotA, slotB, state.discoveredIds, state.victoryShown, triggerHyped, pushChat]);

  // Rig equipping & Tetris-style swapping
  const handleQuickEquip = useCallback(
    (id: ElementId) => {
      synth.playEquip();
      setInspectedId(id);
      setState((prev) => {
        const next = [...prev.equippedIds];
        const openIdx = next.findIndex((x) => x === null);
        if (openIdx !== -1) {
          next[openIdx] = id;
        } else {
          // Replace the last slot cleanly so equip always responds immediately
          next[3] = id;
        }
        return { ...prev, equippedIds: next };
      });
      if (id === 'one_bit_gremlin') {
        pushChat('Bob actually equipped the 1-Bit Gremlin. Pray for KLD.');
      }
    },
    [pushChat]
  );

  const handleUnequipSlot = useCallback((slotIndex: number) => {
    synth.playPlace();
    setState((prev) => {
      const next = [...prev.equippedIds];
      next[slotIndex] = null;
      return { ...prev, equippedIds: next };
    });
  }, []);

  const handleDropOnRigSlot = useCallback(
    (
      slotIndex: number,
      payload: { source: 'tray' | 'rig'; elementId: ElementId; fromSlot?: number }
    ) => {
      synth.playEquip();
      setInspectedId(payload.elementId);
      setState((prev) => {
        const next = [...prev.equippedIds];
        if (payload.source === 'rig' && typeof payload.fromSlot === 'number') {
          const temp = next[slotIndex];
          next[slotIndex] = next[payload.fromSlot];
          next[payload.fromSlot] = temp;
        } else {
          next[slotIndex] = payload.elementId;
        }
        return { ...prev, equippedIds: next };
      });
    },
    []
  );

  const handleSwapRigSlots = useCallback((a: number, b: number) => {
    synth.playPlace();
    setState((prev) => {
      const next = [...prev.equippedIds];
      const temp = next[a];
      next[a] = next[b];
      next[b] = temp;
      return { ...prev, equippedIds: next };
    });
  }, []);

  // Crisis countermeasures
  const handleSwitchToLocal = useCallback(() => {
    setState((prev) => {
      if (!prev.crisis.limitActive) return prev;
      const nextRem = Math.max(0, prev.crisis.limitRemaining - 4);
      const cleared = nextRem === 0;
      if (cleared) {
        synth.playResolve();
        pushChat('Switched to Local! 5-Hour Limit cleared.', false, true);
      } else {
        synth.playPlace();
      }
      return {
        ...prev,
        crisesCleared: cleared ? prev.crisesCleared + 1 : prev.crisesCleared,
        crisis: {
          ...prev.crisis,
          limitRemaining: nextRem,
          limitActive: !cleared,
        },
      };
    });
  }, [pushChat]);

  const handleFlushCache = useCallback(() => {
    synth.playResolve();
    setState((prev) => ({
      ...prev,
      crisesCleared: prev.crisesCleared + 1,
      crisis: {
        ...prev.crisis,
        poisonActive: false,
        poisonPenalty: 0,
      },
    }));
    pushChat('KV Cache flushed! KLD restored.', false, true);
    setTipBanner({
      kind: 'onboarding',
      title: 'Cache Flushed',
      body: 'Clean attention restored! Craft Clean Context to make your rig immune to poisoning.',
    });
  }, [pushChat]);

  // Recipe Book clue unlock (spend Views)
  const handleRevealClue = useCallback((id: ElementId) => {
    const cost = ELEMENTS[id].clueCostViews;
    setState((prev) => {
      if (prev.views < cost || prev.revealedClues.includes(id)) return prev;
      synth.playPlace();
      return {
        ...prev,
        views: prev.views - cost,
        revealedClues: [...prev.revealedClues, id],
      };
    });
  }, []);

  const handleReset = useCallback(() => {
    clearSavedState();
    const fresh = createInitialState();
    setState(fresh);
    setSlotA(null);
    setSlotB(null);
    setPromptLog([]);
    setInspectedId('base_weights');
    setShowVictory(false);
    setRecipeBookOpen(false);
    setTipBanner({
      kind: 'onboarding',
      title: "Bob's Stream Tip",
      body: 'Click Base Weights + Quant into the workbench, then hit Combine!',
    });
    setMessages([
      {
        id: ++nextMsgId.current,
        author: 'System',
        platform: 'system',
        color: '#22D3EE',
        text: 'Fresh tmux session started. Zero hype, clean weights.',
      },
      {
        id: ++nextMsgId.current,
        author: '@UnbiasedBob',
        platform: 'youtube',
        color: '#FACC15',
        text: 'Chat, click Base Weights + Quant into the Fusion Chamber to kick things off!',
        isBob: true,
      },
    ]);
  }, []);

  // Jump helper (desktop focuses pane, mobile also scrolls cleanly)
  const handleSelectPane = useCallback((pane: 0 | 1 | 2) => {
    setActivePane(pane);
    if (window.innerWidth < 1024) {
      document.getElementById(`pane-${pane}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Global keyboard-first TUI controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (offlineSummary) {
          setOfflineSummary(null);
        } else if (showVictory) {
          setShowVictory(false);
        } else if (recipeBookOpen) {
          setRecipeBookOpen(false);
        } else {
          setSlotA(null);
          setSlotB(null);
        }
        return;
      }

      const key = e.key.toLowerCase();

      if (key === 'r' && !showVictory && !offlineSummary) {
        e.preventDefault();
        setRecipeBookOpen((prev) => !prev);
        return;
      }

      if (key === 'm') {
        setState((p) => ({ ...p, muted: !p.muted }));
        return;
      }

      if (key === 'h') {
        setState((p) => ({ ...p, hintsEnabled: !p.hintsEnabled }));
        return;
      }

      if (e.code === 'Space' && !showVictory && !offlineSummary) {
        e.preventDefault();
        setState((p) => ({ ...p, paused: !p.paused }));
        return;
      }

      // Gameplay hotkeys only fire when no popup modal is open
      if (recipeBookOpen || showVictory || offlineSummary) return;

      if (key === 'p') {
        handleRunPrompt();
        setActivePane(0);
      } else if (key === 'b') {
        handleRunBench();
        setActivePane(0);
      } else if (key === 'c') {
        handleCombine();
        setActivePane(1);
      } else if (e.key === 'Enter') {
        if (!(document.activeElement instanceof HTMLButtonElement) && slotA && slotB) {
          e.preventDefault();
          handleCombine();
        }
      } else if (key === 's' && hasActiveLimit) {
        handleSwitchToLocal();
        setActivePane(2);
      } else if (key === 'f' && hasActivePoison) {
        handleFlushCache();
        setActivePane(2);
      } else if (key === '1') {
        handleSelectPane(0);
      } else if (key === '2') {
        handleSelectPane(1);
      } else if (key === '3') {
        handleSelectPane(2);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    offlineSummary,
    showVictory,
    recipeBookOpen,
    slotA,
    slotB,
    hasActiveLimit,
    hasActivePoison,
    handleRunPrompt,
    handleRunBench,
    handleCombine,
    handleSwitchToLocal,
    handleFlushCache,
    handleSelectPane,
  ]);

  // Stabilized callbacks so React.memo children skip unnecessary re-renders on ticks
  const handleOpenRecipeBook = useCallback(() => setRecipeBookOpen(true), []);
  const handleCloseRecipeBook = useCallback(() => setRecipeBookOpen(false), []);
  const handleToggleHints = useCallback(
    () => setState((p) => ({ ...p, hintsEnabled: !p.hintsEnabled })),
    []
  );
  const handleTogglePause = useCallback(
    () => setState((p) => ({ ...p, paused: !p.paused })),
    []
  );
  const handleToggleMute = useCallback(
    () => setState((p) => ({ ...p, muted: !p.muted })),
    []
  );
  const handleFocusPane0 = useCallback(() => setActivePane(0), []);
  const handleFocusPane1 = useCallback(() => setActivePane(1), []);
  const handleFocusPane2 = useCallback(() => setActivePane(2), []);
  const handleContinueVictory = useCallback(() => setShowVictory(false), []);
  const handleDismissOffline = useCallback(() => setOfflineSummary(null), []);

  const wholeTokens = Math.floor(state.tokens);
  const wholeViews = Math.floor(state.views);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[#060914] text-slate-100 relative">
      {crtEnabled && <div className="crt-screen-overlay" aria-hidden="true" />}

      <TopBar
        discoveredRecipes={discoveredRecipesCount}
        bestBenchScore={bestBenchOverall}
        hintsEnabled={state.hintsEnabled}
        crtEnabled={crtEnabled}
        paused={state.paused}
        muted={state.muted}
        onOpenRecipeBook={handleOpenRecipeBook}
        onToggleHints={handleToggleHints}
        onToggleCrt={handleToggleCrt}
        onTogglePause={handleTogglePause}
        onToggleMute={handleToggleMute}
        onReset={handleReset}
      />

      {/* Mobile quick-jump window switcher */}
      <nav
        className="lg:hidden sticky top-10 z-20 flex items-center gap-1 px-2 py-1 bg-[#080B18] border-b border-[#2A3352] font-mono text-[11px]"
        aria-label="Pane switcher"
      >
        {([
          [0, '0:bench'],
          [1, '1:lab'],
          [2, hasCrisis ? '2:chat!' : '2:chat'],
        ] as const).map(([pane, label]) => (
          <button
            key={pane}
            onClick={() => handleSelectPane(pane)}
            className={`flex-1 py-1 border cursor-pointer whitespace-nowrap ${
              pane === 2 && hasCrisis
                ? 'bg-[#F87171]/20 border-[#F87171] text-[#F87171] font-bold'
                : activePane === pane
                ? 'bg-[#22D3EE] border-[#22D3EE] text-[#050712] font-bold'
                : 'bg-[#10162B] border-[#2A3352] text-slate-300'
            }`}
          >
            [{label}]
          </button>
        ))}
      </nav>

      {/* Single-Viewport 3-Pane tmux Workspace Shell */}
      <div className="flex-1 min-h-0 w-full grid grid-cols-1 lg:grid-cols-[350px_minmax(0,1fr)_320px] gap-2.5 lg:gap-2 p-2.5 pt-4 lg:p-2 lg:pt-3.5 items-stretch">
        <StreamRigColumn
          isActivePane={activePane === 0}
          onboardingStep={onboardingStep}
          tokens={wholeTokens}
          views={wholeViews}
          discoveredRecipes={discoveredRecipesCount}
          vramTierIndex={state.vramTierIndex}
          equippedIds={state.equippedIds}
          stats={stats}
          benchHistory={state.benchHistory}
          promptLog={promptLog}
          limitActive={state.crisis.limitActive}
          promptBurst={promptBurst}
          onFocusPane={handleFocusPane0}
          onInspectElement={setInspectedId}
          onRunPrompt={handleRunPrompt}
          onRunBench={handleRunBench}
          onUpgradeVram={handleUpgradeVram}
          onUnequipSlot={handleUnequipSlot}
          onDropOnRigSlot={handleDropOnRigSlot}
          onSwapRigSlots={handleSwapRigSlots}
        />

        <WorkbenchColumn
          isActivePane={activePane === 1}
          onboardingStep={onboardingStep}
          discoveredIds={state.discoveredIds}
          equippedIds={state.equippedIds}
          triedMissPairs={state.triedMissPairs}
          slotA={slotA}
          slotB={slotB}
          hintsEnabled={state.hintsEnabled}
          tipBanner={tipBanner}
          combineAnim={combineAnim}
          justDiscoveredId={justDiscoveredId}
          inspectedId={inspectedId}
          onFocusPane={handleFocusPane1}
          onInspectElement={setInspectedId}
          onPlaceInSlot={handlePlaceInSlot}
          onClearSlot={handleClearSlot}
          onSmartPlace={handleSmartPlace}
          onQuickEquip={handleQuickEquip}
          onCombine={handleCombine}
        />

        <ChatCamColumn
          isActivePane={activePane === 2}
          mood={mood}
          views={wholeViews}
          stats={stats}
          crisis={state.crisis}
          messages={messages}
          onFocusPane={handleFocusPane2}
          onSwitchToLocal={handleSwitchToLocal}
          onFlushCache={handleFlushCache}
        />
      </div>

      {/* Classic Bottom tmux Status Bar */}
      <TmuxStatusBar
        activePane={activePane}
        discoveredRecipes={discoveredRecipesCount}
        usedVram={stats.usedVram}
        maxVram={stats.maxVram}
        isOffloaded={stats.isOffloaded}
        kld={stats.kld}
        paused={state.paused}
        muted={state.muted}
        crtEnabled={crtEnabled}
        hasCrisis={hasCrisis}
        onSelectPane={handleSelectPane}
        onOpenRecipeBook={handleOpenRecipeBook}
        onTogglePause={handleTogglePause}
        onToggleMute={handleToggleMute}
        onToggleCrt={handleToggleCrt}
      />

      {recipeBookOpen && (
        <RecipeBookModal
          discoveredIds={state.discoveredIds}
          revealedClues={state.revealedClues}
          views={wholeViews}
          onRevealClue={handleRevealClue}
          onClose={handleCloseRecipeBook}
        />
      )}

      {showVictory && (
        <VictoryModal
          totalTokensEarned={state.totalTokensEarned}
          views={wholeViews}
          totalPromptsRun={state.totalPromptsRun}
          crisesCleared={state.crisesCleared}
          bestByBracket={state.bestByBracket}
          onContinue={handleContinueVictory}
          onNewStream={handleReset}
        />
      )}

      {offlineSummary && (
        <OfflineModal
          seconds={offlineSummary.seconds}
          tokensEarned={offlineSummary.tokens}
          viewsEarned={offlineSummary.views}
          onDismiss={handleDismissOffline}
        />
      )}
    </div>
  );
}
