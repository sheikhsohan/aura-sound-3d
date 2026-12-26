import React from 'react';
import {
  Heart,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  Waves,
} from 'lucide-react';
import { Track } from '../types/audio';
import { AlbumArt } from './AlbumArt';
import { MiniSpectrum } from './Visualizers';

interface MiniPlayerDockProps {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  spatial3D: boolean;
  liked: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleSpatial: () => void;
  onToggleLike: () => void;
  onOpenStudio: () => void;
}

const fmt = (sec: number) => {
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export const MiniPlayerDock: React.FC<MiniPlayerDockProps> = ({
  track,
  isPlaying,
  currentTime,
  volume,
  shuffle,
  repeat,
  spatial3D,
  liked,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onToggleRepeat,
  onToggleSpatial,
  onToggleLike,
  onOpenStudio,
}) => {
  const progress = track.duration ? Math.min(1, currentTime / track.duration) : 0;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 pointer-events-none">
      <div className="max-w-[1160px] mx-auto pointer-events-auto glass-panel-strong rounded-2xl px-4 py-3 shadow-[0_12px_45px_rgba(0,0,0,0.65)] border border-cyan-400/20 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Art + Track Info (constrained with overflow-hidden so long titles never overlap center controls) */}
        <div className="flex items-center gap-3 w-full md:w-64 lg:w-72 shrink-0 overflow-hidden">
          <button onClick={onOpenStudio} className="relative group cursor-pointer shrink-0">
            <AlbumArt
              palette={track.palette}
              variant={track.artVariant}
              className={`w-12 h-12 rounded-xl border border-white/15 shadow-[0_0_16px_rgba(0,229,255,0.28)] ${
                isPlaying ? 'scale-105' : ''
              } transition`}
            />
          </button>
          <div className="min-w-0 flex-1 overflow-hidden">
            <button
              onClick={onOpenStudio}
              title={track.title}
              className="block w-full text-left font-semibold text-sm text-white truncate hover:text-cyan-300 transition cursor-pointer"
            >
              {track.title}
            </button>
            <p className="text-xs text-slate-400 truncate">{track.artist}</p>
          </div>
          <button
            onClick={onToggleLike}
            className={`p-1.5 rounded-full transition cursor-pointer shrink-0 ${
              liked ? 'text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.7)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Center: Controls & Waveform Scrubber */}
        <div className="flex-1 w-full max-w-xl flex flex-col items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-4">
            <button
              onClick={onToggleShuffle}
              className={`transition cursor-pointer ${shuffle ? 'text-cyan-300' : 'text-slate-400 hover:text-white'}`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button onClick={onPrev} className="text-slate-300 hover:text-white transition cursor-pointer">
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={onTogglePlay}
              className="w-9 h-9 rounded-full neon-btn-primary flex items-center justify-center text-white transition hover:scale-105 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button onClick={onNext} className="text-slate-300 hover:text-white transition cursor-pointer">
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleRepeat}
              className={`transition cursor-pointer ${repeat ? 'text-purple-400' : 'text-slate-400 hover:text-white'}`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full flex items-center gap-2.5 text-[11px] text-slate-400">
            <span className="w-9 text-right tabular-nums">{fmt(currentTime)}</span>
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                onSeek(ratio * track.duration);
              }}
              className="relative flex-1 h-4 flex items-center cursor-pointer group"
            >
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <span
                className="absolute w-3 h-3 rounded-full bg-white shadow-[0_0_10px_#00E5FF] -translate-x-1/2 transition-transform group-hover:scale-125"
                style={{ left: `${progress * 100}%` }}
              />
            </div>
            <span className="w-9 tabular-nums">{fmt(track.duration)}</span>
          </div>
        </div>

        {/* Right: Volume + Live Spectrum + Spatial Badge */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-slate-400" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-16 accent-cyan-400 cursor-pointer"
            />
          </div>
          <MiniSpectrum barCount={10} height={22} />
          <button
            onClick={onToggleSpatial}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
              spatial3D
                ? 'bg-cyan-400/15 border-cyan-400/50 text-cyan-200 shadow-[0_0_16px_rgba(0,229,255,0.25)]'
                : 'glass-panel text-slate-400 hover:text-white'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>Spatial Audio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
