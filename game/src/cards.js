// cards.js — the Saltspire card library: every card the Lantern Keeper can
// draft, its cost, rarity, rules text and the effect numbers combat.js reads.
// Upgraded copies carry a "+" suffix and better numbers, never new rules text
// the player has not already seen.

const CARD_LIBRARY = {
  // ---- Starter deck -------------------------------------------------------
  lantern_jab: {
    name: 'Lantern Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    text: 'Deal 6 damage.', damage: 6,
    upgrade: { text: 'Deal 9 damage.', damage: 9 },
  },
  salt_guard: {
    name: 'Salt Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    text: 'Gain 5 Block.', block: 5,
    upgrade: { text: 'Gain 8 Block.', block: 8 },
  },
  bell_toll: {
    name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'starter', target: 'enemy',
    text: 'Deal 11 damage. Apply 1 Vulnerable.', damage: 11, vulnerable: 1,
    upgrade: { text: 'Deal 14 damage. Apply 2 Vulnerable.', damage: 14, vulnerable: 2 },
  },
  kindle: {
    name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', target: 'self',
    text: 'Gain 1 Flame. Exhaust.', energy: 1, exhaust: true,
    upgrade: { text: 'Gain 1 Flame. Draw 1 card. Exhaust.', energy: 1, draw: 1, exhaust: true },
  },

  // ---- Commons ------------------------------------------------------------
  riptide_cut: {
    name: 'Riptide Cut', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 8 damage.', damage: 8,
    upgrade: { text: 'Deal 11 damage.', damage: 11 },
  },
  barnacle_wall: {
    name: 'Barnacle Wall', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 8 Block.', block: 8,
    upgrade: { text: 'Gain 11 Block.', block: 11 },
  },
  hook_and_drag: {
    name: 'Hook & Drag', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 5 damage. Apply 1 Weak.', damage: 5, weak: 1,
    upgrade: { text: 'Deal 7 damage. Apply 2 Weak.', damage: 7, weak: 2 },
  },
  spark_powder: {
    name: 'Spark Powder', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 4 damage. Exhaust.', damage: 4, exhaust: true,
    upgrade: { text: 'Deal 7 damage. Exhaust.', damage: 7, exhaust: true },
  },
  tide_reading: {
    name: 'Tide Reading', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Draw 2 cards.', draw: 2,
    upgrade: { text: 'Draw 3 cards.', draw: 3 },
  },
  brine_splash: {
    name: 'Brine Splash', cost: 1, type: 'attack', rarity: 'common', target: 'all',
    text: 'Deal 4 damage to ALL enemies.', damage: 4,
    upgrade: { text: 'Deal 6 damage to ALL enemies.', damage: 6 },
  },
  gaff_hook: {
    name: 'Gaff Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    text: 'Deal 7 damage. Apply 1 Vulnerable.', damage: 7, vulnerable: 1,
    upgrade: { text: 'Deal 9 damage. Apply 2 Vulnerable.', damage: 9, vulnerable: 2 },
  },
  patch_coat: {
    name: 'Patch Coat', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    text: 'Gain 6 Block. Draw 1 card.', block: 6, draw: 1,
    upgrade: { text: 'Gain 9 Block. Draw 1 card.', block: 9, draw: 1 },
  },
  venom_tide: {
    name: 'Venom Tide', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    text: 'Apply 5 Brine Rot (poison).', poison: 5,
    upgrade: { text: 'Apply 8 Brine Rot (poison).', poison: 8 },
  },
  oil_slick: {
    name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'common', target: 'all',
    text: 'Apply 1 Weak to ALL enemies.', weak: 1,
    upgrade: { text: 'Apply 2 Weak to ALL enemies.', weak: 2 },
  },

  // ---- Uncommons ----------------------------------------------------------
  double_lantern: {
    name: 'Double Lantern', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 4 damage twice.', damage: 4, hits: 2,
    upgrade: { text: 'Deal 6 damage twice.', damage: 6, hits: 2 },
  },
  glass_eel_coil: {
    name: 'Glass Eel Coil', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 3 damage 3 times.', damage: 3, hits: 3,
    upgrade: { text: 'Deal 4 damage 3 times.', damage: 4, hits: 3 },
  },
  storm_glass: {
    name: 'Storm Glass', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    text: 'Gain 2 Strength. Attacks deal +2 damage.', strength: 2,
    upgrade: { text: 'Gain 3 Strength. Attacks deal +3 damage.', strength: 3 },
  },
  keepers_stance: {
    name: "Keeper's Stance", cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    text: 'At the start of your turn, gain 4 Block.', blockPerTurn: 4,
    upgrade: { text: 'At the start of your turn, gain 6 Block.', blockPerTurn: 6 },
  },
  shatter_wave: {
    name: 'Shatter Wave', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 14 damage. Apply 2 Vulnerable.', damage: 14, vulnerable: 2,
    upgrade: { text: 'Deal 18 damage. Apply 3 Vulnerable.', damage: 18, vulnerable: 3 },
  },
  iron_hull: {
    name: 'Iron Hull', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'Gain 14 Block. Retain.', block: 14, retain: true,
    upgrade: { text: 'Gain 18 Block. Retain.', block: 18, retain: true },
  },
  rekindle: {
    name: 'Rekindle', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'Heal 5 HP. Exhaust.', heal: 5, exhaust: true,
    upgrade: { text: 'Heal 8 HP. Exhaust.', heal: 8, exhaust: true },
  },
  arc_of_the_bell: {
    name: 'Arc of the Bell', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all',
    text: 'Deal 7 damage to ALL enemies. Draw 1 card.', damage: 7, draw: 1,
    upgrade: { text: 'Deal 10 damage to ALL enemies. Draw 1 card.', damage: 10, draw: 1 },
  },
  anchor_drop: {
    name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    text: 'Deal 19 damage.', damage: 19,
    upgrade: { text: 'Deal 25 damage.', damage: 25 },
  },
  fog_veil: {
    name: 'Fog Veil', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'Gain 7 Block and 1 Dexterity. Block gains +1.', block: 7, dexterity: 1,
    upgrade: { text: 'Gain 10 Block and 1 Dexterity. Block gains +1.', block: 10, dexterity: 1 },
  },
  wick_trimmer: {
    name: 'Trim the Wick', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self',
    text: 'The next card you play this turn costs 0. Draw 1.', freeNext: true, draw: 1, exhaust: true,
    upgrade: { text: 'The next card you play this turn costs 0. Draw 2.', freeNext: true, draw: 2, exhaust: true },
  },

  // ---- Rares --------------------------------------------------------------
  drowned_bell_tolls: {
    name: 'The Drowned Bell Tolls', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    text: 'Deal 16 damage to ALL enemies. Apply 2 Vulnerable to ALL.', damage: 16, vulnerable: 2,
    upgrade: { text: 'Deal 21 damage to ALL enemies. Apply 3 Vulnerable to ALL.', damage: 21, vulnerable: 3 },
  },
  phoenix_wick: {
    name: 'Phoenix Wick', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    text: 'At the start of your turn, heal 3 HP and draw 1 card.', healPerTurn: 3, drawPerTurn: 1,
    upgrade: { cost: 1, text: 'At the start of your turn, heal 3 HP and draw 1 card.', healPerTurn: 3, drawPerTurn: 1 },
  },
  maelstrom: {
    name: 'Maelstrom', cost: 2, type: 'skill', rarity: 'rare', target: 'all',
    text: 'Apply 6 Brine Rot and 1 Weak to ALL enemies.', poison: 6, weak: 1,
    upgrade: { text: 'Apply 9 Brine Rot and 2 Weak to ALL enemies.', poison: 9, weak: 2 },
  },
  final_light: {
    name: 'Final Light', cost: 0, type: 'skill', rarity: 'rare', target: 'self',
    text: 'Gain 2 Flame. Draw 1 card. Exhaust.', energy: 2, draw: 1, exhaust: true,
    upgrade: { text: 'Gain 2 Flame. Draw 2 cards. Exhaust.', energy: 2, draw: 2, exhaust: true },
  },
  leviathan_bite: {
    name: 'Leviathan Bite', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    text: 'Deal 11 damage twice. Exhaust.', damage: 11, hits: 2, exhaust: true,
    upgrade: { text: 'Deal 14 damage twice. Exhaust.', damage: 14, hits: 2, exhaust: true },
  },
  keepers_heart: {
    name: "Keeper's Heart", cost: 2, type: 'power', rarity: 'rare', target: 'self',
    text: 'Gain 3 Strength and 2 Dexterity.', strength: 3, dexterity: 2,
    upgrade: { text: 'Gain 4 Strength and 3 Dexterity.', strength: 4, dexterity: 3 },
  },
};

