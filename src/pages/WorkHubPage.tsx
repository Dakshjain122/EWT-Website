import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import '@fontsource/gochi-hand/400.css';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Pause, Play, Plus } from 'lucide-react';
import { useSnapshot } from '@/hooks/useSnapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';
import { SourceChip } from '@/components/SourceChip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { EventItem, LocalRsvp } from '@/types/snapshot';
import { cn, downloadIcsFile, getSafePublicImage } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const KiboCalendarView = lazy(async () => {
  const mod = await import('@/components/kibo-ui/calendar');
  function EmbeddedCalendar({ events }: { events: EventItem[] }) {
    const features = useMemo(
      () =>
        events
          .filter((e) => e.isoDate)
          .map((e) => ({
            id: e.id,
            name: e.title,
            startAt: new Date(`${e.isoDate}T09:00:00`),
            endAt: new Date(`${e.isoDate}T12:00:00`),
            status: { id: 'dated', name: 'Dated', color: '#F25C1F' },
          })),
      [events],
    );

    return (
      <mod.CalendarProvider
        locale="en-IN"
        className="rounded-[24px] border-[1.5px] border-[#121212] bg-white p-5 text-[#121212]"
      >
        <mod.CalendarDate>
          <mod.CalendarDatePicker>
            <mod.CalendarMonthPicker />
            <mod.CalendarYearPicker start={2026} end={2027} />
          </mod.CalendarDatePicker>
          <mod.CalendarDatePagination />
        </mod.CalendarDate>
        <mod.CalendarHeader className="mt-2 font-mono-label text-[13px]" />
        <mod.CalendarBody features={features}>
          {({ feature }) => <mod.CalendarItem feature={feature} key={feature.id} />}
        </mod.CalendarBody>
      </mod.CalendarProvider>
    );
  }
  return { default: EmbeddedCalendar };
});

interface FlagshipStep {
  num: number;
  date: string;
  title: string;
  summary: string;
  image: string;
  alt: string;
  route: string;
  badgeColor: string;
  badgeText: string;
  imgClass?: string;
}

const FLAGSHIP_EVENTS: readonly FlagshipStep[] = [
  {
    num: 1,
    date: 'Jun 2026',
    title: 'SLP · Samvardhan',
    summary: 'Student Leadership Program kickoff with faculty briefings, team workshops, and Foundation Day.',
    image: '/images/drive/slp-day2-samvardhan.webp',
    alt: 'TCET-EWT team gathered beside the SAMVARDHAN banner under campus arches',
    route: '/about',
    badgeColor: '#2B48E0',
    badgeText: '#FFFFFF',
  },
  {
    num: 2,
    date: '3 Jul 2026',
    title: 'Karnival',
    summary: 'Games, karaoke, stand-up comedy, and music welcoming new TCET students into the chapter.',
    image: '/images/p31_x2827.webp',
    alt: 'EWT volunteers hosting on stage during Karnival',
    route: '/stories/karnival',
    badgeColor: '#121212',
    badgeText: '#FFFFFF',
  },
  {
    num: 3,
    date: '13-15 Jul 2026',
    title: 'Membership Drive',
    summary: 'Three-day campus briefings across engineering classrooms recruiting odd-semester volunteers.',
    image: '/images/p33_x2847.webp',
    alt: 'Volunteers briefing students during the July Membership Drive',
    route: '/join',
    badgeColor: '#F8CC2E',
    badgeText: '#121212',
  },
  {
    num: 4,
    date: '17-18 Jul 2026',
    title: 'Trishool 3.0',
    summary: 'Online gaming festival featuring BGMI, Chess, Free Fire, and Scribble across branches.',
    image: '/images/drive/cohort-boys.webp',
    alt: 'TCET-EWT volunteers in blazers who organised Trishool 3.0',
    route: '/stories/trishool-3',
    badgeColor: '#F25C1F',
    badgeText: '#121212',
  },
  {
    num: 5,
    date: '24 Jul 2026',
    title: 'EWT Orientation',
    summary: 'Faculty mentors and the blazer cohort introducing the UGC extension mandate and roles.',
    image: '/images/drive/cohort-blazers-wide.webp',
    alt: 'TCET-EWT 2026-27 core team smiling together in blazers on campus',
    route: '/stories/orientation',
    badgeColor: '#2B48E0',
    badgeText: '#FFFFFF',
  },
  {
    num: 6,
    date: 'Aug - Oct',
    title: 'School Visits',
    summary: 'Weekly mentoring, homework help, and games at Vidya Vikas and Matrubhumi Schools.',
    image: '/images/drive/school-aug1-group.webp',
    alt: 'Volunteers and smiling students in yellow uniforms after a school visit session',
    route: '/stories/school-visits',
    badgeColor: '#121212',
    badgeText: '#FFFFFF',
  },
  {
    num: 7,
    date: '7 Aug 2026',
    title: 'Pen & Pixel',
    summary: 'Longhand essays and digital posters filling pages 8 through 27 of Epiphany Vol. 8.1.',
    image: '/images/drive/pen-pixel-promo.webp',
    alt: 'TCET-EWT volunteers filming the playful Pen and Pixel campaign',
    route: '/stories/pen-and-pixel',
    badgeColor: '#F8CC2E',
    badgeText: '#121212',
  },
  {
    num: 8,
    date: '10 Aug 2026',
    title: 'Worli Tiranga Rally',
    summary: 'Students gathered across Mumbai carrying Indian tricolour flags at Worli seafront.',
    image: '/images/drive/worli-tiranga-1.webp',
    alt: 'Large group of TCET-EWT volunteers waving Indian flags at Worli Tiranga Rally',
    route: '/stories/awareness',
    badgeColor: '#F25C1F',
    badgeText: '#121212',
  },
  {
    num: 9,
    date: '14 Aug 2026',
    title: 'Anti-Ragging Week',
    summary: 'TSDW Tiranga Rally participation and an EWT street play during National Anti-Ragging Day.',
    image: '/images/drive/anti-ragging-team.webp',
    alt: 'EWT volunteers standing beside the National Anti-Ragging Day banner on campus',
    route: '/stories/awareness',
    badgeColor: '#2B48E0',
    badgeText: '#FFFFFF',
  },
  {
    num: 10,
    date: '21 Aug 2026',
    title: 'Rakhi Stall',
    summary: 'TCET lobby stall with Seva Vivek selling rakhis crafted by tribal women artisans.',
    image: '/images/drive/rakhi-stall-lobby.webp',
    alt: 'Students browsing handmade rakhis at the sunlit Seva Vivek lobby stall',
    route: '/stories/rakhi-stall',
    badgeColor: '#121212',
    badgeText: '#FFFFFF',
  },
  {
    num: 11,
    date: 'Sep 2026',
    title: 'Swachhata Pakhwada',
    summary: 'Clean Classroom hygiene, sustainability workshop, and Ganesha artwork session.',
    image: '/images/drive/swachhata-drawings.webp',
    alt: 'Entire classroom of students holding their Ganesha drawings high during Swachhata Pakhwada',
    route: '/stories/swachhata-pakhwada',
    badgeColor: '#F8CC2E',
    badgeText: '#121212',
  },
  {
    num: 12,
    date: 'Sep 2026',
    title: 'Save Art Foundation',
    summary: 'Ganesha sketching, colouring, group games, and prizes at Vidya Vikas School.',
    image: '/images/drive/save-art-board.webp',
    alt: 'Volunteer and smiling student beside the Save Art Foundation board',
    route: '/stories/save-art-foundation',
    badgeColor: '#F25C1F',
    badgeText: '#121212',
  },
  {
    num: 13,
    date: '1 Oct 2026',
    title: 'Bhajan Sandhya',
    summary: 'Mumbai University evening at Gateway of India with 8 singers honouring Gandhi Jayanti.',
    image: '/images/p41_x2896.webp',
    alt: 'Volunteers gathered at the Gateway of India for Bhajan Sandhya',
    route: '/stories/bhajan-sandhya',
    badgeColor: '#2B48E0',
    badgeText: '#FFFFFF',
  },
  {
    num: 14,
    date: '24 Oct 2026',
    title: 'Diwali Celebration',
    summary: 'Gift distribution, festive classroom activities, and sweets shared with partner school kids.',
    image: '/images/drive/diwali-gifts.webp',
    alt: 'Volunteers smiling while handing Diwali gifts to children on the school balcony',
    route: '/stories/school-visits',
    badgeColor: '#F8CC2E',
    badgeText: '#121212',
  },
];

