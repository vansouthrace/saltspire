// combat.js — the turn engine of Saltspire. It owns piles, Flame (energy),
// damage math, statuses (Brine Rot poison, Vulnerable, Weak, Strength,
// Dexterity), enemy intents resolving, and the boss enrage. Rendering reads
// the state this file mutates; visual effects are queued as fx events.

const BASE_FLAME = 3;
const HAND_SIZE = 5;
const MAX_HAND = 10;

function pushFx(battle, fx) {
  battle.fx.push(fx);
}

function startBattle(game, enemyIds) {
  const run = game.run;
  const battle = {
    enemies: enemyIds.map((id) => makeEnemy(id, game.rng, run.floor)),
    hand: [],
    drawPile: game.rng.shuffle(run.deck.slice()),
    discardPile: [],
    exhaustPile: [],
    energy: BASE_FLAME,
    turn: 1,
    selectedUid: null,
    fx: [],
    banner: 'Your turn',
    over: false,
    player: {
      block: run.relics.includes('iron_keel') ? 8 : 0,
      strength: run.relics.includes('bell_clapper') ? 1 : 0,
      dexterity: 0, poison: 0, vulnerable: 0, weak: 0,
      blockPerTurn: 0, healPerTurn: 0, drawPerTurn: 0,
      freeNext: false, stormJarReady: run.relics.includes('storm_jar'),
    },
  };
  game.battle = battle;
  if (run.relics.includes('wick_trimmer_relic')) battle.energy += 1;
  const openingDraw = HAND_SIZE + (run.relics.includes('brass_compass') ? 1 : 0);
  drawCards(game, openingDraw);
  return battle;
}

function drawCards(game, count) {
  const battle = game.battle;
  for (let i = 0; i < count; i++) {
    if (battle.hand.length >= MAX_HAND) return;
    if (!battle.drawPile.length) {
      if (!battle.discardPile.length) return;
      battle.drawPile = game.rng.shuffle(battle.discardPile);
      battle.discardPile = [];
      pushFx(battle, { kind: 'banner', text: 'Discard shuffled into deck' });
    }
    battle.hand.push(battle.drawPile.pop());
  }
}

function cardCost(game, card) {
  const battle = game.battle;
  if (battle && battle.player.freeNext) return 0;
  return cardDef(card).cost;
}

function applyDamageToEnemy(game, enemy, rawAmount, sourceLabel) {
  const battle = game.battle;
  let amount = rawAmount;
  if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  game.stats.damageDealt += dealt;
  pushFx(battle, {
    kind: 'damage', targetUid: enemy.uid,
    text: blocked > 0 && dealt === 0 ? 'BLOCKED' : `-${dealt}`,
    cls: dealt > 0 ? 'dmg' : 'blocked',
  });
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    enemy.hp = 0;
    pushFx(battle, { kind: 'death', targetUid: enemy.uid, text: 'DROWNED', cls: 'death' });
  } else if (enemy.boss && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.moveIndex = 0;
    enemy.strength += 2;
    pushFx(battle, { kind: 'banner', text: 'THE DEEP BELL CRACKS — SHE ENRAGES!' });
    pushFx(battle, { kind: 'bell' });
  }
  return dealt;
}

