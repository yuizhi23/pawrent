/**
 * Web Audio API Soundscape & Interactive SFX Engine
 * Zero external audio file dependencies — fully synthesized client-side
 * Produces cozy music box melodies, gentle cat purrs, kitten meows, paper rustles & pencil strokes.
 */

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isPlayingMusic: boolean = false;
  private musicInterval: any = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private currentNoteIndex = 0;

  // Lofi music box chord progressions (Cmaj9, Am9, Fmaj7#11, G6sus)
  private melodyNotes = [
    // Chord 1: Cmaj9 arpeggio
    523.25, 659.25, 783.99, 987.77, 1046.50, 783.99,
    // Chord 2: Am9 arpeggio
    440.00, 523.25, 659.25, 830.61, 987.77, 659.25,
    // Chord 3: Fmaj7 arpeggio
    349.23, 440.00, 523.25, 659.25, 783.99, 523.25,
    // Chord 4: G6 arpeggio
    392.00, 493.88, 587.33, 739.99, 880.00, 587.33,
  ];

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.6, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsPlayingMusic(): boolean {
    return this.isPlayingMusic;
  }

  public startMusic() {
    if (this.isPlayingMusic) return;
    this.ensureContext();
    this.isPlayingMusic = true;

    const playNextNote = () => {
      if (!this.isPlayingMusic || !this.ctx || this.isMuted) return;

      const freq = this.melodyNotes[this.currentNoteIndex];
      this.currentNoteIndex = (this.currentNoteIndex + 1) % this.melodyNotes.length;

      this.playKalimbaNote(freq);

      // Add gentle random variation for humanized music box feel
      const delay = 480 + Math.random() * 80;
      this.musicInterval = setTimeout(playNextNote, delay);
    };

    playNextNote();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicInterval) {
      clearTimeout(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public toggleMusic(): boolean {
    if (this.isPlayingMusic) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isPlayingMusic;
  }

  // Play a soft chime / music box note
  private playKalimbaNote(freq: number) {
    if (!this.ctx || !this.musicGain || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      // Sine + soft triangle harmonic for warmth
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Low pass to keep it cozy and dreamy
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 1.3);
    } catch {
      // Audio context might be restricted before gesture
    }
  }

  // Gentle pencil sketching noise
  public playPencilStroke() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.15;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200 + Math.random() * 600, now);
      filter.Q.setValueAtTime(3, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      whiteNoise.start(now);
    } catch {
      // ignore
    }
  }

  // Soft sparkle or chime on interaction
  public playChime(freq = 880) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.3);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.6);
    } catch {
      // ignore
    }
  }

  // Cute synthesized cat purr
  public playPurr() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 1.6;

      // Low frequency rumble with amplitude modulation
      const carrier = this.ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(55, now);

      const lfo = this.ctx.createOscillator();
      lfo.type = 'triangle';
      lfo.frequency.setValueAtTime(22, now); // ~22 purr vibrations/sec

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(25, now);

      const ampGain = this.ctx.createGain();
      ampGain.gain.setValueAtTime(0.001, now);
      ampGain.gain.linearRampToValueAtTime(0.18, now + 0.2);
      ampGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      carrier.connect(ampGain);
      lfo.connect(carrier.frequency);
      ampGain.connect(this.sfxGain);

      carrier.start(now);
      lfo.start(now);
      carrier.stop(now + duration);
      lfo.stop(now + duration);
    } catch {
      // ignore
    }
  }

  // Cute kitten meow
  public playMeow(isHighPitch = true) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      const baseFreq = isHighPitch ? 620 : 440;

      // Frequency curve: quick rise, slight drop (meow inflection)
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.linearRampToValueAtTime(baseFreq * 1.35, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, now + 0.45);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.Q.setValueAtTime(4, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.52);
    } catch {
      // ignore
    }
  }

  // Paper rustle sound for scrapbook
  public playPaperRustle() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      noise.start(now);
    } catch {
      // ignore
    }
  }

  // Cute pop sound for stickers and buttons
  public playPop() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // ignore
    }
  }
}

export const soundscape = new SoundscapeEngine();
