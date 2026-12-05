export type HotspotId =
  | 'roof-tiles'
  | 'flat-roof'
  | 'fascias-gutters'
  | 'chimney-repairs'
  | 'extensions';

export type ServiceSlug =
  | 'quality-roofing'
  | 'flat-roofing'
  | 'fascias-and-gutters'
  | 'roof-repairs'
  | 'building-and-extensions';

export interface HotspotData {
  id: HotspotId;
  serviceSlug: ServiceSlug;
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
  serviceLinkLabel: string;
  position: [number, number, number];
  fallbackPos: { left: string; top: string };
  cameraDesktop: {
    position: [number, number, number];
    target: [number, number, number];
  };
  cameraMobile: {
    position: [number, number, number];
    target: [number, number, number];
  };
  highlights: string[];
}

export interface RoofLayerData {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  description: string;
  liftOffset: number;
  swatchColor: string;
}

export interface ServicePageData {
  slug: ServiceSlug;
  hotspotId: HotspotId;
  title: string;
  tagline: string;
  summary: string;
  overview: string;
  image: string;
  imageAlt: string;
  specifications: string[];
  guarantee: string;
  coverageNote: string;
  faqs: Array<{ q: string; a: string }>;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category:
    | 'Pitched Roofing'
    | 'Flat Roofing'
    | 'Fascias & Gutters'
    | 'Leadwork & Repairs'
    | 'Extensions';
  location: string;
  year: string;
  scope: string[];
  description: string;
  src: string;
  alt: string;
  serviceSlug: ServiceSlug;
}

export const COMPANY_INFO = {
  name: 'P. Moore Roofing Ltd',
  founder: 'Perry Moore',
  established: '1998',
  landline: '01708 733932',
  mobile: '07973 965479',
  email: 'pmooreroofing@yahoo.co.uk',
  address: '382 Havering Road, Romford, Essex, RM1 4DE',
  area: 'Essex & North London',
  accreditations: ['Velux Certified Installer', 'Gas Safe Registered Trades', 'NIC Electrical Compliance'],
};

