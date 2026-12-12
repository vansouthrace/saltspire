// render-map.js — draws the branching climb: SVG paths between rooms, the
// golden trail already walked, pulsing reachable rooms, and the Deep Bell
// waiting at the top of the spire.

function roomPosition(map, room) {
  const floorRooms = map.floors[room.floor];
  const x = room.type === 'boss' ? 50 : ((room.index + 0.5) / floorRooms.length) * 100;
  // Floor 0 at the bottom, boss at the top; jitter keeps it hand-drawn.
  const y = 94 - (room.floor / (map.floorCount - 1)) * 86 + (room.jitter - 0.5) * 2.4;
  return { x, y };
}

function mapHtml(game) {
  const map = game.map;
  const reachable = reachableRooms(map, game.currentRoomUid);
  const current = game.currentRoomUid ? findRoom(map, game.currentRoomUid) : null;

  let paths = '';
  for (const floor of map.floors) {
    for (const room of floor) {
      const from = roomPosition(map, room);
      for (const nextUid of room.next) {
        const target = findRoom(map, nextUid);
        const to = roomPosition(map, target);
        const walked = room.visited && target.visited;
        const open = current && current.uid === room.uid && reachable.includes(nextUid);
        const stroke = walked ? '#f2b04a' : open ? '#ffe9a8' : '#2e5a6b';
        const width = walked || open ? 4.5 : 2.5;
        const dash = walked || open ? '' : 'stroke-dasharray="7 7"';
        paths += `<line x1="${from.x}%" y1="${from.y}%" x2="${to.x}%" y2="${to.y}%" stroke="${stroke}" stroke-width="${width}" ${dash} stroke-linecap="round"/>`;
      }
    }
  }

  let nodes = '';
  for (const floor of map.floors) {
    for (const room of floor) {
      const pos = roomPosition(map, room);
      const isReachable = reachable.includes(room.uid) && !room.cleared;
      const cls = [
        'map-node', room.type,
        isReachable ? 'reachable' : '',
        room.visited ? 'visited' : '',
        current && current.uid === room.uid ? 'current' : '',
        !isReachable && !room.visited ? 'locked' : '',
      ].join(' ');
      const glyphSize = room.type === 'boss' ? 38 : 26;
      nodes += `<button class="${cls}" style="left:${pos.x}%;top:${pos.y}%"
        ${isReachable ? `data-action="enter-room" data-room-uid="${room.uid}"` : 'disabled'}
        title="${ROOM_LABELS[room.type]} — floor ${room.floor + 1}">
        ${glyphSvg(ROOM_GLYPHS[room.type], glyphSize)}
        <span class="node-label">${ROOM_LABELS[room.type]}</span>
      </button>`;
    }
  }

  const where = current
    ? `You stand on floor ${current.floor + 1}. The golden rooms above are within reach.`
    : 'The tide is rising. Choose your first room at the base of the spire.';

  return `${topBarHtml(game)}
  <div class="screen">
    <div class="map-wrap">
      <div class="map-side">
        <h2>Climb the Saltspire</h2>
        <p>${where}</p>
        <p>Every path braids upward to <b style="color:#7ad6f0">Mother of the Deep Bell</b>. Draft cards, hoard relics, and keep the lantern lit.</p>
        <div class="legend">
          <span>${glyphSvg('swords', 20)} Battle — draft a card</span>
          <span>${glyphSvg('skull', 20)} Elite — win a relic</span>
          <span>${glyphSvg('campfire', 20)} Rest — heal or upgrade</span>
          <span>${glyphSvg('coin', 20)} Shop — cards, relics, removal</span>
          <span>${glyphSvg('question', 20)} Event — risk for reward</span>
          <span>${glyphSvg('chest', 20)} Treasure — a free relic</span>
          <span>${glyphSvg('bell', 20)} Boss — end the tolling</span>
        </div>
      </div>
      <div class="map-board">
        <svg class="map-svg">${paths}</svg>
        ${nodes}
      </div>
    </div>
  </div>`;
}
