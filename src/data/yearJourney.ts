export type JourneyLayoutVariant =
  | 'reel-left'
  | 'reel-right'
  | 'gallery-spread'
  | 'split-collage';

export interface JourneyPhoto {
  src: string;
  alt: string;
  caption?: string;
  focusClass?: string;
}

export interface JourneyReel {
  src: string;
  poster: string;
  label: string;
  durationHint?: string;
}

export type JourneyDisplayFont = 'poster' | 'puff' | 'brush' | 'zine';

export interface JourneyChapter {
  id: string;
  num: string;
  month: 'JUL' | 'AUG' | 'SEP' | 'OCT' | 'BEYOND';
  date: string;
  title: string;
  displayFont?: JourneyDisplayFont;
  tagline: string;
  story: string;
  location: string;
  partner: string;
  pageRef: string;
  epiphanyPage: number;
  route: string;
  ctaLabel?: string;
  /** Solid dark background hue the entire page morphs into when this chapter leads. */
  bgColor: string;
  /** Warm accent highlight (no purple/violet). */
  accent: string;
  layout: JourneyLayoutVariant;
  quote?: { text: string; by: string };
  highlights: string[];
  reel?: JourneyReel;
  photos: JourneyPhoto[];
}

export const YEAR_JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: 'ch-01-karnival',
    num: '01',
    month: 'JUL',
    date: '3 Jul 2026',
    displayFont: 'brush',
    title: 'Karnival',
    tagline: 'Before the forms went out, we put a mic on stage.',
    story:
      'Incoming students usually hear about extension work through noticeboards. Karnival flipped that first impression: foot bowling, ring toss, karaoke, stand-up comedy, and music filled campus ten days before recruitment opened.',
    location: 'TCET Campus',
    partner: 'TCET-EWT',
    pageRef: 'Epiphany 8.1 p.31',
    epiphanyPage: 31,
    route: '/stories/karnival',
    bgColor: '#24120D',
    accent: '#FF5A2A',
    layout: 'split-collage',
    quote: {
      text: 'Students met the 2026-27 team in person ten days before the Membership Drive opened.',
      by: 'Field log · p.31',
    },
    highlights: ['Foot bowling & ring toss', 'Karaoke & stand-up', 'Pre-membership kickoff'],
    photos: [
      {
        src: '/images/p31_x2827.webp',
        alt: 'Two EWT student volunteers hosting on stage during Karnival',
        caption: 'Main stage hosting · p.31',
        focusClass: 'object-[50%_18%]',
      },
      {
        src: '/images/p30_x2815.webp',
        alt: 'EWT volunteers gathered behind white illuminated EWT letters',
        caption: 'Team behind EWT letters · p.30',
        focusClass: 'object-[50%_16%]',
      },
      {
        src: '/images/p30_x2816.webp',
        alt: 'Volunteers performing a humorous laptop skit titled What Do You Mean in the campus hallway',
        caption: 'Hallway skit · p.30',
        focusClass: 'object-[50%_20%]',
      },
    ],
  },
  {
    id: 'ch-02-membership',
    num: '02',
    month: 'JUL',
    date: '13-15 Jul 2026',
    displayFont: 'poster',
    title: 'Membership Drive',
    tagline: 'Three days, dozens of classrooms, one honest pitch.',
    story:
      'Core leads walked into engineering divisions across TCET to explain what weekend extension work actually takes: no hollow resume lines, just showing up for children, craft stalls, and print deadlines.',
    location: 'TCET Classrooms',
    partner: 'TCET-EWT',
    pageRef: 'Epiphany 8.1 p.33',
    epiphanyPage: 33,
    route: '/join',
    ctaLabel: 'Join the chapter',
    bgColor: '#261D0C',
    accent: '#EBB736',
    layout: 'gallery-spread',
    highlights: ['3-day classroom run', 'All branches open', 'Free to join'],
    photos: [
      {
        src: '/images/p33_x2847.webp',
        alt: 'EWT volunteers briefing engineering students during the July Membership Drive',
        caption: 'Classroom briefing · p.33',
        focusClass: 'object-[50%_20%]',
      },
      {
        src: '/images/p33_x2848.webp',
        alt: 'Second classroom recruitment session introducing TCET-EWT drives',
        caption: 'Programme pitch · p.33',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/p33_x2849.webp',
        alt: 'EWT volunteers smiling together in the TCET courtyard beside the college bus',
        caption: 'Campus courtyard squad · p.33',
        focusClass: 'object-[50%_20%]',
      },
    ],
  },
  {
    id: 'ch-03-trishool',
    num: '03',
    month: 'JUL',
    date: '17-18 Jul 2026',
    displayFont: 'zine',
    title: 'Trishool 3.0',
    tagline: 'Opening the chapter to every screen and branch on campus.',
    story:
      'Between lectures and labs, Trishool 3.0 moved online with four open tracks: BGMI, Chess, Free Fire, and Scribble. It brought new faces into the committee circle ahead of orientation week.',
    location: 'Online · Campus-wide',
    partner: 'TCET-EWT',
    pageRef: 'Epiphany 8.1 p.32',
    epiphanyPage: 32,
    route: '/stories/trishool-3',
    bgColor: '#1E1410',
    accent: '#F26B45',
    layout: 'reel-right',
    highlights: ['BGMI & Free Fire', 'Chess & Scribble', 'Confirmed v3.0 · p.32'],
    reel: {
      src: '/videos/team-photoshoot.mp4',
      poster: '/images/drive/poster-team-photoshoot.webp',
      label: 'Team reveal reel',
      durationHint: 'Live loop',
    },
    photos: [
      {
        src: '/images/p30_x2814.webp',
        alt: 'TCET-EWT team cohort in the brick courtyard who organised Trishool 3.0',
        caption: 'Committee courtyard · p.30',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/drive/cohort-boys.webp',
        alt: 'TCET-EWT volunteer boys squad smiling together on campus',
        caption: 'Campus crew',
        focusClass: 'object-[50%_18%]',
      },
      {
        src: '/images/p32_x2841.webp',
        alt: 'BGMI Victory Time match screenshot from Trishool 3.0 online gaming festival',
        caption: 'Trishool 3.0 BGMI · p.32',
        focusClass: 'object-[50%_25%]',
      },
    ],
  },
  {
    id: 'ch-04-orientation',
    num: '04',
    month: 'JUL',
    date: '24 Jul 2026',
    displayFont: 'poster',
    title: 'EWT Orientation',
    tagline: 'Shared ground rules before the first Saturday bell.',
    story:
      'Former mentor Dr. Ela Agarkar joined Programme Officers Dr. Nidhi Tiwari and Mr. Mahesh Biradar to walk new volunteers through the UGC Lifelong Learning and Extension mandate, ethics, and semester duties.',
    location: 'TCET Auditorium',
    partner: 'ES&H / SSW Faculty',
    pageRef: 'Epiphany 8.1 p.34',
    epiphanyPage: 34,
    route: '/stories/orientation',
    bgColor: '#0E1C24',
    accent: '#63A4BC',
    layout: 'split-collage',
    quote: {
      text: 'University of Mumbai, Dept. of Lifelong Learning & Extension. EWT, a part of TCET.',
      by: 'Orientation slide · p.34',
    },
    highlights: ['Faculty guidance', 'UGC extension mandate', 'Role onboarding'],
    photos: [
      {
        src: '/images/p34_x2850.webp',
        alt: 'Faculty guides and newly joined EWT volunteers posed together at orientation',
        caption: '24 Jul cohort · p.34',
        focusClass: 'object-[50%_20%]',
      },
      {
        src: '/images/p34_x2851.webp',
        alt: 'Orientation slide displaying University of Mumbai DLLE affiliation',
        caption: 'DLLE mandate slide · p.34',
        focusClass: 'object-[50%_28%]',
      },
      {
        src: '/images/p30_x2817.webp',
        alt: 'Six TCET-EWT core leads posed in formal blazers on the campus lawn',
        caption: 'Core leads in blazers · p.30',
        focusClass: 'object-[50%_18%]',
      },
    ],
  },
  {
    id: 'ch-05-school-visits',
    num: '05',
    month: 'AUG',
    date: 'Weekends · Jul-Oct',
    displayFont: 'puff',
    title: 'School Visits',
    tagline: 'The heartbeat of the year: notebooks, patience, and laughter.',
    story:
      'Every weekend, volunteers travel to Vidya Vikas School and Matrubhumi School for steady homework help, alphabet practice, sketching, and classroom games. Epiphany Vol. 8.1 p.3 records 50 to 100 children reached each month.',
    location: 'Vidya Vikas & Matrubhumi',
    partner: 'Partner Schools',
    pageRef: 'Epiphany 8.1 p.35',
    epiphanyPage: 35,
    route: '/stories/school-visits',
    bgColor: '#0D211B',
    accent: '#4DA893',
    layout: 'reel-left',
    quote: {
      text: 'Sometimes, the most meaningful journeys begin with a simple decision to serve.',
      by: 'Soumili Das, President · p.28',
    },
    highlights: ['50-100 children / mo', 'Alphabet & homework help', '2 partner schools'],
    reel: {
      src: '/videos/school-visit.mp4',
      poster: '/images/drive/poster-school-visit.webp',
      label: 'Weekend classroom reel',
      durationHint: 'Live loop',
    },
    photos: [
      {
        src: '/images/drive/school-aug1-group.webp',
        alt: 'Volunteers and Vidya Vikas School students grouped together on 1 August',
        caption: '1 Aug school visit',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/school-aug22-desk.webp',
        alt: 'Volunteers helping students work at classroom desks on 22 August',
        caption: '22 Aug desk session',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/drive/school-sep11-mentoring.webp',
        alt: 'One-on-one mentoring during the 11 September school visit',
        caption: '11 Sep mentoring',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/drive/school-sep11-notebooks.webp',
        alt: 'Students showing neat handwritten notebooks on 11 September',
        caption: 'Practice notebooks',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/p35_x2858.webp',
        alt: 'Two Matrubhumi School students holding open alphabet practice notebooks',
        caption: 'Matrubhumi School · p.35',
        focusClass: 'object-[50%_18%]',
      },
      {
        src: '/images/p35_x2859.webp',
        alt: 'Smiling Vidya Vikas School student seated during a weekend session',
        caption: 'Vidya Vikas · p.35',
        focusClass: 'object-[50%_18%]',
      },
      {
        src: '/images/drive/school-aug22-girl.webp',
        alt: 'School student working focused on her drawing on 22 August',
        caption: 'Art focus · 22 Aug',
        focusClass: 'object-[50%_20%]',
      },
      {
        src: '/images/drive/school-sep11-class.webp',
        alt: 'Full classroom view during the 11 September weekend session',
        caption: 'Full classroom · 11 Sep',
        focusClass: 'object-[50%_25%]',
      },
    ],
  },
  {
    id: 'ch-06-pen-and-pixel',
    num: '06',
    month: 'AUG',
    date: '7 Aug 2026',
    displayFont: 'zine',
    title: 'Pen & Pixel',
    tagline: 'Campus debate turned straight into 20 printed magazine pages.',
    story:
      'Two parallel rooms ran on the same Friday: longhand essay writing at classroom desks and digital poster design in the computer labs. Road safety, addiction, competitive exams, and AI in education jumped straight into Epiphany Vol. 8.1 pages 8 to 27.',
    location: 'TCET Labs & Classrooms',
    partner: 'TCET-EWT',
    pageRef: 'Epiphany 8.1 p.36',
    epiphanyPage: 36,
    route: '/stories/pen-and-pixel',
    bgColor: '#1F160B',
    accent: '#E6A93C',
    layout: 'reel-right',
    highlights: ['Essay writing track', 'Digital poster lab', 'Filled pages 8-27'],
    reel: {
      src: '/videos/pen-and-pixel.mp4',
      poster: '/images/drive/poster-pen-and-pixel.webp',
      label: 'Pen & Pixel reel',
      durationHint: 'Live loop',
    },
    photos: [
      {
        src: '/images/drive/pen-pixel-lab.webp',
        alt: 'Students designing digital posters in the TCET computer lab',
        caption: 'Poster lab session',
        focusClass: 'object-[50%_24%]',
      },
      {
        src: '/images/p36_x2868.webp',
        alt: 'Pen and Pixel winners holding certificates beside the smartboard',
        caption: 'Winners & topics · p.36',
        focusClass: 'object-[50%_18%]',
      },
      {
        src: '/images/p36_x2869.webp',
        alt: 'Students writing longhand essays during Pen and Pixel',
        caption: 'Article track · p.36',
        focusClass: 'object-[50%_24%]',
      },
      {
        src: '/images/p36_x2870.webp',
        alt: 'Computer monitors displaying student digital poster drafts',
        caption: 'Lab monitors · p.36',
        focusClass: 'object-[50%_28%]',
      },
      {
        src: '/images/drive/pen-pixel-promo.webp',
        alt: 'Pen and Pixel event promotional frame from campus drive',
        caption: 'Event poster frame',
        focusClass: 'object-[50%_22%]',
      },
    ],
  },
  {
    id: 'ch-07-awareness-tiranga',
    num: '07',
    month: 'AUG',
    date: '14 Aug 2026',
    displayFont: 'brush',
    title: 'Tiranga & Anti-Ragging',
    tagline: 'Street plays and flags that moved compliance into conversation.',
    story:
      'Alongside TSDW on Independence Day eve, EWT volunteers carried flags in the Tiranga Rally and staged a raw Anti-Ragging Week street play, turning posters students usually ignore into a peer-to-peer moment on stage.',
    location: 'TCET Campus & Worli',
    partner: 'TSDW (campus-wide)',
    pageRef: 'Epiphany 8.1 p.40',
    epiphanyPage: 40,
    route: '/stories/awareness',
    bgColor: '#29100E',
    accent: '#F0533C',
    layout: 'reel-left',
    highlights: ['TSDW Tiranga Rally', 'Anti-Ragging street play', 'Campus-wide joint'],
    reel: {
      src: '/videos/tiranga-rally.mp4',
      poster: '/images/drive/poster-tiranga-rally.webp',
      label: 'Tiranga Rally reel',
      durationHint: 'Live loop',
    },
    photos: [
      {
        src: '/images/drive/worli-tiranga-1.webp',
        alt: 'EWT volunteers carrying the tricolour at the Worli Tiranga Rally',
        caption: 'Worli Tiranga Rally',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/worli-tiranga-2.webp',
        alt: 'Second frame from the Worli Tiranga Rally street march',
        caption: 'Rally march',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/rally-aug14-flags.webp',
        alt: 'Students holding flags during the 14 August rally on campus',
        caption: '14 Aug flags',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/anti-ragging-team.webp',
        alt: 'EWT team performers gathered after the Anti-Ragging Week street play',
        caption: 'Street play cast',
        focusClass: 'object-[50%_20%]',
      },
      {
        src: '/images/p40_x2892.webp',
        alt: 'Volunteers acting out the Anti-Ragging Week role play on stage',
        caption: 'TSDW stage · p.40',
        focusClass: 'object-[50%_22%]',
      },
    ],
  },
  {
    id: 'ch-08-rakhi-stall',
    num: '08',
    month: 'AUG',
    date: '21 Aug 2026',
    displayFont: 'puff',
    title: 'Rakhi Stall · Seva Vivek',
    tagline: 'Direct campus buyers meeting rural craft with zero middlemen.',
    story:
      'For one bright Friday in the TCET lobby, we laid out handmade rakhis crafted by tribal women in partnership with Seva Vivek. Every thread connected festival spending on campus straight to artisan livelihoods.',
    location: 'TCET Lobby Area',
    partner: 'Seva Vivek',
    pageRef: 'Epiphany 8.1 p.37',
    epiphanyPage: 37,
    route: '/stories/rakhi-stall',
    bgColor: '#24140D',
    accent: '#E5954A',
    layout: 'reel-right',
    highlights: ['Handmade tribal rakhis', 'TCET lobby stall', 'Seva Vivek partner'],
    reel: {
      src: '/videos/rakhi-stall.mp4',
      poster: '/images/drive/poster-rakhi-stall.webp',
      label: 'Lobby stall reel',
      durationHint: 'Live loop',
    },
    photos: [
      {
        src: '/images/drive/rakhi-stall-lobby.webp',
        alt: 'Students browsing handmade rakhis at the sunlit TCET lobby stall',
        caption: 'TCET lobby table',
        focusClass: 'object-[50%_28%]',
      },
      {
        src: '/images/drive/rakhi-stall-close.webp',
        alt: 'Close view of packaged handmade rakhis crafted by tribal women',
        caption: 'Handmade craft closeup',
        focusClass: 'object-[50%_35%]',
      },
      {
        src: '/images/p37_x2873.webp',
        alt: 'Volunteers and buyers inspecting rakhis during the Seva Vivek stall',
        caption: 'Archive frame · p.37',
        focusClass: 'object-[50%_22%]',
      },
    ],
  },
  {
    id: 'ch-09-swachhata',
    num: '09',
    month: 'SEP',
    date: 'Sep 2026',
    displayFont: 'poster',
    title: 'Swachhata Pakhwada',
    tagline: 'Less lecturing about cleanliness. More hands building habits.',
    story:
      'At Matrubhumi School, volunteers replaced passive slides with the hands-on Clean Classroom activity, hygiene discussions, and creative drawings so younger students practiced caring for a shared space together.',
    location: 'Matrubhumi School',
    partner: 'Matrubhumi School',
    pageRef: 'Epiphany 8.1 p.38',
    epiphanyPage: 38,
    route: '/stories/swachhata-pakhwada',
    bgColor: '#102124',
    accent: '#59B4A6',
    layout: 'gallery-spread',
    highlights: ['Clean Classroom drive', 'Student drawings', 'Hygiene & habit'],
    photos: [
      {
        src: '/images/drive/swachhata-drawings.webp',
        alt: 'Students holding their bright drawings high during Swachhata Pakhwada',
        caption: 'Student artworks',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/swachhata-hands.webp',
        alt: 'Students participating in the hands-on cleanliness session',
        caption: 'Clean Classroom hands-on',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/p38_swachhata_1.webp',
        alt: 'Volunteers and Matrubhumi students gathered inside the classroom',
        caption: 'Group frame · p.38',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/p38_swachhata_2.webp',
        alt: 'Volunteers presenting sustainability slides on a laptop',
        caption: 'Slide briefing · p.38',
        focusClass: 'object-[50%_22%]',
      },
    ],
  },
  {
    id: 'ch-10-save-art',
    num: '10',
    month: 'SEP',
    date: 'Sep 2026',
    displayFont: 'puff',
    title: 'Save Art Foundation',
    tagline: 'A full morning of Ganesha sketches, colour, and prizes.',
    story:
      'Alongside Save Art Foundation at Vidya Vikas School, volunteers brought paper, crayons, group games, and first-to-third prizes so students could trade textbook drills for a morning of pure making.',
    location: 'Vidya Vikas School',
    partner: 'Save Art Foundation',
    pageRef: 'Epiphany 8.1 p.39',
    epiphanyPage: 39,
    route: '/stories/save-art-foundation',
    bgColor: '#25170B',
    accent: '#E8B24A',
    layout: 'split-collage',
    highlights: ['Ganesha sketching', 'Partner NGO session', 'Student prizes'],
    photos: [
      {
        src: '/images/p39_x2888.webp',
        alt: 'Students and volunteers holding Ganesha drawings beside the Save Art whiteboard',
        caption: 'Finished sketches · p.39',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/drive/save-art-board.webp',
        alt: 'Save Art Foundation collaboration session board and participants',
        caption: 'Workshop board',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/p28_x2806.webp',
        alt: 'Vidya Vikas students colouring sketches together at classroom desks',
        caption: 'Colouring desks · p.28',
        focusClass: 'object-[50%_25%]',
      },
    ],
  },
  {
    id: 'ch-11-bhajan-sandhya',
    num: '11',
    month: 'OCT',
    date: '1 Oct 2026',
    displayFont: 'brush',
    title: 'Bhajan Sandhya',
    tagline: 'Eight student singers representing TCET at the Gateway of India.',
    story:
      'As evening settled over the harbour for Gandhi Jayanti, eight singers from TCET-EWT stood inside Mumbai University’s musical tribute at the Gateway of India, carrying the chapter from Kandivali classrooms to the city stage.',
    location: 'Gateway of India, Mumbai',
    partner: 'Mumbai University',
    pageRef: 'Epiphany 8.1 p.41',
    epiphanyPage: 41,
    route: '/stories/bhajan-sandhya',
    bgColor: '#0B1A22',
    accent: '#F28E43',
    layout: 'reel-left',
    quote: {
      text: 'You start with "what\'s in it for me?" and slowly it turns into "who needs us?"',
      by: 'Harsh Singh, Vice President · p.42',
    },
    highlights: ['8 student singers', 'Gateway of India', 'Mumbai University'],
    reel: {
      src: '/videos/epiphany-launch.mp4',
      poster: '/images/drive/poster-epiphany-launch.webp',
      label: 'Epiphany launch reel',
      durationHint: 'Live loop',
    },
    photos: [
      {
        src: '/images/p41_x2896.webp',
        alt: 'Eight TCET-EWT student singers gathered at the Gateway of India for Bhajan Sandhya',
        caption: 'Gateway of India · p.41',
        focusClass: 'object-[50%_20%]',
      },
      {
        src: '/images/epiphany_cover.webp',
        alt: 'Epiphany Volume 8.1 printed magazine cover',
        caption: 'Epiphany Vol. 8.1 cover',
        focusClass: 'object-[50%_20%]',
      },
      {
        src: '/images/p45_x2905.webp',
        alt: 'EWT community training graphic recorded in Epiphany Vol. 8.1',
        caption: 'Community training · p.45',
        focusClass: 'object-[50%_22%]',
      },
    ],
  },
  {
    id: 'ch-12-beyond',
    num: '12',
    month: 'BEYOND',
    date: 'Oct 2026 & Archive',
    displayFont: 'zine',
    title: 'Diwali, SLP & Beyond',
    tagline: 'What kept rolling after the October pages went to press.',
    story:
      'From the Student Leadership Program at Samvardhan to festive Diwali gifting rows and the 23 October Matrubhumi courtyard drive, the extra reel from our Drive proves extension work never clocks out when the magazine closes.',
    location: 'Samvardhan & Matrubhumi',
    partner: 'Drive field archive',
    pageRef: 'Drive archive · 2026',
    epiphanyPage: 41,
    route: '/epiphany',
    ctaLabel: 'Open Epiphany archive',
    bgColor: '#19130D',
    accent: '#F59F3D',
    layout: 'gallery-spread',
    highlights: ['SLP Samvardhan', 'Diwali gifting rows', '23 Oct Matrubhumi'],
    photos: [
      {
        src: '/images/drive/slp-day1-banner.webp',
        alt: 'Student Leadership Program Day 1 group beneath the event banner',
        caption: 'SLP Day 1',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/slp-day2-samvardhan.webp',
        alt: 'SLP Day 2 community training session at Samvardhan',
        caption: 'Samvardhan Day 2',
        focusClass: 'object-[50%_25%]',
      },
      {
        src: '/images/drive/slp-day2-stage.webp',
        alt: 'Stage speakers and volunteers during SLP Day 2',
        caption: 'SLP Day 2 stage',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/drive/diwali-classroom.webp',
        alt: 'Classroom celebration during Diwali school outreach',
        caption: 'Diwali classroom',
        focusClass: 'object-[50%_24%]',
      },
      {
        src: '/images/drive/diwali-gifts.webp',
        alt: 'Volunteers handing out Diwali gifts to students',
        caption: 'Diwali gifting',
        focusClass: 'object-[50%_24%]',
      },
      {
        src: '/images/drive/diwali-rows.webp',
        alt: 'Rows of gifts prepared during the Diwali outreach drive',
        caption: 'Gift rows',
        focusClass: 'object-[50%_30%]',
      },
      {
        src: '/images/drive/matrubhumi-oct23-team.webp',
        alt: 'Volunteers gathered at Matrubhumi School on 23 October',
        caption: 'Matrubhumi · 23 Oct',
        focusClass: 'object-[50%_22%]',
      },
      {
        src: '/images/drive/matrubhumi-oct23-yard.webp',
        alt: 'Outdoor courtyard activity at Matrubhumi School on 23 October',
        caption: 'Courtyard · 23 Oct',
        focusClass: 'object-[50%_25%]',
      },
    ],
  },
];