function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  if (!card.upgraded || !base.upgrade) return base;
  return { ...base, ...base.upgrade, name: base.name + '+' };
}

let nextCardUid = 1;
function makeCard(id, upgraded = false) {
  return { uid: nextCardUid++, id, upgraded };
}

function starterDeck() {
  return [
    makeCard('lantern_jab'), makeCard('lantern_jab'), makeCard('lantern_jab'), makeCard('lantern_jab'),
    makeCard('salt_guard'), makeCard('salt_guard'), makeCard('salt_guard'), makeCard('salt_guard'),
    makeCard('bell_toll'), makeCard('kindle'),
  ];
}

function draftableCardIds() {
  return Object.keys(CARD_LIBRARY).filter((id) => CARD_LIBRARY[id].rarity !== 'starter');
}

function rollCardRewards(rng, count, rarityBoost = 0) {
  const pool = draftableCardIds();
  const rewards = [];
  const used = new Set();
  let guard = 0;
  while (rewards.length < count && guard++ < 200) {
    const rarity = rng.weightedPick([
      { value: 'common', weight: 62 },
      { value: 'uncommon', weight: 30 + rarityBoost },
      { value: 'rare', weight: 8 + rarityBoost },
    ]);
    const ofRarity = pool.filter((id) => CARD_LIBRARY[id].rarity === rarity && !used.has(id));
    if (!ofRarity.length) continue;
    const id = rng.pick(ofRarity);
    used.add(id);
    rewards.push(makeCard(id));
  }
  return rewards;
}
