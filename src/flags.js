import flagsmith from '@flagsmith/flagsmith';

// The experiment: which celebration does a child see after their first correct answer?
export const FLAG = 'celebration_style'; // multivariate flag; control value is "control"
export const VARIANTS = ['control', 'mascot', 'streak']; // variation keys: mascot, streak
export const EVENT = 'next_round_clicked'; // conversion event, must match the metric exactly (case-sensitive)

const ENV_KEY = import.meta.env.VITE_FLAGSMITH_ENV_KEY;
const ID_STORAGE_KEY = 'pip.kidId';

let ready = false;
let memoryId = null;

/**
 * Anonymous, random, per-device ID. No names, emails or personal data are ever
 * collected. Exposures and conversion events are joined on this one identity.
 */
export function getKidId() {
  try {
    let id = localStorage.getItem(ID_STORAGE_KEY);
    if (!id) {
      id = `kid_${crypto.randomUUID()}`;
      localStorage.setItem(ID_STORAGE_KEY, id);
    }
    return id;
  } catch {
    // localStorage can be blocked (private mode); keep an in-memory ID for this visit.
    memoryId ??= `kid_${crypto.randomUUID()}`;
    return memoryId;
  }
}

export async function initFlags() {
  if (!ENV_KEY) {
    console.warn('[pip] VITE_FLAGSMITH_ENV_KEY is not set. Running with the control experience only.');
    return { ready: false, reason: 'missing-key' };
  }
  try {
    await flagsmith.init({ environmentID: ENV_KEY, enableEvents: true });
    await flagsmith.identify(getKidId()); // identify BEFORE requesting the experiment flag
    ready = true;
    window.addEventListener('pagehide', () => {
      flagsmith.flushEvents?.();
    });
    return { ready: true };
  } catch (err) {
    console.error('[pip] Flagsmith failed to initialise; falling back to control.', err);
    return { ready: false, reason: 'init-failed' };
  }
}

export const isReady = () => ready;

/**
 * Returns "control", "mascot" or "streak".
 * getExperimentFlag evaluates the flag AND records the exposure in one call, so we call it
 * at the moment the child actually sees the celebration (not earlier).
 * Exposures are deduplicated per identity, so calling it after every correct answer is safe.
 */
export function getCelebration() {
  if (!ready) return 'control';
  const flag = flagsmith.getExperimentFlag(FLAG);
  const variant = flag?.variant;
  return variant === 'mascot' || variant === 'streak' ? variant : 'control';
}

/** Conversion: the child tapped "Play next". Counted only after their first exposure. */
export function trackNextRound() {
  if (ready) flagsmith.trackEvent(EVENT);
}

export const flush = () => (ready ? flagsmith.flushEvents() : Promise.resolve());

// Used by the simulation tool (see simulate.js).
export { flagsmith };
