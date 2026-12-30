import { BobMood, ElementDef, ElementId, RecipeDef, SynergyRule, VramTier } from './types';

export const CLOUD_BASELINE = 51;
export const OPEN_WEIGHTS_BASELINE = 47;
export const TOTAL_RECIPES = 13;

const BASE = import.meta.env.BASE_URL;

export const BOB_PORTRAIT_URL = `${BASE}assets/aistudio/image_83faa684.png`;
export const BOB_GPU_LOGO_URL = `${BASE}assets/pixel/bob_gpu_logo.png`;

export const BOB_PIXEL_PORTRAITS: Record<BobMood, string> = {
  chill: `${BASE}assets/pixel/bob_chill.png`,
  hyped: `${BASE}assets/pixel/bob_hyped.png`,
  panicking: `${BASE}assets/pixel/bob_panic.png`,
};

export const ELEMENTS: Record<ElementId, ElementDef> = {
  // Tier 0 — Base starter tiles (5)
  base_weights: {
    id: 'base_weights',
    name: 'Base Weights',
    tier: 0,
    isBase: true,
    vramGb: 6,
    tokensBonus: 2,
    viewsBonus: 1,
    kldDelta: 0,
    tip: 'Raw pretrained neural parameters straight off Hugging Face—smart, heavy, and ready to quantize.',
    hint: 'Starter component.',
    clueCostViews: 0,
    accent: 'cyan',
    benchBonus: 4,
  },
  quant: {
    id: 'quant',
    name: 'Quant',
    tier: 0,
    isBase: true,
    vramGb: 1,
    tokensBonus: 2,
    viewsBonus: 1,
    kldDelta: -2,
    tip: 'Precision-shrinking math that trades tiny bit-rounding for huge VRAM savings and faster generation.',
    hint: 'Starter component.',
    clueCostViews: 0,
    accent: 'yellow',
    benchBonus: 2,
  },
  kv_cache: {
    id: 'kv_cache',
    name: 'KV Cache',
    tier: 0,
    isBase: true,
    vramGb: 2,
    tokensBonus: 1,
    viewsBonus: 2,
    kldDelta: 2,
    tip: 'Short-term attention memory that stores past tokens so the model stops recomputing the whole chat.',
    hint: 'Starter component.',
    clueCostViews: 0,
    accent: 'emerald',
    benchBonus: 2,
  },
  mtp_drafter: {
    id: 'mtp_drafter',
    name: 'MTP Drafter',
    tier: 0,
    isBase: true,
    vramGb: 2,
    tokensBonus: 3,
    viewsBonus: 1,
    kldDelta: 0,
    tip: 'Multi-Token Prediction head that peeks ahead and guesses multiple tokens in one forward pass.',
    hint: 'Starter component.',
    clueCostViews: 0,
    accent: 'violet',
    benchBonus: 3,
  },
  calibration_data: {
    id: 'calibration_data',
    name: 'Calibration Data',
    tier: 0,
    isBase: true,
    vramGb: 2,
    tokensBonus: 0,
    viewsBonus: 2,
    kldDelta: 10,
    tip: 'Curated sample prompts used to build importance matrices so compression keeps the smart weights intact.',
    hint: 'Starter component.',
    clueCostViews: 0,
    accent: 'emerald',
    benchBonus: 3,
  },

  // Tier 1 — Foundational local-AI builds (5)
  four_bit_quant: {
    id: 'four_bit_quant',
    name: '4-Bit Quant',
    tier: 1,
    isBase: false,
    vramGb: 5,
    tokensBonus: 8,
    viewsBonus: 4,
    kldDelta: -3,
    tip: 'Compresses 16-bit weights down to 4 bits so chunky models fit on a single consumer GPU with minimal quality loss.',
    hint: 'Try compressing the raw model parameters with your first precision trick.',
    clueCostViews: 40,
    accent: 'cyan',
    benchBonus: 8,
  },
  one_bit_gremlin: {
    id: 'one_bit_gremlin',
    name: '1-Bit Gremlin',
    tier: 1,
    isBase: false,
    vramGb: 2,
    tokensBonus: 25,
    viewsBonus: 6,
    kldDelta: -45,
    tip: 'Extreme 1-bit ternary compression runs blindingly fast, though without calibration it wrecks KLD and spits hilarious gibberish.',
    hint: 'What happens if you push quantization way too far—by doubling up on itself?',
    clueCostViews: 50,
    accent: 'coral',
    benchBonus: 6,
  },
  flash_attention: {
    id: 'flash_attention',
    name: 'Flash Attention',
    tier: 1,
    isBase: false,
    vramGb: 4,
    tokensBonus: 10,
    viewsBonus: 5,
    kldDelta: 0,
    tip: 'Reorders GPU memory reads into tiled SRAM blocks so long prompts fly without exploding your VRAM.',
    hint: 'Pair the raw model with its short-term attention memory.',
    clueCostViews: 50,
    accent: 'cyan',
    benchBonus: 8,
  },
  clean_context: {
    id: 'clean_context',
    name: 'Clean Context',
    tier: 1,
    isBase: false,
    vramGb: 2,
    tokensBonus: 6,
    viewsBonus: 8,
    kldDelta: 12,
    tip: 'Filters stale or noisy attention entries so multi-turn coding chats stay coherent and immune to cache poisoning.',
    hint: 'Keep your short-term memory healthy using curated sample text.',
    clueCostViews: 60,
    immunity: 'block_poison',
    accent: 'emerald',
    benchBonus: 7,
  },
  speculative_engine: {
    id: 'speculative_engine',
    name: 'Speculative Engine',
    tier: 1,
    isBase: false,
    vramGb: 4,
    tokensBonus: 14,
    viewsBonus: 6,
    kldDelta: 0,
    tip: 'Lets a tiny draft head propose several tokens at once while the main model verifies them in parallel.',
    hint: 'Attach the lookahead prediction head straight to the raw model.',
    clueCostViews: 60,
    accent: 'violet',
    benchBonus: 9,
  },

  // Tier 2 — Mid-stream homelab combos (5)
  calibrated_q4: {
    id: 'calibrated_q4',
    name: 'Calibrated Q4',
    tier: 2,
    isBase: false,
    vramGb: 6,
    tokensBonus: 12,
    viewsBonus: 12,
    kldDelta: 18,
    tip: 'Importance-matrix calibration protects sensitive weights so 4-bit outputs stay remarkably close to FP16.',
    hint: 'Feed good sample text into your 4-bit build to stop quality drift.',
    clueCostViews: 110,
    accent: 'emerald',
    benchBonus: 13,
  },
  bonsai_quant: {
    id: 'bonsai_quant',
    name: 'Bonsai Quant',
    tier: 2,
    isBase: false,
    vramGb: 3,
    tokensBonus: 32,
    viewsBonus: 16,
    kldDelta: 25,
    tip: 'Calibration-tuned ultra-low-bit weights tame the Gremlin, restoring readable reasoning at crazy speeds.',
    hint: 'Teach the tiny chaotic 1-bit creature how to read with calibration samples.',
    clueCostViews: 120,
    accent: 'yellow',
    benchBonus: 14,
  },
  pocket_model: {
    id: 'pocket_model',
    name: 'Pocket Model',
    tier: 2,
    isBase: false,
    vramGb: 4,
    tokensBonus: 16,
    viewsBonus: 14,
    kldDelta: 4,
    tip: 'Fits completely inside local desktop or laptop VRAM so you dodge cloud rate limits and the dreaded 5-hour cap.',
    hint: 'Combine your compact 4-bit build with attention memory to go fully portable.',
    clueCostViews: 110,
    immunity: 'no_5hr_limit',
    accent: 'yellow',
    benchBonus: 12,
  },
  turbo_pipeline: {
    id: 'turbo_pipeline',
    name: 'Turbo Pipeline',
    tier: 2,
    isBase: false,
    vramGb: 8,
    tokensBonus: 36,
    viewsBonus: 18,
    kldDelta: 2,
    tip: 'Fuses tiled attention with parallel draft verification to sustain blazing tokens-per-second on consumer rigs.',
    hint: 'Merge your two Tier 1 speed breakthroughs together.',
    clueCostViews: 140,
    accent: 'violet',
    benchBonus: 16,
  },
  verified_drafter: {
    id: 'verified_drafter',
    name: 'Verified Drafter',
    tier: 2,
    isBase: false,
    vramGb: 4,
    tokensBonus: 22,
    viewsBonus: 20,
    kldDelta: 14,
    tip: 'Checks every speculated token against a clean context window so speedups never drift off-topic.',
    hint: 'Pair your poison-proof context window with the lookahead drafter.',
    clueCostViews: 130,
    accent: 'cyan',
    benchBonus: 14,
  },

  // Tier 3 — Flagship endgame builds (3)
  homelab_workhorse: {
    id: 'homelab_workhorse',
    name: 'Homelab Workhorse',
    tier: 3,
    isBase: false,
    vramGb: 12,
    tokensBonus: 45,
    viewsBonus: 30,
    kldDelta: 15,
    tip: 'A rock-solid, zero-rate-limit daily driver tuned for long local coding marathons with near-lossless accuracy.',
    hint: 'Combine the most accurate 4-bit model with your portable cloud-limit killer.',
    clueCostViews: 240,
    immunity: 'no_5hr_limit',
    accent: 'cyan',
    benchBonus: 22,
  },
  speedrun_stack: {
    id: 'speedrun_stack',
    name: 'Speedrun Stack',
    tier: 3,
    isBase: false,
    vramGb: 8,
    tokensBonus: 60,
    viewsBonus: 35,
    kldDelta: 12,
    tip: 'Ultra-compact tuned weights paired with verified multi-token drafting rival datacenter latency at home.',
    hint: 'Pair your tamed low-bit build with the verified drafting pipeline.',
    clueCostViews: 260,
    immunity: 'block_poison',
    accent: 'yellow',
    benchBonus: 23,
  },
  super_llm: {
    id: 'super_llm',
    name: 'Super LLM',
    tier: 3,
    isBase: false,
    vramGb: 20,
    tokensBonus: 120,
    viewsBonus: 85,
    kldDelta: 25,
    tip: 'The hype-free local unicorn: blazing fast, razor-accurate, completely offline, and zero cloud throttling.',
    hint: 'Unite your rock-solid daily driver with the blazing Tier 2 inference pipeline.',
    clueCostViews: 400,
    immunity: 'all',
    accent: 'violet',
    benchBonus: 36,
  },
};

