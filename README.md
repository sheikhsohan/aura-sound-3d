# Aura Sound — 3D Spatial Music Studio

A React + TypeScript + Vite music experience with a dark glassmorphism interface, Web Audio API synthesis/effects, and canvas-based audio visualizers.

## Requirements
- Node.js 20.19+ or 22.12+ (Node 24 is suitable)
- npm

## Run on Windows PowerShell

If PowerShell blocks `npm.ps1`, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Other commands

```powershell
npm.cmd run build
npm.cmd run preview
```

## Notes
- The bundled songs are MP3 files in `public/songs`. Uploaded/local audio playback is supported by the app's file-upload flow.
- Visualizers in this source use Canvas 2D rendering; the project does not depend on Three.js/WebGL.
- Audio starts after a user interaction because browsers require an interaction before starting audio.
