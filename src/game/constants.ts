export const BOARD_SIZE = 4;
export const SPAWN_CHANCE_4 = 0.1; // %10 chance of spawning a 4, %90 chance of 2
export const WIN_VALUE = 2048;

export const LOCAL_STORAGE_GAME_KEY = '2048-nova:game-state:v1';
export const LOCAL_STORAGE_PREFS_KEY = '2048-nova:preferences:v1';

export const DIRECTION_MAP = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
} as const;
