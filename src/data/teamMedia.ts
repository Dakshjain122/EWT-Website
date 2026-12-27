export interface CoreManagerProfile {
  slug: string;
  number: string;
  name: string;
  role: string;
  scheduleMeta: string;
  summary: string;
  povQuote: string;
  povSource: string;
  povPage: number;
  source: string;
  epiphanyPage: number;
  image: string;
  tags: string[];
  tone: 'orange' | 'black' | 'cream';
}

export interface CoreMemberProfile {
  slug: string;
  number: string;
  bgCode: string;
  name: string;
  role: string;
  deskLabel: string;
  summary: string;
  source: string;
  image: string;
  photoTone: 'charcoal' | 'slate' | 'cream' | 'orange';
}

export interface FacultyProfile {
  slug: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  quote: string;
  source: string;
  epiphanyPage: number;
  image: string | null;
  monogram: string;
}

export interface WorkingEditorProfile {
  name: string;
  role: string;
  source: string;
  epiphanyPage: number;
  image: string;
  alt: string;
}

export const CORE_MANAGERS: CoreManagerProfile[] = [
  {
    slug: 'soumili-das',
    number: '01',
    name: 'Soumili Das',
    role: 'President',
    scheduleMeta: 'Executive desk · Vol. 2026-27',
    summary:
      'Leads chapter direction, faculty coordination, and odd-semester outreach across partner schools and campus events.',
    povQuote:
      'Sometimes, the most meaningful journeys begin with a simple decision to serve.',
    povSource: 'Epiphany 8.1 p.28 & p.42',
    povPage: 42,
    source: 'Instagram 25 Sep 2026 (Ddu4XCgo_ik)',
    epiphanyPage: 42,
    image: '/images/team/mgr-soumili-das.webp',
    tags: ['Executive', 'School visits', 'p.28'],
    tone: 'orange',
  },
  {
    slug: 'harsh-singh',
    number: '02',
    name: 'Harsh Singh',
    role: 'Vice President',
    scheduleMeta: 'Operations desk · Vol. 2026-27',
    summary:
      'Pairs with the President to keep weekend visits, campus drives, and volunteer teams moving steady every semester.',
    povQuote:
      'Not credits, but a change in how we see things. You start with \u2018what\u2019s in it for me?\u2019 and slowly it turns into \u2018who needs us?\u2019',
    povSource: 'Epiphany 8.1 p.42',
    povPage: 42,
    source: 'Instagram 25 Sep 2026 (Ddu4OQpIz6D)',
    epiphanyPage: 42,
    image: '/images/team/mgr-harsh-singh.webp',
    tags: ['Operations', 'Mentoring', 'p.42'],
    tone: 'black',
  },
  {
    slug: 'vaishnavi-pathak',
    number: '03',
    name: 'Vaishnavi Pathak',
    role: 'Event Head',
    scheduleMeta: 'Events & staging · Vol. 2026-27',
    summary:
      'Runs scheduling and floor planning from Karnival and Orientation to the Seva Vivek lobby stall and campus plays.',
    povQuote:
      'True education doesn\'t just happen inside a classroom it happens when we step out, look around, and connect with the world.',
    povSource: 'Epiphany 8.1 p.43',
    povPage: 43,
    source: 'Instagram 25 Sep 2026 (Ddu4AF8oPgL)',
    epiphanyPage: 43,
    image: '/images/team/mgr-vaishnavi-pathak.webp',
    tags: ['Events', 'Logistics', 'p.43'],
    tone: 'cream',
  },
  {
    slug: 'daksh-jain',
    number: '04',
    name: 'Daksh Jain',
    role: 'Technical Head',
    scheduleMeta: 'Systems & labs · Vol. 2026-27',
    summary:
      'Oversees technical setups, online event brackets like Trishool 3.0, digital submissions, and chapter web tooling.',
    povQuote:
      'It gives us an opportunity to understand the challenges people face in society and encourages us to become a part of the solution.',
    povSource: 'Epiphany 8.1 p.44',
    povPage: 44,
    source: 'Instagram 25 Sep 2026 (Ddu3yxHofYt)',
    epiphanyPage: 44,
    image: '/images/team/mgr-daksh-jain.webp',
    tags: ['Technical', 'Trishool 3.0', 'p.44'],
    tone: 'black',
  },
  {
    slug: 'rudra-mishra',
    number: '05',
    name: 'Rudra Mishra',
    role: 'Social Media Head',
    scheduleMeta: 'Public records · Vol. 2026-27',
    summary:
      'Publishes drive recaps, the 25 September core reveal archive, and campus callouts on @tcet_ewt.',
    povQuote:
      'I believe that even the smallest effort can create a meaningful change when it is done with dedication and a positive intention.',
    povSource: 'Epiphany 8.1 p.44',
    povPage: 44,
    source: 'Instagram 25 Sep 2026 (Ddu3CPdIhyQ)',
    epiphanyPage: 44,
    image: '/images/team/mgr-rudra-mishra.webp',
    tags: ['Social', '@tcet_ewt', 'p.44'],
    tone: 'orange',
  },
  {
    slug: 'bhumi-sodagara',
    number: '06',
    name: 'Bhumi Sodagara',
    role: 'Magazine Head',
    scheduleMeta: 'Epiphany Vol. 8.1 · p.46',
    summary:
      'Edited and assembled the 50-page Epiphany Vol. 8.1 edition covering student essays, event spreads, and team portraits.',
    povQuote:
      'Each new activity and each visit to schools helps me see the world from other angles and helps me develop as an individual.',
    povSource: 'Epiphany 8.1 p.43',
    povPage: 43,
    source: 'Instagram 25 Sep 2026 (Ddu2apYIquG); Epiphany 8.1 p.46',
    epiphanyPage: 46,
    image: '/images/team/mgr-bhumi-sodagara.webp',
    tags: ['Editorial', '50 pages', 'p.46'],
    tone: 'cream',
  },
];