export const HOTSPOTS: HotspotData[] = [
  {
    id: 'roof-tiles',
    serviceSlug: 'quality-roofing',
    badge: '01 · Pitched Slate',
    title: 'Quality Roofing',
    description:
      'Professional roofing solutions designed to protect your property and stand the test of time.',
    ctaLabel: 'Request Roof Survey',
    serviceLinkLabel: 'View Pitched Roofing Service',
    position: [-0.2, 6.45, 1.85],
    fallbackPos: { left: '53%', top: '27%' },
    cameraDesktop: {
      position: [-3.2, 8.2, 7.6],
      target: [-0.1, 6.1, 1.3],
    },
    cameraMobile: {
      position: [-4.2, 8.8, 11.4],
      target: [0.0, 4.9, 1.2],
    },
    highlights: [
      'Natural Welsh & Spanish slate, clay and concrete tile systems',
      'Mechanically fixed dry ridge and ventilated hip detailing',
      'Breathable membrane and treated BS 5534 batten specification',
    ],
  },
  {
    id: 'flat-roof',
    serviceSlug: 'flat-roofing',
    badge: '02 · Flat Roof',
    title: 'Flat Roofing',
    description:
      'Practical and durable flat roofing solutions for residential properties.',
    ctaLabel: 'Enquire About Flat Roofing',
    serviceLinkLabel: 'View Flat Roofing Service',
    position: [-5.65, 3.65, 0.4],
    fallbackPos: { left: '36%', top: '53%' },
    cameraDesktop: {
      position: [-9.2, 6.2, 6.6],
      target: [-5.5, 3.2, 0.4],
    },
    cameraMobile: {
      position: [-10.2, 7.2, 10.6],
      target: [-5.5, 2.2, 0.4],
    },
    highlights: [
      'GRP fibreglass, EPDM rubber and high-performance torch-on felt',
      'Warm-roof insulation upgrades for extensions, garages and dormers',
      'Seamless perimeter trims, upstands and roof lantern waterproofing',
    ],
  },
  {
    id: 'fascias-gutters',
    serviceSlug: 'fascias-and-gutters',
    badge: '03 · Roofline & Drainage',
    title: 'Fascias & Gutters',
    description:
      'Complete exterior finishing solutions to help protect your property.',
    ctaLabel: 'Get a Roofline Quote',
    serviceLinkLabel: 'View Fascias & Gutters Service',
    position: [-1.4, 5.05, 3.62],
    fallbackPos: { left: '50%', top: '44%' },
    cameraDesktop: {
      position: [-2.8, 5.4, 8.8],
      target: [-1.2, 4.9, 3.3],
    },
    cameraMobile: {
      position: [-3.0, 5.6, 12.6],
      target: [-1.0, 3.9, 3.3],
    },
    highlights: [
      'Full-replacement uPVC and aluminium fascia, soffit and bargeboard systems',
      'High-capacity half-round, square and deep-flow rainwater guttering',
      'Over-fascia eaves ventilation and bird-comb protection',
    ],
  },
  {
    id: 'chimney-repairs',
    serviceSlug: 'roof-repairs',
    badge: '04 · Chimney & Leadwork',
    title: 'Roof Repairs',
    description:
      'Professional roof repairs and maintenance to help keep your home protected.',
    ctaLabel: 'Book a Repair Inspection',
    serviceLinkLabel: 'View Roof Repairs Service',
    position: [-3.8, 7.65, 0.05],
    fallbackPos: { left: '42%', top: '18%' },
    cameraDesktop: {
      position: [-8.2, 8.4, 5.2],
      target: [-3.7, 6.9, 0.05],
    },
    cameraMobile: {
      position: [-9.8, 8.8, 8.8],
      target: [-3.7, 5.8, 0.05],
    },
    highlights: [
      'Stepped Code 4 & Code 5 lead flashing, back gutters and valleys',
      'Chimney repointing, flaunching renewal and pot replacement',
      'Prompt storm damage, slipped tile and leak diagnosis',
    ],
  },
  {
    id: 'extensions',
    serviceSlug: 'building-and-extensions',
    badge: '05 · Building & Extensions',
    title: 'Building & Extensions',
    description:
      'Additional building and renovation services for homeowners looking to improve their properties.',
    ctaLabel: 'Discuss Your Extension',
    serviceLinkLabel: 'View Building & Extensions Service',
    position: [-5.65, 1.55, 3.08],
    fallbackPos: { left: '36%', top: '74%' },
    cameraDesktop: {
      position: [-8.8, 3.0, 8.8],
      target: [-5.2, 1.7, 1.2],
    },
    cameraMobile: {
      position: [-9.8, 3.6, 12.6],
      target: [-5.2, 0.85, 1.2],
    },
    highlights: [
      'Single and double-storey rear and side residential extensions',
      'Brickwork matching, structural openings and flat-roof integration',
      'Loft conversions, garden rooms, porches and complete renovations',
    ],
  },
];

export const EXPLODED_ROOF_LAYERS: RoofLayerData[] = [
  {
    id: 'tiles',
    order: 1,
    name: 'Roof Tiles',
    subtitle: 'Outer Weathering Course',
    description:
      'Overlapping natural slate courses and mechanically fixed ridge tiles engineered to shed rainwater and resist high winds.',
    liftOffset: 3.1,
    swatchColor: '#3a414c',
  },
  {
    id: 'battens',
    order: 2,
    name: 'Roof Battens',
    subtitle: 'Graded Treated Timber',
    description:
      'Horizontal tiling battens and counter-battens providing precise gauge alignment and an essential drainage ventilation channel.',
    liftOffset: 2.25,
    swatchColor: '#b58450',
  },
  {
    id: 'underlay',
    order: 3,
    name: 'Underlay',
    subtitle: 'Breathable Waterproof Membrane',
    description:
      'Vapour-permeable secondary barrier beneath the tiles that prevents wind-driven rain ingress while allowing roof space moisture to escape.',
    liftOffset: 1.5,
    swatchColor: '#4c5766',
  },
  {
    id: 'structure',
    order: 4,
    name: 'Roof Structure',
    subtitle: 'Rafters, Ridge & Thermal Layer',
    description:
      'Precision-cut structural timber rafters, ridge board and insulation infill carrying the full dead and imposed roof loads.',
    liftOffset: 0.78,
    swatchColor: '#9c7244',
  },
  {
    id: 'framework',
    order: 5,
    name: 'Supporting Framework',
    subtitle: 'Wall Plates & Ceiling Joists',
    description:
      'Load-bearing wall plates and tie joists anchored securely into the masonry walls to distribute roof thrust evenly.',
    liftOffset: 0.16,
    swatchColor: '#7a5a38',
  },
];

