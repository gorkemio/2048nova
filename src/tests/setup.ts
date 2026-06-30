import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock virtual module for PWA registration in unit/component test environment
vi.mock('virtual:pwa-register/react', () => {
  return {
    useRegisterSW: vi.fn().mockReturnValue({
      needUpdate: [false, vi.fn()],
      offlineReady: [false, vi.fn()],
      updateServiceWorker: vi.fn(),
    })
  };
});
