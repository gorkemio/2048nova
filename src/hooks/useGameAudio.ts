import { useEffect, useRef } from 'react';
import type { Board, GameStatus } from '../game/types';
import audioEngine from '../audio/audioEngine';

interface UseGameAudioParams {
  board: Board;
  score: number;
  moves: number;
  status: GameStatus;
  soundEnabled: boolean;
}

export function useGameAudio({
  board,
  score,
  moves,
  status,
  soundEnabled,
}: UseGameAudioParams) {
  const prevMovesRef = useRef<number>(moves);
  const prevScoreRef = useRef<number>(score);
  const prevStatusRef = useRef<GameStatus>(status);
  const isFirstRender = useRef<boolean>(true);

  // Sync preference with audio engine
  useEffect(() => {
    audioEngine.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    // Skip audio trigger on initial mount/restore to satisfy autoplay restrictions
    if (isFirstRender.current) {
      prevMovesRef.current = moves;
      prevScoreRef.current = score;
      prevStatusRef.current = status;
      isFirstRender.current = false;
      return;
    }

    // 1. Check game over state
    if (status === 'lost' && prevStatusRef.current !== 'lost') {
      audioEngine.trigger('gameOver');
    }
    // 2. Check game win state (first 2048)
    else if (status === 'won' && prevStatusRef.current !== 'won') {
      audioEngine.trigger('win');
    }
    // 3. New Game start detection
    else if (moves === 0 && prevMovesRef.current > 0) {
      audioEngine.trigger('newGame');
    }
    // 4. Undo detection
    else if (moves < prevMovesRef.current) {
      audioEngine.trigger('undo');
    }
    // 5. Valid Move detection
    else if (moves > prevMovesRef.current) {
      const scoreDelta = score - prevScoreRef.current;
      if (scoreDelta > 0) {
        // Find maximum value from merged cells
        const mergedCells = board.flat().filter(
          (cell) => cell !== null && cell.mergedFrom && cell.mergedFrom.length > 0
        );
        const maxMergedValue = mergedCells.length > 0 
          ? Math.max(...mergedCells.map((c) => c!.value)) 
          : 8;

        audioEngine.trigger('merge', maxMergedValue);
      } else {
        audioEngine.trigger('move');
      }

      // Slightly delay spawn audio to align with CSS sliding animation (100ms)
      const timer = setTimeout(() => {
        audioEngine.trigger('spawn');
      }, 100);

      return () => clearTimeout(timer);
    }

    // Update trackers
    prevMovesRef.current = moves;
    prevScoreRef.current = score;
    prevStatusRef.current = status;
  }, [board, score, moves, status]);
}
export default useGameAudio;
