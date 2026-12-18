// main.js — Kartu Rempah: Duel Warung. Match flow and input: title, deal,
// pick 3 of 5, serve, Bu Warung answers, round stars, first to 2 wins.
// Also handles the deterministic ?shot=title|play|win|lose screenshot modes.

import { buildDeck, spiceById } from './spices.js';

// Every dish gets a warung-menu name from its lead spice and the order,
// so a served combo reads like something off Bu Warung's chalkboard.
const DISH_STYLES = {
  'pedas-hangat': 'Sambal', 'segar-asam': 'Sayur Asam', 'gurih-hangat': 'Rendang',
  'pedas-segar': 'Sambal Matah', 'asam-gurih': 'Gulai', 'hangat-segar': 'Soto',
};
function dishName(cards, order) {
  const lead = [...cards].sort((a, b) => b.power - a.power)[0];
  return `${DISH_STYLES[order.id] || 'Masakan'} ${spiceById(lead.spice).name}`;
}

// A little curl of steam over a freshly served plate.
function puffSteam(plateEl) {
  for (let i = 0; i < 5; i++) {
    const puff = document.createElement('span');
    puff.className = 'steam-puff';
    puff.style.left = `${18 + i * 16}%`;
    puff.style.animationDelay = `${i * 130}ms`;
    plateEl.appendChild(puff);
    setTimeout(() => puff.remove(), 1900 + i * 130);
  }
}
import { ORDERS, orderForRound, scoreDish, judgeRound, allCombos } from './scoring.js';

// Hint: flash the strongest dish in your hand for two seconds. Learning the
// combos is the game, so the hint shows the dish but never picks it for you.
function showHint() {
  if (state.phase !== 'pick') return;
  let best = null;
  for (const combo of allCombos(state.yourHand.length)) {
    const dish = scoreDish(combo.map((i) => state.yourHand[i]), state.order);
    const value = dish.total + dish.burn * 0.8;
    if (!best || value > best.value) best = { combo, value, total: dish.total };
  }
  const cards = $('your-hand').querySelectorAll('.card');
  best.combo.forEach((i) => cards[i]?.classList.add('hint-glow'));
  setTimeout(() => cards.forEach((c) => c.classList.remove('hint-glow')), 2200);
  showToast(`Hint: cards ${best.combo.map((i) => i + 1).join(' + ')} make your strongest dish (${best.total}).`);
  sfx.click();
}

// A shower of spice-coloured confetti when the match is won.
function spiceConfetti() {
  const colours = ['#c62828', '#e8a00c', '#2e7d32', '#7a4a21', '#fff3d6'];
  for (let i = 0; i < 70; i++) {
    const bit = document.createElement('span');
    bit.className = 'confetti-bit';
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.background = colours[i % colours.length];
    bit.style.animationDelay = `${Math.random() * 0.7}s`;
    bit.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
    document.getElementById('app').appendChild(bit);
    setTimeout(() => bit.remove(), 4800);
  }
}
import { chooseDish, bestDishValue } from './ai.js';
import { sfx, setMuted, isMuted } from './audio.js';
import {
  renderHand, renderPlate, renderOrder, renderScore, showBanner, hideBanner,
  showToast, showTitle, showPause, showEnd, hideOverlay,
} from './render.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = params.has('seed')
  ? mulberry32(Number(params.get('seed')) || 1)
  : Math.random;

const state = {
  phase: 'title', // title | pick | reveal | roundEnd | matchEnd | paused
  difficulty: 'normal',
  round: 1,
  starsYou: 0,
  starsFoe: 0,
  totalYou: 0,
  totalFoe: 0,
  deck: [],
  yourHand: [],
  herHand: [],
  selected: [],
  herCombo: [],
  order: ORDERS[0],
  usedOrders: [],
  history: [],
  pausedFrom: null,
};

function drawHand() {
  if (state.deck.length < 5) state.deck = buildDeck(rng);
  return state.deck.splice(0, 5);
}

