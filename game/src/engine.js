// engine.js — TIDEHAND's rules core: turns, shells, playing cards, lane combat,
// suit chains, combo triggers, and THE FLOOD — every card played raises the tide,
// and when it tops out, drowned cards (3 HP or less, unless Anchored) flip to the
// other side while sturdier cards take splash. No DOM here; render.js draws state.

import {
  TIDE_MAX, DROWN_HP, FLOOD_SPLASH, LEVEE_COST, LEVEE_DROP,
  HAND_MAX, ENERGY_MAX, PLAYER_MAX_HP, LANES,
} from './config.js';
import { draftDeck } from './card-pool.js';
import { CAPTAINS } from './captains.js';
import { satisfiedCombos } from './combos.js';
import { makeRng } from './random.js';

export function createGame(seed) {
  return {
    seed, rng: makeRng(seed),
    screen: 'title', // title | battle | matchwin | win | loss
    captainIdx: 0, turn: 0, tide: 0, score: 0, wins: 0, floods: 0, flips: 0,
    player: freshSide(PLAYER_MAX_HP), enemy: freshSide(16),
    board: { player: [null, null, null], enemy: [null, null, null] },
    selectedHand: -1, selectedLane: -1, busy: false, help: false, paused: false,
    log: [], firedCombos: new Set(), intent: '', lastCombo: '', fx: [],
    stats: { played: 0, kills: 0, damage: 0, combos: 0 },
  };
}

function freshSide(hp) {
  return { hp, maxHp: hp, energy: 0, maxEnergy: 0, hand: [], deck: [], discard: 0 };
}
export const other = (side) => (side === 'player' ? 'enemy' : 'player');
export const captainOf = (state) => CAPTAINS[state.captainIdx];

export function startMatch(state, captainIdx) {
  const cap = CAPTAINS[captainIdx];
  state.captainIdx = captainIdx;
  state.screen = 'battle';
  state.turn = 0;
  state.tide = captainIdx === 3 ? 3 : captainIdx === 11 ? 2 : 0;
  state.board = { player: [null, null, null], enemy: [null, null, null] };
  state.firedCombos = new Set();
  state.selectedHand = -1; state.selectedLane = -1; state.busy = false;
  const keepHp = state.player.hp > 0 ? Math.min(PLAYER_MAX_HP, state.player.hp + 6) : PLAYER_MAX_HP;
  state.player = freshSide(PLAYER_MAX_HP);
  state.player.hp = captainIdx === 0 ? PLAYER_MAX_HP : keepHp;
  state.enemy = freshSide(cap.hp);
  state.player.deck = draftDeck(state.rng, null, captainIdx);
  state.enemy.deck = draftDeck(state.rng, cap.suit, captainIdx, 0.3 + captainIdx * 0.03);
  drawCards(state, 'player', 6);
  drawCards(state, 'enemy', 4);
  log(state, cap.name + ' — ' + cap.title + '. "' + cap.taunt + '"');
  if (cap.rule) log(state, '⚠ ' + cap.rule);
  beginTurn(state, 'player');
}

export function log(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
}

export function drawCards(state, side, n) {
  const s = state[side];
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { s.hp -= 1; log(state, (side === 'player' ? 'You are' : 'Rival is') + ' out of cards — fatigue!'); continue; }
    if (s.hand.length < HAND_MAX) s.hand.push(s.deck.pop());
  }
}

export function beginTurn(state, side) {
  const s = state[side];
  if (side === 'player') state.turn++;
  const bossBonus = side === 'enemy' && state.captainIdx >= 7 ? 1 : 0;
  s.maxEnergy = Math.min(ENERGY_MAX + bossBonus, s.maxEnergy + 1 + (state.turn === 1 && side === 'player' ? 2 : 0));
  if (state.turn === 1 && side === 'enemy') s.maxEnergy = Math.max(s.maxEnergy, 3);
  s.energy = s.maxEnergy;
  for (const card of state.board[side]) if (card) { card.ready = true; card.justPlayed = false; }
  drawCards(state, side, 1);
}

export function canPlay(state, side, handIdx, lane) {
  const card = state[side].hand[handIdx];
  return !!card && state.board[side][lane] === null && state[side].energy >= card.cost;
}

