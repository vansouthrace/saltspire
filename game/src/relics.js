// relics.js — passive treasures of the Saltspire. Each relic is a small rule
// the run carries forever; combat.js and main.js ask this file what a relic
// does at each trigger point instead of hard-coding relic checks everywhere.

const RELIC_LIBRARY = {
  brass_compass: {
    name: 'Brass Compass', glyph: 'compass', price: 150,
    text: 'Draw 1 extra card on the first turn of each battle.',
  },
  salt_heart: {
    name: 'Salt Heart', glyph: 'heart', price: 160,
    text: 'Raise max HP by 12 and heal 12.',
  },
  wick_trimmer_relic: {
    name: 'Silver Wick Trimmer', glyph: 'flame', price: 170,
    text: 'Gain 1 extra Flame on the first turn of each battle.',
  },
  gull_feather: {
    name: 'Gull Feather', glyph: 'feather', price: 120,
    text: 'Heal 3 HP after each battle.',
  },
  iron_keel: {
    name: 'Iron Keel', glyph: 'anchor', price: 140,
    text: 'Start each battle with 8 Block.',
  },
  storm_jar: {
    name: 'Storm Jar', glyph: 'jar', price: 150,
    text: 'Your first Attack each battle deals 6 extra damage.',
  },
  moon_pearl: {
    name: 'Moon Pearl', glyph: 'pearl', price: 130,
    text: 'Shop prices are 25% lower.',
  },
  bell_clapper: {
    name: 'Bell Clapper', glyph: 'bell', price: 180,
    text: 'Start each battle with 1 Strength.',
  },
};

function rollRelic(rng, ownedIds) {
  const pool = Object.keys(RELIC_LIBRARY).filter((id) => !ownedIds.includes(id));
  if (!pool.length) return null;
  return rng.pick(pool);
}

function shopPrice(relicId, ownedIds) {
  const base = RELIC_LIBRARY[relicId].price;
  return ownedIds.includes('moon_pearl') ? Math.round(base * 0.75) : base;
}
