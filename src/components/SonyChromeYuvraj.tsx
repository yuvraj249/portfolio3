import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

// 15 vivid, colorful, pure tech & engineering photographs (ZERO Sony product images)
export const SONY_FLOW_PHOTOS = [
  '/images/tech-fiber.jpg',
  '/images/tech-satellite.jpg',
  '/images/tech-cpu.jpg',
  '/images/tech-robot.jpg',
  '/images/tech-gpu.jpg',
  '/images/tech-code.jpg',
  '/images/proj-iot.jpg',
  '/images/proj-qa.jpg',
  '/images/tech-solder.jpg',
  '/images/proj-inventory.jpg',
  '/images/tech-terminal.jpg',
  '/images/proj-codemind.jpg',
  '/images/archive-tokyo.jpg',
  '/images/archive-code.jpg',
  '/images/hero-desk.jpg',
];

interface SonyChromeYuvrajProps {
  /** Normalized scroll progress inside #story (0..1) */
  progressRef: React.MutableRefObject<number>;
  bgImgRefs: React.MutableRefObject<(HTMLImageElement | null)[]>;
  darkCutRef: React.RefObject<HTMLDivElement | null>;
  flatLockupRef: React.RefObject<HTMLDivElement | null>;
  bishtRef: React.RefObject<HTMLDivElement | null>;
  curtainRef: React.RefObject<HTMLDivElement | null>;
}

const LETTERS = ['Y', 'U', 'V', 'R', 'A', 'J'];

/**
 * REAL Three.js 3D Mirror-Chrome Extruded "YUVRAJ" flying straight out of the screen:
 * - 6 independent beveled 3D serif letter meshes (`Y`, `U`, `V`, `R`, `A`, `J`)
 * - Live equirectangular environment reflections mirroring the active scrolling tech photo!
 * - Staggered Z-axis pop, oblique pull-back, pitch/yaw/roll settle, then flat lockup + Bisht
 * - Completely pauses WebGL draw calls when scrolled off-screen (zero lag!)
 */
