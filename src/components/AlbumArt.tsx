import React from 'react';
import { Track } from '../types/audio';

interface AlbumArtProps {
  palette: [string, string, string];
  variant: Track['artVariant'];
  className?: string;
}

export const AlbumArt: React.FC<AlbumArtProps> = ({ palette, variant, className = '' }) => {
  const [c1, c2, c3] = palette;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${c1}55, transparent 58%), radial-gradient(circle at 75% 75%, ${c2}66, #090b14 78%)`,
      }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <defs>
          <linearGradient id={`grad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="50%" stopColor={c2} />
            <stop offset="100%" stopColor={c3} />
          </linearGradient>
        </defs>

        <path
          d="M0 90 L120 90 M0 102 L120 102 M20 75 L0 120 M45 75 L35 120 M75 75 L85 120 M100 75 L120 120"
          stroke={c1}
          strokeOpacity="0.28"
          strokeWidth="0.9"
          fill="none"
        />

        {variant === 'neural' || variant === 'quantum' ? (
          <>
            <circle cx="60" cy="56" r="28" fill="none" stroke={`url(#grad-${variant})`} strokeWidth="2.2" />
            <circle cx="60" cy="56" r="19" fill="none" stroke={c1} strokeOpacity="0.6" strokeDasharray="4 3" strokeWidth="1.2" />
            <polygon
              points="60,34 79,45 79,67 60,78 41,67 41,45"
              fill={`${c2}33`}
              stroke={c1}
              strokeWidth="1.5"
            />
            <circle cx="60" cy="56" r="5" fill="#ffffff" />
          </>
        ) : variant === 'horizon' || variant === 'cyber' ? (
          <>
            <circle cx="60" cy="52" r="24" fill={`url(#grad-${variant})`} opacity="0.88" />
            <rect x="28" y="54" width="64" height="3" fill="#090b14" opacity="0.7" />
            <rect x="30" y="61" width="60" height="3.5" fill="#090b14" opacity="0.8" />
            <rect x="34" y="68" width="52" height="4" fill="#090b14" opacity="0.9" />
          </>
        ) : (
          <>
            <ellipse
              cx="60"
              cy="58"
              rx="34"
              ry="14"
              transform="rotate(-22 60 58)"
              fill="none"
              stroke={c1}
              strokeWidth="1.6"
              opacity="0.85"
            />
            <ellipse
              cx="60"
              cy="58"
              rx="34"
              ry="14"
              transform="rotate(24 60 58)"
              fill="none"
              stroke={c3}
              strokeWidth="1.6"
              opacity="0.75"
            />
            <circle cx="60" cy="58" r="15" fill={`url(#grad-${variant})`} opacity="0.9" />
          </>
        )}
      </svg>
    </div>
  );
};
