class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private enabled: boolean = true;
  private masterVolume: number = 0.5;

  private async getAudioContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    return this.audioContext;
  }

  async init() {
    await this.getAudioContext();
    await this.generateSounds();
  }

  private async generateSounds() {
    const ctx = await this.getAudioContext();
    
    // Generate procedural sounds using Web Audio API
    this.sounds.set('move', this.createTone(ctx, 200, 0.1, 'square', 0.3));
    this.sounds.set('turn', this.createTone(ctx, 150, 0.05, 'sine', 0.2));
    this.sounds.set('till', this.createNoise(ctx, 0.2, 0.4));
    this.sounds.set('plant', this.createTone(ctx, 400, 0.15, 'sine', 0.4));
    this.sounds.set('water', this.createWaterSound(ctx));
    this.sounds.set('harvest', this.createHarvestSound(ctx));
    this.sounds.set('coin', this.createCoinSound(ctx));
    this.sounds.set('unlock', this.createUnlockSound(ctx));
    this.sounds.set('error', this.createErrorSound(ctx));
    this.sounds.set('flip', this.createFlipSound(ctx));
    this.sounds.set('complete', this.createCompleteSound(ctx));
    this.sounds.set('day_end', this.createDayEndSound(ctx));
  }

  private createTone(ctx: AudioContext, freq: number, duration: number, type: OscillatorType, volume: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 10);
      let sample = 0;
      
      switch (type) {
        case 'sine': sample = Math.sin(2 * Math.PI * freq * t); break;
        case 'square': sample = Math.sin(2 * Math.PI * freq * t) > 0 ? 1 : -1; break;
        case 'triangle': sample = 2 * Math.abs(2 * (t * freq - Math.floor(t * freq + 0.5))) - 1; break;
        case 'sawtooth': sample = 2 * (t * freq - Math.floor(t * freq + 0.5)); break;
      }
      
      data[i] = sample * envelope * volume;
    }
    return buffer;
  }

  private createNoise(ctx: AudioContext, duration: number, volume: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const envelope = Math.exp(-i / sampleRate * 20);
      data[i] = (Math.random() * 2 - 1) * envelope * volume;
    }
    return buffer;
  }

  private createWaterSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.3;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 8);
      // Water-like sound: filtered noise with frequency sweep
      const noise = (Math.random() * 2 - 1);
      const tone = Math.sin(2 * Math.PI * (800 - t * 600) * t) * 0.3;
      data[i] = (noise * 0.7 + tone) * envelope * 0.3;
    }
    return buffer;
  }

  private createHarvestSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.4;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 5);
      // Happy ascending notes
      const freq = 440 * Math.pow(2, (t * 3) / 12);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.4;
    }
    return buffer;
  }

  private createCoinSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.2;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 15);
      // Bell-like sound
      const freq = 880;
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.5;
    }
    return buffer;
  }

  private createUnlockSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.6;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 3);
      // Major chord arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.50];
      let sample = 0;
      notes.forEach((freq, idx) => {
        const delay = idx * 0.1;
        if (t > delay) {
          sample += Math.sin(2 * Math.PI * freq * (t - delay)) * Math.exp(-(t - delay) * 8);
        }
      });
      data[i] = sample * envelope * 0.3;
    }
    return buffer;
  }

  private createErrorSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.3;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 10);
      // Descending minor interval
      const freq = 330 * Math.pow(2, -t * 2);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.4;
    }
    return buffer;
  }

  private createFlipSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.5;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 4);
      // Fun whoosh + chime
      const whoosh = (Math.random() * 2 - 1) * 0.3 * Math.exp(-t * 10);
      const chime = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 5) * 0.5;
      data[i] = (whoosh + chime) * envelope;
    }
    return buffer;
  }

  private createCompleteSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.8;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 2);
      // Victory fanfare
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      let sample = 0;
      notes.forEach((freq, idx) => {
        const delay = idx * 0.1;
        if (t > delay) {
          sample += Math.sin(2 * Math.PI * freq * (t - delay)) * Math.exp(-(t - delay) * 5);
        }
      });
      data[i] = sample * envelope * 0.25;
    }
    return buffer;
  }

  private createDayEndSound(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 1.0;
    const length = sampleRate * duration;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 1.5);
      // Peaceful descending melody
      const freq = 440 * Math.pow(2, -t / 6);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.3;
    }
    return buffer;
  }

  play(name: string, volume: number = 1.0) {
    if (!this.enabled) return;
    const buffer = this.sounds.get(name);
    if (!buffer || !this.audioContext) return;
    
    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    source.buffer = buffer;
    gainNode.gain.value = volume * this.masterVolume;
    
    source.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    source.start(0);
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}

export const soundManager = new SoundManager();