export const ELEMENT_LIST: ElementDef[] = Object.values(ELEMENTS);
export const BASE_ELEMENT_IDS: ElementId[] = ELEMENT_LIST.filter((e) => e.isBase).map((e) => e.id);
export const RECIPE_ELEMENT_IDS: ElementId[] = ELEMENT_LIST.filter((e) => !e.isBase).map((e) => e.id);

export const RECIPES: RecipeDef[] = [
  // Tier 1
  { id: 'four_bit_quant', a: 'base_weights', b: 'quant' },
  { id: 'one_bit_gremlin', a: 'quant', b: 'quant' },
  { id: 'flash_attention', a: 'base_weights', b: 'kv_cache' },
  { id: 'clean_context', a: 'kv_cache', b: 'calibration_data' },
  { id: 'speculative_engine', a: 'base_weights', b: 'mtp_drafter' },
  // Tier 2
  { id: 'calibrated_q4', a: 'four_bit_quant', b: 'calibration_data' },
  { id: 'bonsai_quant', a: 'one_bit_gremlin', b: 'calibration_data' },
  { id: 'pocket_model', a: 'four_bit_quant', b: 'kv_cache' },
  { id: 'turbo_pipeline', a: 'flash_attention', b: 'speculative_engine' },
  { id: 'verified_drafter', a: 'clean_context', b: 'mtp_drafter' },
  // Tier 3
  { id: 'homelab_workhorse', a: 'calibrated_q4', b: 'pocket_model' },
  { id: 'speedrun_stack', a: 'bonsai_quant', b: 'verified_drafter' },
  { id: 'super_llm', a: 'homelab_workhorse', b: 'turbo_pipeline' },
];

