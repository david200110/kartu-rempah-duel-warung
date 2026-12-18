// scoring.js — orders (pesanan) and the combo maths. Pure functions so the
// same code drives the live preview, Bu Warung's brain and the final count.

import { spiceById } from './spices.js';

export const ORDERS = [
  { id: 'pedas-hangat', name: 'Pedas Hangat', english: 'Spicy & Warm', wants: ['heat', 'warm'],
    note: 'The customer wants a kick with a warm belly. Cabai is welcome here.' },
  { id: 'segar-asam', name: 'Segar Asam', english: 'Fresh & Sour', wants: ['fresh', 'sour'],
    note: 'Light and tangy. Careful: rawit chili will scorch this dish.' },
  { id: 'gurih-hangat', name: 'Gurih Hangat', english: 'Rich & Warm', wants: ['rich', 'warm'],
    note: 'Thick, golden and comforting, like a slow rendang.' },
  { id: 'pedas-segar', name: 'Pedas Segar', english: 'Spicy & Fresh', wants: ['heat', 'fresh'],
    note: 'Hot sambal brightness. Green and red shine together.' },
  { id: 'asam-gurih', name: 'Asam Gurih', english: 'Sour & Rich', wants: ['sour', 'rich'],
    note: 'A tamarind-rich curry mood. No chili today, please.' },
  { id: 'hangat-segar', name: 'Hangat Segar', english: 'Warm & Fresh', wants: ['warm', 'fresh'],
    note: 'A gentle herbal soup. Warmth first, freshness to finish.' },
];

export function orderForRound(rng, usedIds) {
  const fresh = ORDERS.filter((o) => !usedIds.includes(o.id));
  const pool = fresh.length ? fresh : ORDERS;
  return pool[Math.floor(rng() * pool.length)];
}

// Score one dish of exactly 3 cards against the order. Returns the total and
// a human-readable breakdown, plus `burn` — points the chili takes off the
// opposing dish (applied by the caller, who knows both dishes).
export function scoreDish(cards, order) {
  const spices = cards.map((c) => spiceById(c.spice));
  const lines = [];
  let total = 0;

  const base = cards.reduce((sum, c) => sum + c.power, 0);
  total += base;
  lines.push({ label: 'Flavour points', points: base });

  const matched = spices.filter((s) => order.wants.includes(s.flavour)).length;
  if (matched > 0) {
    total += matched * 4;
    lines.push({ label: `Order match ×${matched}`, points: matched * 4 });
  }

  const colourCount = {};
  for (const s of spices) colourCount[s.colour] = (colourCount[s.colour] || 0) + 1;
  const biggestColour = Math.max(...Object.values(colourCount));
  if (biggestColour === 3) {
    total += 14;
    lines.push({ label: 'Colour trio!', points: 14 });
  } else if (biggestColour === 2) {
    total += 6;
    lines.push({ label: 'Colour pair', points: 6 });
  } else {
    total += 5;
    lines.push({ label: 'Rainbow dish', points: 5 });
  }

  const families = spices.map((s) => s.family);
  if (families.every((f) => f === families[0])) {
    total += 12;
    lines.push({ label: 'Family trio!', points: 12 });
  }

  let burn = 0;
  const hasChili = spices.some((s) => s.burn);
  if (hasChili) {
    burn = 6;
    lines.push({ label: 'Rawit burn on her dish', points: 0, burn: 6 });
    if (!order.wants.includes('heat')) {
      total -= 5;
      lines.push({ label: 'Too spicy for this order!', points: -5 });
    }
  }

  return { total, lines, burn, matched };
}

// Apply both dishes' chili burn to each other and decide the round.
export function judgeRound(yourDish, herDish) {
  const you = Math.max(0, yourDish.total - herDish.burn);
  const her = Math.max(0, herDish.total - yourDish.burn);
  return { you, her, winner: you > her ? 'you' : her > you ? 'foe' : 'draw' };
}

// Every 3-card combo from a 5-card hand, as index triples.
export function allCombos(handSize = 5) {
  const combos = [];
  for (let a = 0; a < handSize - 2; a++)
    for (let b = a + 1; b < handSize - 1; b++)
      for (let c = b + 1; c < handSize; c++) combos.push([a, b, c]);
  return combos;
}
