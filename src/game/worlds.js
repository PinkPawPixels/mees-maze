// The four worlds. Every 25 levels the maze changes its look.

export const WORLDS = [
  {
    id: 'garden', name: 'Flower Garden', emoji: '🌷', from: 1, to: 25,
    background: '#e6f5d8', floorA: '#f6fbea', floorB: '#eef7dc',
    wall: '#62b35d', wallTop: '#8fd47f', wallEdge: '#418c3e',
  },
  {
    id: 'candy', name: 'Candy Land', emoji: '🍭', from: 26, to: 50,
    background: '#ffe3f0', floorA: '#fff5fa', floorB: '#ffeaf3',
    wall: '#ff8fc0', wallTop: '#ffd3e6', wallEdge: '#e2679f',
  },
  {
    id: 'snow', name: 'Snowy Land', emoji: '❄️', from: 51, to: 75,
    background: '#e2f0ff', floorA: '#f4faff', floorB: '#e8f3fe',
    wall: '#7db3e6', wallTop: '#ffffff', wallEdge: '#5a8fc6',
  },
  {
    id: 'spooky', name: 'Spooky Castle', emoji: '🏰', from: 76, to: 100,
    background: '#3a2f52', floorA: '#e4dfee', floorB: '#d9d3e6',
    wall: '#5d4d80', wallTop: '#7f6ea6', wallEdge: '#3f3359',
  },
];

// Super Mee "Magic Lands": pick one of these and every level looks like it.
export const SUPER_LANDS = [
  {
    id: 'sea', name: 'Under the Sea', emoji: '🐠',
    background: '#1f6fa8', floorA: '#d6f2ff', floorB: '#c6ebfb',
    wall: '#2fa3c9', wallTop: '#6fd3e8', wallEdge: '#1d7896',
  },
  {
    id: 'space', name: 'Outer Space', emoji: '🚀',
    background: '#1b1840', floorA: '#e6e3f7', floorB: '#d8d4ef',
    wall: '#4b3f8f', wallTop: '#7466c4', wallEdge: '#2f2766',
  },
  {
    id: 'jungle', name: 'Jungle', emoji: '🌴',
    background: '#2f6b3a', floorA: '#f1f3d8', floorB: '#e6ebc8',
    wall: '#3f8f45', wallTop: '#6cc05a', wallEdge: '#2b6a30',
  },
  {
    id: 'beach', name: 'Sunny Beach', emoji: '🏖️',
    background: '#8fd8f0', floorA: '#fff6dc', floorB: '#fcefcb',
    wall: '#e8c47e', wallTop: '#f7dea4', wallEdge: '#c29a55',
  },
  {
    id: 'clouds', name: 'Rainbow Clouds', emoji: '🌈',
    background: '#c9e6ff', floorA: '#fdf8ff', floorB: '#f4ecfb',
    wall: '#c9b4f2', wallTop: '#efe6ff', wallEdge: '#9c84d6',
  },
];

export function landById(id) {
  return SUPER_LANDS.find((l) => l.id === id) || null;
}

export function worldFor(level) {
  return WORLDS.find((w) => level >= w.from && level <= w.to) || WORLDS[0];
}
