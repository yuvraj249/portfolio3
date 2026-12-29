import React, { useEffect, useRef } from 'react';

/**
 * Scroll-driven "flipbook" title reveal: tech photos riffle full screen, the camera pulls
 * back to show them flipping inside giant letters, the letters turn solid, then the surname
 * lands. Every frame is a pure function of scroll progress, so it plays backwards too.
 */
const pad = (i: number) => String(i).padStart(2, '0');
const OTHERS = [
  'archive-cassette.jpg',
  'archive-code.jpg',
  'archive-commute.jpg',
  'archive-crt.jpg',
  'archive-keyboard.jpg',
  'archive-tape-desk.jpg',
  'archive-tokyo.jpg',
  'proj-codemind.jpg',
  'proj-inventory.jpg',
  'proj-iot.jpg',
  'proj-qa.jpg',
  'tech-code.jpg',
  'tech-cpu.jpg',
  'tech-fiber.jpg',
  'tech-gpu.jpg',
  'tech-robot.jpg',
  'tech-satellite.jpg',
  'tech-solder.jpg',
  'tech-terminal.jpg',
  'vivid-architecture.jpg',
  'vivid-cables.jpg',
  'vivid-code-color.jpg',
  'vivid-led-wall.jpg',
  'vivid-neon-tokyo.jpg',
  'vivid-prism.jpg',
  'vivid-quantum.jpg',
  'vivid-synth.jpg',
];
const ALL = [
  ...Array.from({ length: 30 }, (_, i) => `/images/reveal/${pad(i)}.jpg`),
  ...Array.from({ length: 29 }, (_, i) => `/images/flip/${pad(i)}.jpg`),
  ...OTHERS.map((f) => `/images/${f}`),
];
// Fixed shuffle, so neighbouring pages contrast (37 shares no factor with the length)
const PHOTOS = ALL.map((_, i) => ALL[(i * 37) % ALL.length]);

