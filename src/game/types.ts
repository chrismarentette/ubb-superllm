export type ElementId =
  | 'base_weights'
  | 'quant'
  | 'kv_cache'
  | 'mtp_drafter'
  | 'calibration_data'
  | 'four_bit_quant'
  | 'one_bit_gremlin'
  | 'flash_attention'
  | 'clean_context'
  | 'speculative_engine'
  | 'calibrated_q4'
  | 'bonsai_quant'
  | 'pocket_model'
  | 'turbo_pipeline'
  | 'verified_drafter'
  | 'homelab_workhorse'
  | 'speedrun_stack'
  | 'super_llm';

export type ImmunityTag = 'no_5hr_limit' | 'block_poison' | 'all';

export type BobMood = 'chill' | 'hyped' | 'panicking';

export type TierGrade = 'F' | 'D' | 'C' | 'B' | 'A' | 'S' | 'S+';

export interface ElementDef {
  id: ElementId;
  name: string;
  tier: 0 | 1 | 2 | 3;
  isBase: boolean;
  vramGb: number;
  tokensBonus: number;
  viewsBonus: number;
  kldDelta: number;
  tip: string;
  hint: string;
  clueCostViews: number;
  immunity?: ImmunityTag;
  accent: 'cyan' | 'yellow' | 'violet' | 'emerald' | 'coral';
  benchBonus: number;
}

export interface RecipeDef {
  id: ElementId;
  a: ElementId;
  b: ElementId;
}

export interface SynergyRule {
  id: string;
  name: string;
  description: string;
  effectLabel: string;
  check: (left: ElementId, right: ElementId) => boolean;
  tokensMult?: number;
  viewsMult?: number;
  kldBonus?: number;
  benchBonus?: number;
  tameGremlin?: boolean;
}

export interface ActiveSynergy {
  rule: SynergyRule;
  slotA: number;
  slotB: number;
}

export interface VramTier {
  id: string;
  name: string;
  flavor: string;
  priceLabel: string;
  vramGb: number;
  tokenCost: number;
  benchTargetCost: number;
}

export interface BenchRunPoint {
  run: number;
  score: number;
  grade: TierGrade;
  vramGb: number;
  kld: number;
  tokPerSec: number;
  offloaded: boolean;
}

export interface PromptLogEntry {
  id: number;
  prompt: string;
  output: string;
  gibberish: boolean;
  tokensEarned: number;
}

export interface ChatMessage {
  id: number;
  author: string;
  platform: 'youtube' | 'twitch' | 'system';
  color: string;
  text: string;
  isBob?: boolean;
}

export interface CrisisState {
  limitRemaining: number;
  limitActive: boolean;
  poisonActive: boolean;
  poisonPenalty: number;
  turnsUntilLimit: number;
  turnsUntilPoison: number;
}

export interface TipBannerState {
  kind: 'onboarding' | 'discovery' | 'known' | 'miss' | 'bench' | 'crisis' | 'synergy' | 'upgrade';
  title: string;
  body: string;
  elementId?: ElementId;
}

export interface DerivedRigStats {
  tokensPerSec: number;
  baseTokensPerSec: number;
  viewsPerSec: number;
  effectiveViewsPerSec: number;
  kld: number;
  kldStatus: 'Sharp' | 'Drifting' | 'Gibberish';
  kldDegraded: boolean;
  usedVram: number;
  maxVram: number;
  isOffloaded: boolean;
  activeSynergies: ActiveSynergy[];
  immunities: {
    noFiveHrLimit: boolean;
    blockPoison: boolean;
  };
  benchScore: number;
  benchGrade: TierGrade;
  beatsCloud: boolean;
  beatsOpenWeights: boolean;
}

export interface SaveState {
  version: number;
  tokens: number;
  views: number;
  totalTokensEarned: number;
  discoveredIds: ElementId[];
  revealedClues: ElementId[];
  triedMissPairs: string[];
  equippedIds: (ElementId | null)[];
  vramTierIndex: number;
  benchHistory: BenchRunPoint[];
  bestByBracket: Record<number, number>;
  totalPromptsRun: number;
  turnsTaken: number;
  crisesCleared: number;
  crisis: CrisisState;
  victoryShown: boolean;
  muted: boolean;
  hintsEnabled: boolean;
  paused: boolean;
  onboardingDone: boolean;
  lastSavedAt: number;
}
