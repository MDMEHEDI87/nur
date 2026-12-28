/**
 * Audio Engine — Local Romantic Piano WAV + Subtle Web Audio Sound Effects
 * - Never pretends music is playing (uses real local ./audio/garden_theme.wav)
 * - Uninterrupted playback across chapters & language switches
 * - Master mute controls BOTH background music and all subtle SFX
 */

export class GardenAudioEngine {
  constructor(audioElement, onStateChange) {
    this.audio = audioElement;
    this.onStateChange = onStateChange;

    this.hasStarted = false;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.65;
    this.pausedByHost = false;

    this.ctx = null;
    this.sfxGain = null;

    this.audio.loop = true;
    this.audio.volume = this.volume;

    this.audio.addEventListener("play", () => {
      this.isPlaying = true;
      this.hasStarted = true;
      this.emit();
    });

    this.audio.addEventListener("pause", () => {
      this.isPlaying = false;
      this.emit();
    });

    this.audio.addEventListener("error", () => {
      this.isPlaying = false;
      this.emit();
    });
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.isMuted ? 0 : this.volume * 0.42;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  syncVolumes() {
    const target = this.isMuted ? 0 : this.volume;
    this.audio.muted = this.isMuted;
    this.audio.volume = target;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume * 0.42,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  async startOnFirstGesture() {
    this.ensureContext();
    this.syncVolumes();
    if (this.isPlaying) return;
    try {
      await this.audio.play();
      this.hasStarted = true;
      this.isPlaying = true;
    } catch {
      this.isPlaying = false;
    }
    this.emit();
  }

  async togglePlay() {
    this.ensureContext();
    this.syncVolumes();
    if (this.isPlaying) {
      this.audio.pause();
      this.isPlaying = false;
      this.pausedByHost = false;
      this.emit();
    } else {
      try {
        await this.audio.play();
        this.hasStarted = true;
        this.isPlaying = true;
        this.pausedByHost = false;
      } catch {
        this.isPlaying = false;
      }
      this.emit();
    }
  }

  toggleMute() {
    this.ensureContext();
    this.isMuted = !this.isMuted;
    this.syncVolumes();
    if (!this.isMuted) {
      this.playTap();
    }
    this.emit();
  }

  setVolume(val) {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    this.volume = clamped;
    if (clamped > 0 && this.isMuted) {
      this.isMuted = false;
    }
    this.syncVolumes();
    this.emit();
  }

  onHostPause() {
    if (this.isPlaying) {
      this.pausedByHost = true;
      this.audio.pause();
    }
    if (this.ctx && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    }
  }

  onHostResume() {
    if (this.pausedByHost && !this.isMuted) {
      this.pausedByHost = false;
      this.audio.play().catch(() => {});
    }
    if (this.ctx && this.ctx.state === "suspended" && this.hasStarted) {
      this.ctx.resume().catch(() => {});
    }
  }

  emit() {
    if (typeof this.onStateChange === "function") {
      this.onStateChange({
        hasStarted: this.hasStarted,
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        volume: this.volume,
      });
    }
  }

  /* ---------- Subtle Web Audio API Romantic Sound Effects ---------- */

  playTone(freq, startOffset, duration, gainLevel = 0.14, type = "sine") {
    if (this.isMuted || this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playTap() {
    // Delicate warm bell tick
    this.playTone(587.33, 0, 0.24, 0.12, "sine"); // D5
    this.playTone(880.0, 0.03, 0.22, 0.06, "triangle"); // A5
  }

  playTransition() {
    // Soft romantic page-turn breath (Dmaj9 whisper)
    this.playTone(293.66, 0, 0.55, 0.08, "sine"); // D4
    this.playTone(440.0, 0.05, 0.52, 0.07, "sine"); // A4
    this.playTone(554.37, 0.11, 0.58, 0.055, "sine"); // C#5
  }

  playBloom() {
    // Lush rising floral shimmer for Enter the Garden & Gardenia/Rose moments
    const notes = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99];
    notes.forEach((f, i) => {
      this.playTone(f, i * 0.075, 1.35, 0.085 - i * 0.007, "sine");
    });
  }

  playCelebration() {
    // Warm celebratory celesta arpeggio on YES ❤️
    const chord = [
      293.66, 369.99, 440.0, 554.37,
      587.33, 739.99, 880.0, 1108.73,
    ];
    chord.forEach((f, i) => {
      this.playTone(f, i * 0.095, 2.2, 0.095, "sine");
      this.playTone(f * 2, i * 0.095 + 0.02, 1.2, 0.03, "triangle");
    });
  }

  playGentlePeace() {
    // Soft, calm two-note descending lullaby chord for "Need More Time"
    this.playTone(440.0, 0, 1.6, 0.075, "sine");
    this.playTone(369.99, 0.22, 1.8, 0.07, "sine");
    this.playTone(293.66, 0.45, 2.2, 0.065, "sine");
  }
}
