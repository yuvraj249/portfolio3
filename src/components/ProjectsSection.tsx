import React, { useEffect, useRef, useState } from 'react';
import './ProjectsSection.css';
import { ArrowDownRight, Code2, ExternalLink, FileText, Terminal } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';

const PHOTOS: Record<ProjectItem['posterVariant'], string> = {
  codemind: '/images/reveal/00.jpg',
  inventory: '/images/reveal/15.jpg',
  qa: '/images/reveal/08.jpg',
  iot: '/images/reveal/14.jpg',
};

const HEADLINE = 'Four engineered systems, built for zero flakiness, sub-second speed, and lasting impact.';
const ACCENT_WORDS = ['zero', 'flakiness,', 'sub-second', 'speed,'];
const TICKER = [...new Set(PROJECTS.flatMap((p) => p.tech))];

interface ProjectsSectionProps {
  onCursorText: (text: string | null) => void;
  onInspect: () => void;
}

/** Tilt + spotlight that follows the pointer, written straight to CSS variables. */
const track = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
  el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  el.style.setProperty('--rx', `${((0.5 - y) * 6).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${((x - 0.5) * 8).toFixed(2)}deg`);
};

const untrack = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ onCursorText, onInspect }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const tickerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);

  // Cycle the panels while nobody is pointing at them
  useEffect(() => {
    if (hovering || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % PROJECTS.length), 3200);
    return () => window.clearInterval(id);
  }, [hovering]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          reveal.unobserve(en.target);
        });
      },
      { threshold: 0.15 },
    );
    root.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

    let visible = false;
    const seen = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });
    seen.observe(root);

    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const vh = window.innerHeight;
      if (tickerRef.current) {
        const t = tickerRef.current;
        const shift = (window.scrollY * 0.35) % (t.scrollWidth / 2 || 1);
        t.style.transform = `translate3d(${-shift.toFixed(1)}px, 0, 0)`;
      }
      // Each card sinks back as the next one slides over it
      const cards = cardRefs.current;
      cards.forEach((card, i) => {
        if (!card) return;
        const inner = card.firstElementChild as HTMLElement;
        const next = cards[i + 1];
        let covered = 0;
        if (next && getComputedStyle(card).position === 'sticky') {
          const top = card.getBoundingClientRect().top;
          covered = Math.max(0, Math.min(1, 1 - (next.getBoundingClientRect().top - top) / (vh - top)));
        }
        inner.style.transform = `scale(${(1 - covered * 0.07).toFixed(4)})`;
        inner.style.filter = covered > 0.01 ? `brightness(${(1 - covered * 0.35).toFixed(3)})` : '';
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      reveal.disconnect();
      seen.disconnect();
    };
  }, []);

  const jumpTo = (i: number) => {
    const card = cardRefs.current[i];
    const list = card?.parentElement;
    if (!card || !list) return;
    // Sticky cards report their stuck position, so add up the natural offsets instead
    let y = list.getBoundingClientRect().top + window.scrollY;
    for (let k = 0; k < i; k++) {
      const prev = cardRefs.current[k]!;
      y += prev.offsetHeight + parseFloat(getComputedStyle(prev).marginBottom);
    }
    window.scrollTo({ top: y - 90, behavior: 'smooth' });
  };

  return (
    <section id="projects" ref={rootRef} className="pj" aria-label="Featured projects">
      <div className="pj-fade" aria-hidden="true" />

      <div className="pj-intro">
        <h2 className="pj-headline" data-reveal>
          {HEADLINE.split(' ').map((w, i) => (
            <React.Fragment key={i}>
              <span className="pj-word">
                <span
                  className={ACCENT_WORDS.includes(w) ? 'is-accent' : ''}
                  style={{ transitionDelay: `${i * 45}ms` }}
                >
                  {w}
                </span>
              </span>{' '}
            </React.Fragment>
          ))}
        </h2>

        <div
          className="pj-panels"
          data-reveal
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          {PROJECTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`pj-panel ${active === i ? 'is-active' : ''}`}
              style={{ '--accent': p.accent, transitionDelay: `${i * 90}ms` } as React.CSSProperties}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => jumpTo(i)}
            >
              <img src={PHOTOS[p.posterVariant]} alt="" loading="lazy" />
              <span className="pj-panel-num">0{i + 1}</span>
              <span className="pj-panel-kanji" lang="ja" aria-hidden="true">{p.kanji}</span>
              <span className="pj-panel-info">
                <span className="pj-panel-badge">{p.badge}</span>
                <span className="pj-panel-title">{p.title}</span>
              </span>
              <ArrowDownRight className="pj-panel-arrow" size={18} />
            </button>
          ))}
        </div>
      </div>

      <div className="pj-ticker" aria-hidden="true">
        <div ref={tickerRef} className="pj-ticker-track">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <div className="pj-stack">
        {PROJECTS.map((p, i) => (
          <article
            key={p.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className={`pj-card ${i % 2 ? 'pj-card--light' : ''}`}
            style={{ '--accent': p.accent, '--i': i } as React.CSSProperties}
          >
            <div className="pj-card-inner" onPointerMove={track} onPointerLeave={untrack}>
              <div className="pj-copy" data-reveal>
                <div className="pj-meta">
                  <span>{p.code} · {p.category} · {p.year}</span>
                  <span className="pj-badge">{p.badge}</span>
                </div>
                <h3>{p.title}</h3>
                <div className="pj-sub">{p.subtitle}</div>
                <p>{p.description}</p>
                <ul>
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <div className="pj-tags">
                  {p.tech.map((t, k) => (
                    <span key={t} style={{ transitionDelay: `${250 + k * 50}ms` }}>{t}</span>
                  ))}
                </div>
                <div className="pj-actions">
                  {p.liveUrl && (
                    <a className="pj-btn pj-btn--solid" href={p.liveUrl} target="_blank" rel="noreferrer">
                      Live Demo <ExternalLink size={13} />
                    </a>
                  )}
                  {p.sourceUrl && (
                    <a className="pj-btn" href={p.sourceUrl} target="_blank" rel="noreferrer">
                      <Code2 size={13} /> Source Code
                    </a>
                  )}
                  {p.pdfUrl && (
                    <a className="pj-btn pj-btn--solid" href={p.pdfUrl} target="_blank" rel="noreferrer">
                      <FileText size={13} /> Download Paper (PDF)
                    </a>
                  )}
                  {p.id === 'e2e-suite' && (
                    <button type="button" className="pj-btn" onClick={onInspect}>
                      <Terminal size={13} /> Inspect Snippet
                    </button>
                  )}
                </div>
              </div>

              <div
                className="pj-visual"
                onMouseEnter={() => onCursorText(p.category.toLowerCase())}
                onMouseLeave={() => onCursorText(null)}
              >
                <img src={PHOTOS[p.posterVariant]} alt="" loading="lazy" />
                <span className="pj-visual-kanji" lang="ja">{p.kanji}</span>
                <span className="pj-visual-reading">{p.kanjiReading}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
