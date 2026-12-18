// captains.js — the 12 rival captains of the flooded coast, three of them bosses
// (the 4th, 8th and 12th). Each has a favoured suit, a portrait palette, a taunt,
// escalating health and, for bosses, a rule that bends the tide against you.

export const CAPTAINS = [
  { name: 'Pippa Shoal', title: 'Ferrygirl of the Low Water', suit: 'brine', hp: 16, taunt: 'Mind the puddles, love. They bite.', skin: '#f2c79b', hair: '#5b3a1e', hat: '#1fb6d9', boss: false },
  { name: 'Old Tam Ember', title: 'Keeper of the Last Kiln', suit: 'ember', hp: 18, taunt: 'I have burned better hands than yours.', skin: '#c98a5e', hair: '#dddddd', hat: '#8a2c05', boss: false },
  { name: 'Sister Bramble', title: 'Abbess of the Flooded Grove', suit: 'root', hp: 20, taunt: 'The grove remembers every drowning.', skin: '#8a5a3b', hair: '#1d3a24', hat: '#43c465', boss: false },
  { name: 'CAPTAIN VESK', title: 'BOSS — The Bell That Drowned', suit: 'brine', hp: 26, taunt: 'When my bell tolls, your crew is mine.', skin: '#b9d6de', hair: '#0d2b3a', hat: '#075e7d', boss: true, rule: 'Starts with the tide at 3. His Anchors never flip.' },
  { name: 'Yuna Gale', title: 'Paper-Fleet Admiral', suit: 'gale', hp: 22, taunt: 'Catch me? You cannot even catch the wind.', skin: '#f6d7b0', hair: '#2b1a4d', hat: '#b07fe8', boss: false },
  { name: 'Mara Kilnwick', title: 'Duelist of the Ash Market', suit: 'ember', hp: 24, taunt: 'Every card you play feeds my fire. And the flood.', skin: '#e8b48c', hair: '#a63d00', hat: '#ff7a2f', boss: false },
  { name: 'The Seed Vault', title: 'A Door That Plays Cards', suit: 'root', hp: 26, taunt: '... (something germinates behind the door)', skin: '#a8c69a', hair: '#145c2c', hat: '#145c2c', boss: false },
  { name: 'MOTHER MONSOON', title: 'BOSS — Aunt of All Storms', suit: 'gale', hp: 32, taunt: 'Child, I invented the flood you fear.', skin: '#7a4a2b', hair: '#e8e8f2', hat: '#4b2380', boss: true, rule: 'Gains +1 shell every turn. Her flood splash hits for 3.' },
  { name: 'Ivo Cartographer', title: 'Mapper of Drowned Streets', suit: 'brine', hp: 28, taunt: 'I have charted where your cards will wash up.', skin: '#d9a06b', hair: '#123a4d', hat: '#1fb6d9', boss: false },
  { name: 'Saint Furnace', title: 'Patron of Sunk Ships', suit: 'ember', hp: 30, taunt: 'Pray quickly. The water is rising.', skin: '#f2c79b', hair: '#3a0d00', hat: '#ff7a2f', boss: false },
  { name: 'Elder Hollow', title: 'The Stag in the Flooded Hall', suit: 'root', hp: 32, taunt: 'Roots hold. Everything else drifts to me.', skin: '#b08968', hair: '#2e4a2e', hat: '#43c465', boss: false },
  { name: 'THE TIDE ITSELF', title: 'FINAL BOSS — It Wears a Captain', suit: 'gale', hp: 40, taunt: 'Play a card. Raise me. Then drown.', skin: '#9fd8e8', hair: '#06121f', hat: '#06121f', boss: true, rule: 'Tide starts at 2, +1 shell, and its drowned cards flip with +2 attack.' },
];

export const CAPTAIN_COUNT = CAPTAINS.length;
export const BOSS_COUNT = CAPTAINS.filter((c) => c.boss).length;
