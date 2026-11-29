# Pip's Number Garden: demo video script (about 2:30)

Built for an animated video made in code (motion-studio). Each scene has the visual, the narration, and the on-screen text. The narration is written to be spoken at a calm pace (about 2.3 words a second).

The judges score four things: the problem, what you built, how Flagsmith fits in, and whether the video shows it clearly. Every scene below maps to one of those.

**Rule for the whole video:** whenever a number from the simulation appears, the word "SIMULATED" must be on screen at the same time.

---

## Scene 1: The problem (0:00 to 0:15)

- **Visual:** A child's tablet. A little sprout character (Pip) asks "How many can you count?". The child taps the right answer. A question mark hovers over the screen.
- **Narration:** "Kids' apps live or die on one tap: does the child press 'play next'? Most teams guess which celebration keeps them playing. We tested it instead."
- **On-screen text:** "Which celebration keeps kids playing?"

## Scene 2: The game (0:15 to 0:35)

- **Visual:** Three tablets side by side, each showing a different reaction to the same correct answer: a plain star, Pip bouncing with a speech bubble, a garden flower growing.
- **Narration:** "This is Pip's Number Garden, a counting game for ages five to seven. After the first right answer, a child sees one of three celebrations: a plain star, Pip dancing, or a garden that grows."
- **On-screen text:** "control: star · mascot: Pip · streak: garden"

## Scene 3: The Flagsmith setup (0:35 to 1:10)

- **Visual:** Screen recording of the Flagsmith dashboard (real footage, not animated): the `celebration_style` flag with its variations `mascot` and `streak`, then the metric "Next round clicked", then the experiment page with the split of 34 / 33 / 33.
- **Narration:** "Flagsmith does the heavy lifting. One multivariate flag, celebration style, serves the three versions. A metric counts one event: next round clicked. And an experiment splits children evenly and measures which version wins."
- **On-screen text:** "flag: celebration_style · metric: next_round_clicked · split 34 / 33 / 33"

## Scene 4: The code (1:10 to 1:35)

- **Visual:** Code on screen with highlights: `getExperimentFlag('celebration_style')` where the celebration appears, then `trackEvent('next_round_clicked')` on the Play next button, then the anonymous ID.
- **Narration:** "In the app it takes two calls. When the child sees the celebration, the app asks Flagsmith which version to show, and that records the exposure. When they tap play next, we send one event. Both use the same random anonymous ID, so Flagsmith can match them."
- **On-screen text:** "exposure → conversion → same anonymous ID"

## Scene 5: The traffic (1:35 to 1:50)

- **Visual:** A counter running up to 300 tiny anonymous avatars flowing into the dashboard. A clear badge: "SIMULATED".
- **Narration:** "To prove the pipeline works, we sent three hundred simulated children. They are not real. We chose their tap rates ourselves, so these numbers show that the system works, not what real children prefer."
- **On-screen text:** "300 SIMULATED users · rates chosen by us"

## Scene 6: The results (1:50 to 2:15)

- **Visual:** Screen recording of the Flagsmith results page (or an animated table), with the SIMULATED badge in the corner. Highlight the mascot row.
- **Narration:** "Flagsmith's counts matched exactly what we sent. On this simulated data, Pip dancing beats the plain star, with a ninety-nine point seven percent chance to win. The garden is close, but its range crosses zero, so it stays inconclusive. With real children we would roll out the winner using the same flag."
- **On-screen text:**

  | Version | Rate | Chance to beat control |
  |---|---|---|
  | control | 51.5% | n/a |
  | mascot | 74.5% | 99.7% |
  | streak | 63.6% | 94.0% |

  Footer: "SIMULATED DATA. Not findings about real children."

## Scene 7: Kid-safe, and close (2:15 to 2:30)

- **Visual:** Three icons: a shield (no personal data), a lock (parent gate), a fallback arrow (control if Flagsmith is down). End card: "Pip's Number Garden" with the repo link.
- **Narration:** "It is built kid-safe: no personal data, a parent gate, and the plain star if Flagsmith is ever unreachable. One experiment, done end to end."
- **On-screen text:** "github.com/MelloMedal/pips-number-garden"

---

## Notes for making it

- **Real footage vs animation:** scenes 3 and 6 are strongest with real screen recordings of Flagsmith. Judges want to see the product, not a drawing of it. Animate scenes 1, 2, 5 and 7.
- **Numbers:** the table is from the refresh at 9:23 PM IST on 29 Nov 2026, and it is not final. If you refresh again or add real plays, update scene 6 and the README so they match.
- **Honesty:** do not cut the SIMULATED labels to save time. If you add a few real plays from friends, mention them separately ("a handful of real plays") and keep them out of the simulated table.
- **Length:** the narration totals roughly 330 words, which fits 2:30 at a calm pace. If you need it shorter, cut scene 4 to one sentence first.
- **Pip:** the mascot is an original sprout character, so there is no copyright issue with drawing it.
