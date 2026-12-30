import {
  CLOUD_BASELINE,
  ELEMENTS,
  makePairKey,
  OPEN_WEIGHTS_BASELINE,
  RECIPE_LOOKUP,
  RECIPES,
  SYNERGY_RULES,
  VRAM_TIERS,
} from './data';
import {
  ActiveSynergy,
  DerivedRigStats,
  ElementId,
  SaveState,
  TierGrade,
} from './types';

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function getGradeFromScore(score: number): TierGrade {
  if (score >= 56) return 'S+';
  if (score >= 51) return 'S';
  if (score >= 45) return 'A';
  if (score >= 38) return 'B';
  if (score >= 28) return 'C';
  if (score >= 18) return 'D';
  return 'F';
}

export function evaluateRigStats(state: SaveState): DerivedRigStats {
  const maxVram = VRAM_TIERS[state.vramTierIndex]?.vramGb ?? 6;
  const equipped = state.equippedIds;

  let baseTokensPerSec = 1; // gentle cozy baseline drip
  let baseViewsPerSec = 0.4;
  let kldDeltaSum = 0;
  let usedVram = 0;
  let benchScore = 6;
  let noFiveHrLimit = false;
  let blockPoison = false;

  for (const id of equipped) {
    if (!id) continue;
    const el = ELEMENTS[id];
    baseTokensPerSec += el.tokensBonus;
    baseViewsPerSec += el.viewsBonus;
    kldDeltaSum += el.kldDelta;
    usedVram += el.vramGb;
    benchScore += el.benchBonus;

    if (el.immunity === 'no_5hr_limit' || el.immunity === 'all') {
      noFiveHrLimit = true;
    }
    if (el.immunity === 'block_poison' || el.immunity === 'all') {
      blockPoison = true;
    }
  }

  // Evaluate adjacent rack synergies (slot 0-1, 1-2, 2-3)
  const activeSynergies: ActiveSynergy[] = [];
  let tokensMult = 1;
  let viewsMult = 1;
  let kldBonus = 0;

  for (let i = 0; i < equipped.length - 1; i++) {
    const left = equipped[i];
    const right = equipped[i + 1];
    if (!left || !right) continue;

    for (const rule of SYNERGY_RULES) {
      if (rule.check(left, right)) {
        activeSynergies.push({ rule, slotA: i, slotB: i + 1 });
        if (rule.tokensMult) tokensMult *= rule.tokensMult;
        if (rule.viewsMult) viewsMult *= rule.viewsMult;
        if (rule.kldBonus) kldBonus += rule.kldBonus;
        if (rule.benchBonus) benchScore += rule.benchBonus;
      }
    }
  }

  // Compute KLD (0-100%)
  const poisonPenalty = blockPoison ? 0 : state.crisis.poisonPenalty;
  const kld = Math.round(clamp(100 + kldDeltaSum + kldBonus - poisonPenalty, 0, 100));
  const kldDegraded = kld < 60;
  const kldStatus: DerivedRigStats['kldStatus'] =
    kld >= 80 ? 'Sharp' : kld >= 60 ? 'Drifting' : 'Gibberish';

  // VRAM Offload check (non-punishing spillover)
  const isOffloaded = usedVram > maxVram;
  const offloadMult = isOffloaded ? 0.65 : 1;

  // 5-Hour Limit throttle check
  const limitMult = state.crisis.limitActive && !noFiveHrLimit ? 0.3 : 1;

  const tokensPerSec = Number(
    Math.max(0.5, baseTokensPerSec * tokensMult * offloadMult * limitMult).toFixed(1)
  );
  const viewsPerSec = Number((baseViewsPerSec * viewsMult).toFixed(1));
  const effectiveViewsPerSec = kldDegraded
    ? 0
    : Number((viewsPerSec * (kld / 100)).toFixed(1));

  // Bob-Bench Score calculation (reflects real accuracy + speed + VRAM fit + synergy)
  if (isOffloaded) benchScore -= 6;
  if (kldDegraded) {
    benchScore -= Math.round((60 - kld) * 0.45);
  } else if (kld >= 95) {
    benchScore += 4;
  }
  if (state.discoveredIds.length >= 10) benchScore += 2;

  const finalBenchScore = Math.round(clamp(benchScore, 4, 72));
  const benchGrade = getGradeFromScore(finalBenchScore);

  return {
    tokensPerSec,
    baseTokensPerSec,
    viewsPerSec,
    effectiveViewsPerSec,
    kld,
    kldStatus,
    kldDegraded,
    usedVram,
    maxVram,
    isOffloaded,
    activeSynergies,
    immunities: {
      noFiveHrLimit,
      blockPoison,
    },
    benchScore: finalBenchScore,
    benchGrade,
    beatsCloud: finalBenchScore >= CLOUD_BASELINE,
    beatsOpenWeights: finalBenchScore >= OPEN_WEIGHTS_BASELINE,
  };
}

export function lookupRecipe(a: ElementId, b: ElementId): ElementId | null {
  return RECIPE_LOOKUP[makePairKey(a, b)] ?? null;
}

export function getUndiscoveredCompatiblePartners(
  slotA: ElementId | null,
  discoveredIds: ElementId[]
): Set<ElementId> {
  const result = new Set<ElementId>();
  if (!slotA) return result;
  const discoveredSet = new Set(discoveredIds);

  for (const recipe of RECIPES) {
    if (discoveredSet.has(recipe.id)) continue;
    if (recipe.a === slotA && discoveredSet.has(recipe.b)) {
      result.add(recipe.b);
    } else if (recipe.b === slotA && discoveredSet.has(recipe.a)) {
      result.add(recipe.a);
    }
  }
  return result;
}

export function getRecipeIngredientsText(resultId: ElementId, revealed: boolean): string {
  const recipe = RECIPES.find((r) => r.id === resultId);
  if (!recipe) return '';
  if (!revealed) return ELEMENTS[resultId].hint;
  return `Pair ${ELEMENTS[recipe.a].name} + ${ELEMENTS[recipe.b].name}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  if (n >= 1_000) return Math.floor(n).toLocaleString();
  if (Number.isInteger(n)) return n.toString();
  return n.toFixed(1);
}
