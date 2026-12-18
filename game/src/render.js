// render.js — draws the whole table from state: captain portraits, the opponent's
// hand of card-backs, both boards across the three lanes, the tide gauge, your
// fanned hand, event log, and the title / help / victory / defeat screens.
// Cards are DOM so values stay big and legible at thumbnail size.

import { SUITS, LANES, KEYWORDS, TIDE_MAX, DROWN_HP, LEVEE_COST, GAME_NAME, TAGLINE } from './config.js';
import { POOL_COUNT } from './card-pool.js';
import { CAPTAINS, CAPTAIN_COUNT, BOSS_COUNT } from './captains.js';
import { COMBO_COUNT } from './combos.js';
import { captainOf } from './engine.js';

export const COUNTS_LINE = POOL_COUNT + ' cards · 4 suits · ' + COMBO_COUNT + ' combos · ' +
  CAPTAIN_COUNT + ' rival captains · ' + BOSS_COUNT + ' bosses';

function suitArt(card) {
  const s = SUITS[card.suit];
  const v = card.artSeed % 3;
  const moonX = 22 + (card.artSeed % 55);
  const shapes = {
    wave: '<path d="M0 52 Q 16 34 32 52 T 64 52 T 96 52 V78 H0 Z" fill="' + s.color + '" opacity=".85"/>' +
      '<path d="M0 64 Q 16 48 32 64 T 64 64 T 96 64 V78 H0 Z" fill="' + s.deep + '"/>' +
      '<path d="M14 44 q8-12 18-4 q-10 2-12 10 q-6-2-6-6Z" fill="#fff" opacity=".9"/>',
    flame: '<path d="M48 6 C60 26 74 34 70 54 C67 70 56 76 48 76 C38 76 27 68 27 52 C27 38 40 30 48 6Z" fill="' + s.color + '"/>' +
      '<path d="M48 34 C55 44 60 48 58 59 C56 68 51 71 48 71 C43 71 38 66 39 57 C40 48 45 43 48 34Z" fill="#ffd23f"/>',
    leaf: '<path d="M48 6 C72 20 78 48 62 66 C48 80 28 76 20 60 C12 42 26 16 48 6Z" fill="' + s.color + '"/>' +
      '<path d="M30 68 C40 48 52 30 66 16" stroke="' + s.deep + '" stroke-width="4" fill="none" stroke-linecap="round"/>',
    spiral: '<circle cx="48" cy="40" r="30" fill="none" stroke="' + s.color + '" stroke-width="7"/>' +
      '<circle cx="48" cy="40" r="18" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>' +
      '<circle cx="48" cy="40" r="7" fill="' + s.color + '"/>',
  };
  return '<svg class="card-art" viewBox="0 0 96 78" aria-hidden="true">' +
    '<circle cx="' + moonX + '" cy="16" r="8" fill="#fff7d6" opacity=".95"/>' +
    '<path d="M0 78 L26 ' + (44 + v * 6) + ' L52 78 L74 ' + (50 + v * 4) + ' L96 78 Z" fill="#0b2233" opacity=".55"/>' +
    shapes[s.shape] + '</svg>';
}

export function portraitSVG(cap, size = 64) {
  const suit = SUITS[cap.suit];
  return '<svg class="portrait" width="' + size + '" height="' + size + '" viewBox="0 0 80 80" aria-hidden="true">' +
    '<circle cx="40" cy="40" r="38" fill="' + suit.deep + '"/>' +
    '<circle cx="40" cy="40" r="34" fill="' + suit.color + '" opacity=".35"/>' +
    '<ellipse cx="40" cy="46" rx="17" ry="19" fill="' + cap.skin + '"/>' +
    '<path d="M22 40 Q24 20 40 19 Q56 20 58 40 L52 34 Q40 27 28 34 Z" fill="' + cap.hair + '"/>' +
    '<path d="M16 30 Q40 12 64 30 L60 36 Q40 24 20 36 Z" fill="' + cap.hat + '"/>' +
    '<circle cx="33" cy="45" r="2.6" fill="#14202b"/><circle cx="47" cy="45" r="2.6" fill="#14202b"/>' +
    '<path d="M34 57 Q40 61 46 57" stroke="#14202b" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M24 80 Q40 62 56 80 Z" fill="' + cap.hat + '"/>' +
    '<text x="40" y="77" text-anchor="middle" font-size="13" fill="#fff">' + suit.glyph + '</text></svg>';
}

