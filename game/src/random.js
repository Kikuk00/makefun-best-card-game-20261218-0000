// random.js — a tiny seeded RNG (mulberry32) so decks shuffle the same way for a
// given seed and screenshot states stage deterministically with ?seed=N.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWith(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickWith(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function seedFromQuery() {
  const raw = new URLSearchParams(location.search).get('seed');
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : (Date.now() % 1000000007);
}
