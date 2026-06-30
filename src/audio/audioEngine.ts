import type { AudioEvent } from './types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = false;

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (enabled && !this.ctx) {
      this.initContext();
    }
  }

  public resetForTest() {
    this.ctx = null;
    this.soundEnabled = false;
  }

  private initContext() {
    try {
      // Lazy init context
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    } catch (e) {
      console.warn('Web Audio API is not supported in this browser:', e);
    }
  }

  private resumeContext(): Promise<void> {
    if (!this.ctx) {
      this.initContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      return this.ctx.resume();
    }
    return Promise.resolve();
  }

  public trigger(event: AudioEvent, extraValue?: number) {
    if (!this.soundEnabled) return;

    this.resumeContext().then(() => {
      if (!this.ctx) return;

      switch (event) {
        case 'move':
          this.playMove();
          break;
        case 'merge':
          this.playMerge(extraValue || 8);
          break;
        case 'spawn':
          this.playSpawn();
          break;
        case 'undo':
          this.playUndo();
          break;
        case 'newGame':
          this.playNewGame();
          break;
        case 'win':
          this.playWin();
          break;
        case 'gameOver':
          this.playGameOver();
          break;
      }
    }).catch(err => {
      console.warn('Failed to resume AudioContext:', err);
    });
  }

  private createOscNode(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationMs: number,
    volume: number
  ) {
    if (!this.ctx) return null;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    const now = this.ctx.currentTime;
    const duration = durationMs / 1000;

    // Frequency sweep
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    // ADSR Envelope to avoid clicking noises
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.005); // Attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration); // Decay/Release

    osc.start(now);
    osc.stop(now + duration);

    // Cleanup node resources to prevent memory leaks
    setTimeout(() => {
      try {
        osc.disconnect();
        gainNode.disconnect();
      } catch {
        // Safe check
      }
    }, durationMs + 100);

    return osc;
  }

  private playMove() {
    // 220Hz to 180Hz sine sweep, 60ms, very soft
    this.createOscNode('sine', 220, 180, 60, 0.05);
  }

  private playMerge(value: number) {
    // Pitch scale based on tile value
    // 8: 330Hz, 16: 370Hz, 32: 415Hz, 64: 466Hz, etc.
    let baseFreq = 330;
    if (value === 16) baseFreq = 370;
    else if (value === 32) baseFreq = 415;
    else if (value === 64) baseFreq = 466;
    else if (value >= 128) baseFreq = 523;

    // 120ms triangle warm pop
    this.createOscNode('triangle', baseFreq, baseFreq * 1.2, 120, 0.08);
  }

  private playSpawn() {
    // 520Hz sine pluck, 80ms, soft
    this.createOscNode('sine', 520, 520, 80, 0.03);
  }

  private playUndo() {
    // 180Hz to 120Hz sine sweep, 150ms, low woosh
    this.createOscNode('sine', 180, 120, 150, 0.06);
  }

  private playNewGame() {
    if (!this.ctx) return;
    
    // C4 (262Hz) -> E4 (330Hz) double note arpeggio
    this.createOscNode('sine', 262, 262, 120, 0.07);
    
    setTimeout(() => {
      this.createOscNode('sine', 330, 330, 160, 0.07);
    }, 80);
  }

  private playWin() {
    if (!this.ctx) return;
    
    // E4 (330Hz) -> A4 (440Hz) -> C#5 (554Hz) ascending motif
    this.createOscNode('sine', 330, 330, 180, 0.08);
    
    setTimeout(() => {
      this.createOscNode('sine', 440, 440, 180, 0.08);
    }, 100);
    
    setTimeout(() => {
      this.createOscNode('sine', 554, 554, 250, 0.08);
    }, 200);
  }

  private playGameOver() {
    // 220Hz to 147Hz triangle sad decay, 200ms
    this.createOscNode('triangle', 220, 147, 200, 0.07);
  }
}

export const audioEngine = new AudioEngine();
export default audioEngine;
