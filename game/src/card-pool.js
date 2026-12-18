// card-pool.js — the full TIDEHAND card pool, generated from name and ability
// templates: 4 suits x 18 creatures x 4 epithets = 288 distinct cards, each with
// a shell cost, attack, health, one of 8 keywords, a rarity and a procedural art
// seed. Decks are drafted from this pool, so the title-screen counts are real.

import { SUIT_IDS, KEYWORD_IDS, DECK_SIZE } from './config.js';
import { shuffleWith } from './random.js';

const CREATURES = {
  brine: ['Kelp Hound', 'Tide Crab', 'Lantern Eel', 'Brine Witch', 'Harbour Seal', 'Drowned Bell', 'Coral Knight', 'Mist Heron', 'Salt Golem', 'Pearl Diver', 'Reef Shark', 'Foam Sprite', 'Anchor Ghost', 'Wave Shepherd', 'Cistern Serpent', 'Barnacle Brute', 'Moon Jelly', 'Deep Cartographer'],
  ember: ['Cinder Fox', 'Kiln Imp', 'Ash Falcon', 'Ember Smith', 'Magma Turtle', 'Spark Duelist', 'Coal Golem', 'Flare Moth', 'Forge Widow', 'Pyre Dancer', 'Basalt Ram', 'Lantern Thief', 'Soot Raven', 'Furnace Saint', 'Glassblower', 'Wildfire Stag', 'Charcoal Monk', 'Sunken Anvil'],
  root: ['Moss Bear', 'Thorn Archer', 'Orchard Warden', 'Root Shaman', 'Briar Wolf', 'Seed Keeper', 'Fern Giant', 'Acorn Knight', 'Swamp Lantern', 'Vine Dancer', 'Stone Gardener', 'Mushroom Court', 'Hollow Stag', 'Bramble Witch', 'Barrelback Toad', 'Elder Sapling', 'Pond Turtle', 'Grave Bloomer'],
  gale: ['Storm Kite', 'Cloud Shepherd', 'Gale Dancer', 'Thunder Clerk', 'Paper Falcon', 'Cyclone Imp', 'Banner Ghost', 'Highwire Cat', 'Rain Caller', 'Echo Bat', 'Sky Cartographer', 'Windmill Knight', 'Feather Duelist', 'Monsoon Aunt', 'Static Hare', 'Bell Tower', 'Driftwood Glider', 'Aurora Fox'],
};

const EPITHETS = {
  brine: ['of the Sunken Chapel', 'of the Low Tide', 'of the Salt Court', 'of the Ninth Wave'],
  ember: ['of the Last Kiln', 'of the Ash Market', 'of the Long Summer', 'of the Buried Forge'],
  root: ['of the Flooded Grove', 'of the First Rain', 'of the Hollow Hill', 'of the Seed Vault'],
  gale: ['of the Seventh Bell', 'of the High Roofs', 'of the Returning Storm', 'of the Paper Fleet'],
};

const RARITIES = ['common', 'common', 'common', 'rare', 'rare', 'epic', 'legendary'];

function buildCardPool() {
  const pool = [];
  for (const suit of SUIT_IDS) {
    let i = 0;
    for (const creature of CREATURES[suit]) {
      for (const epithet of EPITHETS[suit]) {
        const cost = 1 + (i % 6);
        const rarity = RARITIES[i % RARITIES.length];
        const bonus = rarity === 'legendary' ? 2 : rarity === 'epic' ? 1 : 0;
        const atk = Math.max(1, cost + ((i * 7) % 3) - 1 + bonus);
        const hp = Math.max(2, cost + 1 + ((i * 5) % 4) - 1 + bonus);
        pool.push({
          id: suit + '-' + i,
          name: creature,
          epithet,
          suit,
          cost,
          atk,
          hp,
          keyword: KEYWORD_IDS[i % KEYWORD_IDS.length],
          rarity,
          artSeed: (i * 37 + suit.length * 101) % 997,
        });
        i++;
      }
    }
  }
  return pool;
}

export const CARD_POOL = buildCardPool(); // 288 cards
export const POOL_COUNT = CARD_POOL.length;

let uidCounter = 1;
export function instantiate(template) {
  return {
    ...template,
    uid: uidCounter++,
    curAtk: template.atk,
    curHp: template.hp,
    ready: false,
    justPlayed: false,
    flipped: false,
  };
}

// Draft a 30-card deck from the pool on a cost curve; captains bias toward a suit.
export function draftDeck(rng, favourSuit = null, power = 0, favourChance = 0.55) {
  const curve = [1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 2, 3, 4];
  const deck = [];
  for (const cost of curve.slice(0, DECK_SIZE)) {
    const options = CARD_POOL.filter((c) => c.cost === cost && (power > 2 || c.rarity !== 'legendary'));
    const favoured = favourSuit ? options.filter((c) => c.suit === favourSuit) : [];
    const bag = favoured.length && rng() < favourChance ? favoured : options;
    deck.push(instantiate(bag[Math.floor(rng() * bag.length)]));
  }
  return shuffleWith(rng, deck);
}

export function findCard(predicate) {
  return CARD_POOL.find(predicate);
}
