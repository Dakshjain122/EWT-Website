'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';

/**
 * Edge Blur Marquee Hero by Cycloto (https://cycloto.com), adapted for EWT:
 * - Zero CSS gradients and zero backdrop-filter (uses pure GLSL soft panel + blur
 *   inside the WebGL shader, and solid box-shadow fades in the flat fallback).
 * - Supports live looping muted video cells inside the WebGL atlas via throttled
 *   texSubImage2D updates (pauses offscreen via IntersectionObserver and when
 *   prefers-reduced-motion or `paused` is active).
 * - Supports optional card click hit-testing that inverts the tunnel warp, plus
 *   vertical cover focal point (`focusY`) for crisp portrait framing.
 */

export interface EdgeBlurMarqueeImage {
  src: string;
  alt?: string;
  /** Optional same-origin / CORS looping muted video URL rendered live in this card. */
  videoSrc?: string;
  /** Vertical focal point (0 = top, 0.5 = center, 1 = bottom) for cover cropping. */
  focusY?: number;
}

export interface EdgeBlurMarqueeHeroProps<
  T extends EdgeBlurMarqueeImage = EdgeBlurMarqueeImage,
> {
  /** One list of images/videos, spread across the rows. */
  images?: T[];
  /** Or one list per row (up to 3). Empty rows reuse the first list. Wins over `images`. */
  rowImages?: T[][];
  /** Number of rows, 1-3. */
  rows?: number;
  /** Direction per row. Default: middle row moves against the other two. */
  directions?: Array<'ltr' | 'rtl'>;
  /** Repeat the rows above and below to fill very tall screens. */
  repeatRows?: boolean;
  /** Drift speed in px per second (0 = still). */
  speed?: number;
  /** External pause flag (freezes drift, scroll impulse, and looping videos). */
  paused?: boolean;
  /** Couple row drift + `--ebm-scroll-angle` CSS variable directly to window scroll. */
  scrollSync?: boolean;
  /** Sensitivity multiplier for scroll-coupled row glide (default 0.32). */
  scrollFactor?: number;
  /** Drag or swipe the rows (flick to throw them). */
  draggable?: boolean;
  /** A drag moves the row under the pointer, or all rows together. */
  dragMode?: 'row' | 'all';
  /** Slow the rows to a stop while the pointer is over the hero. */
  hoverPause?: boolean;
  /** Fired when a user clicks/taps a card (without dragging). */
  onCardClick?: (item: T, rowIndex: number, cardIndex: number) => void;

  /** Card size in px (desktop). */
  cardWidth?: number;
  cardHeight?: number;
  /** Card size in px when the hero is under 810px wide. */
  phoneCardWidth?: number;
  phoneCardHeight?: number;
  /** Space between cards in a row, and between rows, in px. */
  cardGap?: number;
  rowGap?: number;
  /** Card corner radius in px. */
  radius?: number;

  /** Width of the clear middle, in % of half the width (0-95). */
  sharp?: number;
  /** How much the rows bend into a tunnel at the sides, in %. */
  curve?: number;
  /** How far the edge cards sink back, in %. */
  depth?: number;
  /** Blur near the edges in px. */
  blur?: number;
  /** How much edge cards flare taller, in %. */
  stretch?: number;
  /** How far edge cards melt outward, in %. */
  smear?: number;
  /** Rainbow colour split in the smear, in %. */
  rainbow?: number;
  /** Gentle ripple in the melted edges, in % (0 = still). */
  wobble?: number;
  /** Fade at the left/right sides and at the top/bottom, in %. */
  sideFade?: number;
  edgeFade?: number;

  /** Soft blurred panel behind the text so it stays readable. */
  backdrop?: boolean;
  backdropShape?: 'rect' | 'oval';
  /** Panel size in % of the hero. */
  backdropWidth?: number;
  backdropHeight?: number;
  /** How soft the panel edges are, in % (0-50). */
  backdropSoftness?: number;
  /** Panel opacity in % and shader blur radius in px. */
  backdropOpacity?: number;
  backdropBlur?: number;

  headline?: string;
  headlineAs?: 'h1' | 'h2' | 'p';
  subheadline?: string;
  buttonText?: string;
  buttonHref?: string;
  buttonNewTab?: boolean;
  contentWidth?: number;
  phoneTextScale?: number;
  children?: React.ReactNode;

  /** Colours. Hex or rgb() supported for shader backdrop blending. */
  background?: string;
  backdropColor?: string;
  headlineColor?: string;
  subheadlineColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;

  className?: string;
  style?: React.CSSProperties;
}

// ---------- small helpers ----------

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function rotate<T>(list: T[], by: number) {
  if (!list.length) return list;
  const k = mod(by, list.length);
  return list.slice(k).concat(list.slice(0, k));
}

function parseColorRgb(color: string): [number, number, number] {
  const c = color.trim();
  const hex = c.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    const raw = hex[1];
    if (raw.length === 3 || raw.length === 4) {
      return [
        parseInt(raw[0] + raw[0], 16) / 255,
        parseInt(raw[1] + raw[1], 16) / 255,
        parseInt(raw[2] + raw[2], 16) / 255,
      ];
    }
    if (raw.length === 6 || raw.length === 8) {
      return [
        parseInt(raw.slice(0, 2), 16) / 255,
        parseInt(raw.slice(2, 4), 16) / 255,
        parseInt(raw.slice(4, 6), 16) / 255,
      ];
    }
  }
  const rgb = c.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgb) {
    return [
      clamp(Number(rgb[1]) / 255, 0, 1),
      clamp(Number(rgb[2]) / 255, 0, 1),
      clamp(Number(rgb[3]) / 255, 0, 1),
    ];
  }
  return [1, 1, 1];
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.04,
      rootMargin: '80px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

