// render.js — builds the DOM: spice cards, hands, plates, the order ticket,
// score header and the title / pause / win / lose overlays.

import { COLOURS, FLAVOURS, FAMILIES, spiceById, spiceArt, flavourIcon } from './spices.js';
import { DIFFICULTIES } from './ai.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, options = {}) {
  const spice = spiceById(card.spice);
  const colour = COLOURS[spice.colour];
  const flavour = FLAVOURS[spice.flavour];
  const el = document.createElement(options.button ? 'button' : 'div');
  el.className = 'card' + (options.small ? ' card-small' : '') + (options.selected ? ' selected' : '');
  el.style.setProperty('--card-main', colour.main);
  el.style.setProperty('--card-soft', colour.soft);
  if (options.index !== undefined) el.dataset.index = options.index;
  el.setAttribute('aria-label',
    `${spice.name}, ${spice.english}, power ${card.power}, ${flavour.label.toLowerCase()}, ${colour.label.toLowerCase()} ${FAMILIES[spice.family]}`);
  el.innerHTML = `
    <span class="card-top">
      <span class="card-power">${card.power}</span>
      <span class="card-shape" title="${colour.label}">${colour.shape}</span>
    </span>
    <span class="card-art">${spiceArt(spice.id)}</span>
    <span class="card-name">${spice.name}</span>
    <span class="card-english">${spice.english}</span>
    <span class="card-flavour" style="color:${flavour.color}">
      ${flavourIcon(flavour.icon, flavour.color)}${flavour.label}
    </span>
    ${options.keyHint ? `<span class="card-key">${options.keyHint}</span>` : ''}
    ${spice.burn ? '<span class="card-burn" title="Burns her dish">BURN −6</span>' : ''}`;
  return el;
}

export function renderHand(container, hand, options = {}) {
  container.innerHTML = '';
  hand.forEach((card, i) => {
    const el = cardElement(card, {
      small: options.small,
      button: options.interactive,
      index: i,
      selected: options.selected?.includes(i),
      keyHint: options.keyHints ? String(i + 1) : null,
    });
    el.style.animationDelay = `${i * 70}ms`;
    el.classList.add('deal-in');
    if (options.dimmed && !options.selected?.includes(i)) el.classList.add('dimmed');
    if (options.highlight?.includes(i)) el.classList.add('her-pick');
    container.appendChild(el);
  });
}

export function renderPlate(container, cards) {
  container.innerHTML = '';
  if (!cards.length) {
    container.innerHTML = '<div class="plate-empty">empty plate</div>';
    return;
  }
  cards.forEach((card, i) => {
    const el = cardElement(card, { small: true });
    el.style.animationDelay = `${i * 120}ms`;
    el.classList.add('slide-in');
    container.appendChild(el);
  });
}

export function renderOrder(order) {
  $('order-name').textContent = `${order.name} · ${order.english}`;
  $('order-wants').innerHTML = order.wants.map((f) => {
    const flavour = FLAVOURS[f];
    return `<span class="want-chip" style="--chip:${flavour.color}">${flavourIcon(flavour.icon, flavour.color)}${flavour.label} +4</span>`;
  }).join('<span class="want-plus">+</span>');
  $('order-note').textContent = order.note;
}

export function renderScore(state) {
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 2 - n));
  $('stars-you').textContent = stars(state.starsYou);
  $('stars-foe').textContent = stars(state.starsFoe);
  $('total-you').textContent = `${state.totalYou} pts`;
  $('total-foe').textContent = `${state.totalFoe} pts`;
  $('round-label').textContent = `ROUND ${Math.min(state.round, 3)} / 3`;
}

export function showBanner(html, kind = '') {
  const banner = $('banner');
  banner.innerHTML = html;
  banner.className = 'show ' + kind;
}

export function hideBanner() {
  $('banner').className = 'hidden';
}

