import { useState, useEffect, useCallback } from 'react';
import type { GameState, GameStatus, Direction, PreviousGameState } from '../game/types';
import { createEmptyBoard, hasAvailableMoves, cloneBoard } from '../game/board';
import { spawnTile } from '../game/random';
import { moveBoard } from '../game/move';
import { saveGameState, loadGameState, savePreferences, loadPreferences } from '../game/storage';
import { WIN_VALUE } from '../game/constants';

const DEFAULT_STATE: GameState = {
  board: createEmptyBoard(),
  score: 0,
  bestScore: 0,
  moves: 0,
  status: 'playing',
  hasSeenWinModal: false,
  canUndo: false,
  previousState: null,
};

export function useGame() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = loadGameState();
    if (saved) {
      return saved;
    }
    
    // Create new initial state with 2 spawned tiles
    let board = createEmptyBoard();
    const spawn1 = spawnTile(board);
    const spawn2 = spawnTile(spawn1.board);
    
    return {
      ...DEFAULT_STATE,
      board: spawn2.board,
      bestScore: 0, // Will be updated on mount by reading any historical bestScore
    };
  });

  // Sound preference and theme state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Sync preferences and load best score on mount
  useEffect(() => {
    const prefs = loadPreferences();
    if (prefs) {
      setTheme(prefs.theme);
      setSoundEnabled(prefs.sound);
    } else {
      // Check system preference for theme safely
      const hasMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function';
      const systemPrefersDark = hasMatchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(systemPrefersDark ? 'dark' : 'light');
    }

    const saved = loadGameState();
    if (saved) {
      setGameState((prev) => ({
        ...saved,
        bestScore: Math.max(saved.bestScore, prev.bestScore),
      }));
    }
  }, []);

  // Update HTML class when theme changes
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.remove('theme-light');
      root.classList.add('theme-dark');
    } else {
      root.classList.remove('theme-dark');
      root.classList.add('theme-light');
    }
    savePreferences(theme, soundEnabled);
  }, [theme, soundEnabled]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  // Primary movement executor
  const move = useCallback((direction: Direction) => {
    setGameState((prevState) => {
      // If game is already over or won (and win modal is active), don't process
      if (prevState.status === 'lost') {
        return prevState;
      }

      // Execute move
      const { board: movedBoard, moved, scoreDelta } = moveBoard(prevState.board, direction);

      if (!moved) {
        return prevState;
      }

      // Deep clone board and score to save in previousState
      const previousStateStore: PreviousGameState = {
        board: cloneBoard(prevState.board),
        score: prevState.score,
        moves: prevState.moves,
        status: prevState.status,
        hasSeenWinModal: prevState.hasSeenWinModal,
        canUndo: true,
      };

      // Spawn new tile on the moved board
      const { board: boardWithSpawn } = spawnTile(movedBoard);

      const nextScore = prevState.score + scoreDelta;
      const nextBestScore = Math.max(nextScore, prevState.bestScore);
      const nextMoves = prevState.moves + 1;

      // Check win/loss status
      let nextStatus: GameStatus = prevState.status;
      let nextHasSeenWinModal = prevState.hasSeenWinModal;

      // Scan board for WIN_VALUE (2048)
      const hasWonTile = boardWithSpawn.flat().some((cell) => cell && cell.value >= WIN_VALUE);
      
      if (hasWonTile && !prevState.hasSeenWinModal) {
        nextStatus = 'won';
        nextHasSeenWinModal = true;
      }

      // Check if any available moves remain
      if (!hasAvailableMoves(boardWithSpawn)) {
        nextStatus = 'lost';
      }

      const nextState: GameState = {
        board: boardWithSpawn,
        score: nextScore,
        bestScore: nextBestScore,
        moves: nextMoves,
        status: nextStatus,
        hasSeenWinModal: nextHasSeenWinModal,
        canUndo: true,
        previousState: previousStateStore,
      };

      saveGameState(nextState);
      return nextState;
    });
  }, []);

  // Undo the last move
  const undo = useCallback(() => {
    setGameState((prevState) => {
      if (!prevState.canUndo || !prevState.previousState) {
        return prevState;
      }

      const prev = prevState.previousState;

      const nextState: GameState = {
        board: prev.board,
        score: prev.score,
        bestScore: prevState.bestScore, // Preserve historical bestScore
        moves: prev.moves,
        status: prev.status,
        hasSeenWinModal: prev.hasSeenWinModal,
        canUndo: false,
        previousState: null,
      };

      saveGameState(nextState);
      return nextState;
    });
  }, []);

  // Start a fresh game
  const startNewGame = useCallback(() => {
    setGameState((prevState) => {
      let board = createEmptyBoard();
      const spawn1 = spawnTile(board);
      const spawn2 = spawnTile(spawn1.board);

      const nextState: GameState = {
        ...DEFAULT_STATE,
        board: spawn2.board,
        bestScore: prevState.bestScore, // Preserve historical bestScore
      };

      saveGameState(nextState);
      return nextState;
    });
  }, []);

  // Resume play after reaching 2048
  const continuePlaying = useCallback(() => {
    setGameState((prevState) => {
      const nextState: GameState = {
        ...prevState,
        status: 'playing',
      };
      saveGameState(nextState);
      return nextState;
    });
  }, []);

  return {
    board: gameState.board,
    score: gameState.score,
    bestScore: gameState.bestScore,
    moves: gameState.moves,
    status: gameState.status,
    hasSeenWinModal: gameState.hasSeenWinModal,
    canUndo: gameState.canUndo,
    theme,
    soundEnabled,
    move,
    undo,
    startNewGame,
    continuePlaying,
    toggleTheme,
    toggleSound,
  };
}
