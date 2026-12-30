import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { ARCHIVE_ENTRIES } from '../data/portfolio';
import { EditorialPoster } from './EditorialPoster';
import { playMechanicalClick } from '../utils/retroSound';

interface ArchiveViewProps {
  muted: boolean;
  onCursorText?: (text: string | null) => void;
}

/**
 * Infinite 2D draggable staggered visual archive grid mirroring /gallery on sonywalkman.aiziza.com
 */
export const ArchiveView: React.FC<ArchiveViewProps> = ({ muted, onCursorText }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });
  const dragRef = useRef<{ active: boolean; moved: boolean; startX: number; startY: number; ox: number; oy: number }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    ox: 0,
    oy: 0,
  });

  useEffect(() => {
    document.body.classList.add('archive-locked');
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => {
      document.body.classList.remove('archive-locked');
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => ((i ?? 0) + 1) % ARCHIVE_ENTRIES.length);
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => ((i ?? 0) - 1 + ARCHIVE_ENTRIES.length) % ARCHIVE_ENTRIES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const cols = viewport.w < 768 ? 3 : 5;
  const rows = 5;
  const tileSize = viewport.w < 768 ? 190 : 280;
  const gap = viewport.w < 768 ? 16 : 24;
  const strideX = tileSize + gap;
  const strideY = tileSize + gap;
  const totalW = cols * strideX;
  const totalH = rows * strideY;

  const wrap = (val: number, max: number) => ((val % max) + max) % max;

  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = (r * cols + c) % ARCHIVE_ENTRIES.length;
      const entry = ARCHIVE_ENTRIES[idx];
      const staggerY = c % 2 === 1 ? strideY * 0.42 : 0;
      const rawX = c * strideX + offset.x;
      const rawY = r * strideY + staggerY + offset.y;
      const x = wrap(rawX, totalW) - strideX * 0.4;
      const y = wrap(rawY, totalH) - strideY * 0.4;
      tiles.push({ key: `${r}-${c}`, idx, entry, x, y });
    }
  }

  const activeEntry = lightboxIdx !== null ? ARCHIVE_ENTRIES[lightboxIdx] : null;

  return (
    <main
      className="archive-page"
      onPointerDown={(e) => {
        if (lightboxIdx !== null) return;
        dragRef.current = {
          active: true,
          moved: false,
          startX: e.clientX,
          startY: e.clientY,
          ox: offset.x,
          oy: offset.y,
        };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        if (Math.hypot(dx, dy) > 6) dragRef.current.moved = true;
        setOffset({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy });
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onWheel={(e) => {
        if (lightboxIdx !== null) return;
        setOffset((prev) => ({ x: prev.x - e.deltaX * 0.9, y: prev.y - e.deltaY * 0.9 }));
      }}
      onMouseEnter={() => onCursorText?.('Drag Archive')}
      onMouseLeave={() => onCursorText?.(null)}
    >
      {tiles.map(({ key, idx, entry, x, y }) => (
        <button
          key={key}
          type="button"
          className="archive-tile"
          style={{
            width: `${tileSize}px`,
            height: `${tileSize}px`,
            transform: `translate3d(${x}px, ${y}px, 0)`,
          }}
          onClick={() => {
            if (dragRef.current.moved) return;
            playMechanicalClick(muted);
            onCursorText?.(null);
            setLightboxIdx(idx);
          }}
          aria-label={`Inspect ${entry.title}`}
        >
          <EditorialPoster
            variant={entry.variant}
            code={entry.category}
            label={entry.title}
            accent={entry.accent}
          />
          <div className="archive-tile-caption">
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {entry.title}
            </span>
            <span style={{ color: 'var(--color-yellow)' }}>{entry.year}</span>
          </div>
        </button>
      ))}

      <div className="archive-hud">
        Drag or Scroll Infinite Archive · {ARCHIVE_ENTRIES.length} Artifacts
      </div>

      {activeEntry && lightboxIdx !== null && createPortal(
        <dialog
          open
          className="gallery-lightbox"
          onWheel={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <div className="lightbox-stage">
            <div className="lightbox-art">
              <EditorialPoster
                variant={activeEntry.variant}
                code={activeEntry.category}
                label={activeEntry.title}
                accent={activeEntry.accent}
              />
            </div>
            <div className="lightbox-info">
              <div className="story-kicker" style={{ color: 'var(--color-yellow)' }}>
                {activeEntry.category} · {activeEntry.year}
              </div>
              <h2>{activeEntry.title}</h2>
              <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.25em', marginTop: '0.4em', opacity: 0.88 }}>
                {activeEntry.subtitle}
              </div>
              <p>{activeEntry.description}</p>
              {activeEntry.url && (
                <a
                  href={activeEntry.url}
                  target="_blank"
                  rel="noreferrer"
                  className="retro-button retro-button--cream"
                  style={{ marginTop: '1.5em' }}
                >
                  <span className="retro-button__layer" />
                  <span className="retro-button__inner">
                    <span>{activeEntry.urlLabel || 'Open Link'}</span>
                    <ExternalLink size={14} />
                  </span>
                </a>
              )}
            </div>
          </div>

          <div className="lightbox-bar">
            <span>
              {String(lightboxIdx + 1).padStart(2, '0')} / {String(ARCHIVE_ENTRIES.length).padStart(2, '0')}{' '}
              <strong style={{ color: 'var(--color-yellow)', marginLeft: '0.5em' }}>{activeEntry.title}</strong>
            </span>

            <div style={{ display: 'flex', gap: '0.6em' }}>
              <button
                type="button"
                className="retro-button retro-button--peach"
                onClick={() => {
                  playMechanicalClick(muted);
                  setLightboxIdx((lightboxIdx - 1 + ARCHIVE_ENTRIES.length) % ARCHIVE_ENTRIES.length);
                }}
              >
                <span className="retro-button__layer" />
                <span className="retro-button__inner">
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </span>
              </button>
              <button
                type="button"
                className="retro-button retro-button--cream"
                onClick={() => {
                  playMechanicalClick(muted);
                  setLightboxIdx((lightboxIdx + 1) % ARCHIVE_ENTRIES.length);
                }}
              >
                <span className="retro-button__layer" />
                <span className="retro-button__inner">
                  <span>Next</span>
                  <ChevronRight size={14} />
                </span>
              </button>
            </div>

            <button
              type="button"
              className="retro-button retro-button--vermilion"
              onClick={() => {
                playMechanicalClick(muted);
                setLightboxIdx(null);
              }}
            >
              <span className="retro-button__layer" />
              <span className="retro-button__inner">
                <X size={14} />
                <span>Close</span>
              </span>
            </button>
          </div>
        </dialog>,
        document.body,
      )}
    </main>
  );
};
