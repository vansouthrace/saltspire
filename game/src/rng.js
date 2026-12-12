// rng.js — deterministic seeded random number generation for Saltspire runs.
// One job: every shuffle, map layout, reward roll and enemy intent in a run
// flows through this generator, so a seed always reproduces the same climb.

function makeRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function nextFloat() {
    // mulberry32: tiny, fast, good enough distribution for card draws.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next: nextFloat,
    int(min, max) {
      return min + Math.floor(nextFloat() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(nextFloat() * list.length)];
    },
    chance(probability) {
      return nextFloat() < probability;
    },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
    weightedPick(entries) {
      // entries: [{ value, weight }] — returns one value.
      const total = entries.reduce((sum, e) => sum + e.weight, 0);
      let roll = nextFloat() * total;
      for (const entry of entries) {
        roll -= entry.weight;
        if (roll <= 0) return entry.value;
      }
      return entries[entries.length - 1].value;
    },
  };
}

function seedFromString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomSeed() {
  return (Math.random() * 0xffffffff) >>> 0;
}