export function cardHTML(card, opts = {}) {
  const s = SUITS[card.suit];
  const drowns = card.curHp <= DROWN_HP && card.keyword !== 'anchor';
  const hurt = card.curHp < card.hp;
  const classes = ['card', 'suit-' + card.suit, 'rarity-' + card.rarity,
    opts.selected ? 'selected' : '', opts.playable ? 'playable' : '',
    opts.dim ? 'dim' : '', opts.ready ? 'ready' : '', card.flipped ? 'flipped' : '',
    drowns && opts.onBoard ? 'drowning' : ''].join(' ');
  const attrs = opts.attrs || '';
  return '<div class="' + classes + '" data-uid="' + card.uid + '" ' + attrs + ' title="' +
    card.name + ' ' + card.epithet + ' — ' + KEYWORDS[card.keyword].text + '">' +
    '<div class="card-top"><span class="cost" title="Shell cost">' + card.cost + '</span>' +
    '<span class="card-name">' + card.name + '</span>' +
    '<span class="suit-badge" style="background:' + s.color + '">' + s.glyph + '</span></div>' +
    suitArt(card) +
    '<div class="card-epithet">' + card.epithet + '</div>' +
    '<div class="keyword" style="background:' + s.deep + '">' + KEYWORDS[card.keyword].name + '</div>' +
    (drowns && opts.onBoard ? '<div class="drown-tag">💧 DROWNS IN FLOOD</div>' : '') +
    '<div class="card-stats"><span class="atk">⚔ ' + card.curAtk + '</span>' +
    '<span class="hp' + (hurt ? ' hurt' : '') + '">❤ ' + card.curHp + '</span></div></div>';
}

function slotHTML(state, side, lane) {
  const card = state.board[side][lane];
  if (!card) {
    const canDrop = side === 'player' && state.selectedHand >= 0;
    return '<div class="slot empty' + (canDrop ? ' drop-ok' : '') + '" data-action="lane" data-lane="' + lane + '">' +
      '<div class="slot-lane">' + LANES[lane].name + '</div><div class="slot-hint">' +
      (canDrop ? '▼ play here' : LANES[lane].hint) + '</div></div>';
  }
  const isTarget = side === 'enemy';
  return '<div class="slot filled">' + cardHTML(card, {
    onBoard: true,
    ready: side === 'player' && card.ready,
    selected: side === 'player' && state.selectedLane === lane,
    attrs: 'data-action="' + (isTarget ? 'enemy-card' : 'my-card') + '" data-lane="' + lane + '"',
  }) + '</div>';
}

function hpBar(side) {
  const pct = Math.max(0, Math.min(100, (side.hp / side.maxHp) * 100));
  return '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div>' +
    '<span>❤ ' + Math.max(0, side.hp) + ' / ' + side.maxHp + '</span></div>';
}

function shellsHTML(side) {
  let out = '';
  for (let i = 0; i < Math.max(side.maxEnergy, side.energy); i++) {
    out += '<span class="shell' + (i < side.energy ? ' full' : '') + '">◉</span>';
  }
  return '<div class="shells" title="Shells (energy)">' + out + '<b>' + side.energy + '</b></div>';
}

