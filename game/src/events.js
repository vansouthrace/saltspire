// events.js — the strange rooms of the Saltspire: a short scene, two or three
// choices, and consequences main.js applies (gold, healing, a card, a curse
// of damage, an upgrade, or a relic). Risk is always priced in the open.

const EVENTS = [
  {
    id: 'drowned_chapel',
    title: 'The Drowned Chapel',
    text: 'Pews float in black water. On the altar, a offering bowl still holds dry coins, and something below the surface is holding its breath.',
    choices: [
      { label: 'Take the offering', detail: 'Gain 90 gold. Lose 8 HP to whatever grabs your wrist.', effect: { gold: 90, hp: -8 } },
      { label: 'Pray by lantern-light', detail: 'Heal 14 HP.', effect: { heal: 14 } },
      { label: 'Leave quietly', detail: 'Nothing happens. The water settles.', effect: {} },
    ],
  },
  {
    id: 'tide_locked_vault',
    title: 'The Tide-Locked Vault',
    text: 'A brass vault door, sealed by a wheel crusted with barnacles. A painted sign reads: THE TIDE TAKES ITS CUT.',
    choices: [
      { label: 'Force the wheel', detail: 'Gain a random relic. Lose 12 HP.', effect: { relic: true, hp: -12 } },
      { label: 'Pay the tide', detail: 'Pay 60 gold. Gain a random relic.', effect: { relic: true, gold: -60 }, needsGold: 60 },
      { label: 'Walk away', detail: 'The vault keeps its secret.', effect: {} },
    ],
  },
  {
    id: 'wrecked_library',
    title: 'The Wrecked Library',
    text: 'A ship\'s library, shelved with waterproof tomes. One book is warm to the touch and humming a sea shanty you almost know.',
    choices: [
      { label: 'Read the warm book', detail: 'Add a random rare card to your deck.', effect: { rareCard: true } },
      { label: 'Study the charts', detail: 'Upgrade a random card in your deck.', effect: { upgradeRandom: true } },
      { label: 'Burn a page for light', detail: 'Heal 8 HP and gain 30 gold from the gilt edges.', effect: { heal: 8, gold: 30 } },
    ],
  },
  {
    id: 'keeper_before_you',
    title: 'The Keeper Before You',
    text: 'A skeleton in a keeper\'s coat sits facing the stairs, lantern long cold. Its journal\'s last line: "She tolls when the light is brightest."',
    choices: [
      { label: 'Take the old lantern', detail: 'Gain 2 max HP and heal to full... almost. Heal 20 HP.', effect: { maxHp: 2, heal: 20 } },
      { label: 'Take the journal', detail: 'Add a random uncommon card to your deck.', effect: { uncommonCard: true } },
      { label: 'Close its eyes', detail: 'Gain 45 gold from its coat pockets. It would have wanted that. Probably.', effect: { gold: 45 } },
    ],
  },
  {
    id: 'glass_garden',
    title: 'The Glass Garden',
    text: 'Eel-glass flowers grow from a flooded greenhouse. Their petals ring softly, each one a note. One flower is pure gold.',
    choices: [
      { label: 'Pick the golden flower', detail: 'Gain 120 gold. The ringing draws blood: lose 6 HP.', effect: { gold: 120, hp: -6 } },
      { label: 'Breathe the pollen', detail: 'Heal 16 HP.', effect: { heal: 16 } },
      { label: 'Prune your deck', detail: 'Remove a random starter card from your deck.', effect: { removeStarter: true } },
    ],
  },
];
