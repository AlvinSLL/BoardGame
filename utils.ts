import { Tile, TileType, EventConfig } from './types';

export const generateBoard = (size: number, eventConfig: EventConfig): Tile[] => {
  // Initialize with normal tiles, IDs start at 1
  const tiles: Tile[] = Array.from({ length: size }, (_, i) => ({
    id: i + 1,
    type: 'normal',
    description: ''
  }));

  // Set Start and Finish (indices are 0-based)
  tiles[0].type = 'start';
  tiles[0].description = 'Start';
  
  tiles[size - 1].type = 'treasure';
  tiles[size - 1].description = 'Finish';

  // Construct special events list from config
  const specialEvents: TileType[] = [];
  
  // Helper to push multiple items
  const addEvents = (type: TileType, count: number) => {
    for (let i = 0; i < count; i++) specialEvents.push(type);
  };

  addEvents('chest', eventConfig.chest);
  addEvents('bomb', eventConfig.bomb);
  addEvents('advance_2', eventConfig.advance);
  addEvents('back_2', eventConfig.back);

  // Available indices (exclude start: 0 and finish: size-1)
  let availableIndices = Array.from({ length: size - 2 }, (_, i) => i + 1);

  // Helper to shuffle array
  const shuffle = <T>(array: T[]) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  // Shuffle indices to randomize placement
  shuffle(availableIndices);

  // Place events
  for (const eventType of specialEvents) {
    if (availableIndices.length === 0) break;

    let selectedIndex = -1;
    
    // Attempt to find a spot not adjacent to another special tile
    // We try to find a spot where neighbors are normal.
    // However, if the board is very crowded (high event count), strict non-adjacency might be impossible.
    // We prioritize spacing, but fallback to any available spot.
    
    // Try to find a perfect spot first (no special neighbors)
    for (let i = 0; i < availableIndices.length; i++) {
      const idx = availableIndices[i];
      const prev = tiles[idx - 1].type;
      const next = tiles[idx + 1].type;
      
      const isNeighborSpecial = (prev !== 'normal' && prev !== 'start') || (next !== 'normal' && next !== 'treasure');

      if (!isNeighborSpecial) {
        selectedIndex = i;
        break;
      }
    }

    // If no perfect spot, just take the first available one (randomized by shuffle)
    if (selectedIndex === -1) {
      selectedIndex = 0;
    }

    const targetId = availableIndices[selectedIndex];
    
    tiles[targetId].type = eventType;
    if (eventType === 'chest') tiles[targetId].description = 'Treasure Chest';
    if (eventType === 'bomb') tiles[targetId].description = 'Bomb! Go back 1';
    if (eventType === 'advance_2') tiles[targetId].description = 'Speed Up! +2';
    if (eventType === 'back_2') tiles[targetId].description = 'Slip! -2';

    availableIndices.splice(selectedIndex, 1);
  }

  return tiles;
};

export const getContrastColor = (hexOrClass: string) => {
  return 'text-white';
};