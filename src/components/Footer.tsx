import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, Mail, Send } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { playMechanicalClick, playSuccessChime } from '../utils/retroSound';

interface FooterProps {
  muted: boolean;
  onNavigateArchive: () => void;
  onScrollTo: (id: string) => void;
  onOpenCli: () => void;
}

/**
 * Zero-GC pixel-resolving wordmark canvas:
 * Reuses ONE single offscreen temp canvas and only redraws when the integer
 * blockSize actually changes (throttled via requestAnimationFrame).
 */
const PixelWordmarkCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1200;
    const h = 210;
    canvas.width = w;
    canvas.height = h;

    // Pre-render crisp wordmark ONCE
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (!octx) return;
    octx.fillStyle = '#fffde4';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    const text = 'YUVRAJ BISHT';
    let fontSize = 170;
    octx.font = `700 ${fontSize}px "EB Garamond", Georgia, serif`;
    while (octx.measureText(text).width > w * 0.94 && fontSize > 64) {
      fontSize -= 4;
      octx.font = `700 ${fontSize}px "EB Garamond", Georgia, serif`;
    }
    octx.fillText(text, w / 2, h / 2 + 6);

    // Reusable single scratch canvas (ZERO per-frame DOM allocations!)
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');
    if (!tctx) return;

    let lastBlock = -1;
    let rafId = 0;

    const drawBlock = (blockSize: number) => {
      if (blockSize === lastBlock) return;
      lastBlock = blockSize;
      ctx.clearRect(0, 0, w, h);
      if (blockSize <= 2) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, 0, 0);
        return;
      }
      const sw = Math.max(12, Math.floor(w / blockSize));
      const sh = Math.max(6, Math.floor(h / blockSize));
      if (tmp.width !== sw) tmp.width = sw;
      if (tmp.height !== sh) tmp.height = sh;
      tctx.clearRect(0, 0, sw, sh);
      tctx.drawImage(off, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, w, h);
    };

    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const rect = canvas.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (rect.top > vh + 100 || rect.bottom < -100) return;
        const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.65)));
        const block = Math.round(24 - p * 23);
        drawBlock(block);
      });
    };

    drawBlock(1);
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      aria-label="Yuvraj Bisht"
    />
  );
};

export const Footer: React.FC<FooterProps> = ({ muted, onNavigateArchive, onScrollTo, onOpenCli }) => {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Role Opportunity / Project Query');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(true);
  const [status, setStatus] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      playSuccessChime(muted);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setStatus('Please confirm the reply checkbox first.');
      return;
    }
    playMechanicalClick(muted);
    const body = `Hi Yuvraj,\n\nMy name is ${name || '[Your Name]'} (${email || '[Your Email]'}).\n\n${message || '[Your Message]'}`;
    const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setStatus('Opening your mail app with the drafted message.');
  };

  return (
    <footer id="contact" className="footer">
      <div className="footer-shutter" aria-hidden="true">
        <div />
        <div />
        <div />
        <div />
      </div>

      <div className="footer-inner">
        <div className="footer-pixel-wrap">
          <PixelWordmarkCanvas />
        </div>

        <div className="footer-columns">
          <div>
            <h3 className="footer-col-title">Navigation</h3>
            <ul className="footer-links">
              <li><button type="button" onClick={() => onScrollTo('hero')}>On Hero</button></li>
              <li><button type="button" onClick={() => onScrollTo('story')}>On Story</button></li>
              <li><button type="button" onClick={() => onScrollTo('skills')}>On Skills Deck</button></li>
              <li><button type="button" onClick={() => onScrollTo('projects')}>On Projects</button></li>
              <li><button type="button" onClick={() => onScrollTo('experience')}>On Experience</button></li>
              <li><button type="button" onClick={onNavigateArchive}>Archive Grid</button></li>
              <li><button type="button" onClick={onOpenCli}>Open CLI ($)</button></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Connect</h3>
            <ul className="footer-links">
              <li><a href={PROFILE.githubUrl} target="_blank" rel="noreferrer">GitHub ({PROFILE.githubHandle})</a></li>
              <li><a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a></li>
              <li><a href={PROFILE.leetcodeUrl} target="_blank" rel="noreferrer">LeetCode ({PROFILE.leetcodeHandle})</a></li>
              <li><a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer">Resume (PDF)</a></li>
              <li><a href={PROFILE.paperUrl} target="_blank" rel="noreferrer">Research Paper (PDF)</a></li>
              <li><a href={PROFILE.phoneHref}>{PROFILE.phone}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Direct</h3>
            <p style={{ fontSize: '0.86em', lineHeight: 1.55, color: 'rgba(255,253,228,0.82)', marginBottom: '1em' }}>
              Open to Software Developer, QA Automation Engineer, and Applied AI roles.
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72em', color: 'var(--color-yellow)', marginBottom: '0.35em' }}>
              {PROFILE.degree}
            </p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72em', color: 'rgba(255,253,228,0.75)', marginBottom: '1em' }}>
              {PROFILE.location}
            </p>
            <button type="button" className="retro-button retro-button--cream" onClick={handleCopyEmail}>
              <span className="retro-button__layer" />
              <span className="retro-button__inner">
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : PROFILE.email}</span>
              </span>
            </button>
          </div>

          <div>
            <h3 className="footer-col-title">Transmit Message</h3>
            <form className="footer-form" onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55em' }}>
                <input
                  className="footer-input"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  className="footer-input"
                  type="email"
                  placeholder="Your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <input
                className="footer-input"
                placeholder="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              <textarea
                className="footer-textarea"
                rows={3}
                placeholder="Hi Yuvraj, I'd like to discuss..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <label className="footer-consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>I consent to opening my mail client to send this inquiry.</span>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65em', alignItems: 'center', marginTop: '0.25em' }}>
                <button type="submit" className="retro-button retro-button--peach">
                  <span className="retro-button__layer" />
                  <span className="retro-button__inner">
                    <Send size={13} />
                    <span>Transmit Message</span>
                  </span>
                </button>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="retro-button retro-button--outline-light"
                >
                  <span className="retro-button__layer" />
                  <span className="retro-button__inner">
                    <Mail size={13} />
                    <span>Open Mail App</span>
                  </span>
                </a>
              </div>
              {status && (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72em', color: 'var(--color-yellow)' }}>
                  {status}
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Yuvraj Bisht © 2026 • All Rights Reserved</span>
          <span>QA Automation · Backend · Applied AI</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35em',
              color: 'var(--color-yellow)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span>Back to Top</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};
