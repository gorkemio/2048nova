import { describe, test, expect, beforeEach, vi } from 'vitest';
import { createEmptyBoard, getEmptyCells, hasAvailableMoves } from './board';
import { spawnTile } from './random';
import { moveBoard } from './move';
import { validateGameState, saveGameState, loadGameState, savePreferences, loadPreferences } from './storage';
import type { GameState, Cell } from './types';

// Helper to create a cell
function makeCell(value: number, row: number, col: number, id = 'test-id'): Cell {
  return { id, value, row, col };
}

describe('2048 Nova - Pure Game Logic', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  // 1. Boş board'a tile ekleme
  test('1. spawnTile adds exactly one tile to an empty board', () => {
    const board = createEmptyBoard();
    const { board: nextBoard, spawned } = spawnTile(board);
    
    expect(spawned).not.toBeNull();
    const emptyCells = getEmptyCells(nextBoard);
    expect(emptyCells.length).toBe(15); // 16 - 1
  });

  // 2. Başlangıçta iki tile oluşması (Bunu useGame testi veya burada board hazırlama testi olarak yapabiliriz)
  test('2. initial board should setup with two spawned tiles', () => {
    let board = createEmptyBoard();
    board = spawnTile(board).board;
    board = spawnTile(board).board;

    const emptyCells = getEmptyCells(board);
    expect(emptyCells.length).toBe(14); // 16 - 2
  });

  // 3. Geçerli hamlede yeni tile eklenmesi
  test('3. valid move updates board and allows tile spawn', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');
    board[0][1] = makeCell(2, 0, 1, 't2');

    const result = moveBoard(board, 'left');
    expect(result.moved).toBe(true);

    const { board: spawnedBoard, spawned } = spawnTile(result.board);
    expect(spawned).not.toBeNull();
    expect(getEmptyCells(spawnedBoard).length).toBe(14); // 1 merged + 1 spawned -> 14 empty
  });

  // 4. Geçersiz hamlede yeni tile eklenmemesi
  test('4. invalid move does not trigger tile spawn', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');

    const result = moveBoard(board, 'left');
    expect(result.moved).toBe(false); // already at the left-most cell
  });

  // 5. Sola hareket
  test('5. moves cells to the left', () => {
    let board = createEmptyBoard();
    board[0][3] = makeCell(2, 0, 3, 't1');

    const result = moveBoard(board, 'left');
    expect(result.moved).toBe(true);
    expect(result.board[0][0]).not.toBeNull();
    expect(result.board[0][0]?.value).toBe(2);
    expect(result.board[0][3]).toBeNull();
  });

  // 6. Sağa hareket
  test('6. moves cells to the right', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');

    const result = moveBoard(board, 'right');
    expect(result.moved).toBe(true);
    expect(result.board[0][3]).not.toBeNull();
    expect(result.board[0][3]?.value).toBe(2);
    expect(result.board[0][0]).toBeNull();
  });

  // 7. Yukarı hareket
  test('7. moves cells up', () => {
    let board = createEmptyBoard();
    board[3][0] = makeCell(2, 3, 0, 't1');

    const result = moveBoard(board, 'up');
    expect(result.moved).toBe(true);
    expect(result.board[0][0]).not.toBeNull();
    expect(result.board[3][0]).toBeNull();
  });

  // 8. Aşağı hareket
  test('8. moves cells down', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');

    const result = moveBoard(board, 'down');
    expect(result.moved).toBe(true);
    expect(result.board[3][0]).not.toBeNull();
    expect(result.board[0][0]).toBeNull();
  });

  // 9. Basit merge: [2, 2, 0, 0] -> [4, 0, 0, 0]
  test('9. simple merge combines values and increases score', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');
    board[0][1] = makeCell(2, 0, 1, 't2');

    const result = moveBoard(board, 'left');
    expect(result.moved).toBe(true);
    expect(result.scoreDelta).toBe(4);
    expect(result.board[0][0]?.value).toBe(4);
    expect(result.board[0][0]?.mergedFrom).toEqual(['t1', 't2']);
    expect(result.board[0][1]).toBeNull();
  });

  // 10. Triple merge: [2, 2, 2, 0] -> [4, 2, 0, 0] (sola)
  test('10. triple merge prioritizes merging in movement direction', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');
    board[0][1] = makeCell(2, 0, 1, 't2');
    board[0][2] = makeCell(2, 0, 2, 't3');

    // Left move
    const resultLeft = moveBoard(board, 'left');
    expect(resultLeft.board[0][0]?.value).toBe(4);
    expect(resultLeft.board[0][1]?.value).toBe(2);

    // Right move: [0, 2, 2, 2] -> [0, 0, 2, 4]
    const resultRight = moveBoard(board, 'right');
    expect(resultRight.board[0][3]?.value).toBe(4);
    expect(resultRight.board[0][2]?.value).toBe(2);
  });

  // 11. Quadruple merge: [2, 2, 2, 2] -> [4, 4, 0, 0]
  test('11. quadruple merge combines into two separate tiles', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');
    board[0][1] = makeCell(2, 0, 1, 't2');
    board[0][2] = makeCell(2, 0, 2, 't3');
    board[0][3] = makeCell(2, 0, 3, 't4');

    const result = moveBoard(board, 'left');
    expect(result.board[0][0]?.value).toBe(4);
    expect(result.board[0][1]?.value).toBe(4);
    expect(result.board[0][2]).toBeNull();
    expect(result.board[0][3]).toBeNull();
  });

  // 12. Karmaşık merge: [2, 2, 4, 4] -> [4, 8, 0, 0]
  test('12. complex merge resolves multiple combinations simultaneously', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(2, 0, 0, 't1');
    board[0][1] = makeCell(2, 0, 1, 't2');
    board[0][2] = makeCell(4, 0, 2, 't3');
    board[0][3] = makeCell(4, 0, 3, 't4');

    const result = moveBoard(board, 'left');
    expect(result.board[0][0]?.value).toBe(4);
    expect(result.board[0][1]?.value).toBe(8);
    expect(result.scoreDelta).toBe(12);
  });

  // 13. Tek bir tile'ın aynı turda iki kez merge olmaması
  test('13. a tile cannot merge twice in a single move', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(4, 0, 0, 't1');
    board[0][1] = makeCell(2, 0, 1, 't2');
    board[0][2] = makeCell(2, 0, 2, 't3');

    const result = moveBoard(board, 'left');
    // [4, 2, 2, 0] -> first 2 and 2 merge to 4. Result: [4, 4, 0, 0].
    // The newly created 4 must NOT merge with the original 4 in cell 0.
    expect(result.board[0][0]?.value).toBe(4);
    expect(result.board[0][1]?.value).toBe(4);
  });

  // 14. Skorun doğru artması
  test('14. score accumulates score delta correctly', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(8, 0, 0, 't1');
    board[0][1] = makeCell(8, 0, 1, 't2');

    const result = moveBoard(board, 'left');
    expect(result.scoreDelta).toBe(16);
  });

  // 15. Board doluyken ve hareket varken oyun kaybetmemeli
  test('15. hasAvailableMoves returns true when board is full but merges are available', () => {
    const board = [
      [makeCell(2, 0, 0), makeCell(4, 0, 1), makeCell(2, 0, 2), makeCell(4, 0, 3)],
      [makeCell(4, 1, 0), makeCell(2, 1, 1), makeCell(4, 1, 2), makeCell(2, 1, 3)],
      [makeCell(2, 2, 0), makeCell(4, 2, 1), makeCell(2, 2, 2), makeCell(4, 2, 3)],
      [makeCell(2, 3, 0), makeCell(2, 3, 1), makeCell(8, 3, 2), makeCell(16, 3, 3)], // Mergables in row 3 (2 & 2)
    ];

    expect(hasAvailableMoves(board)).toBe(true);
  });

  // 16. Board doluyken ve hareket yokken oyun kaybetmeli
  test('16. hasAvailableMoves returns false when board is full and no merges are possible', () => {
    const board = [
      [makeCell(2, 0, 0), makeCell(4, 0, 1), makeCell(8, 0, 2), makeCell(16, 0, 3)],
      [makeCell(32, 1, 0), makeCell(64, 1, 1), makeCell(128, 1, 2), makeCell(256, 1, 3)],
      [makeCell(512, 2, 0), makeCell(1024, 2, 1), makeCell(2, 2, 2), makeCell(4, 2, 3)],
      [makeCell(8, 3, 0), makeCell(16, 3, 1), makeCell(32, 3, 2), makeCell(64, 3, 3)],
    ];

    expect(hasAvailableMoves(board)).toBe(false);
  });

  // 17. 2048 oluştuğunda won state (Bunu custom hook useGame içinde de test edeceğiz)
  test('17. 2048 tile creation logic checks', () => {
    let board = createEmptyBoard();
    board[0][0] = makeCell(1024, 0, 0, 't1');
    board[0][1] = makeCell(1024, 0, 1, 't2');

    const result = moveBoard(board, 'left');
    expect(result.board[0][0]?.value).toBe(2048);
  });

  // 18-20. LocalStorage validations, corrupt data handling
  test('18. validateGameState validates types correctly', () => {
    const validState: GameState = {
      board: createEmptyBoard(),
      score: 100,
      bestScore: 200,
      moves: 5,
      status: 'playing',
      hasSeenWinModal: false,
      canUndo: false,
      previousState: null,
    };

    expect(validateGameState(validState)).toBe(true);
    expect(validateGameState({})).toBe(false);
    expect(validateGameState({ ...validState, score: -100 })).toBe(false); // negative score invalid
    expect(validateGameState({ ...validState, status: 'unknown' })).toBe(false); // invalid status
  });

  test('19-20. localStorage save/load handles corrupt data fallback', () => {
    const validState: GameState = {
      board: createEmptyBoard(),
      score: 100,
      bestScore: 200,
      moves: 5,
      status: 'playing',
      hasSeenWinModal: false,
      canUndo: false,
      previousState: null,
    };

    saveGameState(validState);
    const restored = loadGameState();
    expect(restored).toEqual(validState);

    // Save corrupt state manually
    localStorage.setItem('2048-nova:game-state:v1', '{"score": -100}'); // Invalid
    const fallback = loadGameState();
    expect(fallback).toBeNull();
    // Validate it cleared the key
    expect(localStorage.getItem('2048-nova:game-state:v1')).toBeNull();
  });

  // 21. Theme preference restore
  test('21. savePreferences and loadPreferences restores values', () => {
    savePreferences('light', false);
    const restored = loadPreferences();
    expect(restored).toEqual({ theme: 'light', sound: false });

    // corrupt preferences
    localStorage.setItem('2048-nova:preferences:v1', '{"theme": "blue", "sound": "yes"}');
    expect(loadPreferences()).toBeNull();
  });

  // 22. Random tile mock
  test('22. spawnTile value decision based on mocked random value', () => {
    const board = createEmptyBoard();

    // Mock spawn to yield 4 (randomValueSelect < 0.1)
    const { board: boardWith4 } = spawnTile(board, 0, 0.05);
    const nonNullCells4 = boardWith4.flat().filter(c => c !== null);
    expect(nonNullCells4[0]?.value).toBe(4);

    // Mock spawn to yield 2 (randomValueSelect >= 0.1)
    const { board: boardWith2 } = spawnTile(board, 0, 0.15);
    const nonNullCells2 = boardWith2.flat().filter(c => c !== null);
    expect(nonNullCells2[0]?.value).toBe(2);
  });
});
