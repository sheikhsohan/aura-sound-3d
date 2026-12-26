import React, { useState } from 'react';
import {
  BarChart3,
  Compass,
  Heart,
  Home,
  Library,
  ListMusic,
  Mic,
  Pause,
  Play,
  Plus,
  Smile,
} from 'lucide-react';
import { Playlist, Track, ViewType } from '../../types/audio';
import { AlbumArt } from '../AlbumArt';
import { MiniSpectrum, MoodOrbCanvas } from '../Visualizers';

interface LibraryViewProps {
  tracks: Track[];
  playlists: Playlist[];
  currentTrack: Track;
  isPlaying: boolean;
  likedIds: Set<string>;
  onNavigate: (v: ViewType) => void;
  onSelectTrack: (t: Track) => void;
  onToggleLike: (id: string) => void;
  onCreatePlaylist: (title: string) => void;
}

const TABS = ['All', 'Playlists', 'Albums', 'Liked Songs', 'Mood Mixes'] as const;

const fmt = (sec: number) => {
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export const LibraryView: React.FC<LibraryViewProps> = ({
  tracks,
  playlists,
  currentTrack,
  isPlaying,
  likedIds,
  onNavigate,
  onSelectTrack,
  onToggleLike,
  onCreatePlaylist,
}) => {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('All');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const visibleTracks =
    activeTab === 'Liked Songs' ? tracks.filter((t) => likedIds.has(t.id)) : tracks;

  const sidebarItems = [
    { label: 'Home', icon: Home, action: () => onNavigate('home') },
    { label: 'Discover', icon: Compass, action: () => onNavigate('discover') },
    { label: 'Library', icon: Library, active: true, action: () => setActiveTab('All') },
    { label: 'Playlists', icon: ListMusic, action: () => setActiveTab('Playlists') },
    { label: 'Mood Mixes', icon: Smile, action: () => setActiveTab('Mood Mixes') },
    { label: 'Favorites', icon: Heart, action: () => setActiveTab('Liked Songs') },
    { label: 'Artists', icon: Mic, action: () => onNavigate('discover') },
    { label: 'Analytics', icon: BarChart3, action: () => setActiveTab('All') },
  ];

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-10 grid grid-cols-1 xl:grid-cols-12 gap-6">
      <aside className="hidden lg:flex xl:col-span-2 flex-col justify-between glass-panel rounded-2xl p-4 min-h-[620px]">
        <div className="space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  item.active
                    ? 'bg-gradient-to-r from-cyan-400/20 to-purple-500/15 text-cyan-200 border border-cyan-400/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {creating ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newTitle.trim()) {
                  onCreatePlaylist(newTitle.trim());
                  setNewTitle('');
                  setCreating(false);
                }
              }}
              className="pt-2 space-y-2"
            >
              <input
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Playlist name..."
                className="w-full glass-panel rounded-xl px-3 py-2 text-xs text-white outline-none border-cyan-400/50"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 neon-btn-primary rounded-lg py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="px-2.5 glass-panel rounded-lg text-xs text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setCreating(true)}
              className="w-full mt-4 glass-panel hover:border-cyan-400/50 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-cyan-300" />
              <span>Create Playlist</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 pt-4 border-t border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
            AN
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">Aura_Nx</p>
            <p className="text-[10px] text-cyan-300">Spatial Pro</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00E5FF]" />
        </div>
      </aside>

      <div className="xl:col-span-7 space-y-6">
        <div className="space-y-3">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Library & Playlists
          </h2>
          <div className="flex items-center gap-5 border-b border-white/10 pb-2 overflow-x-auto">
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative pb-1 text-xs sm:text-sm font-medium shrink-0 transition cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-2 h-[2px] bg-gradient-to-r from-cyan-400 to-purple-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold tracking-wider uppercase text-slate-300">
            FEATURED PLAYLISTS
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {playlists.map((pl) => {
              const firstTrack = tracks.find((t) => t.id === pl.trackIds[0]) || tracks[0];
              return (
                <div
                  key={pl.id}
                  onClick={() => onSelectTrack(firstTrack)}
                  className="group relative glass-panel rounded-2xl p-2.5 cursor-pointer transition duration-300 hover:-translate-y-1.5 hover:border-cyan-400/50 hover:shadow-[0_12px_30px_rgba(0,229,255,0.18)]"
                >
                  <div className="relative h-28 rounded-xl overflow-hidden mb-3">
                    <AlbumArt palette={pl.palette} variant={pl.artVariant} className="w-full h-full" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-[9px] font-semibold text-cyan-200 border border-white/15">
                      {pl.mood}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-1 pb-1">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{pl.title}</p>
                      <p className="text-[11px] text-slate-400">{pl.trackCount} Tracks</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white text-[#080910] flex items-center justify-center shrink-0 group-hover:scale-110 transition shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Recently Played & Saved Tracks</h3>
            <span className="text-[11px] text-slate-400">{visibleTracks.length} tracks</span>
          </div>

          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="text-[11px] text-slate-500 border-b border-white/10">
                <th className="pb-2.5 font-medium">#</th>
                <th className="pb-2.5 font-medium">Title</th>
                <th className="pb-2.5 font-medium">Album</th>
                <th className="pb-2.5 font-medium">Date Added</th>
                <th className="pb-2.5 font-medium">Duration</th>
                <th className="pb-2.5 font-medium">Real-Time Waveform</th>
                <th className="pb-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {visibleTracks.map((t, i) => {
                const active = currentTrack.id === t.id;
                return (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTrack(t)}
                    className={`cursor-pointer transition hover:bg-white/5 ${
                      active ? 'bg-cyan-400/10' : ''
                    }`}
                  >
                    <td className="py-3 pr-2 text-slate-400">{i + 1}</td>
                    <td className="py-3 pr-3 max-w-[180px]">
                      <div className="flex items-center gap-2.5">
                        <AlbumArt palette={t.palette} variant={t.artVariant} className="w-9 h-9 rounded-lg shrink-0" />
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${active ? 'text-cyan-300' : 'text-white'}`}>
                            {t.title}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">{t.artist}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-300">{t.album}</td>
                    <td className="py-3 pr-3 text-slate-400">{t.dateAdded}</td>
                    <td className="py-3 pr-3 text-slate-400 tabular-nums">{fmt(t.duration)}</td>
                    <td className="py-3 pr-3">
                      {active && isPlaying ? (
                        <MiniSpectrum barCount={14} height={20} />
                      ) : (
                        <div className="flex items-center gap-0.5 h-5">
                          {t.waveformSeeds.slice(0, 14).map((w, idx) => (
                            <span
                              key={idx}
                              className="w-1 rounded-full bg-gradient-to-t from-cyan-400/70 to-purple-500/70"
                              style={{ height: `${Math.round(w * 18)}px` }}
                            />
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => onSelectTrack(t)}
                          className="p-1.5 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                        >
                          {active && isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => onToggleLike(t.id)}
                          className={`p-1.5 rounded-full cursor-pointer ${
                            likedIds.has(t.id) ? 'text-pink-400' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5" fill={likedIds.has(t.id) ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <aside className="xl:col-span-3 glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-white">Listening Mood & Frequency</h3>
          <p className="text-[11px] text-slate-400">Captivating Mood & Frequency</p>
        </div>

        <div className="relative">
          <MoodOrbCanvas />
          <span className="absolute top-3 right-2 px-2.5 py-1 rounded-lg glass-panel text-[10px] font-medium text-cyan-200">
            Resonance: 89%
          </span>
          <span className="absolute bottom-3 left-2 px-2.5 py-1 rounded-lg glass-panel text-[10px] font-medium text-purple-200">
            Resonance: 89%
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Flow State
              </p>
              <p className="text-[10px] text-slate-400 pl-3.5">(Deep Blue)</p>
            </div>
            <svg width="72" height="24" viewBox="0 0 72 24">
              <path d="M2 18 Q 14 6, 26 14 T 50 9 T 70 12" fill="none" stroke="#38BDF8" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                Energy
              </p>
              <p className="text-[10px] text-slate-400 pl-3.5">(Hyper Violet)</p>
            </div>
            <svg width="72" height="24" viewBox="0 0 72 24">
              <path d="M2 16 Q 16 20, 28 10 T 52 14 T 70 6" fill="none" stroke="#A855F7" strokeWidth="2" />
            </svg>
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Top Genres</p>
          <div className="flex justify-between">
            <span className="text-slate-300">Mood Mixes</span>
            <span className="text-slate-400">Deep Synth</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-300">Flow State</span>
            <span className="text-slate-400">Cyber Fusion</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-300">Energy</span>
            <span className="text-purple-300">Hyper Violet</span>
          </div>
        </div>
      </aside>
    </section>
  );
};
