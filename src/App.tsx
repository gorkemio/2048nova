import React, { useState, useEffect } from 'react';
import { useGame } from './hooks/useGame';
import { useGameAudio } from './hooks/useGameAudio';
import { Header } from './components/Header/Header';
import { ScoreBoard } from './components/ScoreBoard/ScoreBoard';
import { Controls } from './components/Controls/Controls';
import { Board } from './components/Board/Board';
import { Modal } from './components/Modal/Modal';
import { UpdateToast } from './components/UpdateToast/UpdateToast';
import { DIRECTION_MAP } from './game/constants';
import type { Direction } from './game/types';

export const App: React.FC = () => {
  const {
    board,
    score,
    bestScore,
    moves,
    status,
    canUndo,
    theme,
    soundEnabled,
    move,
    undo,
    startNewGame,
    continuePlaying,
    toggleTheme,
    toggleSound,
  } = useGame();

  // Entegre edilen Web Audio event dinleyicisi
  useGameAudio({
    board,
    score,
    moves,
    status,
    soundEnabled,
  });

  // Dialog visual states
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Sync online status safely
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => setIsOffline(true);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  // Trigger win modal only when status turns to 'won'
  useEffect(() => {
    if (status === 'won') {
      setShowWinModal(true);
    }
  }, [status]);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement;
      
      // Stop keyboard movements if user has focused an interactive UI button
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          (active.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')))
      ) {
        return;
      }

      // Handle Slide Movements
      if (e.key in DIRECTION_MAP) {
        const direction = DIRECTION_MAP[e.key as keyof typeof DIRECTION_MAP] as Direction;
        move(direction);
        e.preventDefault();
      }

      // Handle Undo (Ctrl+Z or Cmd+Z)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (canUndo) {
          undo();
          e.preventDefault();
        }
      }

      // Handle Restart (R)
      if (e.key.toLowerCase() === 'r') {
        setIsResetConfirmOpen(true);
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move, undo, canUndo]);

  return (
    <div className="app-container">
      <Header
        theme={theme}
        soundEnabled={soundEnabled}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
        onShowHelp={() => setIsHelpOpen(true)}
      />

      {isOffline && (
        <div style={{
          fontSize: '11px',
          color: 'var(--text-muted)',
          textAlign: 'center',
          marginTop: '-12px',
          marginBottom: '12px',
          letterSpacing: '0.5px'
        }} data-testid="offline-badge">
          You’re offline. Your game still works.
        </div>
      )}

      <main>
        {/* Visual Game Dashboard */}
        <ScoreBoard score={score} bestScore={bestScore} moves={moves} />

        {/* Action Controls */}
        <Controls
          onNewGame={() => setIsResetConfirmOpen(true)}
          onUndo={undo}
          canUndo={canUndo}
        />

        {/* 2048 Game Grid Board */}
        <Board board={board} onMove={move} />
      </main>

      {/* Accessible Footer Hints */}
      <footer style={{ marginTop: '24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '500' }}>
          Arrow keys / WASD / Swipe to move
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '6px' }}>
          Join the numbers to reach 2048! You can undo one step or reset.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '16px' }}>
          Built for focus • v1.0.0
        </p>
      </footer>

      {/* A. HELP MODAL */}
      <Modal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        title="How to Play"
        primaryAction={{
          label: "Got it",
          onClick: () => setIsHelpOpen(false),
        }}
      >
        <p style={{ marginBottom: '12px' }}>
          Use your <strong>Arrow keys</strong>, <strong>WASD keys</strong> on desktop, or <strong>Swipe</strong> on mobile/tablet to slide the tiles.
        </p>
        <p style={{ marginBottom: '12px' }}>
          When two tiles with the same number touch, they <strong>merge into one</strong> and double their value!
        </p>
        <p>
          Reach <strong>2048</strong> to win, but you can continue playing infinitely thereafter to achieve the highest score possible.
        </p>
      </Modal>

      {/* B. RESTART CONFIRMATION MODAL */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title="Start New Game?"
        primaryAction={{
          label: "Start New Game",
          onClick: () => {
            startNewGame();
            setIsResetConfirmOpen(false);
          },
        }}
        secondaryAction={{
          label: "Cancel",
          onClick: () => setIsResetConfirmOpen(false),
        }}
      >
        <p>Are you sure you want to abandon the current board? This will reset your score and move counter.</p>
      </Modal>

      {/* C. WINNER MODAL */}
      <Modal
        isOpen={showWinModal}
        closeOnEsc={false}
        closeOnOverlayClick={false}
        title="You Reached 2048!"
        primaryAction={{
          label: "Continue playing",
          onClick: () => {
            continuePlaying();
            setShowWinModal(false);
          },
        }}
        secondaryAction={{
          label: "New Game",
          onClick: () => {
            startNewGame();
            setShowWinModal(false);
          },
        }}
      >
        <p>Congratulations! You have successfully merged tiles up to 2048. Would you like to keep pushing your limits or start fresh?</p>
      </Modal>

      {/* D. GAME OVER MODAL */}
      <Modal
        isOpen={status === 'lost'}
        closeOnEsc={false}
        closeOnOverlayClick={false}
        title="Game Over!"
        primaryAction={{
          label: "Try again",
          onClick: startNewGame,
        }}
        secondaryAction={
          canUndo
            ? {
                label: "Undo last move",
                onClick: undo,
              }
            : undefined
        }
      >
        <p>No empty cells and no possible merges left. Your final score is {score}.</p>
      </Modal>

      <UpdateToast />
    </div>
  );
};
export default App;
