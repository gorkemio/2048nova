import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UpdateToast } from '../components/UpdateToast/UpdateToast';
import * as pwaRegister from 'virtual:pwa-register/react';

// Help helper to override mocks on demand
vi.spyOn(pwaRegister, 'useRegisterSW');

describe('2048 Nova - UpdateToast Component Tests', () => {
  let mockSetNeedUpdate: any;
  let mockSetOfflineReady: any;
  let mockUpdateServiceWorker: any;

  beforeEach(() => {
    vi.restoreAllMocks();
    mockSetNeedUpdate = vi.fn();
    mockSetOfflineReady = vi.fn();
    mockUpdateServiceWorker = vi.fn();
  });

  test('UpdateToast returns null when no updates or offline status is pending', () => {
    vi.mocked(pwaRegister.useRegisterSW).mockReturnValue({
      needUpdate: [false, mockSetNeedUpdate],
      offlineReady: [false, mockSetOfflineReady],
      updateServiceWorker: mockUpdateServiceWorker,
    });

    const { container } = render(<UpdateToast />);
    expect(container.firstChild).toBeNull();
  });

  test('UpdateToast displays prompt message when update is pending', () => {
    vi.mocked(pwaRegister.useRegisterSW).mockReturnValue({
      needUpdate: [true, mockSetNeedUpdate],
      offlineReady: [false, mockSetOfflineReady],
      updateServiceWorker: mockUpdateServiceWorker,
    });

    render(<UpdateToast />);

    expect(screen.getByText('A new version is available.')).toBeInTheDocument();
    const reloadBtn = screen.getByRole('button', { name: /Reload/i });
    const laterBtn = screen.getByRole('button', { name: /Later/i });

    expect(reloadBtn).toBeInTheDocument();
    expect(laterBtn).toBeInTheDocument();

    fireEvent.click(laterBtn);
    expect(mockSetNeedUpdate).toHaveBeenCalledWith(false);
  });

  test('UpdateToast displays prompt message when offline ready is pending', () => {
    vi.mocked(pwaRegister.useRegisterSW).mockReturnValue({
      needUpdate: [false, mockSetNeedUpdate],
      offlineReady: [true, mockSetOfflineReady],
      updateServiceWorker: mockUpdateServiceWorker,
    });

    render(<UpdateToast />);

    expect(screen.getByText('Game is ready to play offline.')).toBeInTheDocument();
    const dismissBtn = screen.getByRole('button', { name: /Dismiss/i });
    expect(dismissBtn).toBeInTheDocument();

    fireEvent.click(dismissBtn);
    expect(mockSetOfflineReady).toHaveBeenCalledWith(false);
  });
});
