import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ArrowRight, Code2, ExternalLink, FileText, Terminal } from 'lucide-react';
import { PROFILE, PROJECTS } from './data/portfolio';
import { BrandMark } from './components/BrandMark';
import { TrinitronMini, TrinitronModal } from './components/TrinitronTV';
import { SkillsCoverflow } from './components/SkillsCoverflow';
import { EditorialPoster, type PosterVariant } from './components/EditorialPoster';
import { KanjiBurnCanvas } from './components/KanjiBurnCanvas';
import { ExperienceAndStats } from './components/ExperienceAndStats';
import { Footer } from './components/Footer';
import { ArchiveView } from './components/ArchiveView';
import { ScrollReveal } from './components/ScrollReveal';
import { SonyChromeYuvraj, SONY_FLOW_PHOTOS } from './components/SonyChromeYuvraj';
import { ShowcaseDeck } from './components/ShowcaseDeck';
import { ManifestoSection, MANIFESTO_SUB_WORDS } from './components/ManifestoSection';
import { playMechanicalClick } from './utils/retroSound';

type Route = 'story' | 'archive';

const HERO_SLIDES = [
  { src: '/images/hero-desk.jpg', pos: 'center center' },
  { src: '/images/proj-codemind.jpg', pos: 'center center' },
  { src: '/images/proj-iot.jpg', pos: 'center center' },
  { src: '/images/tech-code.jpg', pos: 'center center' },
];

const STAIRCASE_ITEMS: Array<{ variant: PosterVariant; label: string }> = [
  { variant: 'code', label: 'Source Code' },
  { variant: 'cpu', label: 'Silicon Board' },
  { variant: 'codemind', label: 'Server Rack' },
  { variant: 'qa', label: 'Oscilloscope' },
  { variant: 'iot', label: 'Gold PCB' },
  { variant: 'terminal', label: 'Datacenter' },
  { variant: 'robot', label: 'Robotics' },
];