export const CORE_MEMBERS: CoreMemberProfile[] = [
  {
    slug: 'kirti-yadav',
    number: '01',
    bgCode: 'DOC',
    name: 'Kirti Yadav',
    role: 'Documentation Head',
    deskLabel: 'Records desk',
    summary: 'Compiles event records, reports, and Hindi writing in Epiphany p.23.',
    source: 'Instagram 25 Sep 2026 (Ddu2hgtIDPJ)',
    image: '/images/team/lead-kirti-yadav.webp',
    photoTone: 'charcoal',
  },
  {
    slug: 'naveen-suthar',
    number: '02',
    bgCode: 'DCR',
    name: 'Naveen Suthar',
    role: 'Deputy Creative Head',
    deskLabel: 'Creative desk',
    summary: 'Supports posters, campus displays, and visual assets for every drive.',
    source: 'Instagram 25 Sep 2026 (Ddu28YOocyw)',
    image: '/images/team/lead-naveen-suthar.webp',
    photoTone: 'slate',
  },
  {
    slug: 'simran-chauhan',
    number: '03',
    bgCode: 'CRV',
    name: 'Simran Chauhan',
    role: 'Creative Head',
    deskLabel: 'Design desk',
    summary: 'Leads visual direction for event creatives and wrote Epiphany p.8.',
    source: 'Instagram 25 Sep 2026 (Ddu2-qAoVoM)',
    image: '/images/team/lead-simran-chauhan.webp',
    photoTone: 'cream',
  },
  {
    slug: 'sneha-chaudhary',
    number: '04',
    bgCode: 'PR',
    name: 'Sneha Chaudhary',
    role: 'Sponsorship & PR Head',
    deskLabel: 'Partnerships desk',
    summary: 'Handles outreach communications, partner coordination, and campus PR.',
    source: 'Instagram 25 Sep 2026 (Ddu3jSEotZ_)',
    image: '/images/team/lead-sneha-chaudhary.webp',
    photoTone: 'charcoal',
  },
  {
    slug: 'ansh-nakade',
    number: '05',
    bgCode: 'SPN',
    name: 'Ansh Nakade',
    role: 'Deputy Sponsorship Head',
    deskLabel: 'Outreach desk',
    summary: 'Supports partner liaison and stall operations during campus drives.',
    source: 'Instagram 25 Sep 2026 (Ddu3e7ko_32)',
    image: '/images/team/lead-ansh-nakade.webp',
    photoTone: 'orange',
  },
  {
    slug: 'shubham-tivarekar',
    number: '06',
    bgCode: 'DTC',
    name: 'Shubham Tivarekar',
    role: 'Deputy Technical Head',
    deskLabel: 'Tech desk',
    summary: 'Assists digital poster labs, online brackets, and chapter AV setups.',
    source: 'Instagram 25 Sep 2026 (Ddu3uOTI6Me)',
    image: '/images/team/lead-shubham-tivarekar.webp',
    photoTone: 'slate',
  },
  {
    slug: 'shruti-nale',
    number: '07',
    bgCode: 'CLT',
    name: 'Shruti Nale',
    role: 'Cultural Head',
    deskLabel: 'Stage & music',
    summary: 'Leads cultural programming, awareness plays, and wrote Epiphany p.19.',
    source: 'Instagram 25 Sep 2026 (Ddu3UT5owa2)',
    image: '/images/team/lead-shruti-nale.webp',
    photoTone: 'cream',
  },
  {
    slug: 'aryan-gupta',
    number: '08',
    bgCode: 'DEV',
    name: 'Aryan Gupta',
    role: 'Deputy Event Head',
    deskLabel: 'Field logistics',
    summary: 'Coordinates school visit schedules, attendance rosters, and event setup.',
    source: 'Instagram 25 Sep 2026 (Ddu37vKojL_)',
    image: '/images/team/lead-aryan-gupta.webp',
    photoTone: 'charcoal',
  },
  {
    slug: 'diya-dinesh',
    number: '09',
    bgCode: 'DCL',
    name: 'Diya Dinesh',
    role: 'Deputy Cultural Head',
    deskLabel: 'Performance desk',
    summary: 'Supports rehearsals, street plays, and Bhajan Sandhya participation.',
    source: 'Instagram 25 Sep 2026 (Ddu3NL_oBzm)',
    image: '/images/team/lead-diya-dinesh.webp',
    photoTone: 'orange',
  },
  {
    slug: 'pragya-tripathi',
    number: '10',
    bgCode: 'DDC',
    name: 'Pragya Tripathi',
    role: 'Deputy Documentation Head',
    deskLabel: 'Archive desk',
    summary: 'Supports written field records and authored Epiphany p.16.',
    source: 'Instagram 25 Sep 2026 (Ddu2egsIpLt)',
    image: '/images/team/lead-pragya-tripathi.webp',
    photoTone: 'slate',
  },
];