export function makePairKey(a: ElementId, b: ElementId): string {
  return [a, b].sort().join('::');
}

export const RECIPE_LOOKUP: Record<string, ElementId> = RECIPES.reduce(
  (acc, recipe) => {
    acc[makePairKey(recipe.a, recipe.b)] = recipe.id;
    return acc;
  },
  {} as Record<string, ElementId>
);

export const VRAM_TIERS: VramTier[] = [
  {
    id: 'loyal_6gb',
    name: 'Loyal 6 GB',
    flavor: 'Trust me bro starter card',
    priceLabel: '$0',
    vramGb: 6,
    tokenCost: 0,
    benchTargetCost: 15,
  },
  {
    id: 'used_12gb',
    name: 'Used 12 GB',
    flavor: 'Craigslist bargain',
    priceLabel: '$250',
    vramGb: 12,
    tokenCost: 150,
    benchTargetCost: 30,
  },
  {
    id: 'rtx_4060_ti',
    name: 'RTX 4060 Ti',
    flavor: '16 GB sleeper build',
    priceLabel: '$499',
    vramGb: 16,
    tokenCost: 550,
    benchTargetCost: 55,
  },
  {
    id: 'rtx_3090',
    name: 'RTX 3090 · 24 GB',
    flavor: 'Iconic Bob-Bench rig ($842 vs $2,334)',
    priceLabel: '$842',
    vramGb: 24,
    tokenCost: 1600,
    benchTargetCost: 90,
  },
  {
    id: 'dual_3090',
    name: 'Dual 3090 · 48 GB',
    flavor: 'Space heater edition',
    priceLabel: '$1,684',
    vramGb: 48,
    tokenCost: 4500,
    benchTargetCost: 160,
  },
  {
    id: 'homelab_96gb',
    name: 'Homelab · 96 GB',
    flavor: 'Unbiased rack unlocked',
    priceLabel: '$3,999',
    vramGb: 96,
    tokenCost: 12000,
    benchTargetCost: 260,
  },
];

