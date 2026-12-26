export type ViewType = 'home' | 'discover' | 'studio' | 'library';

export type GenreType = 'All' | 'Punjabi' | 'Sufi' | 'Bangla' | 'Pop' | 'Nasheed';

export type EQPreset = 'Studio Flat' | 'Neon Clarity' | 'Deep Club' | 'Warm Analog';

export interface LyricLine {
  time: number;
  text: string;
  section?: string;
}

export interface SynthConfig {
  rootHz: number;
  chords: number[][];
  arpPattern: number[];
  waveform: OscillatorType;
  padDetune: number;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: Exclude<GenreType, 'All'>;
  duration: number;
  bpm: number;
  plays: string;
  dateAdded: string;
  verified?: boolean;
  spatial: boolean;
  dolbyAtmos?: boolean;
  palette: [string, string, string];
  artVariant: 'neural' | 'nebula' | 'horizon' | 'quantum' | 'cyber' | 'echoes' | 'hyper' | 'symphony';
  waveformSeeds: number[];
  lyrics: LyricLine[];
  synth: SynthConfig;
  localUrl?: string;
}

export interface Playlist {
  id: string;
  title: string;
  mood: string;
  trackCount: number;
  palette: [string, string, string];
  artVariant: Track['artVariant'];
  trackIds: string[];
}

export interface AudioFXState {
  spatial3D: boolean;
  eqPreset: EQPreset;
  bassBoost: boolean;
  hologramFX: boolean;
  vocalIsolate: boolean;
}
