import React, { useEffect, useRef } from 'react';
import {
  Bot,
  Cpu,
  Database,
  Layers,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';

interface ManifestoSectionProps {
  onExplore: () => void;
  sectionRef: React.RefObject<HTMLElement | null>;
  subWordRefs: React.MutableRefObject<(HTMLSpanElement | null)[]>;
  pillsRef: React.RefObject<HTMLDivElement | null>;
}

const LEAD_WORDS = ['Reliable', 'software', 'is', 'the', 'first', 'promise', 'to', 'every', 'user.'];
export const MANIFESTO_SUB_WORDS = ['I', 'make', 'sure', 'it', 'never', 'breaks.'];

const STACK_PILLS = [
  { name: 'Playwright', meta: 'E2E · a11y', Icon: ShieldCheck },
  { name: 'Cypress', meta: 'ERP suites', Icon: Zap },
  { name: 'Golang', meta: '8ms API', Icon: Terminal },
  { name: 'FastAPI', meta: 'RAG core', Icon: Cpu },
  { name: 'LangChain', meta: 'AI agents', Icon: Bot },
  { name: 'ChromaDB', meta: 'vectors', Icon: Database },
  { name: 'ReactJS', meta: 'UI · web', Icon: Layers },
];

// 10 distinct pure tech photographs (zero Sony product imagery)
const TRAIL_IMAGES = [
  '/images/tech-cpu.jpg',
  '/images/tech-code.jpg',
  '/images/tech-fiber.jpg',
  '/images/proj-codemind.jpg',
  '/images/proj-qa.jpg',
  '/images/proj-iot.jpg',
  '/images/tech-terminal.jpg',
  '/images/tech-robot.jpg',
  '/images/tech-solder.jpg',
  '/images/tech-satellite.jpg',
];

/**
 * Exact ashishtewari.in manifesto band with interactive hover/drag/click image trail:
 * - Spawns 4:5 rounded (12px) pure tech photo cards every 110px of pointer travel OR on click
 * - Random -8deg..+8deg tilt, incrementing z-index, zero shadow, vertical mask fade
 * - Native GPU Web Animations API (1.25s enter -> hold -> scale-down/drift/fade -> auto-remove)
 * - `mix-blend-mode: exclusion` white headline creates crisp color-inverted knockout over photos
 */
export const ManifestoSection: React.FC<ManifestoSectionProps> = ({
  onExplore,
  sectionRef,
  subWordRefs,
  pillsRef,
}) => {
  const trailRef = useRef<HTMLDivElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const imgIdxRef = useRef(0);
  const zIdxRef = useRef(5);

  // Preload all trail images once so every spawn renders instantaneously
  useEffect(() => {
    TRAIL_IMAGES.forEach((src) => {
      const im = new Image();
      im.src = src;
    });
  }, []);

  const spawnTrailCard = (clientX: number, clientY: number) => {
    const container = trailRef.current;
    if (!container) return;
    if (window.innerWidth <= 900) return;

    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const src = TRAIL_IMAGES[imgIdxRef.current % TRAIL_IMAGES.length];
    imgIdxRef.current += 1;
    const z = zIdxRef.current++;
    const rot = (Math.random() * 16 - 8).toFixed(2); // -8deg to +8deg

    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.decoding = 'async';
    img.className = 'ash-trail-img';
    img.style.left = `${x}px`;
    img.style.top = `${y}px`;
    img.style.zIndex = `${z}`;
    img.style.transform = `translate3d(-50%, -50%, 0) rotate(${rot}deg) scale(0.65)`;

    container.appendChild(img);

    // 1.25s exact choreography matching ashishtewari.in (enter -> hold -> power2.in exit)
    const anim = img.animate(
      [
        {
          opacity: 0.92,
          transform: `translate3d(-50%, -50%, 0) rotate(${rot}deg) scale(0.65)`,
          offset: 0,
        },
        {
          opacity: 1,
          transform: `translate3d(-50%, -50%, 0) rotate(${rot}deg) scale(1)`,
          offset: 0.36,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
        {
          opacity: 1,
          transform: `translate3d(-50%, -50%, 0) rotate(${rot}deg) scale(1)`,
          offset: 0.44,
        },
        {
          opacity: 0,
          transform: `translate3d(-50%, calc(-50% + 40px), 0) rotate(${rot}deg) scale(0.85)`,
          offset: 1,
          easing: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)',
        },
      ],
      {
        duration: 1250,
        fill: 'forwards',
      },
    );

    anim.onfinish = () => {
      img.remove();
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const prev = lastPosRef.current;
    if (!prev) {
      lastPosRef.current = { x: e.clientX, y: e.clientY };
      spawnTrailCard(e.clientX, e.clientY);
      return;
    }
    const dist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
    if (dist >= 110) {
      lastPosRef.current = { x: e.clientX, y: e.clientY };
      spawnTrailCard(e.clientX, e.clientY);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    // Allow stationary clicks to spawn a photo too
    if ((e.target as HTMLElement).closest('button, a')) return;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    spawnTrailCard(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    lastPosRef.current = null;
  };

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="ash-manifesto"
      aria-label="Engineering manifesto"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
    >
      {/* Background interactive photo trail layer */}
      <div ref={trailRef} className="ash-trail" aria-hidden="true" />

      <div className="ash-manifesto-inner">
        <h2 className="ash-manifesto-headline">
          <span className="ash-manifesto-line ash-manifesto-line--ink">
            {LEAD_WORDS.map((word, idx) => (
              <span key={idx} className="ash-word">
                {word}
              </span>
            ))}
          </span>
          <span className="ash-manifesto-line ash-manifesto-line--reveal">
            {MANIFESTO_SUB_WORDS.map((word, idx) => (
              <span
                key={idx}
                ref={(node) => {
                  subWordRefs.current[idx] = node;
                }}
                className="ash-word ash-word--scrub"
              >
                {word}
              </span>
            ))}
          </span>
        </h2>

        <div ref={pillsRef} className="ash-stack-pills">
          {STACK_PILLS.map(({ name, meta, Icon }) => (
            <div key={name} className="ash-stack-pill">
              <Icon size={14} strokeWidth={1.8} className="ash-stack-pill-ic" />
              <span className="ash-stack-pill-name">{name}</span>
              <span className="ash-stack-pill-meta">{meta}</span>
            </div>
          ))}
        </div>

        <div className="ash-manifesto-grid">
          <div className="ash-manifesto-col">
            <h3>What I do</h3>
            <p>
              End-to-end QA automation suites (Playwright, Cypress), JWT-secured Golang &amp; FastAPI
              microservices, and applied RAG AI pipelines built for zero flakiness.
            </p>
          </div>

          <div className="ash-manifesto-col">
            <h3>Where I&rsquo;ve shipped</h3>
            <p>
              Engineering internships and production delivery across EXXAT Group, Infilon Technologies,
              and Tactree LLP in Vadodara — plus peer-reviewed IoT research in IRJMETS (Mar 2025).
            </p>
          </div>

          <div className="ash-manifesto-col">
            <h3>What you get</h3>
            <p>
              Fast, accessible, thoroughly tested software with clean architecture and reliable CI
              checks ready for scale.{' '}
              <button type="button" className="ash-inline-link" onClick={onExplore}>
                Explore projects
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
