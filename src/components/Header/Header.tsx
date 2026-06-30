import React from 'react';
import styles from './Header.module.css';

interface HeaderProps {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onShowHelp: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  soundEnabled,
  onToggleTheme,
  onToggleSound,
  onShowHelp,
}) => {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <h1 className={styles.title}>2048 Nova</h1>
        <span className={styles.subtitle}>Classic Puzzle</span>
      </div>
      <div className={styles.actions}>
        {/* Toggle Theme */}
        <button
          className={styles.iconBtn}
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? (
            // Sun Icon
            <svg className={styles.icon} viewBox="0 0 24 24">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.41zm-12.37 12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.41z" />
            </svg>
          ) : (
            // Moon Icon
            <svg className={styles.icon} viewBox="0 0 24 24">
              <path d="M12.3 22h-.1c-5.5 0-10-4.5-10-10 0-4.8 3.4-8.9 8-9.8.5-.1 1 .3.9.8-.1.4-.1.8-.1 1.2 0 4.4 3.6 8 8 8 .4 0 .8 0 1.2-.1.5-.1.9.4.8.9-.9 4.6-5 8-9.8 8zm-6.2-10c0 3.3 2.7 6 6 6 2.4 0 4.5-1.4 5.4-3.5-.8.3-1.6.5-2.5.5-5.5 0-10-4.5-10-10 0-.9.2-1.7.5-2.5-2.1.9-3.4 3-3.4 5.5z" />
            </svg>
          )}
        </button>

        <button
          className={styles.iconBtn}
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Disable game sounds' : 'Enable game sounds'}
          title={soundEnabled ? 'Disable game sounds' : 'Enable game sounds'}
        >
          {soundEnabled ? (
            // Speaker Loud Icon
            <svg className={styles.icon} viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          ) : (
            // Speaker Muted Icon
            <svg className={styles.icon} viewBox="0 0 24 24">
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
            </svg>
          )}
        </button>

        {/* Show Help */}
        <button
          className={styles.iconBtn}
          onClick={onShowHelp}
          aria-label="How to play / game rules"
          title="How to play / game rules"
        >
          {/* Help/Question Icon */}
          <svg className={styles.icon} viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z" />
          </svg>
        </button>
      </div>
    </header>
  );
};