function battleHTML(state, muted) {
  const cap = captainOf(state);
  const enemyBacks = state.enemy.hand.map((_, i) =>
    '<div class="card-back" style="transform:rotate(' + ((i - (state.enemy.hand.length - 1) / 2) * 5) + 'deg)">≈</div>').join('');
  const hand = state.player.hand.map((card, i) => {
    const playable = card.cost <= state.player.energy && state.screen === 'battle' && !state.busy;
    const rot = (i - (state.player.hand.length - 1) / 2) * 3.2;
    const overlap = state.player.hand.length > 6 ? -21 : -7;
    return '<div class="hand-wrap" style="transform:rotate(' + rot + 'deg);margin:0 ' + overlap + 'px">' + cardHTML(card, {
      playable, dim: !playable, selected: state.selectedHand === i,
      attrs: 'data-action="hand" data-idx="' + i + '"',
    }) + '<div class="key-hint">' + (i + 1) + '</div></div>';
  }).join('');
  const tidePct = (state.tide / TIDE_MAX) * 100;
  const floodSoon = state.tide >= TIDE_MAX - 2;
  return '' +
  '<header id="topbar">' +
    '<div class="captain enemy-cap" data-action="enemy-face" title="Attack the captain (open lanes only)">' +
      portraitSVG(cap, 58) + '<div class="cap-text"><div class="cap-name">' + cap.name +
      (cap.boss ? ' <span class="boss-tag">BOSS</span>' : '') + '</div><div class="cap-title">' + cap.title + '</div>' +
      hpBar(state.enemy) + '</div></div>' +
    '<div id="intent">' + state.intent + '</div>' +
    '<div id="scorebox"><div>SCORE <b>' + state.score + '</b></div><div>Rival ' + (state.captainIdx + 1) + '/' + CAPTAIN_COUNT +
      ' · Wins ' + state.wins + ' · Turn ' + state.turn + '</div>' +
      '<div class="top-btns"><button data-action="help">? Help (H)</button>' +
      '<button data-action="mute">' + (muted ? '🔇 Sound' : '🔊 Sound') + '</button></div></div>' +
  '</header>' +
  '<main id="mid">' +
    '<aside id="left-rail"><h3>⚓ Captain\'s Log</h3><ul id="log">' +
      state.log.map((line) => '<li>' + line + '</li>').join('') + '</ul>' +
      '<div class="rail-stat">✦ Combos fired: <b>' + state.stats.combos + '</b> / ' + COMBO_COUNT + '</div>' +
      '<div class="rail-stat">🌊 Floods: <b>' + state.floods + '</b> · Flips: <b>' + state.flips + '</b></div>' +
      '<div class="rail-stat">▦ Your deck: <b>' + state.player.deck.length + '</b> · Rival deck: <b>' + state.enemy.deck.length + '</b></div>' +
    '</aside>' +
    '<section id="table">' +
      '<div id="enemy-hand"><span class="hand-label">Rival hand</span>' + enemyBacks + '</div>' +
      '<div class="board-row enemy-row">' + [0, 1, 2].map((l) => slotHTML(state, 'enemy', l)).join('') + '</div>' +
      '<div id="lane-divider">' + LANES.map((l) => '<span>' + l.name + '</span>').join('') +
        '<em>— every card played raises the tide —</em></div>' +
      '<div class="board-row player-row">' + [0, 1, 2].map((l) => slotHTML(state, 'player', l)).join('') + '</div>' +
    '</section>' +
    '<aside id="right-rail"><h3>🌊 THE TIDE</h3>' +
      '<div id="tide-gauge"><div id="tide-fill" style="height:' + tidePct + '%"></div>' +
      '<div id="tide-num">' + state.tide + '/' + TIDE_MAX + '</div></div>' +
      '<div class="tide-pips">' + Array.from({ length: TIDE_MAX }, (_, i) =>
        '<span class="pip' + (i < state.tide ? ' on' : '') + '">💧</span>').join('') + '</div>' +
      (floodSoon ? '<div class="flood-warn">⚠ FLOOD IN ' + (TIDE_MAX - state.tide) + ' PLAY' + (TIDE_MAX - state.tide > 1 ? 'S' : '') +
        '!<br>Cards at ❤' + DROWN_HP + ' or less flip sides!</div>' : '<div class="tide-note">At ' + TIDE_MAX +
        ', drowned cards (❤≤' + DROWN_HP + ') change sides. Sturdy cards take splash.</div>') +
      '<button id="levee-btn" data-action="levee" ' + (state.player.energy < LEVEE_COST || state.tide === 0 || state.busy ? 'disabled' : '') +
        '>🧱 Raise Levee (' + LEVEE_COST + ' shells, tide −2) [L]</button>' +
    '</aside>' +
  '</main>' +
  '<footer id="bottombar">' +
    '<div class="captain player-cap">' + portraitSVG({ name: 'You', suit: 'brine', skin: '#f2c79b', hair: '#14202b', hat: '#ffd23f' }, 58) +
      '<div class="cap-text"><div class="cap-name">YOU, Tide Captain</div>' + hpBar(state.player) + shellsHTML(state.player) + '</div></div>' +
    '<div id="hand">' + hand + '</div>' +
    '<div id="actions"><button id="attack-all" data-action="attack-all" ' + (state.busy ? 'disabled' : '') + '>⚔ Attack All</button>' +
      '<button id="end-turn" data-action="end-turn" ' + (state.busy ? 'disabled' : '') + '>End Turn ▶<small>Space</small></button></div>' +
  '</footer>';
}

