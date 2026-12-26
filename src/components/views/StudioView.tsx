import React from 'react';
import {
  Disc3,
  Mic2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Volume2,
  Waves,
} from 'lucide-react';
import { AudioFXState, EQPreset, Track } from '../../types/audio';
import { AlbumArt } from '../AlbumArt';
import { VinylHologramCanvas } from '../Visualizers';

interface StudioViewProps {
  track: Track;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  fx: AudioFXState;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onUpdateFX: (next: AudioFXState) => void;
}

const EQ_PRESETS: EQPreset[] = ['Studio Flat', 'Neon Clarity', 'Deep Club', 'Warm Analog'];

const fmt = (sec: number) => {
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export const StudioView: React.FC<StudioViewProps> = ({
  track,
  isPlaying,
  currentTime,
  volume,
  shuffle,
  repeat,
  fx,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onToggleRepeat,
  onUpdateFX,
}) => {
  const progress = track.duration ? Math.min(1, currentTime / track.duration) : 0;

  const loopTime = track.lyrics.length ? currentTime % (track.lyrics[track.lyrics.length - 1].time + 10) : 0;
  let activeLyricIdx = 0;
  track.lyrics.forEach((line, idx) => {
    if (loopTime >= line.time) activeLyricIdx = idx;
  });

  const cycleEQ = () => {
    const nextIdx = (EQ_PRESETS.indexOf(fx.eqPreset) + 1) % EQ_PRESETS.length;
    onUpdateFX({ ...fx, eqPreset: EQ_PRESETS[nextIdx] });
  };

  return (
    <section className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-6 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-6 flex flex-col gap-5">
        <div className="relative h-[380px] sm:h-[430px] flex items-center justify-center">
          <VinylHologramCanvas />

          <div
            className={`relative w-60 h-60 sm:w-72 sm:h-72 rounded-full flex items-center justify-center shadow-[0_0_55px_rgba(0,229,255,0.35),0_0_85px_rgba(168,85,247,0.3)] border-2 border-cyan-300/60 ${
              isPlaying ? 'animate-vinyl' : 'animate-vinyl-paused'
            }`}
            style={{
              background:
                'conic-gradient(from 0deg, #0b1020, #1f294a, #00e5ff44, #090b14, #a855f755, #0b1020, #ec489944, #090b14)',
            }}
          >
            <div className="absolute inset-3 rounded-full border border-white/10" />
            <div className="absolute inset-7 rounded-full border border-white/10" />
            <div className="absolute inset-11 rounded-full border border-cyan-300/15" />

            <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-cyan-300/70 shadow-[0_0_24px_rgba(0,229,255,0.5)]">
              <AlbumArt palette={track.palette} variant={track.artVariant} className="w-full h-full" />
              <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-center p-1.5">
                <span className="text-[9px] font-display font-bold text-white leading-tight uppercase line-clamp-2">
                  {track.title}
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#080910] border border-cyan-300 mt-1 shrink-0" />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 flex items-center gap-4">
          <AlbumArt palette={track.palette} variant={track.artVariant} className="w-16 h-16 rounded-xl shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
              {track.title.toUpperCase()}
            </h2>
            <p className="text-xs text-slate-400 truncate mb-2">{track.artist}</p>
            <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/15 text-cyan-300 border border-cyan-400/35">
                SPATIAL AUDIO
              </span>
              {track.dolbyAtmos && (
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/35">
                  DOLBY ATMOS
                </span>
              )}
              
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 flex flex-col gap-5">
        <div className="glass-panel rounded-2xl p-6 min-h-[265px] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider">
            <span className="font-semibold text-slate-200">KINEMATIC LYRICS</span>
            <span className="tabular-nums">
              {fmt(currentTime)} / {fmt(track.duration)}
            </span>
          </div>

          <div className="my-4 space-y-3 text-center">
            {track.lyrics.map((line, idx) => {
              const dist = Math.abs(idx - activeLyricIdx);
              if (dist > 2) return null;
              const isActive = idx === activeLyricIdx;

              return (
                <p
                  key={line.time}
                  onClick={() => onSeek(line.time)}
                  className={`transition-all duration-500 cursor-pointer ${
                    isActive
                      ? 'font-display text-lg sm:text-2xl font-bold text-white drop-shadow-[0_0_18px_rgba(0,229,255,0.65)] scale-[1.03]'
                      : dist === 1
                      ? 'text-sm sm:text-base text-slate-300/75'
                      : 'text-xs text-slate-500/60'
                  }`}
                >
                  {line.text}
                </p>
              );
            })}
          </div>

          <div className="text-center text-[11px] text-cyan-300/70">
            {track.lyrics.length ? 'Click any lyric line to jump to its timestamp' : 'No lyrics added for this song'}
          </div>
        </div>

        <div className="space-y-2 px-1">
          <div className="flex justify-end">
            <span className="px-2.5 py-0.5 rounded-full glass-panel border-purple-400/40 text-[10px] font-semibold text-purple-200">
              {track.lyrics[activeLyricIdx]?.section ?? 'NOW PLAYING'}
            </span>
          </div>
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              onSeek(ratio * track.duration);
            }}
            className="h-14 flex items-center gap-[3px] cursor-pointer group"
          >
            {track.waveformSeeds.map((seed, i) => {
              const ratio = i / track.waveformSeeds.length;
              const played = ratio <= progress;
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-full transition-all ${
                    played
                      ? 'bg-gradient-to-t from-cyan-400 to-purple-400 shadow-[0_0_8px_rgba(0,229,255,0.45)]'
                      : 'bg-white/15 group-hover:bg-white/25'
                  }`}
                  style={{ height: `${Math.max(18, Math.round(seed * 100))}%` }}
                />
              );
            })}
          </div>
          <div className="flex justify-between text-xs text-slate-400 tabular-nums">
            <span>{fmt(currentTime)}</span>
            <span>-{fmt(Math.max(0, track.duration - currentTime))}</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-slate-400" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-20 accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={onToggleShuffle}
                className={`p-2 rounded-full transition cursor-pointer ${
                  shuffle ? 'text-cyan-300 bg-cyan-400/10' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Shuffle className="w-4 h-4" />
              </button>
              <button onClick={onPrev} className="p-2 text-slate-200 hover:text-white cursor-pointer">
                <SkipBack className="w-5 h-5" />
              </button>
              <button
                onClick={onTogglePlay}
                className="w-13 h-13 rounded-full neon-btn-primary flex items-center justify-center text-white transition hover:scale-105 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>
              <button onClick={onNext} className="p-2 text-slate-200 hover:text-white cursor-pointer">
                <SkipForward className="w-5 h-5" />
              </button>
              <button
                onClick={onToggleRepeat}
                className={`p-2 rounded-full transition cursor-pointer ${
                  repeat ? 'text-purple-400 bg-purple-400/10' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => onUpdateFX({ ...fx, spatial3D: !fx.spatial3D })}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition cursor-pointer ${
                fx.spatial3D
                  ? 'bg-cyan-400/15 border-cyan-400/60 text-cyan-200 shadow-[0_0_20px_rgba(0,229,255,0.3)]'
                  : 'glass-panel text-slate-400'
              }`}
            >
              <Waves className="w-4 h-4" />
              <span>SPATIAL AUDIO</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10">
            <button
              onClick={cycleEQ}
              className="glass-panel hover:border-cyan-400/50 rounded-xl px-3 py-2 text-[11px] font-medium text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-300" />
              <span className="truncate">{fx.eqPreset}</span>
            </button>

            <button
              onClick={() => onUpdateFX({ ...fx, bassBoost: !fx.bassBoost })}
              className={`rounded-xl px-3 py-2 text-[11px] font-medium flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                fx.bassBoost
                  ? 'bg-purple-500/20 border-purple-400/60 text-purple-200'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              <Disc3 className="w-3.5 h-3.5" />
              <span>BASS BOOST</span>
            </button>

            <button
              onClick={() => onUpdateFX({ ...fx, hologramFX: !fx.hologramFX })}
              className={`rounded-xl px-3 py-2 text-[11px] font-medium flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                fx.hologramFX
                  ? 'bg-cyan-400/15 border-cyan-400/60 text-cyan-200'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>HOLOGRAM FX</span>
            </button>

            <button
              onClick={() => onUpdateFX({ ...fx, vocalIsolate: !fx.vocalIsolate })}
              className={`rounded-xl px-3 py-2 text-[11px] font-medium flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                fx.vocalIsolate
                  ? 'bg-pink-500/20 border-pink-400/60 text-pink-200'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              <Mic2 className="w-3.5 h-3.5" />
              <span>VOCAL ISOLATE</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
