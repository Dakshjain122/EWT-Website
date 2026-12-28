import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { TUNNEL_SLIDES } from '@/data/yearJourney';

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function paintFilmFrame(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  label: string,
  dateTag: string,
  accent: string,
  playheadIdx: number,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const s = W / 512;
  const barH = Math.round(H * 0.14);
  const imgH = H - barH;
  const border = Math.max(3, Math.round(6 * s));

  ctx.fillStyle = '#14110F';
  ctx.fillRect(0, 0, W, H);

  if (img && img.complete && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const br = W / imgH;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (ir > br) {
      sw = img.naturalHeight * br;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / br;
      sy = (img.naturalHeight - sh) * 0.2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, imgH);
  } else {
    ctx.fillStyle = '#251E19';
    ctx.fillRect(0, 0, W, imgH);
  }

  // Dark filmstrip sprocket bar at bottom (Halo signature frame chrome)
  ctx.fillStyle = 'rgba(10, 9, 8, 0.94)';
  ctx.fillRect(0, imgH, W, barH);

  // Sprocket holes across left strip
  const holeCount = 5;
  const holeW = Math.round(28 * s);
  const holeH = Math.round(barH * 0.28);
  const holeY = imgH + Math.round((barH - holeH) * 0.5);
  ctx.fillStyle = 'rgba(245, 239, 226, 0.8)';
  for (let i = 0; i < holeCount; i += 1) {
    ctx.fillRect(Math.round((16 + i * 38) * s), holeY, holeW, holeH);
  }

  // Accent vertical playhead marker cutting through the sprocket bar
  const phX = Math.round((36 + (playheadIdx % 5) * 38) * s);
  ctx.fillStyle = accent;
  ctx.fillRect(phX, imgH, Math.max(2, Math.round(5 * s)), barH);

  // Stamp real event label + date tag at bottom right
  ctx.fillStyle = 'rgba(245, 239, 226, 0.94)';
  ctx.font = `600 ${Math.max(10, Math.round(17 * s))}px "Chivo Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${label} · ${dateTag}`, W - Math.round(16 * s), imgH + barH * 0.52);

  // Crisp cream hairline border around the entire 3D plate
  ctx.strokeStyle = 'rgba(245, 239, 226, 0.92)';
  ctx.lineWidth = border;
  ctx.strokeRect(border / 2, border / 2, W - border, H - border);
}

interface EwtMemoryTunnelProps {
  /** Solid dark background color the WebGL clear color and Fog smoothly morph into. */
  bgColor?: string;
  /** Current accent tint for filmstrip playhead markings and dust particles. */
  accent?: string;
}

interface FrameMesh {
  mesh: THREE.Mesh;
  sectionId: string;
  localIdx: number;
  localCount: number;
  globalIdx: number;
  baseY: number;
  baseRz: number;
}

// 4-quadrant spiral pattern prevents adjacent frames from piling onto each other
const QUADRANT_LANES: ReadonlyArray<{ side: number; yBias: number }> = [
  { side: -1, yBias: 1.55 },  // top-left
  { side: 1, yBias: -1.45 },  // bottom-right
  { side: 1, yBias: 1.55 },   // top-right
  { side: -1, yBias: -1.45 }, // bottom-left
];

/**
 * True Three.js WebGL 3D fly-through corridor matching Halo's exact architecture:
 * - 64 unique, chronologically ordered EWT event photos (zero repeats!)
 * - 4-quadrant anti-overlap lane choreography along a winding CatmullRomCurve3
 * - THREE.Fog synced seamlessly to each chapter's background color
 * - Dynamic scroll-velocity FOV warp + camera Z-roll + 1,100 star/dust particles
 */
