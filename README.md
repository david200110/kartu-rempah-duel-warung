# Kartu Rempah: Duel Warung

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/david200110/kartu-rempah-duel-warung/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/david200110/kartu-rempah-duel-warung/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original spice card duel set at an Indonesian warung (food stall). You and
Bu Warung, the keeper of the stall, cook against each other for the lunch
crowd: every round a customer orders two flavours, and you each build a
three-card dish from a five-card hand of spice cards — cabai rawit (bird
chili), kunyit (turmeric), jahe (ginger), serai (lemongrass), kemiri
(candlenut), lengkuas (galangal), daun salam (bay leaf) and asam jawa
(tamarind). Win two rounds and the warung is yours.

Built for the make.fun bounty
[best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000).
Pure static files, no libraries, no network: open it and play offline.

## How to play

1. **Read the order (pesanan).** Each round the customer wants two flavours
   (spicy, warm, fresh, sour, rich). Every card in your dish matching a wanted
   flavour scores **+4**.
2. **Pick 3 of your 5 spice cards** — click/tap them or press keys **1–5** —
   then press **SERVE · SAJIKAN** (or Enter). A live preview breaks your score
   down before you commit.
3. **Combos matter.** Colour pair **+6**, colour trio **+14**, three spices of
   one family (root / leaf / fruit & seed) **+12**, three different colours
   (rainbow dish) **+5**. Cabai rawit **burns her dish for −6**, but if the
   order is not spicy it scorches yours for **−5**.
4. **Her hand is face-up.** Bu Warung reads the same order and serves her own
   combo after you, so read her best dish and counter it. Three difficulties
   (Easy / Normal / Hard) change how hard she thinks, never her cards.
5. **First to win 2 rounds wins the match** (3 rounds at most; total points
   break a tie).

Keys: `1–5` pick · `Enter` serve · `H` hint · `Esc` pause · `M` mute.
Sound is synthesized with WebAudio — card slides, serve sizzle, win/lose
jingles — and every spice portrait is hand-drawn inline SVG.

## Run it locally

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Any static file server pointed at `game/` works too; there is no build step.

Hand-in check (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the warung table
- `game/src/spices.js` — the eight spice cards and their SVG portraits
- `game/src/scoring.js` — orders and combo maths
- `game/src/ai.js` — Bu Warung's dish-choosing brain
- `game/src/render.js` — cards, hands, plates and overlays
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/main.js` — match flow, input, screenshot scenes (`?shot=play` etc.)
- `main.ts` / `serve.ts` — bounty hand-in and local server
- `screenshots/` — real renders of the game (cover first)

MIT licensed — see [LICENSE](LICENSE).
