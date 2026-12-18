// ai.js — Bu Warung, the warung keeper. She reads the same order you do and
// picks her 3 cards from her face-up hand, so you can see her best combo
// coming and counter it. Difficulty changes how hard she thinks, never the
// cards she is dealt: fair at every level.

import { allCombos, scoreDish } from './scoring.js';

export const DIFFICULTIES = {
  easy:   { label: 'Easy · Santai',   blurb: 'Bu Warung is chatting with neighbours. She plays a decent dish, not her best.' },
  normal: { label: 'Normal · Biasa',  blurb: 'A fair duel. She usually finds a strong combo, sometimes misses the best.' },
  hard:   { label: 'Hard · Jagoan',   blurb: 'She counts every combo, burn included. Bring your best dish.' },
};

// Returns the index triple she serves. `yourBurn` is what your chili would
// take off her dish — on Hard she weighs serving her own chili back.
export function chooseDish(hand, order, difficulty, rng, yourBurn = 0) {
  const scored = allCombos(hand.length).map((combo) => {
    const dish = scoreDish(combo.map((i) => hand[i]), order);
    return { combo, value: dish.total + dish.burn * 0.8 };
  });
  scored.sort((a, b) => b.value - a.value);

  if (difficulty === 'hard') return scored[0].combo;
  if (difficulty === 'easy') {
    // A middling dish: somewhere in the weaker half, but never her worst.
    const pool = scored.slice(3, 8);
    return pool[Math.floor(rng() * pool.length)].combo;
  }
  // Normal: best dish most of the time, second or third best otherwise.
  const roll = rng();
  if (roll < 0.55) return scored[0].combo;
  if (roll < 0.85) return scored[1].combo;
  return scored[2].combo;
}

// Her strongest possible dish right now — used for the "she could serve X"
// hint so her threat is readable before you commit.
export function bestDishValue(hand, order) {
  let best = -Infinity;
  for (const combo of allCombos(hand.length)) {
    const dish = scoreDish(combo.map((i) => hand[i]), order);
    best = Math.max(best, dish.total + dish.burn * 0.8);
  }
  return Math.round(best);
}
