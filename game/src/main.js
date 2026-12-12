// main.js — Saltspire's conductor: owns the game state, routes between
// screens (title, map, battle, reward, shop, rest, event, treasure, endings),
// handles clicks and keys, plays back combat effects, and stages the rich
// mid-run scenes the screenshots are taken from (#shot-battle and friends).

// Classic scripts, loaded in order by index.html, so the game also plays
// straight from file:// with no server and no build step.

const game = {
  seed: randomSeed(),
  rng: null,
  screen: 'title',
  run: null,
  map: null,
  currentRoomUid: null,
  battle: null,
  reward: null,
  shop: null,
  event: null,
  treasureRelic: null,
  overlay: null,
  message: '',
  stats: { roomsCleared: 0, damageDealt: 0 },
};

function freshRun() {
  return {
    hp: 72, maxHp: 72, gold: 99,
    deck: starterDeck(), relics: [], floor: 0,
  };
}

function startRun(seed) {
  game.seed = seed;
  game.rng = makeRng(seed);
  game.run = freshRun();
  game.map = generateRunMap(game.rng);
  game.currentRoomUid = null;
  game.battle = null;
  game.overlay = null;
  game.message = '';
  game.stats = { roomsCleared: 0, damageDealt: 0 };
  game.screen = 'map';
  render();
}

function gainRelic(relicId) {
  if (!relicId || game.run.relics.includes(relicId)) return;
  game.run.relics.push(relicId);
  if (relicId === 'salt_heart') {
    game.run.maxHp += 12;
    game.run.hp = Math.min(game.run.maxHp, game.run.hp + 12);
  }
  sfx.coin();
}

function enterRoom(roomUid) {
  const room = findRoom(game.map, roomUid);
  if (!room) return;
  game.currentRoomUid = room.uid;
  room.visited = true;
  game.run.floor = room.floor;
  game.message = '';
  if (room.type === 'battle' || room.type === 'elite' || room.type === 'boss') {
    const encounter = rollEncounter(game.rng, room.floor, room.type);
    startBattle(game, encounter);
    game.screen = 'battle';
    if (room.type === 'boss') sfx.bell();
  } else if (room.type === 'rest') {
    game.screen = 'rest';
  } else if (room.type === 'shop') {
    game.shop = rollShop();
    game.screen = 'shop';
  } else if (room.type === 'event') {
    game.event = game.rng.pick(EVENTS);
    game.screen = 'event';
  } else if (room.type === 'treasure') {
    game.treasureRelic = rollRelic(game.rng, game.run.relics);
    if (!game.treasureRelic) {
      game.run.gold += 100;
      finishRoom();
      return;
    }
    game.screen = 'treasure';
  }
  render();
}

function finishRoom() {
  const room = findRoom(game.map, game.currentRoomUid);
  if (room && !room.cleared) {
    room.cleared = true;
    game.stats.roomsCleared += 1;
  }
  game.screen = 'map';
  game.overlay = null;
  render();
}

function cardPrice(card) {
  const rarity = cardDef(card).rarity;
  const base = rarity === 'rare' ? game.rng.int(140, 175)
    : rarity === 'uncommon' ? game.rng.int(72, 98)
    : game.rng.int(42, 62);
  return game.run.relics.includes('moon_pearl') ? Math.round(base * 0.75) : base;
}

function rollShop() {
  const cards = rollCardRewards(game.rng, 3, 6).map((card) => ({
    card, price: cardPrice(card), sold: false,
  }));
  const relic = rollRelic(game.rng, game.run.relics);
  return {
    cards,
    relic,
    relicPrice: relic ? shopPrice(relic, game.run.relics) : 0,
    relicSold: false,
    removePrice: game.run.relics.includes('moon_pearl') ? 56 : 75,
    removed: false,
  };
}

