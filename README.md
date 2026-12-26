<div align="center">

# 🎧 Aura Sound — 3D Spatial Music Studio

**A futuristic dark-mode 3D spatial music web app featuring real-time Web Audio API synthesis & effects, 60fps Canvas 2D frequency visualizers, kinetic lyrics, and local audio playback.**

[![React](https://img.shields.io/badge/React-TypeScript-38BDF8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Bundler-A855F7?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio-API-EC4899?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

</div>

---

## ✨ Overview

**Aura Sound** is a React + TypeScript + Vite spatial music experience designed with a deep dark glassmorphism aesthetic (`#080910`), neon cyan/violet/magenta accents, smooth Framer Motion transitions, and real-time audio-reactive visuals across four seamless views.

Audio playback stays uninterrupted across every screen via a persistent floating Mini-Player Dock and supports both bundled tracks (`public/songs`), built-in Web Audio API synthesis, and user-uploaded local audio files.

---

## 🚀 Key Features

### 1. 🏠 Home — Interactive 3D Audio Sphere
- Two-column hero layout with **Launch Player** and **Explore Spatial Audio** actions.
- **3D Particle & Wireframe Sphere (`SphereVisualizer3D`)**: Custom perspective-projected Canvas 2D sphere with 420+ frequency-reactive particles, tilted orbital rings, inner sine-wave ribbons, beat pulsing, and mouse drag/hover parallax rotation.

### 2. 🌌 Discover & Trending
- **3D Perspective Album Carousel**: Interactive 5-card depth carousel with neon border highlights, pagination dots, and an animated undulating **Equalizer Wave Ribbon** behind the stage.
- **Trending Artists Widget**: Live wave meters for featured artists.
- **Genre Filtering & Search**: Instant filtering across `All`, `Cyberpunk`, `Synthwave`, `Ambient`, `Future Bass`, `Hyperpop`, `Techno`, and `Neo-Classical`.
- **Trending Now Grid**: 2-column track cards with rank badges, inline waveform previews, play/pause, and favorite toggles.

### 3. 🎛️ Now Playing Studio
- **Spinning Iridescent Vinyl & Hologram Spectrum**: Rotating 3D-styled vinyl record surrounded by radial spectrum bars and left/right live waveforms (`VinylHologramCanvas`).
- **Synchronized Kinetic Lyrics**: Auto-scrolling lyrics that scale and glow on the active line—click any line to seek directly to that timestamp.
- **Interactive Waveform Scrubber**: Full-width clickable progress waveform with section markers.
- **Live Web Audio FX Deck**:
  - `Spatial Audio` — Stereo pan modulation (`StereoPannerNode`)
  - `EQ Preset` — Cycles `Studio Flat`, `Neon Clarity`, `Deep Club`, and `Warm Analog` (`BiquadFilterNode`)
  - `Bass Boost` — Low-shelf boost (`110Hz`)
  - `Hologram FX` — Stereo shimmer delay network (`DelayNode`)
  - `Vocal Isolate` — Mid-range vocal presence filter (`1900Hz`)

### 4. 📚 Library & Mood Analytics
- **Left Sidebar & Custom Playlists**: Quick navigation, filter tabs (`All`, `Playlists`, `Albums`, `Liked Songs`, `Mood Mixes`), and an inline **+ Create Playlist** creator.
- **Featured Playlists Grid**: 3D-hover depth cards with mood tags.
- **Recently Played & Saved Tracks Table**: Live spectrum previews and quick playback/like actions.
- **Listening Mood & Frequency Sidebar**: Real-time pulsing **Mood Resonance Orb** (`MoodOrbCanvas`), **Flow State** & **Energy** sparklines, and top genre stats.

### 5. 🎵 Persistent Mini-Player & Local Audio Upload
- **Floating Bottom Dock**: Seamless playback controls, interactive scrubber, volume slider, live mini spectrum (`MiniSpectrum`), and Spatial Audio toggle across all views.
- **Drag & Drop / File Picker**: Drop or load any `.mp3`, `.wav`, or `.ogg` file directly into the app for instant playback and real-time visualization.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | React + TypeScript + Vite |
| **Styling** | Tailwind CSS (Custom Glassmorphism & Neon Glow Utilities) |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Audio Engine** | Web Audio API (`AudioContext`, `AnalyserNode`, `BiquadFilterNode`, `StereoPannerNode`, `DelayNode`) |
| **Visualizers** | HTML5 Canvas 2D (3D perspective math & additive `'lighter'` blending) |

---

## 📁 Project Structure

```text
aura-sound/
├── public/
│   ├── songs/                  # Bundled MP3 audio tracks
│   └── developer.jpg           # Optional local fallback developer avatar
├── src/
│   ├── audio/
│   │   └── AudioEngine.ts      # Web Audio API playback, synth, FX & AnalyserNode
│   ├── components/
│   │   ├── views/
│   │   │   ├── HeroView.tsx        # View 1: Hero & 3D Sphere
│   │   │   ├── DiscoverView.tsx    # View 2: 3D Carousel & Trending Grid
│   │   │   ├── StudioView.tsx      # View 3: Vinyl, Kinetic Lyrics & FX Deck
│   │   │   └── LibraryView.tsx     # View 4: Playlists, Table & Mood Orb
│   │   ├── AlbumArt.tsx            # Procedural SVG neon cover art generator
│   │   ├── Footer.tsx              # App footer & developer profile card
│   │   ├── Header.tsx              # Top glass navigation, search & audio upload
│   │   ├── MiniPlayerDock.tsx      # Persistent floating bottom player dock
│   │   └── Visualizers.tsx         # 60fps Canvas 2D audio visualizers
│   ├── data/
│   │   └── mockMusic.ts            # Track metadata, lyrics, playlists & synth presets
│   ├── types/
│   │   └── audio.ts                # TypeScript interfaces
│   ├── App.tsx                     # Root state, view transitions & drag-and-drop
│   ├── index.css                   # Tailwind setup & glassmorphic theme styles
│   └── main.tsx                    # React entry point
├── index.html
└── package.json
```

---

## 💻 Getting Started

### Requirements
- **Node.js** `20.19+` or `22.12+` (Node `24` is supported)
- **npm**

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/<your-username>/aura-sound.git
cd aura-sound

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Run on Windows PowerShell

If PowerShell blocks `npm.ps1` due to execution policy, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Other Commands

```powershell
npm.cmd run build
npm.cmd run preview
```

---

## 📝 Technical Notes

- **Bundled & Local Audio**: Bundled songs are served from `public/songs`, alongside built-in Web Audio API synthesis and drag-and-drop / file-picker playback for local `.mp3`/`.wav` files.
- **Canvas 2D Rendering**: All 3D-projected particles, orbital rings, equalizer ribbons, and hologram spectrums run on native HTML5 Canvas 2D—the project does **not** depend on Three.js/WebGL libraries.
- **Browser Audio Policy**: Audio starts after a user interaction (such as clicking **Launch Player** or **Play**) because modern browsers require a gesture before unlocking `AudioContext`.

---

## 👨‍💻 Developer

Built with ❤️ by **[Hadiuzzaman Sohan](https://hadiuzzamansohan.pages.dev)**

- 🌐 Portfolio: [https://hadiuzzamansohan.pages.dev](https://hadiuzzamansohan.pages.dev)