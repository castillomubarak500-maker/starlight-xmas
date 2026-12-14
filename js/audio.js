// Starlight Letter · Polyphonic Web Audio Celesta / Music Box + Beat Envelope
import { SONGS } from './themes.js';

class MusicBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.playing = false;
    this.songIndex = 0;
    this.step = 0;
    this.timer = null;
    this.beatEnergy = 0;
  }

  ensure() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.48;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  pluck(midi, dur = 0.85, peak = 0.13, delay = 0) {
    const ac = this.ensure();
    if (!ac || !midi) return;
    const t0 = ac.currentTime + delay;
    const freq = this.midiToFreq(midi);

    const osc1 = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const g1 = ac.createGain();
    const g2 = ac.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t0);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, t0);

    g1.gain.setValueAtTime(0.0001, t0);
    g1.gain.linearRampToValueAtTime(peak, t0 + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    g2.gain.setValueAtTime(0.0001, t0);
    g2.gain.linearRampToValueAtTime(peak * 0.24, t0 + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.42);

    osc1.connect(g1); g1.connect(this.master);
    osc2.connect(g2); g2.connect(this.master);
    osc1.start(t0); osc1.stop(t0 + dur + 0.04);
    osc2.start(t0); osc2.stop(t0 + dur * 0.5 + 0.04);
  }

  playChime() {
    const ac = this.ensure();
    if (!ac || ac.state !== 'running') return;
    [72, 76, 79, 84].forEach((m, i) => this.pluck(m, 0.72, 0.08, i * 0.055));
    this.beatEnergy = Math.max(this.beatEnergy, 0.85);
  }

  playFirework() {
    const ac = this.ensure();
    if (!ac || ac.state !== 'running') return;
    const notes = [84, 88, 91, 96];
    const pick = notes[Math.floor(Math.random() * notes.length)];
    this.pluck(pick, 0.52, 0.055, 0);
    this.pluck(pick + 4, 0.42, 0.038, 0.04);
    this.beatEnergy = Math.max(this.beatEnergy, 0.72);
  }

  playGiftPop() {
    const ac = this.ensure();
    if (!ac) return;
    [72, 76, 79, 83, 88].forEach((m, i) => this.pluck(m, 0.65, 0.085, i * 0.048));
    this.beatEnergy = 1.0;
  }

  getSong() {
    return SONGS[this.songIndex % SONGS.length];
  }

  nextSong() {
    this.songIndex = (this.songIndex + 1) % SONGS.length;
    this.step = 0;
    if (this.playing) {
      clearTimeout(this.timer);
      this.scheduleNext();
    }
    return this.getSong();
  }

  start() {
    this.ensure();
    if (this.playing) return;
    this.playing = true;
    this.scheduleNext();
  }

  stop() {
    this.playing = false;
    clearTimeout(this.timer);
    this.timer = null;
  }

  toggle() {
    if (this.playing) this.stop();
    else this.start();
    return this.playing;
  }

  scheduleNext() {
    if (!this.playing) return;
    const song = this.getSong();
    const [mel, beats] = song.notes[this.step % song.notes.length];
    this.step++;
    const beatMs = (60 / song.bpm) * 1000;
    const durSec = Math.max(0.35, (beats * beatMs) / 1000 * 1.45);
    if (!document.hidden && mel) {
      this.pluck(mel, durSec, 0.125, 0);
      if (this.step % 4 === 1) this.pluck(mel - 12, durSec * 1.2, 0.055, 0.01);
      this.beatEnergy = this.step % 4 === 1 ? 0.95 : 0.62;
    }
    this.timer = setTimeout(() => this.scheduleNext(), Math.max(120, beats * beatMs));
  }

  decayBeat(dt) {
    this.beatEnergy = Math.max(0, this.beatEnergy - dt * 2.5);
    return this.beatEnergy;
  }
}

export const musicBox = new MusicBox();
