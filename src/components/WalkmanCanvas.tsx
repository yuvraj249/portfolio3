import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface WalkmanCanvasProps {
  /** Mutable normalized scroll progress ref (0..1) — ZERO React re-renders per frame */
  progressRef: React.MutableRefObject<number>;
  /** Optional scroll velocity ref for subtle physical inertia */
  velocityRef?: React.MutableRefObject<number>;
}

function createBrushedMetalBump(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 512;
      const alpha = 0.03 + Math.random() * 0.07;
      ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCassetteLabelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f6f2e2';
    ctx.fillRect(0, 0, 1024, 640);

    // Subtle vintage paper fiber lines
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = `rgba(67,29,21,${Math.random() * 0.03})`;
      ctx.fillRect(Math.random() * 1024, Math.random() * 640, 28, 1);
    }

    // Authentic 1979 hairline cassette bands (restrained proportions)
    ctx.fillStyle = '#a3231f';
    ctx.fillRect(0, 0, 1024, 62);
    ctx.fillStyle = '#e0672c';
    ctx.fillRect(0, 62, 1024, 24);
    ctx.fillStyle = '#eab64d';
    ctx.fillRect(0, 86, 1024, 18);

    ctx.fillStyle = '#fffde4';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText('SIDE A  ·  YB-90', 54, 43);
    ctx.font = '400 22px monospace';
    ctx.fillText('HIGH BIAS  70µs EQ', 720, 40);

    // Thin handwritten index lines
    ctx.strokeStyle = 'rgba(23,20,19,0.22)';
    ctx.lineWidth = 2;
    [168, 520, 566].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(54, y);
      ctx.lineTo(970, y);
      ctx.stroke();
    });

    ctx.fillStyle = '#171413';
    ctx.font = 'italic 44px Georgia, serif';
    ctx.fillText('Yuvraj Bisht — Engineered Systems ’26', 58, 152);

    ctx.fillStyle = '#431d15';
    ctx.font = '500 24px monospace';
    ctx.fillText('PLAYWRIGHT  ·  GOLANG  ·  FASTAPI  ·  RAG', 58, 558);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createFrontBandTexture(part: 'top' | 'bottom'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (part === 'top') {
      // Refined satin anodized silver top fascia
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#dbd8cf');
      grad.addColorStop(1, '#c5c1b7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle hairline divider
      ctx.fillStyle = '#1f3552';
      ctx.fillRect(0, 326, 1024, 186);

      ctx.fillStyle = '#1c1917';
      ctx.font = '700 96px Georgia, serif';
      ctx.fillText('YUVRAJ', 62, 206);

      ctx.fillStyle = '#706a60';
      ctx.font = '500 22px monospace';
      ctx.fillText('STEREO PORTFOLIO  TPS-26', 610, 198);

      ctx.fillStyle = 'rgba(255,253,228,0.78)';
      ctx.font = '400 24px monospace';
      ctx.fillText('E2E  ·  BACKEND  ·  APPLIED AI', 68, 424);

      // Delicate arrow
      ctx.strokeStyle = 'rgba(255,253,228,0.58)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(740, 416);
      ctx.lineTo(890, 416);
      ctx.lineTo(862, 396);
      ctx.moveTo(890, 416);
      ctx.lineTo(862, 436);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1b2f49';
      ctx.fillRect(0, 0, 1024, 512);

      ctx.fillStyle = 'rgba(255,253,228,0.88)';
      ctx.font = 'italic 78px Georgia, serif';
      ctx.fillText('Bisht', 68, 368);

      ctx.fillStyle = 'rgba(255,253,228,0.52)';
      ctx.font = '400 26px monospace';
      ctx.fillText('VADODARA, INDIA   ·   B.TECH CSE 8.26', 320, 362);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Gallery-grade procedural Three.js TPS-26 unit using RoundedBoxGeometry,
 * PMREM RoomEnvironment studio reflections, micro-brushed metal bump maps,
 * recessed glass window chamber, and spring-damped scroll choreography.
 */
export const WalkmanCanvas: React.FC<WalkmanCanvasProps> = ({ progressRef, velocityRef }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    container.appendChild(renderer.domElement);

    // Authentic studio environment reflections via PMREM RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Soft sculpted key + warm rim lighting (zero harsh plastic glare)
    const keyLight = new THREE.DirectionalLight('#fff6e8', 1.6);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d8c8b0', 0.9);
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);

    // Root unit with soft shadow disc beneath
    const unit = new THREE.Group();
    scene.add(unit);

    const bumpTex = createBrushedMetalBump();

    const silverMat = new THREE.MeshStandardMaterial({
      color: '#cfccc3',
      metalness: 0.88,
      roughness: 0.28,
      bumpMap: bumpTex,
      bumpScale: 0.008,
    });
    const blueMat = new THREE.MeshStandardMaterial({
      color: '#1b2f49',
      metalness: 0.62,
      roughness: 0.34,
      bumpMap: bumpTex,
      bumpScale: 0.006,
    });
    const graphiteMat = new THREE.MeshStandardMaterial({
      color: '#181615',
      metalness: 0.45,
      roughness: 0.42,
    });
    const hotlineMat = new THREE.MeshStandardMaterial({
      color: '#d4512a',
      metalness: 0.08,
      roughness: 0.45,
    });

    // Beveled chassis body
    const body = new THREE.Mesh(new RoundedBoxGeometry(2.42, 3.58, 0.68, 5, 0.08), blueMat);
    unit.add(body);

    // Satin anodized silver top cap & spine rail
    const topCap = new THREE.Mesh(new RoundedBoxGeometry(2.44, 0.52, 0.7, 4, 0.06), silverMat);
    topCap.position.set(0, 1.54, 0);
    unit.add(topCap);

    const spine = new THREE.Mesh(new RoundedBoxGeometry(0.14, 3.54, 0.69, 3, 0.04), silverMat);
    spine.position.set(-1.18, 0, 0);
    unit.add(spine);

    // Chamfered top transport buttons
    const hotline = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.19, 0.28, 3, 0.03), hotlineMat);
    hotline.position.set(-0.88, 1.88, 0.02);
    unit.add(hotline);

    [-0.24, 0.14, 0.52, 0.88].forEach((kx, i) => {
      const key = new THREE.Mesh(
        new RoundedBoxGeometry(i === 0 ? 0.32 : 0.25, 0.18, 0.28, 3, 0.03),
        silverMat,
      );
      key.position.set(kx, 1.87, -0.02);
      unit.add(key);
    });

    // Subtle micro-grooved volume wheel on right edge
    const volWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.12, 36),
      graphiteMat,
    );
    volWheel.rotation.z = Math.PI / 2;
    volWheel.position.set(1.22, 0.86, 0.04);
    unit.add(volWheel);

    // Dual precision headphone jacks
    [-0.86, -0.54].forEach((jx) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 24), silverMat);
      ring.position.set(jx, 1.81, 0.18);
      unit.add(ring);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 16), graphiteMat);
      hole.position.set(jx, 1.815, 0.18);
      unit.add(hole);
    });

    // Soft power LED dot
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 16, 16),
      new THREE.MeshStandardMaterial({
        color: '#e05832',
        emissive: '#e05832',
        emissiveIntensity: 1.35,
      }),
    );
    led.position.set(0.98, 1.5, 0.36);
    unit.add(led);

    // Recessed interior chamber behind cassette
    const chamber = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.34, 0.06), graphiteMat);
    chamber.position.set(0, -0.04, 0.16);
    unit.add(chamber);

    // Hinged cassette door with true open aperture
    const door = new THREE.Group();
    door.position.set(0, -1.78, 0.35);
    unit.add(door);

    const topTex = createFrontBandTexture('top');
    const botTex = createFrontBandTexture('bottom');

    const topDoor = new THREE.Mesh(
      new RoundedBoxGeometry(2.36, 1.18, 0.07, 3, 0.03),
      new THREE.MeshStandardMaterial({
        map: topTex,
        metalness: 0.45,
        roughness: 0.32,
        bumpMap: bumpTex,
        bumpScale: 0.004,
      }),
    );
    topDoor.position.set(0, 2.94, 0.02);
    door.add(topDoor);

    const botDoor = new THREE.Mesh(
      new RoundedBoxGeometry(2.36, 1.24, 0.07, 3, 0.03),
      new THREE.MeshStandardMaterial({
        map: botTex,
        metalness: 0.55,
        roughness: 0.34,
        bumpMap: bumpTex,
        bumpScale: 0.004,
      }),
    );
    botDoor.position.set(0, 0.62, 0.02);
    door.add(botDoor);

    [-1.04, 1.04].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.14, 0.07), blueMat);
      pillar.position.set(px, 1.8, 0.02);
      door.add(pillar);
    });

    // Subtle micro anodized corner screws
    const screwPositions = [
      [-1.04, 3.36],
      [1.04, 3.36],
      [-1.04, 0.18],
      [1.04, 0.18],
    ];
    screwPositions.forEach(([sx, sy]) => {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), silverMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(sx, sy, 0.062);
      door.add(screw);
    });

    // Subtle physical glass window pane
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.82, 1.14),
      new THREE.MeshPhysicalMaterial({
        color: '#f7f5ee',
        transparent: true,
        opacity: 0.12,
        roughness: 0.06,
        metalness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      }),
    );
    glass.position.set(0, 1.8, 0.058);
    door.add(glass);

    // Removable Cassette Tape (YB-90)
    const tape = new THREE.Group();
    tape.position.set(0, -0.02, 0.24);
    unit.add(tape);

    const tapeShell = new THREE.Mesh(new RoundedBoxGeometry(1.98, 1.24, 0.18, 3, 0.03), graphiteMat);
    tape.add(tapeShell);

    const labelTex = createCassetteLabelTexture();
    const labelPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.82, 1.02),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.72, metalness: 0.02 }),
    );
    labelPlane.position.set(0, 0.03, 0.095);
    tape.add(labelPlane);

    // Twin understated realistic cassette spools (brown magnetic tape ring + white hub)
    const reels: THREE.Group[] = [];
    const tapeBrown = new THREE.MeshStandardMaterial({ color: '#2b1e16', roughness: 0.5 });
    const hubIvory = new THREE.MeshStandardMaterial({ color: '#ede9dc', roughness: 0.35 });
    [-0.45, 0.45].forEach((rx) => {
      const rGroup = new THREE.Group();
      rGroup.position.set(rx, -0.04, 0.102);
      const magnetic = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.25, 32), tapeBrown);
      rGroup.add(magnetic);
      const hub = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.15, 24), hubIvory);
      rGroup.add(hub);
      for (let i = 0; i < 6; i++) {
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.048, 0.01), graphiteMat);
        const ang = (i / 6) * Math.PI * 2;
        tooth.position.set(Math.cos(ang) * 0.098, Math.sin(ang) * 0.098, 0.005);
        tooth.rotation.z = ang + Math.PI / 2;
        rGroup.add(tooth);
      }
      tape.add(rGroup);
      reels.push(rGroup);
    });

    // Soft floating studio floor shadow underneath
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const rg = sctx.createRadialGradient(128, 128, 20, 128, 128, 120);
      rg.addColorStop(0, 'rgba(23,20,19,0.22)');
      rg.addColorStop(1, 'rgba(23,20,19,0)');
      sctx.fillStyle = rg;
      sctx.fillRect(0, 0, 256, 256);
    }
    const shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.2),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shadowCanvas),
        transparent: true,
        depthWrite: false,
      }),
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -2.35, 0);
    scene.add(shadowDisc);

    // Smooth damped pointer & scroll state
    let px = 0;
    let py = 0;
    let smoothP = progressRef.current;
    let smoothV = 0;

    const onMove = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(container);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      // Skip expensive WebGL draw calls completely when scrolled off-screen
      if (!isVisible) return;
      const pVal = progressRef.current;
      if (pVal <= 0.08 || pVal >= 0.99) return;

      const t = clock.getElapsedTime();
      smoothP += (pVal - smoothP) * 0.085;
      const targetV = velocityRef ? Math.max(-1.2, Math.min(1.2, velocityRef.current * 0.025)) : 0;
      smoothV += (targetV - smoothV) * 0.1;

      reels.forEach((r) => {
        // Reels accelerate slightly with scroll velocity for tactile physical connection!
        r.rotation.z -= 0.011 + Math.abs(smoothV) * 0.045;
      });

      const rotY = -0.28 + Math.sin(smoothP * Math.PI * 1.15) * 0.68 + px * 0.11 + smoothV * 0.14;
      const rotX = 0.06 + Math.sin(smoothP * Math.PI) * 0.14 + py * 0.06 - smoothV * 0.12;
      const rotZ = -0.04 + (smoothP - 0.5) * 0.09 + smoothV * 0.045;
      const sc = 0.72 + Math.sin(Math.min(1, smoothP * 1.15) * Math.PI) * 0.24;

      unit.scale.setScalar(sc);
      unit.position.y = Math.sin(t * 0.85) * 0.055 - smoothV * 0.22;
      unit.rotation.set(rotX, rotY, rotZ);

      // Smooth cassette door swing + subtle tape lift
      const openWave = Math.max(0, Math.min(1, (smoothP - 0.36) / 0.22));
      const closeWave = Math.max(0, Math.min(1, (smoothP - 0.76) / 0.16));
      const eject = openWave * (1 - closeWave);

      door.rotation.x = eject * 0.52;
      tape.position.y = -0.02 + eject * 0.72;
      tape.position.z = 0.24 + eject * 0.78;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      envRT.dispose();
      bumpTex.dispose();
      labelTex.dispose();
      topTex.dispose();
      botTex.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      aria-hidden="true"
    />
  );
};
