// effects.js — the feel layer: floating damage numbers, screen shake, the flood
// wave that sweeps the table, combo banners and the victory confetti flourish.
// Pure DOM/CSS animation; the engine calls these and never waits on them.

let layer = null;
export function initEffects(el) { layer = el; }

export function floatText(x, y, text, cls = 'dmg') {
  if (!layer) return;
  const el = document.createElement('div');
  el.className = 'floater ' + cls;
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

export function floatOver(element, text, cls = 'dmg') {
  if (!element || !layer) return;
  const a = element.getBoundingClientRect();
  const b = layer.getBoundingClientRect();
  const scale = b.width / 1280 || 1;
  floatText((a.left - b.left + a.width / 2) / scale, (a.top - b.top) / scale, text, cls);
}

export function shake(stage, big = false) {
  if (!stage) return;
  stage.classList.remove('shake', 'shake-big');
  void stage.offsetWidth;
  stage.classList.add(big ? 'shake-big' : 'shake');
  setTimeout(() => stage.classList.remove('shake', 'shake-big'), 550);
}

export function floodSweep(stage) {
  if (!stage) return;
  const wave = document.createElement('div');
  wave.className = 'flood-wave';
  wave.innerHTML = '<div class="flood-label">🌊 THE FLOOD — drowned cards change sides! 🌊</div>';
  stage.appendChild(wave);
  setTimeout(() => wave.remove(), 2100);
}

export function banner(stage, text, cls = '') {
  if (!stage) return;
  const el = document.createElement('div');
  el.className = 'combo-banner ' + cls;
  el.textContent = text;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}

export function confetti(stage, count = 90) {
  if (!stage) return;
  const colors = ['#1fb6d9', '#ff7a2f', '#43c465', '#b07fe8', '#ffd23f', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('div');
    bit.className = 'confetti';
    bit.style.left = (Math.random() * 100) + '%';
    bit.style.background = colors[i % colors.length];
    bit.style.animationDelay = (Math.random() * 0.7) + 's';
    bit.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
    stage.appendChild(bit);
    setTimeout(() => bit.remove(), 3600);
  }
}
