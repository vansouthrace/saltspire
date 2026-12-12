# Saltspire

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vansouthrace/saltspire/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/vansouthrace/saltspire/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

**A roguelike deckbuilder of the drowned bell.** You are the Lantern Keeper,
climbing a flooded spire room by room. Fight the drowned, draft a card after
every battle, and silence Mother of the Deep Bell at the top — or die and let
the tide deal you a new deck.

## How to play

Open `game/index.html` in any browser (it plays offline, straight from
`file://`). Click **LIGHT THE LANTERN** and pick a glowing room on the map.

- **Battle:** you draw 5 cards and get 3 Flame each turn. Click a card to play
  it; attack cards then ask you to click a target. Enemies show their
  **intent** above their heads — the exact damage, block, hex or summon they
  will do next — so plan your hand around it. **END TURN** (or Space) hands
  the turn to the drowned.
- **Draft:** after each victory, choose 1 of 3 cards (or skip to stay lean).
  Elites also drop a relic.
- **The climb:** a branching map of battles, elites, rest sites (heal or
  upgrade a card), shops (buy cards/relics, remove a card), strange events,
  and treasure — braiding upward to the boss.
- **Combos:** stack Brine Rot (poison), Vulnerable (+50% damage taken), Weak
  (-25% damage dealt), Strength and Dexterity; multi-hit cards, exhaust
  synergies, Retain, free-card tricks and Powers all combine.
- **Keys:** 1–9 select a card, Space/E end turn, Esc closes panels.

## What's inside

- 31 cards across starter/common/uncommon/rare, each with an upgraded "+"
  version — multi-hit, AoE, poison, Powers, Retain, exhaust and free-card
  tricks that combine into plans
- 10 enemy types with readable intent patterns, 2 elites, and a boss who
  enrages at half health and changes her moveset
- 8 passive relics, a gold economy, shops with card removal
- 5 hand-written events with priced risks
- Seeded runs (retry the same spire or roll a new one), run summary on
  victory/defeat, synthesized WebAudio sound with a mute toggle
- All art is inline SVG drawn in code; no assets, no network, no build step

## Source layout

| File | Job |
| --- | --- |
| `game/src/cards.js` | the card library, starter deck, reward rolls |
| `game/src/enemies.js` | enemy stats, intent patterns, encounter rolls |
| `game/src/relics.js` | passive relics and shop pricing |
| `game/src/run-map.js` | branching room map generation |
| `game/src/combat.js` | turn engine: piles, Flame, damage, statuses, boss enrage |
| `game/src/events.js` | event scenes and choices |
| `game/src/art.js` | every SVG: creatures, keeper, glyphs, the spire |
| `game/src/render-battle.js` | battle screen, cards, top bar |
| `game/src/render-map.js` | the climb map |
| `game/src/render-screens.js` | title, reward, shop, rest, event, endings |
| `game/src/audio.js` | WebAudio-synthesized sound effects |
| `game/src/rng.js` | seeded RNG so a seed reproduces a run |
| `game/src/main.js` | state machine, input, effect playback, screenshot staging |
| `main.ts` | hands `game/` + `screenshots/` to `/output` with `dossier.json` |

## License

MIT — see `LICENSE`.
