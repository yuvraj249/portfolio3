import React from 'react';

interface KanjiBurnCanvasProps {
  kanji: string;
  reading: string;
  accent?: string;
}

/**
 * Pure GPU-composited vertical Kanji (ZERO requestAnimationFrame CPU rasterization!).
 * Looks razor-sharp at every DPI with 0.0ms per-frame JS/canvas overhead.
 */
export const KanjiBurnCanvas: React.FC<KanjiBurnCanvasProps> = ({
  kanji,
  reading,
  accent = '#d64e1e',
}) => {
  const chars = kanji.split('');
  const gradId = `kanji-grad-${reading.replace(/[^a-z0-9]/gi, '').toLowerCase()}`;

  return (
    <div
      className="kanji-float"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}
    >
      <svg
        viewBox="0 0 260 440"
        style={{ width: '100%', maxWidth: '15em', height: 'auto', overflow: 'visible' }}
        aria-label={`${kanji} — ${reading}`}
        role="img"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#171413" />
            <stop offset="48%" stopColor="#1c1816" />
            <stop offset="72%" stopColor="#7a221d" />
            <stop offset="88%" stopColor={accent} />
            <stop offset="97%" stopColor="#f5c358" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#fefef8" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {chars.map((ch, idx) => (
          <text
            key={`${ch}-${idx}`}
            x="130"
            y={chars.length === 1 ? 235 : 148 + idx * 186}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={`url(#${gradId})`}
            style={{
              fontFamily: "'Kaisei Tokumin', 'Hiragino Mincho ProN', 'Yu Mincho', serif",
              fontWeight: 700,
              fontSize: '166px',
            }}
          >
            {ch}
          </text>
        ))}
      </svg>
      <span
        style={{
          marginTop: '0.35em',
          fontFamily: 'var(--font-serif)',
          fontStyle: 'italic',
          fontSize: '0.92em',
          letterSpacing: '0.16em',
          color: 'rgba(63, 28, 20, 0.55)',
          textTransform: 'lowercase',
        }}
      >
        {reading}
      </span>
    </div>
  );
};
