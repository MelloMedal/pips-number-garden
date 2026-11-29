# Demo video script (aim for about 2.5 minutes)

Judges score: problem, what you built, how Flagsmith fits in. Keep every beat short.

1. **Problem (15 s)** · "Kids' apps live or die on whether a child taps 'play next'. We guess which celebration works. Pip's Number Garden tests it with Flagsmith Experimentation instead."
2. **The game (20 s)** · Show the app. Answer one question correctly and show the celebration. Mention three versions: plain star, dancing Pip, growing garden.
3. **Flagsmith setup (35 s)** · Dashboard: the `celebration_style` multivariate flag with `mascot` and `streak`, the `next_round_clicked` metric, the experiment (hypothesis, 100% rollout, even split).
4. **Code (25 s)** · `src/flags.js` / `src/main.js`: `getExperimentFlag` where the child sees the celebration, `trackEvent('next_round_clicked')` on "Play next", the same anonymous ID for both.
5. **Traffic (20 s)** · Grown-ups panel → simulated traffic. Say plainly: "These are simulated kids with rates we assumed, to prove the pipeline works."
6. **Results (30 s)** · Refresh results. Read exposures, lift, credible interval, win probability. Say what you would do with a winner.
7. **Kid-safe + close (15 s)** · No personal data, anonymous ID, parent gate, control fallback. "One experiment, done end to end."

Tips: record at 1080p, keep the cursor slow, and mention which numbers are simulated versus real.