export function playCard(state, side, handIdx, lane) {
  if (!canPlay(state, side, handIdx, lane)) return false;
  const s = state[side];
  const [card] = s.hand.splice(handIdx, 1);
  s.energy -= card.cost;
  card.justPlayed = true;
  card.ready = card.keyword === 'swift';
  card.flipped = false;
  state.board[side][lane] = card;
  if (side === 'player') state.stats.played++;
  const who = side === 'player' ? 'You play' : captainOf(state).name.split(' ')[0] + ' plays';
  log(state, who + ' ' + card.name + ' (' + card.curAtk + '/' + card.curHp + ') → ' + LANES[lane].name);
  state.fx.push({ type: 'play', uid: card.uid });
  // Suit chain: matching a suit already on your board pumps the newcomer.
  const chain = state.board[side].filter((c, i) => c && i !== lane && c.suit === card.suit).length;
  if (chain > 0) {
    card.curAtk += chain; card.curHp += chain;
    log(state, '⛓ Suit chain x' + (chain + 1) + ': ' + card.name + ' +' + chain + '/+' + chain);
    state.fx.push({ type: 'float', uid: card.uid, text: '⛓ +' + chain + '/+' + chain, cls: 'buff' });
  }
  applyOnPlay(state, side, card, lane);
  if (side === 'player') checkCombos(state);
  raiseTide(state, 1);
  cleanup(state);
  return true;
}

function applyOnPlay(state, side, card, lane) {
  const foe = other(side);
  if (card.keyword === 'splash') {
    const target = state.board[foe][lane];
    if (target) hurtCard(state, foe, lane, 1, card);
  } else if (card.keyword === 'mend') {
    state[side].hp = Math.min(state[side].maxHp, state[side].hp + 2);
    state.fx.push({ type: 'float', side, text: '+2 ❤', cls: 'heal' });
  } else if (card.keyword === 'surge') {
    state[side].energy += 1;
  } else if (card.keyword === 'draw') {
    drawCards(state, side, 1);
  }
}

export function checkCombos(state) {
  for (const combo of satisfiedCombos(state.board.player)) {
    if (state.firedCombos.has(combo.id)) continue;
    state.firedCombos.add(combo.id);
    state.stats.combos++;
    state.score += 40;
    state.lastCombo = combo.name;
    log(state, '✦ COMBO ' + combo.name + ' — ' + combo.effect.text + '!');
    state.fx.push({ type: 'combo', text: '✦ ' + combo.name + ' — ' + combo.effect.text });
    const kind = combo.effect.kind;
    if (kind === 'draw') drawCards(state, 'player', 1);
    else if (kind === 'heal') state.player.hp = Math.min(state.player.maxHp, state.player.hp + 3);
    else if (kind === 'burn') damageCaptain(state, 'enemy', 2);
    else if (kind === 'shell') state.player.energy += 1;
    else if (kind === 'levee') state.tide = Math.max(0, state.tide - LEVEE_DROP);
    else if (kind === 'rally') for (const c of state.board.player) if (c) c.curAtk += 1;
  }
}

export function raiseTide(state, amount) {
  state.tide += amount;
  if (state.tide >= TIDE_MAX) resolveFlood(state);
}

// THE FLOOD: drowned cards change sides; the sturdy take splash and hold dry ground.
export function resolveFlood(state) {
  state.tide = 0;
  state.floods++;
  const splash = state.captainIdx === 7 ? FLOOD_SPLASH + 1 : FLOOD_SPLASH;
  const drowns = (c) => c && c.keyword !== 'anchor' && c.curHp <= DROWN_HP;
  let flipped = 0;
  for (let lane = 0; lane < 3; lane++) {
    const p = state.board.player[lane];
    const e = state.board.enemy[lane];
    if (drowns(p) || drowns(e)) {
      state.board.player[lane] = e;
      state.board.enemy[lane] = p;
      for (const c of [p, e]) if (c && drowns(c)) { c.flipped = true; flipped++; if (state.captainIdx === 11) c.curAtk += 2; }
      if (p && !drowns(p)) p.flipped = false;
      if (e && !drowns(e)) e.flipped = false;
    }
  }
  for (const side of ['player', 'enemy']) {
    for (let lane = 0; lane < 3; lane++) {
      const c = state.board[side][lane];
      if (c && !c.flipped && c.keyword !== 'anchor' && c.curHp > DROWN_HP) hurtCard(state, side, lane, splash, null);
    }
  }
  state.flips += flipped;
  if (flipped) state.score += flipped * 25;
  log(state, '🌊 THE FLOOD! ' + flipped + ' drowned card(s) changed sides; the sturdy took ' + splash + ' splash.');
  state.fx.push({ type: 'flood', flipped });
  cleanup(state);
}

