# Pip's Number Garden 🌱

A tiny, kid-safe counting game (ages 5–7) that runs a real **A/B/n test with Flagsmith Experimentation**.

**Hackathon:** Toggle Wars (WeMakeDevs × Flagsmith) · **Track 01 – Test Something Real**

## The experiment

Pip the sprout asks "How many can you count?". When a child gets their **first answer right**, the app shows a celebration. We test three:

| Variation key | What the child sees |
|---|---|
| `control` | A plain ⭐ and "Correct!" |
| `mascot` | Pip bounces, says "Hooray!", plays a short chime |
| `streak` | A garden grows: 🌱 → 🌻 over three correct answers |

- **Hypothesis:** a more exciting celebration will make more children tap **Play next** (keep playing) than the plain star.
- **Primary metric:** `next_round_clicked` (occurrence per child, expected to **increase**). It fires within seconds of exposure, which suits a short test window.
- **Flag:** `celebration_style` (multivariate; the flag's own value `control` is the control; variations `mascot` and `streak`).

## How Flagsmith is used (core to the project)

- A **multivariate flag** serves the celebration. The app renders whatever the flag says; no variant logic lives in our own code besides the rendering.
- **Exposure** is recorded with `flagsmith.getExperimentFlag('celebration_style')` at the exact moment the celebration appears.
- **Conversion** is recorded with `flagsmith.trackEvent('next_round_clicked')` when "Play next" is tapped.
- Every device gets a **random anonymous ID** (`kid_<uuid>`, stored in `localStorage`). The same ID is used for the exposure and the conversion event so Flagsmith can join them.
- The SDK is initialised with `enableEvents: true` and events are flushed on `pagehide`.
- Flagsmith's Bayesian engine reports lift, credible interval and win probability, and we roll out the winner with the same flag.

See `src/flags.js` (all Flagsmith code) and `src/main.js` (where exposure and conversion happen).

## Kid-safe by design

- **No personal data.** No names, emails, ages or accounts. Just a random anonymous ID and one event.
- **No third-party trackers or ads.** Flagsmith is the only network call.
- **Parent gate** in front of the "Grown-ups" panel (a multiplication question).
- Large tap targets, `prefers-reduced-motion` respected, sound is a short chime only after a tap.
- If Flagsmith is unreachable the app falls back to the `control` experience so the game never breaks.

## Run it

Requires Node 18+.

```bash
git clone https://github.com/MelloMedal/pips-number-garden
cd pips-number-garden
npm install
cp .env.example .env      # then paste your Flagsmith CLIENT-SIDE environment key
npm run dev
```

Without a key the app still runs (control only), which is handy for a quick look.

### Set up the experiment in Flagsmith

1. Create a Flagsmith Cloud project and environment, then in **Environment Settings → Warehouse** enable the managed Flagsmith warehouse.
2. In Claude Code (or any coding agent), run Flagsmith's [setup prompt](https://docs.flagsmith.com/experimentation/set-up-with-a-coding-agent) from this repo with these answers:
   - *What to test:* the celebration after the first correct answer (`src/main.js`, `onCorrect`).
   - *Success:* tapping **Play next** (`src/main.js`, event `next_round_clicked`).
   - *Flag:* `celebration_style`, variations `mascot` and `streak`, control value `control`.
   - *Metric:* aggregation `occurrence`, direction up, event `next_round_clicked`.
   - *Rollout:* 100%, split evenly between control and the two variations.
   - The code is already instrumented, so tell the agent to keep the existing SDK calls.

### Simulated traffic

Open the app, tap **Grown-ups**, answer the gate question, and use **Run simulation** to create N fake anonymous kids. Each is exposed to the experiment and "taps Play next" at a probability **we assume** for its version (`ASSUMED_RATES` in `src/simulate.js`).

The 300 simulated users in our results were sent by `scripts/send-traffic.mjs` (run `node scripts/send-traffic.mjs . 300` from the project folder; it reads the key from `.env`). The in-app button does the same thing from the browser.

> ⚠️ **Honesty note:** simulated numbers prove the pipeline end to end (flag → exposure → event → warehouse → results). The conversion rates are **our assumptions, not findings about real children.** Any result shown from simulation is labelled as such in the demo.

Real plays from friends and family are also recorded through the same path.

## Reading the result

Flagsmith shows, per variation: exposures, conversion rate, lift vs control, 95% credible interval and win probability. A variation "wins" at ≥95% chance to beat control; if the interval crosses zero the result is inconclusive. With a winner, end the experiment and choose that variation as the flag's default.

## Results

Experiment 3080 in Flagsmith Cloud (project pips-number-garden, Development environment). Results refreshed 9:23 PM IST on 29 Nov 2026. **Not final.**

> ⚠️ **These are simulated users, not real children.** 300 fake anonymous users were sent by script at conversion rates we chose ourselves (control 55%, mascot 70%, streak 62%). They show that flag → exposure → event → warehouse → results works end to end, and that Flagsmith's counts match what we sent.

| Variation | Users who saw it | Tapped "Play next" | Rate | Lift vs control | 95% credible interval | Chance to beat control |
|---|---|---|---|---|---|---|
| control | 103 | 53 | 51.5% | n/a | n/a | n/a |
| mascot | 98 | 73 | 74.5% | +44.8% | +12.7% to +76.8% | 99.7% |
| streak | 99 | 63 | 63.6% | +23.7% | −6.1% to +53.4% | 94.0% |

By the rule above, mascot clears the 95% bar on this simulated data. Streak does not: its interval crosses zero, so it is inconclusive. This ranking only reflects the rates we put into the script. It is not evidence about what real children prefer.

Experiment setup in Flagsmith: flag `celebration_style`, metric "Next round clicked" (event `next_round_clicked`), split control 34% / mascot 33% / streak 33%.

## Project layout

```
index.html          page shell
src/flags.js        Flagsmith init, anonymous identity, exposure + conversion helpers
src/main.js         the game and the three celebrations
src/simulate.js     clearly-labelled simulated traffic
src/style.css       styles
```

## License

MIT