export interface TunnelSlide {
  src: string;
  label: string;
  dateTag: string;
  /** Exact section DOM id so each event's photos appear while traveling through that event. */
  sectionId: string;
}

/**
 * 64 strictly unique, visually audited event photographs mapped to the exact
 * chapter you are scrolling past (no duplicate crops, no cutouts, no mismatched portraits).
 */
export const TUNNEL_SLIDES: TunnelSlide[] = [
  // Prologue opener
  { src: '/images/p30_x2815.webp', label: 'EWT 2026-27', dateTag: 'OPENING', sectionId: 'prologue' },
  { src: '/images/drive/cohort-blazers-close.webp', label: 'CORE COHORT', dateTag: '2026-27', sectionId: 'prologue' },
  // Ch 01 · Karnival (Jul 03)
  { src: '/images/p31_x2827.webp', label: 'KARNIVAL', dateTag: 'JUL 03', sectionId: 'ch-01-karnival' },
  { src: '/images/p30_x2816.webp', label: 'HALLWAY SKIT', dateTag: 'JUL 03', sectionId: 'ch-01-karnival' },
  // Ch 02 · Membership Drive (Jul 13-15)
  { src: '/images/p33_x2847.webp', label: 'MEMBERSHIP', dateTag: 'JUL 13', sectionId: 'ch-02-membership' },
  { src: '/images/p33_x2848.webp', label: 'CLASS PITCH', dateTag: 'JUL 14', sectionId: 'ch-02-membership' },
  { src: '/images/p33_x2849.webp', label: 'RECRUITMENT', dateTag: 'JUL 15', sectionId: 'ch-02-membership' },
  // Ch 03 · Trishool 3.0 (Jul 17-18)
  { src: '/images/p30_x2814.webp', label: 'TRISHOOL 3.0', dateTag: 'JUL 17', sectionId: 'ch-03-trishool' },
  { src: '/images/p32_x2841.webp', label: 'BGMI FINAL', dateTag: 'JUL 18', sectionId: 'ch-03-trishool' },
  { src: '/images/drive/cohort-boys.webp', label: 'SQUAD', dateTag: 'JUL 17', sectionId: 'ch-03-trishool' },
  { src: '/images/drive/poster-team-photoshoot.webp', label: 'TEAM REEL', dateTag: 'JUL 18', sectionId: 'ch-03-trishool' },
  // Ch 04 · Orientation (Jul 24)
  { src: '/images/p34_x2850.webp', label: 'ORIENTATION', dateTag: 'JUL 24', sectionId: 'ch-04-orientation' },
  { src: '/images/p34_x2851.webp', label: 'DLLE MANDATE', dateTag: 'JUL 24', sectionId: 'ch-04-orientation' },
  { src: '/images/p30_x2817.webp', label: 'CORE LEADS', dateTag: 'JUL 24', sectionId: 'ch-04-orientation' },
  // Ch 05 · School Visits (Aug-Sep)
  { src: '/images/drive/school-aug1-group.webp', label: 'VIDYA VIKAS', dateTag: 'AUG 01', sectionId: 'ch-05-school-visits' },
  { src: '/images/p30_x2818.webp', label: 'SCHOOL VISIT', dateTag: 'AUG 01', sectionId: 'ch-05-school-visits' },
  { src: '/images/drive/school-aug22-desk.webp', label: 'DESK HELP', dateTag: 'AUG 22', sectionId: 'ch-05-school-visits' },
  { src: '/images/drive/school-aug22-girl.webp', label: 'ART FOCUS', dateTag: 'AUG 22', sectionId: 'ch-05-school-visits' },
  { src: '/images/drive/school-sep11-mentoring.webp', label: 'MENTORING', dateTag: 'SEP 11', sectionId: 'ch-05-school-visits' },
  { src: '/images/drive/school-sep11-notebooks.webp', label: 'NOTEBOOKS', dateTag: 'SEP 11', sectionId: 'ch-05-school-visits' },
  { src: '/images/drive/school-sep11-class.webp', label: 'CLASSROOM', dateTag: 'SEP 11', sectionId: 'ch-05-school-visits' },
  { src: '/images/p35_x2858.webp', label: 'MATRUBHUMI', dateTag: 'AUG 01', sectionId: 'ch-05-school-visits' },
  { src: '/images/p35_x2859.webp', label: 'WEEKEND', dateTag: 'AUG 22', sectionId: 'ch-05-school-visits' },
  { src: '/images/drive/poster-school-visit.webp', label: 'VISIT REEL', dateTag: 'AUG 01', sectionId: 'ch-05-school-visits' },
  // Ch 06 · Pen & Pixel (Aug 07)
  { src: '/images/drive/pen-pixel-lab.webp', label: 'PEN & PIXEL', dateTag: 'AUG 07', sectionId: 'ch-06-pen-and-pixel' },
  { src: '/images/p36_x2868.webp', label: 'WINNERS', dateTag: 'AUG 07', sectionId: 'ch-06-pen-and-pixel' },
  { src: '/images/p36_x2869.webp', label: 'ESSAY TRACK', dateTag: 'AUG 07', sectionId: 'ch-06-pen-and-pixel' },
  { src: '/images/p36_x2870.webp', label: 'POSTER LAB', dateTag: 'AUG 07', sectionId: 'ch-06-pen-and-pixel' },
  { src: '/images/drive/pen-pixel-promo.webp', label: 'PROMO FRAME', dateTag: 'AUG 07', sectionId: 'ch-06-pen-and-pixel' },
  { src: '/images/drive/poster-pen-and-pixel.webp', label: 'PIXEL REEL', dateTag: 'AUG 07', sectionId: 'ch-06-pen-and-pixel' },
  // Ch 07 · Tiranga & Anti-Ragging (Aug 14)
  { src: '/images/drive/worli-tiranga-1.webp', label: 'WORLI RALLY', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  { src: '/images/drive/worli-tiranga-2.webp', label: 'TIRANGA', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  { src: '/images/drive/rally-aug14-flags.webp', label: 'FLAG MARCH', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  { src: '/images/p30_x2820.webp', label: 'TRICOLOUR', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  { src: '/images/drive/anti-ragging-team.webp', label: 'STREET PLAY', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  { src: '/images/p40_x2892.webp', label: 'TSDW STAGE', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  { src: '/images/drive/poster-tiranga-rally.webp', label: 'RALLY REEL', dateTag: 'AUG 14', sectionId: 'ch-07-awareness-tiranga' },
  // Ch 08 · Rakhi Stall (Aug 21)
  { src: '/images/drive/rakhi-stall-lobby.webp', label: 'RAKHI STALL', dateTag: 'AUG 21', sectionId: 'ch-08-rakhi-stall' },
  { src: '/images/drive/rakhi-stall-close.webp', label: 'SEVA VIVEK', dateTag: 'AUG 21', sectionId: 'ch-08-rakhi-stall' },
  { src: '/images/p37_x2873.webp', label: 'LOBBY CRAFT', dateTag: 'AUG 21', sectionId: 'ch-08-rakhi-stall' },
  { src: '/images/drive/poster-rakhi-stall.webp', label: 'STALL REEL', dateTag: 'AUG 21', sectionId: 'ch-08-rakhi-stall' },
  // Ch 09 · Swachhata Pakhwada (Sep)
  { src: '/images/drive/swachhata-drawings.webp', label: 'SWACHHATA', dateTag: 'SEP 05', sectionId: 'ch-09-swachhata' },
  { src: '/images/drive/swachhata-hands.webp', label: 'CLEAN CLASS', dateTag: 'SEP 05', sectionId: 'ch-09-swachhata' },
  { src: '/images/p38_swachhata_1.webp', label: 'MATRUBHUMI', dateTag: 'SEP 05', sectionId: 'ch-09-swachhata' },
  { src: '/images/p38_swachhata_2.webp', label: 'SUSTAINABILITY', dateTag: 'SEP 05', sectionId: 'ch-09-swachhata' },
  // Ch 10 · Save Art Foundation (Sep)
  { src: '/images/p39_x2888.webp', label: 'SAVE ART', dateTag: 'SEP 18', sectionId: 'ch-10-save-art' },
  { src: '/images/drive/save-art-board.webp', label: 'WORKSHOP', dateTag: 'SEP 18', sectionId: 'ch-10-save-art' },
  { src: '/images/p28_x2806.webp', label: 'COLOURING', dateTag: 'SEP 18', sectionId: 'ch-10-save-art' },
  // Ch 11 · Bhajan Sandhya (Oct 01)
  { src: '/images/p41_x2896.webp', label: 'GATEWAY', dateTag: 'OCT 01', sectionId: 'ch-11-bhajan-sandhya' },
  { src: '/images/drive/poster-epiphany-launch.webp', label: 'LAUNCH REEL', dateTag: 'OCT 01', sectionId: 'ch-11-bhajan-sandhya' },
  // Ch 12 · SLP, Diwali & Matrubhumi (Oct & Beyond)
  { src: '/images/drive/slp-day1-banner.webp', label: 'SLP DAY 1', dateTag: 'OCT 20', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/slp-day2-samvardhan.webp', label: 'SAMVARDHAN', dateTag: 'OCT 21', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/slp-day2-stage.webp', label: 'SLP STAGE', dateTag: 'OCT 21', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/diwali-classroom.webp', label: 'DIWALI DRIVE', dateTag: 'OCT 22', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/diwali-gifts.webp', label: 'GIFTING', dateTag: 'OCT 22', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/diwali-rows.webp', label: 'GIFT ROWS', dateTag: 'OCT 22', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/matrubhumi-oct23-team.webp', label: 'MATRUBHUMI', dateTag: 'OCT 23', sectionId: 'ch-12-beyond' },
  { src: '/images/drive/matrubhumi-oct23-yard.webp', label: 'COURTYARD', dateTag: 'OCT 23', sectionId: 'ch-12-beyond' },
  // Achievements & Epiphany ledger (6 distinct preserved magazine covers)
  { src: '/images/epiphany_cover.webp', label: 'EPIPHANY 8.1', dateTag: '2026-27', sectionId: 'achievements' },
  { src: '/images/epiphany_7_2_cover.webp', label: 'VOL 7.2', dateTag: 'ARCHIVE', sectionId: 'achievements' },
  { src: '/images/epiphany_7_1_cover.webp', label: 'VOL 7.1', dateTag: 'ARCHIVE', sectionId: 'achievements' },
  { src: '/images/epiphany_2_1_cover.webp', label: 'VOL 2.1', dateTag: 'ARCHIVE', sectionId: 'achievements' },
  { src: '/images/epiphany_2022_23_cover.webp', label: 'ED IV', dateTag: 'ARCHIVE', sectionId: 'achievements' },
  { src: '/images/epiphany_2020_21_cover.webp', label: '2020-21', dateTag: 'ARCHIVE', sectionId: 'achievements' },
];

export const TUNNEL_IMAGES: string[] = TUNNEL_SLIDES.map((s) => s.src);
