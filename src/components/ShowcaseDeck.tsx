import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface ShowcaseDeckProps {
  cardRef: React.RefObject<HTMLDivElement | null>;
  activeBeat: 0 | 1 | 2;
  onExplore: () => void;
  onOpenCli: () => void;
}

const SLIDES = [
  {
    index: '01 / 03',
    eyebrow: 'About · Vadodara, IN',
    title: 'Engineering with reliability first.',
    body: PROFILE.aboutParagraphs[0],
    tags: ['Playwright', 'Cypress', 'Golang', 'FastAPI', 'RAG AI'],
    kpi: '8.26',
    kpiLabel: 'B.Tech CSE CGPA',
    img: '/images/tech-code.jpg',
    imgAlt: 'Developer monitor displaying structured programming code',
    caption: 'FULL-STACK · APPLIED AI',
    cta: 'Explore Work',
  },
  {
    index: '02 / 03',
    eyebrow: 'Philosophy · Zero Flakiness',
    title: 'Fast APIs. Clean E2E. Real AI.',
    body: PROFILE.aboutParagraphs[1],
    tags: ['JWT / RBAC', 'WCAG a11y', 'ChromaDB', 'LangChain'],
    kpi: '408',
    kpiLabel: 'GitHub commits · 12 mo',
    img: '/images/proj-qa.jpg',
    imgAlt: 'Keysight digital storage oscilloscope displaying square wave',
    caption: 'SIGNAL VERIFIED · 0 A11Y',
    cta: 'Explore Work',
  },
  {
    index: '03 / 03',
    eyebrow: 'Core Architecture',
    title: 'Three pillars built to scale.',
    body: 'Standardized data-cy test automation, Go/FastAPI microservices with strict RBAC, and ChromaDB vector retrieval pipelines.',
    tags: ['E2E Suites', 'Microservices', 'Vector Search', 'IRJMETS ’25'],
    kpi: '176',
    kpiLabel: 'LeetCode solves',
    img: '/images/proj-iot.jpg',
    imgAlt: 'Macro dark blue and gold-trace PCB circuit board',
    caption: 'HARDWARE · FIRMWARE',
    cta: 'Open Terminal',
  },
] as const;

export const ShowcaseDeck: React.FC<ShowcaseDeckProps> = ({
  cardRef,
  activeBeat,
  onExplore,
  onOpenCli,
}) => {
  const slide = SLIDES[activeBeat];

  return (
    <div ref={cardRef} className="ash-stage">
      <div className="ash-card">
        <div className="ash-card-left">
          <div className="ash-meta-top">
            <span className="ash-mono ash-tn">{slide.index}</span>
            <span className="ash-live-wrap">
              <span className="ash-live-dot" aria-hidden="true" />
              <span className="ash-mono">{slide.eyebrow}</span>
            </span>
          </div>

          <div className="ash-copy-block" key={activeBeat}>
            <h2 className="ash-heading">{slide.title}</h2>
            <p className="ash-body">{slide.body}</p>

            <div className="ash-pills">
              {slide.tags.map((tag) => (
                <span key={tag} className="ash-pill">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="ash-footer-row">
            <div className="ash-kpi">
              <strong className="ash-tn">{slide.kpi}</strong>
              <span>{slide.kpiLabel}</span>
            </div>

            <button
              type="button"
              className="ash-cta-btn"
              onClick={activeBeat === 2 ? onOpenCli : onExplore}
            >
              <span>{slide.cta}</span>
              <span className="ash-cta-ic" aria-hidden="true">
                <ArrowRight size={15} className="ash-arrow ash-arrow--out" />
                <ArrowRight size={15} className="ash-arrow ash-arrow--in" />
              </span>
            </button>
          </div>
        </div>

        <div className="ash-card-right">
          <div className="ash-media-glow" aria-hidden="true" />
          <div className="ash-media-haze" aria-hidden="true" />

          {SLIDES.map((s, idx) => (
            <img
              key={s.img}
              src={s.img}
              alt={s.imgAlt}
              className={`ash-media-img ${idx === activeBeat ? 'is-active' : ''}`}
            />
          ))}

          <div className="ash-media-sheen" aria-hidden="true" />

          <div className="ash-media-hud">
            <span className="ash-hud-badge">{slide.caption}</span>
            <div className="ash-dots" aria-hidden="true">
              {[0, 1, 2].map((d) => (
                <span key={d} className={d === activeBeat ? 'is-active' : ''} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