export function EwtMemoryTunnel({
  bgColor = '#24120D',
  accent = '#FF5A2A',
}: EwtMemoryTunnelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgColorRef = useRef(bgColor);
  const accentRef = useRef(accent);
  bgColorRef.current = bgColor;
  accentRef.current = accent;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isSmall = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSmall,
        powerPreference: isSmall ? 'default' : 'high-performance',
      });
    } catch {
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 280);

    const activeBg = new THREE.Color(bgColorRef.current);
    const targetBg = new THREE.Color(bgColorRef.current);
    const fog = new THREE.Fog(activeBg.getHex(), 10, 58);
    scene.fog = fog;
    renderer.setClearColor(activeBg, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Long winding 3D curve across all 12 chronological chapters (zero repeats!)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 12),
      new THREE.Vector3(3.6, 1.0, -22),
      new THREE.Vector3(-4.0, -0.9, -58),
      new THREE.Vector3(3.4, 1.3, -94),
      new THREE.Vector3(-3.2, -0.7, -130),
      new THREE.Vector3(3.6, 1.1, -166),
      new THREE.Vector3(-3.4, 0.2, -202),
      new THREE.Vector3(2.8, -0.5, -236),
      new THREE.Vector3(0, 0, -268),
    ]);

    const slides = isSmall
      ? TUNNEL_SLIDES.filter((_, idx) => idx % 2 === 0)
      : TUNNEL_SLIDES;

    const maxAniso = isSmall ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const texW = isSmall ? 256 : 512;
    const texH = isSmall ? 156 : 312;
    const textureEntries = slides.map((slide, idx) => {
      const texCanvas = document.createElement('canvas');
      texCanvas.width = texW;
      texCanvas.height = texH;

      paintFilmFrame(texCanvas, null, slide.label, slide.dateTag, accentRef.current, idx);

      const texture = new THREE.CanvasTexture(texCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAniso;

      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const upload = () => {
          paintFilmFrame(texCanvas, img, slide.label, slide.dateTag, accentRef.current, idx);
          texture.needsUpdate = true;
        };
        if (typeof img.decode === 'function') {
          img.decode().then(() => requestAnimationFrame(upload)).catch(() => requestAnimationFrame(upload));
        } else {
          requestAnimationFrame(upload);
        }
      };
      img.src = slide.src;

      const material = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide,
      });

      return { texCanvas, texture, material };
    });

    // Place every unique slide inside its exact chapter's scroll band along the winding curve
    const geometry = new THREE.PlaneGeometry(3.35, 2.04);
    const frames: FrameMesh[] = [];
    const total = slides.length;
    const sectionCounts = new Map<string, number>();
    const sectionCursors = new Map<string, number>();
    for (const s of slides) {
      sectionCounts.set(s.sectionId, (sectionCounts.get(s.sectionId) ?? 0) + 1);
    }

    const positionFrameOnU = (f: FrameMesh, uRaw: number) => {
      const u = clamp(uRaw, 0.015, 0.985);
      const p = curve.getPoint(u);
      const t = curve.getTangent(u);
      const lane = QUADRANT_LANES[f.globalIdx % QUADRANT_LANES.length];
      const perp = new THREE.Vector3(-t.z, 0, t.x).normalize();

      const offsetDist = (isSmall ? 3.5 : 4.8) + seeded(f.globalIdx * 7 + 1) * (isSmall ? 2.1 : 3.2);
      const yOffset = lane.yBias + (seeded(f.globalIdx * 7 + 2) - 0.5) * 1.4;

      f.mesh.position.set(
        p.x + perp.x * offsetDist * lane.side,
        p.y + yOffset,
        p.z + perp.z * offsetDist * lane.side,
      );
      f.mesh.lookAt(curve.getPoint(Math.max(u - 0.038, 0)));
      f.baseY = f.mesh.position.y;
    };

    for (let i = 0; i < total; i += 1) {
      const slide = slides[i];
      const localIdx = sectionCursors.get(slide.sectionId) ?? 0;
      sectionCursors.set(slide.sectionId, localIdx + 1);
      const localCount = sectionCounts.get(slide.sectionId) ?? 1;
      const lane = QUADRANT_LANES[i % QUADRANT_LANES.length];

      const mesh = new THREE.Mesh(geometry, textureEntries[i].material);
      const scale = (isSmall ? 0.78 : 0.92) + seeded(i * 7 + 3) * (isSmall ? 0.36 : 0.56);
      mesh.scale.set(scale, scale, 1);
      mesh.rotation.z = lane.side * (0.04 + seeded(i * 7 + 4) * 0.16);

      const frameObj: FrameMesh = {
        mesh,
        sectionId: slide.sectionId,
        localIdx,
        localCount,
        globalIdx: i,
        baseY: 0,
        baseRz: mesh.rotation.z,
      };
      positionFrameOnU(frameObj, 0.02 + (i / total) * 0.945);
      scene.add(mesh);
      frames.push(frameObj);
    }

    // Map each frame's curve coordinate u directly to its DOM section's live scroll band
    const syncFramesToSections = () => {
      const totalScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const sectionBounds = new Map<string, { startU: number; endU: number }>();
      for (const secId of sectionCounts.keys()) {
        const el = document.getElementById(secId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const docTop = rect.top + window.scrollY;
        const docBottom = docTop + rect.height;
        // Look ahead slightly (+0.026) so frames sit directly in front of the camera during that chapter
        const startU = clamp((docTop / totalScroll) * 0.92 + 0.018, 0.02, 0.96);
        const endU = clamp((docBottom / totalScroll) * 0.92 + 0.026, startU + 0.02, 0.98);
        sectionBounds.set(secId, { startU, endU });
      }

      for (const f of frames) {
        const band = sectionBounds.get(f.sectionId);
        if (!band) continue;
        const frac = f.localCount === 1 ? 0.5 : f.localIdx / (f.localCount - 1);
        const u = band.startU + frac * (band.endU - band.startU);
        positionFrameOnU(f, u);
      }
    };

    // Ambient cream dust specks along the full curve (lighter on phones)
    const speckCount = isSmall ? 260 : 1100;
    const speckPos = new Float32Array(speckCount * 3);
    for (let j = 0; j < speckCount; j += 1) {
      const p = curve.getPoint(seeded(j * 11 + 5));
      speckPos[j * 3] = p.x + (seeded(j * 11 + 6) - 0.5) * 26;
      speckPos[j * 3 + 1] = p.y + (seeded(j * 11 + 7) - 0.5) * 15;
      speckPos[j * 3 + 2] = p.z + (seeded(j * 11 + 8) - 0.5) * 12;
    }
    const speckGeo = new THREE.BufferGeometry();
    speckGeo.setAttribute('position', new THREE.BufferAttribute(speckPos, 3));
    const speckMat = new THREE.PointsMaterial({
      color: 0xf5efe2,
      size: 0.095,
      transparent: true,
      opacity: 0.84,
    });
    scene.add(new THREE.Points(speckGeo, speckMat));

    // Accent dust layer syncing to the current chapter's highlight color
    const accentCount = isSmall ? 70 : 300;
    const accentPos = new Float32Array(accentCount * 3);
    for (let j = 0; j < accentCount; j += 1) {
      const p = curve.getPoint(seeded(j * 13 + 9));
      accentPos[j * 3] = p.x + (seeded(j * 13 + 10) - 0.5) * 18;
      accentPos[j * 3 + 1] = p.y + (seeded(j * 13 + 11) - 0.5) * 12;
      accentPos[j * 3 + 2] = p.z + (seeded(j * 13 + 12) - 0.5) * 10;
    }
    const accentGeo = new THREE.BufferGeometry();
    accentGeo.setAttribute('position', new THREE.BufferAttribute(accentPos, 3));
    const accentDustColor = new THREE.Color(accentRef.current);
    const targetAccentColor = new THREE.Color(accentRef.current);
    const accentMat = new THREE.PointsMaterial({
      color: accentDustColor,
      size: 0.13,
      transparent: true,
      opacity: 0.74,
    });
    scene.add(new THREE.Points(accentGeo, accentMat));

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      renderer.setPixelRatio(isSmall ? 1 : Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(vw, vh, false);
      camera.aspect = vw / Math.max(1, vh);
      camera.updateProjectionMatrix();
      syncFramesToSections();
      lastActivityAt = performance.now();
    };
    let lastActivityAt = performance.now();
    let roRaf = 0;
    measure();

    const ro = new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => {
        roRaf = 0;
        maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        syncFramesToSections();
      });
    });
    ro.observe(document.documentElement);

    let mx = 0;
    let my = 0;
    let sx = 0;
    let sy = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX / Math.max(1, vw) - 0.5;
      my = e.clientY / Math.max(1, vh) - 0.5;
      lastActivityAt = performance.now();
    };

    const onScrollMark = () => {
      lastActivityAt = performance.now();
    };

    let smoothProgress = clamp(window.scrollY / maxScroll, 0, 1);
    let lastScrollY = window.scrollY;
    let vel = 0;
    let lastTime = performance.now();
    let lastIdleRender = 0;
    let rafId = 0;
    let lastBgHex = bgColorRef.current;
    let lastAccentHex = accentRef.current;
    let bgDirty = false;
    let accentDirty = false;

    const renderFrame = (now: number) => {
      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }

      const idleMs = now - lastActivityAt;
      const isSettled = idleMs > 1200 && Math.abs(vel) < 1 && !bgDirty && !accentDirty;
      if (!prefersReduced && isSettled && now - lastIdleRender < 50) {
        return;
      }
      lastIdleRender = now;

      const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
      lastTime = now;
      const t = now * 0.001;

      const y = window.scrollY;
      if (Math.abs(y - lastScrollY) > 0.25) {
        lastActivityAt = now;
      }
      const easeScroll = prefersReduced ? 1 : 1 - Math.exp(-dt * 3.4);
      const rawVel = (y - lastScrollY) / dt;
      lastScrollY = y;
      vel += (rawVel - vel) * (1 - Math.exp(-dt * 8));

      const targetProgress = clamp(y / Math.max(1, maxScroll), 0, 1);
      smoothProgress += (targetProgress - smoothProgress) * easeScroll;

      const easePointer = 1 - Math.exp(-dt * 4);
      sx += (mx - sx) * easePointer;
      sy += (my - sy) * easePointer;

      if (bgColorRef.current !== lastBgHex) {
        lastBgHex = bgColorRef.current;
        targetBg.set(lastBgHex);
        bgDirty = true;
      }
      if (bgDirty) {
        activeBg.lerp(targetBg, 1 - Math.exp(-dt * 3.2));
        fog.color.copy(activeBg);
        renderer.setClearColor(activeBg, 1);
        if (
          Math.abs(activeBg.r - targetBg.r) < 0.004 &&
          Math.abs(activeBg.g - targetBg.g) < 0.004 &&
          Math.abs(activeBg.b - targetBg.b) < 0.004
        ) {
          activeBg.copy(targetBg);
          bgDirty = false;
        }
      }

      if (accentRef.current !== lastAccentHex) {
        lastAccentHex = accentRef.current;
        targetAccentColor.set(lastAccentHex);
        accentDirty = true;
      }
      if (accentDirty) {
        accentDustColor.lerp(targetAccentColor, 1 - Math.exp(-dt * 3.2));
        accentMat.color.copy(accentDustColor);
        if (
          Math.abs(accentDustColor.r - targetAccentColor.r) < 0.004 &&
          Math.abs(accentDustColor.g - targetAccentColor.g) < 0.004 &&
          Math.abs(accentDustColor.b - targetAccentColor.b) < 0.004
        ) {
          accentDustColor.copy(targetAccentColor);
          accentDirty = false;
        }
      }

      const u = clamp(smoothProgress, 0, 1) * 0.92;
      const camPos = curve.getPoint(u);
      const lookPos = curve.getPoint(Math.min(u + 0.036, 1));
      camera.position.set(
        camPos.x + (prefersReduced ? 0 : sx * 1.25),
        camPos.y - (prefersReduced ? 0 : sy * 0.8),
        camPos.z,
      );
      camera.lookAt(lookPos);

      if (!prefersReduced) {
        camera.rotateZ(clamp(-vel * 0.00008, -0.13, 0.13));
        const nextFov = 55 + clamp(Math.abs(vel) * 0.0055, 0, 16);
        if (Math.abs(camera.fov - nextFov) > 0.15) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
        for (let i = 0; i < frames.length; i += 1) {
          const f = frames[i];
          f.mesh.position.y = f.baseY + Math.sin(t * 0.8 + i) * 0.18;
          f.mesh.rotation.z = f.baseRz + Math.sin(t * 0.5 + i) * 0.03;
        }
      }

      renderer.render(scene, camera);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!prefersReduced && !rafId) {
        lastTime = performance.now();
        lastActivityAt = lastTime;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', onScrollMark, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      if (roRaf) cancelAnimationFrame(roRaf);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScrollMark);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      geometry.dispose();
      speckGeo.dispose();
      speckMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
      for (const entry of textureEntries) {
        entry.texture.dispose();
        entry.material.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