interface AchievementCard {
  metric: string;
  label: string;
  image: string;
  alt: string;
  route: string;
  x: string;
  y: string;
  w: string;
  rFrom: number;
  rTo: number;
}

const ACHIEVEMENTS: readonly AchievementCard[] = [
  {
    metric: '50-100 / mo',
    label: 'School students mentored',
    image: '/images/drive/school-sep11-notebooks.webp',
    alt: 'Two students proudly holding up handwritten notebooks',
    route: '/stories/school-visits',
    x: '0%',
    y: '3%',
    w: '31%',
    rFrom: -24,
    rTo: -6,
  },
  {
    metric: '140 pages',
    label: '3 Epiphany issues hosted',
    image: '/images/epiphany_cover.webp',
    alt: 'Epiphany Vol. 8.1 printed magazine cover',
    route: '/epiphany',
    x: '34%',
    y: '0%',
    w: '28%',
    rFrom: 18,
    rTo: 4,
  },
  {
    metric: 'Worli Tiranga',
    label: 'Mumbai Independence rally',
    image: '/images/drive/worli-tiranga-2.webp',
    alt: 'EWT volunteers waving Indian flags at Worli Tiranga Rally',
    route: '/stories/awareness',
    x: '66%',
    y: '6%',
    w: '31%',
    rFrom: -14,
    rTo: -3,
  },
  {
    metric: 'Seva Vivek',
    label: 'Handmade rakhi livelihoods',
    image: '/images/drive/rakhi-stall-close.webp',
    alt: 'TCET lobby rakhi stall supporting tribal women artisans',
    route: '/stories/rakhi-stall',
    x: '4%',
    y: '50%',
    w: '28%',
    rFrom: 21,
    rTo: 5,
  },
  {
    metric: 'Pen & Pixel',
    label: '4 tracks printed in Vol. 8.1',
    image: '/images/drive/pen-pixel-lab.webp',
    alt: 'Students designing digital posters in the computer lab',
    route: '/stories/pen-and-pixel',
    x: '35%',
    y: '46%',
    w: '30%',
    rFrom: -17,
    rTo: -4,
  },
  {
    metric: 'Diwali · Oct 24',
    label: 'Festive school celebration',
    image: '/images/drive/diwali-classroom.webp',
    alt: 'Full classroom celebrating Diwali with TCET-EWT volunteers',
    route: '/stories/school-visits',
    x: '69%',
    y: '52%',
    w: '28%',
    rFrom: 17,
    rTo: 6.5,
  },
];

interface FieldReel {
  id: string;
  src: string;
  poster: string;
  title: string;
  meta: string;
  aspect: string;
  tilt: string;
}

const FIELD_REELS: readonly FieldReel[] = [
  {
    id: 'reel-photoshoot',
    src: '/videos/team-photoshoot.mp4',
    poster: '/images/drive/poster-team-photoshoot.webp',
    title: 'Team Photoshoot',
    meta: '2026-27 Cohort',
    aspect: 'aspect-[9/14]',
    tilt: '-rotate-[2.5deg]',
  },
  {
    id: 'reel-tiranga',
    src: '/videos/tiranga-rally.mp4',
    poster: '/images/drive/poster-tiranga-rally.webp',
    title: 'Tiranga Rally',
    meta: '14-15 Aug',
    aspect: 'aspect-[9/14]',
    tilt: 'rotate-[2deg]',
  },
  {
    id: 'reel-school',
    src: '/videos/school-visit.mp4',
    poster: '/images/drive/poster-school-visit.webp',
    title: 'Weekend School',
    meta: 'Mentoring live',
    aspect: 'aspect-[9/14]',
    tilt: '-rotate-[1.8deg]',
  },
  {
    id: 'reel-pen-pixel',
    src: '/videos/pen-and-pixel.mp4',
    poster: '/images/drive/poster-pen-and-pixel.webp',
    title: 'Pen & Pixel',
    meta: 'Campus promo',
    aspect: 'aspect-[16/10]',
    tilt: 'rotate-[2.2deg]',
  },
  {
    id: 'reel-rakhi',
    src: '/videos/rakhi-stall.mp4',
    poster: '/images/drive/poster-rakhi-stall.webp',
    title: 'Rakhi Stall',
    meta: 'Seva Vivek',
    aspect: 'aspect-[16/10]',
    tilt: '-rotate-[2deg]',
  },
];

function ReelStickerCard({ reel }: { reel: FieldReel }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && playing) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [playing]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <div
      className={cn(
        'group relative shrink-0 transition-transform duration-300 hover:z-20 hover:rotate-0 hover:-translate-y-1',
        reel.tilt,
      )}
    >
      <div className="scrawl-sticker overflow-hidden">
        <div className={cn('relative overflow-hidden bg-[#121212]', reel.aspect)}>
          <video
            ref={videoRef}
            src={reel.src}
            poster={reel.poster}
            muted
            loop
            playsInline
            preload="none"
            className="scrawl-sticker-img h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? `Pause ${reel.title} reel` : `Play ${reel.title} reel`}
            className="absolute bottom-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-[#121212] bg-[#F8CC2E] text-[#121212] shadow-[0_4px_12px_rgba(0,0,0,0.28)] transition-transform hover:scale-105"
          >
            {playing ? (
              <Pause aria-hidden="true" className="h-4 w-4 fill-current" />
            ) : (
              <Play aria-hidden="true" className="h-4 w-4 fill-current translate-x-[1px]" />
            )}
          </button>
        </div>
      </div>
      <div className="scrawl-tape absolute -bottom-3 left-3 z-10">
        <span className="block text-[14px] font-semibold leading-tight text-[#121212]">
          {reel.title}
        </span>
        <span className="block font-mono-label text-[11px] font-medium text-[#4A4A46]">
          {reel.meta}
        </span>
      </div>
    </div>
  );
}

const SATURDAY_TAPES = [
  { label: 'Morning briefing', value: '9:00 AM · TCET A Block' },
  { label: 'School visits', value: 'Vidya Vikas & Matrubhumi' },
  { label: 'Ashram rhythm', value: '2nd & 3rd Saturday precedent' },
  { label: 'Campus drives', value: 'Stalls, street plays & essays' },
  { label: 'Write to join', value: 'tcetewt@gmail.com', href: 'mailto:tcetewt@gmail.com' },
] as const;

