export type TileType = 'path' | 'grass' | 'block' | 'npc' | 'start';

// Row 0 is the top of the map. Columns run left to right.
export const GRID: TileType[][] = [
  ['block', 'block', 'npc', 'block', 'block', 'block'],
  ['path', 'path', 'path', 'path', 'path', 'path'],
  ['grass', 'grass', 'path', 'grass', 'grass', 'block'],
  ['npc', 'path', 'path', 'path', 'path', 'npc'],
  ['block', 'path', 'start', 'path', 'grass', 'block'],
];

export const GRID_WIDTH = GRID[0].length;
export const GRID_HEIGHT = GRID.length;

export const START_POSITION = { x: 2, y: 4 };

export function tileAt(x: number, y: number): TileType | undefined {
  return GRID[y]?.[x];
}

export function isWalkable(x: number, y: number): boolean {
  const tile = tileAt(x, y);
  return tile !== undefined && tile !== 'block';
}
