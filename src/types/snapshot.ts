import { z } from 'zod';

export type PersonaKey = 'student' | 'volunteer' | 'reader' | 'partner';

export const CorePersonSchema = z.object({
  name: z.string(),
  role: z.string(),
  group: z.enum(['manager', 'leader', 'core']),
  status: z.enum(['confirmed', 'to-be-confirmed']),
  source: z.string(),
  postShortcode: z.string(),
});

export const FacultyPersonSchema = z.object({
  name: z.string(),
  role: z.string(),
  status: z.enum(['confirmed', 'to-be-confirmed']),
  source: z.string(),
  image: z.string().nullable(),
});

export const EventItemSchema = z.object({
  id: z.string(),
  date: z.string(),
  isoDate: z.string().nullable(),
  title: z.string(),
  slug: z.string(),
  route: z.string(),
  summary: z.string(),
  partner: z.string(),
  location: z.string(),
  source: z.string(),
  image: z.string().nullable(),
  gallery: z.array(z.string()),
  consentVerified: z.boolean(),
  consentNote: z.string(),
});

export const TentativeCalendarRowSchema = z.object({
  date: z.string(),
  title: z.string(),
  category: z.string(),
  tentative: z.boolean(),
  source: z.string(),
  dayTime: z.string().optional(),
  faculty: z.string().optional(),
  isoDate: z.string().optional(),
  endIsoDate: z.string().optional(),
});

export type TentativeCalendarRow = z.infer<typeof TentativeCalendarRowSchema>;

export const ProgrammeItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  schedule: z.string(),
  purpose: z.string(),
  partners: z.string(),
  source: z.string(),
  image: z.string().nullable(),
  consentVerified: z.boolean(),
});

export const PartnerItemSchema = z.object({
  name: z.string(),
  kind: z.string(),
  context: z.string(),
  source: z.string(),
});

export const SnapshotSchema = z.object({
  schemaVersion: z.string(),
  generatedAt: z.string(),
  site: z.object({
    name: z.string(),
    shortName: z.string(),
    volume: z.string(),
    book: z.string(),
    tagline: z.string(),
    motto: z.string(),
    mandate: z.string(),
    email: z.string(),
    instagram: z.string(),
    instagramUrl: z.string(),
    linkedin: z.string().optional(),
    linkedinUrl: z.string().optional(),
    address: z.string(),
    heroImage: z.string(),
    heroEditorial: z.string().optional(),
    heroSourceImage: z.string().optional(),
    portraits: z.array(z.string()).optional(),
    avatar: z.string(),
    seasonalLogo: z.boolean().optional(),
    avatarNote: z.string().optional(),
    affiliationNote: z.string(),
    affiliationEvidence: z
      .object({
        image: z.string(),
        source: z.string(),
        label: z.string().optional(),
        caption: z.string(),
        consentVerified: z.boolean(),
      })
      .optional(),
  }),
  people: z.object({
    core: z.array(CorePersonSchema),
    faculty: z.array(FacultyPersonSchema),
    additionalMentioned: z.array(
      z.object({
        name: z.string(),
        source: z.string(),
      }),
    ),
  }),
  quotes: z.array(
    z.object({
      id: z.string(),
      author: z.string(),
      role: z.string(),
      text: z.string(),
      source: z.string(),
      image: z.string().nullable(),
    }),
  ),
  futureScopePillars: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
      source: z.string(),
    }),
  ),
  events: z.array(EventItemSchema),
  calendarTentative: z.array(TentativeCalendarRowSchema),
  programmes: z.array(ProgrammeItemSchema),
  partners: z.array(PartnerItemSchema).optional(),
  epiphany: z.object({
    title: z.string(),
    volume: z.string(),
    academicYear: z.string(),
    theme: z.string(),
    pages: z.number(),
    pdfFilename: z.string(),
    pdfSizeMB: z.number(),
    originalSizeMB: z.number(),
    author: z.string(),
    coverImage: z.string(),
    heyzineEmbedUrl: z.string().nullable(),
    canvaNote: z.string(),
    archiveNote: z.string(),
    archive: z.array(
      z.object({
        year: z.string(),
        title: z.string(),
        sourceUrl: z.string(),
        note: z.string(),
        volume: z.string().optional(),
        theme: z.string().optional(),
        pages: z.number().optional(),
        pdfSizeMB: z.number().optional(),
        coverImage: z.string().optional(),
        readerPages: z.string().optional(),
        readerPageCount: z.number().optional(),
      }),
    ),
    articleDriveIndex: z.array(
      z.object({
        pdfPages: z.string(),
        title: z.string(),
        section: z.string(),
        route: z.string(),
        date: z.string(),
        note: z.string(),
      }),
    ),
    selectedArticles: z.array(
      z.object({
        pdfPage: z.number(),
        title: z.string(),
        author: z.string(),
        route: z.string(),
      }),
    ),
  }),
  impact: z.array(
    z.object({
      id: z.string(),
      value: z.string(),
      label: z.string(),
      source: z.string(),
      kind: z.enum(['published-claim', 'verified-count']),
      note: z.string(),
    }),
  ),
});

export type SnapshotData = z.infer<typeof SnapshotSchema>;
export type EventItem = z.infer<typeof EventItemSchema>;
export type CorePerson = z.infer<typeof CorePersonSchema>;
export type ProgrammeItem = z.infer<typeof ProgrammeItemSchema>;
export type PartnerItem = z.infer<typeof PartnerItemSchema>;

export interface LocalRsvp {
  eventId: string;
  eventTitle: string;
  date: string;
  createdAt: string;
}

export interface MarginNoteDraft {
  id: string;
  slug: string;
  authorLabel: string;
  text: string;
  createdAt: string;
  status: 'pending-moderation';
}

export interface StoryChapter {
  slug: string;
  chapterCode: string;
  title: string;
  date: string;
  partner: string;
  location: string;
  source: string;
  category: 'Campus' | 'Outreach' | 'Awareness' | 'Creative' | 'Community';
  attributionNote?: string;
  consentVerified: boolean;
  consentReason?: string;
  heroImage: string | null;
  heroAlt: string;
  gallery: Array<{
    src: string;
    alt: string;
    source: string;
  }>;
  problem: string;
  action: string;
  changed: string;
  fieldLog: {
    day: string;
    place: string;
    partner: string;
    record: string;
  };
  artifacts?: Array<{
    frontLabel: string;
    frontText: string;
    backText: string;
    language: string;
    source: string;
  }>;
  epiphanyPage: string;
}