export const SERVICES: ServicePageData[] = [
  {
    slug: 'quality-roofing',
    hotspotId: 'roof-tiles',
    title: 'Quality Roofing',
    tagline: 'New Pitched Roofs, Re-Roofing & Natural Slate Installations',
    summary:
      'Professional roofing solutions designed to protect your property and stand the test of time.',
    overview:
      'From heritage Welsh slate townhouses to contemporary detached homes across Essex and North London, P. Moore Roofing Ltd delivers complete pitched roofing systems built to current British Standards. Every new roof combines breathable membrane technology, graded timber battening, dry-fix ridge ventilation, Velux roof windows, and meticulous leadwork.',
    image: '/images/gallery/gallery-slate-roof.webp',
    imageAlt: 'Newly completed dark natural Welsh slate pitched roof with ridge tiles on a British home in Essex',
    specifications: [
      'Natural slate, plain clay, interlocking clay and concrete tile installations',
      'Full strip and re-tile with breathable BS 5534 compliant underlay & battens',
      'Mechanically fixed ventilated dry ridge, hip and verge systems',
      'Velux conservation and contemporary roof window (skylight) integration',
    ],
    guarantee: 'Written workmanship guarantee & full public liability insurance',
    coverageNote: 'Installed across Romford, Chelmsford, Brentwood, Epping, Enfield & North London',
    faqs: [
      {
        q: 'How long does a full pitched roof replacement take?',
        a: 'Most residential properties take between 4 and 8 working days depending on roof size, access, and weather conditions, with full weatherproofing maintained throughout.',
      },
      {
        q: 'Do you strip back to the rafters and replace the felt and battens?',
        a: 'Yes. A complete re-roof includes stripping existing coverings, inspecting rafters, installing breathable membrane, treated graded battens, and new eaves protection.',
      },
    ],
  },
  {
    slug: 'flat-roofing',
    hotspotId: 'flat-roof',
    title: 'Flat Roofing',
    tagline: 'GRP Fibreglass, EPDM Rubber & High-Performance Felt Systems',
    summary:
      'Practical and durable flat roofing solutions for residential properties.',
    overview:
      'Modern flat roofs on rear extensions, dormers, bay windows, and garages demand seamless waterproofing and proper thermal detailing. We install proven multi-layer felt, single-ply EPDM, and seamless GRP fibreglass systems engineered with correct falls so standing water never compromises your home.',
    image: '/images/gallery/gallery-flat-roof.webp',
    imageAlt: 'Contemporary rear extension with seamless grey GRP flat roof, roof lantern, and bi-fold patio doors',
    specifications: [
      'Seamless GRP fibreglass roofing with UV-resistant anthracite or slate topcoats',
      'One-piece EPDM rubber membranes for clean contemporary extensions',
      'Three-layer torch-on SBS elastomeric felt systems',
      'Warm-roof PIR insulation upgrades and roof lantern upstand flashing',
    ],
    guarantee: 'Manufacturer-backed system warranties up to 20–25 years',
    coverageNote: 'Ideal for rear extensions, porches, dormers and garages',
    faqs: [
      {
        q: 'Which flat roofing system is best for a residential extension?',
        a: 'Both GRP fibreglass and EPDM perform exceptionally well on extensions. During your free site survey we assess foot traffic, roof lantern upstands, and roof geometry to recommend the best fit.',
      },
      {
        q: 'Can you upgrade flat roof insulation to current standards?',
        a: 'Yes, we construct warm-deck flat roofs using high-density PIR insulation boards above the structural deck to minimise condensation risk and improve energy efficiency.',
      },
    ],
  },
  {
    slug: 'fascias-and-gutters',
    hotspotId: 'fascias-gutters',
    title: 'Fascias & Gutters',
    tagline: 'Roofline Replacements, Soffits, Bargeboards & Rainwater Systems',
    summary:
      'Complete exterior finishing solutions to help protect your property.',
    overview:
      'Rotting timber fascias and leaking gutters expose roof rafters and brickwork to costly damp penetration. P. Moore Roofing Ltd carries out full-removal roofline replacements—never simply capping over decayed timber—paired with correctly aligned gutters and downpipes.',
    image: '/images/gallery/gallery-fascias-gutters.webp',
    imageAlt: 'Anthracite grey uPVC fascias, ventilated soffits, half-round black guttering and downpipe below a slate roof',
    specifications: [
      'Full timber removal and replacement with UV-stable uPVC or aluminium fascias',
      'Continuous eaves ventilation and bird-comb protection fitted as standard',
      'Half-round, square-line, deep-flow and cast-effect rainwater systems',
      'New eaves felt support trays to guide water cleanly into the gutter',
    ],
    guarantee: 'Low-maintenance weatherproof roofline finish',
    coverageNote: 'Available in Anthracite Grey, Black Ash, Rosewood & Crisp White',
    faqs: [
      {
        q: 'Do you cap over old wooden fascias or replace them completely?',
        a: 'We recommend full replacement wherever timber shows wear. Removing old fascia boards allows us to inspect rafter ends and install proper eaves ventilation trays.',
      },
    ],
  },
  {
    slug: 'roof-repairs',
    hotspotId: 'chimney-repairs',
    title: 'Roof Repairs',
    tagline: 'Chimney Repointing, Leadwork, Storm Damage & Leak Diagnostics',
    summary:
      'Professional roof repairs and maintenance to help keep your home protected.',
    overview:
      'Even a single slipped slate, perished valley, or cracked chimney flaunching can allow water into your loft space. Our experienced tradesmen pinpoint the true source of water ingress and carry out lasting repairs using matching tiles, traditional Code 4/5 milled lead, and breathable mortars.',
    image: '/images/gallery/gallery-chimney-lead.webp',
    imageAlt: 'Restored brick chimney stack with repointed mortar, terracotta chimney pots and stepped lead flashing',
    specifications: [
      'Chimney stack repointing, lead apron/back-gutter replacement and pot bedding',
      'Slipped, cracked or storm-dislodged tile and slate replacement',
      'Valley gutter renewal, hip and ridge re-bedding',
      'Prompt emergency make-safe and honest photographic roof assessments',
    ],
    guarantee: 'Clear photographic inspection & transparent fixed quotations',
    coverageNote: 'Responsive repair visits across Essex & North London',
    faqs: [
      {
        q: 'Can you inspect a leak without recommending unnecessary full replacement?',
        a: 'Absolutely. With over 25 years of reputation built on word-of-mouth, we give honest advice—repairing localised defects whenever your existing roof still has strong serviceable life.',
      },
    ],
  },
  {
    slug: 'building-and-extensions',
    hotspotId: 'extensions',
    title: 'Building & Extensions',
    tagline: 'Residential Extensions, Loft Conversions, Brickwork & Renovations',
    summary:
      'Additional building and renovation services for homeowners looking to improve their properties.',
    overview:
      'Established in 1998 as a roofing specialist and expanded into full residential building, P. Moore Roofing Ltd handles extensions, loft conversions, garden rooms, and complete property renovations—backed by NIC and Gas Safe registered plumbing and electrical trades.',
    image: '/images/gallery/gallery-extension-build.webp',
    imageAlt: 'Newly built two-storey multi-stock brick house extension and front porch renovation in Essex',
    specifications: [
      'Single and double-storey home extensions, loft conversions and garden rooms',
      'Matched brickwork, stone cills, structural lintels and porches',
      'Integrated flat roof & roof lantern installation for open-plan living',
      'NIC registered electrical & Gas Safe plumbing coordination',
    ],
    guarantee: 'Single dedicated team from brickwork to final roof sign-off',
    coverageNote: 'Coordinated with Building Control across Essex & North London',
    faqs: [
      {
        q: 'Do you handle both the extension brickwork and the roofing together?',
        a: 'Yes—keeping masonry and roofing under one specialist team avoids scheduling delays and guarantees the flashing junction with the main house is completely watertight.',
      },
    ],
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-slate',
    title: 'Natural Welsh Slate Re-Roof',
    category: 'Pitched Roofing',
    location: 'Romford, Essex',
    year: '2026',
    scope: ['Welsh Slate', 'BS 5534 Battens', 'Dry Ridge'],
    description:
      'Complete roof strip, breathable membrane, treated battens, dry-ridge system and natural Welsh slate installation.',
    src: '/images/gallery/gallery-slate-roof.webp',
    alt: 'Natural dark Welsh slate pitched roof with crisp ridge tiles on a British detached house',
    serviceSlug: 'quality-roofing',
  },
  {
    id: 'gal-flat',
    title: 'GRP Flat Roof & Lantern Extension',
    category: 'Flat Roofing',
    location: 'Brentwood, Essex',
    year: '2026',
    scope: ['GRP Fibreglass', 'PIR Warm Deck', 'Roof Lantern'],
    description:
      'Warm-deck GRP fibreglass flat roof with anthracite parapet trim, aluminium roof lantern and bi-fold patio doors.',
    src: '/images/gallery/gallery-flat-roof.webp',
    alt: 'Contemporary single-storey brick extension with GRP flat roof and glazed roof lantern',
    serviceSlug: 'flat-roofing',
  },
  {
    id: 'gal-chimney',
    title: 'Chimney Repointing & Code 4 Leadwork',
    category: 'Leadwork & Repairs',
    location: 'Chigwell, Essex',
    year: '2026',
    scope: ['Stepped Lead Apron', 'Mortar Flaunching', 'Terracotta Pots'],
    description:
      'Full chimney stack repointing, renewed mortar flaunching, twin terracotta pots and stepped lead apron flashing.',
    src: '/images/gallery/gallery-chimney-lead.webp',
    alt: 'Repointed brick chimney stack with terracotta pots and stepped silver-grey lead flashing',
    serviceSlug: 'roof-repairs',
  },
  {
    id: 'gal-fascias',
    title: 'Anthracite Fascias, Soffits & Guttering',
    category: 'Fascias & Gutters',
    location: 'Enfield, North London',
    year: '2026',
    scope: ['Full Timber Removal', 'Anthracite uPVC', 'Eaves Ventilation'],
    description:
      'Full-removal uPVC anthracite fascia boards, ventilated soffits and high-capacity half-round rainwater drainage.',
    src: '/images/gallery/gallery-fascias-gutters.webp',
    alt: 'Anthracite grey fascia boards, ventilated soffits and black half-round gutters beneath slate roof',
    serviceSlug: 'fascias-and-gutters',
  },
  {
    id: 'gal-extension',
    title: 'Two-Storey Brick Extension & Porch',
    category: 'Extensions',
    location: 'Upminster, Essex',
    year: '2025',
    scope: ['Matched Brickwork', 'Stone Cills', 'Roof Tie-In'],
    description:
      'Matched multi-stock brickwork extension with stone window cills, front porch canopy and seamless pitched roof tie-in.',
    src: '/images/gallery/gallery-extension-build.webp',
    alt: 'Two-storey residential brick extension and front porch with paved driveway',
    serviceSlug: 'building-and-extensions',
  },
  {
    id: 'gal-skylights',
    title: 'Velux Conservation Skylights & Loft Roof',
    category: 'Pitched Roofing',
    location: 'Winchmore Hill, North London',
    year: '2025',
    scope: ['Velux Certified', 'Flush Flashing Kit', 'Loft Conversion'],
    description:
      'Flush conservation roof windows fitted cleanly into natural slate courses with recessed weatherproofing kits.',
    src: '/images/gallery/gallery-skylights-loft.webp',
    alt: 'Twin flush conservation skylights fitted into a dark natural slate roof',
    serviceSlug: 'quality-roofing',
  },
  {
    id: 'gal-garden-room',
    title: 'Cedar & Brick Garden Room Extension',
    category: 'Extensions',
    location: 'Brentwood, Essex',
    year: '2026',
    scope: ['Garden Room', 'Soffit Lighting', 'Sliding Glazing'],
    description:
      'Bespoke brick and cedar-clad garden studio with insulated overhanging flat roof, recessed soffit lighting and sandstone patio.',
    src: '/images/gallery/gallery-garden-room.webp',
    alt: 'Contemporary brick and cedar garden room extension with overhanging flat roof and sliding glass doors',
    serviceSlug: 'building-and-extensions',
  },
  {
    id: 'gal-lead-valley',
    title: 'Code 5 Lead Valley & Ridge Roll',
    category: 'Leadwork & Repairs',
    location: 'Woodford Green, North London',
    year: '2025',
    scope: ['Code 5 Milled Lead', 'Wood-Core Roll', 'Valley Gutter'],
    description:
      'Traditional dressed Code 5 milled lead valley gutter and wood-core ridge roll joining twin slate slopes on a period home.',
    src: '/images/gallery/gallery-lead-valley.webp',
    alt: 'Silver-grey Code 5 milled lead valley gutter and dressed lead ridge roll joining pitched slate roofs',
    serviceSlug: 'roof-repairs',
  },
  {
    id: 'gal-garage-roofline',
    title: 'Double Garage Roof & Black Roofline',
    category: 'Fascias & Gutters',
    location: 'Chigwell, Essex',
    year: '2025',
    scope: ['Black Fascia & Soffit', 'Half-Round Gutters', 'Garage Roof'],
    description:
      'Complete detached brick double garage roof upgrade paired with black uPVC fascia boards, drip trims and downpipes.',
    src: '/images/gallery/gallery-garage-roofline.webp',
    alt: 'Detached brick double garage with black uPVC fascias, guttering, downpipes and dark roof',
    serviceSlug: 'fascias-and-gutters',
  },
  {
    id: 'gal-roof-lantern',
    title: 'Warm-Deck Roof Lantern Waterproofing',
    category: 'Flat Roofing',
    location: 'Loughton, Essex',
    year: '2025',
    scope: ['Lantern Upstands', 'Seamless GRP', 'Parapet Capping'],
    description:
      'Precision weatherproofing and warm-deck PIR insulation around an architectural glazed roof lantern on a rear kitchen extension.',
    src: '/images/gallery/gallery-roof-lantern.webp',
    alt: 'Glazed architectural roof lantern integrated seamlessly into a dark GRP flat roof',
    serviceSlug: 'flat-roofing',
  },
  {
    id: 'gal-ridge-hip',
    title: 'Hipped Slate & Valley Junction Upgrade',
    category: 'Pitched Roofing',
    location: 'Epping, Essex',
    year: '2025',
    scope: ['Hip Capping', 'Slate Gauging', 'Lead Valley'],
    description:
      'Precision hip and valley slate cutting with mechanically fixed ridge and hip capping for long-term storm resilience.',
    src: '/images/gallery/gallery-ridge-hip.webp',
    alt: 'Close-up of hipped Welsh slate roof, valley flashing, and half-round hip tiles',
    serviceSlug: 'quality-roofing',
  },
  {
    id: 'gal-twilight-showcase',
    title: 'Full Roofline, Slate & Extension Package',
    category: 'Extensions',
    location: 'Chelmsford, Essex',
    year: '2026',
    scope: ['Slate Re-Roof', 'Flat Extension', 'Anthracite Fascias'],
    description:
      'Complete exterior transformation combining a pitched slate main roof, chimney leadwork, anthracite roofline and side flat-roof extension.',
    src: '/images/gallery/gallery-twilight-slate.webp',
    alt: 'Full residential exterior renovation with pitched slate roof, skylights, chimney and flat-roof extension',
    serviceSlug: 'building-and-extensions',
  },
];