const isIn = (id: ElementId, set: ElementId[]) => set.includes(id);

export const SYNERGY_RULES: SynergyRule[] = [
  {
    id: 'zero_drift_tune',
    name: 'Zero-Drift Tune',
    description: 'Place Quant or 4-Bit Quant next to Calibration Data or Calibrated Q4.',
    effectLabel: '+8% KLD · +10% Views/s',
    check: (l, r) =>
      (isIn(l, ['quant', 'four_bit_quant']) && isIn(r, ['calibration_data', 'calibrated_q4'])) ||
      (isIn(r, ['quant', 'four_bit_quant']) && isIn(l, ['calibration_data', 'calibrated_q4'])),
    kldBonus: 8,
    viewsMult: 1.1,
    benchBonus: 3,
  },
  {
    id: 'tamed_gremlin',
    name: 'Tamed Gremlin',
    description: 'Place 1-Bit Gremlin next to Clean Context or Calibration Data.',
    effectLabel: 'Halves Gremlin KLD drop (+22%)',
    check: (l, r) =>
      (l === 'one_bit_gremlin' && isIn(r, ['clean_context', 'calibration_data'])) ||
      (r === 'one_bit_gremlin' && isIn(l, ['clean_context', 'calibration_data'])),
    tameGremlin: true,
    kldBonus: 22,
    benchBonus: 4,
  },
  {
    id: 'paged_speculation',
    name: 'Paged Speculation',
    description: 'Place MTP Drafter or Speculative Engine next to KV Cache or Flash Attention.',
    effectLabel: '+25% Tokens/s',
    check: (l, r) =>
      (isIn(l, ['mtp_drafter', 'speculative_engine']) && isIn(r, ['kv_cache', 'flash_attention'])) ||
      (isIn(r, ['mtp_drafter', 'speculative_engine']) && isIn(l, ['kv_cache', 'flash_attention'])),
    tokensMult: 1.25,
    benchBonus: 4,
  },
  {
    id: 'local_escape_hatch',
    name: 'Local Escape Hatch',
    description: 'Place Pocket Model next to any Quant build.',
    effectLabel: '+3 Bench Score',
    check: (l, r) =>
      (l === 'pocket_model' && isIn(r, ['quant', 'four_bit_quant', 'calibrated_q4', 'bonsai_quant'])) ||
      (r === 'pocket_model' && isIn(l, ['quant', 'four_bit_quant', 'calibrated_q4', 'bonsai_quant'])),
    benchBonus: 3,
    viewsMult: 1.12,
  },
  {
    id: 'dual_engine_harmony',
    name: 'Dual-Engine Harmony',
    description: 'Place Homelab Workhorse next to Speedrun Stack or Bonsai Quant.',
    effectLabel: '+30% Tokens/s · +5 Bench',
    check: (l, r) =>
      (l === 'homelab_workhorse' && isIn(r, ['speedrun_stack', 'bonsai_quant'])) ||
      (r === 'homelab_workhorse' && isIn(l, ['speedrun_stack', 'bonsai_quant'])),
    tokensMult: 1.3,
    benchBonus: 5,
  },
  {
    id: 's_plus_dream_stack',
    name: 'S+ Dream Stack',
    description: 'Place Super LLM next to any Tier 3 build.',
    effectLabel: '+50% Views/s · +8 Bench',
    check: (l, r) =>
      (l === 'super_llm' && isIn(r, ['homelab_workhorse', 'speedrun_stack'])) ||
      (r === 'super_llm' && isIn(l, ['homelab_workhorse', 'speedrun_stack'])),
    viewsMult: 1.5,
    benchBonus: 8,
  },
];

