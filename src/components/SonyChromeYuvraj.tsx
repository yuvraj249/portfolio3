import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

// Tech photography from Unsplash (credits in /public/images/reveal/CREDITS.txt)
const PHOTOS = Array.from({ length: 30 }, (_, i) => `/images/reveal/${String(i).padStart(2, '0')}.jpg`);

const WORD = 'YUVRAJ';
const WORD_WIDTH = 10; // world units the finished word spans
const FOV = 35;

/**
 * Scroll choreography, p = 0..1 through #story.
 * [p, focusX (point of the word under the camera), distance, yaw, pitch, roll]
 */
const CAMERA_KEYS = [
  [0.05, -9.6, 3.0, 1.15, -0.1, -0.5],
  [0.11, -6.1, 1.9, 0.85, 0.2, -0.42],
  [0.19, -4.3, 2.3, 0.62, 0.08, -0.2],
  [0.27, -2.9, 4.4, 0.6, -0.08, -0.08],
  [0.36, -0.5, 9.2, 0.58, 0.2, -0.07],
  [0.44, 0, 9.9, -0.45, 0.46, 0.11],
  [0.52, 0, 11.4, 0.32, 0.26, 0.05],
  [0.6, 0, 12.9, 0, 0, 0],
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Catmull-Rom through the keys, so the camera never stops dead between beats. */
const sampleCamera = (p: number) => {
  const last = CAMERA_KEYS.length - 1;
  let i = 0;
  while (i < last - 1 && p > CAMERA_KEYS[i + 1][0]) i++;
  const k0 = CAMERA_KEYS[Math.max(0, i - 1)];
  const k1 = CAMERA_KEYS[i];
  const k2 = CAMERA_KEYS[i + 1];
  const k3 = CAMERA_KEYS[Math.min(last, i + 2)];
  const t = span(p, k1[0], k2[0]);
  return [1, 2, 3, 4, 5].map((c) => {
    const m1 = (k2[c] - k0[c]) * 0.35;
    const m2 = (k3[c] - k1[c]) * 0.35;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * k1[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * k2[c] + (t3 - t2) * m2;
  });
};

const COVER_GLSL = `
  uniform sampler2D uPhoto;
  uniform vec2 uRes;
  uniform float uImgAspect;
  vec3 photo(vec2 uv) {
    float a = uRes.x / uRes.y;
    vec2 s = a > uImgAspect ? vec2(1.0, uImgAspect / a) : vec2(a / uImgAspect, 1.0);
    return texture2D(uPhoto, (uv - 0.5) * s + 0.5).rgb;
  }
`;

const BG_FRAG = `
  ${COVER_GLSL}
  uniform float uDark;
  varying vec2 vUv;
  void main() {
    float d = distance(vUv, vec2(0.5));
    vec3 col = photo(vUv) * mix(0.9, 0.55, smoothstep(0.2, 0.75, d));
    vec3 charcoal = mix(vec3(0.165), vec3(0.055), smoothstep(0.0, 0.7, d));
    gl_FragColor = vec4(mix(col, charcoal, uDark), 1.0);
  }
`;

const CHROME_VERT = `
  varying vec3 vN;
  varying vec3 vObjN;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vObjN = normal;
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    vPos = position;
    gl_Position = projectionMatrix * mv;
  }
`;

// Mirror finish: every surface reflects the photo currently on screen, flipped.
const CHROME_FRAG = `
  ${COVER_GLSL}
  uniform float uFlat;
  varying vec3 vN;
  varying vec3 vObjN;
  varying vec3 vView;
  varying vec3 vPos;

  vec2 mirror(vec2 uv) { return 1.0 - abs(mod(uv, 2.0) - 1.0); }

  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vView);
    vec3 r = reflect(-v, n);
    vec2 screen = gl_FragCoord.xy / uRes;
    float face = smoothstep(0.85, 0.98, vObjN.z);
    float bevel = smoothstep(0.08, 0.5, vObjN.z) * (1.0 - face);
    vec3 light = normalize(vec3(-0.35, 0.55, 0.75));

    vec3 front = photo(mirror(vec2(1.0 - screen.x, screen.y) + r.xy * 0.55));
    float sheen = smoothstep(0.55, 1.0, dot(r, light));
    front = mix(front * 1.2 + 0.12, vec3(1.0, 0.96, 0.88), 0.18 + sheen * 0.7);

    vec3 side = photo(mirror(r.xy * 0.85 + vec2(0.5 + vPos.z * 0.22, 0.5 + vPos.y * 0.08)));
    side = side * side * 0.8 + vec3(0.035, 0.028, 0.018);
    side += vec3(1.0, 0.84, 0.55) * pow(max(dot(r, light), 0.0), 6.0) * 0.6;

    vec3 col = mix(side, front, face);
    col = mix(col, vec3(0.98, 0.95, 0.86), bevel * 0.75);
    col = mix(col, vec3(0.985, 0.98, 0.965), uFlat);
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** "Bisht" in a red brush face with little running feet, drawn once to a canvas. */
const paintScript = () => {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 460;
  const g = c.getContext('2d')!;
  g.translate(450, 200);
  g.rotate(-0.14);
  g.font = '240px "Knewave", cursive';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 16;
  g.strokeStyle = '#5a1208';
  g.strokeText('BISHT', 8, 10);
  g.fillStyle = '#d8381c';
  g.fillText('BISHT', 0, 0);
  [-190, -40, 150].forEach((x, i) => {
    g.save();
    g.translate(x, 135);
    g.rotate(i === 1 ? 0.35 : -0.25);
    g.strokeStyle = '#e8a35c';
    g.lineCap = 'round';
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(0, -28);
    g.lineTo(6, 18);
    g.stroke();
    g.fillStyle = '#f0a81e';
    g.beginPath();
    g.roundRect(-8, 14, 58, 26, 13);
    g.fill();
    g.fillStyle = '#fff4d6';
    g.fillRect(-6, 34, 54, 7);
    g.restore();
  });
  return c;
};

interface SonyChromeYuvrajProps {
  /** Normalized scroll progress inside #story (0..1) */
  progressRef: React.MutableRefObject<number>;
}

export const SonyChromeYuvraj: React.FC<SonyChromeYuvrajProps> = ({ progressRef }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scriptRef = useRef<HTMLCanvasElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    const scriptCanvas = scriptRef.current;
    const curtain = curtainRef.current;
    if (!container || !scriptCanvas || !curtain) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.autoClear = false;
    container.appendChild(renderer.domElement);

    let disposed = false;
    let dirty = true;

    const texLoader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = PHOTOS.map((src) =>
      texLoader.load(src, () => {
        dirty = true;
      }),
    );

    const uniforms = {
      uPhoto: { value: textures[0] },
      uRes: { value: new THREE.Vector2(1, 1) },
      uImgAspect: { value: 16 / 9 },
      uDark: { value: 0 },
      uFlat: { value: 0 },
    };

    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: BG_FRAG,
      depthWrite: false,
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);
    const tumble = new THREE.Group(); // rotates about the point under the camera
    const word = new THREE.Group(); // slides so that point sits at the origin
    tumble.add(word);
    scene.add(tumble);
    const chrome = new THREE.ShaderMaterial({ uniforms, vertexShader: CHROME_VERT, fragmentShader: CHROME_FRAG });

    let geometry: THREE.BufferGeometry | null = null;
    new TTFLoader().load('/fonts/besley-800.ttf', (json) => {
      if (disposed) return;
      const geo = new TextGeometry(WORD, {
        font: new Font(json),
        size: 1.6,
        depth: 1.7,
        curveSegments: 10,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.018,
        bevelSegments: 1,
      });
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      // Centre it, put the front faces on z = 0, and stretch to the wide "extended serif" proportion
      geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -bb.max.z);
      const sx = WORD_WIDTH / (bb.max.x - bb.min.x);
      geo.scale(sx, sx / 1.22, 1);
      geometry = geo;
      word.add(new THREE.Mesh(geo, chrome));
      dirty = true;
    });

    let script: HTMLCanvasElement | null = null;
    const scriptCtx = scriptCanvas.getContext('2d')!;
    const tiny = document.createElement('canvas');
    document.fonts.load('240px "Knewave"').finally(() => {
      if (disposed) return;
      script = paintScript();
      scriptCanvas.width = script.width;
      scriptCanvas.height = script.height;
      dirty = true;
    });

    // Pixel-block stamp: blocks appear left to right, then sharpen
    const drawScript = (t: number) => {
      if (!script) return;
      const { width: w, height: h } = scriptCanvas;
      scriptCtx.clearRect(0, 0, w, h);
      if (t <= 0) return;
      if (t >= 1) {
        scriptCtx.drawImage(script, 0, 0);
        return;
      }
      const block = Math.max(2, Math.round(34 * (1 - t)));
      const cols = Math.ceil(w / block);
      const rows = Math.ceil(h / block);
      tiny.width = cols;
      tiny.height = rows;
      const tg = tiny.getContext('2d')!;
      tg.drawImage(script, 0, 0, w / block, h / block);
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          const noise = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          if ((x / cols) * 0.6 + noise * 0.4 > t * 1.5) tg.clearRect(x, y, 1, 1);
        }
      }
      scriptCtx.imageSmoothingEnabled = false;
      scriptCtx.drawImage(tiny, 0, 0, cols * block, rows * block);
    };

    let width = 1;
    let height = 1;
    const onResize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      renderer.getDrawingBufferSize(uniforms.uRes.value);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      dirty = true;
    };
    onResize();
    window.addEventListener('resize', onResize);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        dirty = true;
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(container);

    let p = progressRef.current;
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!visible) return;
      const target = progressRef.current;
      if (!dirty && Math.abs(target - p) < 0.00005) return;
      dirty = false;
      p += (target - p) * 0.2;

      // Hard cut to the next photo roughly every tenth of a screen of scrolling
      const cut = Math.floor(Math.min(p, 0.66) * 80) % PHOTOS.length;
      uniforms.uPhoto.value = textures[cut];
      uniforms.uDark.value = smooth(span(p, 0.62, 0.66));
      uniforms.uFlat.value = smooth(span(p, 0.565, 0.615));

      const [focusX, dist, yaw, pitch, roll] = sampleCamera(Math.min(p, 0.6));
      // Keep the whole word in frame on narrow screens
      const fit = Math.max(1, 1.8 / camera.aspect);
      const settle = 1 - 0.09 * smooth(span(p, 0.68, 0.75));
      camera.position.set(0, 0, dist * (1 + (fit - 1) * smooth(span(p, 0.2, 0.4))));
      tumble.rotation.set(pitch, yaw, roll, 'ZXY');
      tumble.scale.setScalar(settle);
      word.position.x = -focusX;
      word.scale.z = 1 - 0.99 * smooth(span(p, 0.52, 0.6)); // the extrusion collapses to flat

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      if (p > 0.04) renderer.render(scene, camera);

      drawScript(span(p, 0.685, 0.755));

      const c = smooth(span(p, 0.82, 1));
      curtain.style.transform = `translate3d(0, ${(-102 + c * 102).toFixed(2)}%, 0)`;
      const blur = c > 0 ? `blur(${(c * 14).toFixed(1)}px)` : '';
      renderer.domElement.style.filter = blur;
      scriptCanvas.style.filter = blur;
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      textures.forEach((t) => t.dispose());
      geometry?.dispose();
      bgGeo.dispose();
      bgMat.dispose();
      chrome.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef]);

  return (
    <div className="sy-stage" aria-hidden="true">
      <div ref={mountRef} className="sy-3d-canvas" />
      <canvas ref={scriptRef} className="sy-script-canvas" />
      <div ref={curtainRef} className="sy-curtain" style={{ transform: 'translate3d(0, -102%, 0)' }}>
        <div className="sy-curtain-ivory" />
        <div className="sy-curtain-stripe sy-curtain-stripe--orange" />
        <div className="sy-curtain-stripe sy-curtain-stripe--red" />
      </div>
    </div>
  );
};
