import React, { useEffect, useRef } from 'react';
import styles from './ScoreBoard.module.css';

interface ScoreBoardProps {
  score: number;
  bestScore: number;
  moves: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({ score, bestScore, moves }) => {
  const prevScoreRef = useRef(score);
  const liveMessageRef = useRef('');

  useEffect(() => {
    if (score > prevScoreRef.current) {
      const diff = score - prevScoreRef.current;
      liveMessageRef.current = `Score increased by ${diff}. Current score is ${score}.`;
    }
    prevScoreRef.current = score;
  }, [score]);

  return (
    <div className={styles.container}>
      {/* Accessibility Announcement */}
      <div className={styles.liveRegion} aria-live="polite" aria-atomic="true">
        {liveMessageRef.current}
      </div>

      <div className={styles.card} aria-label={`Current Score: ${score}`} data-testid="score-card">
        <span className={styles.label}>Score</span>
        <span className={styles.value} data-testid="score-value">{score}</span>
      </div>

      <div className={styles.card} aria-label={`Best Score: ${bestScore}`} data-testid="best-card">
        <span className={styles.label}>Best</span>
        <span className={styles.value} data-testid="best-value">{bestScore}</span>
      </div>

      <div className={styles.card} aria-label={`Moves: ${moves}`} data-testid="moves-card">
        <span className={styles.label}>Moves</span>
        <span className={styles.value} data-testid="moves-value">{moves}</span>
      </div>
    </div>
  );
};
