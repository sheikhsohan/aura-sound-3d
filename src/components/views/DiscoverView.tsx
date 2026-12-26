import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Heart, ListPlus, Pause, Play, SkipForward } from 'lucide-react';
import { TRENDING_ARTISTS } from '../../data/mockMusic';
import { GenreType, Track } from '../../types/audio';
import { AlbumArt } from '../AlbumArt';
import { EqualizerRibbonCanvas, MiniSpectrum } from '../Visualizers';

interface DiscoverViewProps {
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  likedIds: Set<string>;
  searchQuery: string;
  onSelectTrack: (track: Track) => void;
  onToggleLike: (id: string) => void;
}

const GENRES: GenreType[] = ['All', 'Punjabi', 'Sufi', 'Bangla', 'Pop', 'Nasheed'];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  likedIds,
  searchQuery,
  onSelectTrack,
  onToggleLike,
}) => {
  const [selectedGenre, setSelectedGenre] = useState<GenreType>('All');
  const [carouselIdx, setCarouselIdx] = useState(2);

  const carouselTracks = tracks.slice(0, 5);
  const safeIdx = carouselIdx % carouselTracks.length;
  const focusedTrack = carouselTracks[safeIdx];

  const filteredTracks = tracks.filter((t) => {
    const matchesGenre = selectedGenre === 'All' || t.genre === selectedGenre;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q);
    return matchesGenre && matchesSearch;
  });

  return (
    <section className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-6 pb-10 space-y-10">
      <div className="relative">
        <div className="mb-2">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-white">
            DISCOVER NEW SOUNDS
          </h2>
          <p className="text-xs text-slate-400">Featured 3D Spatial Carousel</p>
        </div>

        {/* Floating Trending Artists Widget */}
        <div className="hidden lg:block lg:absolute lg:top-0 lg:right-0 glass-panel rounded-2xl p-4 w-64 space-y-3 z-30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Trending Artists</span>
            <span className="text-[10px] text-cyan-300">Live Wave</span>
          </div>
          {TRENDING_ARTISTS.map((artist) => (
            <div key={artist.name} className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                style={{ background: `linear-gradient(135deg, ${artist.color}, #6366F1)` }}
              >
                {artist.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-200 truncate">{artist.name}</p>
                <div className="h-1.5 w-full rounded-full bg-white/10 mt-1 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${artist.level * 100}%`,
                      background: `linear-gradient(90deg, ${artist.color}, #A855F7)`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel Stage */}
        <div className="relative pt-6 pb-2 flex flex-col items-center">
          <div className="absolute inset-x-0 top-4 h-[250px] pointer-events-none">
            <EqualizerRibbonCanvas />
          </div>

          <div
            className="relative z-10 h-[230px] sm:h-[250px] w-full flex items-center justify-center"
            style={{ perspective: '1200px' }}
          >
            {carouselTracks.map((t, i) => {
              let offset = i - safeIdx;
              const half = Math.floor(carouselTracks.length / 2);
              if (offset > half) offset -= carouselTracks.length;
              if (offset < -half) offset += carouselTracks.length;
              const abs = Math.abs(offset);
              const isCenter = offset === 0;

              return (
                <motion.div
                  key={t.id}
                  onClick={() => (isCenter ? onSelectTrack(t) : setCarouselIdx(i))}
                  animate={{
                    x: offset * 150,
                    scale: isCenter ? 1.1 : 1 - abs * 0.14,
                    rotateY: offset * -20,
                    zIndex: 20 - abs,
                    opacity: abs > 2 ? 0 : 1 - abs * 0.22,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className={`absolute w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden cursor-pointer ${
                    isCenter
                      ? 'border-2 border-cyan-300/85 shadow-[0_0_38px_rgba(0,229,255,0.45),0_0_68px_rgba(168,85,247,0.3)]'
                      : 'border border-white/15'
                  }`}
                >
                  <AlbumArt palette={t.palette} variant={t.artVariant} className="w-full h-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-3 text-center">
                    <p className="font-display font-bold text-xs sm:text-sm text-white tracking-wide line-clamp-2 leading-snug">
                      {t.title.toUpperCase()}
                    </p>
                    <p className="text-[11px] text-cyan-200/80 truncate mt-0.5">{t.artist}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="relative z-20 flex items-center gap-2 mt-4">
            {carouselTracks.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setCarouselIdx(i)}
                aria-label={`Select ${t.title}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === safeIdx
                    ? 'w-5 bg-cyan-400 shadow-[0_0_10px_#00E5FF]'
                    : 'w-2 bg-white/25 hover:bg-white/45'
                }`}
              />
            ))}
          </div>

          <div className="relative z-20 flex items-center gap-3 mt-3">
            <button
              onClick={() => onSelectTrack(focusedTrack)}
              className="w-9 h-9 rounded-full glass-panel hover:border-cyan-400/60 flex items-center justify-center text-white cursor-pointer transition"
            >
              {currentTrack.id === focusedTrack.id && isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
            <button
              onClick={() => setCarouselIdx((prev) => (prev + 1) % carouselTracks.length)}
              className="w-9 h-9 rounded-full glass-panel hover:border-cyan-400/60 flex items-center justify-center text-white cursor-pointer transition"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              onClick={() => onToggleLike(focusedTrack.id)}
              className={`w-9 h-9 rounded-full glass-panel flex items-center justify-center cursor-pointer transition ${
                likedIds.has(focusedTrack.id) ? 'text-pink-400' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4" fill={likedIds.has(focusedTrack.id) ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* Genre Filter Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {GENRES.map((genre) => {
          const active = selectedGenre === genre;
          return (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium shrink-0 transition cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-cyan-400/25 to-purple-500/30 border border-cyan-400/70 text-white shadow-[0_0_18px_rgba(0,229,255,0.3)]'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Trending Now 2-Column Grid */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold tracking-wide text-white">TRENDING NOW</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTracks.map((t, idx) => {
            const active = currentTrack.id === t.id;
            return (
              <div
                key={t.id}
                onClick={() => onSelectTrack(t)}
                className={`glass-panel rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-pointer transition hover:border-cyan-400/40 ${
                  active ? 'border-cyan-400/60 shadow-[0_0_24px_rgba(0,229,255,0.18)]' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="font-display text-sm font-bold text-slate-500 w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <AlbumArt palette={t.palette} variant={t.artVariant} className="w-12 h-12 rounded-xl shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{t.title}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 truncate">
                      <span className="truncate">{t.artist}</span>
                      {t.verified && <BadgeCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                    </p>
                    <p className="text-[11px] text-slate-500">{t.plays}</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-0.5 h-7 shrink-0">
                  {active && isPlaying ? (
                    <MiniSpectrum barCount={14} height={26} />
                  ) : (
                    t.waveformSeeds.slice(0, 16).map((w, i) => (
                      <span
                        key={i}
                        className="w-1 rounded-full bg-gradient-to-t from-cyan-400/70 to-purple-400/70"
                        style={{ height: `${Math.round(w * 24)}px` }}
                      />
                    ))
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onSelectTrack(t)}
                    className="w-8 h-8 rounded-full glass-panel hover:border-cyan-400/50 flex items-center justify-center text-white cursor-pointer"
                  >
                    {active && isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                  </button>
                  <button
                    onClick={() => onToggleLike(t.id)}
                    className={`p-1.5 rounded-full cursor-pointer ${
                      likedIds.has(t.id) ? 'text-pink-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={likedIds.has(t.id) ? 'currentColor' : 'none'} />
                  </button>
                  <ListPlus className="w-4 h-4 text-slate-400 hover:text-white hidden sm:block" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