function startMatch() {
  state.round = 1;
  state.starsYou = 0;
  state.starsFoe = 0;
  state.totalYou = 0;
  state.totalFoe = 0;
  state.usedOrders = [];
  state.history = [];
  state.deck = buildDeck(rng);
  hideOverlay();
  startRound();
}

function startRound() {
  state.phase = 'pick';
  state.selected = [];
  state.herCombo = [];
  state.order = orderForRound(rng, state.usedOrders);
  state.usedOrders.push(state.order.id);
  state.yourHand = drawHand();
  state.herHand = drawHand();
  hideBanner();
  $('dish-score-you').textContent = '';
  $('dish-score-foe').textContent = '';
  renderPlate($('plate-you'), []);
  renderPlate($('plate-foe'), []);
  renderOrder(state.order);
  renderScore(state);
  renderHands();
  updatePreview();
  sfx.deal();
}

function renderHands() {
  renderHand($('foe-hand'), state.herHand, {
    small: true,
    highlight: state.phase === 'reveal' || state.phase === 'roundEnd' ? state.herCombo : [],
    dimmed: state.phase === 'reveal' || state.phase === 'roundEnd',
    selected: state.herCombo,
  });
  renderHand($('your-hand'), state.yourHand, {
    interactive: state.phase === 'pick',
    keyHints: true,
    selected: state.selected,
  });
  $('your-hand').querySelectorAll('.card').forEach((el) => {
    el.addEventListener('click', () => togglePick(Number(el.dataset.index)));
  });
}

function togglePick(index) {
  if (state.phase !== 'pick') return;
  const at = state.selected.indexOf(index);
  if (at >= 0) {
    state.selected.splice(at, 1);
    sfx.unpick();
  } else if (state.selected.length >= 3) {
    sfx.denied();
    showToast('Your dish holds 3 cards — tap one to swap it out.');
    return;
  } else {
    state.selected.push(index);
    sfx.pick();
  }
  renderHands();
  updatePreview();
}

function updatePreview() {
  const btn = $('btn-serve');
  const text = $('preview-text');
  const threat = bestDishValue(state.herHand, state.order);
  if (state.selected.length < 3) {
    btn.disabled = true;
    btn.textContent = `SERVE · SAJIKAN (${state.selected.length}/3)`;
    text.innerHTML = `Pick <b>${3 - state.selected.length} more</b> — click cards or press <b>1–5</b>. ` +
      `<span class="threat">Bu Warung could serve ≈${threat}.</span>`;
    return;
  }
  const dish = scoreDish(state.selected.map((i) => state.yourHand[i]), state.order);
  btn.disabled = false;
  btn.textContent = 'SERVE · SAJIKAN ▸';
  const parts = dish.lines.map((l) =>
    l.burn ? `<span class="pv-burn">burn −${l.burn} to her</span>`
           : `${l.label} <b>${l.points >= 0 ? '+' : ''}${l.points}</b>`).join(' · ');
  text.innerHTML = `Your dish: <b class="pv-total">${dish.total}</b>&nbsp; ${parts} ` +
    `<span class="threat">· she could serve ≈${threat}.</span>`;
}

function serve() {
  if (state.phase !== 'pick' || state.selected.length !== 3) return;
  state.phase = 'reveal';
  $('btn-serve').disabled = true;
  const yourCards = state.selected.map((i) => state.yourHand[i]);
  const yourDish = scoreDish(yourCards, state.order);
  state.herCombo = chooseDish(state.herHand, state.order, state.difficulty, rng, yourDish.burn);
  const herCards = state.herCombo.map((i) => state.herHand[i]);
  const herDish = scoreDish(herCards, state.order);
  const result = judgeRound(yourDish, herDish);

  sfx.serve();
  renderPlate($('plate-you'), yourCards);
  puffSteam($('plate-you'));
  renderHands();
  $('preview-text').innerHTML =
    `You serve <b>${dishName(yourCards, state.order)}</b>… Bu Warung tastes, thinks, and answers.`;
  setTimeout(() => {
    renderPlate($('plate-foe'), herCards);
    puffSteam($('plate-foe'));
    $('preview-text').innerHTML =
      `She answers with <b>${dishName(herCards, state.order)}</b>. The customer tastes both…`;
    if (yourDish.burn || herDish.burn) sfx.burn();
    countUp($('dish-score-you'), result.you, yourDish, herDish.burn);
    countUp($('dish-score-foe'), result.her, herDish, yourDish.burn);
  }, 650);
  setTimeout(() => finishRound(result), 1750);
}

