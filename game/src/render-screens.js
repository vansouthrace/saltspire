// render-screens.js — every non-battle screen of Saltspire: title, card
// reward, shop, rest site, events, treasure, deck viewer, card pickers, and
// the victory / defeat summaries that close a run.

function titleHtml(game) {
  return `<div class="screen title-screen">
    <div class="title-art">${spireSvg(420, 372)}</div>
    <div class="title-name">SALTSPiRE</div>
    <div class="title-tag">a roguelike deckbuilder of the drowned bell</div>
    <div class="howto">
      You are the <b>Lantern Keeper</b>. Climb the flooded spire room by room:
      fight the drowned, <b>draft a card</b> after every battle, rest, trade,
      and steal relics from elites. Enemies show their <b>intent</b> above their
      heads — plan your hand around it. Spend <b>Flame</b> wisely, stack
      <b>Brine Rot</b>, <b>Vulnerable</b> and <b>Strength</b> into combos, and
      silence <b>Mother of the Deep Bell</b> at the top. Die, and the tide
      deals you a new deck.
    </div>
    <div class="title-row">
      <button class="big-btn" data-action="start-run">LIGHT THE LANTERN</button>
      <button class="ghost-btn" data-action="start-run-seeded">Same spire (seed ${game.seed % 1000000})</button>
    </div>
    <div class="seed-note">Keyboard: 1-9 select a card · Space / E end turn · Esc close panels</div>
  </div>`;
}

function rewardHtml(game) {
  const reward = game.reward;
  const cards = reward.cards.map((card) =>
    `<div class="choice-card"><div data-action="take-reward-card" data-card-uid="${card.uid}">${cardHtml(card)}</div></div>`,
  ).join('');
  const relicNote = reward.relic
    ? `<span>${glyphSvg(RELIC_LIBRARY[reward.relic].glyph, 24)} Relic: ${RELIC_LIBRARY[reward.relic].name}</span>`
    : '';
  return `${topBarHtml(game)}
  <div class="screen">
    <div class="screen-title">${reward.title}</div>
    <div class="screen-sub">The tide gives up its spoils. Choose one card for your deck — or skip and stay lean.</div>
    <div class="center-col">
      <div class="reward-banner"><span>${glyphSvg('coin', 24)} +${reward.gold} gold</span>${relicNote}</div>
      <div class="choice-row">${cards}</div>
      <button class="ghost-btn" data-action="skip-reward">Skip — take no card</button>
    </div>
  </div>`;
}

function shopHtml(game) {
  const shop = game.shop;
  const cards = shop.cards.map((offer) =>
    `<div class="choice-card ${offer.sold ? 'sold-out' : ''}">
      <div data-action="buy-card" data-card-uid="${offer.card.uid}">${cardHtml(offer.card)}</div>
      <div class="price-tag">${glyphSvg('coin', 18)} ${offer.price} gold</div>
    </div>`,
  ).join('');
  const relicOffer = shop.relic
    ? `<div class="choice-card ${shop.relicSold ? 'sold-out' : ''}">
        <button class="panel" style="cursor:pointer;text-align:center" data-action="buy-relic">
          <div style="color:#ffd98a">${glyphSvg(RELIC_LIBRARY[shop.relic].glyph, 54)}</div>
          <div style="font-size:23px;font-weight:bold;color:#ffe9a8">${RELIC_LIBRARY[shop.relic].name}</div>
          <div style="font-size:16.5px">${RELIC_LIBRARY[shop.relic].text}</div>
        </button>
        <div class="price-tag">${glyphSvg('coin', 18)} ${shop.relicPrice} gold</div>
      </div>`
    : '';
  return `${topBarHtml(game)}
  <div class="screen">
    <div class="screen-title">The Drowned Merchant</div>
    <div class="screen-sub">"Everything washed up eventually, keeper. Even you." &nbsp;·&nbsp; You carry <b style="color:#ffd98a">${game.run.gold} gold</b></div>
    <div class="center-col">
      <div class="choice-row">${cards}${relicOffer}</div>
      <div style="display:flex;gap:16px">
        <button class="ghost-btn" data-action="remove-card-shop" ${shop.removed || game.run.gold < shop.removePrice ? 'disabled' : ''}>
          Remove a card from your deck — ${shop.removePrice} gold
        </button>
        <button class="big-btn" data-action="leave-room">Leave the shop</button>
      </div>
      ${game.message ? `<div style="color:#ffe9a8;font-size:18px">${game.message}</div>` : ''}
    </div>
  </div>`;
}

