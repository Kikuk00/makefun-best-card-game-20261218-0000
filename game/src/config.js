// config.js — TIDEHAND's fixed vocabulary: the four suits (told apart by colour
// AND shape, never by text alone), the three lanes, and the tide constants that
// drive the flood. Every other module reads its names and numbers from here.

export const GAME_NAME = 'TIDEHAND';
export const TAGLINE = 'Every card you play raises the flood. Drowned cards change sides.';

export const SUITS = {
  brine: { id: 'brine', name: 'Brine', shape: 'wave', glyph: '≈', color: '#1fb6d9', deep: '#075e7d', pale: '#c9f2fb' },
  ember: { id: 'ember', name: 'Ember', shape: 'flame', glyph: '▲', color: '#ff7a2f', deep: '#8a2c05', pale: '#ffe3c4' },
  root: { id: 'root', name: 'Root', shape: 'leaf', glyph: '◆', color: '#43c465', deep: '#145c2c', pale: '#d6f5dd' },
  gale: { id: 'gale', name: 'Gale', shape: 'spiral', glyph: '◎', color: '#b07fe8', deep: '#4b2380', pale: '#ecd9ff' },
};
export const SUIT_IDS = Object.keys(SUITS);

export const LANES = [
  { id: 'port', name: 'PORT', hint: 'the harbour wall' },
  { id: 'reef', name: 'REEF', hint: 'the broken coral' },
  { id: 'shoal', name: 'SHOAL', hint: 'the shallow sand' },
];

export const TIDE_MAX = 6;          // tide pips that trigger THE FLOOD
export const DROWN_HP = 3;          // at or below this HP a card drowns and flips sides
export const FLOOD_SPLASH = 2;      // splash damage to cards too sturdy to drown
export const LEVEE_COST = 2;        // shells to lower the tide
export const LEVEE_DROP = 2;        // tide pips a levee removes
export const HAND_MAX = 7;
export const ENERGY_MAX = 6;
export const DECK_SIZE = 30;
export const PLAYER_MAX_HP = 30;

export const KEYWORDS = {
  splash: { name: 'Splash', text: 'On play: deal 1 to the card across the lane.' },
  mend: { name: 'Mend', text: 'On play: heal your captain for 2.' },
  surge: { name: 'Surge', text: 'On play: gain 1 shell this turn.' },
  draw: { name: 'Draw', text: 'On play: draw a card.' },
  guard: { name: 'Guard', text: 'Enemies must attack this card first.' },
  venom: { name: 'Venom', text: 'Any card this wounds is destroyed.' },
  swift: { name: 'Swift', text: 'Can attack the turn it is played.' },
  anchor: { name: 'Anchor', text: 'Never drowns. The flood cannot flip it.' },
};
export const KEYWORD_IDS = Object.keys(KEYWORDS);
