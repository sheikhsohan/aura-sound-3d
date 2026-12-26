import React, { useState } from 'react';
import { AudioWaveform, ExternalLink, Heart } from 'lucide-react';
import { ViewType } from '../types/audio';

interface FooterProps {
  onNavigate: (view: ViewType) => void;
}

const DEVELOPER_IMAGE_URL = 'https://hadiuzzamansohan.pages.dev/profile.jpg';

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [imgSrc, setImgSrc] = useState<string | null>(DEVELOPER_IMAGE_URL);

  const handleImgError = () => {
    if (imgSrc === DEVELOPER_IMAGE_URL) {
      setImgSrc('/developer.jpg');
    } else {
      setImgSrc(null);
    }
  };

  return (
    <footer className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-8 pb-32">
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Brand & Description */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_14px_rgba(0,229,255,0.25)]">
                <AudioWaveform className="w-4 h-4 text-cyan-300" />
              </div>
              <span className="font-display font-bold tracking-wider text-base text-white">
                AURA <span className="text-cyan-300">SOUND</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md">
              Aura Sound — 3D Spatial Music Studio. Real-time Web Audio synthesis, reactive 3D
              visualizers, kinetic lyrics, and spatial audio effects.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 flex flex-wrap md:flex-col gap-3 text-xs text-slate-400">
            <span className="w-full font-semibold uppercase tracking-wider text-[11px] text-slate-300">
              Navigation
            </span>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {(['home', 'discover', 'studio', 'library'] as ViewType[]).map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    onNavigate(v);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="capitalize hover:text-cyan-300 transition cursor-pointer"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Developer Attribution Card */}
          <div className="md:col-span-4 flex md:justify-end">
            <a
              href="https://hadiuzzamansohan.pages.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="group glass-panel hover:border-cyan-400/50 rounded-2xl p-3.5 pr-5 flex items-center gap-3.5 transition duration-300 hover:shadow-[0_0_25px_rgba(0,229,255,0.22)]"
            >
              <div className="relative w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 shrink-0 shadow-[0_0_16px_rgba(56,189,248,0.4)]">
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt="Hadiuzzaman Sohan"
                    onError={handleImgError}
                    className="w-full h-full rounded-full object-cover bg-[#080910]"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-[#0b1020] flex items-center justify-center font-display font-bold text-sm text-cyan-300">
                    HS
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#080910]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-slate-300 flex items-center gap-1 flex-wrap">
                  <span>Build By</span>
                  <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 inline animate-pulse" />
                  <span className="font-semibold text-white group-hover:text-cyan-300 transition">
                    Hadiuzzaman Sohan
                  </span>
                </p>
                <p className="text-[11px] text-cyan-300/80 flex items-center gap-1 mt-0.5 truncate">
                  <span>hadiuzzamansohan.pages.dev</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
