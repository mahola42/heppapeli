// Web Audio synthesizer for all game sound effects
(function () {
  const K = (window.Kotipolku = window.Kotipolku || {});

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, slideTo = null) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    playStep(isHoof = false) {
      if (isHoof) {
        this.tone(135 + Math.random() * 25, 0.065, 'triangle', 0.045, 0, 75);
        this.tone(240 + Math.random() * 40, 0.04, 'sine', 0.025, 0.02, 110);
      } else {
        this.tone(170 + Math.random() * 40, 0.045, 'triangle', 0.026, 0, 90);
      }
    }

    playPop(bright = true) {
      this.tone(bright ? 480 : 320, 0.09, 'sine', 0.06, 0, bright ? 680 : 240);
    }

    playPickup() {
      this.tone(440, 0.11, 'triangle', 0.07, 0);
      this.tone(660, 0.16, 'triangle', 0.075, 0.07);
    }

    playChime(step) {
      const notes = [392, 493.88, 587.33];
      const f = notes[step % notes.length];
      this.tone(f, 0.35, 'sine', 0.09, 0);
      this.tone(f * 1.5, 0.28, 'triangle', 0.045, 0.04);
    }

    playWrong() {
      this.tone(220, 0.16, 'sawtooth', 0.045, 0, 175);
      this.tone(175, 0.22, 'sawtooth', 0.045, 0.12, 145);
    }

    playUnlock() {
      [392, 493.88, 587.33, 783.99].forEach((n, i) => {
        this.tone(n, 0.32, 'triangle', 0.08, i * 0.09);
      });
    }

    playHeal() {
      [329.63, 392, 493.88, 659.25].forEach((n, i) => {
        this.tone(n, 0.36, 'sine', 0.08, i * 0.1);
      });
    }

    playFoxYip() {
      this.tone(620, 0.08, 'triangle', 0.06, 0, 920);
      this.tone(740, 0.1, 'triangle', 0.055, 0.1, 520);
    }

    playCroak() {
      this.tone(150, 0.11, 'sawtooth', 0.025, 0, 220);
      this.tone(170, 0.09, 'triangle', 0.022, 0.11, 130);
    }

    playHorseHappy() {
      this.tone(360, 0.12, 'triangle', 0.065, 0, 480);
      this.tone(480, 0.15, 'triangle', 0.06, 0.11, 340);
    }

    playCatMeow() {
      this.tone(540, 0.11, 'triangle', 0.06, 0, 740);
      this.tone(720, 0.18, 'sine', 0.055, 0.09, 460);
    }

    playMouseSqueak() {
      this.tone(1180, 0.05, 'sine', 0.025, 0, 1520);
      this.tone(1340, 0.05, 'sine', 0.02, 0.06, 1080);
    }

    playVictory() {
      const melody = [392, 493.88, 587.33, 659.25, 783.99];
      melody.forEach((n, i) => {
        this.tone(n, 0.45, 'triangle', 0.085, i * 0.12);
        this.tone(n * 0.5, 0.45, 'sine', 0.045, i * 0.12);
      });
    }
  }

  K.SoundEngine = SoundEngine;
  K.sound = new SoundEngine();
})();