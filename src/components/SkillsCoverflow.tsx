import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SKILL_CATEGORIES, SKILLS, type SkillItem } from '../data/portfolio';
import { playMechanicalClick } from '../utils/retroSound';

interface SkillsCoverflowProps {
  muted: boolean;
  onCursorText?: (text: string | null) => void;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

// Pure tech thumbnail accents mapped by category (zero Sony product imagery)
const CATEGORY_META: Record<
  SkillItem['category'],
  { img: string; accent: string; note: string }
> = {
  'Testing & QA': {
    img: '/images/proj-qa.jpg',
    accent: '#ff4d1f',
    note: 'Zero-flakiness automation & WCAG a11y',
  },
  'Languages & Databases': {
    img: '/images/tech-code.jpg',
    accent: '#f5c358',
    note: 'Type-safe systems & relational SQL',
  },
  'Frameworks & Web': {
    img: '/images/proj-codemind.jpg',
    accent: '#ff865d',
    note: 'High-speed APIs & responsive interfaces',
  },
  'AI & ML / RAG': {
    img: '/images/tech-fiber.jpg',
    accent: '#f5c358',
    note: 'Vector search & LLM retrieval chains',
  },
  'DevOps & Tools': {
    img: '/images/tech-terminal.jpg',
    accent: '#ff4d1f',
    note: 'CI pipelines, telemetry & analytics',
  },
};

/**
 * Tactile 60-120fps 3D Collector Deck combining Sony Walkman's curved spatial arc
 * with ashishtewari.in's matte obsidian / bone-paper / signal-orange precision:
 * - True continuous 1:1 pointer dragging + velocity momentum fling + magnetic snap
 * - Zero React re-renders during drag (all transforms mutated inside a single RAF loop)
 * - Interactive hairline fader scrubber directly below the deck
 * - Dual-arrow circular pill controls + crisp category tabs
 */
export const SkillsCoverflow: React.FC<SkillsCoverflowProps> = ({ muted, onCursorText }) => {
  const [category, setCategory] = useState<(typeof SKILL_CATEGORIES)[number]>('All Skills');
  const [activeIdx, setActiveIdx] = useState(0);
  const [showAllGrid, setShowAllGrid] = useState(false);

  const items = useMemo(() => {
    if (category === 'All Skills') return SKILLS;
    return SKILLS.filter((s) => s.category === category);
  }, [category]);

  const lenRef = useRef(items.length);
  lenRef.current = items.length;

  // Continuous floating-point physics state (ZERO React re-renders while dragging!)
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const lastDragXRef = useRef(0);
  const lastDragTRef = useRef(0);
  const lastActiveIntRef = useRef(0);
  const isVisibleRef = useRef(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrubFillRef = useRef<HTMLDivElement | null>(null);
  const scrubThumbRef = useRef<HTMLDivElement | null>(null);
  const activeIdxRef = useRef(0);

  // Sync active index safely when category filter changes
  useEffect(() => {
    posRef.current = 0;
    targetRef.current = 0;
    velRef.current = 0;
    lastActiveIntRef.current = 0;
    activeIdxRef.current = 0;
    setActiveIdx(0);
  }, [category]);

  // Pause RAF completely when off-screen
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  // Unified 60-120fps physics & curved-arc GPU transform loop
  useEffect(() => {
    let rafId = 0;

    const renderDeck = (pos: number, vel: number) => {
      const n = lenRef.current;
      if (n <= 0) return;

      // Update scrubber fader bar directly
      const progress = n > 1 ? Math.max(0, Math.min(1, pos / (n - 1))) : 0;
      if (scrubFillRef.current) {
        scrubFillRef.current.style.transform = `scaleX(${progress})`;
      }
      if (scrubThumbRef.current) {
        scrubThumbRef.current.style.left = `${progress * 100}%`;
      }

      const bank = Math.max(-14, Math.min(14, vel * 55));

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const offset = i - pos;
        const abs = Math.abs(offset);

        if (abs > 4.6) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          continue;
        }

        // Smooth curved collector-card fan geometry
        const tx = offset * 14.8;
        const ty = Math.pow(abs, 1.55) * 0.68;
        const tz = -abs * 9.5 + (abs < 0.7 ? (1 - abs / 0.7) * 4.2 : 0);
        const ry = -offset * 21 - bank * Math.min(1, abs + 0.35);
        const rz = offset * 1.4;
        const scale = abs < 1 ? 1.05 - abs * 0.14 : Math.max(0.74, 0.91 - (abs - 1) * 0.06);
        const opacity = abs < 0.5 ? 1 : Math.max(0.18, 1 - Math.pow(abs / 4.6, 1.35));

        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = `${Math.round(50 - abs * 8)}`;
        el.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(2)}em, ${ty.toFixed(2)}em, ${tz.toFixed(2)}em) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        // Toggle active crisp styling without waiting for React re-render
        if (abs < 0.45) {
          el.classList.add('is-active');
        } else {
          el.classList.remove('is-active');
        }
      }
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!isVisibleRef.current) return;

