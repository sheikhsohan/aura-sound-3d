import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Play } from 'lucide-react';
import { SphereVisualizer3D } from '../Visualizers';

interface HeroViewProps {
  isPlaying: boolean;
  onLaunchPlayer: () => void;
  onExplore: () => void;
}

export const HeroView: React.FC<HeroViewProps> = ({
  isPlaying,
  onLaunchPlayer,
  onExplore,
}) => {
  return (
    <section className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-8 pb-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 min-h-[calc(100vh-190px)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="lg:col-span-6 space-y-6"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-xs text-cyan-300 border border-cyan-400/30">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          Real-Time WebGL & Web Audio 3D Synthesis
        </div>

        <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.04]">
          <span className="neon-gradient-text">Feel the</span>
          <br />
          <span className="text-white">Sound in </span>
          <span className="neon-gradient-text">3D</span>
        </h1>

        <p className="text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed">
          Experience the next dimension of spatial audio. Real-time 3D synthesis, immersive
          soundscapes, and reactive visualizers tailored to your frequency.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={onLaunchPlayer}
            className="neon-btn-primary px-7 py-3.5 rounded-xl font-semibold text-white flex items-center gap-2.5 transition hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Launch Player</span>
          </button>

          <button
            onClick={onExplore}
            className="glass-panel hover:border-cyan-400/50 px-7 py-3.5 rounded-xl font-semibold text-slate-100 flex items-center gap-2.5 transition hover:bg-white/5 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-cyan-300" />
            <span>Explore Spatial Audio</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-3 pt-4">
          {['128M+ Tracks', 'Spatial 360° Audio', 'Dolby Atmos'].map((stat) => (
            <span
              key={stat}
              className="glass-panel px-4 py-2 rounded-full text-xs font-medium text-slate-300"
            >
              {stat}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65 }}
        className="lg:col-span-6 relative flex flex-col items-center justify-center"
      >
        <SphereVisualizer3D isPlaying={isPlaying} />
        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500 mt-1">
          Drag or hover sphere to rotate frequency field
        </p>
      </motion.div>
    </section>
  );
};
