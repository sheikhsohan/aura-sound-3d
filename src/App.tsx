import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { audioEngine } from './audio/AudioEngine';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MiniPlayerDock } from './components/MiniPlayerDock';
import { DiscoverView } from './components/views/DiscoverView';
import { HeroView } from './components/views/HeroView';
import { LibraryView } from './components/views/LibraryView';
import { StudioView } from './components/views/StudioView';
import { FEATURED_PLAYLISTS, INITIAL_TRACKS } from './data/mockMusic';
import { AudioFXState, Playlist, Track, ViewType } from './types/audio';

export function App() {
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [playlists, setPlaylists] = useState<Playlist[]>(FEATURED_PLAYLISTS);
  const [currentTrack, setCurrentTrack] = useState<Track>(INITIAL_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.78);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set<string>());
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [fx, setFx] = useState<AudioFXState>({
    spatial3D: true,
    eqPreset: 'Neon Clarity',
    bassBoost: false,
    hologramFX: true,
    vocalIsolate: false,
  });

  const playTrack = useCallback((track: Track) => {
    setCurrentTrack(track);
    setCurrentTime(0);
    setIsPlaying(true);
    audioEngine.play(track, true);
  }, []);

  const handleNext = useCallback(() => {
    if (repeat) {
      audioEngine.seek(0);
      audioEngine.play(currentTrack, true);
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    const nextIdx = shuffle
      ? Math.floor(Math.random() * tracks.length)
      : (idx + 1) % tracks.length;
    playTrack(tracks[nextIdx]);
  }, [currentTrack, tracks, shuffle, repeat, playTrack]);

  const handlePrev = useCallback(() => {
    if (currentTime > 4) {
      audioEngine.seek(0);
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrack.id);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    playTrack(tracks[prevIdx]);
  }, [currentTime, currentTrack.id, tracks, playTrack]);

  useEffect(() => {
    audioEngine.setCallbacks(
      (t) => setCurrentTime(t),
      () => handleNext()
    );
  }, [handleNext]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.play(currentTrack, false);
      setIsPlaying(true);
    }
  }, [isPlaying, currentTrack]);

  const handleSeek = (t: number) => {
    audioEngine.seek(t);
    setCurrentTime(t);
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    audioEngine.setVolume(v);
  };

  const handleUpdateFX = (next: AudioFXState) => {
    setFx(next);
    audioEngine.applyFX(next);
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  };

  const handleUploadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const tempAudio = new Audio(url);
    tempAudio.addEventListener('loadedmetadata', () => {
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const localTrack: Track = {
        ...INITIAL_TRACKS[0],
        id: `local-${Date.now()}`,
        title: cleanName,
        artist: 'Local 3D Spatial Upload',
        album: 'User Session',
        duration: Math.max(10, Math.round(tempAudio.duration || 180)),
        dateAdded: 'Just now',
        plays: 'Local',
        localUrl: url,
      };
      setTracks((prev) => [localTrack, ...prev]);
      playTrack(localTrack);
      setActiveView('studio');
    });
  };

  const handleCreatePlaylist = (title: string) => {
    const created: Playlist = {
      id: `pl-${Date.now()}`,
      title,
      mood: 'MOOD: CUSTOM',
      trackCount: 12,
      palette: ['#00E5FF', '#A855F7', '#EC4899'],
      artVariant: 'neural',
      trackIds: [currentTrack.id],
    };
    setPlaylists((prev) => [created, ...prev]);
  };

  return (
    <div
      className="min-h-screen relative text-slate-50 flex flex-col"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('audio/')) {
          handleUploadFile(file);
        }
      }}
    >
      {isDraggingFile && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center border-2 border-dashed border-cyan-400 m-4 rounded-3xl">
          <div className="text-center space-y-2">
            <p className="font-display text-2xl font-bold text-cyan-300">
              Drop Audio File to Launch 3D Studio
            </p>
            <p className="text-sm text-slate-300">
              Supports .mp3, .wav, .ogg with real-time visualization
            </p>
          </div>
        </div>
      )}

      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onUploadFile={handleUploadFile}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            {activeView === 'home' && (
              <HeroView
                isPlaying={isPlaying}
                onLaunchPlayer={() => {
                  if (!isPlaying) togglePlay();
                  setActiveView('studio');
                }}
                onExplore={() => setActiveView('discover')}
              />
            )}

            {activeView === 'discover' && (
              <DiscoverView
                tracks={tracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                searchQuery={searchQuery}
                onSelectTrack={(t) => {
                  if (t.id === currentTrack.id) togglePlay();
                  else playTrack(t);
                }}
                onToggleLike={toggleLike}
              />
            )}

            {activeView === 'studio' && (
              <StudioView
                track={currentTrack}
                isPlaying={isPlaying}
                currentTime={currentTime}
                volume={volume}
                shuffle={shuffle}
                repeat={repeat}
                fx={fx}
                onTogglePlay={togglePlay}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={handleSeek}
                onVolumeChange={handleVolumeChange}
                onToggleShuffle={() => setShuffle((s) => !s)}
                onToggleRepeat={() => setRepeat((r) => !r)}
                onUpdateFX={handleUpdateFX}
              />
            )}

            {activeView === 'library' && (
              <LibraryView
                tracks={tracks}
                playlists={playlists}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                onNavigate={setActiveView}
                onSelectTrack={(t) => {
                  if (t.id === currentTrack.id) togglePlay();
                  else playTrack(t);
                }}
                onToggleLike={toggleLike}
                onCreatePlaylist={handleCreatePlaylist}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={setActiveView} />

      <MiniPlayerDock
        track={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        volume={volume}
        shuffle={shuffle}
        repeat={repeat}
        spatial3D={fx.spatial3D}
        liked={likedIds.has(currentTrack.id)}
        onTogglePlay={togglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onVolumeChange={handleVolumeChange}
        onToggleShuffle={() => setShuffle((s) => !s)}
        onToggleRepeat={() => setRepeat((r) => !r)}
        onToggleSpatial={() => handleUpdateFX({ ...fx, spatial3D: !fx.spatial3D })}
        onToggleLike={() => toggleLike(currentTrack.id)}
        onOpenStudio={() => setActiveView('studio')}
      />
    </div>
  );
}

export default App;
