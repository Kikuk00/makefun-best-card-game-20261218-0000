// ai.js — the rival captain's brain, and the intent telegraph that makes it
// readable: at the start of your turn the captain declares what is coming
// (a strike, a big play, a levee), so you can counter it — block the lane,
// raise your own levee, or trigger the flood first and steal the crew.

import { LANES, TIDE_MAX, DROWN_HP, LEVEE_COST } from './config.js';
import { playCard, attackWith, raiseLevee, guardLane, captainOf } from './engine.js';

// What the captain is about to do, shown to the player as a banner.
export function telegraphIntent(state) {
  const cap = captainOf(state);
  const ready = state.board.enemy.filter((c) => c && c.ready);
  const strike = ready.reduce((sum, c) => sum + c.curAtk, 0);
  const nextEnergy = Math.min(7, state.enemy.maxEnergy + 1);
  const bigPlay = state.enemy.hand.filter((c) => c.cost <= nextEnergy).sort((a, b) => b.cost - a.cost)[0];
  const floodRisk = state.tide >= TIDE_MAX - 2;
  if (floodRisk && state.board.enemy.some((c) => c && c.curHp <= DROWN_HP && c.keyword !== 'anchor')) {
    return '⚠ INTENT: ' + cap.name.split(' ')[0] + ' fears the flood (' + state.tide + '/' + TIDE_MAX + ') — expect a levee or a desperate play!';
  }
  if (strike >= 5) return '⚔ INTENT: ' + cap.name.split(' ')[0] + ' will strike for ' + strike + ' next turn — block a lane or raise the levee!';
  if (bigPlay && bigPlay.cost >= 4) return '◆ INTENT: a ' + bigPlay.cost + '-shell ' + bigPlay.suit + ' card is coming (' + bigPlay.atk + '/' + bigPlay.hp + ') — save a counter!';
  if (strike > 0) return '⚔ INTENT: ' + cap.name.split(' ')[0] + ' probes for ' + strike + ' damage. The tide is at ' + state.tide + '/' + TIDE_MAX + '.';
  return '🌊 INTENT: ' + cap.name.split(' ')[0] + ' watches the tide (' + state.tide + '/' + TIDE_MAX + '). Every card played raises it.';
}

// One AI decision step; main.js calls these on a timer so the turn animates.
// Returns a label for what happened, or null when the captain is done.
export function aiStep(state) {
  if (state.screen !== 'battle') return null;
  const enemy = state.enemy;
  // Save its own drowning crew from flipping if the flood is one play away.
  const ownDrowning = state.board.enemy.some((c) => c && c.curHp <= DROWN_HP && c.keyword !== 'anchor' && c.curAtk >= 3);
  if (state.tide >= TIDE_MAX - 1 && ownDrowning && enemy.energy >= LEVEE_COST && state.rng() < 0.8) {
    if (raiseLevee(state, 'enemy')) return 'levee';
  }
  // Play the best affordable card into the lane where it matters most.
  const affordable = enemy.hand
    .map((card, idx) => ({ card, idx }))
    .filter(({ card }) => card.cost <= enemy.energy)
    .sort((a, b) => (b.card.atk + b.card.hp) - (a.card.atk + a.card.hp));
  const emptyLanes = [0, 1, 2].filter((lane) => !state.board.enemy[lane]);
  if (affordable.length && emptyLanes.length) {
    const { idx } = affordable[0];
    const lane = pickLane(state, enemy.hand[idx], emptyLanes);
    if (playCard(state, 'enemy', idx, lane)) return 'play';
  }
  // Attack: favourable trades first, otherwise go for the face.
  for (let lane = 0; lane < 3; lane++) {
    const attacker = state.board.enemy[lane];
    if (!attacker || !attacker.ready) continue;
    const guard = guardLane(state, 'player');
    if (guard >= 0) { attackWith(state, 'enemy', lane, guard); return 'attack'; }
    const blocker = state.board.player[lane];
    if (!blocker) { attackWith(state, 'enemy', lane, -1); return 'attack'; }
    const kills = attacker.curAtk >= blocker.curHp;
    const survives = blocker.curAtk < attacker.curHp;
    if (kills || survives || state.player.hp <= 8 || state.rng() < 0.45) {
      attackWith(state, 'enemy', lane, lane);
      return 'attack';
    }
    attacker.ready = false; // holds back rather than trade badly
    return 'hold';
  }
  return null;
}

function pickLane(state, card, emptyLanes) {
  // Prefer an open lane facing nobody (free face damage), then a lane it can kill.
  const open = emptyLanes.find((lane) => !state.board.player[lane]);
  if (open !== undefined && card.atk >= 3) return open;
  const killable = emptyLanes.find((lane) => {
    const foe = state.board.player[lane];
    return foe && card.atk >= foe.curHp;
  });
  if (killable !== undefined) return killable;
  const chainLane = emptyLanes.find((lane) =>
    state.board.enemy.some((c) => c && c.suit === card.suit));
  return chainLane !== undefined ? chainLane : emptyLanes[Math.floor(state.rng() * emptyLanes.length)];
}

export { LANES };
