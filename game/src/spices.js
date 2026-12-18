// spices.js — the eight spice cards of Kartu Rempah: names, colours, flavours,
// families and their hand-drawn inline SVG portraits. Pure data, no DOM.

export const FLAVOURS = {
  heat:  { label: 'SPICY',  icon: 'flame', color: '#c62828' },
  warm:  { label: 'WARM',   icon: 'sun',   color: '#e07b1f' },
  fresh: { label: 'FRESH',  icon: 'leaf',  color: '#2e7d32' },
  sour:  { label: 'SOUR',   icon: 'drop',  color: '#7b4b94' },
  rich:  { label: 'RICH',   icon: 'nut',   color: '#8d5a2b' },
};

export const COLOURS = {
  red:    { label: 'Red',    main: '#c62828', soft: '#fbe3e0', shape: '◆' },
  gold:   { label: 'Gold',   main: '#d99a06', soft: '#fdf0d2', shape: '●' },
  green:  { label: 'Green',  main: '#2e7d32', soft: '#e0f0df', shape: '▲' },
  brown:  { label: 'Brown',  main: '#7a4a21', soft: '#f1e4d3', shape: '■' },
};

export const FAMILIES = {
  root:  'Root family',
  leaf:  'Leaf family',
  fruit: 'Fruit & seed family',
};

// power = base flavour points printed big on the card. Copies in the deck
// vary by -1/0/+1 so no two hands play quite the same.
export const SPICES = [
  { id: 'cabai',    name: 'Cabai Rawit', english: 'Bird chili',   colour: 'red',   flavour: 'heat',  family: 'fruit', power: 7, burn: true,
    blurb: 'Burns her dish −6, but −5 to yours if the order is not spicy.' },
  { id: 'kunyit',   name: 'Kunyit',      english: 'Turmeric',     colour: 'gold',  flavour: 'rich',  family: 'root',  power: 6,
    blurb: 'Golden colour, deep earthy richness.' },
  { id: 'jahe',     name: 'Jahe',        english: 'Ginger',       colour: 'gold',  flavour: 'warm',  family: 'root',  power: 6,
    blurb: 'Warm heat that builds slowly.' },
  { id: 'serai',    name: 'Serai',       english: 'Lemongrass',   colour: 'green', flavour: 'fresh', family: 'leaf',  power: 5,
    blurb: 'Bright citrus lift for any broth.' },
  { id: 'kemiri',   name: 'Kemiri',      english: 'Candlenut',    colour: 'brown', flavour: 'rich',  family: 'fruit', power: 6,
    blurb: 'Makes sauces thick, glossy, rich.' },
  { id: 'lengkuas', name: 'Lengkuas',    english: 'Galangal',     colour: 'red',   flavour: 'warm',  family: 'root',  power: 5,
    blurb: 'Piney warmth, the rendang secret.' },
  { id: 'salam',    name: 'Daun Salam',  english: 'Bay leaf',     colour: 'green', flavour: 'fresh', family: 'leaf',  power: 4,
    blurb: 'Quiet herbal backbone of the pot.' },
  { id: 'asam',     name: 'Asam Jawa',   english: 'Tamarind',     colour: 'brown', flavour: 'sour',  family: 'fruit', power: 6,
    blurb: 'Sweet-sour tang that wakes a dish up.' },
];

export const spiceById = (id) => SPICES.find((s) => s.id === id);

