import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ScoreBoard } from '../components/ScoreBoard/ScoreBoard';
import { Controls } from '../components/Controls/Controls';
import { Header } from '../components/Header/Header';
import { Modal } from '../components/Modal/Modal';

describe('2048 Nova - Component & Accessibility Tests', () => {
  // A. ScoreBoard Tests
  test('ScoreBoard renders score, best score and moves count correctly', () => {
    render(<ScoreBoard score={120} bestScore={2048} moves={14} />);
    
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();

    expect(screen.getByText('Best')).toBeInTheDocument();
    expect(screen.getByText('2048')).toBeInTheDocument();

    expect(screen.getByText('Moves')).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
  });

  // B. Controls Button States
  test('Controls calls undo and newGame handlers and handles disabled state', () => {
    const handleUndo = vi.fn();
    const handleNewGame = vi.fn();

    const { rerender } = render(
      <Controls onNewGame={handleNewGame} onUndo={handleUndo} canUndo={false} />
    );

    const undoBtn = screen.getByRole('button', { name: /Undo last move/i });
    const newGameBtn = screen.getByRole('button', { name: /Start a new game/i });

    expect(undoBtn).toBeDisabled();
    expect(newGameBtn).not.toBeDisabled();

    // Rerender with canUndo = true
    rerender(<Controls onNewGame={handleNewGame} onUndo={handleUndo} canUndo={true} />);
    expect(undoBtn).not.toBeDisabled();

    fireEvent.click(undoBtn);
    expect(handleUndo).toHaveBeenCalledTimes(1);

    fireEvent.click(newGameBtn);
    expect(handleNewGame).toHaveBeenCalledTimes(1);
  });

  // C. Header theme & settings checks
  test('Header renders with proper title, aria-labels for accessibilities', () => {
    const handleToggleTheme = vi.fn();
    const handleToggleSound = vi.fn();
    const handleShowHelp = vi.fn();

    render(
      <Header
        theme="dark"
        soundEnabled={true}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        onShowHelp={handleShowHelp}
      />
    );

    expect(screen.getByRole('heading', { name: '2048 Nova' })).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Switch to light theme/i });
    const soundBtn = screen.getByRole('button', { name: /Disable game sounds/i });
    const helpBtn = screen.getByRole('button', { name: /How to play/i });

    expect(themeBtn).toBeInTheDocument();
    expect(soundBtn).toBeInTheDocument();
    expect(helpBtn).toBeInTheDocument();

    fireEvent.click(themeBtn);
    expect(handleToggleTheme).toHaveBeenCalledTimes(1);
  });

  // D. Portal-based Modal rendering and focus trap structure
  test('Modal displays title, content and triggers action button callback', () => {
    const handleConfirm = vi.fn();
    const handleCancel = vi.fn();

    const { rerender } = render(
      <Modal
        isOpen={true}
        onClose={handleCancel}
        title="Reset Game State"
        primaryAction={{ label: 'Start New', onClick: handleConfirm }}
        secondaryAction={{ label: 'Cancel', onClick: handleCancel }}
      >
        <div>This is a test modal content body.</div>
      </Modal>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reset Game State' })).toBeInTheDocument();
    expect(screen.getByText('This is a test modal content body.')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: 'Start New' });
    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });

    fireEvent.click(confirmBtn);
    expect(handleConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(cancelBtn);
    expect(handleCancel).toHaveBeenCalledTimes(1);

    // Close modal and verify it is not rendered
    rerender(
      <Modal isOpen={false} title="Reset Game State">
        <div>This is a test modal content body.</div>
      </Modal>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
