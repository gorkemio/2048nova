import type { Board, Cell, Direction, TileValue } from './types';
import { BOARD_SIZE } from './constants';
import { cloneBoard } from './board';

export type MoveResult = {
  board: Board;
  moved: boolean;
  scoreDelta: number;
};

/**
 * Slide and merge a single line (row or column) in 2048 rules.
 * @param line Array of cells of size BOARD_SIZE
 * @returns Resulting line, score delta, and if it moved
 */
function processLine(line: Array<Cell | null>): {
  newLine: Array<Cell | null>;
  scoreDelta: number;
  lineMoved: boolean;
} {
  // 1. Extract non-null cells
  const originalActive = line.filter((cell): cell is Cell => cell !== null);
  
  const mergedLine: Array<Cell> = [];
  let scoreDelta = 0;
  let i = 0;

  while (i < originalActive.length) {
    const current = originalActive[i];
    const next = originalActive[i + 1];

    if (next && current.value === next.value) {
      // Merge happens
      const mergedValue = (current.value * 2) as TileValue;
      scoreDelta += mergedValue;

      mergedLine.push({
        id: current.id, // Keep the ID of the leading tile or create a new ID. Keep leading for key consistency.
        value: mergedValue,
        row: current.row, // Temporary
        col: current.col, // Temporary
        mergedFrom: [current.id, next.id],
      });
      i += 2; // Skip next tile since it merged
    } else {
      // No merge
      mergedLine.push({
        ...current,
        mergedFrom: undefined, // Clear any previous merge flag
      });
      i++;
    }
  }

  // Pad the rest with null
  const newLine: Array<Cell | null> = [...mergedLine];
  while (newLine.length < BOARD_SIZE) {
    newLine.push(null);
  }

  // Check if anything actually changed (either indices shifted or merges happened)
  let lineMoved = false;
  for (let idx = 0; idx < BOARD_SIZE; idx++) {
    const original = line[idx];
    const processed = newLine[idx];

    if (original === null && processed === null) continue;
    if (original === null || processed === null) {
      lineMoved = true;
      break;
    }
    // If IDs are different or value is different, it moved/merged
    if (original.id !== processed.id || original.value !== processed.value) {
      lineMoved = true;
      break;
    }
  }

  return { newLine, scoreDelta, lineMoved };
}

/**
 * Slides the board in the given direction.
 * Returns the new board, if any moves happened, and the score delta.
 */
export function moveBoard(board: Board, direction: Direction): MoveResult {
  const nextBoard = cloneBoard(board);
  let totalScoreDelta = 0;
  let boardMoved = false;

  if (direction === 'left') {
    // Process row by row, from left to right
    for (let r = 0; r < BOARD_SIZE; r++) {
      const line = nextBoard[r];
      const { newLine, scoreDelta, lineMoved } = processLine(line);
      
      // Update coordinates
      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = newLine[c];
        if (cell) {
          cell.row = r;
          cell.col = c;
          if (cell.isNew) {
            delete cell.isNew; // Clear new flag on move
          }
        }
        nextBoard[r][c] = cell;
      }
      
      totalScoreDelta += scoreDelta;
      if (lineMoved) boardMoved = true;
    }
  } else if (direction === 'right') {
    // Process row by row, from right to left
    for (let r = 0; r < BOARD_SIZE; r++) {
      // Reverse the row to process from the right end
      const line = [...nextBoard[r]].reverse();
      const { newLine, scoreDelta, lineMoved } = processLine(line);
      
      // Reverse back to correct board indices (0 index is col 3, 3 index is col 0)
      const reversedNewLine = [...newLine].reverse();

      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = reversedNewLine[c];
        if (cell) {
          cell.row = r;
          cell.col = c;
          if (cell.isNew) {
            delete cell.isNew;
          }
        }
        nextBoard[r][c] = cell;
      }

      totalScoreDelta += scoreDelta;
      if (lineMoved) boardMoved = true;
    }
  } else if (direction === 'up') {
    // Process column by column, from top to bottom
    for (let c = 0; c < BOARD_SIZE; c++) {
      const line = Array.from({ length: BOARD_SIZE }, (_, r) => nextBoard[r][c]);
      const { newLine, scoreDelta, lineMoved } = processLine(line);

      for (let r = 0; r < BOARD_SIZE; r++) {
        const cell = newLine[r];
        if (cell) {
          cell.row = r;
          cell.col = c;
          if (cell.isNew) {
            delete cell.isNew;
          }
        }
        nextBoard[r][c] = cell;
      }

      totalScoreDelta += scoreDelta;
      if (lineMoved) boardMoved = true;
    }
  } else if (direction === 'down') {
    // Process column by column, from bottom to top
    for (let c = 0; c < BOARD_SIZE; c++) {
      const line = Array.from({ length: BOARD_SIZE }, (_, r) => nextBoard[r][c]).reverse();
      const { newLine, scoreDelta, lineMoved } = processLine(line);
      const reversedNewLine = [...newLine].reverse();

      for (let r = 0; r < BOARD_SIZE; r++) {
        const cell = reversedNewLine[r];
        if (cell) {
          cell.row = r;
          cell.col = c;
          if (cell.isNew) {
            delete cell.isNew;
          }
        }
        nextBoard[r][c] = cell;
      }

      totalScoreDelta += scoreDelta;
      if (lineMoved) boardMoved = true;
    }
  }

  return {
    board: nextBoard,
    moved: boardMoved,
    scoreDelta: totalScoreDelta,
  };
}
