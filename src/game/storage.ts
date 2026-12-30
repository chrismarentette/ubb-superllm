import { BASE_ELEMENT_IDS } from './data';
import { SaveState } from './types';

const STORAGE_KEY = 'unbiased_bob_super_llm_v2';

export function createInitialState(): SaveState {
  return {
    version: 2,
    tokens: 20,
    views: 60, // starts at 60 subs matching Bob's stream overlay screenshot!
    totalTokensEarned: 20,
    discoveredIds: [...BASE_ELEMENT_IDS],
    revealedClues: [],
    triedMissPairs: [],
    equippedIds: ['base_weights', null, null, null],
    vramTierIndex: 0,
    benchHistory: [
      {
        run: 1,
        score: 10,
        grade: 'F',
        vramGb: 6,
        kld: 100,
        tokPerSec: 3,
        offloaded: false,
      },
    ],
    bestByBracket: { 6: 10 },
    totalPromptsRun: 0,
    turnsTaken: 0,
    crisesCleared: 0,
    crisis: {
      limitRemaining: 0,
      limitActive: false,
      poisonActive: false,
      poisonPenalty: 0,
      turnsUntilLimit: 9,
      turnsUntilPoison: 15,
    },
    victoryShown: false,
    muted: false,
    hintsEnabled: true,
    paused: false,
    onboardingDone: false,
    lastSavedAt: Date.now(),
  };
}

export function loadSavedState(): { state: SaveState; offlineSeconds: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: createInitialState(), offlineSeconds: 0 };
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const base = createInitialState();

    const state: SaveState = {
      ...base,
      ...parsed,
      discoveredIds: Array.isArray(parsed.discoveredIds) && parsed.discoveredIds.length >= BASE_ELEMENT_IDS.length
        ? parsed.discoveredIds
        : base.discoveredIds,
      equippedIds: Array.isArray(parsed.equippedIds) && parsed.equippedIds.length === 4
        ? parsed.equippedIds
        : base.equippedIds,
      crisis: {
        ...base.crisis,
        ...(parsed.crisis ?? {}),
      },
      benchHistory: Array.isArray(parsed.benchHistory) && parsed.benchHistory.length > 0
        ? parsed.benchHistory
        : base.benchHistory,
      bestByBracket: parsed.bestByBracket ?? base.bestByBracket,
      revealedClues: Array.isArray(parsed.revealedClues) ? parsed.revealedClues : [],
      triedMissPairs: Array.isArray(parsed.triedMissPairs) ? parsed.triedMissPairs : [],
      lastSavedAt: Date.now(),
    };

    const elapsedMs = parsed.lastSavedAt ? Date.now() - parsed.lastSavedAt : 0;
    const offlineSeconds =
      !state.paused && elapsedMs > 25_000
        ? Math.min(Math.floor(elapsedMs / 1000), 60 * 30) // cap at 30 mins cozy bonus
        : 0;

    return { state, offlineSeconds };
  } catch {
    return { state: createInitialState(), offlineSeconds: 0 };
  }
}

export function saveState(state: SaveState) {
  try {
    const payload: SaveState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors gracefully
  }
}

export function clearSavedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
