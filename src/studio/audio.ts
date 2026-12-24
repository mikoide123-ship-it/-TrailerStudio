import { SfxCue } from './types';

/**
 * Sintetizador de audio procedural con Web Audio API.
 * Adapta los módulos DSP del estudio (ambiente, ritmo, efectos y mezcla) sin archivos externos.
 */
export class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private destination: MediaStreamAudioDestinationNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private freqData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));
  private ambientSource: AudioBufferSourceNode | null = null;
  private lastBeatIndex = -1;
  private enabled = true;
  private musicVolume = 0.55;
  private sfxVolume = 0.8;

  public ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.85 : 0;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.destination = this.ctx.createMediaStreamDestination();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.analyser.connect(this.destination);

      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  public setSettings(enabled: boolean, musicVolume: number, sfxVolume: number) {
    this.enabled = enabled;
    this.musicVolume = musicVolume;
    this.sfxVolume = sfxVolume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(enabled ? 0.85 : 0, this.ctx.currentTime, 0.04);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(musicVolume, this.ctx.currentTime, 0.04);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(sfxVolume, this.ctx.currentTime, 0.04);
    }
  }

  public startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain || !this.noiseBuffer || this.ambientSource) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    const g = ctx.createGain();
    g.gain.value = 0.09;

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start();
    this.ambientSource = src;
  }

  public stopAmbient() {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {
        // Ignorar si ya fue detenido
      }
      this.ambientSource = null;
    }
    this.lastBeatIndex = -1;
  }

  public getMediaStream(): MediaStream | null {
    this.ensureContext();
    return this.destination ? this.destination.stream : null;
  }

  public tickBeat(time: number, bpm: number) {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.musicGain) return;

    const beatDuration = 60 / Math.max(60, bpm);
    const beatIndex = Math.floor(time / beatDuration);
    if (beatIndex === this.lastBeatIndex) return;
    this.lastBeatIndex = beatIndex;

    const now = ctx.currentTime;
    const step = beatIndex % 8;

    // Pulso de bombo grave cinematográfico
    if (step % 2 === 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(108, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    // Bajo sintético / atmósfera armónica (progresión menor moderna)
    const bassNotes = [65.41, 65.41, 51.91, 51.91, 58.27, 58.27, 49.0, 55.0];
    if (step % 2 === 0) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = bassNotes[step];
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + beatDuration * 1.4);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + beatDuration * 1.6);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + beatDuration * 1.7);
    }

    // Hi-hat suave / tic rítmico
    if (this.noiseBuffer) {
      const hat = ctx.createBufferSource();
      hat.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(step % 2 === 1 ? 0.045 : 0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      hat.connect(hp);
      hp.connect(gain);
      gain.connect(this.musicGain);
      hat.start(now);
      hat.stop(now + 0.06);
    }
  }

  public triggerSfx(cue: SfxCue) {
    if (!this.enabled || cue === 'ninguno') return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    if (cue === 'impacto') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
      g.gain.setValueAtTime(0.65, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (cue === 'whoosh' && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.36);
      bp.Q.value = 2.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.4);
    } else if (cue === 'giro') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.32);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.42);
    } else if (cue === 'pasos' && this.noiseBuffer) {
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.22;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.24, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        src.start(t);
        src.stop(t + 0.09);
      }
    } else if (cue === 'destello') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + idx * 0.06;
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
  }

  public getSpectrumLevels(bars: number, fallbackTime: number, isPlaying: boolean): number[] {
    const out: number[] = [];
    if (this.analyser && this.ctx?.state === 'running' && isPlaying && this.enabled) {
      this.analyser.getByteFrequencyData(this.freqData);
      const step = Math.max(1, Math.floor(this.freqData.length / bars));
      for (let i = 0; i < bars; i++) {
        const raw = this.freqData[Math.min(this.freqData.length - 1, i * step)] / 255;
        out.push(Math.max(0.08, raw));
      }
      return out;
    }
    // Nivel de reposo discreto cuando está en pausa o silenciado
    for (let i = 0; i < bars; i++) {
      const wave = isPlaying ? 0.14 + Math.abs(Math.sin(fallbackTime * 4 + i * 0.45)) * 0.3 : 0.06;
      out.push(wave);
    }
    return out;
  }

  public dispose() {
    this.stopAmbient();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
