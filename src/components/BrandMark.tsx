interface BrandMarkProps {
  dark?: boolean;
  className?: string;
}

/**
 * Refined 1979 Japanese industrial editorial wordmark.
 * Restraint over spectacle: crisp slab-serif masthead + understated italic surname.
 */
export function BrandMark({ dark = false, className = '' }: BrandMarkProps) {
  const ink = dark ? '#171413' : '#fffde4';
  const accent = dark ? '#a3231f' : '#e87a4a';

  return (
    <svg
      viewBox="0 0 260 72"
      className={className}
      aria-label="Yuvraj Bisht"
      role="img"
      style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
    >
      <text
        x="0"
        y="36"
        fill={ink}
        style={{
          fontFamily: "'EB Garamond', Georgia, serif",
          fontWeight: 700,
          fontSize: '38px',
          letterSpacing: '0.14em',
        }}
      >
        YUVRAJ
      </text>
      <line x1="2" y1="45" x2="108" y2="45" stroke={accent} strokeWidth="1.2" opacity="0.85" />
      <text
        x="2"
        y="63"
        fill={accent}
        style={{
          fontFamily: "'EB Garamond', Georgia, serif",
          fontStyle: 'italic',
          fontWeight: 500,
          fontSize: '20px',
          letterSpacing: '0.26em',
        }}
      >
        BISHT
      </text>
    </svg>
  );
}