const FAQ_ITEMS = [
  {
    q: 'Do I have to attend every single Saturday?',
    a: 'No. We publish the odd-semester calendar early and confirm weekend slots beforehand so you can sign up around exams and labs.',
  },
  {
    q: 'How do RSVPs on the calendar work?',
    a: 'Every RSVP saves cleanly on this device and gives you an instant .ics download so the drive drops straight into your phone calendar.',
  },
  {
    q: 'Where do the achievement numbers come from?',
    a: 'Every figure links back to Epiphany Vol. 8.1 (p.3 and p.30-41) or the TCET EWT page. Tentative rows stay clearly stamped until faculty confirm.',
  },
  {
    q: 'Can first-year students join mid-semester?',
    a: 'Yes. Start with a single Saturday school visit or lobby stall to meet the 16 core leads before committing to a full semester track.',
  },
] as const;

const PROGRAMME_IMAGES: Record<string, [string, string]> = {
  'vidya-vikas': ['/images/drive/school-aug22-girl.webp', '/images/drive/school-sep11-mentoring.webp'],
  'ashram-visit': ['/images/drive/diwali-gifts.webp', '/images/drive/diwali-rows.webp'],
  'awareness-outreach': ['/images/drive/rally-aug14-flags.webp', '/images/drive/anti-ragging-team.webp'],
};

type CalendarFilter = 'all' | 'dated' | 'tentative' | 'recurring';

const RSVP_STORAGE_KEY = 'ewt_calendar_rsvps_v1';

interface WorkHubPageProps {
  initialSection?: 'process' | 'achievements' | 'programmes' | 'drops' | 'saturdays';
}

function ScrawlLinkLine() {
  return (
    <svg className="scrawl-link-line" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 6c14-5 22 4 36 0s24-5 38 0 26 4 42-1" />
    </svg>
  );
}