function useNearView(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, near]);
  return near;
}

const warned = new Set<string>();
function warnOnce(key: string, msg: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn('[EdgeBlurMarqueeHero] ' + msg);
}

// ---------- WebGL ----------

const VERT = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }';

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;
uniform vec4 uPos; uniform vec4 uCnt; uniform vec4 uOff;
uniform float uRows; uniform float uPitch; uniform float uStep; uniform float uRadius;
uniform float uBlur; uniform float uStretch; uniform float uSmear; uniform float uRainbow;
uniform float uFade; uniform float uFadeY; uniform float uTime; uniform float uWobble;
uniform float uEdge; uniform float uStart; uniform float uDepth; uniform float uCurve; uniform float uRepeat;
uniform float uBdOn; uniform float uBdOval; uniform vec2 uBdSize; uniform float uBdSoft;
uniform float uBdOpacity; uniform float uBdBlur; uniform vec3 uBdColor;
uniform sampler2D uTex;
float pick(vec4 v, float r) { return r < 0.5 ? v.x : (r < 1.5 ? v.y : (r < 2.5 ? v.z : v.w)); }
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 card(vec2 q) {
  vec2 c = uRes * 0.5;
  float dy = q.y - c.y;
  float rr = floor(dy / uPitch + uRows * 0.5);
  if (uRepeat < 0.5 && (rr < 0.0 || rr > uRows - 1.0)) return vec4(0.0);
  float rc = (rr - (uRows - 1.0) * 0.5) * uPitch;
  float r = rr - uRows * floor((rr + 0.5) / uRows);
  float f = (q.x - c.x) / uStep + pick(uPos, r);
  float s = floor(f + 0.5);
  vec2 l = vec2((f - s) * uStep, dy - rc);
  float a = clamp(0.5 - box(l, uCard * 0.5, uRadius), 0.0, 1.0);
  if (a <= 0.0) return vec4(0.0);
  float cnt = max(pick(uCnt, r), 1.0);
  float idx = floor(mod(s + 0.5, cnt)) + pick(uOff, r);
  float col = floor(mod(idx + 0.5, uGrid.x));
  float row = floor((idx + 0.5) / uGrid.x);
  vec2 uv = clamp(l / uCard + 0.5, 0.002, 0.998);
  vec3 rgb = texture2D(uTex, (vec2(col, row) + uv) / uGrid).rgb;
  return vec4(rgb * a, a);
}
vec2 warp(vec2 d, float k, float e) {
  float e2 = e * e;
  float ny = min(abs(d.y) / max(1.0, uRes.y * 0.5), 1.2);
  float z = 1.0 + uDepth * e2 * k;
  float sy = d.y / (z * (1.0 + uStretch * e2 * k * (0.55 + 0.45 * ny)));
  float sx = d.x * (1.0 - uSmear * e2 * k * 0.35) / z;
  sx += uWobble * e * uCard.x * 0.05 * sin(d.y * 6.0 / uCard.y + uTime * 1.3);
  sy += uWobble * e * uCard.y * 0.03 * sin(d.x * 4.0 / uCard.x - uTime * 1.1);
  return uRes * 0.5 + vec2(sx, sy);
}
float bdMask(vec2 d0) {
  vec2 hs = max(uBdSize, vec2(1.0));
  if (uBdOval > 0.5) {
    float dist = length(d0 / hs);
    float inner = max(0.0, 1.0 - uBdSoft * 2.0);
    return 1.0 - smoothstep(inner, 1.0, dist);
  }
  float edgePx = max(1.0, min(hs.x, hs.y) * uBdSoft * 2.0);
  vec2 m = 1.0 - smoothstep(hs - edgePx, hs, abs(d0));
  return m.x * m.y;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 d0 = p - uRes * 0.5;
  float xn = d0.x / uEdge;
  vec2 d = vec2(d0.x, d0.y / (1.0 + uCurve * xn * xn));
  float e = smoothstep(uStart, 1.1, abs(d.x) / uEdge);
  vec4 col;
  if (e < 0.003) {
    col = card(uRes * 0.5 + d);
  } else {
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float aSum = 0.0;
    float dir = d.x < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      float k = 1.0 + (t - 0.5) * uRainbow * 0.9;
      vec2 j = vec2((t - 0.5) * uBlur * e * 2.0 * dir, (fract(t * 7.13) - 0.5) * uBlur * e * 0.7);
      vec4 sm = card(warp(d + j, k, e));
      vec3 w = vec3(1.0 - smoothstep(0.0, 0.55, t), 1.0 - abs(t - 0.5) * 1.8, smoothstep(0.45, 1.0, t));
      w = mix(vec3(1.0), max(w, 0.0), clamp(uRainbow, 0.0, 1.0));
      acc += sm.rgb * w; ws += w; aSum += sm.a;
    }
    col = vec4(acc / max(ws, vec3(0.0001)), aSum / 12.0);
  }
  float fx = p.x / uRes.x;
  float fy = p.y / uRes.y;
  float fd = max(uFade, 0.0001);
  float fe = max(uFadeY, 0.0001);
  col *= smoothstep(0.0, fd, fx) * smoothstep(0.0, fd, 1.0 - fx);
  col *= smoothstep(0.0, fe, fy) * smoothstep(0.0, fe, 1.0 - fy);
  if (uBdOn > 0.5) {
    float m = bdMask(d0);
    if (m > 0.004) {
      if (uBdBlur > 0.5 && e < 0.25) {
        vec2 c0 = uRes * 0.5 + d;
        float r = uBdBlur * (0.45 + 0.55 * m);
        vec4 bl = col * 0.28;
        bl += card(c0 + vec2(r, r)) * 0.18;
        bl += card(c0 + vec2(-r, r)) * 0.18;
        bl += card(c0 + vec2(r, -r)) * 0.18;
        bl += card(c0 + vec2(-r, -r)) * 0.18;
        col = mix(col, bl, clamp(m * 1.25, 0.0, 1.0));
      }
      float ba = m * uBdOpacity;
      col = col * (1.0 - ba) + vec4(uBdColor * ba, ba);
    }
  }
  gl_FragColor = col;
}
`;

const UNIFORMS = [
  'uRes',
  'uCard',
  'uGrid',
  'uPos',
  'uCnt',
  'uOff',
  'uRows',
  'uPitch',
  'uStep',
  'uRadius',
  'uBlur',
  'uStretch',
  'uSmear',
  'uRainbow',
  'uFade',
  'uFadeY',
  'uTime',
  'uWobble',
  'uEdge',
  'uStart',
  'uDepth',
  'uCurve',
  'uRepeat',
  'uBdOn',
  'uBdOval',
  'uBdSize',
  'uBdSoft',
  'uBdOpacity',
  'uBdBlur',
  'uBdColor',
  'uTex',
] as const;

interface GLState {
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
  buf: WebGLBuffer;
  tex: WebGLTexture;
  u: Record<string, WebGLUniformLocation | null>;
  maxTex: number;
}

interface GLParts {
  prog?: WebGLProgram | null;
  vs?: WebGLShader | null;
  fs?: WebGLShader | null;
  buf?: WebGLBuffer | null;
  tex?: WebGLTexture | null;
}

interface VideoAtlasCell {
  x: number;
  y: number;
  cw: number;
  ch: number;
  focusY: number;
  video: HTMLVideoElement;
  lastTime: number;
}

interface BuiltAtlas {
  canvas: HTMLCanvasElement;
  scratchCanvas: HTMLCanvasElement;
  scratchCtx: CanvasRenderingContext2D | null;
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  videoCells: VideoAtlasCell[];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function freeGL(gl: WebGLRenderingContext, parts: GLParts) {
  if (gl.isContextLost()) return;
  gl.useProgram(null);
  if (parts.prog) {
    if (parts.vs) gl.detachShader(parts.prog, parts.vs);
    if (parts.fs) gl.detachShader(parts.prog, parts.fs);
    gl.deleteProgram(parts.prog);
  }
  if (parts.vs) gl.deleteShader(parts.vs);
  if (parts.fs) gl.deleteShader(parts.fs);
  if (parts.buf) gl.deleteBuffer(parts.buf);
  if (parts.tex) gl.deleteTexture(parts.tex);
}

function initGL(canvas: HTMLCanvasElement): GLState | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !prog) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGL(gl, { vs, fs, prog });
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  const tex = gl.createTexture();
  if (!buf || !tex) {
    freeGL(gl, { vs, fs, prog, buf, tex });
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const u: Record<string, WebGLUniformLocation | null> = {};
  UNIFORMS.forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
  const maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048);
  return { gl, prog, vs, fs, buf, tex, u, maxTex };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      warnOnce('img:' + src, 'Image failed to load (check URL/CORS): ' + src);
      resolve(null);
    };
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusY: number,
) {
  const s = Math.max(dw / sw, dh / sh);
  const w = sw * s;
  const h = sh * s;
  const ox = dx + (dw - w) / 2;
  const oy = dy + (dh - h) * clamp(focusY, 0, 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.drawImage(source, ox, oy, w, h);
  ctx.restore();
}

function createLoopVideo(src: string): HTMLVideoElement {
  const video = document.createElement('video');
  video.crossOrigin = 'anonymous';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.preload = 'metadata';
  video.src = src;
  return video;
}

function disposeVideoCells(cells: VideoAtlasCell[]) {
  for (const cell of cells) {
    try {
      cell.video.pause();
      cell.video.removeAttribute('src');
      cell.video.load();
    } catch {
      // Ignore teardown errors from detached media elements.
    }
  }
}

async function buildAtlas(
  items: EdgeBlurMarqueeImage[],
  ratio: number,
  maxTex: number,
): Promise<BuiltAtlas | null> {
  const n = Math.max(1, items.length);
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  let cw = Math.min(540, Math.floor(maxTex / cols));
  let ch = Math.round(cw / ratio);
  if (ch * rows > maxTex) {
    ch = Math.floor(maxTex / rows);
    cw = Math.round(ch * ratio);
  }
  const canvas = document.createElement('canvas');
  canvas.width = cols * cw;
  canvas.height = rows * ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgs = await Promise.all(items.map((item) => loadImage(item.src)));
  const videoCells: VideoAtlasCell[] = [];

  imgs.forEach((img, i) => {
    const item = items[i];
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    const focusY = item.focusY ?? 0.5;
    if (!img || !img.naturalWidth) {
      ctx.fillStyle = '#E5DAC8';
      ctx.fillRect(x, y, cw, ch);
    } else {
      drawCover(ctx, img, img.naturalWidth, img.naturalHeight, x, y, cw, ch, focusY);
    }
    if (item.videoSrc) {
      videoCells.push({
        x,
        y,
        cw,
        ch,
        focusY,
        video: createLoopVideo(item.videoSrc),
        lastTime: -1,
      });
    }
  });

  const scratchCanvas = document.createElement('canvas');
  scratchCanvas.width = cw;
  scratchCanvas.height = ch;
  const scratchCtx = scratchCanvas.getContext('2d');

  return { canvas, scratchCanvas, scratchCtx, cols, rows, cw, ch, videoCells };
}

// ---------- component ----------

export function EdgeBlurMarqueeHero<T extends EdgeBlurMarqueeImage = EdgeBlurMarqueeImage>({
  images = [],
  rowImages,
  rows = 3,
  directions = ['ltr', 'rtl', 'ltr'],
  repeatRows = false,
  speed = 36,
  paused = false,
  scrollSync = false,
  scrollFactor = 0.32,
  draggable = true,
  dragMode = 'row',
  hoverPause = false,
  onCardClick,
  cardWidth = 360,
  cardHeight = 270,
  phoneCardWidth = 170,
  phoneCardHeight = 130,
  cardGap = 28,
  rowGap = 28,
  radius = 22,
  sharp = 52,
  curve = 90,
  depth = 70,
  blur = 18,
  stretch = 140,
  smear = 55,
  rainbow = 75,
  wobble = 20,
  sideFade = 4,
  edgeFade = 6,
  backdrop = true,
  backdropShape = 'rect',
  backdropWidth = 56,
  backdropHeight = 62,
  backdropSoftness = 20,
  backdropOpacity = 92,
  backdropBlur = 10,
  headline = 'Motion that melts at the edges',
  headlineAs = 'h1',
  subheadline = 'Three endless rows of pictures, each drifting its own way. Grab any row and drag it.',
  buttonText = 'Start building',
  buttonHref,
  buttonNewTab = false,
  contentWidth = 640,
  phoneTextScale = 60,
  children,
  background = '#FFFFFF',
  backdropColor,
  headlineColor = '#0E0F12',
  subheadlineColor = '#4A4D55',
  buttonColor = '#0E0F12',
  buttonTextColor = '#FFFFFF',
  className = '',
  style,
}: EdgeBlurMarqueeHeroProps<T>) {
  const reduceMotion = useReducedMotion();
  const hintId = 'ebm-hint-' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const rowCount = clamp(Math.round(rows || 3), 1, 3);

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inView = useInView(rootRef);
  const nearView = useNearView(rootRef);

  const clean = (list?: T[]) => (list || []).filter((p): p is T => Boolean(p && p.src));
  const perRow = (rowImages || []).map(clean);
  const firstList = perRow.find((l) => l.length) || clean(images);
  const rowLists: T[][] = [];
  for (let r = 0; r < rowCount; r++) {
    if (perRow[r] && perRow[r].length) rowLists.push(perRow[r]);
    else rowLists.push(rotate(firstList, Math.ceil((firstList.length * r) / rowCount)));
  }
  const hasImages = firstList.length > 0;
  const counts = rowLists.map((l) => l.length);
  const offsets: number[] = [];
  const allItems: T[] = [];
  rowLists.forEach((l) => {
    offsets.push(allItems.length);
    for (const item of l) allItems.push(item);
  });
  const mediaKey = allItems
    .map((p) => `${p.src}#${p.videoSrc ?? ''}#${p.focusY ?? 0.5}`)
    .join('|');

  const rowListsRef = useRef(rowLists);
  rowListsRef.current = rowLists;
  const onCardClickRef = useRef(onCardClick);
  onCardClickRef.current = onCardClick;

  // ---- Size ----
  const [size, setSize] = useState({ w: 1200, h: 720 });
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height });
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const small = size.w < 810;
  const gapY = small ? Math.round(rowGap * 0.6) : rowGap;
  const gapX = small ? Math.round(cardGap * 0.6) : cardGap;
  const cardW = Math.max(24, small ? phoneCardWidth : cardWidth);
  const cardH = Math.max(24, small ? phoneCardHeight : cardHeight);
  const pitch = cardH + gapY;
  const safeRatio = Math.round(clamp(cardW / cardH, 0.2, 5) * 50) / 50;
  const step = cardW + gapX;
  const edgeSpan = Math.max(size.w / 2, 300);

  // ---- Motion state ----
  const posRef = useRef([0.2, 0.6, 0.35, 0]);
  const velRef = useRef([0, 0, 0, 0]);
  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const sealSpinRef = useRef(0);
  const hoveredRef = useRef(false);
  const dragRef = useRef({
    active: false,
    rows: [] as number[],
    x: 0,
    y: 0,
    moved: false,
    starts: [] as number[],
    lastX: 0,
    lastT: 0,
    v: 0,
  });
  const [dragging, setDragging] = useState(false);

  const [glOk, setGlOk] = useState<boolean | null>(null);
  const glRef = useRef<GLState | null>(null);
  const atlasRef = useRef<BuiltAtlas | null>(null);
  const dirty = useRef(true);
  const kickRef = useRef<(() => void) | null>(null);
  const flatRow0 = useRef<HTMLDivElement>(null);
  const flatRow1 = useRef<HTMLDivElement>(null);
  const flatRow2 = useRef<HTMLDivElement>(null);
  const flatRowRefs = [flatRow0, flatRow1, flatRow2];
  const flat = glOk === false;

  useEffect(() => {
    if (!nearView) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = initGL(canvas);
    glRef.current = state;
    setGlOk(Boolean(state));
    if (!state) {
      warnOnce('nogl', 'WebGL is not available, showing flat marquee fallback.');
      return;
    }
    const onLost = (e: Event) => {
      e.preventDefault();
      glRef.current = null;
      setGlOk(false);
    };
    canvas.addEventListener('webglcontextlost', onLost);
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost);
      if (atlasRef.current) {
        disposeVideoCells(atlasRef.current.videoCells);
        atlasRef.current = null;
      }
      freeGL(state.gl, state);
      glRef.current = null;
    };
  }, [nearView]);

  // Build (or rebuild) the atlas canvas & video elements only once near viewport
  useEffect(() => {
    const state = glRef.current;
    if (!nearView || !glOk || !state || !allItems.length) return;
    let cancelled = false;
    let built: BuiltAtlas | null = null;
    buildAtlas(allItems, safeRatio, state.maxTex).then((atlas) => {
      if (cancelled || !atlas || !glRef.current) {
        if (atlas) disposeVideoCells(atlas.videoCells);
        return;
      }
      const gl = state.gl;
      gl.bindTexture(gl.TEXTURE_2D, state.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
      } catch (err) {
        disposeVideoCells(atlas.videoCells);
        warnOnce('upload:' + mediaKey, 'Media not CORS-enabled, switching to flat fallback. ' + String(err));
        setGlOk(false);
        return;
      }
      if (atlasRef.current) disposeVideoCells(atlasRef.current.videoCells);
      built = atlas;
      atlasRef.current = atlas;
      if (paramsRef.current.playVideos) {
        for (const cell of atlas.videoCells) {
          cell.video.preload = 'auto';
          cell.video.play().catch(() => {});
        }
      }
      dirty.current = true;
      if (kickRef.current) kickRef.current();
    });
    return () => {
      cancelled = true;
      if (built && atlasRef.current === built) {
        disposeVideoCells(built.videoCells);
        atlasRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nearView, glOk, mediaKey, safeRatio]);

  // Play or pause atlas videos based on visibility, reduced motion, and `paused`
  const shouldPlayVideos = inView && !paused && !reduceMotion;
  useEffect(() => {
    const atlas = atlasRef.current;
    if (!atlas) return;
    for (const cell of atlas.videoCells) {
      if (shouldPlayVideos) {
        cell.video.preload = 'auto';
        cell.video.play().catch(() => {});
      } else {
        cell.video.pause();
      }
    }
  }, [shouldPlayVideos, mediaKey, glOk]);

  const dpr =
    typeof window !== 'undefined'
      ? window.innerWidth < 768
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.5)
      : 1;
  const bdRgb = parseColorRgb(backdropColor || background);
  const effectiveSpeed = reduceMotion || paused ? 0 : speed;
  const effectiveWobble = reduceMotion || paused ? 0 : wobble;
  const panelW = small ? Math.max(backdropWidth, 90) : backdropWidth;

  const params = {
    w: size.w,
    h: size.h,
    cardW,
    cardH,
    step,
    pitch,
    radius,
    rowCount,
    counts,
    offsets,
    dirs: directions,
    speed: effectiveSpeed,
    scrollSync: scrollSync && !reduceMotion && !paused,
    scrollFactor,
    hoverPause,
    wobble: effectiveWobble,
    edgeSpan,
    repeatRows,
    sharp,
    curve,
    depth,
    blur,
    stretch,
    smear,
    rainbow,
    sideFade,
    edgeFade,
    backdrop,
    backdropOval: backdropShape === 'oval',
    panelW,
    panelH: backdropHeight,
    backdropSoftness,
    backdropOpacity,
    backdropBlur,
    bdRgb,
    playVideos: shouldPlayVideos,
  };
  const paramsRef = useRef(params);
  paramsRef.current = params;
  useEffect(() => {
    dirty.current = true;
    if (kickRef.current) kickRef.current();
  });

  // Track window scroll for scroll-coupled row drift and `--ebm-scroll-angle` seal rotation
  useEffect(() => {
    if (!scrollSync || reduceMotion || paused || typeof window === 'undefined') return;
    lastScrollYRef.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      lastScrollYRef.current = y;
      // Clamp extreme jump deltas (e.g. anchor jumps) so rows glide smoothly
      scrollTargetRef.current += clamp(dy, -220, 220);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollSync, reduceMotion, paused]);

  // Main animation frame loop
  useEffect(() => {
    if (glOk === null) return;
    let raf = 0;
    let alive = true;
    let last = 0;
    let lastVideoUpload = 0;
    let videoUploadDisabled = false;

    const uploadVideoFrames = (time: number) => {
      if (videoUploadDisabled) return false;
      const pr = paramsRef.current;
      if (!pr.playVideos) return false;
      if (time - lastVideoUpload < 42) return false;
      const state = glRef.current;
      const atlas = atlasRef.current;
      if (!state || !atlas || !atlas.scratchCtx || !atlas.videoCells.length) return false;

      const { gl } = state;
      let updated = false;
      for (const cell of atlas.videoCells) {
        const v = cell.video;
        if (v.paused && pr.playVideos) {
          v.play().catch(() => {});
          continue;
        }
        if (v.readyState < 2 || !v.videoWidth || !v.videoHeight) continue;
        if (v.currentTime === cell.lastTime) continue;

        drawCover(
          atlas.scratchCtx,
          v,
          v.videoWidth,
          v.videoHeight,
          0,
          0,
          cell.cw,
          cell.ch,
          cell.focusY,
        );
        try {
          gl.bindTexture(gl.TEXTURE_2D, state.tex);
          gl.texSubImage2D(
            gl.TEXTURE_2D,
            0,
            cell.x,
            cell.y,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            atlas.scratchCanvas,
          );
          cell.lastTime = v.currentTime;
          updated = true;
        } catch {
          videoUploadDisabled = true;
          break;
        }
      }
      if (updated) lastVideoUpload = time;
      return updated;
    };

    const draw = (time: number) => {
      const pr = paramsRef.current;
      const pos = posRef.current;
      if (glOk === false) {
        for (let r = 0; r < pr.rowCount; r++) {
          const el = flatRowRefs[r].current;
          const n = pr.counts[r] || 1;
          if (!el) continue;
          const c0 = Math.ceil(pr.w / (2 * n * pr.step)) + 1;
          const t = pr.w / 2 - pr.cardW / 2 - (mod(pos[r], n) + c0 * n) * pr.step;
          el.style.transform = `translateX(${t.toFixed(2)}px)`;
        }
        return true;
      }
      const state = glRef.current;
      const atlas = atlasRef.current;
      const canvas = canvasRef.current;
      if (!state || !atlas || !canvas) return false;
      const W = Math.max(1, Math.round(pr.w * dpr));
      const H = Math.max(1, Math.round(pr.h * dpr));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      const { gl, u } = state;
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uRes, W, H);
      gl.uniform2f(u.uCard, pr.cardW * dpr, pr.cardH * dpr);
      gl.uniform2f(u.uGrid, atlas.cols, atlas.rows);
      gl.uniform4f(u.uPos, pos[0], pos[1], pos[2], pos[3]);
      gl.uniform4f(u.uCnt, pr.counts[0] || 1, pr.counts[1] || 1, pr.counts[2] || 1, 1);
      gl.uniform4f(u.uOff, pr.offsets[0] || 0, pr.offsets[1] || 0, pr.offsets[2] || 0, 0);
      gl.uniform1f(u.uRows, pr.rowCount);
      gl.uniform1f(u.uPitch, pr.pitch * dpr);
      gl.uniform1f(u.uStep, pr.step * dpr);
      gl.uniform1f(u.uRadius, Math.min(pr.radius, pr.cardW / 2, pr.cardH / 2) * dpr);
      gl.uniform1f(u.uBlur, pr.blur * dpr);
      gl.uniform1f(u.uStretch, pr.stretch / 100);
      gl.uniform1f(u.uDepth, pr.depth / 100);
      gl.uniform1f(u.uCurve, pr.curve / 100);
      gl.uniform1f(u.uRepeat, pr.repeatRows ? 1 : 0);
      gl.uniform1f(u.uSmear, pr.smear / 100);
      gl.uniform1f(u.uRainbow, pr.rainbow / 100);
      gl.uniform1f(u.uFade, pr.sideFade / 100);
      gl.uniform1f(u.uFadeY, pr.edgeFade / 100);
      gl.uniform1f(u.uTime, time / 1000);
      gl.uniform1f(u.uWobble, pr.wobble / 100);
      gl.uniform1f(u.uEdge, pr.edgeSpan * dpr);
      gl.uniform1f(u.uStart, clamp(pr.sharp / 100, 0, 0.95));
      gl.uniform1f(u.uBdOn, pr.backdrop ? 1 : 0);
      gl.uniform1f(u.uBdOval, pr.backdropOval ? 1 : 0);
      gl.uniform2f(
        u.uBdSize,
        (W * clamp(pr.panelW, 5, 100)) / 200,
        (H * clamp(pr.panelH, 5, 100)) / 200,
      );
      gl.uniform1f(u.uBdSoft, clamp(pr.backdropSoftness, 0, 50) / 100);
      gl.uniform1f(u.uBdOpacity, clamp(pr.backdropOpacity, 0, 100) / 100);
      gl.uniform1f(u.uBdBlur, Math.max(0, pr.backdropBlur) * dpr);
      gl.uniform3f(u.uBdColor, pr.bdRgb[0], pr.bdRgb[1], pr.bdRgb[2]);
      gl.uniform1i(u.uTex, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    };

    const advance = (time: number) => {
      const pr = paramsRef.current;
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      const pos = posRef.current;
      const vel = velRef.current;
      const drag = dragRef.current;
      const ease = 1 - Math.exp(-dt * 2.5);
      let moved = false;

      // Scroll-linked glide + continuous rotation angle exposed as CSS variable
      const scrollDiff = scrollTargetRef.current - scrollCurrentRef.current;
      let scrollStepPx = 0;
      if (Math.abs(scrollDiff) > 0.05) {
        scrollStepPx = scrollDiff * (1 - Math.exp(-dt * 7.5));
        scrollCurrentRef.current += scrollStepPx;
        moved = true;
      }
      if (pr.scrollSync && rootRef.current) {
        sealSpinRef.current =
          (sealSpinRef.current + dt * 11 + scrollStepPx * 0.16) % 360;
        rootRef.current.style.setProperty(
          '--ebm-scroll-angle',
          `${sealSpinRef.current.toFixed(2)}deg`,
        );
      }

      const scrollCards = (scrollStepPx * pr.scrollFactor) / Math.max(1, pr.step);
      for (let r = 0; r < pr.rowCount; r++) {
        if (drag.active && drag.rows.indexOf(r) >= 0) continue;
        const sign = pr.dirs[r] === 'rtl' ? 1 : -1;
        const isPaused = pr.hoverPause && hoveredRef.current;
        const target = isPaused ? 0 : (sign * pr.speed) / Math.max(1, pr.step);
        vel[r] += (target - vel[r]) * ease;
        if (Math.abs(vel[r]) > 0.00001 || Math.abs(scrollCards) > 0.00001) {
          pos[r] += vel[r] * dt - sign * scrollCards;
          moved = true;
        }
      }
      return moved || drag.active;
    };

    const loop = (time: number) => {
      if (!alive) return;
      const moved = advance(time);
      const videoUpdated = uploadVideoFrames(time);
      if (moved || videoUpdated || dirty.current || paramsRef.current.wobble > 0) {
        if (draw(time)) dirty.current = false;
      }
      raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (inView) return;
      cancelAnimationFrame(raf);
      const once = () => {
        if (!alive) return;
        if (draw(performance.now())) dirty.current = false;
        else raf = requestAnimationFrame(once);
      };
      raf = requestAnimationFrame(once);
    };
    kickRef.current = kick;
    if (inView) raf = requestAnimationFrame(loop);
    else kick();
    return () => {
      alive = false;
      kickRef.current = null;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glOk, inView, dpr]);

  // ---- Hit-testing & Drag / swipe ----
  const rowAt = (clientY: number) => {
    const el = rootRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const y = clientY - rect.top - rect.height / 2;
    const rr = Math.floor(y / pitch + rowCount / 2);
    return repeatRows ? mod(rr, rowCount) : clamp(rr, 0, rowCount - 1);
  };

  const hitTestCard = (clientX: number, clientY: number) => {
    const el = rootRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const d0x = clientX - rect.left - rect.width / 2;
    const d0y = clientY - rect.top - rect.height / 2;
    const xn = d0x / edgeSpan;
    const dy = d0y / (1 + (curve / 100) * xn * xn);
    const rr = Math.floor(dy / pitch + rowCount / 2);
    if (!repeatRows && (rr < 0 || rr > rowCount - 1)) return null;
    const rc = (rr - (rowCount - 1) / 2) * pitch;
    if (Math.abs(dy - rc) > cardH / 2) return null;
    const r = mod(rr, rowCount);
    const f = d0x / step + posRef.current[r];
    const s = Math.floor(f + 0.5);
    if (Math.abs((f - s) * step) > cardW / 2) return null;
    const list = rowListsRef.current[r];
    if (!list || !list.length) return null;
    const idx = mod(s, list.length);
    return { item: list[idx], rowIndex: r, cardIndex: idx };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('a,button,input,textarea,select')) return;
    const picked =
      dragMode === 'all' ? Array.from({ length: rowCount }, (_, i) => i) : [rowAt(e.clientY)];
    dragRef.current = {
      active: true,
      rows: picked,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      starts: posRef.current.slice(),
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) {
      d.moved = true;
    }
    const now = performance.now();
    d.v = d.v * 0.4 + ((e.clientX - d.lastX) / Math.max(1, now - d.lastT)) * 0.6;
    d.lastX = e.clientX;
    d.lastT = now;
    d.rows.forEach((r) => {
      posRef.current[r] = d.starts[r] - (e.clientX - d.x) / step;
    });
    dirty.current = true;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const wasClick = !d.moved;
    const fling = clamp((-d.v * 1000) / step, -25, 25);
    const stale = performance.now() - d.lastT > 80;
    d.rows.forEach((r) => {
      velRef.current[r] = wasClick || stale ? 0 : fling;
    });
    d.active = false;
    setDragging(false);
    if (wasClick && onCardClickRef.current) {
      const hit = hitTestCard(e.clientX, e.clientY);
      if (hit) onCardClickRef.current(hit.item, hit.rowIndex, hit.cardIndex);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const push = e.key === 'ArrowRight' ? 4 : -4;
    for (let r = 0; r < rowCount; r++) velRef.current[r] += push;
  };

  // ---- Text / fallback styling ----
  const scale = small ? clamp(phoneTextScale, 20, 100) / 100 : 1;
  const HeadTag = headlineAs;
  const hint =
    'Use the Left and Right arrow keys to push the rows of images in that direction.' +
    (draggable ? ' With a mouse or touch, drag a row sideways to move it.' : '');

  const panelBg = backdropColor || background;
  const unique: T[] = [];
  rowLists.forEach((l) =>
    l.forEach((p) => {
      if (p.alt && !unique.some((x) => x.alt === p.alt) && unique.length < 30) unique.push(p);
    }),
  );
  const showText = !children && (headline || subheadline || buttonText);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="image and video marquee"
      aria-label={headline || 'Event media marquee'}
      aria-describedby={hintId}
      aria-keyshortcuts="ArrowLeft ArrowRight"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => (hoveredRef.current = true)}
      onMouseLeave={() => (hoveredRef.current = false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={
        'relative h-full w-full select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ' +
        className
      }
      style={{
        background,
        touchAction: draggable ? 'pan-y' : 'auto',
        cursor: draggable ? (dragging ? 'grabbing' : 'grab') : 'default',
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ display: flat ? 'none' : 'block' }}
      />

      {/* Flat fallback when WebGL is unavailable (zero CSS gradients, zero backdrop-filter) */}
      {flat && hasImages && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {rowLists.map((list, r) => {
            const n = list.length || 1;
            const c0 = Math.ceil(size.w / (2 * n * step)) + 1;
            const copies = c0 * 2 + 1;
            const rc = (r - (rowCount - 1) / 2) * pitch;
            const tx = size.w / 2 - cardW / 2 - (mod(posRef.current[r], n) + c0 * n) * step;
            const items: React.ReactNode[] = [];
            for (let c = 0; c < copies; c++)
              list.forEach((p, i) => {
                const j = c * n + i;
                const posY = `${Math.round(clamp(p.focusY ?? 0.5, 0, 1) * 100)}%`;
                if (p.videoSrc && shouldPlayVideos) {
                  items.push(
                    <video
                      key={j}
                      src={p.videoSrc}
                      poster={p.src}
                      muted
                      autoPlay
                      loop
                      playsInline
                      preload="metadata"
                      className="absolute top-0 max-w-none object-cover"
                      style={{
                        left: j * step,
                        width: cardW,
                        height: cardH,
                        borderRadius: radius,
                        objectPosition: `50% ${posY}`,
                      }}
                    />,
                  );
                } else {
                  items.push(
                    <img
                      key={j}
                      src={p.src}
                      alt=""
                      draggable={false}
                      decoding="async"
                      loading="lazy"
                      className="absolute top-0 max-w-none object-cover"
                      style={{
                        left: j * step,
                        width: cardW,
                        height: cardH,
                        borderRadius: radius,
                        objectPosition: `50% ${posY}`,
                      }}
                    />,
                  );
                }
              });
            return (
              <div
                key={r}
                ref={flatRowRefs[r]}
                className="pointer-events-none absolute left-0"
                style={{
                  top: size.h / 2 + rc - cardH / 2,
                  height: cardH,
                  width: 1,
                  transform: `translateX(${tx.toFixed(2)}px)`,
                }}
              >
                {items}
              </div>
            );
          })}
          {/* Solid inset edge vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: `inset 56px 0 48px -18px ${background}, inset -56px 0 48px -18px ${background}, inset 0 36px 32px -16px ${background}, inset 0 -36px 32px -16px ${background}`,
            }}
          />
          {backdrop && backdropOpacity > 0 && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                width: `${clamp(panelW, 5, 100)}%`,
                height: `${clamp(backdropHeight, 5, 100)}%`,
                background: panelBg,
                opacity: clamp(backdropOpacity, 0, 100) / 100,
                borderRadius: backdropShape === 'oval' ? '9999px' : '40px',
                boxShadow: `0 0 64px 48px ${panelBg}`,
              }}
            />
          )}
        </div>
      )}

      {/* Centered content */}
      {(showText || children) && (
        <div
          className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
          style={{ padding: small ? 18 : 32 }}
        >
          <div
            className="flex w-full flex-col items-center gap-4 text-center"
            style={{ maxWidth: contentWidth }}
          >
            {children ? (
              <div className="pointer-events-auto w-full">{children}</div>
            ) : (
              <>
                {headline ? (
                  <HeadTag
                    className="m-0 font-semibold leading-none tracking-[-0.04em] text-balance"
                    style={{ fontSize: 64 * scale, color: headlineColor }}
                  >
                    {headline}
                  </HeadTag>
                ) : null}
                {subheadline ? (
                  <p
                    className="m-0 max-w-[90%] leading-relaxed text-pretty"
                    style={{ fontSize: small ? 16 : 18, color: subheadlineColor }}
                  >
                    {subheadline}
                  </p>
                ) : null}
                {buttonText ? (
                  <a
                    href={buttonHref || '#'}
                    target={buttonHref && buttonNewTab ? '_blank' : undefined}
                    rel={buttonHref && buttonNewTab ? 'noopener noreferrer' : undefined}
                    onClick={buttonHref ? undefined : (e) => e.preventDefault()}
                    className={
                      'pointer-events-auto mt-2 inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium no-underline transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ' +
                      (small ? 'px-5 py-3 text-sm' : 'px-6 py-3.5 text-base')
                    }
                    style={{ background: buttonColor, color: buttonTextColor }}
                  >
                    {buttonText}
                  </a>
                ) : null}
              </>
            )}
          </div>
        </div>
      )}

      <p id={hintId} className="sr-only">
        {hint}
      </p>

      {unique.length > 0 && (
        <ul className="sr-only" aria-label="Media in the marquee">
          {unique.map((p, i) => (
            <li key={i}>{p.alt}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default EdgeBlurMarqueeHero;
