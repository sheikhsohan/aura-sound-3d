import { AudioFXState, EQPreset, Track } from '../types/audio';

const semiToHz = (root: number, semi: number) => root * Math.pow(2, semi / 12);

class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private fxInput: GainNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private eqLowShelf: BiquadFilterNode | null = null;
  private eqHighShelf: BiquadFilterNode | null = null;
  private vocalFilter: BiquadFilterNode | null = null;
  private panner: StereoPannerNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private masterGain: GainNode | null = null;

  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;

  private freqData = new Uint8Array(256);
  private waveData = new Uint8Array(256);

  private isPlaying = false;
  private currentTrack: Track | null = null;
  private currentTime = 0;
  private volume = 0.78;
  private fxState: AudioFXState = {
    spatial3D: true,
    eqPreset: 'Neon Clarity',
    bassBoost: false,
    hologramFX: true,
    vocalIsolate: false,
  };

  private stepIndex = 0;
  private schedulerId: number | null = null;
  private clockId: number | null = null;
  private spatialPhase = 0;
  private onTimeUpdate?: (time: number) => void;
  private onTrackEnded?: () => void;

  public init() {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();

    this.fxInput = this.ctx.createGain();
    this.fxInput.gain.value = 0.9;

    this.bassFilter = this.ctx.createBiquadFilter();
    this.bassFilter.type = 'lowshelf';
    this.bassFilter.frequency.value = 110;
    this.bassFilter.gain.value = 0;

    this.eqLowShelf = this.ctx.createBiquadFilter();
    this.eqLowShelf.type = 'lowshelf';
    this.eqLowShelf.frequency.value = 180;

    this.eqHighShelf = this.ctx.createBiquadFilter();
    this.eqHighShelf.type = 'highshelf';
    this.eqHighShelf.frequency.value = 4500;

    this.vocalFilter = this.ctx.createBiquadFilter();
    this.vocalFilter.type = 'peaking';
    this.vocalFilter.frequency.value = 1900;
    this.vocalFilter.Q.value = 1.2;
    this.vocalFilter.gain.value = 0;

    this.panner = this.ctx.createStereoPanner();
    this.panner.pan.value = 0;

    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.24;
    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.value = 0.28;
    this.delayWet = this.ctx.createGain();
    this.delayWet.gain.value = 0.22;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.82;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.waveData = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;

    this.fxInput.connect(this.bassFilter);
    this.bassFilter.connect(this.eqLowShelf);
    this.eqLowShelf.connect(this.eqHighShelf);
    this.eqHighShelf.connect(this.vocalFilter);
    this.vocalFilter.connect(this.panner);

    this.panner.connect(this.analyser);
    this.panner.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayWet);
    this.delayWet.connect(this.analyser);

    this.analyser.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.audioEl = new Audio();
    this.audioEl.crossOrigin = 'anonymous';
    this.audioEl.addEventListener('ended', () => {
      if (this.currentTrack?.localUrl) {
        this.onTrackEnded?.();
      }
    });
    this.mediaSource = this.ctx.createMediaElementSource(this.audioEl);
    this.mediaSource.connect(this.fxInput);

    this.applyFX(this.fxState);
  }

  public setCallbacks(onTimeUpdate: (t: number) => void, onTrackEnded: () => void) {
    this.onTimeUpdate = onTimeUpdate;
    this.onTrackEnded = onTrackEnded;
  }

  public async play(track: Track, resetTime = false) {
    this.init();
    if (this.ctx?.state === 'suspended') {
      await this.ctx.resume();
    }

    const trackChanged = this.currentTrack?.id !== track.id;
    this.currentTrack = track;
    if (resetTime || trackChanged) {
      this.currentTime = 0;
      this.stepIndex = 0;
    }

    this.stopLoops();
    this.isPlaying = true;

    if (track.localUrl && this.audioEl) {
      if (this.audioEl.getAttribute('src') !== track.localUrl) {
        this.audioEl.src = track.localUrl;
      }
      this.audioEl.currentTime = this.currentTime;
      await this.audioEl.play().catch(() => {});
      this.startClockLoop(true);
    } else {
      if (this.audioEl && !this.audioEl.paused) {
        this.audioEl.pause();
      }
      this.startSynthLoop(track);
      this.startClockLoop(false);
    }
  }

  public pause() {
    this.isPlaying = false;
    this.stopLoops();
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
  }

  public seek(seconds: number) {
    if (!this.currentTrack) return;
    this.currentTime = Math.max(0, Math.min(this.currentTrack.duration, seconds));
    if (this.currentTrack.localUrl && this.audioEl) {
      this.audioEl.currentTime = this.currentTime;
    }
    this.onTimeUpdate?.(this.currentTime);
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public applyFX(next: AudioFXState) {
    this.fxState = next;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.bassFilter) {
      this.bassFilter.gain.setTargetAtTime(next.bassBoost ? 9 : 0, now, 0.05);
    }
    if (this.vocalFilter) {
      this.vocalFilter.gain.setTargetAtTime(next.vocalIsolate ? 8 : 0, now, 0.05);
    }
    if (this.delayWet) {
      this.delayWet.gain.setTargetAtTime(next.hologramFX ? 0.25 : 0, now, 0.05);
    }
    if (this.eqLowShelf && this.eqHighShelf) {
      const presetMap: Record<EQPreset, [number, number]> = {
        'Studio Flat': [0, 0],
        'Neon Clarity': [2, 5],
        'Deep Club': [6, 3],
        'Warm Analog': [4, -2],
      };
      const [low, high] = presetMap[next.eqPreset];
      this.eqLowShelf.gain.setTargetAtTime(low, now, 0.05);
      this.eqHighShelf.gain.setTargetAtTime(high, now, 0.05);
    }
    if (!next.spatial3D && this.panner) {
      this.panner.pan.setTargetAtTime(0, now, 0.08);
    }
  }

  private stopLoops() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.clockId !== null) {
      window.clearInterval(this.clockId);
      this.clockId = null;
    }
  }

  private startClockLoop(isLocalAudio: boolean) {
    let lastTick = performance.now();
    this.clockId = window.setInterval(() => {
      if (!this.isPlaying || !this.currentTrack) return;
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;

      if (isLocalAudio && this.audioEl) {
        this.currentTime = this.audioEl.currentTime;
      } else {
        this.currentTime += dt;
        if (this.currentTime >= this.currentTrack.duration) {
          this.currentTime = 0;
          this.onTrackEnded?.();
        }
      }

      if (this.fxState.spatial3D && this.panner && this.ctx) {
        this.spatialPhase += dt * 0.9;
        this.panner.pan.setTargetAtTime(
          Math.sin(this.spatialPhase) * 0.48,
          this.ctx.currentTime,
          0.05
        );
      }

      this.onTimeUpdate?.(this.currentTime);
    }, 60);
  }

  private startSynthLoop(track: Track) {
    const eighthMs = (60 / track.bpm / 2) * 1000;
    this.triggerStep(track);
    this.schedulerId = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx) return;
      this.triggerStep(track);
    }, eighthMs);
  }

  private triggerStep(track: Track) {
    if (!this.ctx || !this.fxInput) return;
    const now = this.ctx.currentTime;
    const step = this.stepIndex++;
    const stepDur = 60 / track.bpm / 2;

    const chordIdx = Math.floor(step / 8) % track.synth.chords.length;
    const chord = track.synth.chords[chordIdx];

    if (step % 8 === 0) {
      chord.forEach((semi, idx) => {
        if (!this.ctx || !this.fxInput) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = track.synth.waveform;
        osc.frequency.setValueAtTime(semiToHz(track.synth.rootHz * 2, semi), now);
        osc.detune.value = (idx % 2 === 0 ? 1 : -1) * track.synth.padDetune;

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, now);
        filter.frequency.exponentialRampToValueAtTime(1900, now + stepDur * 3);
        filter.frequency.exponentialRampToValueAtTime(750, now + stepDur * 7.5);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 7.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.fxInput);

        osc.start(now);
        osc.stop(now + stepDur * 7.9);
      });
    }

    if (step % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'triangle';
      const bassNote = semiToHz(track.synth.rootHz, chord[0]);
      bassOsc.frequency.setValueAtTime(bassNote, now);

      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.18, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 1.7);

      bassOsc.connect(bassGain);
      bassGain.connect(this.fxInput);
      bassOsc.start(now);
      bassOsc.stop(now + stepDur * 1.8);

      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(135, now);
      kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

      kickGain.gain.setValueAtTime(0.28, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      kickOsc.connect(kickGain);
      kickGain.connect(this.fxInput);
      kickOsc.start(now);
      kickOsc.stop(now + 0.2);
    }

    const arpSemi = track.synth.arpPattern[step % track.synth.arpPattern.length];
    const arpOsc = this.ctx.createOscillator();
    const arpFilter = this.ctx.createBiquadFilter();
    const arpGain = this.ctx.createGain();

    arpOsc.type = 'sine';
    arpOsc.frequency.setValueAtTime(semiToHz(track.synth.rootHz * 2, arpSemi), now);

    arpFilter.type = 'bandpass';
    arpFilter.frequency.setValueAtTime(2200, now);

    arpGain.gain.setValueAtTime(0.001, now);
    arpGain.gain.linearRampToValueAtTime(0.075, now + 0.015);
    arpGain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 0.9);

    arpOsc.connect(arpFilter);
    arpFilter.connect(arpGain);
    arpGain.connect(this.fxInput);
    arpOsc.start(now);
    arpOsc.stop(now + stepDur * 0.95);
  }

  public getFrequencyData(): Uint8Array {
    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.freqData);
      return this.freqData;
    }
    const t = performance.now() * 0.002;
    for (let i = 0; i < this.freqData.length; i++) {
      this.freqData[i] = Math.floor(14 + Math.sin(t + i * 0.25) * 10);
    }
    return this.freqData;
  }

  public getWaveformData(): Uint8Array {
    if (this.analyser && this.isPlaying) {
      this.analyser.getByteTimeDomainData(this.waveData);
      return this.waveData;
    }
    for (let i = 0; i < this.waveData.length; i++) {
      this.waveData[i] = 128 + Math.sin(performance.now() * 0.003 + i * 0.15) * 6;
    }
    return this.waveData;
  }
}

export const audioEngine = new SpatialAudioEngine();
