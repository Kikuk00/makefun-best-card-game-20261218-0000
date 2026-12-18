// input.js — mouse and keyboard for the table: click a hand card then a lane to
// play it, click a ready card then an enemy (or the captain) to attack, number
// keys 1-7 select, Enter plays/attacks, Space ends the turn, L raises the
// levee, H help, P pause, M mute. Actions are delegated from data-action.

export function bindInput(stage, handlers) {
  stage.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    handlers.action(el.dataset.action, el.dataset, event);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '7') handlers.action('hand', { idx: String(Number(key) - 1) }, event);
    else if (key === 'enter') handlers.action('confirm', {}, event);
    else if (key === ' ') { event.preventDefault(); handlers.action('end-turn', {}, event); }
    else if (key === 'l') handlers.action('levee', {}, event);
    else if (key === 'h' || key === '?') handlers.action('help', {}, event);
    else if (key === 'p' || key === 'escape') handlers.action('pause', {}, event);
    else if (key === 'm') handlers.action('mute', {}, event);
    else if (key === 'a') handlers.action('attack-all', {}, event);
  });
}

export function fitStage(stage) {
  const apply = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    stage.style.transform = 'scale(' + scale + ')';
  };
  window.addEventListener('resize', apply);
  apply();
}
