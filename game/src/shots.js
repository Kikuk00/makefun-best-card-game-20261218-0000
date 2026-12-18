// shots.js — deterministic staged states for screenshots (?shot=cover|title|
// play|end&seed=N). Each is a real, reachable game state assembled through the
// same engine objects a normal match uses — mid-flood boards, a boss fight with
// a combo landing, the title, and the campaign victory screen.

import { instantiate, findCard } from './card-pool.js';
import { startMatch, log } from './engine.js';
import { telegraphIntent } from './ai.js';

function place(state, side, lane, suit, cost, mods = {}) {
  const template = findCard((c) => c.suit === suit && c.cost === cost && !mods.keyword || (c.suit === suit && c.cost === cost && c.keyword === mods.keyword));
  const card = instantiate(template);
  Object.assign(card, mods.stats || {});
  card.ready = !!mods.ready;
  card.flipped = !!mods.flipped;
  state.board[side][lane] = card;
  return card;
}

function setHand(state, side, specs) {
  state[side].hand = specs.map(([suit, cost]) =>
    instantiate(findCard((c) => c.suit === suit && c.cost === cost)));
}

function baseBattle(state, captainIdx, turn, tide, score) {
  startMatch(state, captainIdx);
  state.turn = turn;
  state.tide = tide;
  state.score = score;
  state.wins = captainIdx;
  state.log = [];
  return state;
}

export function stageShot(state, shot) {
  if (shot === 'title') {
    baseBattle(state, 0, 1, 1, 0);
    place(state, 'player', 1, 'brine', 4, { ready: true });
    place(state, 'enemy', 1, 'ember', 3, {});
    state.screen = 'title';
    return 'title';
  }
  if (shot === 'play') {
    // Boss fight: a Steam Veil combo just landed, levee decision pending.
    baseBattle(state, 3, 5, 2, 940);
    state.player.hp = 21; state.enemy.hp = 14;
    state.player.energy = 4; state.player.maxEnergy = 5;
    state.enemy.energy = 0; state.enemy.maxEnergy = 5;
    place(state, 'player', 0, 'brine', 4, { ready: true, stats: { curAtk: 5, curHp: 6 } });
    place(state, 'player', 1, 'ember', 3, { ready: true, stats: { curAtk: 4, curHp: 4 } });
    place(state, 'enemy', 0, 'brine', 5, { stats: { curAtk: 6, curHp: 5 } });
    place(state, 'enemy', 2, 'gale', 2, { stats: { curAtk: 2, curHp: 2 } });
    setHand(state, 'player', [['root', 2], ['gale', 4], ['ember', 1], ['brine', 5], ['root', 3]]);
    setHand(state, 'enemy', [['brine', 3], ['brine', 4], ['ember', 2], ['gale', 5]]);
    state.stats.combos = 3; state.floods = 1; state.flips = 2;
    log(state, '✦ COMBO Steam Veil — Deal 2 to the rival captain!');
    log(state, '⚔ Your Ember card scorches the REEF lane.');
    log(state, '🌊 The last flood flipped 2 drowned cards to you!');
    state.intent = telegraphIntent(state);
    state.shotBanner = '✦ COMBO Steam Veil — 2 damage to CAPTAIN VESK!';
    return 'play';
  }
  if (shot === 'end') {
    baseBattle(state, 11, 9, 4, 4820);
    state.wins = 12;
    state.player.hp = 17; state.enemy.hp = 0;
    state.stats = { played: 61, kills: 34, damage: 188, combos: 14 };
    state.floods = 9; state.flips = 17;
    place(state, 'player', 0, 'brine', 6, { ready: true, stats: { curAtk: 9, curHp: 8 } });
    place(state, 'player', 1, 'ember', 5, { ready: true, stats: { curAtk: 7, curHp: 6 } });
    place(state, 'player', 2, 'gale', 4, { flipped: true, stats: { curAtk: 6, curHp: 3 } });
    setHand(state, 'player', [['root', 3], ['brine', 2], ['ember', 4]]);
    state.screen = 'win';
    return 'end';
  }
  // cover: the best moment — flood one play away, both boards full, crew about to flip.
  baseBattle(state, 5, 6, 5, 1270);
  state.player.hp = 19; state.enemy.hp = 12;
  state.player.energy = 5; state.player.maxEnergy = 6;
  state.enemy.energy = 0; state.enemy.maxEnergy = 6;
  place(state, 'enemy', 0, 'ember', 5, { stats: { curAtk: 7, curHp: 6 } });
  place(state, 'enemy', 1, 'ember', 3, { stats: { curAtk: 4, curHp: 2 } });
  place(state, 'enemy', 2, 'gale', 4, { flipped: true, stats: { curAtk: 5, curHp: 5 } });
  place(state, 'player', 0, 'brine', 4, { ready: true, stats: { curAtk: 5, curHp: 7 } });
  place(state, 'player', 1, 'root', 3, { ready: true, stats: { curAtk: 3, curHp: 2 } });
  place(state, 'player', 2, 'brine', 5, { ready: true, stats: { curAtk: 6, curHp: 6 } });
  setHand(state, 'player', [['ember', 2], ['gale', 3], ['brine', 1], ['root', 4], ['ember', 6], ['gale', 2]]);
  setHand(state, 'enemy', [['ember', 4], ['root', 3], ['ember', 2], ['brine', 5], ['gale', 3]]);
  state.stats.combos = 5; state.floods = 2; state.flips = 4;
  state.selectedHand = 2;
  log(state, '🌊 Tide 5/6 — one more card played and THE FLOOD flips every drowned card!');
  log(state, '⚔ Mara Kilnwick strikes for 7 in PORT — your Brine wall holds.');
  log(state, '✦ COMBO Mangrove — heal 3. Your Root card is drowning (❤2)…');
  state.intent = '⚠ INTENT: Mara will strike for 16 next turn — but the flood comes first if anyone plays!';
  state.shotBanner = '🌊 FLOOD IN 1 PLAY — drowned cards change sides!';
  return 'cover';
}