export default function WorkHubPage({ initialSection }: WorkHubPageProps) {
  const snapshot = useSnapshot();
  const rootRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lineMaskRef = useRef<SVGSVGElement>(null);
  const crewWallRef = useRef<HTMLUListElement>(null);
  const calListRef = useRef<HTMLOListElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const markerIndexRef = useRef<number>(-1);
  const markerAnimRef = useRef<Animation | null>(null);
  const processTriggerRef = useRef<ScrollTrigger | null>(null);

  const [processProgress, setProcessProgress] = useState(0);
  const [activeProgIdx, setActiveProgIdx] = useState(0);
  const [filter, setFilter] = useState<CalendarFilter>('all');
  const [showMonthGrid, setShowMonthGrid] = useState(false);
  const [rsvps, setRsvps] = useLocalStorageState<LocalRsvp[]>(RSVP_STORAGE_KEY, []);
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpContact, setRsvpContact] = useState('');
  const [rsvpRole, setRsvpRole] = useState<'Volunteer' | 'Attendee' | 'Observer'>('Volunteer');
  const [rsvpDone, setRsvpDone] = useState(false);

  usePageMeta(
    'Our Work, Stories & Calendar',
    'All 11 flagship TCET-EWT drives, chapter achievements, recurring outreach programmes, 2026-27 calendar with RSVP and .ics downloads, and Saturday rhythm.',
  );

  // Scroll to initial section when opened from /stories or /calendar aliases
  useEffect(() => {
    if (!initialSection) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(initialSection);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 140);
    return () => window.clearTimeout(t);
  }, [initialSection]);

  // Move the signature SCRAWL sweeping yellow highlighter bar cleanly to any row
  const moveMarkerTo = useCallback((index: number, instant = false) => {
    const mark = markerRef.current;
    const row = rowRefs.current[index];
    if (!mark || !row) return;
    if (!instant && markerIndexRef.current === index) return;

    const targetY = row.offsetTop;
    const targetH = Math.max(48, row.offsetHeight) / 100;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (instant || reduce || markerIndexRef.current === -1) {
      markerAnimRef.current?.cancel();
      mark.style.translate = `0px ${targetY}px`;
      mark.style.scale = `1 ${targetH}`;
      markerIndexRef.current = index;
      return;
    }

    const prevStyle = getComputedStyle(mark);
    const prevY = prevStyle.translate && prevStyle.translate !== 'none' ? prevStyle.translate : `0px ${targetY}px`;
    const prevScaleParts = (prevStyle.scale && prevStyle.scale !== 'none' ? prevStyle.scale : `1 ${targetH}`).split(' ');
    const prevW = prevScaleParts[0] || '1';
    const prevH = prevScaleParts[1] || prevW;

    markerIndexRef.current = index;
    markerAnimRef.current?.cancel();
    mark.style.translate = `0px ${targetY}px`;
    mark.style.scale = `1 ${targetH}`;

    markerAnimRef.current = mark.animate(
      [
        {
          translate: prevY,
          scale: `${prevW} ${prevH}`,
          transformOrigin: '100% 0%',
          easing: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
          offset: 0,
        },
        {
          translate: prevY,
          scale: `0 ${prevH}`,
          transformOrigin: '100% 0%',
          offset: 0.32,
        },
        {
          translate: `0px ${targetY}px`,
          scale: `0 ${targetH}`,
          transformOrigin: '0% 0%',
          easing: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
          offset: 0.32,
        },
        {
          translate: `0px ${targetY}px`,
          scale: `1 ${targetH}`,
          transformOrigin: '0% 0%',
          offset: 1,
        },
      ],
      520,
    );
  }, []);

  // Main GSAP ScrollTrigger physics matching the SCRAWL template
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // 1. Pinned horizontal Flagship Events Scrawl (desktop >= 900px)
      mm.add('(min-width: 900px)', () => {
        const section = processRef.current;
        const track = trackRef.current;
        const line = lineMaskRef.current;
        if (!section || !track) return;

        const getDist = () => Math.max(1, track.scrollWidth - window.innerWidth + 48);

        const stripTween = gsap.to(track, {
          x: () => -getDist(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(1600, getDist())}`,
            scrub: 0.65,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => setProcessProgress(self.progress),
          },
        });
        processTriggerRef.current = stripTween.scrollTrigger ?? null;

        // Progressive clip-path reveal on dotted Bezier line
        if (line) {
          gsap.fromTo(
            line,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: () => `+=${Math.max(1400, getDist() * 0.94)}`,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        // Each sticker tilts & scales smoothly into resting angle as it glides in
        gsap.utils.toArray<HTMLElement>('.scrawl-step-photo', track).forEach((photo, i) => {
          const rest = i % 2 === 0 ? -2.5 : 2.5;
          const from = i % 2 === 0 ? -13 : 13;
          gsap.fromTo(
            photo,
            { rotation: from, scale: 0.84 },
            {
              rotation: rest,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: photo,
                containerAnimation: stripTween,
                start: 'left 96%',
                end: 'left 48%',
                scrub: true,
              },
            },
          );
        });

        // 2. Achievements crew-unpack collage: cluster from center outward
        const wall = crewWallRef.current;
        if (wall) {
          const items = gsap.utils.toArray<HTMLElement>('.scrawl-ach-item', wall);
          items.forEach((item, i) => {
            const ach = ACHIEVEMENTS[i];
            const wallCenterX = wall.offsetWidth / 2;
            const wallCenterY = wall.offsetHeight / 2;
            const dx = (wallCenterX - (item.offsetLeft + item.offsetWidth / 2)) * 0.86;
            const dy = (wallCenterY - (item.offsetTop + item.offsetHeight / 2)) * 0.86;

            gsap.fromTo(
              item,
              {
                x: dx,
                y: dy,
                rotation: ach.rFrom,
                scale: 0.78,
              },
              {
                x: 0,
                y: 0,
                rotation: ach.rTo,
                scale: 1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: wall,
                  start: 'top 92%',
                  end: 'center 55%',
                  scrub: 0.7,
                },
              },
            );
          });
        }

        // 6. SATURDAYS giant wordmark + alternating sliding masking-tape strips
        gsap.fromTo(
          '.scrawl-sat-title',
          { scale: 1.55 },
          {
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#saturdays',
              start: 'top 92%',
              end: 'top 38%',
              scrub: 0.65,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>('.scrawl-sat-tape', root).forEach((tape, i) => {
          const odd = i % 2 === 0;
          gsap.fromTo(
            tape,
            { x: odd ? -170 : 170, rotation: odd ? -14 : 15 },
            {
              x: 0,
              rotation: odd ? -2 : 1.5,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '#saturdays',
                start: `top ${90 - i * 4}%`,
                end: `top ${45 - i * 2}%`,
                scrub: 0.65,
              },
            },
          );
        });

        gsap.fromTo(
          '.scrawl-sat-photo',
          { y: 120, rotation: 14 },
          {
            y: 0,
            rotation: 3,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#saturdays',
              start: 'top 92%',
              end: 'center 56%',
              scrub: 0.7,
            },
          },
        );

        return () => {
          processTriggerRef.current = null;
        };
      });

      // Mobile gentle sticker tilts & slap entrances
      mm.add('(max-width: 899px)', () => {
        gsap.utils.toArray<HTMLElement>('.scrawl-ach-item', root).forEach((item, i) => {
          gsap.fromTo(
            item,
            { y: 28, rotation: i % 2 === 0 ? -6 : 6, scale: 0.92 },
            {
              y: 0,
              rotation: i % 2 === 0 ? -1.8 : 1.8,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: item,
                start: 'top 92%',
                end: 'top 62%',
                scrub: 0.5,
              },
            },
          );
        });

        gsap.fromTo(
          '.scrawl-sat-title',
          { scale: 1.24 },
          {
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#saturdays',
              start: 'top 92%',
              end: 'top 50%',
              scrub: 0.5,
            },
          },
        );
      });

      // Self-drawing SVG squiggles & arrows across both viewports
      gsap.utils.toArray<SVGPathElement>('[data-scrawl-draw]', root).forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.85,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: path.closest('svg') || path,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Slap-in stickers for recurring outreach + FAQ splash
      gsap.utils.toArray<HTMLElement>('[data-scrawl-slap]', root).forEach((el, i) => {
        const toRot = Number(el.dataset.rotTo ?? '0');
        gsap.fromTo(
          el,
          { scale: 1.18, y: -24, rotation: toRot + (i % 2 === 0 ? -11 : 10), opacity: 0 },
          {
            scale: 1,
            y: 0,
            rotation: toRot,
            opacity: 1,
            duration: 0.65,
            ease: 'back.out(1.6)',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => {
      processTriggerRef.current = null;
      ctx.revert();
    };
  }, []);

  // Scroll-tracking yellow highlighter bar on the calendar list
  const datedEvents = snapshot.events;
  const showDated = filter === 'all' || filter === 'dated';
  const showTentative = filter === 'all' || filter === 'tentative' || filter === 'recurring';
  const tentativeRows =
    filter === 'recurring'
      ? snapshot.calendarTentative.filter((row) => row.category === 'recurring')
      : snapshot.calendarTentative;

  useEffect(() => {
    const list = calListRef.current;
    if (!list || !showDated || datedEvents.length === 0) return;

    moveMarkerTo(0, true);
    const st = ScrollTrigger.create({
      trigger: list,
      start: 'top 62%',
      end: 'bottom 42%',
      onUpdate: (self) => {
        const idx = Math.min(
          datedEvents.length - 1,
          Math.max(0, Math.floor(self.progress * datedEvents.length)),
        );
        moveMarkerTo(idx);
      },
    });
    const onResize = () => moveMarkerTo(Math.max(0, markerIndexRef.current), true);
    window.addEventListener('resize', onResize);

    return () => {
      st.kill();
      window.removeEventListener('resize', onResize);
      markerAnimRef.current?.cancel();
    };
  }, [showDated, datedEvents.length, moveMarkerTo]);

  function openRsvp(event: EventItem) {
    setActiveEvent(event);
    setRsvpDone(false);
    setRsvpName('');
    setRsvpContact('');
    setRsvpRole('Volunteer');
  }

  function handleRsvpSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeEvent || rsvpName.trim().length < 2 || rsvpContact.trim().length < 5) return;
    const record: LocalRsvp = {
      eventId: activeEvent.id,
      eventTitle: activeEvent.title,
      date: activeEvent.date,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setRsvps((prev) => [record, ...prev.filter((item) => item.eventId !== activeEvent.id)]);
    setRsvpDone(true);
  }

  const jumpToStep = (idx: number) => {
    const st = processTriggerRef.current;
    if (!st) return;
    const ratio = idx / Math.max(1, FLAGSHIP_EVENTS.length - 1);
    window.scrollTo({
      top: st.start + ratio * (st.end - st.start),
      behavior: 'smooth',
    });
  };

  const activeProg = snapshot.programmes[activeProgIdx] ?? snapshot.programmes[0];
  const progPair = PROGRAMME_IMAGES[activeProg?.slug ?? ''] ?? ['/images/p35_x2858.webp', '/images/p35_x2859.webp'];
  const rsvpIds = new Set(rsvps.map((r) => r.eventId));
  const activeStepIdx = Math.min(
    FLAGSHIP_EVENTS.length - 1,
    Math.round(processProgress * (FLAGSHIP_EVENTS.length - 1)),
  );

  return (
    <div ref={rootRef} className="scrawl-page overflow-x-clip">
      {/* 1. PINNED HORIZONTAL SCRAWL: All 11 Flagship Events One by One */}
      <section
        ref={processRef}
        id="process"
        aria-labelledby="work-hero-title"
        className="relative w-full overflow-x-clip pt-[86px] pb-14 lg:h-svh lg:overflow-hidden lg:p-0"
      >
        <div className="relative flex flex-col justify-center lg:h-full">
          <div
            ref={trackRef}
            className="relative flex flex-col gap-12 px-5 sm:px-8 lg:w-max lg:flex-row lg:items-center lg:gap-[5.5vw] lg:pl-12 lg:pr-[10vw] will-change-transform"
          >
            {/* Opening headline block */}
            <div className="flex max-w-[560px] shrink-0 flex-col items-start gap-5 lg:w-[min(37vw,500px)]">
              <span className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#F8CC2E] px-3.5 py-1 font-mono-label text-[12px] font-semibold uppercase tracking-[0.06em] text-[#121212]">
                Our work · Stories · Calendar
              </span>
              <h1
                id="work-hero-title"
                className="scrawl-display text-[clamp(2.85rem,6vw,5.25rem)] text-[#121212] -rotate-[3deg]"
              >
                Our year
                <br />
                of work
              </h1>
              <p className="max-w-[38ch] text-[clamp(17px,1.5vw,21px)] leading-[1.4] text-[#121212]/90">
                Fourteen flagship moments across one academic year. Scroll straight through every story, from SLP Samvardhan in June to Diwali in October.
              </p>
              <p className="font-hand -rotate-[4deg] text-[24px] leading-none text-[#F25C1F]">
                no gimmicks, just Saturdays
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a href="#drops" className="scrawl-btn">
                  <span>See calendar</span>
                  <ArrowRight aria-hidden="true" className="scrawl-btn-arrow h-4 w-4" strokeWidth={2.2} />
                </a>
                <a href="#achievements" className="scrawl-btn-outline">
                  <span className="grid h-7 w-7 place-items-center rounded-full border-[1.5px] border-[#121212]">
                    <Play aria-hidden="true" className="h-3 w-3 fill-current" />
                  </span>
                  <span>Achievements</span>
                </a>
              </div>
            </div>

            {/* Horizontal ribbon on mobile / alternating vertical curve path on desktop */}
            <ol
              className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 -mx-5 px-5 sm:-mx-8 sm:px-8 lg:m-0 lg:overflow-visible lg:p-0 lg:items-center lg:gap-[5.5vw]"
              aria-label="Flagship events timeline"
            >
              {FLAGSHIP_EVENTS.map((step, idx) => {
                const safeImg = getSafePublicImage(step.image);
                return (
                  <li
                    key={step.num}
                    className={cn(
                      'group relative flex w-[280px] shrink-0 snap-center flex-col gap-3 sm:w-[320px] lg:w-[min(25vw,340px)]',
                      idx % 2 === 0 ? 'lg:-mt-[11vh]' : 'lg:mt-[11vh]',
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="scrawl-display-sm inline-grid h-14 w-14 place-items-center rounded-full text-[22px] shadow-[0_6px_0_rgba(18,18,18,0.12)] sm:h-16 sm:w-16 sm:text-[26px]"
                        style={{
                          backgroundColor: step.badgeColor,
                          color: step.badgeText,
                        }}
                      >
                        {step.num}
                      </span>
                      <span className="scrawl-tape font-mono-label text-[12px] font-medium">
                        {step.date}
                      </span>
                    </div>

                    <Link to={step.route} className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#121212]">
                      <figure
                        className={cn(
                          'scrawl-step-photo scrawl-sticker aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03] group-hover:rotate-0',
                          idx % 2 === 0 ? '-rotate-[2.5deg]' : 'rotate-[2.5deg]',
                        )}
                      >
                        {safeImg && (
                          <img
                            src={safeImg}
                            alt={step.alt}
                            loading={idx < 3 ? 'eager' : 'lazy'}
                            className={cn('scrawl-sticker-img', step.imgClass ?? 'object-[50%_18%]')}
                          />
                        )}
                      </figure>
                    </Link>

                    <div className="pt-1">
                      <Link
                        to={step.route}
                        className="inline-flex items-baseline gap-2 text-[19px] font-semibold leading-tight text-[#121212] hover:text-[#F25C1F]"
                      >
                        <span>{step.title}</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                      </Link>
                      <p className="mt-1 max-w-[32ch] text-[14.5px] leading-[1.45] text-[#4A4A46]">
                        {step.summary}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Winding hand-drawn dotted Bezier curve behind the stickers (desktop) */}
            <svg
              ref={lineMaskRef}
              className="pointer-events-none absolute left-[480px] right-[6vw] top-[18%] -z-10 hidden h-[64%] w-auto fill-none stroke-[#121212] stroke-[3] lg:block"
              viewBox="0 0 1200 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              style={{ strokeLinecap: 'round', strokeDasharray: '2 12' }}
            >
              <path d="M0 50C60 0 120 100 190 50S310 0 380 50 500 100 570 50 690 0 760 50 880 100 950 50 1080 0 1200 50" />
            </svg>
          </div>

          {/* Quiet desktop bottom progress bar across all 11 events */}
          <div className="pointer-events-auto absolute inset-x-12 bottom-6 hidden items-center justify-between gap-6 lg:flex">
            <div className="flex items-center gap-1.5" role="group" aria-label="Jump to flagship event">
              {FLAGSHIP_EVENTS.map((step, i) => (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => jumpToStep(i)}
                  aria-label={`Jump to event ${step.num}: ${step.title}`}
                  className={cn(
                    'h-2.5 rounded-full transition-all duration-200',
                    i === activeStepIdx ? 'w-8 bg-[#121212]' : 'w-2.5 bg-[#121212]/25 hover:bg-[#F25C1F]',
                  )}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 font-mono-label text-[12px] text-[#4A4A46]">
              <span>
                {String(activeStepIdx + 1).padStart(2, '0')} / {FLAGSHIP_EVENTS.length} ·{' '}
                <strong className="text-[#121212]">{FLAGSHIP_EVENTS[activeStepIdx].title}</strong>
              </span>
              <span className="hidden xl:inline text-[#121212]/50">Scroll to glide →</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ACHIEVEMENTS: Overlapping Jagged Cut-Paper Collage Wall (EXACT Image 2 physics!) */}
      <section
        id="achievements"
        aria-labelledby="achievements-heading"
        className="relative grid gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-10 lg:px-12 lg:py-28"
      >
        <div className="flex flex-col items-start gap-5 lg:sticky lg:top-28">
          <h2 id="achievements-heading" className="scrawl-display text-[clamp(2.5rem,5vw,4.5rem)] text-[#121212]">
            Built by
            <br />
            the chapter
            <svg
              className="mt-2 h-3.5 w-[78%] fill-none stroke-[#F25C1F] stroke-[4]"
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              aria-hidden="true"
              style={{ strokeLinecap: 'round' }}
            >
              <path data-scrawl-draw d="M3 9c40-6 70 3 110-1s60-5 84 0" />
            </svg>
          </h2>
          <p className="max-w-[38ch] text-[clamp(17px,1.45vw,20px)] leading-[1.45] text-[#4A4A46]">
            Weekend classrooms, printed student magazines, artisan stalls, and campus street plays. Every milestone is backed straight by Epiphany Vol. 8.1.
          </p>

          <div className="flex flex-wrap gap-2">
            {[
              '50-100 kids / mo',
              '140 printed pages',
              '16 core leads',
              '14 flagship moments',
            ].map((stat) => (
              <span
                key={stat}
                className="inline-flex min-h-[30px] items-center rounded-full border-[1.5px] border-[#121212] bg-white px-3 font-mono-label text-[12px] font-semibold text-[#121212]"
              >
                {stat}
              </span>
            ))}
          </div>

          <Link to="/epiphany" className="scrawl-btn mt-1">
            <span>Read Epiphany</span>
            <ArrowRight aria-hidden="true" className="scrawl-btn-arrow h-4 w-4" strokeWidth={2.2} />
          </Link>
        </div>

        {/* Desktop overlapping collage / mobile staggered 2-col cut-paper grid */}
        <ul
          ref={crewWallRef}
          className="relative grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:block lg:h-[clamp(580px,54vw,760px)]"
        >
          {ACHIEVEMENTS.map((item, idx) => {
            const safeImg = getSafePublicImage(item.image);
            return (
              <li
                key={item.metric}
                className={cn(
                  'scrawl-ach-item group relative will-change-transform lg:absolute lg:left-[var(--ach-x)] lg:top-[var(--ach-y)] lg:w-[var(--ach-w)] lg:hover:z-30',
                  idx % 2 === 1 && 'mt-6 lg:mt-0',
                )}
                style={
                  {
                    '--ach-x': item.x,
                    '--ach-y': item.y,
                    '--ach-w': item.w,
                  } as React.CSSProperties
                }
              >
                <Link
                  to={item.route}
                  className="block transition-transform duration-300 group-hover:scale-[1.05] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#121212]"
                >
                  <figure className="scrawl-sticker aspect-[3/4]">
                    {safeImg && (
                      <img
                        src={safeImg}
                        alt={item.alt}
                        loading="lazy"
                        className="scrawl-sticker-img object-[50%_20%]"
                      />
                    )}
                  </figure>
                  <p
                    className={cn(
                      'scrawl-tape absolute -bottom-4 max-w-[94%] transition-transform duration-300 group-hover:rotate-0',
                      idx % 2 === 0 ? 'left-[6%] -rotate-[3deg]' : 'right-[5%] rotate-[3deg]',
                    )}
                  >
                    <span className="block text-[15px] font-semibold leading-tight text-[#121212] sm:text-[17px]">
                      {item.metric}
                    </span>
                    <span className="block font-mono-label text-[11px] font-medium text-[#4A4A46] sm:text-[12px]">
                      {item.label}
                    </span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 2B. LIVE REELS: Autoplaying muted highlight clips straight from the chapter Drives */}
      <section
        id="reels"
        aria-labelledby="reels-heading"
        className="relative px-5 py-16 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full border-[1.5px] border-[#121212] bg-[#F8CC2E] px-3.5 py-1 font-mono-label text-[12px] font-semibold uppercase tracking-[0.06em] text-[#121212]">
              Straight from our Drives · Live Reels
            </span>
            <h2 id="reels-heading" className="scrawl-display mt-3 text-[clamp(2.2rem,4.5vw,3.9rem)] text-[#121212]">
              In motion
            </h2>
          </div>
          <p className="max-w-[38ch] text-[15.5px] leading-relaxed text-[#4A4A46]">
            Muted clips from our latest campus shoots, rallies, weekend classrooms, and lobby stalls. Tap any yellow button to pause or replay.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:items-center">
          {FIELD_REELS.slice(0, 3).map((reel) => (
            <ReelStickerCard key={reel.id} reel={reel} />
          ))}
        </div>
        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2">
          {FIELD_REELS.slice(3).map((reel) => (
            <ReelStickerCard key={reel.id} reel={reel} />
          ))}
        </div>
      </section>

      {/* 3. RECURRING PROGRAMMES: SCRAWL Organic Orange Paint Splash (#fund adapted!) */}
      <section
        id="programmes"
        aria-labelledby="programmes-heading"
        className="relative grid items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12 lg:px-12 lg:py-28"
      >
        <div className="relative flex flex-col items-start gap-5 px-7 py-14 sm:px-14 sm:py-16 lg:px-16 lg:py-20">
          {/* Organic orange splash blob */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible fill-[#F25C1F]"
            viewBox="0 0 640 420"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M596.5 187.2C596.8 220.5 584.3 267.2 566.7 301.1C549.2 335.1 542 339.5 508.7 357.2C475.4 374.8 442.4 385.4 400.2 389.3C358 393.3 337.3 380.5 297.6 376.9C257.9 373.4 229.8 378.2 201.6 371.5C173.3 364.7 182.3 359.1 156.4 343.3C130.5 327.6 90.3 319.4 72 292.6C53.7 265.8 65.8 241.7 65 209.3C64.2 176.9 58 152.6 68.1 130.6C78.2 108.6 87.8 112 115.5 99.3C143.2 86.6 163 80.7 206.6 67.3C250.1 53.8 285.2 36.8 333.1 32C381 27.2 413.6 36.4 445.9 43.3C478.3 50.2 471 48.2 494.8 66.5C518.6 84.8 544.7 110.8 565 134.9C585.3 159.1 596.1 154 596.5 187.2Z" />
          </svg>

          <div className="relative z-10 flex flex-col items-start gap-4 text-[#121212]">
            <h2
              id="programmes-heading"
              className="scrawl-display text-[clamp(2.25rem,4.5vw,4rem)] -rotate-[2.5deg]"
            >
              Recurring
              <br />
              outreach
            </h2>
            <svg
              className="-mt-1 h-3.5 w-[64%] fill-none stroke-[#121212] stroke-[3.5]"
              viewBox="0 0 200 14"
              preserveAspectRatio="none"
              aria-hidden="true"
              style={{ strokeLinecap: 'round' }}
            >
              <path data-scrawl-draw d="M3 8c30-6 60 4 96 0s64-6 98 1" />
            </svg>

            {/* Interactive programme switcher pills */}
            <div className="flex flex-wrap gap-2 pt-1" role="tablist" aria-label="Recurring programmes">
              {snapshot.programmes.map((prog, idx) => {
                const selected = idx === activeProgIdx;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveProgIdx(idx)}
                    className={cn(
                      'min-h-[38px] rounded-full border-[1.5px] border-[#121212] px-4 text-[13.5px] font-semibold transition-transform duration-200 hover:-translate-y-0.5',
                      selected ? 'bg-[#121212] text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#121212] hover:bg-[#F8CC2E]',
                    )}
                  >
                    {prog.title}
                  </button>
                );
              })}
            </div>

            {activeProg && (
              <>
                <p className="max-w-[36ch] text-[clamp(17px,1.5vw,20px)] leading-[1.42] text-[#121212]">
                  {activeProg.purpose}
                </p>
                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <Link
                    to={activeProg.slug === 'awareness-outreach' ? '/stories/awareness' : '/stories/school-visits'}
                    className="scrawl-link text-[#121212]"
                  >
                    <span>Read field story →</span>
                    <ScrawlLinkLine />
                  </Link>
                  <SourceChip
                    tone="orange"
                    source={activeProg.source}
                    note="Checked against the TCET EWT page and Epiphany Vol. 8.1."
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Slap-in jagged sticker pair + peeling stone-grey note */}
        <div className="relative h-[440px] sm:h-[520px] lg:h-[560px]">
          <figure
            data-scrawl-slap
            data-rot-to="-5"
            className="scrawl-sticker absolute left-0 top-[2%] w-[64%] aspect-[4/3.2] -rotate-[5deg]"
          >
            <img
              src={progPair[0]}
              alt={`${activeProg?.title ?? 'Programme'} photograph`}
              className="scrawl-sticker-img object-[50%_18%]"
              loading="lazy"
            />
          </figure>
          <figure
            data-scrawl-slap
            data-rot-to="4"
            className="scrawl-sticker absolute right-0 top-[36%] z-10 w-[62%] aspect-[4/3.2] rotate-[4deg]"
          >
            <img
              src={progPair[1]}
              alt={`${activeProg?.title ?? 'Programme'} second field photograph`}
              className="scrawl-sticker-img object-[50%_18%]"
              loading="lazy"
            />
          </figure>
          {activeProg && (
            <div className="scrawl-note absolute bottom-0 left-[2%] z-20 max-w-[300px] -rotate-[3deg] p-5 sm:p-6">
              <p className="text-[16px] font-semibold text-[#121212]">Partners &amp; rhythm</p>
              <p className="mt-1 text-[14px] leading-snug text-[#4A4A46]">{activeProg.partners}</p>
              <p className="mt-2 font-mono-label text-[12px] text-[#121212]/80">{activeProg.schedule}</p>
            </div>
          )}
        </div>
      </section>

      {/* 4. DROP CALENDAR: Sweeping Yellow Highlighter Bar + RSVP + .ics + Month Grid */}
      <section
        id="drops"
        aria-labelledby="calendar-heading"
        className="relative grid items-start gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] lg:gap-14 lg:px-12 lg:py-28"
      >
        <div className="flex flex-col items-start gap-5 lg:sticky lg:top-28">
          <h2
            id="calendar-heading"
            className="scrawl-display text-[clamp(2.35rem,4.2vw,3.9rem)] -rotate-[3deg] text-[#121212]"
          >
            Event
            <br />
            calendar
          </h2>
          <p className="max-w-[34ch] text-[clamp(16px,1.4vw,19px)] leading-[1.45] text-[#4A4A46]">
            Twelve dated drives from Epiphany Vol. 8.1 plus sixteen tentative odd-semester rows. Hover or scroll to move the marker.
          </p>
          <svg
            className="w-[106px] fill-none stroke-[#121212] stroke-[3]"
            viewBox="0 0 120 50"
            aria-hidden="true"
            style={{ strokeLinecap: 'round', strokeLinejoin: 'round' }}
          >
            <path data-scrawl-draw d="M4 10c30 4 70 12 100 30M88 42l18 0-6-16" />
          </svg>

          {/* Filter pills */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter calendar rows">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'dated', label: 'Dated' },
                { key: 'tentative', label: 'Tentative' },
                { key: 'recurring', label: 'Recurring' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={filter === tab.key}
                onClick={() => setFilter(tab.key)}
                className={cn(
                  'min-h-[38px] rounded-full border-[1.5px] border-[#121212] px-4 text-[13.5px] font-semibold transition-colors',
                  filter === tab.key
                    ? 'bg-[#121212] text-[#FFFFFF]'
                    : 'bg-transparent text-[#121212] hover:bg-[#F8CC2E]',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={showMonthGrid}
            onClick={() => setShowMonthGrid((v) => !v)}
            className="scrawl-btn-outline"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full border-[1.5px] border-[#121212] font-mono-label text-[11px] font-bold">
              {showMonthGrid ? '−' : '+'}
            </span>
            <span>{showMonthGrid ? 'Hide month grid' : 'Open month grid'}</span>
          </button>
        </div>

        <div className="min-w-0">
          {showMonthGrid && (
            <div className="mb-10 overflow-x-auto">
              <Suspense
                fallback={
                  <div className="h-64 rounded-[24px] border-[1.5px] border-[#121212] bg-white" aria-busy="true" />
                }
              >
                <KiboCalendarView events={snapshot.events} />
              </Suspense>
            </div>
          )}

          {/* Sweeping yellow marker board for Dated Epiphany Events */}
          {showDated && (
            <div className="relative">
              <span
                ref={markerRef}
                aria-hidden="true"
                className="scrawl-marker-bar pointer-events-none absolute inset-x-0 top-0 z-0 h-[100px]"
              />
              <ol ref={calListRef} className="relative z-10 border-b-[1.5px] border-[#121212]">
                {datedEvents.map((event, idx) => {
                  const hasRsvp = rsvpIds.has(event.id);
                  return (
                    <li
                      key={event.id}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => moveMarkerTo(idx)}
                      className="grid grid-cols-12 items-center gap-x-4 gap-y-2 border-t-[1.5px] border-[#121212] px-3 py-5 sm:min-h-[92px]"
                    >
                      <time
                        dateTime={event.isoDate ?? undefined}
                        className="scrawl-display-sm col-span-12 text-[19px] text-[#121212] tabular-nums sm:col-span-3 sm:text-[21px]"
                      >
                        {event.date}
                      </time>

                      <div className="col-span-12 sm:col-span-4">
                        <Link
                          to={event.route}
                          className="text-[18px] font-semibold leading-snug text-[#121212] hover:underline"
                        >
                          {event.title}
                        </Link>
                        <p className="font-mono-label text-[12px] text-[#4A4A46]">
                          {event.partner}
                        </p>
                      </div>

                      <div className="col-span-5 sm:col-span-2">
                        <span className="inline-flex min-h-[26px] items-center rounded-full border-[1.5px] border-[#121212] px-3 font-mono-label text-[11px] font-semibold uppercase tracking-[0.04em] text-[#121212]">
                          {hasRsvp ? 'Saved' : 'Confirmed'}
                        </span>
                      </div>

                      <div className="col-span-7 flex items-center justify-end gap-4 sm:col-span-3">
                        <button
                          type="button"
                          onClick={() => openRsvp(event)}
                          className="scrawl-link text-[14px] text-[#121212]"
                        >
                          <span>{hasRsvp ? 'Saved' : 'RSVP'}</span>
                          <ScrawlLinkLine />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: event.title,
                              isoDate: event.isoDate,
                              location: event.location,
                              description: `${event.summary} Source: ${event.source}`,
                            })
                          }
                          aria-label={`Download .ics file for ${event.title}`}
                          className="font-mono-label text-[12px] font-medium text-[#121212] underline underline-offset-4 hover:text-[#F25C1F]"
                        >
                          .ics
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Tentative odd-semester rows */}
          {showTentative && (
            <div className="mt-12">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="scrawl-display-sm text-[22px] text-[#121212]">
                  Tentative odd-semester rows
                </h3>
                <SourceChip
                  source="TCET EWT page"
                  label="[TCET]"
                  note="Odd-semester plan. Dates stay tentative until faculty confirm them."
                />
              </div>
              <div className="border-b-[1.5px] border-[#121212]/35">
                {tentativeRows.map((row, idx) => (
                  <div
                    key={`${row.title}-${idx}`}
                    className="grid grid-cols-12 items-center gap-x-3 gap-y-1 border-t-[1.5px] border-[#121212]/20 px-2 py-3.5 transition-colors hover:bg-white/70"
                  >
                    <span className="col-span-5 font-mono-label text-[12.5px] text-[#4A4A46] tabular-nums sm:col-span-3">
                      {row.date}
                    </span>
                    <span className="col-span-7 text-[15.5px] font-semibold text-[#121212] sm:col-span-5">
                      {row.title}
                    </span>
                    <span className="col-span-6 text-[13px] capitalize text-[#4A4A46] sm:col-span-2">
                      {row.category}
                    </span>
                    <span className="col-span-6 text-right sm:col-span-2">
                      <span className="stamp-tentative">Tentative</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. QUESTIONS: Cobalt Blue Splash + Bouncy Rotating Accordion */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="relative grid items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:px-12 lg:py-24"
      >
        <div
          data-scrawl-slap
          data-rot-to="0"
          className="relative mx-auto flex aspect-[1.06] w-[min(100%,410px)] flex-col items-start justify-center gap-4 px-[16%] pb-[18%] pt-[12%] text-[#FFFFFF]"
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible fill-[#2B48E0]"
            viewBox="0 0 420 420"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M376.1 189.1C374.8 212.9 360 241.4 349 273.7C338 306 342.2 335.1 321.2 350.5C300.1 366 270.7 337.5 243.7 350.9C216.7 364.3 213.5 424.5 186.3 417.5C159 410.5 129.6 346.4 107.3 315.9C84.9 285.3 86.4 287.2 74.5 264.7C62.6 242.3 51 232.1 47.9 203.6C44.7 175.1 42.3 145.6 58.7 122.3C75.2 99.1 103.6 101 130.3 87.5C157 74 170.4 66.2 192.3 54.8C214.1 43.4 215.7 29.1 239.7 30.7C263.6 32.2 289 37.8 312.1 62.7C335.2 87.5 342.5 129.8 355.3 155.1C368.1 180.4 377.4 165.4 376.1 189.1Z" />
          </svg>
          <h2 id="faq-heading" className="scrawl-display relative z-10 -rotate-[4deg] text-[clamp(2rem,3.6vw,3.3rem)] text-white">
            Ask us
            <br />
            anything
          </h2>
          <svg
            className="relative z-10 w-[86px] fill-none stroke-[#FFFFFF] stroke-[3]"
            viewBox="0 0 90 40"
            aria-hidden="true"
            style={{ strokeLinecap: 'round', strokeLinejoin: 'round' }}
          >
            <path data-scrawl-draw d="M4 30c24-14 46-18 76-14M66 4l14 12-14 12" />
          </svg>
          <a href={`mailto:${snapshot.site.email}`} className="scrawl-link relative z-10 text-white">
            <span>{snapshot.site.email}</span>
            <ScrawlLinkLine />
          </a>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="rounded-[18px] bg-white shadow-[0_6px_18px_rgba(18,18,18,0.05)]">
              <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 rounded-[18px] py-3 pl-6 pr-4 font-semibold text-[17px] text-[#121212] [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span className="scrawl-btn-circle" aria-hidden="true">
                  <Plus className="h-4 w-4" strokeWidth={2.2} />
                </span>
              </summary>
              <p className="max-w-[62ch] px-6 pb-6 text-[15.5px] leading-relaxed text-[#4A4A46]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 6. SATURDAYS ✦: Giant Scaling Wordmark + Alternating Masking-Tape Strips (EXACT Image 4!) */}
      <section
        id="saturdays"
        aria-labelledby="saturdays-heading"
        className="relative grid gap-8 px-5 pb-24 pt-16 sm:px-8 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-8 lg:px-12 lg:pb-32 lg:pt-20"
      >
        <h2
          id="saturdays-heading"
          className="scrawl-sat-title scrawl-display origin-left text-[clamp(3.3rem,13.2vw,11.5rem)] leading-[0.84] text-[#121212] lg:col-span-2"
        >
          Saturdays
          <svg
            className="ml-2 inline-block h-[0.46em] w-[0.46em] align-[0.06em] fill-[#F8CC2E] stroke-[#121212] stroke-[1.3]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" />
          </svg>
        </h2>

        <div className="flex flex-col items-start gap-6">
          <ul className="flex w-full flex-col items-start gap-3.5">
            {SATURDAY_TAPES.map((tape, idx) => (
              <li
                key={tape.label}
                className={cn(
                  'scrawl-sat-tape scrawl-tape px-5 py-3.5 sm:px-6 sm:py-4',
                  idx % 2 === 0 ? '-rotate-[2deg]' : 'ml-[6%] rotate-[1.5deg]',
                )}
              >
                <span className="block font-mono-label text-[11.5px] font-medium text-[#4A4A46]">
                  {tape.label}
                </span>
                {'href' in tape ? (
                  <a href={tape.href} className="block text-[17px] font-semibold text-[#121212] hover:text-[#F25C1F] sm:text-[18px]">
                    {tape.value}
                  </a>
                ) : (
                  <span className="block text-[17px] font-semibold text-[#121212] sm:text-[18px]">
                    {tape.value}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <Link to="/join" className="scrawl-btn mt-2">
            <span>Join a Saturday</span>
            <ArrowRight aria-hidden="true" className="scrawl-btn-arrow h-4 w-4" strokeWidth={2.2} />
          </Link>
        </div>

        <figure className="scrawl-sat-photo scrawl-sticker aspect-[4/3] self-start rotate-[3deg]">
          <img
            src="/images/drive/school-aug22-desk.webp"
            alt="EWT volunteers guiding students around wooden classroom desks on a Saturday visit"
            loading="lazy"
            className="scrawl-sticker-img object-[50%_20%]"
          />
        </figure>
      </section>

      {/* RSVP Dialog */}
      <Dialog open={activeEvent !== null} onOpenChange={(open) => { if (!open) setActiveEvent(null); }}>
        <DialogContent className="max-w-md rounded-[30px] border-[1.5px] border-[#121212] bg-[#E6E6E2] p-7 text-[#121212]">
          {activeEvent && (
            <>
              <DialogHeader className="text-left">
                <p className="inline-flex w-fit items-center rounded-full border-[1.5px] border-[#121212] bg-[#F8CC2E] px-3 py-1 font-mono-label text-[12px] font-semibold text-[#121212]">
                  {activeEvent.date}
                </p>
                <DialogTitle className="mt-2 scrawl-display-sm text-[26px] text-[#121212]">
                  {activeEvent.title}
                </DialogTitle>
                <DialogDescription className="text-[14px] text-[#4A4A46]">
                  Three fields. Saved on this device with an instant .ics file.
                </DialogDescription>
              </DialogHeader>

              {rsvpDone ? (
                <div className="mt-3 space-y-5">
                  <p className="rounded-[18px] bg-white p-4 text-[15px] leading-relaxed text-[#121212]">
                    Saved locally for <strong>{activeEvent.title}</strong> ({activeEvent.date} at {activeEvent.location}).
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        downloadIcsFile({
                          title: activeEvent.title,
                          isoDate: activeEvent.isoDate,
                          location: activeEvent.location,
                          description: activeEvent.summary,
                        })
                      }
                      className="scrawl-btn"
                    >
                      <span>Download .ics</span>
                      <ArrowRight aria-hidden="true" className="scrawl-btn-arrow h-4 w-4" />
                    </button>
                    <Link to="/passport" className="scrawl-link text-[#121212]">
                      <span>See passport →</span>
                      <ScrawlLinkLine />
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="mt-2 space-y-4">
                  <div>
                    <label htmlFor="hub-rsvp-name" className="font-mono-label text-[12px] font-medium text-[#4A4A46]">
                      Your name
                    </label>
                    <input
                      id="hub-rsvp-name"
                      required
                      type="text"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 min-h-[46px] w-full rounded-[14px] border-[1.5px] border-[#121212]/25 bg-white px-4 text-[15px] text-[#121212] focus:border-[#121212] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="hub-rsvp-contact" className="font-mono-label text-[12px] font-medium text-[#4A4A46]">
                      Email or phone
                    </label>
                    <input
                      id="hub-rsvp-contact"
                      required
                      type="text"
                      value={rsvpContact}
                      onChange={(e) => setRsvpContact(e.target.value)}
                      placeholder="you@college.edu"
                      className="mt-1.5 min-h-[46px] w-full rounded-[14px] border-[1.5px] border-[#121212]/25 bg-white px-4 text-[15px] text-[#121212] focus:border-[#121212] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="hub-rsvp-role" className="font-mono-label text-[12px] font-medium text-[#4A4A46]">
                      Joining as
                    </label>
                    <select
                      id="hub-rsvp-role"
                      value={rsvpRole}
                      onChange={(e) => setRsvpRole(e.target.value as 'Volunteer' | 'Attendee' | 'Observer')}
                      className="mt-1.5 min-h-[46px] w-full rounded-[14px] border-[1.5px] border-[#121212]/25 bg-white px-4 text-[15px] text-[#121212] focus:border-[#121212] focus:outline-none"
                    >
                      <option value="Volunteer">Volunteer</option>
                      <option value="Attendee">Attendee</option>
                      <option value="Observer">Observer</option>
                    </select>
                  </div>
                  <button type="submit" className="scrawl-btn w-full justify-center">
                    <span>Save RSVP locally</span>
                    <ArrowRight aria-hidden="true" className="scrawl-btn-arrow h-4 w-4" />
                  </button>
                </form>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