export const FACULTY_PROFILES: FacultyProfile[] = [
  {
    slug: 'lochan-jolly',
    firstName: 'Lochan',
    lastName: 'Jolly',
    fullName: 'Dr. Lochan Jolly',
    role: 'Dean, Student & Staff Welfare (SSW) · Epiphany p.5, p.48',
    quote:
      'May the enthusiasm, commitment, and purpose of the EWT team inspire each one of us to contribute meaningfully to the world around us.',
    source: 'Epiphany 8.1 p.5, p.48',
    epiphanyPage: 5,
    image: '/images/team/faculty-lochan-jolly.webp',
    monogram: 'LJ',
  },
  {
    slug: 'nidhi-tiwari',
    firstName: 'Nidhi',
    lastName: 'Tiwari',
    fullName: 'Dr. Nidhi Tiwari',
    role: 'Programme Officer, Assistant Professor (ES&H) · Epiphany p.6, p.34, p.48',
    quote:
      'Together, let\'s keep educating minds, empowering communities, and inspiring change. Education is how we truly transform lives.',
    source: 'Epiphany 8.1 p.6, p.34, p.48',
    epiphanyPage: 6,
    image: '/images/team/faculty-nidhi-tiwari.webp',
    monogram: 'NT',
  },
  {
    slug: 'mahesh-biradar',
    firstName: 'Mahesh',
    lastName: 'Biradar',
    fullName: 'Mr. Mahesh Biradar',
    role: 'Programme Officer, Assistant Professor (ES&H) · Epiphany p.7, p.34, p.48',
    quote:
      'It offers a glimpse into the learning, growth, and services that take place beyond the four walls of the classroom.',
    source: 'Epiphany 8.1 p.7, p.34, p.48',
    epiphanyPage: 7,
    image: '/images/team/faculty-mahesh-biradar.webp',
    monogram: 'MB',
  },
  {
    slug: 'ela-agarkar',
    firstName: 'Ela',
    lastName: 'Agarkar',
    fullName: 'Dr. Ela Agarkar',
    role: 'Ex-mentor & former Programme Officer · Epiphany p.34, p.48',
    quote:
      'Chief guest at the 24 July 2026 orientation session, briefing the new cohort on extension work and student leadership.',
    source: 'Epiphany 8.1 p.34, p.48',
    epiphanyPage: 34,
    image: null,
    monogram: 'EA',
  },
  {
    slug: 'b-k-mishra',
    firstName: 'B. K.',
    lastName: 'Mishra',
    fullName: 'Dr. B. K. Mishra',
    role: 'Principal, TCET · Epiphany p.48',
    quote:
      'Institutional patronage acknowledged across Epiphany Vol. 8.1 for guiding TCET-EWT\'s social extension initiatives.',
    source: 'Epiphany 8.1 p.48',
    epiphanyPage: 48,
    image: null,
    monogram: 'BM',
  },
];

