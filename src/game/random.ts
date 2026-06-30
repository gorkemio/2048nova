import type { Board, Cell, TileValue } from './types';
import { getEmptyCells, cloneBoard } from './board';
import { SPAWN_CHANCE_4 } from './constants';

let idCounter = 0;
export function generateUniqueId(): string {
  idCounter += 1;
  return `tile-${idCounter}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Spawns a new tile on the board in one of the empty cells.
 * Accepts optional random selectors to make the outcome deterministic in tests.
 * @param board Current board
 * @param randomCellSelect Random floating point number [0, 1) for choosing the cell index
 * @param randomValueSelect Random floating point number [0, 1) for choosing the cell value (2 or 4)
 */
export function spawnTile(
  board: Board,
  randomCellSelect = Math.random(),
  randomValueSelect = Math.random()
): { board: Board; spawned: Cell | null } {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) {
    return { board, spawned: null };
  }

  // Select a random empty cell
  const index = Math.floor(randomCellSelect * emptyCells.length);
  const { row, col } = emptyCells[index];

  // Decide value: 4 or 2
  const value: TileValue = randomValueSelect < SPAWN_CHANCE_4 ? 4 : 2;

  const newCell: Cell = {
    id: generateUniqueId(),
    value,
    row,
    col,
    isNew: true,
  };

  const nextBoard = cloneBoard(board);
  nextBoard[row][col] = newCell;

  return { board: nextBoard, spawned: newCell };
}
