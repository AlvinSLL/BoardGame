// Simple synthesizer for game sound effects using Web Audio API
// This ensures no external dependencies or CDNs are required.

class SoundManager {
  private context: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Context is initialized on first user interaction to comply with browser policies
  }

  private getContext(): AudioContext {
    if (!this.context) {
      const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
      this.context = new AudioContextClass();
    }
    return this.context;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.context && muted) {
      this.context.suspend();
    } else if (this.context && !muted) {
      this.context.resume();
    }
  }

  public play(type: 'roll' | 'move' | 'success' | 'penalty' | 'win') {
    if (this.isMuted) return;
    
    const ctx = this.getContext();
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'roll':
        // White noise-ish effect usually requires buffer, simpler to do short blips
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'move':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
        break;

      case 'success': // Task / Boost
        osc.type = 'triangle';
        // Arpeggio
        osc.frequency.setValueAtTime(440, now); // A4
        osc.frequency.setValueAtTime(554, now + 0.1); // C#5
        osc.frequency.setValueAtTime(659, now + 0.2); // E5
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;

      case 'penalty': // Trap
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.4);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;

      case 'win':
        osc.type = 'square';
        // Victory Fanfare-ish
        const notes = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.50]; // C C C E G C
        const times = [0, 0.1, 0.2, 0.3, 0.4, 0.6];
        
        // We create multiple oscillators for the melody to ensure clear timing
        notes.forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'square';
          o.connect(g);
          g.connect(ctx.destination);
          
          const t = now + times[i];
          o.frequency.value = freq;
          g.gain.setValueAtTime(0.1, t);
          g.gain.exponentialRampToValueAtTime(0.01, t + (i === notes.length - 1 ? 1.0 : 0.2));
          
          o.start(t);
          o.stop(t + (i === notes.length - 1 ? 1.0 : 0.3));
        });
        break;
    }
  }
}

export const soundManager = new SoundManager();
