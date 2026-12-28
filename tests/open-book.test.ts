import { describe, expect, it, vi } from 'vitest';
import { getSafePublicImage, safeParseJson } from '../src/lib/utils';
import { applySnapshot, loadDraft, resetSnapshot } from '../src/lib/snapshot-loader';
import { FALLBACK_SNAPSHOT } from '../src/data/snapshot';

describe('consent-gated image whitelist', () => {
  it('allows verified real Epiphany assets', () => {
    expect(getSafePublicImage('/images/hero-editorial.webp')).toBe('/images/hero-editorial.webp');
    expect(getSafePublicImage('/images/p30_x2814.webp')).toBe('/images/p30_x2814.webp');
    expect(getSafePublicImage('/images/epiphany_cover.webp')).toBe('/images/epiphany_cover.webp');
    expect(getSafePublicImage('/images/p28_x2806.webp')).toBe('/images/p28_x2806.webp');
    expect(getSafePublicImage('/images/p35_x2858.webp')).toBe('/images/p35_x2858.webp');
    expect(getSafePublicImage('/images/p35_x2859.webp')).toBe('/images/p35_x2859.webp');
    expect(getSafePublicImage('/images/p38_swachhata_1.webp')).toBe('/images/p38_swachhata_1.webp');
    expect(getSafePublicImage('/images/p38_swachhata_2.webp')).toBe('/images/p38_swachhata_2.webp');
    expect(getSafePublicImage('/images/p39_x2888.webp')).toBe('/images/p39_x2888.webp');
    expect(getSafePublicImage('/images/portraits/p46_x2911.webp')).toBe('/images/portraits/p46_x2911.webp');
  });

  it('blocks blank textures, clipart scraps, and missing paths', () => {
    const blocked = [
      '/images/p03_x2708.webp',
      '/images/p35_x2854.webp',
      '/images/p38_x2875.webp',
      '/images/p39_x2882.webp',
      '/images/p31_x2821.webp',
      '/images/p32_x2839.webp',
      '/images/p37_x2871.webp',
      '/images/p39_x2884.webp',
      '/images/p39_x2886.webp',
      '/images/does-not-exist.webp',
    ];
    for (const path of blocked) {
      expect(getSafePublicImage(path)).toBeNull();
    }
  });

  it('handles null and empty paths', () => {
    expect(getSafePublicImage(null)).toBeNull();
    expect(getSafePublicImage(undefined)).toBeNull();
    expect(getSafePublicImage('')).toBeNull();
  });

  it('allows admin-uploaded WebP data URLs but blocks other data schemes', () => {
    const webp = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4';
    expect(getSafePublicImage(webp)).toBe(webp);
    expect(getSafePublicImage('data:image/svg+xml;base64,PHN2Zz4=')).toBeNull();
    expect(getSafePublicImage('data:text/html;base64,PGgxPg==')).toBeNull();
  });
});

describe('safe storage parsing', () => {
  it('returns the fallback on invalid JSON', () => {
    expect(safeParseJson('{broken', { ok: false })).toEqual({ ok: false });
  });

  it('returns parsed data on valid JSON', () => {
    expect(safeParseJson('{"ok":true}', { ok: false })).toEqual({ ok: true });
  });

  it('does not throw when storage access is blocked', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('blocked');
      },
    });
    expect(() => getSafePublicImage('/images/hero-editorial.webp')).not.toThrow();
    vi.unstubAllGlobals();
  });
});

describe('admin draft snapshot', () => {
  it('validates, persists edits, and resets back to the published snapshot', async () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
      },
    });
    try {
      expect(loadDraft()).toBeNull();
      const edited = {
        ...FALLBACK_SNAPSHOT,
        site: { ...FALLBACK_SNAPSHOT.site, tagline: 'Edited tagline' },
      };
      expect(applySnapshot(edited)).toEqual({ ok: true });
      expect(loadDraft()?.site.tagline).toBe('Edited tagline');
      expect(applySnapshot({ broken: true }).ok).toBe(false);
      const fresh = await resetSnapshot();
      expect(loadDraft()).toBeNull();
      expect(fresh.site.tagline).toBe(FALLBACK_SNAPSHOT.site.tagline);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
