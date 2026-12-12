// enemies.js — the drowned things that haunt the Saltspire: their health,
// their silhouette kind for the renderer, and the intent patterns combat.js
// cycles through. An intent is what the enemy WILL do next, shown above its
// head so the player can plan a hand around it.

const ENEMY_LIBRARY = {
  drowned_gull: {
    name: 'Drowned Gull', hp: [24, 30], kind: 'gull', hue: '#9fd8e8',
    moves: [
      { kind: 'attack', damage: 6, label: 'Peck' },
      { kind: 'attack', damage: 4, hits: 2, label: 'Flurry' },
      { kind: 'debuff', weak: 1, label: 'Screech' },
    ],
  },
  barnacle_brute: {
    name: 'Barnacle Brute', hp: [42, 50], kind: 'brute', hue: '#c9a86a',
    moves: [
      { kind: 'attack', damage: 10, label: 'Slam' },
      { kind: 'defend', block: 12, label: 'Shell Up' },
      { kind: 'attack', damage: 13, label: 'Crush' },
    ],
  },
  fog_wraith: {
    name: 'Fog Wraith', hp: [28, 34], kind: 'wraith', hue: '#b8c4e0',
    moves: [
      { kind: 'debuff', vulnerable: 2, label: 'Hex' },
      { kind: 'attack', damage: 8, label: 'Drain' },
      { kind: 'attack', damage: 6, weak: 1, label: 'Chill Touch' },
    ],
  },
  glass_eel: {
    name: 'Glass Eel', hp: [26, 32], kind: 'eel', hue: '#7fe0c3',
    moves: [
      { kind: 'attack', damage: 4, hits: 2, label: 'Twin Bite' },
      { kind: 'buff', strength: 2, label: 'Coil' },
      { kind: 'attack', damage: 7, label: 'Lunge' },
    ],
  },
  coral_witch: {
    name: 'Coral Witch', hp: [32, 38], kind: 'witch', hue: '#f0927a',
    moves: [
      { kind: 'debuff', poison: 3, label: 'Brine Hex' },
      { kind: 'attack', damage: 9, label: 'Coral Bolt' },
      { kind: 'defend', block: 9, strength: 1, label: 'Ward' },
    ],
  },
  rust_crab: {
    name: 'Rust Crab', hp: [36, 44], kind: 'crab', hue: '#e08a5a',
    moves: [
      { kind: 'attack', damage: 8, label: 'Pinch' },
      { kind: 'defend', block: 14, label: 'Iron Shell' },
      { kind: 'attack', damage: 5, hits: 2, label: 'Snap Snap' },
    ],
  },
  kelp_horror: {
    name: 'Kelp Horror', hp: [40, 48], kind: 'kelp', hue: '#6fbf73',
    moves: [
      { kind: 'attack', damage: 9, weak: 1, label: 'Lash' },
      { kind: 'summon', summon: 'bilge_gnawer', label: 'Shed Spores' },
      { kind: 'attack', damage: 12, label: 'Drag Under' },
    ],
  },
  lantern_moth: {
    name: 'Lantern Moth', hp: [30, 36], kind: 'moth', hue: '#f2d38a',
    moves: [
      { kind: 'defend', block: 10, label: 'Flutter' },
      { kind: 'attack', damage: 7, vulnerable: 1, label: 'Ember Kiss' },
      { kind: 'buff', strength: 2, label: 'Drink Light' },
    ],
  },
  tide_revenant: {
    name: 'Tide Revenant', hp: [48, 56], kind: 'revenant', hue: '#8a7fd6',
    moves: [
      { kind: 'attack', damage: 14, label: 'Drown' },
      { kind: 'debuff', weak: 2, label: 'Wail' },
      { kind: 'attack', damage: 9, label: 'Grasp' },
    ],
  },
  bilge_gnawer: {
    name: 'Bilge Gnawer', hp: [18, 24], kind: 'rat', hue: '#a89a7a',
    moves: [
      { kind: 'attack', damage: 5, label: 'Gnaw' },
      { kind: 'attack', damage: 3, hits: 2, label: 'Scurry Bite' },
      { kind: 'summon', summon: 'bilge_gnawer', label: 'Call Kin' },
    ],
  },

  // ---- Elites -------------------------------------------------------------
  captain_of_the_reef: {
    name: 'Captain of the Reef', hp: [95, 105], kind: 'captain', hue: '#e0b45a', elite: true,
    moves: [
      { kind: 'attack', damage: 12, label: 'Cutlass Arc' },
      { kind: 'buff', strength: 2, block: 10, label: 'Rally the Drowned' },
      { kind: 'attack', damage: 7, hits: 3, label: 'Broadside' },
      { kind: 'debuff', vulnerable: 2, label: 'Mark for Death' },
    ],
  },
  hollow_keeper: {
    name: 'The Hollow Keeper', hp: [88, 98], kind: 'keeper', hue: '#d6d0c0', elite: true,
    moves: [
      { kind: 'attack', damage: 11, weak: 1, label: 'Snuff' },
      { kind: 'debuff', poison: 4, label: 'Douse' },
      { kind: 'attack', damage: 16, label: 'Falling Dark' },
      { kind: 'defend', block: 16, label: 'Shutter' },
    ],
  },

  // ---- Boss ---------------------------------------------------------------
  mother_of_the_deep_bell: {
    name: 'Mother of the Deep Bell', hp: [150, 150], kind: 'mother', hue: '#7ad6f0', boss: true,
    moves: [
      { kind: 'attack', damage: 12, label: 'Toll of Sorrow' },
      { kind: 'summon', summon: 'glass_eel', label: 'Birth the Tide' },
      { kind: 'debuff', weak: 1, vulnerable: 1, label: 'Drowning Hymn' },
      { kind: 'attack', damage: 8, hits: 2, label: 'Twin Tides' },
    ],
    enragedMoves: [
      { kind: 'attack', damage: 16, label: 'FINAL TOLL' },
      { kind: 'attack', damage: 7, hits: 3, label: 'Maelstrom Maw' },
      { kind: 'buff', strength: 3, label: 'The Deep Rises' },
      { kind: 'attack', damage: 15, vulnerable: 1, label: 'Crush the Light' },
    ],
  },
};

