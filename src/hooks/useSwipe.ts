import { useRef } from 'react';
import type { TouchEvent } from 'react';
import type { Direction } from '../game/types';

interface SwipeHandlers {
  onTouchStart: (e: TouchEvent) => void;
  onTouchMove: (e: TouchEvent) => void;
  onTouchEnd: (e: TouchEvent) => void;
}

/**
 * Custom React hook to detect swipe gestures on a DOM element.
 * Callbacks onSwipe with Direction when threshold is crossed.
 */
export function useSwipe(
  onSwipe: (direction: Direction) => void,
  threshold = 40
): SwipeHandlers {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const touchEnd = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
    touchEnd.current = null;
  };

  const onTouchMove = (e: TouchEvent) => {
    if (!touchStart.current) return;
    const touch = e.touches[0];
    touchEnd.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return;

    const diffX = touchEnd.current.x - touchStart.current.x;
    const diffY = touchEnd.current.y - touchStart.current.y;

    const absX = Math.abs(diffX);
    const absY = Math.abs(diffY);

    // Only trigger if movement crosses threshold
    if (Math.max(absX, absY) > threshold) {
      if (absX > absY) {
        // Horizontal move
        onSwipe(diffX > 0 ? 'right' : 'left');
      } else {
        // Vertical move
        onSwipe(diffY > 0 ? 'down' : 'up');
      }
    }

    // Reset touch trackers
    touchStart.current = null;
    touchEnd.current = null;
  };

  return { onTouchStart, onTouchMove, onTouchEnd };
}