function applyDamageToPlayer(game, rawAmount) {
  const battle = game.battle;
  const run = game.run;
  let amount = rawAmount;
  if (battle.player.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(battle.player.block, amount);
  battle.player.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  pushFx(battle, {
    kind: 'damage', targetUid: 'player',
    text: blocked > 0 && dealt === 0 ? 'BLOCKED' : `-${dealt}`,
    cls: dealt > 0 ? 'dmg player-dmg' : 'blocked',
  });
  return dealt;
}

function healPlayer(game, amount) {
  const run = game.run;
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  if (healed > 0 && game.battle) {
    pushFx(game.battle, { kind: 'damage', targetUid: 'player', text: `+${healed}`, cls: 'heal' });
  }
  return healed;
}

function gainBlock(game, amount) {
  const battle = game.battle;
  const total = amount + battle.player.dexterity;
  battle.player.block += total;
  pushFx(battle, { kind: 'damage', targetUid: 'player', text: `+${total} Block`, cls: 'block-fx' });
}

function playCard(game, cardUid, targetUid) {
  const battle = game.battle;
  const index = battle.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return { ok: false, error: 'Card not in hand' };
  const card = battle.hand[index];
  const def = cardDef(card);
  const cost = cardCost(game, card);
  if (cost > battle.energy) return { ok: false, error: 'Not enough Flame' };
  let target = null;
  if (def.target === 'enemy') {
    target = battle.enemies.find((e) => e.uid === targetUid && e.alive);
    if (!target) return { ok: false, error: 'Choose a target' };
  }
  battle.energy -= cost;
  if (battle.player.freeNext && def.cost > 0) battle.player.freeNext = false;
  battle.hand.splice(index, 1);
  battle.selectedUid = null;
  pushFx(battle, { kind: 'cardPlay', cardName: def.name });

  const targets = def.target === 'all'
    ? battle.enemies.filter((e) => e.alive)
    : target ? [target] : [];

  if (def.damage) {
    let perHit = def.damage + battle.player.strength;
    if (battle.player.stormJarReady && def.type === 'attack') {
      perHit += 6;
      battle.player.stormJarReady = false;
    }
    if (battle.player.weak > 0) perHit = Math.floor(perHit * 0.75);
    const hits = def.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits && enemy.alive; h++) {
        applyDamageToEnemy(game, enemy, perHit, def.name);
      }
    }
    pushFx(battle, { kind: 'hitSound' });
  }
  for (const enemy of targets) {
    if (!enemy.alive) continue;
    if (def.poison) {
      enemy.poison += def.poison;
      pushFx(battle, { kind: 'damage', targetUid: enemy.uid, text: `Rot ${def.poison}`, cls: 'poison-fx' });
    }
    if (def.vulnerable) enemy.vulnerable += def.vulnerable;
    if (def.weak) enemy.weak += def.weak;
  }
  if (def.block) gainBlock(game, def.block);
  if (def.strength) battle.player.strength += def.strength;
  if (def.dexterity) battle.player.dexterity += def.dexterity;
  if (def.blockPerTurn) battle.player.blockPerTurn += def.blockPerTurn;
  if (def.healPerTurn) battle.player.healPerTurn += def.healPerTurn;
  if (def.drawPerTurn) battle.player.drawPerTurn += def.drawPerTurn;
  if (def.energy) battle.energy += def.energy;
  if (def.heal) healPlayer(game, def.heal);
  if (def.freeNext) battle.player.freeNext = true;
  if (def.draw) drawCards(game, def.draw);

  if (def.exhaust || def.type === 'power') battle.exhaustPile.push(card);
  else battle.discardPile.push(card);

  checkBattleOver(game);
  return { ok: true };
}

function checkBattleOver(game) {
  const battle = game.battle;
  if (!battle || battle.over) return battle ? battle.result : null;
  if (game.run.hp <= 0) {
    game.run.hp = 0;
    battle.over = true;
    battle.result = 'defeat';
  } else if (battle.enemies.every((e) => !e.alive)) {
    battle.over = true;
    battle.result = 'victory';
  }
  return battle.over ? battle.result : null;
}

function intentDamage(enemy, move) {
  if (!move.damage) return 0;
  let perHit = move.damage + enemy.strength;
  if (enemy.weak > 0) perHit = Math.floor(perHit * 0.75);
  return perHit;
}

function describeIntent(enemy) {
  const move = currentMove(enemy);
  const parts = [];
  if (move.damage) {
    const perHit = intentDamage(enemy, move);
    parts.push({ icon: 'attack', text: move.hits ? `${perHit} x ${move.hits}` : `${perHit}` });
  }
  if (move.block) parts.push({ icon: 'defend', text: `${move.block}` });
  if (move.strength) parts.push({ icon: 'buff', text: `+${move.strength} Str` });
  if (move.poison) parts.push({ icon: 'poison', text: `Rot ${move.poison}` });
  if (move.vulnerable) parts.push({ icon: 'hex', text: `Vuln ${move.vulnerable}` });
  if (move.weak) parts.push({ icon: 'hex', text: `Weak ${move.weak}` });
  if (move.summon) parts.push({ icon: 'summon', text: 'Summon' });
  return { label: move.label, parts };
}

