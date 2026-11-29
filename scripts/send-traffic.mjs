// SIMULATED traffic for experiment 3080. Rates are assumptions, not findings.
// Usage: node send-traffic.mjs <project dir> <count>
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const [projectDir, countArg = '300'] = process.argv.slice(2);
const require = createRequire(path.join(projectDir, 'package.json'));
const { createFlagsmithInstance } = require('@flagsmith/flagsmith/isomorphic');

const envKey = readFileSync(path.join(projectDir, '.env'), 'utf8').match(/^VITE_FLAGSMITH_ENV_KEY=(.*)$/m)?.[1]?.trim();
if (!envKey) throw new Error('VITE_FLAGSMITH_ENV_KEY not found in .env');

const FLAG = 'celebration_style';
const EVENT = 'next_round_clicked';
const RATES = { control: 0.55, mascot: 0.7, streak: 0.62 };
const count = Number(countArg);
const run = Date.now().toString(36);
const seen = { control: 0, mascot: 0, streak: 0, other: 0 };
const converted = { control: 0, mascot: 0, streak: 0 };
let notEnrolled = 0;

for (let i = 0; i < count; i++) {
  const fs = createFlagsmithInstance();
  await fs.init({ environmentID: envKey, enableEvents: true, identity: `sim_${run}_${i}` });
  const flag = fs.getExperimentFlag(FLAG);
  if (!flag?.experiment?.inExperiment) notEnrolled++;
  const v = flag?.variant ?? (flag?.value === 'control' ? 'control' : undefined);
  const variant = v === 'mascot' || v === 'streak' || v === 'control' ? v : 'other';
  seen[variant]++;
  if (variant !== 'other' && Math.random() < RATES[variant]) {
    fs.trackEvent(EVENT);
    converted[variant]++;
  }
  await fs.flushEvents();
  if ((i + 1) % 50 === 0) console.log(`${i + 1}/${count}`, JSON.stringify(seen));
}
console.log('run id:', run);
console.log('exposed:', JSON.stringify(seen));
console.log('converted:', JSON.stringify(converted));
console.log('not enrolled:', notEnrolled);
process.exit(0);
