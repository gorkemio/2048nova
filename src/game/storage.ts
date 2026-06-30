import type { GameState, Cell, Board } from './types';
import { LOCAL_STORAGE_GAME_KEY, LOCAL_STORAGE_PREFS_KEY, BOARD_SIZE } from './constants';

function isCell(obj: any): obj is Cell {
  if (!obj || typeof obj !== 'object') return false;
  return (
    typeof obj.id === 'string' &&
    typeof obj.value === 'number' &&
    typeof obj.row === 'number' &&
    typeof obj.col === 'number'
  );
}

function isBoard(obj: any): obj is Board {
  if (!Array.isArray(obj) || obj.length !== BOARD_SIZE) return false;
  for (let r = 0; r < BOARD_SIZE; r++) {
    const row = obj[r];
    if (!Array.isArray(row) || row.length !== BOARD_SIZE) return false;
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = row[c];
      if (cell !== null && !isCell(cell)) return false;
    }
  }
  return true;
}

/**
 * Validates whether the given object conforms to the GameState structure.
 */
export function validateGameState(state: any): state is GameState {
  if (!state || typeof state !== 'object') return false;

  const validBoard = isBoard(state.board);
  const validScore = typeof state.score === 'number' && state.score >= 0;
  const validBestScore = typeof state.bestScore === 'number' && state.bestScore >= 0;
  const validMoves = typeof state.moves === 'number' && state.moves >= 0;
  const validStatus = ['playing', 'won', 'lost'].includes(state.status);
  const validSeenWin = typeof state.hasSeenWinModal === 'boolean';
  const validCanUndo = typeof state.canUndo === 'boolean';

  // previousState can be null or a valid PreviousGameState
  let validPrevState = state.previousState === null;
  if (state.previousState && typeof state.previousState === 'object') {
    const prev = state.previousState;
    validPrevState =
      isBoard(prev.board) &&
      typeof prev.score === 'number' &&
      prev.score >= 0;
  }

  return (
    validBoard &&
    validScore &&
    validBestScore &&
    validMoves &&
    validStatus &&
    validSeenWin &&
    validCanUndo &&
    validPrevState
  );
}

/**
 * Saves the game state to LocalStorage inside a try-catch.
 */
export function saveGameState(state: GameState): void {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(LOCAL_STORAGE_GAME_KEY, serialized);
  } catch (e) {
    console.error('Failed to save game state to LocalStorage:', e);
  }
}

/**
 * Loads game state from LocalStorage, validates it, and returns it.
 * If corrupt, removes it and returns null.
 */
export function loadGameState(): GameState | null {
  try {
    const serialized = localStorage.getItem(LOCAL_STORAGE_GAME_KEY);
    if (!serialized) return null;

    const parsed = JSON.parse(serialized);
    if (validateGameState(parsed)) {
      return parsed;
    } else {
      console.warn('Corrupted game state found in LocalStorage. Cleaning up.');
      localStorage.removeItem(LOCAL_STORAGE_GAME_KEY);
      return null;
    }
  } catch (e) {
    console.error('Failed to load game state from LocalStorage:', e);
    return null;
  }
}

/**
 * Clears active game state from LocalStorage but preserves Best Score.
 */
export function clearGameState(): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_GAME_KEY);
  } catch (e) {
    console.error('Failed to clear game state from LocalStorage:', e);
  }
}

export type UserPreferences = {
  theme: 'dark' | 'light';
  sound: boolean;
};

/**
 * Saves user preferences to LocalStorage.
 */
export function savePreferences(theme: 'dark' | 'light', sound: boolean): void {
  try {
    const serialized = JSON.stringify({ theme, sound });
    localStorage.setItem(LOCAL_STORAGE_PREFS_KEY, serialized);
  } catch (e) {
    console.error('Failed to save preferences to LocalStorage:', e);
  }
}

/**
 * Loads user preferences from LocalStorage.
 */
export function loadPreferences(): UserPreferences | null {
  try {
    const serialized = localStorage.getItem(LOCAL_STORAGE_PREFS_KEY);
    if (!serialized) return null;

    const parsed = JSON.parse(serialized);
    if (
      parsed &&
      (parsed.theme === 'dark' || parsed.theme === 'light') &&
      typeof parsed.sound === 'boolean'
    ) {
      return parsed;
    }
    return null;
  } catch (e) {
    console.error('Failed to load preferences from LocalStorage:', e);
    return null;
  }
}