let toastTimer = null;
export function showToast(text) {
  const toast = $('toast');
  toast.textContent = text;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

function showOverlay(html) {
  $('overlay-card').innerHTML = html;
  $('overlay').classList.remove('hidden');
}

export function hideOverlay() {
  $('overlay').classList.add('hidden');
}

export function showTitle(difficulty, handlers) {
  const diffButtons = Object.entries(DIFFICULTIES).map(([key, d]) =>
    `<button class="diff-btn ${key === difficulty ? 'active' : ''}" data-diff="${key}">${d.label}</button>`).join('');
  showOverlay(`
    <div class="title-kicker">A SPICE CARD DUEL AT THE WARUNG</div>
    <h2 class="title-big">Kartu Rempah</h2>
    <div class="title-sub">Duel Warung — out-cook Bu Warung, the keeper of the stall</div>
    <ol class="tutorial">
      <li><b>Read the order.</b> Each round a customer wants two flavours — matching cards score <b>+4</b> each.</li>
      <li><b>Pick 3 of your 5 spice cards</b> (click, tap, or keys 1–5), then press <b>SERVE</b>. Colour pairs, colour trios and family trios add bonuses; rawit chili burns her dish but can scorch yours.</li>
      <li><b>Win 2 rounds to win the match.</b> Her hand is face-up — read her best combo and counter it.</li>
    </ol>
    <div class="diff-row">${diffButtons}</div>
    <p class="diff-blurb" id="diff-blurb">${DIFFICULTIES[difficulty].blurb}</p>
    <button id="btn-start" class="big-btn">START DUEL ▸</button>
    <p class="title-foot">Keyboard: 1–5 pick · Enter serve · H hint · Esc pause · M mute</p>`);
  $('overlay-card').querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onDifficulty(btn.dataset.diff));
  });
  $('btn-start').addEventListener('click', handlers.onStart);
}

export function showPause(handlers) {
  showOverlay(`
    <h2 class="overlay-title">Paused · Istirahat</h2>
    <p class="overlay-text">The wok is resting. Your dish can wait.</p>
    <button id="btn-resume" class="big-btn">RESUME ▸</button>
    <button id="btn-restart" class="ghost-btn">Restart match</button>
    <button id="btn-quit" class="ghost-btn">Back to title</button>`);
  $('btn-resume').addEventListener('click', handlers.onResume);
  $('btn-restart').addEventListener('click', handlers.onRestart);
  $('btn-quit').addEventListener('click', handlers.onQuit);
}

export function showEnd(state, won, handlers) {
  const rows = state.history.map((h, i) =>
    `<tr><td>Round ${i + 1}</td><td>${h.order}</td><td class="${h.winner === 'you' ? 'win-cell' : ''}">${h.you}</td>
     <td class="${h.winner === 'foe' ? 'win-cell' : ''}">${h.her}</td>
     <td>${h.winner === 'draw' ? 'Draw' : h.winner === 'you' ? 'You ★' : 'Bu Warung ★'}</td></tr>`).join('');
  showOverlay(`
    <div class="end-emoji">${won ? '🏆' : '🍲'}</div>
    <h2 class="overlay-title ${won ? 'win-title' : 'lose-title'}">${won ? 'YOU WIN! · Menang!' : 'BU WARUNG WINS · Kalah'}</h2>
    <p class="overlay-text">${won
      ? 'Your dish steals the lunch crowd. Bu Warung nods, impressed: "Boleh juga, Nak."'
      : 'Her flavours win the day. She slides you a free es teh: "Coba lagi, Nak."'}</p>
    <div class="end-stars">YOU ${'★'.repeat(state.starsYou)}${'☆'.repeat(2 - state.starsYou)}
      &nbsp;·&nbsp; ${state.totalYou} pts &nbsp;—&nbsp; ${state.totalFoe} pts &nbsp;·&nbsp;
      ${'★'.repeat(state.starsFoe)}${'☆'.repeat(2 - state.starsFoe)} BU WARUNG</div>
    <table class="history-table">
      <tr><th></th><th>Order</th><th>You</th><th>Her</th><th>Round</th></tr>${rows}
    </table>
    <button id="btn-again" class="big-btn">PLAY AGAIN · Main Lagi ▸</button>
    <button id="btn-title" class="ghost-btn">Back to title</button>`);
  $('btn-again').addEventListener('click', handlers.onAgain);
  $('btn-title').addEventListener('click', handlers.onTitle);
}