function countUp(el, target, dish, burnTaken) {
  const detail = dish.lines.map((l) => l.burn ? `burn −${l.burn}` : `${l.label} ${l.points >= 0 ? '+' : ''}${l.points}`).join(' · ')
    + (burnTaken ? ` · <span class="burned">burned −${burnTaken}</span>` : '');
  const started = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - started) / 700);
    el.innerHTML = `<span class="dish-total">${Math.round(target * t)}</span><span class="dish-detail">${detail}</span>`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function finishRound(result) {
  state.phase = 'roundEnd';
  state.totalYou += result.you;
  state.totalFoe += result.her;
  if (result.winner === 'you') { state.starsYou++; sfx.roundWin(); }
  if (result.winner === 'foe') { state.starsFoe++; sfx.roundLose(); }
  state.history.push({
    order: state.order.name, you: result.you, her: result.her, winner: result.winner,
  });
  renderScore(state);
  const matchOver = state.starsYou >= 2 || state.starsFoe >= 2 || state.round >= 3;
  const headline = result.winner === 'draw'
    ? `Draw ${result.you}–${result.her}! Both dishes sing.`
    : result.winner === 'you'
      ? `★ You take round ${state.round}, ${result.you}–${result.her}!`
      : `★ Bu Warung takes round ${state.round}, ${result.her}–${result.you}.`;
  showBanner(
    `<div class="banner-head">${headline}</div>` +
    `<button id="btn-next" class="big-btn">${matchOver ? 'SEE THE RESULT ▸' : `ROUND ${state.round + 1} ▸`}</button>`,
    result.winner);
  $('btn-next').addEventListener('click', () => {
    sfx.click();
    if (matchOver) endMatch();
    else { state.round++; startRound(); }
  });
  $('preview-text').innerHTML = matchOver
    ? 'The lunch crowd has decided…'
    : `Stars: you ${state.starsYou} — ${state.starsFoe} Bu Warung. First to 2 takes the warung.`;
}

function endMatch() {
  state.phase = 'matchEnd';
  hideBanner();
  let won;
  if (state.starsYou !== state.starsFoe) won = state.starsYou > state.starsFoe;
  else won = state.totalYou >= state.totalFoe;
  if (won) { sfx.matchWin(); spiceConfetti(); } else sfx.matchLose();
  showEnd(state, won, {
    onAgain: () => { sfx.click(); startMatch(); },
    onTitle: () => { sfx.click(); toTitle(); },
  });
}

function toTitle() {
  state.phase = 'title';
  hideBanner();
  showTitle(state.difficulty, titleHandlers);
}

const titleHandlers = {
  onDifficulty: (difficulty) => {
    state.difficulty = difficulty;
    sfx.click();
    showTitle(state.difficulty, titleHandlers);
  },
  onStart: () => { sfx.serve(); startMatch(); },
};

function pause() {
  if (!['pick', 'roundEnd'].includes(state.phase)) return;
  state.pausedFrom = state.phase;
  state.phase = 'paused';
  showPause({
    onResume: () => { state.phase = state.pausedFrom; hideOverlay(); },
    onRestart: () => startMatch(),
    onQuit: () => toTitle(),
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleSound(); return; }
  if (key === 'escape' || key === 'p') {
    if (state.phase === 'paused') { state.phase = state.pausedFrom; hideOverlay(); }
    else pause();
    return;
  }
  if (state.phase === 'title' && (key === 'enter' || key === ' ')) { startMatch(); return; }
  if (state.phase === 'matchEnd' && key === 'enter') { startMatch(); return; }
  if (state.phase !== 'pick') return;
  if (key === 'h') { showHint(); return; }
  if (key >= '1' && key <= '5') togglePick(Number(key) - 1);
  else if (key === 'enter' || key === ' ') { event.preventDefault(); serve(); }
});

