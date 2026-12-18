# TIDEHAND

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Kikuk00/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Kikuk00/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**TIDEHAND: every card you play raises the flood, and drowned cards change sides. 288 cards, 4 suits, 24 combos, 12 rival captains, 3 bosses.**

An original lane-battler card game for desktop Chrome. Static files, no build step,
no network: serve `game/` with any static server (for example
`python3 -m http.server -d game`) and open it, or hand the entry in with
`MAKEFUN_OUTPUT_DIR=out node main.ts`.

## How to play

1. **Play** — click a card in your hand, then click a lane (PORT / REEF / SHOAL).
   Shells pay the cost; playing a card whose suit already stands on your board
   chains it +1/+1 per matching card.
2. **Fight** — ready cards (gold glow) attack across their lane, or hit the rival
   captain when the lane is open. Guards must be attacked first; Swift cards
   attack the turn they land.
3. **Flood** — every card either captain plays raises the tide by 1. At 6/6 THE
   FLOOD hits: cards at 3 HP or less **drown and change sides**, sturdier cards
   take 2 splash, Anchors never flip. Time the flood to steal a crew, or spend
   2 shells on a levee to push the tide back.
4. **Combo** — 24 named combos each fire once per match for a bonus (draw,
   heal 3, burn the rival for 2, +1 shell, tide −2, or +1 attack to your whole
   board):
   - **Suit chains (4)** — Brine / Ember / Root / Gale Chain: two of one suit.
   - **Full suit (4)** — Full Brine / Ember / Root / Gale: all three lanes one suit.
   - **Cross-suit (6)** — Steam Veil, Mangrove, Storm Surge, Wildfire Season,
     Firestorm, Pollen Gale: two named suits side by side.
   - **Cost straights (4)** — Rising Straight 1-2-3 through 4-5-6.
   - **Twins (2)** — Twin Fangs (equal attack), Twin Shells (equal health).
   - **Keyword pairs (4)** — Anchor and Sail, Poison and Cure, Breakwater,
     Lighthouse Watch.

   The INTENT banner telegraphs the rival's next move so you can counter it.
   Flood craft: cheap cards are tide triggers, not just bodies — hold one back
   to spring the flood on a weakened rival board, and never leave a 3-HP card
   you love standing unanchored at tide 5.

Beat 12 rival captains (bosses at #4, #8 and #12, each bending the tide rules)
to reach the victory screen; lose all your health and the defeat screen claims
you. You heal 6 between rivals.

Keys: `1`–`7` select a card, `Enter` play/attack, `Space` end turn, `A` attack
all, `L` levee, `H` help, `P` pause, `M` mute. Mouse works for everything.

## What's inside

- **288 cards** generated from templates (4 suits × 18 creatures × 4 epithets),
  each with cost, attack, health, rarity, procedural art and one of 8 keywords
  (Splash, Mend, Surge, Draw, Guard, Venom, Swift, Anchor). Suits — Brine ≈,
  Ember ▲, Root ◆, Gale ◎ — are told apart by colour *and* shape.
  Keywords in brief: **Splash** pings across the lane on play, **Mend** heals
  your captain 2, **Surge** refunds a shell, **Draw** draws, **Guard** must be
  attacked first, **Venom** destroys anything it wounds, **Swift** attacks the
  turn it lands, **Anchor** never drowns or flips.
- **24 combos**, **12 captains** with portraits, taunts and favoured suits,
  **3 bosses** with special tide rules.
- Animated dealing, hover lift, ready-glow, floating damage, combo banners, a
  flood wave that sweeps the table, screen shake, confetti, and WebAudio-synthesised
  sound (no audio files).

## Source layout (`game/src/`)

One clear job per file: `config.js` (suits, lanes, tide constants),
`card-pool.js` (the 288 cards), `captains.js` (the 12 rivals), `combos.js`
(the 24 combos), `engine.js` (turns, combat, the flood), `ai.js` (rival brain +
intent telegraph), `render.js` (table, cards, screens), `effects.js` (floaters,
shake, flood sweep, confetti), `sound.js` (synth audio), `input.js` (mouse +
keyboard), `shots.js` (staged screenshot states via `?shot=cover|title|play|end`),
`random.js` (seeded RNG), `main.js` (boot and wiring), `style.css` (the table).

MIT licensed. `vendor/makefun-game.ts` is the make.fun kit library, unchanged.