      const n = lenRef.current;
      const maxPos = Math.max(0, n - 1);

      if (!isDraggingRef.current) {
        // Spring-damped magnetic snap toward targetRef
        const diff = targetRef.current - posRef.current;
        velRef.current += diff * 0.14;
        velRef.current *= 0.72;
        posRef.current += velRef.current;

        // Soft clamp edge bounce
        if (posRef.current < -0.35) posRef.current = -0.35;
        if (posRef.current > maxPos + 0.35) posRef.current = maxPos + 0.35;

        if (Math.abs(diff) < 0.002 && Math.abs(velRef.current) < 0.002) {
          posRef.current = targetRef.current;
          velRef.current = 0;
        }
      }

      const nearest = Math.max(0, Math.min(maxPos, Math.round(posRef.current)));
      if (nearest !== lastActiveIntRef.current) {
        lastActiveIntRef.current = nearest;
        activeIdxRef.current = nearest;
        setActiveIdx(nearest);
      }

      renderDeck(posRef.current, velRef.current);
    };

    renderDeck(posRef.current, 0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [items]);

  const jumpTo = useCallback(
    (next: number, sound = true) => {
      const maxPos = Math.max(0, lenRef.current - 1);
      const clamped = Math.max(0, Math.min(maxPos, next));
      targetRef.current = clamped;
      if (sound) playMechanicalClick(muted);
    },
    [muted],
  );

  const step = useCallback(
    (delta: number) => {
      const maxPos = Math.max(0, lenRef.current - 1);
      const next = (Math.round(targetRef.current) + delta + (maxPos + 1)) % (maxPos + 1);
      jumpTo(next, true);
    },
    [jumpTo],
  );

  // Continuous pointer drag with real velocity momentum fling!
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    lastDragXRef.current = e.clientX;
    lastDragTRef.current = performance.now();
    velRef.current = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    onCursorText?.('dragging');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - dragStartXRef.current;
    const stepPx = Math.max(150, Math.min(240, window.innerWidth * 0.17));
    const maxPos = Math.max(0, lenRef.current - 1);
    const rawPos = dragStartPosRef.current - dx / stepPx;

    // Gentle rubber-band resistance at the ends
    const bounded =
      rawPos < 0
        ? rawPos * 0.35
        : rawPos > maxPos
          ? maxPos + (rawPos - maxPos) * 0.35
          : rawPos;

    const dt = Math.max(8, now - lastDragTRef.current);
    const instVel = ((lastDragXRef.current - e.clientX) / stepPx) / (dt / 16.67);
    velRef.current = velRef.current * 0.45 + instVel * 0.55;
    posRef.current = bounded;
    targetRef.current = Math.max(0, Math.min(maxPos, bounded));
    lastDragXRef.current = e.clientX;
    lastDragTRef.current = now;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    onCursorText?.('drag');
    const maxPos = Math.max(0, lenRef.current - 1);
    // Natural momentum projection before magnetic snap!
    const projected = Math.round(posRef.current + velRef.current * 2.8);
    const clamped = Math.max(0, Math.min(maxPos, projected));
    targetRef.current = clamped;
    playMechanicalClick(muted);
  };

  // Interactive hairline scrubber drag
  const handleScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const maxPos = Math.max(0, lenRef.current - 1);
    const target = ratio * maxPos;
    targetRef.current = Math.round(target);
    posRef.current = target;
  };

  const current = items[Math.min(activeIdx, Math.max(0, items.length - 1))] || SKILLS[0];
  const yearDigits = current.year.split('');

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="finale deck-section"
      aria-label="Skills and capabilities deck"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      {/* Subtle warm radial glow anchoring the active card */}
      <div className="deck-ambient" aria-hidden="true" />

      {/* Giant muted rolling serif background year */}
      <div className="finale-year-wrap" aria-hidden="true">
        {yearDigits.map((d, i) => {
          const val = parseInt(d, 10) || 0;
          return (
            <span className="finale-digit" key={i}>
              <span className="finale-roller" style={{ transform: `translateY(-${val}em)` }}>
                {DIGITS.map((num) => (
                  <span key={num}>{num}</span>
                ))}
              </span>
            </span>
          );
        })}
      </div>

      <div className="finale-header">
        <div>
          <div className="editorial-kicker" style={{ color: 'rgba(255, 253, 228, 0.56)' }}>
            Technical Catalogue · 2024 — 2026
          </div>
          <h2 className="finale-title">
            Skills &amp; <em>Capabilities</em>
          </h2>
        </div>

        <div className="finale-tabs" role="tablist" aria-label="Filter skills by category">
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={category === cat}
              type="button"
              className={`finale-tab ${category === cat ? 'is-active' : ''}`}
              onClick={() => {
                playMechanicalClick(muted);
                setCategory(cat);
              }}
            >
              {cat === 'All Skills'
                ? `All (${SKILLS.length})`
                : cat
                    .replace(' & Databases', '')
                    .replace(' & ML / RAG', ' / RAG')
                    .replace(' & Tools', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Live 1:1 Continuous Drag 3D Curved Arc */}
      <div
        ref={viewportRef}
        className="coverflow-viewport deck-viewport"
        onMouseEnter={() => onCursorText?.('drag')}
        onMouseLeave={() => onCursorText?.(null)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={(e) => {
          // Support smooth horizontal trackpad swipes inside the deck
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
            e.preventDefault();
            const maxPos = Math.max(0, lenRef.current - 1);
            const next = Math.max(0, Math.min(maxPos, targetRef.current + e.deltaX * 0.012));
            targetRef.current = next;
          }
        }}
      >
        <div className="coverflow-stage">
          {items.map((skill, idx) => {
            const meta = CATEGORY_META[skill.category];
            return (
              <button
                key={skill.id}
                ref={(node) => {
                  cardRefs.current[idx] = node;
                }}
                type="button"
                className={`deck-card ${idx === activeIdx ? 'is-active' : ''}`}
                onClick={() => {
                  if (Math.abs(posRef.current - dragStartPosRef.current) < 0.08 && idx !== activeIdx) {
                    jumpTo(idx, true);
                  }
                }}
                aria-label={`${skill.name}, ${skill.category}${skill.core ? ', core skill' : ''}`}
              >
                {/* Concentric 10px top tech photography window */}
                <div className="deck-card-media">
                  <img
                    src={meta.img}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                  />
                  <div className="deck-card-media-overlay" />
                  <span className="deck-card-idx">{String(idx + 1).padStart(2, '0')}</span>
                  {skill.core && <span className="deck-core-pill">Core</span>}
                </div>

                {/* Tactile matte content panel */}
                <div className="deck-card-body">
                  <div className="deck-card-name">{skill.name}</div>
                  <p className="deck-card-note">{meta.note}</p>
                  <div className="deck-card-foot">
                    <span>{skill.category}</span>
                    <span className="deck-card-year">{skill.year}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile fader scrubber + dual-arrow pill controls */}
      <div className="deck-dock">
        <button
          type="button"
          className="deck-arrow-btn"
          onClick={() => step(-1)}
          aria-label="Previous skill"
        >
          <span className="deck-arrow-ic">
            <ArrowLeft size={15} className="deck-arr deck-arr--out" />
            <ArrowLeft size={15} className="deck-arr deck-arr--in" />
          </span>
          <span>Prev</span>
        </button>

        <div className="deck-scrubber-wrap">
          <div className="deck-scrubber-meta">
            <span>{current.name}</span>
            <span className="ash-tn">
              {String(activeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          </div>
          <div
            className="deck-scrubber-track"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              handleScrub(e);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) handleScrub(e);
            }}
            role="slider"
            aria-label="Scrub through skills"
            aria-valuemin={1}
            aria-valuemax={items.length}
            aria-valuenow={activeIdx + 1}
          >
            <div ref={scrubFillRef} className="deck-scrubber-fill" />
            <div ref={scrubThumbRef} className="deck-scrubber-thumb" />
          </div>
        </div>

        <button
          type="button"
          className="deck-arrow-btn deck-arrow-btn--light"
          onClick={() => step(1)}
          aria-label="Next skill"
        >
          <span>Next</span>
          <span className="deck-arrow-ic deck-arrow-ic--dark">
            <ArrowRight size={15} className="deck-arr deck-arr-r--out" />
            <ArrowRight size={15} className="deck-arr deck-arr-r--in" />
          </span>
        </button>

        <button
          type="button"
          className="hairline-toggle"
          onClick={() => {
            playMechanicalClick(muted);
            setShowAllGrid((v) => !v);
          }}
        >
          {showAllGrid ? 'Close Index' : `All ${SKILLS.length}`}
        </button>
      </div>

      {showAllGrid && (
        <div className="skills-index-drawer">
          <div className="skills-index-legend">
            <span>{SKILLS.length} indexed capabilities · Click any row to jump</span>
            <span className="skills-index-legend-key">
              <span className="skill-core-badge">Core</span> Primary production stack
            </span>
          </div>
          <div className="skills-index-grid">
            {items.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`skill-line-item ${s.core ? 'is-core' : ''} ${idx === activeIdx ? 'is-selected' : ''}`}
                onClick={() => jumpTo(idx, true)}
              >
                <span className="skill-line-idx">{String(idx + 1).padStart(2, '0')}</span>
                <span className="skill-line-name">{s.name}</span>
                <span className="skill-line-meta">
                  {s.core && <span className="skill-core-badge">Core</span>}
                  <span>{s.year}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
