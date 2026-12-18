// main.js — boots TIDEHAND, wires engine + AI + render + input together, runs
// the rival's animated turn, translates engine events into sound and effects,
// and stages screenshot states when ?shot= is present.

import { createGame, startMatch, playCard, attackWith, raiseLevee, beginTurn, captainOf } from './engine.js';
import { aiStep, telegraphIntent } from './ai.js';
import { render } from './render.js';
import { bindInput, fitStage } from './input.js';
import { initEffects, floatOver, shake, floodSweep, banner, confetti } from './effects.js';
import { sfx, setMuted, isMuted } from './sound.js';
import { seedFromQuery } from './random.js';
import { stageShot } from './shots.js';

const stage = document.getElementById('stage');
const app = document.getElementById('app');
const fxLayer = document.getElementById('fx-layer');
initEffects(fxLayer);
fitStage(stage);

const params = new URLSearchParams(location.search);
const state = createGame(seedFromQuery());
const shot = params.get('shot');
if (shot) stageShot(state, shot);
else startMatch(state, 0), state.screen = 'title';

function draw() {
  render(state, app, isMuted());
  drainFx();
  if (state.shotBanner) {
    const el = document.createElement('div');
    el.className = 'combo-banner';
    el.style.animation = 'none';
    el.textContent = state.shotBanner;
    stage.appendChild(el);
    state.shotBanner = '';
  }
  const status = document.getElementById('status');
  if (status) status.textContent = state.intent || state.log[0] || '';
}

function drainFx() {
  const events = state.fx.splice(0);
  for (const ev of events) {
    const cardEl = ev.uid ? app.querySelector('[data-uid="' + ev.uid + '"]') : null;
    if (ev.type === 'play') { sfx.play(); if (cardEl) cardEl.classList.add('deal-in'); }
    else if (ev.type === 'float') floatOver(cardEl, ev.text, ev.cls || 'buff');
    else if (ev.type === 'clash') { sfx.hit(); shake(stage); floatOver(cardEl, ev.text); }
    else if (ev.type === 'hit') { sfx.hurt(); shake(stage, true); }
    else if (ev.type === 'death') sfx.death();
    else if (ev.type === 'combo') { sfx.combo(); banner(stage, ev.text); }
    else if (ev.type === 'flood') { sfx.flood(); floodSweep(stage); shake(stage, true); }
    else if (ev.type === 'levee') sfx.levee();
    else if (ev.type === 'matchwin') { sfx.win(); confetti(stage, 50); }
    else if (ev.type === 'win') { sfx.win(); confetti(stage, 130); }
    else if (ev.type === 'loss') sfx.lose();
  }
}

function refreshIntent() {
  state.intent = telegraphIntent(state);
}

function endPlayerTurn() {
  if (state.screen !== 'battle' || state.busy) return;
  state.selectedHand = -1; state.selectedLane = -1;
  state.busy = true;
  state.intent = '🌊 ' + captainOf(state).name + ' takes the turn…';
  draw();
  beginTurn(state, 'enemy');
  const step = () => {
    if (state.screen !== 'battle') { state.busy = false; draw(); return; }
    const did = aiStep(state);
    draw();
    if (did) setTimeout(step, 620);
    else {
      state.busy = false;
      beginTurn(state, 'player');
      refreshIntent();
      sfx.deal();
      draw();
    }
  };
  setTimeout(step, 550);
}

function attackAll() {
  if (state.screen !== 'battle' || state.busy) return;
  let swung = false;
  for (let lane = 0; lane < 3; lane++) {
    const card = state.board.player[lane];
    if (card && card.ready) swung = attackWith(state, 'player', lane, state.board.enemy[lane] ? lane : -1) || swung;
    if (state.screen !== 'battle') break;
  }
  if (!swung) banner(stage, 'No ready cards — play one, or end the turn');
  state.selectedLane = -1;
  draw();
}

const handlers = {
  action(name, data) {
    if (name === 'mute') { setMuted(!isMuted()); draw(); return; }
    if (name === 'help') { state.help = !state.help; sfx.click(); draw(); return; }
    if (name === 'close-help') { state.help = false; draw(); return; }
    if (name === 'pause') { if (state.screen === 'battle') state.paused = !state.paused; draw(); return; }
    if (state.help || state.paused) return;
    if (name === 'start') { sfx.deal(); startMatch(state, 0); refreshIntent(); draw(); return; }
    if (name === 'next') { sfx.deal(); startMatch(state, state.captainIdx + 1); refreshIntent(); draw(); return; }
    if (name === 'retry') { state.player.hp = 30; sfx.deal(); startMatch(state, state.captainIdx); refreshIntent(); draw(); return; }
    if (name === 'restart') { state.score = 0; state.wins = 0; state.floods = 0; state.flips = 0;
      state.stats = { played: 0, kills: 0, damage: 0, combos: 0 }; state.player.hp = 30;
      sfx.deal(); startMatch(state, 0); refreshIntent(); draw(); return; }
    if (state.screen !== 'battle' || state.busy) return;
    if (name === 'hand') {
      const idx = Number(data.idx);
      const card = state.player.hand[idx];
      if (!card) return;
      if (card.cost > state.player.energy) { banner(stage, 'Not enough shells 🐚 — need ' + card.cost); return; }
      state.selectedHand = state.selectedHand === idx ? -1 : idx;
      state.selectedLane = -1;
      sfx.click(); draw();
    } else if (name === 'lane') {
      const lane = Number(data.lane);
      if (state.selectedHand >= 0 && playCard(state, 'player', state.selectedHand, lane)) {
        state.selectedHand = -1; refreshIntent();
      }
      draw();
    } else if (name === 'my-card') {
      const lane = Number(data.lane);
      const card = state.board.player[lane];
      if (card && card.ready) { state.selectedLane = state.selectedLane === lane ? -1 : lane; sfx.click(); }
      else if (card) banner(stage, card.name + ' is not ready yet (Swift attacks at once)');
      draw();
    } else if (name === 'enemy-card') {
      const lane = Number(data.lane);
      if (state.selectedLane >= 0) { attackWith(state, 'player', state.selectedLane, lane); state.selectedLane = -1; refreshIntent(); }
      draw();
    } else if (name === 'enemy-face') {
      if (state.selectedLane >= 0) { attackWith(state, 'player', state.selectedLane, -1); state.selectedLane = -1; refreshIntent(); }
      draw();
    } else if (name === 'confirm') {
      if (state.selectedHand >= 0) {
        const lane = state.board.player.findIndex((c) => !c);
        if (lane >= 0 && playCard(state, 'player', state.selectedHand, lane)) { state.selectedHand = -1; refreshIntent(); }
      } else if (state.selectedLane >= 0) {
        const lane = state.selectedLane;
        attackWith(state, 'player', lane, state.board.enemy[lane] ? lane : -1);
        state.selectedLane = -1; refreshIntent();
      }
      draw();
    } else if (name === 'levee') {
      if (raiseLevee(state, 'player')) refreshIntent();
      else banner(stage, 'Levee needs 2 shells and a rising tide');
      draw();
    } else if (name === 'attack-all') attackAll();
    else if (name === 'end-turn') endPlayerTurn();
  },
};

bindInput(stage, handlers);
if (state.screen === 'battle' && !shot) refreshIntent();
if (shot && !state.intent) state.intent = telegraphIntent(state);
draw();
if (shot === 'end') confetti(stage, 70);
