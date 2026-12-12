// render-battle.js — draws the fight: top bar (HP, gold, deck, relics),
// enemies with intent badges and status chips, the Keeper, the fanned hand,
// the Flame orb, draw/discard/exhaust piles and the End Turn button.

const CARD_ART_GLYPHS = {
  lantern_jab: 'flame', salt_guard: 'shield', bell_toll: 'bell', kindle: 'flame',
  riptide_cut: 'wave', barnacle_wall: 'shield', hook_and_drag: 'anchor',
  spark_powder: 'star', tide_reading: 'eye', brine_splash: 'wave',
  gaff_hook: 'anchor', patch_coat: 'heart', venom_tide: 'poison',
  oil_slick: 'hex', double_lantern: 'flame', glass_eel_coil: 'wave',
  storm_glass: 'jar', keepers_stance: 'shield', shatter_wave: 'wave',
  iron_hull: 'anchor', rekindle: 'heart', arc_of_the_bell: 'bell',
  anchor_drop: 'anchor', fog_veil: 'eye', wick_trimmer: 'flame',
  drowned_bell_tolls: 'bell', phoenix_wick: 'flame', maelstrom: 'wave',
  final_light: 'star', leviathan_bite: 'swords', keepers_heart: 'heart',
};

function cardHtml(card, extraClass = '', hotkey = null) {
  const def = cardDef(card);
  const glyph = CARD_ART_GLYPHS[card.id] || 'star';
  return `<div class="card ${def.type} rarity-${def.rarity} ${extraClass}" data-card-uid="${card.uid}">
    <div class="card-cost">${def.cost}</div>
    ${hotkey !== null ? `<div class="hotkey">${hotkey}</div>` : ''}
    <div class="card-name">${def.name}</div>
    <div class="card-art">${glyphSvg(glyph, 52)}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${def.text}</div>
    <div class="rarity-gem"></div>
  </div>`;
}

function topBarHtml(game) {
  const run = game.run;
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.length
    ? run.relics.map((id) => {
        const relic = RELIC_LIBRARY[id];
        return `<div class="relic-chip" title="${relic.name}: ${relic.text}">${glyphSvg(relic.glyph, 21)}</div>`;
      }).join('')
    : '<span class="relic-empty">no relics yet</span>';
  return `<div class="topbar">
    <span class="brand">SALTSPiRE</span>
    <span class="stat">${glyphSvg('heart', 20)}<span class="hp-bar"><span class="hp-fill" style="display:block;width:${hpPct}%"></span><span class="hp-text">${run.hp} / ${run.maxHp} HP</span></span></span>
    <span class="stat" style="color:#ffd98a">${glyphSvg('coin', 20)} <b>${run.gold}</b> gold</span>
    <span class="stat">${glyphSvg('deck', 20)} Deck <b>${run.deck.length}</b></span>
    <span class="stat">Floor <b>${Math.min(run.floor + 1, 9)} / 9</b></span>
    <div class="relic-bar">${relics}</div>
    <button class="top-btn" data-action="view-deck">View Deck</button>
    <button class="top-btn" data-action="toggle-mute">${isMuted() ? 'Sound: OFF' : 'Sound: ON'}</button>
  </div>`;
}