function toggleSound() {
  setMuted(!isMuted());
  $('btn-sound').textContent = isMuted() ? '✕' : '♪';
  $('btn-sound').classList.toggle('off', isMuted());
  if (!isMuted()) sfx.click();
}

$('btn-serve').addEventListener('click', serve);
$('btn-pause').addEventListener('click', pause);
$('btn-sound').addEventListener('click', toggleSound);

// ---- deterministic screenshot scenes -------------------------------------
function shotScene(kind) {
  state.difficulty = 'normal';
  state.deck = buildDeck(mulberry32(7));
  state.order = ORDERS[0]; // Pedas Hangat
  state.usedOrders = [state.order.id];
  state.yourHand = [
    { spice: 'cabai', power: 7 }, { spice: 'jahe', power: 6 },
    { spice: 'lengkuas', power: 6 }, { spice: 'serai', power: 5 },
    { spice: 'kemiri', power: 7 },
  ];
  state.herHand = [
    { spice: 'kunyit', power: 6 }, { spice: 'cabai', power: 6 },
    { spice: 'salam', power: 4 }, { spice: 'asam', power: 6 },
    { spice: 'jahe', power: 5 },
  ];
  state.round = 2;
  state.starsYou = 1;
  state.starsFoe = 0;
  state.totalYou = 34;
  state.totalFoe = 27;
  renderOrder(state.order);
  renderScore(state);
  renderPlate($('plate-you'), []);
  renderPlate($('plate-foe'), []);

  if (kind === 'title') {
    state.phase = 'title';
    state.selected = [];
    renderHands();
    updatePreview();
    showTitle(state.difficulty, titleHandlers);
  } else if (kind === 'play') {
    state.phase = 'pick';
    state.selected = [0, 1, 2];
    renderHands();
    updatePreview();
  } else {
    state.phase = 'matchEnd';
    state.selected = [0, 1, 2];
    state.herCombo = [0, 1, 4];
    renderHands();
    renderPlate($('plate-you'), state.selected.map((i) => state.yourHand[i]));
    renderPlate($('plate-foe'), state.herCombo.map((i) => state.herHand[i]));
    const won = kind === 'win';
    state.starsYou = won ? 2 : 1;
    state.starsFoe = won ? 1 : 2;
    state.totalYou = won ? 71 : 58;
    state.totalFoe = won ? 60 : 74;
    state.round = 3;
    state.history = won
      ? [{ order: 'Pedas Hangat', you: 34, her: 27, winner: 'you' },
         { order: 'Segar Asam', you: 18, her: 21, winner: 'foe' },
         { order: 'Gurih Hangat', you: 19, her: 12, winner: 'you' }]
      : [{ order: 'Pedas Hangat', you: 27, her: 34, winner: 'foe' },
         { order: 'Segar Asam', you: 21, her: 18, winner: 'you' },
         { order: 'Gurih Hangat', you: 10, her: 22, winner: 'foe' }];
    renderScore(state);
    $('preview-text').innerHTML = 'The lunch crowd has decided…';
    showEnd(state, won, { onAgain: startMatch, onTitle: toTitle });
  }
}

if (shotMode) {
  shotScene(shotMode);
} else {
  state.deck = buildDeck(rng);
  state.yourHand = drawHand();
  state.herHand = drawHand();
  renderOrder(state.order);
  renderScore(state);
  renderPlate($('plate-you'), []);
  renderPlate($('plate-foe'), []);
  renderHands();
  updatePreview();
  toTitle();
}