export const WORKING_COMMITTEE_EDITORS: WorkingEditorProfile[] = [
  {
    name: 'Bhumi Sodagara',
    role: 'Magazine Head · Editorial lead',
    source: 'Epiphany 8.1 p.46',
    epiphanyPage: 46,
    image: '/images/portraits/p46_x2914.webp',
    alt: 'Bhumi Sodagara, Magazine Head portrait printed on Epiphany page 46',
  },
  {
    name: 'Rishita Upadhyay',
    role: 'Editorial & Contributor · p.22',
    source: 'Epiphany 8.1 p.22, p.46',
    epiphanyPage: 46,
    image: '/images/portraits/p46_x2913.webp',
    alt: 'Rishita Upadhyay portrait printed on Epiphany page 46',
  },
  {
    name: 'Sakshi Vishwakarma',
    role: 'Editorial & Contributor · p.15',
    source: 'Epiphany 8.1 p.15, p.46',
    epiphanyPage: 46,
    image: '/images/portraits/p46_x2911.webp',
    alt: 'Sakshi Vishwakarma portrait printed on Epiphany page 46',
  },
];

export const WORKING_COMMITTEE_TRACKS = [
  {
    code: '01',
    title: 'Weekend school volunteers',
    detail: 'Homework help, reading practice, and classroom activities at Vidya Vikas and Matrubhumi School.',
  },
  {
    code: '02',
    title: 'Pen & Pixel writers and designers',
    detail: 'Student authors, illustrators, and poster makers filling pages 8 to 27 of Epiphany Vol. 8.1.',
  },
  {
    code: '03',
    title: 'Event and logistics crew',
    detail: 'Stage setups, stall volunteers, and campus coordination across Karnival, Orientation, and Rakhi Stall.',
  },
  {
    code: '04',
    title: 'Awareness and stage performers',
    detail: 'Street-play actors for TSDW Anti-Ragging Week and eight singers at Gateway of India Bhajan Sandhya.',
  },
] as const;