function finishBattle() {
  const battle = game.battle;
  const room = findRoom(game.map, game.currentRoomUid);
  if (battle.result === 'defeat') {
    sfx.defeat();
    game.screen = 'defeat';
    render();
    return;
  }
  if (game.run.relics.includes('gull_feather')) healPlayer(game, 3);
  if (room && room.type === 'boss') {
    game.stats.roomsCleared += 1;
    sfx.victory();
    sfx.bell();
    game.screen = 'victory';
    render();
    return;
  }
  const isElite = room && room.type === 'elite';
  const gold = isElite ? game.rng.int(55, 80) : game.rng.int(18, 38);
  game.run.gold += gold;
  const relic = isElite ? rollRelic(game.rng, game.run.relics) : null;
  if (relic) gainRelic(relic);
  game.reward = {
    title: isElite ? 'Elite Slain!' : 'Victory!',
    cards: rollCardRewards(game.rng, 3, isElite ? 14 : 0),
    gold,
    relic,
  };
  sfx.victory();
  game.screen = 'reward';
  render();
}

function afterBattleAction() {
  render();
  playFx();
  if (game.battle && game.battle.over) {
    const result = game.battle.result;
    setTimeout(() => {
      if (game.screen === 'battle' && game.battle && game.battle.over) finishBattle();
    }, result === 'defeat' ? 1100 : 950);
  }
}

function playFx() {
  const battle = game.battle;
  if (!battle || !battle.fx.length) return;
  const fxList = battle.fx.splice(0, battle.fx.length);
  const field = document.getElementById('battle-field');
  fxList.forEach((fx, i) => {
    setTimeout(() => {
      if (fx.kind === 'cardPlay') sfx.cardPlay();
      else if (fx.kind === 'hitSound') sfx.hit();
      else if (fx.kind === 'poisonSound') sfx.poison();
      else if (fx.kind === 'bell') sfx.bell();
      else if (fx.kind === 'turnSound') sfx.turnStart();
      else if (fx.kind === 'banner') {
        const banner = document.querySelector('.turn-banner');
        if (banner) banner.textContent = fx.text;
      } else if ((fx.kind === 'damage' || fx.kind === 'death' || fx.kind === 'enemyAct') && field) {
        const anchor = fx.targetUid === 'player'
          ? field.querySelector('[data-fighter="player"]')
          : field.querySelector(`[data-enemy-uid="${fx.targetUid}"]`);
        if (!anchor) return;
        if (fx.kind === 'enemyAct') {
          anchor.classList.add('hit-flash');
          setTimeout(() => anchor.classList.remove('hit-flash'), 340);
          return;
        }
        anchor.classList.add('hit-flash');
        setTimeout(() => anchor.classList.remove('hit-flash'), 340);
        const fieldRect = field.getBoundingClientRect();
        const rect = anchor.getBoundingClientRect();
        const el = document.createElement('div');
        el.className = `float-num ${fx.cls || ''}`;
        el.textContent = fx.text;
        el.style.left = `${rect.left - fieldRect.left + rect.width / 2 + (Math.random() * 36 - 18)}px`;
        el.style.top = `${rect.top - fieldRect.top + 46}px`;
        field.appendChild(el);
        setTimeout(() => el.remove(), 1200);
      }
    }, i * 150);
  });
}

function tryPlayCard(cardUid, targetUid = null) {
  const battle = game.battle;
  if (!battle || battle.over) return;
  const card = battle.hand.find((c) => c.uid === cardUid);
  if (!card) return;
  const def = cardDef(card);
  if (def.target === 'enemy' && !targetUid) {
    battle.selectedUid = battle.selectedUid === cardUid ? null : cardUid;
    render();
    return;
  }
  const result = playCard(game, cardUid, targetUid);
  if (!result.ok) {
    game.message = result.error;
    battle.selectedUid = null;
    render();
    return;
  }
  afterBattleAction();
}