export const SonyChromeYuvraj: React.FC<SonyChromeYuvrajProps> = ({
  progressRef,
  bgImgRefs,
  darkCutRef,
  flatLockupRef,
  bishtRef,
  curtainRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Studio key + warm amber rim + crisp cool fill so chrome bevels ALWAYS gleam
    const ambient = new THREE.AmbientLight('#fff7e8', 0.9);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight('#fff8eb', 3.0);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#ffd285', 2.2);
    rimLight.position.set(-7, -3, 5);
    scene.add(rimLight);
    const coolLight = new THREE.DirectionalLight('#a8d4ff', 1.8);
    coolLight.position.set(0, 5, -6);
    scene.add(coolLight);

    // Preload equirectangular reflection textures for the live chrome mirroring!
    const texLoader = new THREE.TextureLoader();
    const envTextures: THREE.Texture[] = SONY_FLOW_PHOTOS.map((src) => {
      const tex = texLoader.load(src);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
    scene.environment = envTextures[0];

    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#f7f4ec',
      metalness: 0.96,
      roughness: 0.08,
      envMapIntensity: 1.55,
    });

    const wordGroup = new THREE.Group();
    scene.add(wordGroup);

    const letterMeshes: THREE.Mesh[] = [];
    const basePositions: number[] = [];

    // Load bundled gentilis_bold serif typeface locally (instant, zero CDN latency)
    const fontLoader = new FontLoader();
    let disposed = false;

    fontLoader.load('/fonts/gentilis_bold.typeface.json', (font) => {
      if (disposed) return;

      const sizes: number[] = [];
      const geos: TextGeometry[] = [];
      const gap = 0.22;
      let totalW = 0;

      LETTERS.forEach((ch) => {
        const g = new TextGeometry(ch, {
          font,
          size: 1.58,
          depth: 0.62,
          curveSegments: 7,
          bevelEnabled: true,
          bevelThickness: 0.055,
          bevelSize: 0.04,
          bevelSegments: 3,
        });
        g.computeBoundingBox();
        const bb = g.boundingBox!;
        const w = bb.max.x - bb.min.x;
        const cx = (bb.max.x + bb.min.x) / 2;
        const cy = (bb.max.y + bb.min.y) / 2;
        const cz = (bb.max.z + bb.min.z) / 2;
        g.translate(-cx, -cy, -cz);
        sizes.push(w);
        geos.push(g);
        totalW += w;
      });
      totalW += gap * (LETTERS.length - 1);

      let cursorX = -totalW / 2;
      geos.forEach((g, idx) => {
        const mesh = new THREE.Mesh(g, chromeMat);
        const x = cursorX + sizes[idx] / 2;
        basePositions.push(x);
        mesh.position.set(x, 0, 0);
        wordGroup.add(mesh);
        letterMeshes.push(mesh);
        cursorX += sizes[idx] + gap;
      });
    });

    // Gate WebGL rendering strictly when #story is near/in viewport
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(container);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let smoothP = progressRef.current;
    let lastPhotoIdx = -1;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const targetP = progressRef.current;
      // Snappy responsive follow so even a tiny key tap immediately moves letters!
      smoothP += (targetP - smoothP) * 0.18;

      // Sync chrome reflection map to the EXACT active scroll-cut background photo!
      const photoIdx = Math.min(
        SONY_FLOW_PHOTOS.length - 1,
        Math.max(0, Math.floor((targetP / 0.56) * SONY_FLOW_PHOTOS.length)),
      );
      if (photoIdx !== lastPhotoIdx && envTextures[photoIdx]) {
        lastPhotoIdx = photoIdx;
        scene.environment = envTextures[photoIdx];
      }

      // Fade 3D chrome smoothly out right as flat cream lockup snaps in (0.48..0.56)
      const chromeVisible = smoothP < 0.56;
      renderer.domElement.style.opacity =
        smoothP < 0.48 ? '1' : `${Math.max(0, 1 - (smoothP - 0.48) / 0.08).toFixed(3)}`;

      if (chromeVisible && letterMeshes.length === LETTERS.length) {
        // Dramatic diagonal 3D camera sweep (mirroring SONY close-up -> flat pull-back)
        const pullT = Math.max(0, Math.min(1, smoothP / 0.48));
        const eased = 1 - Math.pow(1 - pullT, 2.4);

        // Camera sweeps from extreme close oblique left-bevel out to dead-center straight on!
        camera.position.x = THREE.MathUtils.lerp(-2.2, 0, eased);
        camera.position.y = THREE.MathUtils.lerp(-0.9, 0, eased);
        camera.position.z = THREE.MathUtils.lerp(4.4, 9.6, eased);
        camera.lookAt(0, 0, 0);

        // Whole word levels cleanly from dramatic diagonal angle to horizontal
        wordGroup.rotation.x = THREE.MathUtils.lerp(0.62, 0, eased);
        wordGroup.rotation.y = THREE.MathUtils.lerp(-0.56, 0, eased);
        wordGroup.rotation.z = THREE.MathUtils.lerp(-0.24, 0, eased);

        // EACH INDIVIDUAL LETTER flies/pops out along the Z-axis with staggered depth & tilt!
        letterMeshes.forEach((mesh, i) => {
          const stagger = i * 0.055;
          const lt = Math.max(0, Math.min(1, (pullT - stagger * 0.5) / 0.72));
          const le = 1 - Math.pow(1 - lt, 3);
          const wave = Math.sin((1 - lt) * Math.PI);

          mesh.position.x = basePositions[i] * THREE.MathUtils.lerp(1.12, 1, le);
          mesh.position.y = (i % 2 === 0 ? 1 : -1) * wave * 0.48;
          // Literally pops forward out of the screen toward the camera!
          mesh.position.z = (1 - le) * (i * 0.42 - 0.8) + wave * 1.15;
          mesh.rotation.x = (1 - le) * (i % 2 === 0 ? 0.35 : -0.35);
          mesh.rotation.y = (1 - le) * (i - 2.5) * 0.18;
        });

        renderer.render(scene, camera);
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      envTextures.forEach((t) => t.dispose());
      chromeMat.dispose();
      letterMeshes.forEach((m) => m.geometry.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div className="sy-stage" aria-hidden="true">
      {/* Beat 1–2: 15 vivid colorful tech photos HARD-CUTTING on every scroll/key tick */}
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

      {/* Beat 3: Cut to warm charcoal-black behind the settled flat lockup */}
      <div ref={darkCutRef} className="sy-dark-cut" style={{ opacity: 0 }} />

      {/* REAL Three.js 3D Mirror-Chrome Extruded "YUVRAJ" layer */}
      <div ref={mountRef} className="sy-3d-canvas" />

      {/* Beat 3: Crisp flat off-white cream "YUVRAJ" + terracotta-red italic "Bisht" */}
      <div className="sy-lockup-perspective">
        <div ref={flatLockupRef} className="sy-lockup-wrap" style={{ opacity: 0 }}>
          <div className="sy-yuvraj-flat">YUVRAJ</div>
          <div ref={bishtRef} className="sy-bisht-script" style={{ opacity: 0 }}>
            Bisht
          </div>
        </div>
      </div>

      {/* Beat 4: Top-down #f4f2ee ivory curtain edged with #ff9f21 orange + #a3231f deep-red stripes */}
      <div ref={curtainRef} className="sy-curtain" style={{ transform: 'translate3d(0, -102%, 0)' }}>
        <div className="sy-curtain-ivory" />
        <div className="sy-curtain-stripe sy-curtain-stripe--orange" />
        <div className="sy-curtain-stripe sy-curtain-stripe--red" />
      </div>
    </div>
  );
};
