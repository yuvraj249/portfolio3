import React from 'react';

// Bright, vivid, colorful pure tech photographs cycling smoothly across the hero/reveal beats (zero Sony!)
export const SONY_FLOW_PHOTOS = [
  '/images/tech-fiber.jpg',
  '/images/tech-satellite.jpg',
  '/images/tech-cpu.jpg',
  '/images/tech-robot.jpg',
  '/images/tech-code.jpg',
];

interface MarvelYuvrajRevealProps {
  bgImgRefs: React.MutableRefObject<(HTMLImageElement | null)[]>;
  darkCutRef: React.RefObject<HTMLDivElement | null>;
  wordWrapRef: React.RefObject<HTMLDivElement | null>;
  yuvrajTextRef: React.RefObject<HTMLDivElement | null>;
  bishtRef: React.RefObject<HTMLDivElement | null>;
  curtainRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Exact 1-to-1 scroll-driven choreography of the SONY word reveal on sonywalkman.aiziza.com:
 * 1. Colorful full-bleed tech photos crossfade smoothly behind 3D-extruded oblique "YUVRAJ"
 * 2. "YUVRAJ" pulls back & levels from dramatic 3D perspective to bold flat cream lockup
 * 3. Background cuts to warm charcoal as terracotta-red "BISHT" glides across underneath
 * 4. Top-down #f4f2ee ivory curtain edged with #ff9f21 orange + #a3231f crimson stripes
 *    sweeps down from top edge, cleanly covering the blurred lockup into ShowcaseDeck
 *
 * 100% pure GPU-composited HTML/CSS (zero clipPath, zero canvas, zero lag, zero blackouts!)
 */
export const MarvelYuvrajReveal: React.FC<MarvelYuvrajRevealProps> = ({
  bgImgRefs,
  darkCutRef,
  wordWrapRef,
  yuvrajTextRef,
  bishtRef,
  curtainRef,
}) => {
  return (
    <div className="sy-stage" aria-hidden="true">
      {/* Beat 1–2: Colorful full-bleed cycling tech photographs (zero dark blackouts!) */}
      <div className="sy-photo-layer">
        {SONY_FLOW_PHOTOS.map((src, i) => (
          <img
            key={src}
            ref={(el) => {
              bgImgRefs.current[i] = el;
            }}
            src={src}
            alt=""
            decoding="async"
            loading="eager"
            className="sy-photo"
            style={{ opacity: i === 0 ? 1 : 0 }}
          />
        ))}
        <div className="sy-photo-scrim" />
      </div>

      {/* Beat 3: Smooth cut to textured charcoal-black for the lockup */}
      <div ref={darkCutRef} className="sy-dark-cut" style={{ opacity: 0 }} />

      {/* Centerpiece: Solid 3D-extruded -> flat cream "YUVRAJ" + terracotta-red "BISHT" */}
      <div className="sy-lockup-perspective">
        <div ref={wordWrapRef} className="sy-lockup-wrap">
          <div ref={yuvrajTextRef} className="sy-yuvraj-word">
            YUVRAJ
          </div>
          <div ref={bishtRef} className="sy-bisht-script" style={{ opacity: 0 }}>
            Bisht
          </div>
        </div>
      </div>

      {/* Beat 4: Top-down ivory curtain bordered by #ff9f21 orange + #a3231f deep-red stripes */}
      <div ref={curtainRef} className="sy-curtain" style={{ transform: 'translate3d(0, -102%, 0)' }}>
        <div className="sy-curtain-ivory" />
        <div className="sy-curtain-stripe sy-curtain-stripe--orange" />
        <div className="sy-curtain-stripe sy-curtain-stripe--red" />
      </div>
    </div>
  );
};