function applyEventEffect(effect) {
  const run = game.run;
  const notes = [];
  if (effect.leave) { finishRoom(); return; }
  if (effect.gold) {
    run.gold = Math.max(0, run.gold + effect.gold);
    notes.push(effect.gold > 0 ? `+${effect.gold} gold` : `${effect.gold} gold`);
    if (effect.gold > 0) sfx.coin();
  }
  if (effect.hp) {
    run.hp += effect.hp;
    notes.push(`${effect.hp} HP`);
    sfx.hit();
  }
  if (effect.maxHp) { run.maxHp += effect.maxHp; notes.push(`+${effect.maxHp} max HP`); }
  if (effect.heal) {
    run.hp = Math.min(run.maxHp, run.hp + effect.heal);
    notes.push(`healed ${effect.heal} HP`);
    sfx.heal();
  }
  if (effect.relic) {
    const relic = rollRelic(game.rng, run.relics);
    if (relic) { gainRelic(relic); notes.push(`relic: ${RELIC_LIBRARY[relic].name}`); }
    else { run.gold += 80; notes.push('+80 gold (no relics left)'); }
  }
  if (effect.rareCard || effect.uncommonCard) {
    const rarity = effect.rareCard ? 'rare' : 'uncommon';
    const pool = draftableCardIds().filter((id) => CARD_LIBRARY[id].rarity === rarity);
    const card = makeCard(game.rng.pick(pool));
    run.deck.push(card);
    notes.push(`card added: ${cardDef(card).name}`);
  }
  if (effect.upgradeRandom) {
    const candidates = run.deck.filter((c) => !c.upgraded);
    if (candidates.length) {
      const card = game.rng.pick(candidates);
      card.upgraded = true;
      notes.push(`upgraded: ${cardDef(card).name}`);
    }
  }
  if (effect.removeStarter) {
    const index = run.deck.findIndex((c) => CARD_LIBRARY[c.id].rarity === 'starter');
    if (index >= 0) {
      const [removed] = run.deck.splice(index, 1);
      notes.push(`removed: ${cardDef(removed).name}`);
    }
  }
  if (run.hp <= 0) {
    run.hp = 0;
    sfx.defeat();
    game.screen = 'defeat';
    render();
    return;
  }
  game.event = {
    title: game.event.title,
    text: notes.length ? `The tide settles: ${notes.join(' · ')}.` : 'Nothing happens. The water settles.',
    choices: [{ label: 'Climb on', detail: 'Back to the stairs.', effect: { leave: true } }],
  };
  render();
}

const ACTIONS = {
  'start-run': () => startRun(randomSeed()),
  'start-run-seeded': () => startRun(game.seed),
  'toggle-mute': () => { toggleMute(); render(); },
  'view-deck': () => { game.overlay = 'view'; render(); },
  'close-overlay': () => {
    const wasPicker = game.overlay === 'upgrade' || game.overlay === 'remove';
    game.overlay = null;
    if (wasPicker && game.screen === 'rest') { /* stay at rest */ }
    render();
  },
  'enter-room': (el) => enterRoom(Number(el.dataset.roomUid)),
  'end-turn': () => {
    if (game.screen !== 'battle' || !game.battle || game.battle.over) return;
    endPlayerTurn(game);
    afterBattleAction();
  },
  'take-reward-card': (el) => {
    const card = game.reward.cards.find((c) => c.uid === Number(el.dataset.cardUid));
    if (card) game.run.deck.push(card);
    sfx.cardPlay();
    finishRoom();
  },
  'skip-reward': () => finishRoom(),
  'buy-card': (el) => {
    const offer = game.shop.cards.find((o) => o.card.uid === Number(el.dataset.cardUid));
    if (!offer || offer.sold) return;
    if (game.run.gold < offer.price) { game.message = 'Not enough gold, keeper.'; render(); return; }
    game.run.gold -= offer.price;
    offer.sold = true;
    game.run.deck.push(offer.card);
    game.message = `${cardDef(offer.card).name} joins your deck.`;
    sfx.coin();
    render();
  },
  'buy-relic': () => {
    const shop = game.shop;
    if (!shop.relic || shop.relicSold) return;
    if (game.run.gold < shop.relicPrice) { game.message = 'Not enough gold, keeper.'; render(); return; }
    game.run.gold -= shop.relicPrice;
    shop.relicSold = true;
    gainRelic(shop.relic);
    game.message = `${RELIC_LIBRARY[shop.relic].name} is yours.`;
    render();
  },
  'remove-card-shop': () => { game.overlay = 'remove'; render(); },
  'leave-room': () => finishRoom(),
  'rest-heal': () => {
    healPlayer(game, Math.round(game.run.maxHp * 0.3));
    sfx.heal();
    finishRoom();
  },
  'rest-upgrade': () => { game.overlay = 'upgrade'; render(); },
  'pick-upgrade': (el) => {
    const card = game.run.deck.find((c) => c.uid === Number(el.dataset.cardUid));
    if (card && !card.upgraded) {
      card.upgraded = true;
      sfx.heal();
      game.overlay = null;
      finishRoom();
    }
  },
  'pick-remove': (el) => {
    const index = game.run.deck.findIndex((c) => c.uid === Number(el.dataset.cardUid));
    if (index >= 0 && game.shop && !game.shop.removed && game.run.gold >= game.shop.removePrice) {
      game.run.gold -= game.shop.removePrice;
      game.shop.removed = true;
      const [removed] = game.run.deck.splice(index, 1);
      game.message = `${cardDef(removed).name} sinks without a ripple.`;
      sfx.coin();
    }
    game.overlay = null;
    render();
  },
  'event-choice': (el) => {
    const choice = game.event.choices[Number(el.dataset.choice)];
    if (choice) applyEventEffect(choice.effect);
  },
  'claim-treasure': () => {
    gainRelic(game.treasureRelic);
    finishRoom();
  },
};