export const DEADPAN_MISS_VERDICTS: string[] = [
  'Literally the WORST combo I have tested. Try another pair.',
  'No valid CUDA kernel found. Chat is laughing gently.',
  'Tried it live—segfaulted right after you said hello.',
  'Doesn’t beat Qwen 3.8 Flash. Check the glowing hints!',
  'Allergic to hype, and also allergic to that pairing.',
  'Zero synergy there. Maybe check the Recipe Book?',
  'Ran 400 tokens and got a blank screen. Next combo!',
];

export const STREAM_PROMPTS: { prompt: string; good: string }[] = [
  {
    prompt: 'Build a falling-sand sandbox in one shot',
    good: 'Clean canvas loop, cellular gravity works, 60 FPS on local GPU.',
  },
  {
    prompt: 'Explain KLD in one chill sentence',
    good: 'Measures how far your quantized vibes drifted from FP16 truth.',
  },
  {
    prompt: 'Patch the off-by-one bug in the KV cache',
    good: 'Fixed ring-buffer pointer wrap. Context window holds steady.',
  },
  {
    prompt: 'Refactor React state without breaking drag/drop',
    good: 'Split reducer actions cleanly. Zero stale closures detected.',
  },
  {
    prompt: 'Write a fireworks simulator with audio',
    good: 'Particle bursts crisp, trails fade cleanly, zero frame drops.',
  },
  {
    prompt: 'Compare $842 RTX 3090 vs Cloud API',
    good: 'Local wins on uptime and zero 5-hour limits. Costs electricity only.',
  },
  {
    prompt: 'Generate Bob-Bench Wide test harness',
    good: '24 test suites passing. Ready to plot on the Y-axis.',
  },
  {
    prompt: 'Debug why VRAM spilled into system RAM',
    good: 'Trimmed batch size and enabled Flash Attention. Back inside VRAM!',
  },
];

export const GIBBERISH_OUTPUTS: string[] = [
  'flarb!! quantized burrito 0000101 trust_me_bro_6GB ;; banana',
  'THE KLD IS A BUTTERFLY def fork(soup): return soup + vibes',
  'honk honk 1-bit gremlin stole the attention head!! qwerty999',
  'yes no maybe softmax=NaN tropical_shirt.exe has stopped',
  'tok/s: 9000! accuracy: avocado. I am completely definitely a code.',
  'error: successfully hallucinated 42 functions that return "moose"',
];

export const CHAT_HANDLES: { author: string; color: string; platform: 'youtube' | 'twitch' }[] = [
  { author: '@livenapalm', color: '#f472b6', platform: 'youtube' },
  { author: '@Graaka', color: '#c084fc', platform: 'twitch' },
  { author: '@jumexai', color: '#34d399', platform: 'youtube' },
  { author: '@darkfibres', color: '#818cf8', platform: 'twitch' },
  { author: '@futuregov9584', color: '#fb7185', platform: 'youtube' },
  { author: '@ManlkWeet', color: '#fb923c', platform: 'twitch' },
  { author: '@ItsDerpDiggler', color: '#22d3ee', platform: 'twitch' },
  { author: '@OnemanFitness', color: '#a78bfa', platform: 'youtube' },
  { author: '@VRAM_Hoarder', color: '#facc15', platform: 'youtube' },
];

export const AMBIENT_CHAT_LINES: string[] = [
  'Bob stocked up on the tropical shirts in FL',
  'Did I hear Windows?! chat riot',
  'basalt 5090 + ram offload lets go',
  'Gonna have to expand the Y axis soon',
  'Loyal 6GB trust me bro',
  'Local AI is so back this week',
  'Imagine paying cloud pricing when a $842 3090 exists',
  'Wait why does the GPU logo look so cozy',
  'Zero hype, pure benchmarks. Subbed.',
  'Who else has this open next to llama.cpp compiling',
];

export const MILESTONE_SUB_LABELS = [
  { count: 60, label: 'Cozy Garage Stream' },
  { count: 250, label: 'Homelab Regulars' },
  { count: 1000, label: '1K Open-Weight Crew' },
  { count: 5000, label: 'Benchmark Squad' },
  { count: 25000, label: 'Anti-Hype HQ' },
  { count: 100000, label: 'Super LLM Legend' },
];