function titleHTML() {
  const suitLegend = Object.values(SUITS).map((s) =>
    '<span class="legend" style="background:' + s.deep + '"><i style="background:' + s.color + '">' + s.glyph + '</i>' + s.name + '</span>').join('');
  const roster = CAPTAINS.map((c, i) => '<span class="roster' + (c.boss ? ' boss' : '') + '">' + (i + 1) + '. ' + c.name + '</span>').join('');
  return '<div class="overlay title-screen"><div class="title-waves">≈ ≈ ≈</div>' +
    '<h1 class="game-title">' + GAME_NAME + '</h1>' +
    '<p class="tagline">' + TAGLINE + '</p>' +
    '<div class="counts">' + COUNTS_LINE + '</div>' +
    '<div class="howto"><div><b>1 · PLAY</b><span>Click a card, click a lane. Shells 🐚 pay costs. Same-suit chains pump +1/+1.</span></div>' +
    '<div><b>2 · FIGHT</b><span>Ready cards ⚔ attack across their lane, or the captain if it is open.</span></div>' +
    '<div><b>3 · FLOOD</b><span>Every card played raises the tide. At ' + TIDE_MAX + '/ ' + TIDE_MAX +
    ' drowned cards (❤≤' + DROWN_HP + ') <b>change sides</b> — time it, or raise a levee.</span></div>' +
    '<div><b>4 · COMBO</b><span>' + COMBO_COUNT + ' combos: chains, straights, Steam Veil, Twin Fangs… Read the rival\'s INTENT and counter it.</span></div></div>' +
    '<div class="legend-row">' + suitLegend + '</div>' +
    '<button class="big-btn" data-action="start">⚓ SET SAIL — Fight ' + CAPTAINS[0].name + '</button>' +
    '<div class="roster-row">' + roster + '</div>' +
    '<p class="keys">Keys: 1–7 select card · Enter play/attack · A attack all · Space end turn · L levee · H help · P pause · M mute</p></div>';
}

function helpHTML() {
  return '<div class="overlay help-screen"><h2>How ' + GAME_NAME + ' works</h2>' +
    '<div class="help-cols"><div><h3>The flood is the weapon</h3><p>Every card either captain plays raises the tide by 1. ' +
    'When it reaches ' + TIDE_MAX + ', THE FLOOD hits: every card at ❤' + DROWN_HP + ' or less <b>drowns and flips to the other side</b> ' +
    '(swapping lanes with whatever it meets), while sturdier cards take 2 splash. Anchors never flip. ' +
    'Play cheap cards to trigger the flood when the rival board is weak — or spend ' + LEVEE_COST + ' shells on a levee to push the tide back.</p>' +
    '<h3>Combat</h3><p>Cards attack across their lane (PORT / REEF / SHOAL) and take damage back. An open lane hits the captain. ' +
    'Guards must be attacked first. Swift cards attack the turn they land; others ready next turn.</p></div>' +
    '<div><h3>Combos (' + COMBO_COUNT + ')</h3><p>Suit chains, full-suit boards, cross-suit pairs like Steam Veil and Mangrove, ' +
    'cost straights, Twin Fangs, Anchor and Sail… Each fires once per match for a bonus and +40 score.</p>' +
    '<h3>Keywords</h3><p>' + Object.values(KEYWORDS).map((k) => '<b>' + k.name + '</b> — ' + k.text).join('<br>') + '</p>' +
    '<h3>Campaign</h3><p>Beat ' + CAPTAIN_COUNT + ' captains (' + BOSS_COUNT + ' bosses). You heal 6 between rivals. ' +
    'The INTENT banner tells you what the rival plans — counter it.</p></div></div>' +
    '<button class="big-btn" data-action="close-help">Back to the table</button></div>';
}