function render() {
  const app = document.getElementById('app');
  let html = '';
  if (game.screen === 'title') html = titleHtml(game);
  else if (game.screen === 'map') html = mapHtml(game);
  else if (game.screen === 'battle') html = battleHtml(game);
  else if (game.screen === 'reward') html = rewardHtml(game);
  else if (game.screen === 'shop') html = shopHtml(game);
  else if (game.screen === 'rest') html = restHtml(game);
  else if (game.screen === 'event') html = eventHtml(game);
  else if (game.screen === 'treasure') html = treasureHtml(game);
  else if (game.screen === 'victory') html = endHtml(game, true);
  else if (game.screen === 'defeat') html = endHtml(game, false);
  if (game.overlay) html += deckOverlayHtml(game, game.overlay);
  app.innerHTML = html;
}

document.getElementById('app').addEventListener('click', (event) => {
  const actionEl = event.target.closest('[data-action]');
  if (actionEl && ACTIONS[actionEl.dataset.action]) {
    ACTIONS[actionEl.dataset.action](actionEl);
    return;
  }
  if (game.screen !== 'battle' || game.overlay) return;
  const enemyEl = event.target.closest('.enemy-slot');
  if (enemyEl && game.battle && game.battle.selectedUid) {
    tryPlayCard(game.battle.selectedUid, Number(enemyEl.dataset.enemyUid));
    return;
  }
  const cardEl = event.target.closest('.hand .card');
  if (cardEl) tryPlayCard(Number(cardEl.dataset.cardUid));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (game.overlay) { game.overlay = null; render(); }
    else if (game.battle && game.battle.selectedUid) { game.battle.selectedUid = null; render(); }
    return;
  }
  if (game.screen !== 'battle' || game.overlay) return;
  if (event.key === ' ' || event.key.toLowerCase() === 'e') {
    event.preventDefault();
    ACTIONS['end-turn']();
    return;
  }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < 9 && game.battle && game.battle.hand[index]) {
    tryPlayCard(game.battle.hand[index].uid);
  }
});

