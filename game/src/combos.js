// combos.js — the 24 named combos. A combo fires once per match the first time
// your board satisfies it: suit chains, full-suit boards, cross-suit synergies,
// cost straights, twin stats and keyword pairings. Cards combine many ways, so
// every hand is a decision about which combo to chase — and whether the flood
// will steal the pieces before it lands.

import { SUITS } from './config.js';

const EFFECTS = [
  { kind: 'draw', text: 'Draw a card' },
  { kind: 'heal', text: 'Heal your captain 3' },
  { kind: 'burn', text: 'Deal 2 to the rival captain' },
  { kind: 'shell', text: 'Gain 1 shell' },
  { kind: 'levee', text: 'Lower the tide by 2' },
  { kind: 'rally', text: 'Your board gains +1 attack' },
];
const fx = (i) => EFFECTS[i % EFFECTS.length];

function chainCombos() {
  return Object.values(SUITS).map((s, i) => ({
    id: 'chain-' + s.id, name: s.name + ' Chain', effect: fx(i),
    blurb: 'Two ' + s.name + ' cards on your board',
    test: (b) => b.filter((c) => c.suit === s.id).length >= 2,
  }));
}
function fullSuitCombos() {
  return Object.values(SUITS).map((s, i) => ({
    id: 'full-' + s.id, name: 'Full ' + s.name, effect: fx(i + 2),
    blurb: 'All three lanes hold ' + s.name,
    test: (b) => b.length === 3 && b.every((c) => c.suit === s.id),
  }));
}
const CROSS = [
  ['brine', 'ember', 'Steam Veil'], ['brine', 'root', 'Mangrove'], ['brine', 'gale', 'Storm Surge'],
  ['ember', 'root', 'Wildfire Season'], ['ember', 'gale', 'Firestorm'], ['root', 'gale', 'Pollen Gale'],
];
function crossCombos() {
  return CROSS.map(([a, b, name], i) => ({
    id: 'cross-' + a + '-' + b, name, effect: fx(i + 1),
    blurb: SUITS[a].name + ' beside ' + SUITS[b].name,
    test: (board) => board.some((c) => c.suit === a) && board.some((c) => c.suit === b),
  }));
}
function straightCombos() {
  return [1, 2, 3, 4].map((lo, i) => ({
    id: 'straight-' + lo, name: 'Rising Straight ' + lo + '-' + (lo + 1) + '-' + (lo + 2), effect: fx(i + 3),
    blurb: 'Costs ' + lo + ', ' + (lo + 1) + ' and ' + (lo + 2) + ' together',
    test: (b) => [lo, lo + 1, lo + 2].every((cost) => b.some((c) => c.cost === cost)),
  }));
}
function twinAndKeywordCombos() {
  const twin = (field, name, i) => ({
    id: 'twin-' + field, name, effect: fx(i),
    blurb: field === 'curAtk' ? 'Two cards with equal attack' : 'Two cards with equal health',
    test: (b) => b.some((c, j) => b.some((d, k) => k > j && d[field] === c[field])),
  });
  const pair = (a, b, name, i) => ({
    id: 'kw-' + a + '-' + b, name, effect: fx(i),
    blurb: a[0].toUpperCase() + a.slice(1) + ' beside ' + b[0].toUpperCase() + b.slice(1),
    test: (board) => board.some((c) => c.keyword === a) && board.some((c) => c.keyword === b),
  });
  return [
    twin('curAtk', 'Twin Fangs', 4), twin('curHp', 'Twin Shells', 5),
    pair('anchor', 'swift', 'Anchor and Sail', 0), pair('venom', 'mend', 'Poison and Cure', 1),
    pair('splash', 'surge', 'Breakwater', 2), pair('guard', 'draw', 'Lighthouse Watch', 3),
  ];
}

export const COMBOS = [
  ...chainCombos(), ...fullSuitCombos(), ...crossCombos(),
  ...straightCombos(), ...twinAndKeywordCombos(),
]; // 4 + 4 + 6 + 4 + 6 = 24 combos
export const COMBO_COUNT = COMBOS.length;

// Which combos does this board satisfy right now?
export function satisfiedCombos(boardCards) {
  const cards = boardCards.filter(Boolean);
  return COMBOS.filter((combo) => combo.test(cards));
}
