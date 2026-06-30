import { describe, test, expect, vi, beforeEach } from 'vitest';
import audioEngine from '../audio/audioEngine';

describe('2048 Nova - Synthetic Audio Engine Tests', () => {
  let mockOsc: any;
  let mockGain: any;
  let mockAudioContextInstance: any;

  beforeEach(() => {
    vi.restoreAllMocks();

    mockOsc = {
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      type: 'sine',
      disconnect: vi.fn(),
    };

    mockGain = {
      connect: vi.fn(),
      disconnect: vi.fn(),
      gain: {
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
    };

    mockAudioContextInstance = {
      state: 'suspended',
      resume: vi.fn().mockResolvedValue(undefined),
      createOscillator: vi.fn().mockReturnValue(mockOsc),
      createGain: vi.fn().mockReturnValue(mockGain),
      destination: {},
      currentTime: 10,
    };

    // Use regular ES5 function constructor instead of arrow function
    const MockAudioCtx = function(this: any) {
      return mockAudioContextInstance;
    } as any;

    vi.stubGlobal('AudioContext', MockAudioCtx);
    audioEngine.resetForTest();
  });

  test('AudioEngine starts disabled by default', () => {
    audioEngine.setSoundEnabled(false);
    audioEngine.trigger('move');

    // No AudioContext should be initialized or triggered
    expect(mockAudioContextInstance.createOscillator).not.toHaveBeenCalled();
  });

  test('AudioEngine initializes context when enabled and plays audio sweeps', async () => {
    audioEngine.setSoundEnabled(true);
    audioEngine.trigger('move');

    // Wait briefly for the internal promise resolution
    await Promise.resolve();

    expect(mockAudioContextInstance.resume).toHaveBeenCalled();
    expect(mockAudioContextInstance.createOscillator).toHaveBeenCalled();
    expect(mockOsc.start).toHaveBeenCalled();
  });

  test('AudioEngine cleans resources correctly to prevent memory leaks', async () => {
    vi.useFakeTimers();
    audioEngine.setSoundEnabled(true);
    audioEngine.trigger('spawn');

    // Wait for async then chain to resolve and setup timer
    await vi.runAllTimersAsync();

    expect(mockOsc.disconnect).toHaveBeenCalled();
    expect(mockGain.disconnect).toHaveBeenCalled();

    vi.useRealTimers();
  });
});
