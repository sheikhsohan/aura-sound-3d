import React, { useRef } from 'react';
import { Bell, Search, Sparkles, Upload, AudioWaveform } from 'lucide-react';
import { ViewType } from '../types/audio';

interface HeaderProps {
  activeView: ViewType;
  onChangeView: (v: ViewType) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onUploadFile: (file: File) => void;
}

const NAV_ITEMS: { id: ViewType; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'discover', label: 'Discover' },
  { id: 'studio', label: 'Studio' },
  { id: 'library', label: 'Library' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onChangeView,
  searchQuery,
  onSearchChange,
  onUploadFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-8 pt-4">
      <div className="max-w-[1440px] mx-auto glass-panel-strong rounded-2xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => onChangeView('home')}
          className="flex items-center gap-2.5 group shrink-0 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_18px_rgba(0,229,255,0.25)] group-hover:scale-105 transition">
            <AudioWaveform className="w-5 h-5 text-cyan-300" />
          </div>
          <span className="font-display font-bold tracking-wider text-sm sm:text-base text-white">
            AURA <span className="text-cyan-300">SOUND</span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`relative px-4 py-2 text-sm font-medium transition cursor-pointer ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-3 right-3 -bottom-1 h-[2.5px] rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 shadow-[0_0_12px_rgba(56,189,248,0.85)]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden sm:flex items-center gap-2 glass-panel rounded-full px-3.5 py-1.5 w-48 lg:w-72 focus-within:border-cyan-400/50 transition">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (e.target.value.trim() && activeView === 'home') {
                  onChangeView('discover');
                }
              }}
              placeholder="Search music, artists, 3D tracks..."
              className="bg-transparent text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none w-full"
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFile(file);
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Upload local MP3/WAV"
            className="glass-panel hover:border-cyan-400/50 px-3 py-1.5 rounded-full text-xs text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden xl:inline">Load Audio</span>
          </button>

          <button className="p-2 rounded-full glass-panel text-slate-300 hover:text-white transition relative cursor-pointer">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400" />
          </button>

          <button className="neon-btn-primary text-xs font-semibold px-4 py-1.5 rounded-full text-white flex items-center gap-1.5 transition cursor-pointer">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Premium</span>
          </button>
        </div>
      </div>

      <div className="flex md:hidden justify-center gap-2 mt-2">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition ${
              activeView === item.id
                ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/40'
                : 'glass-panel text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
