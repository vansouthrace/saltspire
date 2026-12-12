// run-map.js — generates the branching climb up the Saltspire: floors of
// rooms (battle, elite, rest, shop, event, treasure) wired to the floor above,
// ending at the boss. The renderer draws it; main.js walks it.

const ROOM_LABELS = {
  battle: 'Battle',
  elite: 'ELITE',
  rest: 'Rest',
  shop: 'Shop',
  event: '??? Event',
  treasure: 'Treasure',
  boss: 'THE DEEP BELL',
};

const ROOM_GLYPHS = {
  battle: 'swords',
  elite: 'skull',
  rest: 'campfire',
  shop: 'coin',
  event: 'question',
  treasure: 'chest',
  boss: 'bell',
};

const FLOORS = 8;

function rollRoomType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return rng.chance(0.6) ? 'rest' : 'shop';
  return rng.weightedPick([
    { value: 'battle', weight: 46 },
    { value: 'elite', weight: floor >= 2 ? 14 : 0 },
    { value: 'event', weight: 16 },
    { value: 'rest', weight: 10 },
    { value: 'shop', weight: 8 },
    { value: 'treasure', weight: 6 },
  ]);
}

function generateRunMap(rng) {
  const floors = [];
  let uid = 1;
  for (let floor = 0; floor < FLOORS; floor++) {
    const width = floor === 0 ? 3 : rng.int(3, 4);
    const rooms = [];
    for (let i = 0; i < width; i++) {
      rooms.push({
        uid: uid++, floor, index: i,
        type: rollRoomType(rng, floor),
        next: [], visited: false, cleared: false,
        jitter: rng.next(),
      });
    }
    floors.push(rooms);
  }
  // Guarantee one treasure and one shop somewhere in the middle floors.
  const mid = floors.slice(2, 6).flat();
  const plain = mid.filter((r) => r.type === 'battle');
  if (plain.length >= 2) {
    plain[0].type = 'treasure';
    plain[plain.length - 1].type = 'shop';
  }
  // Wire each room to 1-2 rooms on the floor above, preferring near columns
  // so paths braid and merge instead of crossing wildly.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = floors[floor];
    const above = floors[floor + 1];
    for (const room of here) {
      const column = (room.index + 0.5) / here.length;
      const sorted = above
        .map((target) => ({ target, dist: Math.abs((target.index + 0.5) / above.length - column) + rng.next() * 0.12 }))
        .sort((a, b) => a.dist - b.dist);
      room.next.push(sorted[0].target.uid);
      if (sorted[1] && rng.chance(0.55)) room.next.push(sorted[1].target.uid);
    }
    // Every room above must be reachable from somewhere below.
    for (const target of above) {
      if (!here.some((room) => room.next.includes(target.uid))) {
        const column = (target.index + 0.5) / above.length;
        const nearest = here
          .slice()
          .sort((a, b) =>
            Math.abs((a.index + 0.5) / here.length - column) -
            Math.abs((b.index + 0.5) / here.length - column))[0];
        nearest.next.push(target.uid);
      }
    }
  }
  const boss = {
    uid: uid++, floor: FLOORS, index: 0, type: 'boss',
    next: [], visited: false, cleared: false, jitter: 0.5,
  };
  for (const room of floors[FLOORS - 1]) room.next = [boss.uid];
  floors.push([boss]);
  return { floors, bossUid: boss.uid, floorCount: FLOORS + 1 };
}

function findRoom(map, uid) {
  for (const floor of map.floors) {
    const room = floor.find((r) => r.uid === uid);
    if (room) return room;
  }
  return null;
}

function reachableRooms(map, currentUid) {
  if (currentUid === null) return map.floors[0].map((r) => r.uid);
  const current = findRoom(map, currentUid);
  return current ? current.next.slice() : [];
}
