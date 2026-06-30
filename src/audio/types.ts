export type AudioEvent = 
  | 'move'
  | 'merge'
  | 'spawn'
  | 'undo'
  | 'newGame'
  | 'win'
  | 'gameOver';

export interface AudioEngineConfig {
  soundEnabled: boolean;
}
