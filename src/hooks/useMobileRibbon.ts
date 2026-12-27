import { useEffect, type RefObject } from 'react';

export interface Ribbon3DOptions {
  /** Selector for each card slot inside the scrollable rail. */
  itemSelector: string;
  /** Optional selector inside each card slot for horizontal parallax drift (e.g. hollow outline code). */
  parallaxSelector?: string;
  /** Horizontal parallax multiplier in pixels. */
  parallaxPx?: number;
  /** Parabolic vertical dip in pixels at viewport edges. */
  arcY?: number;
  /** Z-depth pushback in pixels at viewport edges (negative recedes away). */
  depthZ?: number;
  /** Y-axis rotation in degrees at viewport edges. */
  tiltY?: number;
  /** Z-axis tilt in degrees at viewport edges. */
  tiltZ?: number;
  /** Extra scale boost for the centered card. */
  centerScale?: number;
  /** Apply only below this viewport width (e.g. 1024 for mobile/tablet rails). Pass Infinity for all sizes. */
  maxWidth?: number;
  /** Optional dependency toggle for conditionally mounted rails (e.g. !isDesktop). */
  enabled?: boolean;
}

/**
 * Attaches smooth GPU-composited 3D perspective carousel physics (arc Y, depth Z,
 * rotateY/rotateZ, center focus lift, optional inner parallax) to any horizontal snap rail.
 * Respects prefers-reduced-motion and cleans up all transforms on unmount/resize.
 */
export function useMobileRibbon3D(
  railRef: RefObject<HTMLElement | null>,
  opts: Ribbon3DOptions,
): void {
  const {
    itemSelector,
    parallaxSelector,
    parallaxPx = 22,
    arcY = 18,
    depthZ = 28,
    tiltY = 11,
    tiltZ = 3.2,
    centerScale = 0.035,
    maxWidth = 1024,
    enabled = true,
  } = opts;

  useEffect(() => {
    if (!enabled) return;
    const rail = railRef.current;
    if (!rail) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const items = Array.from(rail.querySelectorAll<HTMLElement>(itemSelector));
    if (items.length === 0) return;

    let raf = 0;
    let active = false;

    const clearAll = () => {
      items.forEach((el) => {
        el.style.transform = '';
        if (parallaxSelector) {
          const inner = el.querySelector<HTMLElement>(parallaxSelector);
          if (inner) inner.style.transform = '';
        }
      });
    };

    const render = () => {
      raf = 0;
      if (window.innerWidth >= maxWidth) {
        if (active) {
          clearAll();
          active = false;
        }
        return;
      }
      active = true;
      const vw = Math.max(320, window.innerWidth);
      const half = vw / 2;

      items.forEach((el) => {
        const r = el.getBoundingClientRect();
        // Skip cards far off-screen to keep 120fps headroom on budget phones
        if (r.right < -vw || r.left > vw * 2) return;
        const center = r.left + r.width / 2;
        const norm = Math.max(-1.4, Math.min(1.4, (center - half) / half));
        const abs = Math.abs(norm);

        const y = arcY * abs * abs;
        const z = -depthZ * Math.min(1.2, abs * abs) + depthZ * 0.35;
        const ry = -norm * tiltY;
        const rz = norm * tiltZ;
        const scale = 1 + centerScale * Math.max(0, 1 - abs * 1.15);

        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        if (parallaxSelector) {
          const inner = el.querySelector<HTMLElement>(parallaxSelector);
          if (inner) {
            inner.style.transform = `translate3d(${(norm * -parallaxPx).toFixed(2)}px, 0, 0)`;
          }
        }
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    // Initial pass + listeners for both horizontal flick and vertical scroll
    render();
    rail.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      rail.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      clearAll();
    };
  }, [railRef, itemSelector, parallaxSelector, parallaxPx, arcY, depthZ, tiltY, tiltZ, centerScale, maxWidth, enabled]);
}
