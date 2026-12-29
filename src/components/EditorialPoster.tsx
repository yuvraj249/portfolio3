import React from 'react';

export type PosterVariant =
  | 'codemind'
  | 'inventory'
  | 'qa'
  | 'iot'
  | 'cpu'
  | 'fiber'
  | 'gpu'
  | 'terminal'
  | 'solder'
  | 'robot'
  | 'satellite'
  | 'desk'
  | 'code'
  | 'keyboard'
  | 'circuit'
  | 'spectrum';

interface EditorialPosterProps {
  variant: PosterVariant;
  code?: string;
  label?: string;
  accent?: string;
  grayscale?: boolean;
  hideCaption?: boolean;
  className?: string;
}

/**
 * 100% pure tech, software, hardware, and engineering high-resolution photography
 * bundled locally in /public/images — zero Sony product imagery anywhere.
 */
const PLATE_CONFIG: Record<
  PosterVariant,
  { src: string; pos: string; filter: string; tint: string; index: string; caption: string }
> = {
  codemind: {
    src: '/images/proj-codemind.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) brightness(0.92) saturate(0.95)',
    tint: 'linear-gradient(to top, rgba(16,13,12,0.72) 0%, rgba(16,13,12,0.1) 52%, rgba(16,13,12,0.22) 100%)',
    index: 'PRJ—01',
    caption: 'Vector RAG · FastAPI · ChromaDB',
  },
  inventory: {
    src: '/images/tech-terminal.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) brightness(0.92) saturate(0.9)',
    tint: 'linear-gradient(to top, rgba(16,13,12,0.72) 0%, rgba(16,13,12,0.1) 52%, rgba(16,13,12,0.22) 100%)',
    index: 'PRJ—02',
    caption: 'Golang · Gin · JWT / RBAC',
  },
  qa: {
    src: '/images/proj-qa.jpg',
    pos: 'center center',
    filter: 'contrast(1.06) brightness(0.95) saturate(0.95)',
    tint: 'linear-gradient(to top, rgba(16,13,12,0.68) 0%, rgba(16,13,12,0.06) 55%, rgba(16,13,12,0.18) 100%)',
    index: 'PRJ—03',
    caption: 'Playwright · Cypress · Axe-core',
  },
  iot: {
    src: '/images/proj-iot.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) brightness(0.95) saturate(1.02)',
    tint: 'linear-gradient(to top, rgba(16,13,12,0.72) 0%, rgba(16,13,12,0.06) 55%, rgba(16,13,12,0.18) 100%)',
    index: 'PRJ—04',
    caption: 'ESP32 · MQTT · IRJMETS Mar 2025',
  },
  cpu: {
    src: '/images/tech-cpu.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) saturate(0.95)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.4) 100%)',
    index: 'ARC',
    caption: 'Silicon & Microarchitecture',
  },
  fiber: {
    src: '/images/tech-fiber.jpg',
    pos: 'center center',
    filter: 'contrast(1.1) saturate(1.05)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.38) 100%)',
    index: 'ARC',
    caption: 'High-Speed Fiber Pipelines',
  },
  gpu: {
    src: '/images/tech-gpu.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) saturate(0.95)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.4) 100%)',
    index: 'ARC',
    caption: 'Compute & Motherboard Systems',
  },
  terminal: {
    src: '/images/tech-terminal.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) saturate(0.9)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.14) 0%, rgba(14,14,14,0.42) 100%)',
    index: 'ARC',
    caption: 'Datacenter Rack Infrastructure',
  },
  solder: {
    src: '/images/tech-solder.jpg',
    pos: 'center center',
    filter: 'contrast(1.1) saturate(0.92)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.4) 100%)',
    index: 'ARC',
    caption: 'Precision Circuit Engineering',
  },
  robot: {
    src: '/images/tech-robot.jpg',
    pos: 'center center',
    filter: 'contrast(1.06) saturate(0.9)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.1) 0%, rgba(14,14,14,0.38) 100%)',
    index: 'ARC',
    caption: 'Automation & Robotics',
  },
  satellite: {
    src: '/images/tech-satellite.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) saturate(0.9)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.1) 0%, rgba(14,14,14,0.38) 100%)',
    index: 'ARC',
    caption: 'Telemetry & Distributed Comms',
  },
  desk: {
    src: '/images/hero-desk.jpg',
    pos: 'center center',
    filter: 'contrast(1.06) saturate(0.9)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.38) 100%)',
    index: 'ARC',
    caption: 'Engineering Workstation',
  },
  code: {
    src: '/images/tech-code.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) saturate(0.95)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.42) 100%)',
    index: 'ARC',
    caption: 'Production Source Code',
  },
  keyboard: {
    src: '/images/archive-code.jpg',
    pos: 'center center',
    filter: 'contrast(1.08) saturate(0.9)',
    tint: 'linear-gradient(160deg, rgba(14,14,14,0.12) 0%, rgba(14,14,14,0.4) 100%)',
    index: 'ARC',
    caption: 'Mechanical Input Setup',
  },
  circuit: {
    src: '/images/proj-iot.jpg',
    pos: '65% 40%',
    filter: 'contrast(1.12) saturate(0.95)',
    tint: 'linear-gradient(135deg, rgba(14,14,14,0.18) 0%, rgba(14,14,14,0.45) 100%)',
    index: 'ARC',
    caption: 'Hardware PCB Traces',
  },
  spectrum: {
    src: '/images/proj-qa.jpg',
    pos: '25% 42%',
    filter: 'contrast(1.12) saturate(0.95)',
    tint: 'linear-gradient(145deg, rgba(14,14,14,0.18) 0%, rgba(14,14,14,0.42) 100%)',
    index: 'ARC',
    caption: 'Waveform Signal Verification',
  },
};

export const EditorialPoster: React.FC<EditorialPosterProps> = ({
  variant,
  code,
  label,
  grayscale = false,
  hideCaption = false,
  className = '',
}) => {
  const cfg = PLATE_CONFIG[variant] || PLATE_CONFIG.code;
  const isProject =
    variant === 'codemind' || variant === 'inventory' || variant === 'qa' || variant === 'iot';

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#12100f',
      }}
    >
      <img
        src={cfg.src}
        alt={label || cfg.caption}
        loading="lazy"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: cfg.pos,
          filter: grayscale ? 'grayscale(1) contrast(1.08) brightness(0.95)' : cfg.filter,
          transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: grayscale
            ? 'linear-gradient(to top, rgba(14,14,14,0.34) 0%, transparent 60%)'
            : cfg.tint,
          pointerEvents: 'none',
        }}
      />

      {!grayscale && !hideCaption && isProject && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '1.35em 1.5em',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            pointerEvents: 'none',
            color: '#fffde4',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68em',
              letterSpacing: '0.16em',
              opacity: 0.88,
              textShadow: '0 2px 10px rgba(0,0,0,0.55)',
            }}
          >
            <span>{code || cfg.index}</span>
            <span>FIG. {cfg.index.slice(-2)}</span>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(255,253,228,0.32)',
              paddingTop: '0.7em',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              textShadow: '0 2px 12px rgba(0,0,0,0.65)',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: '1.08em',
                letterSpacing: '0.01em',
                color: '#fffde4',
              }}
            >
              {cfg.caption}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
