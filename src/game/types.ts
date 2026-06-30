export type TileValue = number;

export type Cell = {
  id: string;
  value: TileValue;
  row: number;
  col: number;
  mergedFrom?: string[];
  isNew?: boolean;
};

export type Board = Array<Array<Cell | null>>;

export type Direction = "up" | "down" | "left" | "right";

export type GameStatus = "playing" | "won" | "lost";

export type PreviousGameState = {
  board: Board;
  score: number;
  moves: number;
  status: GameStatus;
  hasSeenWinModal: boolean;
  canUndo: boolean;
};

export type GameState = {
  board: Board;
  score: number;
  bestScore: number;
  moves: number;
  status: GameStatus;
  hasSeenWinModal: boolean;
  canUndo: boolean;
  previousState: PreviousGameState | null;
};
