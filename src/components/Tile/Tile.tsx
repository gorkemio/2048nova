import React from 'react';
import type { Cell } from '../../game/types';
import styles from './Tile.module.css';

interface TileProps {
  cell: Cell;
}

export const Tile: React.FC<TileProps> = ({ cell }) => {
  const { value, row, col, mergedFrom, isNew } = cell;

  // Determine font size class based on value string length
  const valueStr = value.toString();
  const sizeClass = styles[`size-${valueStr.length}`] || styles['size-5'];

  // Determine color class based on value
  const valueClass = value <= 2048 ? styles[`tile-${value}`] : styles['tile-super'];

  // Determine animation classes
  const animClass = isNew ? styles.spawn : mergedFrom ? styles.pop : '';

  // CSS variables inline to let transform translate correctly
  const style = {
    '--row': row,
    '--col': col,
  } as React.CSSProperties;

  return (
    <div
      className={`${styles.tile} ${animClass}`}
      style={style}
      data-testid={`tile-${row}-${col}`}
    >
      <div className={`${styles.inner} ${valueClass} ${sizeClass}`}>
        {value}
      </div>
    </div>
  );
};
