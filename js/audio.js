/* ==========================================================================
   SUPER MARIO KART ARCADE - WEB AUDIO API SOUND ENGINE
   Procedural 8/16-Bit Audio Synthesizer
   ========================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.isEngineRunning = false;
    this.isMuted = false;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    } catch (e) {
      console.warn('Web Audio API não suportado neste navegador.', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Dynamic Engine Sound ---
  startEngine() {
    if (!this.ctx || this.isEngineRunning) return;
    this.resume();

    // Sawtooth oscillator for classic kart engine buzz
    this.engineOsc = this.ctx.createOscillator();
    this.engineGain = this.ctx.createGain();
    this.engineFilter = this.ctx.createBiquadFilter();

    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.setValueAtTime(65, this.ctx.currentTime); // Base idle pitch

    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(450, this.ctx.currentTime);

    this.engineGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

    this.engineOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);

    this.engineOsc.start();
    this.isEngineRunning = true;
  }

  updateEngine(speedRatio) {
    if (!this.ctx || !this.isEngineRunning || !this.engineOsc) return;
    const now = this.ctx.currentTime;
    
    // Pitch shift engine frequency based on speed ratio (0.0 to 1.5)
    const baseFreq = 65;
    const targetFreq = baseFreq + (speedRatio * 140);
    const filterFreq = 350 + (speedRatio * 800);

    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.05);
  }

  stopEngine() {
    if (this.engineOsc && this.isEngineRunning) {
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch (e) {}
      this.isEngineRunning = false;
    }
  }

  // --- Retro Sound Effects ---

  // High-pitched "Pop" for shooting Green Shell
  playShootSound() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Spin-out screeching tire / hit sound
  playSpinoutSound() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    // Pitch sweep noise for drift/spinout
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.4);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  // Time / Shell Hit / Item Pickup Chime
  playItemSound() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + (idx * 0.05));

      gain.gain.setValueAtTime(0.18, now + (idx * 0.05));
      gain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.05) + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + (idx * 0.05));
      osc.stop(now + (idx * 0.05) + 0.12);
    });
  }

  // Lap Complete Arpeggio
  playLapSound() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    const melody = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
    melody.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + (idx * 0.08));

      gain.gain.setValueAtTime(0.2, now + (idx * 0.08));
      gain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.08) + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + (idx * 0.08));
      osc.stop(now + (idx * 0.08) + 0.15);
    });
  }

  // Heavy Thwomp Thud (Noise Burst + Low Sine)
  playThwompSound() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Victory Fanfare (Cup Complete)
  playVictoryJingle() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    const notes = [
      { f: 523.25, d: 0.15 }, { f: 659.25, d: 0.15 }, { f: 783.99, d: 0.15 },
      { f: 1046.50, d: 0.4 }
    ];

    let t = now;
    notes.forEach(note => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(note.f, t);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + note.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + note.d);

      t += note.d * 0.85;
    });
  }

  // Game Over Sad Jingle
  playGameOverJingle() {
    if (!this.ctx) return;
    this.resume();
    const now = this.ctx.currentTime;

    const notes = [
      { f: 493.88, d: 0.2 }, { f: 466.16, d: 0.2 }, { f: 440.00, d: 0.2 },
      { f: 349.23, d: 0.5 }
    ];

    let t = now;
    notes.forEach(note => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(note.f, t);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + note.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + note.d);

      t += note.d * 0.9;
    });
  }
}

const audioManager = new SoundEngine();
