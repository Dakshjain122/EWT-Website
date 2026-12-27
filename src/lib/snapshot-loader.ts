import { SnapshotSchema, type SnapshotData } from '@/types/snapshot';
import { FALLBACK_SNAPSHOT } from '@/data/snapshot';

let cachedSnapshot: SnapshotData | null = null;
let inflight: Promise<SnapshotData> | null = null;

const AWARENESS_PROGRAMME = {
  id: 'awareness-cultural-outreach',
  slug: 'awareness-outreach',
  title: 'Awareness and cultural outreach',
  schedule: 'Aug to Oct 2026 (campus-wide and university events)',
  purpose:
    'Public awareness role play under TSDW Anti-Ragging Week, participation in the Tiranga Rally, and Mumbai University Bhajan Sandhya at Gateway of India.',
  partners: 'TSDW (campus-wide), Mumbai University, Seva Vivek',
  source: 'Epiphany 8.1 p.37, p.40-41',
  image: '/images/p40_x2892.webp',
  consentVerified: true,
} as const;

function sanitizeSnapshot(data: SnapshotData): SnapshotData {
  const programmes = data.programmes.map((prog) =>
    /donation/i.test(prog.slug) || /donation/i.test(prog.title)
      ? { ...AWARENESS_PROGRAMME }
      : prog,
  );

  const calendarTentative = data.calendarTentative.filter(
    (row) => !/donation/i.test(row.title),
  );

  const core = data.people.core.filter((person) => person.status === 'confirmed');

  return {
    ...data,
    people: {
      ...data.people,
      core,
    },
    programmes,
    calendarTentative,
  };
}

export async function loadSnapshot(): Promise<SnapshotData> {
  if (cachedSnapshot) return cachedSnapshot;
  if (inflight) return inflight;

  inflight = fetch('/data/snapshot.json', { cache: 'no-cache' })
    .then(async (res) => {
      if (!res.ok) return FALLBACK_SNAPSHOT;
      const raw: unknown = await res.json();
      const parsed = SnapshotSchema.safeParse(raw);
      if (!parsed.success) return FALLBACK_SNAPSHOT;
      const cleaned = sanitizeSnapshot(parsed.data);
      cachedSnapshot = cleaned;
      return cleaned;
    })
    .catch(() => FALLBACK_SNAPSHOT)
    .finally(() => {
      inflight = null;
    });

  return inflight;
}