export interface ScrollChapter {
  id: string;
  stepLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  hotspotId?: HotspotId;
  serviceSlug?: ServiceSlug;
  ctaLabel: string;
  scrollFraction: number;
}

export const SCROLL_CHAPTERS: ScrollChapter[] = [
  {
    id: 'hero',
    stepLabel: 'Overview',
    eyebrow: 'Interactive Architectural Showcase',
    title: 'Engineered From the Ridge Down',
    body: 'Scroll down to descend through every tier of the house, or drag freely to orbit and zoom around the property.',
    ctaLabel: 'Scroll Down to Explore',
    scrollFraction: 0.0,
  },
  {
    id: 'roof-detail',
    stepLabel: '01 · Roof Ridge & Slates',
    eyebrow: 'Scroll Stage 01 · Upper Roof',
    title: 'Quality Roofing & Velux Skylights',
    body: 'Natural Welsh slate courses, mechanically fixed dry ridge tiles, breathable membrane, and flush conservation skylights.',
    hotspotId: 'roof-tiles',
    serviceSlug: 'quality-roofing',
    ctaLabel: 'Pitched Roofing Options',
    scrollFraction: 0.24,
  },
  {
    id: 'chimney-detail',
    stepLabel: '02 · Chimney & Leadwork',
    eyebrow: 'Scroll Stage 02 · Repairs & Leadwork',
    title: 'Chimney Stacks & Code 4/5 Leadwork',
    body: 'Repointed masonry chimneys, terracotta pots, mortar flaunching, and stepped lead aprons & valleys.',
    hotspotId: 'chimney-repairs',
    serviceSlug: 'roof-repairs',
    ctaLabel: 'Roof Repair Options',
    scrollFraction: 0.44,
  },
  {
    id: 'roofline-detail',
    stepLabel: '03 · Fascias & Gutters',
    eyebrow: 'Scroll Stage 03 · Eaves & Drainage',
    title: 'Fascias, Soffits & Rainwater Systems',
    body: 'Full-removal anthracite fascias, ventilated soffit boards, half-round gutters, and aligned downpipes.',
    hotspotId: 'fascias-gutters',
    serviceSlug: 'fascias-and-gutters',
    ctaLabel: 'Roofline Options',
    scrollFraction: 0.64,
  },
  {
    id: 'extension-ground',
    stepLabel: '04 · Flat Roof & Extension',
    eyebrow: 'Scroll Stage 04 · Ground & Extension',
    title: 'Flat Roofs, Extensions & Renovations',
    body: 'Seamless GRP & EPDM flat-roof extensions, glazed roof lanterns, matched brickwork, and bi-fold patio living.',
    hotspotId: 'flat-roof',
    serviceSlug: 'building-and-extensions',
    ctaLabel: 'Extension & Flat Roof Options',
    scrollFraction: 0.86,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'I find them friendly, trustworthy, reliable and always on hand for advice.',
    author: 'Bryn Williams',
    location: "Odette's Restaurant",
    service: 'Commercial & Building Works',
  },
  {
    quote:
      'They did a great job efficiently and with very little disruption to us.',
    author: 'Karen & Mike',
    location: 'Essex',
    service: 'Roofing & Exterior Works',
  },
  {
    quote:
      'I would have no hesitation in recommending Perry to anyone and indeed he has since carried out minor maintenance on other areas of our property.',
    author: 'Graham Atkins',
    location: 'Digitalis Direct',
    service: 'Roofing & Maintenance',
  },
  {
    quote:
      "I can honestly say, in this day and age of 'cowboy builders', how refreshing it is to use a company that I can trust 100%.",
    author: 'Danny Grout',
    location: 'Grout Electrical',
    service: 'Building & Roofing',
  },
];
