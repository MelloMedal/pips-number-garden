import { initFlags, getCelebration, trackNextRound, getKidId, isReady, flush, FLAG, EVENT } from './flags.js';
import { runSimulation, ASSUMED_RATES } from './simulate.js';

const app = document.getElementById('app');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- tiny question bank: "How many ...?" for ages 5-7 ----------
const THINGS = ['🍎', '🐝', '🌼', '🦋', '🐞', '⭐'];
const state = { round: 0, correct: 0, shown: null, soundOn: true };

function newQuestion() {
  const emoji = THINGS[Math.floor(Math.random() * THINGS.length)];
  const answer = 1 + Math.floor(Math.random() * 6);
  const options = new Set([answer]);
  while (options.size < 3) options.add(1 + Math.floor(Math.random() * 7));
  return { emoji, answer, options: [...options].sort(() => Math.random() - 0.5) };
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  for (const c of children) node.append(c);
  return node;
}

function renderQuestion() {
  const q = newQuestion();
  state.round++;
  const items = el('div', { className: 'things', 'aria-label': `${q.answer} ${q.emoji}` });
  items.setAttribute('role', 'img');
  items.textContent = q.emoji.repeat(q.answer);
  const buttons = q.options.map((n) => {
    const b = el('button', { className: 'choice', type: 'button' }, String(n));
    b.addEventListener('click', () => (n === q.answer ? onCorrect() : onWrong(b)));
    return b;
  });
  app.replaceChildren(
    el('h1', {}, "Pip's Number Garden"),
    el('p', { className: 'prompt' }, 'How many can you count?'),
    items,
    el('div', { className: 'choices' }, ...buttons),
  );
}

function onWrong(button) {
  button.classList.add('wobble');
  button.disabled = true;
  button.textContent = '🙂 Try again!';
}

// ---------- the experiment: three celebrations ----------
function onCorrect() {
  state.correct++;
  // The child sees the celebration right now, so this is where the exposure is recorded.
  const variant = getCelebration();
  state.shown = variant;
  const render = { control: celebrateControl, mascot: celebrateMascot, streak: celebrateStreak }[variant];
  const next = el('button', { className: 'next', type: 'button' }, 'Play next ▶');
  next.addEventListener('click', () => {
    trackNextRound(); // conversion event
    renderQuestion();
  });
  app.replaceChildren(render(), next);
  next.focus();
}

function celebrateControl() {
  return el('section', { className: 'celebrate control' }, el('div', { className: 'big-star' }, '⭐'), el('p', {}, 'Correct!'));
}

function celebrateMascot() {
  if (state.soundOn) chime();
  return el(
    'section',
    { className: 'celebrate mascot' },
    pipSvg(),
    el('p', { className: 'bubble' }, 'Hooray! You did it! 🎉'),
  );
}

function celebrateStreak() {
  const goal = 3;
  const filled = ((state.correct - 1) % goal) + 1;
  const row = el('div', { className: 'garden', role: 'img', 'aria-label': `${filled} of ${goal} flowers grown` });
  for (let i = 0; i < goal; i++) {
    row.append(el('span', { className: i < filled ? 'flower grow' : 'flower seed' }, i < filled ? '🌻' : '🌱'));
  }
  const msg = filled === goal ? 'Your garden is full! 🌈' : `${goal - filled} more to grow a flower!`;
  return el('section', { className: 'celebrate streak' }, row, el('p', {}, msg));
}

function pipSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 120 140');
  svg.setAttribute('class', 'pip');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Pip, a happy little sprout');
  svg.innerHTML = `
    <path d="M60 40 C60 20 45 12 30 14 C30 30 42 42 60 40Z" fill="#4caf50"/>
    <path d="M60 40 C60 18 78 8 94 12 C94 30 80 42 60 40Z" fill="#66bb6a"/>
    <ellipse cx="60" cy="88" rx="38" ry="44" fill="#ffd54f"/>
    <circle cx="46" cy="82" r="6" fill="#3e2723"/><circle cx="74" cy="82" r="6" fill="#3e2723"/>
    <circle cx="48" cy="80" r="2" fill="#fff"/><circle cx="76" cy="80" r="2" fill="#fff"/>
    <path d="M45 98 Q60 114 75 98" stroke="#3e2723" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="98" r="6" fill="#ff8a80" opacity=".6"/><circle cx="84" cy="98" r="6" fill="#ff8a80" opacity=".6"/>`;
  return svg;
}

let audio;
function chime() {
  try {
    audio ??= new AudioContext();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = f;
      o.connect(g).connect(audio.destination);
      const t = audio.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.start(t);
      o.stop(t + 0.3);
    });
  } catch {
    /* audio is optional */
  }
}

// ---------- grown-ups panel, behind a simple parent gate ----------
const gateBtn = document.getElementById('grownups');
gateBtn.addEventListener('click', () => {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  const answer = window.prompt(`Grown-ups only. What is ${a} × ${b}?`);
  if (answer !== null && Number(answer) === a * b) showGrownups();
});

function showGrownups() {
  const dialog = el('dialog', { className: 'grownups-panel' });
  const sim = el('div', { className: 'sim' });
  const count = el('input', { type: 'number', min: 10, max: 1000, value: 300, id: 'sim-count' });
  const run = el('button', { type: 'button' }, 'Run simulation');
  const status = el('p', { className: 'status', role: 'status' });
  run.addEventListener('click', async () => {
    run.disabled = true;
    try {
      await runSimulation(Number(count.value), (done, total, seen) => {
        status.textContent = `Simulated ${done}/${total} kids (control ${seen.control}, mascot ${seen.mascot}, streak ${seen.streak})`;
      });
      status.textContent += ' — done. Wait ~1 minute, then Refresh results in the Flagsmith dashboard.';
    } catch (err) {
      status.textContent = `Could not simulate: ${err.message}`;
    } finally {
      run.disabled = false;
    }
  });
  sim.append(
    el('h3', {}, 'Simulated traffic (not real children)'),
    el(
      'p',
      {},
      `Creates fake anonymous kids who "tap Play next" at assumed rates (control ${Math.round(ASSUMED_RATES.control * 100)}%, mascot ${Math.round(ASSUMED_RATES.mascot * 100)}%, streak ${Math.round(ASSUMED_RATES.streak * 100)}%). These rates are our assumptions, used only to prove the pipeline works.`,
    ),
    el('label', { htmlFor: 'sim-count' }, 'How many kids: '),
    count,
    run,
    status,
  );
  const close = el('button', { type: 'button' }, 'Close');
  close.addEventListener('click', () => dialog.close());
  dialog.append(
    el('h2', {}, 'For grown-ups'),
    el(
      'p',
      {},
      'This game collects no names, emails or personal data. Each device gets a random anonymous ID so we can tell which celebration a child saw and whether they kept playing. Nothing else is tracked.',
    ),
    el(
      'ul',
      {},
      el('li', {}, `Experiment flag: ${FLAG}`),
      el('li', {}, `Conversion event: ${EVENT}`),
      el('li', {}, `Celebration this device last saw: ${state.shown ?? 'not yet'}`),
      el('li', {}, `Flagsmith connected: ${isReady() ? 'yes' : 'no (control only)'}`),
      el('li', {}, `Anonymous ID: ${getKidId().slice(0, 12)}…`),
    ),
    isReady() ? sim : el('p', {}, 'Set VITE_FLAGSMITH_ENV_KEY to enable the simulation tool.'),
    close,
  );
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

// ---------- start ----------
document.documentElement.classList.toggle('reduce-motion', reduceMotion);
await initFlags();
renderQuestion();
window.addEventListener('beforeunload', () => void flush());