function restHtml(game) {
  const healAmount = Math.round(game.run.maxHp * 0.3);
  return `${topBarHtml(game)}
  <div class="screen">
    <div class="screen-title">A Dry Landing</div>
    <div class="screen-sub">For once, the water stops at the stairs. Your lantern steadies.</div>
    <div class="center-col">
      <div>${keeperSvg(150)}</div>
      <div class="panel" style="width:640px">
        <button class="choice-btn" data-action="rest-heal">Rest by the lantern
          <small>Heal ${healAmount} HP (30% of max). You are at ${game.run.hp} / ${game.run.maxHp}.</small></button>
        <button class="choice-btn" data-action="rest-upgrade">Hone a card
          <small>Upgrade one card in your deck permanently — bigger numbers, same cost.</small></button>
      </div>
    </div>
  </div>`;
}

function eventHtml(game) {
  const event = game.event;
  const choices = event.choices.map((choice, i) => {
    const disabled = choice.needsGold && game.run.gold < choice.needsGold;
    return `<button class="choice-btn" data-action="event-choice" data-choice="${i}" ${disabled ? 'disabled' : ''}>
      ${choice.label}<small>${choice.detail}${disabled ? ` (needs ${choice.needsGold} gold)` : ''}</small></button>`;
  }).join('');
  return `${topBarHtml(game)}
  <div class="screen">
    <div class="screen-title">${event.title}</div>
    <div class="center-col" style="margin-top:14px">
      <div class="panel" style="width:700px">
        <p>${event.text}</p>
        ${choices}
      </div>
      ${game.message ? `<div style="color:#ffe9a8;font-size:19px">${game.message}</div>` : ''}
    </div>
  </div>`;
}

function treasureHtml(game) {
  const relic = RELIC_LIBRARY[game.treasureRelic];
  return `${topBarHtml(game)}
  <div class="screen">
    <div class="screen-title">Treasure of the Tide</div>
    <div class="screen-sub">A barnacled chest sighs open. Inside, dry as a bone:</div>
    <div class="center-col">
      <div style="color:#ffd98a">${glyphSvg('chest', 110)}</div>
      <div class="panel" style="text-align:center;width:560px">
        <div style="color:#ffd98a">${glyphSvg(relic.glyph, 56)}</div>
        <div style="font-size:30px;font-weight:bold;color:#ffe9a8">${relic.name}</div>
        <p>${relic.text}</p>
      </div>
      <button class="big-btn" data-action="claim-treasure">Claim the relic</button>
    </div>
  </div>`;
}

function deckOverlayHtml(game, mode) {
  // mode: 'view' | 'upgrade' | 'remove'
  const titles = {
    view: `Your Deck (${game.run.deck.length} cards)`,
    upgrade: 'Choose a card to upgrade',
    remove: 'Choose a card to remove forever',
  };
  const sorted = game.run.deck.slice().sort((a, b) =>
    cardDef(a).cost - cardDef(b).cost || cardDef(a).name.localeCompare(cardDef(b).name));
  const cards = sorted.map((card) => {
    const pickable = mode !== 'view' && !(mode === 'upgrade' && card.upgraded);
    const action = mode === 'upgrade' ? 'pick-upgrade' : mode === 'remove' ? 'pick-remove' : '';
    return `<div ${pickable ? `data-action="${action}" data-card-uid="${card.uid}"` : ''}>
      ${cardHtml(card, pickable ? 'pickable' : '')}</div>`;
  }).join('');
  return `<div class="overlay">
    <div class="screen-title" style="margin-top:0">${titles[mode]}</div>
    <div class="deck-grid">${cards}</div>
    <button class="ghost-btn" data-action="close-overlay">Close</button>
  </div>`;
}

function endHtml(game, victory) {
  const stats = game.stats;
  return `<div class="screen">
    <div class="center-col" style="margin-top:44px">
      <div class="${victory ? 'victory-title' : 'defeat-title'}">${victory ? 'THE BELL IS SILENT' : 'THE TIDE TAKES YOU'}</div>
      <div class="screen-sub" style="max-width:720px;font-size:20px">
        ${victory
          ? 'Mother of the Deep Bell sinks beneath a glass-calm sea. Your lantern burns on, keeper of a quiet spire.'
          : 'Your lantern gutters and dies on the flooded stairs. Somewhere below, the bell tolls once for you.'}
      </div>
      <div class="summary-stats">
        <div class="sum"><b>${stats.roomsCleared}</b><span>ROOMS CLEARED</span></div>
        <div class="sum"><b>${game.run.deck.length}</b><span>CARDS IN DECK</span></div>
        <div class="sum"><b>${stats.damageDealt}</b><span>DAMAGE DEALT</span></div>
        <div class="sum"><b>${game.run.relics.length}</b><span>RELICS HELD</span></div>
        <div class="sum"><b>${game.run.gold}</b><span>GOLD CARRIED</span></div>
      </div>
      <div style="display:flex;gap:16px">
        <button class="big-btn" data-action="start-run">CLIMB AGAIN — NEW SPIRE</button>
        <button class="ghost-btn" data-action="start-run-seeded">Retry seed ${game.seed}</button>
      </div>
    </div>
  </div>`;
}