export function raiseLevee(state, side) {
  const s = state[side];
  if (s.energy < LEVEE_COST || state.tide === 0) return false;
  s.energy -= LEVEE_COST;
  state.tide = Math.max(0, state.tide - LEVEE_DROP);
  log(state, (side === 'player' ? 'You raise' : 'Rival raises') + ' the levee — tide falls to ' + state.tide + '/' + TIDE_MAX + '.');
  state.fx.push({ type: 'levee' });
  return true;
}

export function guardLane(state, side) {
  return state.board[side].findIndex((c) => c && c.keyword === 'guard');
}

// Attack from a lane: target is an enemy lane index, or -1 for the captain's face.
export function attackWith(state, side, lane, target) {
  const foe = other(side);
  const attacker = state.board[side][lane];
  if (!attacker || !attacker.ready) return false;
  const guard = guardLane(state, foe);
  if (guard >= 0 && target !== guard) { log(state, '🛡 A Guard blocks — attack it first!'); return false; }
  if (target === -1 && state.board[foe][lane]) target = lane; // lane blocked: fight the blocker
  attacker.ready = false;
  if (target === -1) {
    damageCaptain(state, foe, attacker.curAtk);
    log(state, '⚔ ' + attacker.name + ' strikes ' + (foe === 'enemy' ? captainOf(state).name : 'you') + ' for ' + attacker.curAtk + '!');
    state.fx.push({ type: 'hit', side: foe, text: '-' + attacker.curAtk });
  } else {
    const defender = state.board[foe][target];
    if (!defender) return false;
    log(state, '⚔ ' + attacker.name + ' (' + attacker.curAtk + ') vs ' + defender.name + ' (' + defender.curAtk + ') in ' + LANES[target].name);
    hurtCard(state, foe, target, attacker.curAtk, attacker);
    hurtCard(state, side, lane, defender.curAtk, defender);
    state.fx.push({ type: 'clash', uid: defender.uid, text: '-' + attacker.curAtk });
  }
  cleanup(state);
  return true;
}

export function hurtCard(state, side, lane, amount, source) {
  const card = state.board[side][lane];
  if (!card || amount <= 0) return;
  card.curHp -= amount;
  if (source && source.keyword === 'venom' && card.curHp > 0) {
    card.curHp = 0;
    log(state, '☠ Venom! ' + card.name + ' is destroyed.');
  }
}

export function damageCaptain(state, side, amount) {
  state[side].hp -= amount;
  if (side === 'enemy') { state.score += amount * 10; state.stats.damage += amount; }
}

export function cleanup(state) {
  for (const side of ['player', 'enemy']) {
    for (let lane = 0; lane < 3; lane++) {
      const card = state.board[side][lane];
      if (card && card.curHp <= 0) {
        state.board[side][lane] = null;
        state[side].discard++;
        log(state, '💀 ' + card.name + ' goes under.');
        state.fx.push({ type: 'death', uid: card.uid, name: card.name });
        if (side === 'enemy') { state.stats.kills++; state.score += 30; }
      }
    }
  }
  checkEnd(state);
}

export function checkEnd(state) {
  if (state.screen !== 'battle') return;
  if (state.enemy.hp <= 0) {
    state.wins++;
    state.score += 200 + state.player.hp * 5;
    state.screen = state.captainIdx >= CAPTAINS.length - 1 ? 'win' : 'matchwin';
    state.fx.push({ type: state.screen === 'win' ? 'win' : 'matchwin' });
  } else if (state.player.hp <= 0) {
    state.screen = 'loss';
    state.fx.push({ type: 'loss' });
  }
}
