import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface IcsEventInput {
  title: string;
  isoDate: string | null;
  location: string;
  description: string;
}

export function downloadIcsFile(event: IcsEventInput): void {
  const cleanDate = event.isoDate ? event.isoDate.replace(/-/g, '') : '20261024';
  const uid = `${cleanDate}-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@tcetewt`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TCET-EWT//The Open Book//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${cleanDate}T090000Z`,
    `DTSTART;VALUE=DATE:${cleanDate}`,
    `SUMMARY:${event.title} (TCET-EWT)`,
    `LOCATION:${event.location}`,
    `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `ewt-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function isInstagramWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Instagram/i.test(navigator.userAgent);
}

/**
 * Checks whether an image path is explicitly safe and exists in our verified public bank.
 * Blocks blank paper textures, clipart scraps, and non-existent paths.
 */
const VERIFIED_SAFE_IMAGES = new Set<string>([
  '/images/brand/tcet-logo.png',
  '/images/brand/ewt-logo.png',
  '/images/hero.webp',
  '/images/hero-editorial.webp',
  '/images/avatar.jpg',
  '/images/epiphany_cover.png',
  '/images/epiphany_cover.webp',
  '/images/p28_x2806.webp',
  '/images/p30_x2814.webp',
  '/images/p30_x2815.webp',
  '/images/p31_x2827.webp',
  '/images/p33_x2847.webp',
  '/images/p33_x2848.webp',
  '/images/p34_x2850.webp',
  '/images/p34_x2851.webp',
  '/images/p35_x2858.webp',
  '/images/p35_x2859.webp',
  '/images/p36_x2868.webp',
  '/images/p36_x2869.webp',
  '/images/p36_x2870.webp',
  '/images/p37_x2873.webp',
  '/images/p38_swachhata_1.webp',
  '/images/p38_swachhata_2.webp',
  '/images/p39_x2888.webp',
  '/images/p40_x2892.webp',
  '/images/p41_x2896.webp',
  '/images/p42_x2900.webp',
  '/images/p43_x2901.webp',
  '/images/p45_x2905.webp',
  '/images/p46_x2911.webp',
  '/images/p46_x2913.webp',
  '/images/p46_x2914.webp',
  '/images/portraits/p46_x2911.webp',
  '/images/portraits/p46_x2913.webp',
  '/images/portraits/p46_x2914.webp',
  '/images/p06_x2742.webp',
  '/images/team/faculty-lochan-jolly.webp',
  '/images/team/faculty-nidhi-tiwari.webp',
  '/images/team/faculty-mahesh-biradar.webp',
  '/images/team/faculty-ela-agarkar.webp',
  '/images/team/faculty-b-k-mishra.webp',
  '/images/team/mgr-soumili-das.webp',
  '/images/team/mgr-harsh-singh.webp',
  '/images/team/mgr-vaishnavi-pathak.webp',
  '/images/team/mgr-daksh-jain.webp',
  '/images/team/mgr-rudra-mishra.webp',
  '/images/team/mgr-bhumi-sodagara.webp',
  '/images/team/lead-kirti-yadav.webp',
  '/images/team/lead-naveen-suthar.webp',
  '/images/team/lead-simran-chauhan.webp',
  '/images/team/lead-sneha-chaudhary.webp',
  '/images/team/lead-ansh-nakade.webp',
  '/images/team/lead-shubham-tivarekar.webp',
  '/images/team/lead-shruti-nale.webp',
  '/images/team/lead-aryan-gupta.webp',
  '/images/team/lead-diya-dinesh.webp',
  '/images/team/lead-pragya-tripathi.webp',
]);

export function getVerifiedImagePaths(): string[] {
  return [...VERIFIED_SAFE_IMAGES];
}

export function getSafePublicImage(path: string | null | undefined): string | null {
  if (!path) return null;
  if (VERIFIED_SAFE_IMAGES.has(path)) return path;
  // Admin-uploaded WebP/JPEG data URLs live in the deployed snapshot.json.
  if (/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(path)) return path;
  return null;
}