function resolveEnemyMove(game, enemy) {
  const battle = game.battle;
  const move = currentMove(enemy);
  pushFx(battle, { kind: 'enemyAct', targetUid: enemy.uid, text: move.label });
  if (move.damage) {
    const perHit = intentDamage(enemy, move);
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) applyDamageToPlayer(game, perHit);
    pushFx(battle, { kind: 'hitSound' });
  }
  if (move.block) {
    enemy.block += move.block;
    pushFx(battle, { kind: 'damage', targetUid: enemy.uid, text: `+${move.block} Block`, cls: 'block-fx' });
  }
  if (move.strength) enemy.strength += move.strength;
  if (move.poison) battle.player.poison += move.poison;
  if (move.vulnerable) battle.player.vulnerable += move.vulnerable;
  if (move.weak) battle.player.weak += move.weak;
  if (move.summon) {
    const aliveCount = battle.enemies.filter((e) => e.alive).length;
    if (aliveCount < 3) {
      const summoned = makeEnemy(move.summon, game.rng, Math.min(game.run.floor, 3));
      battle.enemies.push(summoned);
      pushFx(battle, { kind: 'banner', text: `${summoned.name} rises from the tide!` });
    } else {
      enemy.strength += 2;
      pushFx(battle, { kind: 'damage', targetUid: enemy.uid, text: '+2 Str', cls: 'buff-fx' });
    }
  }
  advanceMove(enemy, game.rng);
}

function endPlayerTurn(game) {
  const battle = game.battle;
  if (battle.over) return;
  // Discard hand except Retain cards; Weak on the player ticks down.
  const kept = [];
  for (const card of battle.hand) {
    if (cardDef(card).retain) kept.push(card);
    else battle.discardPile.push(card);
  }
  battle.hand = kept;
  battle.selectedUid = null;
  if (battle.player.weak > 0) battle.player.weak -= 1;
  battle.banner = 'Enemy turn';
  pushFx(battle, { kind: 'banner', text: 'Enemy turn' });

  // Enemy phase: block expires, Brine Rot ticks, then each intent resolves.
  for (const enemy of battle.enemies) {
    if (!enemy.alive) continue;
    enemy.block = 0;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      game.stats.damageDealt += enemy.poison;
      pushFx(battle, { kind: 'damage', targetUid: enemy.uid, text: `-${enemy.poison}`, cls: 'poison-fx' });
      pushFx(battle, { kind: 'poisonSound' });
      enemy.poison -= 1;
      if (enemy.hp <= 0) {
        enemy.alive = false;
        enemy.hp = 0;
        pushFx(battle, { kind: 'death', targetUid: enemy.uid, text: 'DROWNED', cls: 'death' });
        continue;
      }
      if (enemy.boss && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
        enemy.enraged = true;
        enemy.moveIndex = 0;
        enemy.strength += 2;
        pushFx(battle, { kind: 'banner', text: 'THE DEEP BELL CRACKS — SHE ENRAGES!' });
        pushFx(battle, { kind: 'bell' });
      }
    }
    resolveEnemyMove(game, enemy);
    if (checkBattleOver(game)) return;
  }
  for (const enemy of battle.enemies) {
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
  }
  if (battle.player.vulnerable > 0) battle.player.vulnerable -= 1;
  if (checkBattleOver(game)) return;

  // New player turn: block expires, poison ticks, powers pay out, draw up.
  battle.turn += 1;
  battle.player.block = 0;
  if (battle.player.poison > 0) {
    game.run.hp -= battle.player.poison;
    pushFx(battle, { kind: 'damage', targetUid: 'player', text: `-${battle.player.poison}`, cls: 'poison-fx' });
    battle.player.poison -= 1;
    if (checkBattleOver(game)) return;
  }
  battle.energy = BASE_FLAME;
  if (battle.player.blockPerTurn) gainBlock(game, battle.player.blockPerTurn);
  if (battle.player.healPerTurn) healPlayer(game, battle.player.healPerTurn);
  battle.banner = 'Your turn';
  pushFx(battle, { kind: 'banner', text: `Turn ${battle.turn} — Your turn` });
  pushFx(battle, { kind: 'turnSound' });
  drawCards(game, HAND_SIZE + battle.player.drawPerTurn);
}