function statsHTML(state) {
  return '<div class="end-stats"><span>SCORE <b>' + state.score + '</b></span><span>Captains beaten <b>' + state.wins + '/' + CAPTAIN_COUNT +
    '</b></span><span>Combos <b>' + state.stats.combos + '</b></span><span>Floods <b>' + state.floods + '</b></span>' +
    '<span>Cards flipped <b>' + state.flips + '</b></span><span>Kills <b>' + state.stats.kills + '</b></span></div>';
}

function endHTML(state) {
  if (state.screen === 'matchwin') {
    const next = CAPTAINS[state.captainIdx + 1];
    return '<div class="overlay end-screen win"><div class="end-emoji">🏆</div><h2>' + captainOf(state).name + ' GOES UNDER!</h2>' +
      '<p>You hold the dry ground. Heal +6. Next rival: <b>' + next.name + '</b> — ' + next.title + (next.boss ? ' (BOSS!)' : '') + '</p>' +
      statsHTML(state) + '<button class="big-btn" data-action="next">⚓ Sail on to ' + next.name + '</button></div>';
  }
  if (state.screen === 'win') {
    return '<div class="overlay end-screen win"><div class="end-emoji">👑🌊🏆</div><h2>VICTORY — THE TIDE OBEYS YOU</h2>' +
      '<p>All ' + CAPTAIN_COUNT + ' captains drowned, flipped or fled. The flooded coast is yours, Tide Captain.</p>' + statsHTML(state) +
      '<div class="endings"><div class="ending unlocked"><b>🏆 ENDING: VICTORY</b><span>You hold the dry ground forever.</span></div>' +
      '<div class="ending"><b>💀 ENDING: THE TIDE TAKES YOU</b><span>Lose all ❤ and this screen claims you — your crew flips, the bell tolls.</span></div></div>' +
      '<button class="big-btn" data-action="restart">↻ Play again</button></div>';
  }
  return '<div class="overlay end-screen loss"><div class="end-emoji">💀🌊</div><h2>DEFEAT — THE TIDE TAKES YOU</h2>' +
    '<p>' + captainOf(state).name + ' holds the dry ground, and your drowned crew now fights for them. The bell tolls under the water.</p>' +
    statsHTML(state) +
    '<div class="endings"><div class="ending unlocked"><b>💀 ENDING: THE TIDE TAKES YOU</b><span>This screen. It happens to every captain once.</span></div>' +
    '<div class="ending"><b>🏆 ENDING: VICTORY</b><span>Beat all ' + CAPTAIN_COUNT + ' captains to unlock.</span></div></div>' +
    '<button class="big-btn" data-action="retry">↻ Retry ' + captainOf(state).name + '</button>' +
    '<button class="big-btn alt" data-action="restart">New campaign</button></div>';
}

export function render(state, root, muted) {
  let html = battleHTML(state, muted);
  if (state.screen === 'title') html += titleHTML();
  else if (state.screen === 'matchwin' || state.screen === 'win' || state.screen === 'loss') html += endHTML(state);
  if (state.help) html += helpHTML();
  if (state.paused) html += '<div class="overlay pause-screen"><h2>⏸ Paused</h2><p>The tide waits for no one. Well, just this once.</p>' +
    '<button class="big-btn" data-action="pause">Resume</button></div>';
  root.innerHTML = html;
}
