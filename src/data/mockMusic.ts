import { Playlist, Track } from '../types/audio';

const makeWave = (seed: number, count = 42): number[] =>
  Array.from({ length: count }, (_, i) => {
    const v = Math.abs(Math.sin(i * 0.45 + seed) * 0.65 + Math.cos(i * 0.9 - seed) * 0.35);
    return Math.max(0.15, Math.min(1, v));
  });

const SONGS: Omit<Track, 'waveformSeeds' | 'lyrics' | 'synth'>[] = [
  {
    "id": "aaye-ho-abhi",
    "title": "Aaye Ho Abhi (Remix)",
    "artist": "Noor Jehan · Afternightvibe",
    "album": "Single",
    "genre": "Punjabi",
    "duration": 272,
    "bpm": 0,
    "plays": "Punjabi",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#00E5FF",
      "#8B5CF6",
      "#EC4899"
    ],
    "artVariant": "neural",
    "localUrl": "/songs/aaye-ho-abhi.mp3"
  },
  {
    "id": "andaaz-e-karam",
    "title": "Andaaz-e-Karam",
    "artist": "Madhur Sharma, Moin, ER, Roheb",
    "album": "Single",
    "genre": "Sufi",
    "duration": 440,
    "bpm": 0,
    "plays": "Sufi",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#38BDF8",
      "#A855F7",
      "#F472B6"
    ],
    "artVariant": "nebula",
    "localUrl": "/songs/andaaz-e-karam.mp3"
  },
  {
    "id": "chena-chena-lage",
    "title": "চেনা চেনা লাগে",
    "artist": "Shamol Mitra",
    "album": "Single",
    "genre": "Bangla",
    "duration": 195,
    "bpm": 0,
    "plays": "Bangla",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#22D3EE",
      "#EC4899",
      "#6366F1"
    ],
    "artVariant": "horizon",
    "localUrl": "/songs/chena-chena-lage.mp3"
  },
  {
    "id": "jhol",
    "title": "Jhol",
    "artist": "Maanu x Annural Khalid",
    "album": "Single",
    "genre": "Pop",
    "duration": 279,
    "bpm": 0,
    "plays": "Pop",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#00E5FF",
      "#8B5CF6",
      "#EC4899"
    ],
    "artVariant": "quantum",
    "localUrl": "/songs/jhol.mp3"
  },
  {
    "id": "people",
    "title": "People",
    "artist": "Libianca",
    "album": "Single",
    "genre": "Pop",
    "duration": 198,
    "bpm": 0,
    "plays": "Pop",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#38BDF8",
      "#A855F7",
      "#F472B6"
    ],
    "artVariant": "cyber",
    "localUrl": "/songs/people.mp3"
  },
  {
    "id": "mohabbat-si-zamana-si",
    "title": "Mohabbat Si Zamana Si",
    "artist": "Shahzad Ali, Paras Queen",
    "album": "Single",
    "genre": "Punjabi",
    "duration": 190,
    "bpm": 0,
    "plays": "Punjabi",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#22D3EE",
      "#EC4899",
      "#6366F1"
    ],
    "artVariant": "echoes",
    "localUrl": "/songs/mohabbat-si-zamana-si.mp3"
  },
  {
    "id": "broken",
    "title": "Broken",
    "artist": "Shubh",
    "album": "Single",
    "genre": "Punjabi",
    "duration": 214,
    "bpm": 0,
    "plays": "Punjabi",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#00E5FF",
      "#8B5CF6",
      "#EC4899"
    ],
    "artVariant": "hyper",
    "localUrl": "/songs/broken.mp3"
  },
  {
    "id": "door-na-jaa",
    "title": "Door Na Jaa",
    "artist": "Tanveer Evan",
    "album": "Single",
    "genre": "Pop",
    "duration": 248,
    "bpm": 0,
    "plays": "Pop",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#38BDF8",
      "#A855F7",
      "#F472B6"
    ],
    "artVariant": "symphony",
    "localUrl": "/songs/door-na-jaa.mp3"
  },
  {
    "id": "fire-asho-rober-pothe",
    "title": "ফিরে এসো রবের পথে",
    "artist": "Salik Melody",
    "album": "Single",
    "genre": "Nasheed",
    "duration": 289,
    "bpm": 0,
    "plays": "Nasheed",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#22D3EE",
      "#EC4899",
      "#6366F1"
    ],
    "artVariant": "neural",
    "localUrl": "/songs/fire-asho-rober-pothe.mp3"
  },
  {
    "id": "modhu-maloti",
    "title": "মধুমালতী ডাকে আয় (Female Cover)",
    "artist": "Recreations Vintage",
    "album": "Single",
    "genre": "Bangla",
    "duration": 242,
    "bpm": 0,
    "plays": "Bangla",
    "dateAdded": "Just now",
    "spatial": true,
    "dolbyAtmos": false,
    "palette": [
      "#00E5FF",
      "#8B5CF6",
      "#EC4899"
    ],
    "artVariant": "nebula",
    "localUrl": "/songs/modhu-maloti.mp3"
  }
];

export const INITIAL_TRACKS: Track[] = SONGS.map((song, i) => ({
  ...song,
  waveformSeeds: makeWave(i * 1.4 + 1.2),
  lyrics: [],
  // Unused for real audio files; required by the Track type.
  synth: { rootHz: 110, chords: [[0, 4, 7]], arpPattern: [0], waveform: 'sine', padDetune: 0 },
}));

export const FEATURED_PLAYLISTS: Playlist[] = [
  {
    "id": "all",
    "title": "All Songs",
    "mood": "MOOD: MIX",
    "trackCount": 10,
    "palette": [
      "#38BDF8",
      "#A855F7",
      "#F472B6"
    ],
    "artVariant": "cyber",
    "trackIds": [
      "aaye-ho-abhi",
      "andaaz-e-karam",
      "chena-chena-lage",
      "jhol",
      "people",
      "mohabbat-si-zamana-si",
      "broken",
      "door-na-jaa",
      "fire-asho-rober-pothe",
      "modhu-maloti"
    ]
  },
  {
    "id": "punjabi",
    "title": "Punjabi Beats",
    "mood": "MOOD: MIX",
    "trackCount": 3,
    "palette": [
      "#00E5FF",
      "#8B5CF6",
      "#EC4899"
    ],
    "artVariant": "hyper",
    "trackIds": [
      "aaye-ho-abhi",
      "mohabbat-si-zamana-si",
      "broken"
    ]
  },
  {
    "id": "bangla",
    "title": "Bangla Classics",
    "mood": "MOOD: MIX",
    "trackCount": 2,
    "palette": [
      "#22D3EE",
      "#EC4899",
      "#6366F1"
    ],
    "artVariant": "nebula",
    "trackIds": [
      "chena-chena-lage",
      "modhu-maloti"
    ]
  },
  {
    "id": "soul",
    "title": "Sufi & Nasheed",
    "mood": "MOOD: MIX",
    "trackCount": 2,
    "palette": [
      "#22D3EE",
      "#EC4899",
      "#6366F1"
    ],
    "artVariant": "echoes",
    "trackIds": [
      "andaaz-e-karam",
      "fire-asho-rober-pothe"
    ]
  }
];

export const TRENDING_ARTISTS = [
  {
    "name": "Shubh",
    "genre": "Punjabi",
    "level": 0.92,
    "color": "#00E5FF"
  },
  {
    "name": "Libianca",
    "genre": "Pop",
    "level": 0.85,
    "color": "#A855F7"
  },
  {
    "name": "Tanveer Evan",
    "genre": "Pop",
    "level": 0.78,
    "color": "#EC4899"
  }
];