// A deck of 32: four copies of every spice, powers nudged -1, 0, 0, +1.
export function buildDeck(rng) {
  const deck = [];
  for (const spice of SPICES) {
    for (const delta of [-1, 0, 0, 1]) {
      deck.push({ spice: spice.id, power: Math.max(2, spice.power + delta) });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Small original SVG portrait for each spice, drawn from simple shapes.
export function spiceArt(id) {
  const art = {
    cabai: `<path d="M38 14 q4-8 12-9 q-2 7-8 10z" fill="#2e7d32"/>
      <path d="M40 16 q16 4 14 20 q-2 18-20 26 q14-16 12-30 q-1-10-6-16z" fill="#d32f2f"/>
      <path d="M44 24 q7 6 5 16" stroke="#ff8a75" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    kunyit: `<ellipse cx="34" cy="40" rx="22" ry="13" fill="#e8a00c" transform="rotate(-18 34 40)"/>
      <ellipse cx="50" cy="30" rx="13" ry="9" fill="#f4b41a" transform="rotate(24 50 30)"/>
      <circle cx="28" cy="36" r="3" fill="#c47f02"/><circle cx="42" cy="44" r="3" fill="#c47f02"/>
      <path d="M52 22 q10-10 16-8 q-4 9-13 12z" fill="#43a047"/>`,
    jahe: `<path d="M24 46 q-8-14 6-18 q2-12 16-10 q14-4 18 8 q12 4 6 16 q4 14-12 16 q-8 10-20 4 q-14 2-14-16z" fill="#e3b778"/>
      <path d="M34 30 q6 4 4 12 M52 26 q4 8-2 14 M40 50 q8-2 14 2" stroke="#b98a4a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    serai: `<path d="M30 66 q-2-30 4-52 M42 66 q0-34 8-54 M54 66 q4-28 14-44" stroke="#43a047" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M26 66 h40 l-4 6 h-32z" fill="#cfe3b8"/>`,
    kemiri: `<circle cx="30" cy="42" r="15" fill="#e8d3ae"/><circle cx="52" cy="36" r="13" fill="#f2e2c0"/>
      <circle cx="44" cy="56" r="12" fill="#dfc491"/>
      <path d="M24 34 q6-5 12-2 M47 28 q6-3 10 1" stroke="#fff7e6" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    lengkuas: `<path d="M22 52 q-6-16 10-20 q4-12 18-9 q16-2 16 12 q10 10-2 18 q-2 14-18 12 q-16 6-24-13z" fill="#e8b7a5"/>
      <path d="M28 38 q10 6 22 2 M30 52 q12 4 24-2" stroke="#c97e63" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    salam: `<path d="M40 8 q20 16 14 38 q-4 16-14 24 q-10-8-14-24 q-6-22 14-38z" fill="#388e3c"/>
      <path d="M40 14 v50" stroke="#a5d6a7" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 28 l10-6 M40 42 l11-6 M40 28 l-10-6 M40 42 l-11-6" stroke="#66bb6a" stroke-width="3" stroke-linecap="round"/>`,
    asam: `<path d="M18 30 q22-14 44 2 q6 14-8 20 q-24 10-40-4 q-8-10 4-18z" fill="#8d5a2b"/>
      <path d="M26 34 q16-8 32 0" stroke="#b07a42" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="44" r="4" fill="#5d3a17"/><circle cx="50" cy="42" r="4" fill="#5d3a17"/>`,
  };
  return `<svg viewBox="0 0 80 80" class="spice-art" aria-hidden="true">${art[id] || ''}</svg>`;
}

// Tiny flavour glyphs, so flavour is told by shape and colour, not text alone.
export function flavourIcon(icon, color) {
  const glyphs = {
    flame: `<path d="M12 2 q6 7 3 12 q4-2 4-6 q5 6 2 11 q-3 5-9 5 q-7 0-9-6 q-2-7 4-11 q-1 4 2 6 q-1-6 3-11z"/>`,
    sun: `<circle cx="12" cy="12" r="5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    leaf: `<path d="M20 4 q2 14-8 18 q-8 3-10-2 q10-1 14-8 q-6 8-13 9 q0-12 17-17z"/>`,
    drop: `<path d="M12 2 q8 10 8 15 a8 8 0 1 1-16 0 q0-5 8-15z"/>`,
    nut: `<circle cx="9" cy="14" r="6"/><circle cx="16" cy="10" r="5"/>`,
  };
  return `<svg viewBox="0 0 24 24" class="flavour-icon" fill="${color}" aria-hidden="true">${glyphs[icon] || ''}</svg>`;
}