export function App() {
  const [route, setRoute] = useState<Route>('story');
  const [transitionState, setTransitionState] = useState<'idle' | 'entering' | 'leaving'>('idle');
  const [loaderPhase, setLoaderPhase] = useState<'show' | 'lifting' | 'done'>('show');
  const [muted, setMuted] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);

  // Trinitron TV dialog state
  const [tvOpen, setTvOpen] = useState(false);
  const [tvChannel, setTvChannel] = useState(0);

  // Zero-rerender scroll & drag physics refs (ALL animation runs directly in RAF!)
  const storyProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const [darkInkChrome, setDarkInkChrome] = useState(false);
  const [darkInkDisclaimer, setDarkInkDisclaimer] = useState(false);
  const [hideDisclaimer, setHideDisclaimer] = useState(false);

  const heroPhotosRef = useRef<HTMLDivElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const scrollbarThumbRef = useRef<HTMLDivElement | null>(null);
  const storyMonogramRef = useRef<HTMLDivElement | null>(null);
  const syBgImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const syDarkCutRef = useRef<HTMLDivElement | null>(null);
  const syWordWrapRef = useRef<HTMLDivElement | null>(null);
  const syBishtRef = useRef<HTMLDivElement | null>(null);
  const syCurtainRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLElement | null>(null);
  const manifestoWordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const manifestoPillsRef = useRef<HTMLDivElement | null>(null);
  const [showcaseBeat, setShowcaseBeat] = useState<0 | 1 | 2>(0);
  const showcaseCardRef = useRef<HTMLDivElement | null>(null);
  const hairlineFillRef = useRef<HTMLDivElement | null>(null);
  const stairTileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const projImgRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Silky damped custom cursor
  const [cursorText, setCursorText] = useState<string | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const cursorTargetRef = useRef({ x: -100, y: -100 });
  const cursorPosRef = useRef({ x: -100, y: -100 });

  const storyTrackRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const chromeFlagsRef = useRef({ dark: false, darkBot: false, hideBot: false });

  // Subtle retro curtain loader
  useEffect(() => {
    const t1 = window.setTimeout(() => setLoaderPhase('lifting'), 650);
    const t2 = window.setTimeout(() => setLoaderPhase('done'), 1450);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // Slow cinema crossfade between editorial 35mm hero stills
  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6800);
    return () => window.clearInterval(id);
  }, []);

  // Unified 60fps ZERO-RERENDER Lenis + velocity-aware drag/scroll choreography
  useEffect(() => {
    if (route !== 'story') {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      setDarkInkChrome(false);
      setDarkInkDisclaimer(false);
      setHideDisclaimer(false);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.45,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    let lastScroll = window.scrollY;
    let smoothVel = 0;

    // Cache section layout offsets once on mount/resize to eliminate per-frame layout thrashing!
    let trackTop = 0;
    let trackHeight = 1;
    let manifestoTop = 0;
    let projTop = 0;
    let footerTop = 0;
    let docHeight = 1;
    let vh = window.innerHeight || 800;

    const measure = () => {
      vh = window.innerHeight || 800;
      const scrollY = window.scrollY;
      docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
      if (storyTrackRef.current) {
        const r = storyTrackRef.current.getBoundingClientRect();
        trackTop = r.top + scrollY;
        trackHeight = Math.max(1, r.height - vh);
      }
      if (manifestoRef.current) {
        manifestoTop = manifestoRef.current.getBoundingClientRect().top + scrollY;
      }
      const projectsEl = document.getElementById('projects');
      if (projectsEl) projTop = projectsEl.getBoundingClientRect().top + scrollY;
      const footerEl = document.getElementById('contact');
      if (footerEl) footerTop = footerEl.getBoundingClientRect().top + scrollY;
    };

    measure();
    window.addEventListener('resize', measure);
    const measureTimer = window.setTimeout(measure, 900);

    const applyScrollFrame = (y: number) => {
      const ratio = Math.max(0, Math.min(1, y / docHeight));

      const rawVel = y - lastScroll;
      lastScroll = y;
      smoothVel += (rawVel - smoothVel) * 0.16;
      scrollVelocityRef.current = smoothVel;

      if (scrollbarThumbRef.current) {
        scrollbarThumbRef.current.style.transform = `translate3d(0, ${ratio * Math.max(0, vh - 96)}px, 0)`;
      }

      // 1. Hero parallax glide
      if (y < vh * 1.25) {
        const hp = Math.max(0, Math.min(1, y / vh));
        if (heroPhotosRef.current) {
          heroPhotosRef.current.style.transform = `translate3d(0, ${hp * 86}px, 0) scale(${1 + hp * 0.04})`;
        }
        if (heroContentRef.current) {
          heroContentRef.current.style.transform = `translate3d(0, ${-hp * 48}px, 0)`;
          heroContentRef.current.style.opacity = `${Math.max(0, 1 - hp * 1.35)}`;
        }
      }

      // 2. Exact SONY Walkman 4-beat scroll choreography -> top-down ivory striped curtain
      const p = Math.max(0, Math.min(1, (y - trackTop) / trackHeight));
      storyProgressRef.current = p;

      // Beat 1–2 (0.00..0.54): Instant crisp HARD-CUT across 15 colorful tech photos on every scroll/key tick!
      const photoCount = SONY_FLOW_PHOTOS.length;
      const activePhoto = Math.min(photoCount - 1, Math.max(0, Math.floor((p / 0.56) * photoCount)));
      for (let i = 0; i < photoCount; i++) {
        const img = syBgImgRefs.current[i];
        if (!img) continue;
        img.style.opacity = i === activePhoto ? '1' : '0';
      }

      // Beat 3 (0.48..0.68): Cut to charcoal & snap crisp flat cream YUVRAJ + terracotta-red italic Bisht
      const darkAlpha = Math.max(0, Math.min(1, (p - 0.48) / 0.1));
      if (syDarkCutRef.current) {
        syDarkCutRef.current.style.opacity = `${darkAlpha.toFixed(3)}`;
      }

      const flatIn = Math.max(0, Math.min(1, (p - 0.48) / 0.08));
      const bishtT = Math.max(0, Math.min(1, (p - 0.55) / 0.15));
      const easedBisht = 1 - Math.pow(1 - bishtT, 3);
      if (syBishtRef.current) {
        syBishtRef.current.style.opacity = `${easedBisht.toFixed(3)}`;
        syBishtRef.current.style.transform = `rotate(-7deg) translate3d(0, ${(1 - easedBisht) * 32}px, 0) scale(${(0.88 + easedBisht * 0.12).toFixed(3)})`;
      }

      // Beat 4 (0.72..1.00): Top-down #f4f2ee ivory curtain edged with #ff9f21/#a3231f stripes
      const curtainT = Math.max(0, Math.min(1, (p - 0.72) / 0.28));
      const easedCurtain = curtainT * curtainT * (3 - 2 * curtainT);
      if (syWordWrapRef.current) {
        syWordWrapRef.current.style.opacity = `${(flatIn * Math.max(0, 1 - curtainT * 1.15)).toFixed(3)}`;
        syWordWrapRef.current.style.transform = `translate3d(0, ${(easedCurtain * 36).toFixed(1)}px, 0)`;
      }
      if (syCurtainRef.current) {
        syCurtainRef.current.style.transform = `translate3d(0, ${(-102 + easedCurtain * 102).toFixed(2)}%, 0)`;
      }

      if (hairlineFillRef.current) {
        hairlineFillRef.current.style.transform = `scaleX(${p})`;
      }

      // 3. Single-RAF word-by-word scroll ink reveal inside ManifestoSection (zero extra RAF!)
      const mRectTop = manifestoTop - y;
      const mProg = Math.max(0, Math.min(1, (vh * 0.82 - mRectTop) / (vh * 0.56)));
      const totalWords = MANIFESTO_SUB_WORDS.length;
      for (let idx = 0; idx < totalWords; idx++) {
        const span = manifestoWordRefs.current[idx];
        if (!span) continue;
        const start = idx / totalWords;
        const end = Math.min(1, (idx + 1.15) / totalWords);
        const w = Math.max(0, Math.min(1, (mProg - start) / (end - start)));
        span.style.opacity = `${0.42 + w * 0.58}`;
        span.style.color = w > 0.45 ? '#ffffff' : '#8a867f';
        span.style.transform = `translate3d(0, ${(1 - w) * 6}px, 0)`;
      }
      if (manifestoPillsRef.current) {
        const pa = Math.max(0.2, Math.min(1, mProg * 1.4));
        manifestoPillsRef.current.style.opacity = `${pa}`;
        manifestoPillsRef.current.style.transform = `translate3d(0, ${(1 - pa) * 16}px, 0)`;
      }

      // 4. Contrast switching strictly on threshold crossings
      const frTop = footerTop - y;
      const prTop = projTop - y;
      const pastCurtain = p >= 0.82 && y <= trackTop + trackHeight;
      const isIvoryHeader = (pastCurtain || y >= trackTop + trackHeight - 40) && frTop + 56 > 40;
      const isIvoryBottom = (y >= trackTop + trackHeight - vh + 120 || prTop <= vh - 36) && frTop > vh - 36;
      const nearFooter = frTop <= vh - 12;

      if (chromeFlagsRef.current.dark !== isIvoryHeader) {
        chromeFlagsRef.current.dark = isIvoryHeader;
        setDarkInkChrome(isIvoryHeader);
      }
      if (chromeFlagsRef.current.darkBot !== isIvoryBottom) {
        chromeFlagsRef.current.darkBot = isIvoryBottom;
        setDarkInkDisclaimer(isIvoryBottom);
      }
      if (chromeFlagsRef.current.hideBot !== nearFooter) {
        chromeFlagsRef.current.hideBot = nearFooter;
        setHideDisclaimer(nearFooter);
      }
    };

    const raf = (time: number) => {
      lenis.raf(time);
      applyScrollFrame(window.scrollY);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(measureTimer);
      window.removeEventListener('resize', measure);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [route]);

  // Smooth spring-damped pointer follower
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      cursorTargetRef.current = { x: e.clientX + 14, y: e.clientY + 14 };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    let rafId = 0;
    const loop = () => {
      cursorPosRef.current.x += (cursorTargetRef.current.x - cursorPosRef.current.x) * 0.14;
      cursorPosRef.current.y += (cursorTargetRef.current.y - cursorPosRef.current.y) * 0.14;
      if (bubbleRef.current) {
        bubbleRef.current.style.transform = `translate3d(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const navigate = (target: Route) => {
    if (target === route || transitionState !== 'idle') return;
    playMechanicalClick(muted);
    setCursorText(null);
    setTransitionState('entering');
    window.setTimeout(() => {
      setRoute(target);
      window.scrollTo({ top: 0 });
      setTransitionState('leaving');
      window.setTimeout(() => setTransitionState('idle'), 560);
    }, 460);
  };

  const scrollToSection = (id: string) => {
    playMechanicalClick(muted);
    if (route !== 'story') {
      navigate('story');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 900);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      if (lenisRef.current) lenisRef.current.scrollTo(el);
      else el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openTv = (ch = 0) => {
    playMechanicalClick(muted);
    setCursorText(null);
    setTvChannel(ch);
    setTvOpen(true);
  };

  return (
    <>
      <div className="grain" aria-hidden="true" />

      {/* Initial subtle shutter loader */}
      {loaderPhase !== 'done' && (
        <>
          <div className={`loader-curtain ${loaderPhase === 'lifting' ? 'is-lifting' : ''}`} aria-hidden="true">
            <div className="loader-slat" />
            <div className="loader-slat" />
            <div className="loader-slat" />
            <div className="loader-slat" />
            <div className="loader-slat" />
          </div>
          <div className={`loader-center ${loaderPhase === 'lifting' ? 'is-lifting' : ''}`} aria-hidden="true">
            <div style={{ width: '11.5em' }}>
              <BrandMark dark />
            </div>
          </div>
        </>
      )}

      {/* 8-panel route transition */}
      {transitionState !== 'idle' && (
        <div
          className={`page-transition ${transitionState === 'entering' ? 'is-entering' : 'is-leaving'}`}
          aria-hidden="true"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="page-transition__panel" />
          ))}
        </div>
      )}

      {/* Pure floating editorial header (zero clunky frosted boxes!) */}
      <header className={`header ${darkInkChrome ? 'is-dark-ink' : ''}`}>
        <button
          type="button"
          className="header_logo"
          onClick={() => navigate('story')}
          aria-label="Yuvraj Bisht Home"
        >
          <BrandMark dark={darkInkChrome} />
        </button>

        <nav className="header_nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`navbar_link ${route === 'story' ? 'is-active' : ''}`}
            onClick={() => navigate('story')}
          >
            <span className="navbar_ja" lang="ja">ストーリー</span>
            <span className="navbar_label">Story</span>
          </button>

          <button
            type="button"
            className={`navbar_link ${route === 'archive' ? 'is-active' : ''}`}
            onClick={() => navigate('archive')}
          >
            <span className="navbar_ja" lang="ja">アーカイブ</span>
            <span className="navbar_label">Archive</span>
          </button>

          <button type="button" className="navbar_link" onClick={() => openTv(3)}>
            <span className="navbar_ja" lang="ja">端末</span>
            <span className="navbar_label">Terminal</span>
          </button>

          <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer" className="navbar_link">
            <span className="navbar_ja" lang="ja">履歴書</span>
            <span className="navbar_label">Resume</span>
          </a>
        </nav>
      </header>

      {/* Ultra-slim architectural hairline scrollbar */}
      {route === 'story' && (
        <div className="scrollbar" aria-hidden="true">
          <div ref={scrollbarThumbRef} className={`scrollbar_thumb ${darkInkChrome ? 'is-dark' : ''}`} />
        </div>
      )}

      {/* Quiet editorial disclaimer bottom-left */}
      <div
        className={`disclaimer ${darkInkDisclaimer ? 'is-dark-ink' : ''} ${hideDisclaimer ? 'is-hidden' : ''}`}
      >
        <span className="disclaimer_text">* Open for roles · Vadodara, IN</span>
      </div>

      {/* Whisper-quiet spring-damped cursor label */}
      <div
        ref={bubbleRef}
        className={`cursor-whisper ${cursorText ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
        {cursorText}
      </div>

      <TrinitronModal
        open={tvOpen}
        initialChannel={tvChannel}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onOpen={openTv}
        onClose={() => setTvOpen(false)}
      />

      {route === 'archive' ? (
        <ArchiveView muted={muted} onCursorText={setCursorText} />
      ) : (
        <main>
          {/* ===================================================
              1. HERO — Pure gallery-grade editorial restraint
              =================================================== */}
          <section id="hero" className="hero">
            <div ref={heroPhotosRef} className="hero_photos" aria-hidden="true">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.src}
                  src={slide.src}
                  alt=""
                  className={`hero_photo ${idx === heroSlide ? 'is-active' : ''}`}
                  style={{ objectPosition: slide.pos }}
                />
              ))}
            </div>

            <div className="hero_scrim" aria-hidden="true" />

            <div ref={heroContentRef} className="hero_content">
              <div className="hero_jp japanese-stack" lang="ja" aria-hidden="true">
                <span className="japanese-line japanese-line--stagger-1">
                  信頼できるコードとAIを設計する
                </span>
                <span className="japanese-line japanese-line--stagger-2">
                  品質保証・開発・AI
                </span>
                <span className="japanese-line japanese-line--stagger-3">
                  ユヴラジ・ビシュト
                </span>
              </div>

              <div className="hero_left">
                <h1 className="hero_title">
                  Engineering reliable code and applied AI.
                </h1>
                <p className="hero_caption">
                  {PROFILE.degree} · Playwright &amp; Cypress QA · Golang · FastAPI · RAG
                </p>
                <button
                  type="button"
                  className="hero_link"
                  onClick={() => scrollToSection('story')}
                >
                  <span>Explore the work</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <TrinitronMini onClick={() => openTv(0)} onCursorText={setCursorText} />
            </div>
          </section>

          {/* ===================================================
              2. DEDICATED 120FPS "YUVRAJ" CUTOUT MASK REVEAL
              =================================================== */}
          <section id="story" ref={storyTrackRef} className="story-track--portal" aria-label="YUVRAJ reveal">
            <div className="story-sticky">
              <div className="story-bg-dark" />

              <div ref={storyMonogramRef} className="story-monogram" style={{ opacity: 1, zIndex: 4 }}>
                <SonyChromeYuvraj
                  progressRef={storyProgressRef}
                  bgImgRefs={syBgImgRefs}
                  darkCutRef={syDarkCutRef}
                  flatLockupRef={syWordWrapRef}
                  bishtRef={syBishtRef}
                  curtainRef={syCurtainRef}
                />
              </div>

              <div className="story-hairline" aria-hidden="true">
                <div
                  ref={hairlineFillRef}
                  className="story-hairline-fill"
                  style={{ transform: 'scaleX(0)', background: 'var(--color-cream)' }}
                />
              </div>
            </div>
          </section>

          {/* ===================================================
              3. CONCENTRIC HARDWARE SHOWCASE CARD
              =================================================== */}
          <section className="showcase-band" aria-label="About and highlights">
            <div className="showcase-tabs" role="tablist" aria-label="Highlights">
              {(['About', 'Philosophy', 'Architecture'] as const).map((label, idx) => (
                <button
                  key={label}
                  role="tab"
                  aria-selected={showcaseBeat === idx}
                  type="button"
                  className={`showcase-tab-btn ${showcaseBeat === idx ? 'is-active' : ''}`}
                  onClick={() => {
                    playMechanicalClick(muted);
                    setShowcaseBeat(idx as 0 | 1 | 2);
                  }}
                >
                  0{idx + 1} · {label}
                </button>
              ))}
            </div>
            <ShowcaseDeck
              cardRef={showcaseCardRef}
              activeBeat={showcaseBeat}
              onExplore={() => scrollToSection('projects')}
              onOpenCli={() => openTv(3)}
            />
          </section>

          {/* ===================================================
              4. FINALE SPATIAL 3D COVERFLOW (ALL 31 SKILLS)
              =================================================== */}
          <SkillsCoverflow muted={muted} onCursorText={setCursorText} />

          {/* ===================================================
              4. FLAGSHIP PROJECT CHAPTERS
              =================================================== */}
          <section id="projects" className="chapters-section" aria-label="Featured projects">
            <div className="chapters-intro">
              <h2 className="chapters-statement">
                Four engineered systems, built for zero flakiness, sub-second speed, and lasting impact.
              </h2>

              <div className="chapters-intro-jp japanese-stack" lang="ja" aria-hidden="true">
                <span className="japanese-line japanese-line--stagger-1">信頼性と速度を</span>
                <span className="japanese-line japanese-line--stagger-2">追求した四つの</span>
                <span className="japanese-line japanese-line--stagger-3">開発記録</span>
              </div>

              <div className="staircase-collage">
                {STAIRCASE_ITEMS.map((item, i) => (
                  <div
                    key={item.label}
                    className="stair-tile"
                    ref={(el) => {
                      stairTileRefs.current[i] = el;
                    }}
                  >
                    <EditorialPoster variant={item.variant} label={item.label} grayscale />
                  </div>
                ))}
              </div>
            </div>

            {PROJECTS.map((project, idx) => {
              const flipped = idx % 2 === 1;
              return (
                <article
                  key={project.id}
                  className={`chapter ${flipped ? 'chapter--flipped' : ''}`}
                >
                  <div className="chapter_kanji-col">
                    <KanjiBurnCanvas
                      kanji={project.kanji}
                      reading={project.kanjiReading}
                      accent={project.accent}
                    />
                  </div>

                  <div className="chapter_content-col">
                    <div className="chapter_meta-row">
                      <span>
                        {project.code} · {project.category} · {project.year}
                      </span>
                      <span className="chapter_meta-note">{project.badge}</span>
                    </div>

                    <ScrollReveal>
                      <h3 className="chapter_title">{project.title}</h3>
                      <div className="chapter_subtitle">{project.subtitle}</div>
                    </ScrollReveal>

                    <div
                      className="chapter_visual parallax-frame"
                      onMouseEnter={() => setCursorText(project.category.toLowerCase())}
                      onMouseLeave={() => setCursorText(null)}
                    >
                      <div
                        className="parallax-img-inner"
                        ref={(el) => {
                          projImgRefs.current[idx] = el;
                        }}
                      >
                        <EditorialPoster
                          variant={project.posterVariant}
                          code={project.code}
                          label={project.title}
                          accent={project.accent}
                          hideCaption
                        />
                      </div>
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          padding: '1.25em 1.45em',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          pointerEvents: 'none',
                          color: '#fffde4',
                          zIndex: 3,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.68em',
                            letterSpacing: '0.16em',
                            opacity: 0.9,
                            textShadow: '0 2px 10px rgba(0,0,0,0.65)',
                          }}
                        >
                          <span>{project.code}</span>
                          <span>FIG. 0{idx + 1}</span>
                        </div>
                        <div
                          style={{
                            borderTop: '1px solid rgba(255,253,228,0.34)',
                            paddingTop: '0.65em',
                            fontFamily: 'var(--font-serif)',
                            fontStyle: 'italic',
                            fontSize: '1.08em',
                            textShadow: '0 2px 12px rgba(0,0,0,0.75)',
                          }}
                        >
                          {project.subtitle}
                        </div>
                      </div>
                    </div>

                    <ScrollReveal as="p" delay={80} className="chapter_lead">
                      {project.description}
                    </ScrollReveal>

                    <div className="chapter_columns">
                      <ul className="chapter_highlights">
                        {project.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1em' }}>
                        <div className="chapter_tags">
                          {project.tech.map((t) => (
                            <span key={t} className="chapter_tag">
                              {t}
                            </span>
                          ))}
                        </div>
                        {project.doi && (
                          <div
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.72em',
                              color: 'var(--color-crimson)',
                            }}
                          >
                            DOI: {project.doi}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="chapter_actions">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="retro-button retro-button--dark"
                        >
                          <span className="retro-button__layer" />
                          <span className="retro-button__inner">
                            <span>Live Demo</span>
                            <ExternalLink size={13} />
                          </span>
                        </a>
                      )}
                      {project.sourceUrl && (
                        <a
                          href={project.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="retro-button retro-button--outline-dark"
                        >
                          <span className="retro-button__layer" />
                          <span className="retro-button__inner">
                            <Code2 size={13} />
                            <span>Source Code</span>
                          </span>
                        </a>
                      )}
                      {project.pdfUrl && (
                        <a
                          href={project.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="retro-button retro-button--dark"
                        >
                          <span className="retro-button__layer" />
                          <span className="retro-button__inner">
                            <FileText size={13} />
                            <span>Download Paper (PDF)</span>
                          </span>
                        </a>
                      )}
                      {idx === 2 && (
                        <button
                          type="button"
                          className="retro-button retro-button--outline-dark"
                          onClick={() => openTv(1)}
                        >
                          <span className="retro-button__layer" />
                          <span className="retro-button__inner">
                            <Terminal size={13} />
                            <span>Inspect Snippet</span>
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <ExperienceAndStats muted={muted} />

          {/* ===================================================
              ASHISH-STYLE MANIFESTO BAND — RIGHT ABOVE FOOTER
              =================================================== */}
          <ManifestoSection
            onExplore={() => scrollToSection('projects')}
            sectionRef={manifestoRef}
            subWordRefs={manifestoWordRefs}
            pillsRef={manifestoPillsRef}
          />

          <Footer
            muted={muted}
            onNavigateArchive={() => navigate('archive')}
            onScrollTo={scrollToSection}
            onOpenCli={() => openTv(3)}
          />
        </main>
      )}
    </>
  );
}

export default App;