const BATTLE_POOLS = [
  ['drowned_gull', 'bilge_gnawer', 'glass_eel'],
  ['drowned_gull', 'rust_crab', 'fog_wraith', 'bilge_gnawer'],
  ['barnacle_brute', 'coral_witch', 'lantern_moth', 'glass_eel', 'rust_crab'],
  ['kelp_horror', 'tide_revenant', 'coral_witch', 'fog_wraith', 'lantern_moth'],
];

function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['mother_of_the_deep_bell'];
  if (kind === 'elite') {
    const elite = rng.pick(['captain_of_the_reef', 'hollow_keeper']);
    return floor >= 5 && rng.chance(0.5) ? [elite, 'drowned_gull'] : [elite];
  }
  const pool = BATTLE_POOLS[Math.min(BATTLE_POOLS.length - 1, Math.floor(floor / 2))];
  const count = floor === 0 ? rng.int(1, 2) : rng.int(2, 3);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  return group;
}

let nextEnemyUid = 1;
function makeEnemy(id, rng, floorScale = 0) {
  const def = ENEMY_LIBRARY[id];
  // Regulars toughen as you climb; elites and the boss are tuned as-is.
  const hp = rng.int(def.hp[0], def.hp[1]) + (def.boss || def.elite ? 0 : floorScale * 2);
  return {
    uid: nextEnemyUid++, id, name: def.name, kind: def.kind, hue: def.hue,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    poison: 0, vulnerable: 0, weak: 0, strength: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    enraged: false, alive: true,
  };
}

function currentMove(enemy) {
  const def = ENEMY_LIBRARY[enemy.id];
  const moves = enemy.enraged && def.enragedMoves ? def.enragedMoves : def.moves;
  return moves[enemy.moveIndex % moves.length];
}

function advanceMove(enemy, rng) {
  const def = ENEMY_LIBRARY[enemy.id];
  const moves = enemy.enraged && def.enragedMoves ? def.enragedMoves : def.moves;
  // Mostly cycle in order (readable patterns), sometimes skip one.
  enemy.moveIndex = (enemy.moveIndex + (rng.chance(0.25) ? 2 : 1)) % moves.length;
}