const WORD = 'YUVRAJ';
const FONT = '"RevealAnton", Impact, "Arial Narrow", sans-serif';
const FLIPS = 120;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The point deepest inside a letter stroke: the zoom starts there, so it fills the screen. */
const findAnchor = () => {
  const c = document.createElement('canvas');
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.font = `200px ${FONT}`;
  const wordWidth = g.measureText(WORD).width;
  const w = Math.ceil(wordWidth) + 4;
  const h = 260;
  c.width = w;
  c.height = h;
  g.font = `200px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(WORD, w / 2, h / 2);
  const data = g.getImageData(0, 0, w, h).data;
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dist[i] = data[i * 4 + 3] > 200 ? 1e6 : 0;
  const relax = (i: number, j: number, d: number) => {
    if (dist[j] + d < dist[i]) dist[i] = dist[j] + d;
  };
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      relax(i, i - 1, 1); relax(i, i - w, 1); relax(i, i - w - 1, 1.41); relax(i, i - w + 1, 1.41);
    }
  let best = 0;
  for (let y = h - 2; y > 0; y--)
    for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      relax(i, i + 1, 1); relax(i, i + w, 1); relax(i, i + w + 1, 1.41); relax(i, i + w - 1, 1.41);
      if (dist[i] > dist[best]) best = i;
    }
  // Offsets from the word centre, in em
  return {
    x: ((best % w) - w / 2) / 200,
    y: (Math.floor(best / w) - h / 2) / 200,
    r: Math.max(2, dist[best]) / 200,
    width: wordWidth / 200,
  };
};

interface NameRevealProps {
  /** Normalized scroll progress inside #story (0..1) */
  progressRef: React.MutableRefObject<number>;
}

export const NameReveal: React.FC<NameRevealProps> = ({ progressRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const curtain = curtainRef.current;
    if (!canvas || !curtain) return;
    const ctx = canvas.getContext('2d')!;
    const layer = document.createElement('canvas');
    const lg = layer.getContext('2d')!;

    let disposed = false;
    let dirty = true;
    let anchor: ReturnType<typeof findAnchor> | null = null;

    const images = PHOTOS.map((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        dirty = true;
      };
      img.src = src;
      return img;
    });

    const face = new FontFace('RevealAnton', 'url(/fonts/anton.ttf)');
    face
      .load()
      .then((f) => document.fonts.add(f))
      .catch(() => {})
      .finally(() => {
        if (disposed) return;
        anchor = findAnchor();
        dirty = true;
      });

    let W = 1;
    let H = 1;
    const onResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = layer.width = Math.round(W * dpr);
      canvas.height = layer.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lg.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    };
    onResize();
    window.addEventListener('resize', onResize);

    const photo = (i: number) => {
      for (let k = 0; k < images.length; k++) {
        const img = images[(i + k) % images.length];
        if (img.complete && img.naturalWidth) return img;
      }
      return null;
    };

    const cover = (img: HTMLImageElement | null, x: number, zoom: number) => {
      if (!img) return;
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      lg.drawImage(img, x + (W - w) / 2, (H - h) / 2, w, h);
    };

    /** One page turning over the next, edge slightly slanted, with its shadow. */
    const pages = (p: number) => {
      const u = span(p, 0, 0.62);
      const pos = (FLIPS * (u - 0.3 * u * u)) / 0.7; // riffles fast, then settles
      const i = Math.floor(pos) % images.length;
      const t = smooth(clamp01((pos % 1) * 1.25));
      cover(photo(i), -t * W * 0.12, 1.06);
      if (t <= 0) return;
      const slant = H * 0.12;
      const edge = lerp(W + slant, -slant, t);
      lg.save();
      lg.beginPath();
      lg.moveTo(edge + slant, 0);
      lg.lineTo(W + slant, 0);
      lg.lineTo(W + slant, H);
      lg.lineTo(edge - slant, H);
      lg.closePath();
      lg.clip();
      cover(photo((i + 1) % images.length), (1 - t) * W * 0.18, 1.06);
      lg.restore();
      const shade = lg.createLinearGradient(edge - 90, 0, edge, 0);
      shade.addColorStop(0, 'rgba(0,0,0,0)');
      shade.addColorStop(1, `rgba(0,0,0,${0.55 * Math.sin(t * Math.PI)})`);
      lg.fillStyle = shade;
      lg.fillRect(edge - 90, 0, 90, H);
    };

    const word = (g: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      g.font = `${size}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(WORD, x, y);
    };

    const draw = (p: number) => {
      if (!anchor) return;
      const base = Math.min((W * (W < 700 ? 0.9 : 0.72)) / anchor.width, H * 0.5);
      const startScale = (Math.hypot(W, H) / 2 / (anchor.r * base)) * 1.15;
      const zoom = smooth(span(p, 0.1, 0.52));
      const scale = Math.pow(startScale, 1 - zoom);
      const size = base * scale;
      const pull = (1 - scale / startScale) / (1 - 1 / startScale);
      const name = smooth(span(p, 0.69, 0.77));
      const x = W / 2 - anchor.x * size + anchor.x * base * pull;
      const y = H / 2 - anchor.y * size + anchor.y * base * pull - name * base * 0.16;

      ctx.fillStyle = '#100c0b';
      ctx.fillRect(0, 0, W, H);

      // Palette stripes sweep in behind the word
      ['#ff9f21', '#d64e1e', '#9b2620'].forEach((color, k) => {
        const t = smooth(span(p, 0.54 + k * 0.025, 0.66 + k * 0.025));
        ctx.fillStyle = color;
        ctx.fillRect(k % 2 ? W * (1 - t) : 0, H / 2 + base * (0.12 + k * 0.13) - name * base * 0.16, W * t, base * 0.08 * (1 - name));
      });

      // Extruded sides, which flatten as the letters turn solid
      const depth = base * 0.11 * (1 - smooth(span(p, 0.52, 0.64))) * zoom;
      if (scale < 6 && depth > 0.5) {
        for (let d = Math.ceil(depth); d > 0; d -= 2) {
          const k = 1 - d / depth;
          ctx.fillStyle = `rgb(${Math.round(45 + 90 * k)}, ${Math.round(10 + 18 * k)}, ${Math.round(8 + 14 * k)})`;
          word(ctx, x + d * 0.35, y + d, size);
        }
      }

      // Letter faces: flipping photos, tinted, then solid cream
      lg.globalCompositeOperation = 'source-over';
      lg.clearRect(0, 0, W, H);
      const solid = smooth(span(p, 0.55, 0.65));
      if (solid < 1) {
        pages(p);
        lg.globalCompositeOperation = 'multiply';
        lg.fillStyle = `rgba(226, 54, 32, ${lerp(0.1, 0.55, smooth(span(p, 0.2, 0.55)))})`;
        lg.fillRect(0, 0, W, H);
        lg.globalCompositeOperation = 'screen';
        lg.fillStyle = 'rgba(120, 52, 30, 0.55)';
        lg.fillRect(0, 0, W, H);
      }
      lg.globalCompositeOperation = 'source-over';
      lg.fillStyle = `rgba(255, 253, 228, ${solid})`;
      lg.fillRect(0, 0, W, H);
      const glint = span(p, 0.62, 0.73);
      if (glint > 0 && glint < 1) {
        const gx = lerp(-W * 0.2, W * 1.2, glint);
        const shine = lg.createLinearGradient(gx - 140, 0, gx + 140, 90);
        shine.addColorStop(0, 'rgba(255,159,33,0)');
        shine.addColorStop(0.5, 'rgba(255,159,33,0.85)');
        shine.addColorStop(1, 'rgba(255,159,33,0)');
        lg.fillStyle = shine;
        lg.fillRect(0, 0, W, H);
      }
      lg.globalCompositeOperation = 'destination-in';
      lg.fillStyle = '#000';
      word(lg, x, y, size);
      ctx.drawImage(layer, 0, 0, W, H);

      // Thin lit edge keeps the letters readable over dark pages
      const edge = zoom * (1 - solid);
      if (scale < 6 && edge > 0.01) {
        ctx.strokeStyle = `rgba(255, 214, 160, ${0.75 * edge})`;
        ctx.lineWidth = 1.5;
        ctx.font = `${size}px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(WORD, x, y);
      }

      // Surname rises in with its letters closing up
      if (name > 0) {
        const s = base * 0.26;
        const gap = s * lerp(1.6, 0.75, name);
        ctx.globalAlpha = name;
        ctx.fillStyle = '#f2510b';
        ctx.font = `${s}px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        'BISHT'.split('').forEach((ch, k) => {
          ctx.fillText(ch, W / 2 + (k - 2) * gap, y + base * 0.64 + (1 - name) * s);
        });
        ctx.globalAlpha = 1;
      }
    };

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        dirty = true;
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(canvas);

    let p = progressRef.current;
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const target = progressRef.current;
      if (!dirty && Math.abs(target - p) < 0.00005) return;
      dirty = false;
      p += (target - p) * 0.2;
      draw(p);

      const c = smooth(span(p, 0.82, 1));
      curtain.style.transform = `translate3d(0, ${(-102 + c * 102).toFixed(2)}%, 0)`;
      canvas.style.filter = c > 0 ? `blur(${(c * 14).toFixed(1)}px)` : '';
    };
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      images.forEach((img) => (img.onload = null));
    };
  }, [progressRef]);

  return (
    <div className="sy-stage" aria-hidden="true">
      <canvas ref={canvasRef} className="nr-canvas" />
      <div ref={curtainRef} className="sy-curtain" style={{ transform: 'translate3d(0, -102%, 0)' }}>
        <div className="sy-curtain-ivory" />
        <div className="sy-curtain-stripe sy-curtain-stripe--orange" />
        <div className="sy-curtain-stripe sy-curtain-stripe--red" />
      </div>
    </div>
  );
};
