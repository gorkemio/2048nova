import type { Board } from './types';
import { BOARD_SIZE } from './constants';

/**
 * Creates an empty BOARD_SIZE x BOARD_SIZE board.
 */
export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
}

/**
 * Finds all empty cells in the given board.
 */
export function getEmptyCells(board: Board): Array<{ row: number; col: number }> {
  const cells: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === null) {
        cells.push({ row: r, col: c });
      }
    }
  }
  return cells;
}

/**
 * Checks if there are any available moves on the board.
 * Returns true if there is at least one empty cell OR if two adjacent cells can merge.
 */
export function hasAvailableMoves(board: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = board[r][c];
      if (cell === null) {
        return true;
      }

      // Check right neighbor
      if (c < BOARD_SIZE - 1) {
        const right = board[r][c + 1];
        if (right === null || right.value === cell.value) {
          return true;
        }
      }

      // Check down neighbor
      if (r < BOARD_SIZE - 1) {
        const down = board[r + 1][c];
        if (down === null || down.value === cell.value) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Performs deep comparison between two boards based on cell value, row and col.
 */
export function areBoardsEqual(boardA: Board, boardB: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cellA = boardA[r][c];
      const cellB = boardB[r][c];

      if (cellA === null && cellB === null) continue;
      if (cellA === null || cellB === null) return false;
      if (cellA.value !== cellB.value || cellA.row !== cellB.row || cellA.col !== cellB.col) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Deeply clones a board.
 */
export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => (cell ? { ...cell, mergedFrom: cell.mergedFrom ? [...cell.mergedFrom] : undefined } : null))
  );
}
