import React from 'react';
import type { Board as BoardType, Direction } from '../../game/types';
import { Tile } from '../Tile/Tile';
import { useSwipe } from '../../hooks/useSwipe';
import styles from './Board.module.css';

interface BoardProps {
  board: BoardType;
  onMove: (direction: Direction) => void;
}

export const Board: React.FC<BoardProps> = ({ board, onMove }) => {
  // Setup swipe handlers on the board container
  const swipeHandlers = useSwipe(onMove);

  // Extract all non-null cells
  const activeCells = board.flat().filter((cell): cell is typeof cell & {} => cell !== null);

  // Render 16 background grid slots
  const gridCells = Array.from({ length: 16 }, (_, idx) => (
    <div key={`grid-cell-${idx}`} className={styles.gridCell} />
  ));

  return (
    <div
      className={styles.boardContainer}
      {...swipeHandlers}
      role="application"
      aria-label="2048 Game Board"
      tabIndex={0} // Allows keyboard focus on the board area
    >
      {/* Background static cells */}
      <div className={styles.grid}>{gridCells}</div>

      {/* Foreground sliding tiles */}
      <div className={styles.tileContainer}>
        {activeCells.map((cell) => (
          <Tile key={cell.id} cell={cell} />
        ))}
      </div>
    </div>
  );
};