function statusChips(fighter, isPlayer = false) {
  const chips = [];
  if (fighter.poison > 0) chips.push(`<span class="status-chip st-poison">Brine Rot ${fighter.poison}</span>`);
  if (fighter.vulnerable > 0) chips.push(`<span class="status-chip st-vuln">Vulnerable ${fighter.vulnerable}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip st-weak">Weak ${fighter.weak}</span>`);
  if (fighter.strength) chips.push(`<span class="status-chip st-str">Strength ${fighter.strength > 0 ? '+' : ''}${fighter.strength}</span>`);
  if (isPlayer && fighter.dexterity) chips.push(`<span class="status-chip st-str">Dexterity +${fighter.dexterity}</span>`);
  if (isPlayer && fighter.blockPerTurn) chips.push(`<span class="status-chip st-str">Block/turn ${fighter.blockPerTurn}</span>`);
  if (isPlayer && fighter.healPerTurn) chips.push(`<span class="status-chip st-poison">Heal/turn ${fighter.healPerTurn}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

function intentHtml(enemy) {
  if (!enemy.alive) return '<div style="height:42px"></div>';
  const intent = describeIntent(enemy);
  const icons = { attack: 'sword', defend: 'shield', buff: 'buff', poison: 'poison', hex: 'hex', summon: 'summon' };
  const first = intent.parts[0] ? intent.parts[0].icon : 'buff';
  const cls = first === 'defend' ? 'defend-intent'
    : first === 'buff' || first === 'summon' ? 'buff-intent'
    : first === 'hex' || first === 'poison' ? 'hex-intent' : '';
  const parts = intent.parts
    .map((part) => `${glyphSvg(icons[part.icon], 21)} ${part.text}`)
    .join(' &nbsp;');
  return `<div class="intent ${cls}" title="Next move: ${intent.label}">${parts}<span class="intent-label">${intent.label}</span></div>`;
}

function enemyHtml(enemy, leftPct, targetable) {
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const size = enemy.boss ? 215 : enemy.elite ? 185 : 158;
  return `<div class="fighter enemy-slot ${enemy.alive ? '' : 'dead'} ${targetable ? 'targetable' : ''}"
      data-enemy-uid="${enemy.uid}" style="left:${leftPct}%;bottom:272px;transform:translateX(-50%)">
    ${intentHtml(enemy)}
    <div>${creatureSvg(enemy.kind, enemy.hue, size)}</div>
    <div class="name-plate">${enemy.name}${enemy.enraged ? ' — ENRAGED' : ''}</div>
    <div class="hp-bar"><span class="hp-fill" style="display:block;width:${hpPct}%"></span><span class="hp-text">${enemy.hp} / ${enemy.maxHp}</span></div>
    ${enemy.block > 0 ? `<div class="block-badge">${glyphSvg('shield', 15)} ${enemy.block} Block</div>` : ''}
    ${statusChips(enemy)}
  </div>`;
}

function battleHtml(game) {
  const battle = game.battle;
  const run = game.run;
  const selected = battle.hand.find((c) => c.uid === battle.selectedUid);
  const targeting = selected && cardDef(selected).target === 'enemy';
  const alive = battle.enemies;
  const slots = alive.length === 1 ? [63] : alive.length === 2 ? [54, 76] : [45, 63, 81];
  const enemies = alive.map((enemy, i) => enemyHtml(enemy, slots[i] || 63, targeting && enemy.alive)).join('');

  const handCount = battle.hand.length;
  const hand = battle.hand.map((card, i) => {
    const def = cardDef(card);
    const cost = battle.player.freeNext ? 0 : def.cost;
    const angle = handCount > 1 ? (i - (handCount - 1) / 2) * 4.5 : 0;
    const lift = handCount > 1 ? Math.abs(i - (handCount - 1) / 2) * 7 : 0;
    const cls = `${card.uid === battle.selectedUid ? 'selected' : ''} ${cost > battle.energy ? 'unplayable' : ''}`;
    return `<div style="transform:rotate(${angle}deg) translateY(${lift}px);z-index:${i + 1}">${cardHtml(card, cls, i + 1)}</div>`;
  }).join('');

  const hint = targeting
    ? `Choose a target for ${cardDef(selected).name} — or click the card again to cancel`
    : battle.banner === 'Enemy turn' ? 'The drowned are moving...'
    : 'Click a card to play it · Keys 1-9 select · Space ends turn';

  return `${topBarHtml(game)}
  <div class="screen">
    <div class="battle-field" id="battle-field">
      <div class="battle-floor"></div>
      <div class="turn-banner">${battle.banner}${battle.turn > 1 ? ` · Turn ${battle.turn}` : ''}</div>
      <div class="fighter" data-fighter="player" style="left:13%;bottom:272px;transform:translateX(-50%)">
        <div style="height:42px"></div>
        <div>${keeperSvg(178)}</div>
        <div class="name-plate">The Lantern Keeper</div>
        <div class="hp-bar"><span class="hp-fill" style="display:block;width:${Math.max(0, Math.round((run.hp / run.maxHp) * 100))}%"></span><span class="hp-text">${run.hp} / ${run.maxHp}</span></div>
        ${battle.player.block > 0 ? `<div class="block-badge">${glyphSvg('shield', 15)} ${battle.player.block} Block</div>` : ''}
        ${statusChips(battle.player, true)}
      </div>
      ${enemies}
      <div class="battle-hint">${hint}</div>
      <div class="hand-zone">
        <div class="flame-orb"><div class="flame-num">${battle.energy}</div><div class="flame-label">FLAME</div></div>
        <div class="pile draw-pile">${glyphSvg('deck', 30)}<div class="pile-count">${battle.drawPile.length}</div><div class="pile-label">DRAW PILE</div></div>
        <div class="hand">${hand}</div>
        <div class="pile exhaust-pile">${glyphSvg('exhaust', 24)}<div class="pile-count" style="font-size:22px">${battle.exhaustPile.length}</div><div class="pile-label">EXHAUST</div></div>
        <div class="pile discard-pile">${glyphSvg('discard', 30)}<div class="pile-count">${battle.discardPile.length}</div><div class="pile-label">DISCARD</div></div>
        <button class="end-turn-btn" data-action="end-turn">END TURN<small>Space</small></button>
      </div>
    </div>
  </div>`;
}