// ---- Screenshot staging: rich mid-run scenes, rendered by the game itself --
function stageMidRun() {
  game.seed = 20261212;
  game.rng = makeRng(game.seed);
  game.run = freshRun();
  game.run.deck = [
    ...starterDeck(),
    makeCard('double_lantern', true), makeCard('venom_tide'), makeCard('storm_glass'),
    makeCard('iron_hull'), makeCard('arc_of_the_bell'), makeCard('gaff_hook', true),
    makeCard('tide_reading'), makeCard('maelstrom'),
  ];
  game.run.relics = ['brass_compass', 'iron_keel', 'salt_heart', 'storm_jar'];
  game.run.maxHp = 84;
  game.run.hp = 54;
  game.run.gold = 187;
  game.run.floor = 4;
  game.map = generateRunMap(game.rng);
  game.stats = { roomsCleared: 5, damageDealt: 412 };
  // Walk a real path up the map so the golden trail is honest.
  let room = game.map.floors[0][1];
  game.currentRoomUid = room.uid;
  for (let step = 0; step < 4; step++) {
    room.visited = true;
    room.cleared = true;
    const candidates = room.next.map((uid) => findRoom(game.map, uid));
    room = candidates.sort((a, b) => b.next.length - a.next.length)[0];
    game.currentRoomUid = room.uid;
  }
  room.visited = true;
  game.run.floor = room.floor;
  return room;
}

function stageShot(name) {
  const room = stageMidRun();
  if (name === 'shot-map') {
    game.screen = 'map';
  } else if (name === 'shot-reward') {
    game.screen = 'reward';
    game.reward = {
      title: 'Elite Slain!',
      cards: [makeCard('maelstrom'), makeCard('phoenix_wick'), makeCard('leviathan_bite')],
      gold: 64,
      relic: 'bell_clapper',
    };
  } else if (name === 'shot-boss') {
    game.run.hp = 38;
    game.run.floor = 8;
    startBattle(game, ['mother_of_the_deep_bell', 'glass_eel']);
    const battle = game.battle;
    const [mother, eel] = battle.enemies;
    mother.hp = 86;
    mother.enraged = true;
    mother.strength = 2;
    mother.poison = 6;
    mother.vulnerable = 2;
    mother.moveIndex = 0;
    eel.hp = 19;
    eel.weak = 1;
    eel.moveIndex = 0;
    battle.turn = 7;
    battle.banner = 'Your turn';
    battle.energy = 3;
    battle.player.block = 14;
    battle.player.strength = 3;
    battle.hand = [
      makeCard('drowned_bell_tolls'), makeCard('final_light'), makeCard('rekindle'),
      makeCard('salt_guard', true), makeCard('bell_toll', true),
    ];
    battle.drawPile = game.run.deck.slice(0, 7);
    battle.discardPile = game.run.deck.slice(7, 13);
    battle.exhaustPile = [makeCard('kindle')];
    game.screen = 'battle';
  } else {
    // shot-battle, the cover: three drowned, intents up, statuses ticking.
    startBattle(game, ['coral_witch', 'barnacle_brute', 'glass_eel']);
    const battle = game.battle;
    const [witch, brute, eel] = battle.enemies;
    witch.hp = 24;
    witch.poison = 4;
    witch.vulnerable = 2;
    witch.moveIndex = 1;
    brute.hp = 38;
    brute.block = 12;
    brute.moveIndex = 1;
    eel.hp = 21;
    eel.strength = 2;
    eel.weak = 1;
    eel.moveIndex = 0;
    battle.turn = 4;
    battle.banner = 'Your turn';
    battle.energy = 3;
    battle.player.block = 9;
    battle.player.strength = 2;
    battle.hand = [
      makeCard('arc_of_the_bell'), makeCard('double_lantern', true), makeCard('iron_hull'),
      makeCard('gaff_hook', true), makeCard('kindle'),
    ];
    battle.drawPile = game.run.deck.slice(0, 8);
    battle.discardPile = game.run.deck.slice(8, 13);
    battle.exhaustPile = [makeCard('spark_powder')];
    game.screen = 'battle';
  }
  render();
}

const hash = window.location.hash.replace('#', '');
if (hash.startsWith('shot-')) stageShot(hash);
else render();
