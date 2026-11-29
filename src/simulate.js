import { flagsmith, getCelebration, getKidId, trackNextRound, isReady, flush } from './flags.js';

/**
 * SIMULATED traffic, clearly labelled as such everywhere it is shown.
 *
 * Each fake child gets a throwaway identity, is exposed to the experiment, and "taps Play next"
 * with a probability we ASSUME for their version. These rates are made-up inputs to prove the
 * pipeline works end to end; they are not findings about real children.
 */
export const ASSUMED_RATES = { control: 0.55, mascot: 0.7, streak: 0.62 };

export async function runSimulation(count, onProgress) {
  if (!isReady()) throw new Error('Flagsmith is not initialised (is VITE_FLAGSMITH_ENV_KEY set?).');
  const realId = getKidId();
  const run = Date.now().toString(36);
  const seen = { control: 0, mascot: 0, streak: 0 };
  try {
    for (let i = 0; i < count; i++) {
      await flagsmith.identify(`sim_${run}_${i}`);
      const variant = getCelebration(); // records the exposure for this identity
      seen[variant]++;
      if (Math.random() < ASSUMED_RATES[variant]) trackNextRound();
      await flush(); // send before the identity changes so events stay attached to it
      onProgress?.(i + 1, count, seen);
    }
  } finally {
    await flagsmith.identify(realId); // restore this device's real anonymous identity
  }
  return seen;
}
