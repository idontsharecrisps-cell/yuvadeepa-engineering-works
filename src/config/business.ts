export const BUSINESS_INFO = {
  name: 'Yuvadeepa Engineering Works',
  proprietor: 'Thiru Panneerselvam Thirunavukkarasu',
  address: 'NO:2/9 SATHIYA VANIMUTTU STREET, SV NAGAR, ORAGADAM, CHENNAI – 600 053.',
  cityState: 'Oragadam, Chennai – 600 053, Tamil Nadu',
  gstin: '33BXZPP1575L1ZL',
  phones: ['7299322720', '9941922720'] as const,
  email: 'yuvadeepaengineers@gmail.com',
  coordinates: {
    lat: 12.8384,
    lng: 79.9467,
  },
} as const;

export const PROPRIETOR_BOOTSTRAP_EMAIL = 'yuvadeepaengineers@gmail.com';

export interface ServiceDefinition {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortDescription: string;
  intro: string;
  image?: string;
  svgKind?: 'staircase' | 'safety';
  imageLabel: string;
  materials: string[];
  applications: string[];
  designExamples: string[];
  portfolioCategory: PortfolioCategory;
  railingPreset: 'straight' | 'glass_handrail' | 'staircase' | 'balcony' | 'glass_staircase';
}

export type PortfolioCategory =
  | 'Stainless Steel'
  | 'Glass Railings'
  | 'Staircase Railings'
  | 'Balcony Railings'
  | 'Stainless Steel Gates'
  | 'Industrial Fabrication'
  | 'Structural Fabrication';

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Stainless Steel',
  'Glass Railings',
  'Staircase Railings',
  'Balcony Railings',
  'Stainless Steel Gates',
  'Industrial Fabrication',
  'Structural Fabrication',
];

// Exact generated & cropped image paths (strictly zero wood, all unique service & comparison visuals)
export const GENERATED_MEDIA = {
  ssHandrail: '/src/assets/images/ss_handrail_hero_1798045839300.jpg',
  glassHandrailWalkway: '/src/assets/images/glass_handrail_walkway_1798050945356.jpg',
  ssStaircaseConcrete: '/src/assets/images/ss_staircase_concrete_1798127626240.jpg',
  structuralSteel: '/src/assets/images/structural_steel_fab_1798045840214.jpg',
  safetyBalustradeOutdoor: '/src/assets/images/safety_balustrade_outdoor_1798050945987.jpg',
  industrialFab: '/src/assets/images/industrial_fabrication_1798045840050.jpg',
  glassStaircase: '/src/assets/images/glass_handrail_staircase_1798045836702.jpg',
  glassBalcony: '/src/assets/images/glass_balcony_railing_1798045838279.jpg',
  ssGateConventional: '/src/assets/images/ss_gate_designer_wood_1798130538977.jpg',
  ssGateSliding: '/src/assets/images/ss_gate_sliding_1798127627656.jpg',
  weldingProcess: '/src/assets/images/welding_workshop_process_1798045837577.jpg',
  materialSsFinishes: '/src/assets/images/material_ss_finishes_1798050947824.jpg',
  materialGlassFinishes: '/src/assets/images/material_glass_finishes_1798050944940.jpg',
  materialAluminiumChannels: '/src/assets/images/material_aluminium_channels_1798050947811.jpg',
  // Distinct SS Grade comparison photos
  ssGrade304: '/src/assets/images/ss_grade_304_interior.jpg',
  ssGrade316: '/src/assets/images/ss_grade_316_marine_1798127628455.jpg',
  // Distinct SS Finish side-by-side sample crops
  ssFinishMirror: '/src/assets/images/ss_finish_mirror.jpg',
  ssFinishMatte: '/src/assets/images/ss_finish_matte.jpg',
  ssFinishBrushed: '/src/assets/images/ss_finish_brushed.jpg',
  // Distinct 5 Glass Type photos
  glassClear: '/src/assets/images/glass_panel_clear.jpg',
  glassTinted: '/src/assets/images/glass_panel_tinted.jpg',
  glassFrosted: '/src/assets/images/glass_panel_frosted.jpg',
  glassToughened: '/src/assets/images/glass_toughened_edge_1798127629008.jpg',
  glassLaminated: '/src/assets/images/glass_laminated_interlayer_1798127627829.jpg',
} as const;

export const SERVICES: ServiceDefinition[] = [
  {
    id: 'ss-handrails',
    slug: 'stainless-steel-handrails',
    index: '01',
    title: 'Stainless Steel Handrails',
    shortDescription: 'Precision-fabricated SS 304 and SS 316 handrails for clean architectural lines and dependable grip.',
    intro:
      'Custom stainless steel handrails fabricated and finished in mirror, matte, or brushed textures to suit residential, commercial, and industrial environments.',
    image: GENERATED_MEDIA.ssHandrail,
    imageLabel: 'Illustrative Reference — Brushed SS Atrium Handrail',
    materials: ['SS 304', 'SS 316', 'Mirror Finish', 'Matte Finish', 'Brushed Finish'],
    applications: ['Commercial lobbies', 'Residential staircases', 'Corridors and ramps', 'Institutional buildings'],
    designExamples: ['Round tubular wall-mounted rails', 'Post-mounted top rails with horizontal mid-bars', 'Concealed base-plate handrail systems'],
    portfolioCategory: 'Stainless Steel',
    railingPreset: 'straight',
  },
  {
    id: 'glass-handrails',
    slug: 'glass-handrails',
    index: '02',
    title: 'Glass Handrails',
    shortDescription: 'Unobstructed toughened and laminated glass handrail assemblies with stainless steel or aluminium hardware.',
    intro:
      'Clean-lined glass handrails combining toughened or laminated glass panels with precision mounting brackets, spigots, or slim top rails.',
    image: GENERATED_MEDIA.glassHandrailWalkway,
    imageLabel: 'Illustrative Reference — Commercial Glass Walkway Handrail',
    materials: ['Toughened Glass', 'Laminated Glass', 'Clear / Tinted / Frosted', 'SS 304 / SS 316 Fittings', 'Aluminium Base Channels'],
    applications: ['Office atriums', 'Showrooms', 'Modern residences', 'Mezzanine edges'],
    designExamples: ['Continuous side-rail glass with patch fittings', 'Point-fixed standoff glass handrails', 'Top-capped frameless panels'],
    portfolioCategory: 'Glass Railings',
    railingPreset: 'glass_handrail',
  },
  {
    id: 'staircase-railings',
    slug: 'staircase-railings',
    index: '03',
    title: 'Staircase Railings',
    shortDescription: 'Angle-matched staircase railings engineered to follow straight, L-shaped, U-shaped, or custom flights.',
    intro:
      'Staircase railings fabricated to match exact flight geometry, riser angles, and landing transitions for seamless indoor and outdoor installations.',
    image: GENERATED_MEDIA.ssStaircaseConcrete,
    imageLabel: 'Illustrative Reference — Brushed SS Staircase Railing on Granite/Concrete Steps',
    materials: ['SS 304', 'SS 316', 'Mild Steel', 'Aluminium', 'Toughened Glass Infill'],
    applications: ['Duplex homes', 'Commercial stairwells', 'External fire and access stairs', 'Multi-storey landings'],
    designExamples: ['Inclined tubular baluster railings', 'Cable and rod infill flights', 'Continuous wall-rail returns'],
    portfolioCategory: 'Staircase Railings',
    railingPreset: 'staircase',
  },
  {
    id: 'structural-steel-fabrication',
    slug: 'structural-steel-fabrication',
    index: '04',
    title: 'Structural Steel Fabrication',
    shortDescription: 'Custom beams, columns, trusses, framing, and welded steel assemblies built to project drawings.',
    intro:
      'Workshop-fabricated structural steel members prepared for site erection, supporting commercial structures, canopies, sheds, and plant expansions.',
    image: GENERATED_MEDIA.structuralSteel,
    imageLabel: 'Illustrative Reference — Structural Steel Truss & Beam Bay',
    materials: ['Structural Mild Steel', 'Hollow Sections', 'Plates & Gussets', 'Primer / Protective Coatings'],
    applications: ['Factory sheds', 'Mezzanine frames', 'Roof trusses & canopies', 'Equipment support frames'],
    designExamples: ['Welded portal frames & roof trusses', 'Column-and-beam floor decks', 'Custom stair stringers and landings'],
    portfolioCategory: 'Structural Fabrication',
    railingPreset: 'industrial_safety' as 'straight',
  },
  {
    id: 'safety-railings-balustrades',
    slug: 'safety-railings-balustrades',
    index: '05',
    title: 'Safety Railings & Balustrades',
    shortDescription: 'Robust edge protection railings and balustrades tailored for platforms, rooftops, and walkways.',
    intro:
      'Practical safety railing and balustrade fabrications suited for elevated platforms, rooftop perimeters, ramps, and public access zones.',
    image: GENERATED_MEDIA.safetyBalustradeOutdoor,
    imageLabel: 'Illustrative Reference — Outdoor Perimeter Safety Balustrade',
    materials: ['SS 304', 'SS 316', 'Mild Steel', 'Painted / Galvanized Finish'],
    applications: ['Industrial walkways', 'Rooftop perimeters', 'Warehouse mezzanines', 'Access ramps and loading bays'],
    designExamples: ['Double mid-rail guard systems with kickplate', 'Vertical picket perimeter balustrades', 'Modular bolted safety barriers'],
    portfolioCategory: 'Industrial Fabrication',
    railingPreset: 'straight',
  },
  {
    id: 'industrial-fabrication',
    slug: 'industrial-fabrication',
    index: '06',
    title: 'Industrial Fabrication',
    shortDescription: 'Custom fabrication of platforms, catwalks, frames, supports, and plant-ready metal assemblies.',
    intro:
      'Dedicated fabrication support for manufacturing units and warehouses requiring dependable steel and stainless steel assemblies.',
    image: GENERATED_MEDIA.industrialFab,
    imageLabel: 'Illustrative Reference — Industrial Mezzanine & Catwalk',
    materials: ['SS 304', 'SS 316', 'Mild Steel', 'Aluminium', 'Grated Platforms'],
    applications: ['Manufacturing facilities', 'Oragadam industrial corridor plants', 'Utility platforms', 'Storage and service walkways'],
    designExamples: ['Elevated maintenance catwalks', 'Machine guards and enclosures', 'Fabricated steel ladders and cages'],
    portfolioCategory: 'Industrial Fabrication',
    railingPreset: 'straight',
  },
  {
    id: 'glass-staircase-railings',
    slug: 'glass-staircase-railings',
    index: '07',
    title: 'Glass Staircase Railings',
    shortDescription: 'Precision-angled glass balustrade panels tailored for floating, spine, and concrete staircases.',
    intro:
      'Custom-templated glass staircase railings that preserve natural light across multi-level interiors while offering clean edge definition.',
    image: GENERATED_MEDIA.glassStaircase,
    imageLabel: 'Illustrative Reference — Frameless Glass Staircase Balustrade',
    materials: ['Toughened Glass', 'Laminated Glass', 'Clear / Tinted / Frosted', 'SS 304 / SS 316 Stand-offs'],
    applications: ['Feature staircases', 'Corporate reception halls', 'Contemporary residences', 'Hospitality spaces'],
    designExamples: ['Side-mounted pin-fixed glass flights', 'Channel-set frameless glass stairs', 'Glass infill with brushed steel cap rail'],
    portfolioCategory: 'Staircase Railings',
    railingPreset: 'glass_staircase',
  },
  {
    id: 'glass-balcony-railings',
    slug: 'glass-balcony-railings',
    index: '08',
    title: 'Glass Balcony Railings',
    shortDescription: 'Open-view balcony railings combining laminated or toughened glass with SS 316 or aluminium bases.',
    intro:
      'Architectural glass balcony systems fabricated with clean drainage spacing, sturdy base spigots or channels, and material choices suited for outdoor exposure.',
    image: GENERATED_MEDIA.glassBalcony,
    imageLabel: 'Illustrative Reference — Spigot-Mounted Glass Balcony System',
    materials: ['SS 316', 'Aluminium', 'Laminated Glass', 'Toughened Glass', 'Clear / Tinted / Frosted'],
    applications: ['Apartment balconies', 'Villa terraces', 'Rooftop lounges', 'Commercial decks'],
    designExamples: ['Base spigot-mounted clear glass railings', 'Recessed aluminium channel balconies', 'Minimalist dark or brushed top rail systems'],
    portfolioCategory: 'Balcony Railings',
    railingPreset: 'balcony',
  },
  {
    id: 'ss-gates',
    slug: 'stainless-steel-gates',
    index: '09',
    title: 'Stainless Steel Gates',
    shortDescription: 'Custom fabrication and installation of conventional hinged stainless steel entrance and compound gates.',
    intro:
      'Durable double-leaf and single-leaf hinged stainless steel gates fabricated to exact opening widths with heavy-duty hinges, clean lock housings, and precision welded frames.',
    image: GENERATED_MEDIA.ssGateConventional,
    imageLabel: 'Illustrative Reference — Conventional Hinged Stainless Steel Gate',
    materials: ['SS 304', 'SS 316', 'Square / Rectangular Hollow Sections', 'Brushed / Mirror / Matte Finish'],
    applications: ['Residential main entrances', 'Apartment compounds', 'Commercial premises', 'Industrial entry points'],
    designExamples: ['Double-leaf horizontal slat hinged gates', 'Single pedestrian wicket gates', 'Combined tubular frame and flat-bar designs'],
    portfolioCategory: 'Stainless Steel Gates',
    railingPreset: 'straight',
  },
  {
    id: 'sliding-ss-gates',
    slug: 'sliding-stainless-steel-gates',
    index: '10',
    title: 'Moving / Sliding Stainless Steel Gates',
    shortDescription: 'Fabrication, fitting, and track installation of smooth moving and sliding stainless steel gate systems.',
    intro:
      'Space-saving sliding stainless steel gates engineered with ground tracks, heavy-duty roller wheel carriages, and upper guide rollers for reliable daily operation.',
    image: GENERATED_MEDIA.ssGateSliding,
    imageLabel: 'Illustrative Reference — Moving / Sliding Stainless Steel Gate on Track',
    materials: ['SS 304', 'SS 316', 'Ground Track Rail & Guide Rollers', 'Heavy-Duty Bottom Wheel Carriages'],
    applications: ['Modern driveways with limited swing space', 'Commercial parking entrances', 'Warehouse & factory access', 'Gated communities'],
    designExamples: ['Single-leaf track-mounted sliding gates', 'Bi-parting sliding compound gates', 'Provision for compatible motorized drive hardware'],
    portfolioCategory: 'Stainless Steel Gates',
    railingPreset: 'straight',
  },
];

export const SS_GRADE_COMPARISON = [
  {
    grade: 'SS 304',
    title: 'SS 304 — Standard Architectural Stainless Steel',
    image: GENERATED_MEDIA.ssGrade304,
    alt: 'Brushed SS 304 interior staircase handrail post and bracket',
    environment: 'Indoor & sheltered spaces',
    characteristics: [
      'Widely used austenitic stainless steel alloy containing chromium and nickel.',
      'Smooth formability for bent handrails, mitered joints, and clean architectural finishes.',
      'Strong resistance against everyday indoor humidity and routine cleaning.',
    ],
    applications: [
      'Interior staircases & atrium handrails',
      'Office corridors, showrooms & mezzanines',
      'Indoor glass railing brackets & fittings',
    ],
    suitability: 'Commonly selected for dry interior and covered architectural projects.',
  },
  {
    grade: 'SS 316',
    title: 'SS 316 — Enhanced Exterior & Coastal Stainless Steel',
    image: GENERATED_MEDIA.ssGrade316,
    alt: 'Close-up of marine-grade SS 316 brushed stanchion post on outdoor coastal stone terrace',
    environment: 'Outdoor, humid & coastal exposure',
    characteristics: [
      'Includes added molybdenum for noticeably higher resistance to salt-laden and humid air.',
      'Maintains surface appearance better in open terraces and industrial outdoor conditions.',
      'Well suited for exposed fasteners, heavy base flanges, and glass spigots.',
    ],
    applications: [
      'Exterior balcony railings & open rooftops',
      'Coastal or high-humidity locations',
      'Outdoor stainless steel gates & exposed plant walkways',
    ],
    suitability: 'Frequently recommended where rain, coastal air, or higher chemical exposure is expected.',
  },
] as const;

export const SS_FINISH_COMPARISON = [
  {
    id: 'mirror',
    name: 'Mirror Finish',
    image: GENERATED_MEDIA.ssFinishMirror,
    alt: 'Mirror polished reflective stainless steel sample bar',
    reflection: 'High-gloss, mirror-like reflection',
    description: 'Smoothly buffed surface delivering crisp light reflections for bright, high-visibility architectural focal points.',
    bestFor: 'Feature staircases, lobbies, decorative golden-mirror handrails.',
  },
  {
    id: 'matte',
    name: 'Matte Finish',
    image: GENERATED_MEDIA.ssFinishMatte,
    alt: 'Satin matte non-glossy stainless steel plate sample',
    reflection: 'Low-glare, soft diffused sheen',
    description: 'Even non-reflective texture that softens strong lighting and keeps fingerprints less noticeable on touch surfaces.',
    bestFor: 'Contemporary interiors, black matte coated rails, understated corridors.',
  },
  {
    id: 'brushed',
    name: 'Brushed Finish',
    image: GENERATED_MEDIA.ssFinishBrushed,
    alt: 'Directional hairline brushed stainless steel sheet and tube sample',
    reflection: 'Subtle satin sheen with fine linear grain',
    description: 'Fine directional hairline pattern that pairs cleanly with granite, concrete, glass, and stainless steel hardware.',
    bestFor: 'Everyday handrails, staircase railings, stainless steel gates, commercial walkways.',
  },
] as const;

export const GLASS_COMPARISON_ITEMS = [
  {
    id: 'clear',
    name: 'Clear Glass',
    image: GENERATED_MEDIA.glassClear,
    alt: 'Ultra-clear transparent architectural railing glass panel in brushed metal channel',
    transparency: 'Very High — Unobstructed View',
    privacy: 'Open Sightline',
    appearance: 'Crystal transparent face with a natural pale green tint along the polished edge.',
    summary: 'Ideal when you want maximum daylight flow and an uninterrupted view across staircases, lobbies, or open balconies.',
    typicalUses: 'Feature staircases, open atrium walkways, scenic balconies.',
  },
  {
    id: 'tinted',
    name: 'Tinted Glass',
    image: GENERATED_MEDIA.glassTinted,
    alt: 'Dark smoky bronze-grey tinted architectural railing glass panel',
    transparency: 'Moderate — Reduced Glare',
    privacy: 'Subtle Semi-Privacy',
    appearance: 'Rich smoky grey or bronze shading that reduces brightness and creates a bold architectural contrast.',
    summary: 'Helps soften harsh outdoor sunlight and adds a sleek modern accent to dark or stone building facades.',
    typicalUses: 'Sun-facing balconies, commercial terraces, contemporary interiors.',
  },
  {
    id: 'frosted',
    name: 'Frosted Glass',
    image: GENERATED_MEDIA.glassFrosted,
    alt: 'Translucent acid-etched frosted privacy glass railing panel',
    transparency: 'Low — Diffused Daylight',
    privacy: 'High Privacy',
    appearance: 'Smooth satin translucent finish that lets soft light pass through while obscuring clear shapes behind it.',
    summary: 'Balances brightness with privacy without needing solid masonry or metal screening panels.',
    typicalUses: 'Private balconies, office mezzanines, staircase privacy dividers.',
  },
  {
    id: 'toughened',
    name: 'Toughened Glass',
    image: GENERATED_MEDIA.glassToughened,
    alt: 'Close-up of single-layer monolithic toughened safety glass panel edge inside clamping spigot',
    transparency: 'High (Clear / Tinted / Frosted options)',
    privacy: 'Depends on finish chosen',
    appearance: 'Single solid heat-treated monolithic sheet with crisp flat-polished chamfered edges.',
    summary: 'Thermally processed single-layer safety glass widely used for architectural railings and framed balustrade panels.',
    typicalUses: 'Interior staircases, glass handrails, framed balcony runs.',
  },
  {
    id: 'laminated',
    name: 'Laminated Glass',
    image: GENERATED_MEDIA.glassLaminated,
    alt: 'Macro view of double-layer laminated glass showing twin panes bonded by translucent PVB safety interlayer',
    transparency: 'High (with visible twin-layer edge)',
    privacy: 'Clear or frosted interlayer options',
    appearance: 'Two separate glass panes permanently bonded around a visible center PVB safety interlayer.',
    summary: 'Double-layer bonded construction engineered so fragments remain adhered to the interlayer if impacted.',
    typicalUses: 'Elevated balconies, frameless outdoor railings, overhead or high-traffic balustrades.',
  },
] as const;

export interface MaterialCardItem {
  group: 'Stainless Steel' | 'Glass' | 'Aluminium';
  name: string;
  subtitle: string;
  summary: string;
  swatchStyle: string;
  tags: string[];
}

export const MATERIALS_CATALOG: MaterialCardItem[] = [
  {
    group: 'Stainless Steel',
    name: 'SS 304',
    subtitle: 'Grade · Standard Architectural',
    summary: 'Widely selected for interior staircases, handrails, balustrades, and general fabrication applications.',
    swatchStyle: 'linear-gradient(135deg, #c6cfd9 0%, #eef2f6 42%, #8d99a8 100%)',
    tags: ['Mirror', 'Matte', 'Brushed'],
  },
  {
    group: 'Stainless Steel',
    name: 'SS 316',
    subtitle: 'Grade · Exterior & Demanding Environments',
    summary: 'Frequently chosen for exterior balconies, open terraces, and higher-exposure commercial or industrial sites.',
    swatchStyle: 'linear-gradient(135deg, #b8c2ce 0%, #e5eaef 48%, #778394 100%)',
    tags: ['Mirror', 'Matte', 'Brushed'],
  },
  {
    group: 'Stainless Steel',
    name: 'Mirror Finish',
    subtitle: 'Surface Finish',
    summary: 'Reflective polished surface that delivers crisp highlights in contemporary lobbies and feature staircases.',
    swatchStyle: 'linear-gradient(125deg, #ffffff 0%, #98a8bc 35%, #f5f8fc 55%, #5b6d85 100%)',
    tags: ['SS 304', 'SS 316'],
  },
  {
    group: 'Stainless Steel',
    name: 'Matte Finish',
    subtitle: 'Surface Finish',
    summary: 'Low-glare satin surface offering a calm architectural appearance and subtle smudge resistance.',
    swatchStyle: 'linear-gradient(135deg, #98a2ad 0%, #b5bec7 50%, #86909c 100%)',
    tags: ['SS 304', 'SS 316'],
  },
  {
    group: 'Stainless Steel',
    name: 'Brushed Finish',
    subtitle: 'Surface Finish',
    summary: 'Fine directional hairline grain favoured for clean modern handrails and high-touch architectural zones.',
    swatchStyle: 'repeating-linear-gradient(90deg, #b9c3ce 0px, #d1d9e2 2px, #a5b0bd 4px)',
    tags: ['SS 304', 'SS 316'],
  },
  {
    group: 'Glass',
    name: 'Toughened Glass',
    subtitle: 'Glass Type',
    summary: 'Heat-treated architectural safety glass commonly specified for railings, partitions, and staircase panels.',
    swatchStyle: 'linear-gradient(145deg, rgba(212,232,238,0.85) 0%, rgba(164,198,210,0.45) 55%, rgba(235,245,248,0.85) 100%)',
    tags: ['Clear', 'Tinted', 'Frosted'],
  },
  {
    group: 'Glass',
    name: 'Laminated Glass',
    subtitle: 'Glass Type',
    summary: 'Bonded multi-layer glass assembly frequently considered for balconies, overhead zones, and elevated balustrades.',
    swatchStyle: 'linear-gradient(145deg, rgba(190,218,228,0.9) 0%, rgba(120,160,178,0.5) 50%, rgba(220,238,244,0.9) 100%)',
    tags: ['Balconies', 'Atriums'],
  },
  {
    group: 'Glass',
    name: 'Clear / Tinted / Frosted',
    subtitle: 'Glass Appearance Options',
    summary: 'Available in crystal clear for open views, subtle tint for light control, or frosted for privacy.',
    swatchStyle: 'linear-gradient(90deg, rgba(235,244,248,0.9) 0%, rgba(92,118,138,0.65) 50%, rgba(220,226,232,0.95) 100%)',
    tags: ['Clear', 'Tinted', 'Frosted'],
  },
  {
    group: 'Aluminium',
    name: 'Aluminium',
    subtitle: 'Structural Base & Frame Material',
    summary: 'Lightweight, clean-profile material used for glazing channels, slim top caps, and architectural trims.',
    swatchStyle: 'linear-gradient(135deg, #c9cfd4 0%, #e4e8ec 45%, #8f98a2 100%)',
    tags: ['Base Channels', 'Top Rails'],
  },
];

export interface KnowledgeArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  points: string[];
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'ss-304-vs-316',
    category: 'Stainless Steel',
    title: 'Comparing SS 304 and SS 316 for Railing Projects',
    summary: 'How site exposure and location help guide grade selection during project planning.',
    points: [
      'SS 304 is widely selected for indoor staircases, corridors, and general architectural handrails.',
      'SS 316 is typically considered for exterior balconies, open terraces, and higher-exposure environments.',
      'Final grade selection is always confirmed jointly based on site conditions and project requirements.',
    ],
  },
  {
    id: 'glass-types-guide',
    category: 'Glass Systems',
    title: 'Understanding Toughened and Laminated Glass Options',
    summary: 'An overview of glass assemblies and visual finishes commonly used in railings.',
    points: [
      'Toughened glass undergoes thermal processing and is often used in internal staircase and framed balustrade runs.',
      'Laminated glass bonds layers with an interlayer and is commonly chosen for open balcony and elevated spans.',
      'Appearance choices include clear for unobstructed sightlines, tinted for reduced glare, and frosted for privacy.',
    ],
  },
  {
    id: 'railing-finishes',
    category: 'Finishes',
    title: 'Choosing Between Mirror, Matte, and Brushed Finishes',
    summary: 'Surface texture changes both visual character and day-to-day maintenance feel.',
    points: [
      'Mirror polish creates crisp reflections and stands out in bright feature staircases.',
      'Brushed finish shows fine directional grain that pairs well with stone, timber, and glass.',
      'Matte satin softens glare and works naturally in understated commercial interiors.',
    ],
  },
  {
    id: 'staircase-balcony-prep',
    category: 'Project Preparation',
    title: 'Preparing Site Information Before Requesting a Quotation',
    summary: 'Helpful details that speed up the initial site review and quotation workflow.',
    points: [
      'Clear photographs of the full staircase flight, balcony slab edge, or industrial platform.',
      'Approximate length, floor-to-floor height, or existing sketches and BOQ documents if available.',
      'Preferred material family and whether an on-site measurement visit is required.',
    ],
  },
  {
    id: 'fabrication-stages',
    category: 'Fabrication Process',
    title: 'Typical Stages of a Custom Fabrication Project',
    summary: 'A general outline from initial enquiry through site installation.',
    points: [
      'Site review, requirement clarification, and confirmed measurement capture.',
      'Material selection, layout drawing verification, cutting, welding, and finishing in the workshop.',
      'Site delivery, alignment, hardware anchoring, and final visual handover.',
    ],
  },
  {
    id: 'material-selection',
    category: 'Materials',
    title: 'Combining Stainless Steel, Glass, and Aluminium',
    summary: 'Matching structural supports, mounting hardware, and infill panels cleanly.',
    points: [
      'Aluminium base shoes pair effectively with frameless glass balcony panels for clean floor lines.',
      'Stainless steel spigots and standoff pins provide crisp side- or surface-mounted attachment.',
      'Always evaluate maintenance access, environment, and aesthetic priorities together before fabrication.',
    ],
  },
];

export const FABRICATION_STEPS = [
  { step: '01', title: 'Material Selection', desc: 'Confirm SS grade, glass type, steel section, and finish.' },
  { step: '02', title: 'Cutting & Preparation', desc: 'Section cutting, edge prep, and fixture layout.' },
  { step: '03', title: 'Fabrication & Welding', desc: 'Precision fit-up and TIG/structural welding on jigs.' },
  { step: '04', title: 'Assembly', desc: 'Test fitting posts, rails, clamps, and mounting hardware.' },
  { step: '05', title: 'Surface Finishing', desc: 'Grinding, brushing, polishing, or protective coating.' },
  { step: '06', title: 'Site Installation', desc: 'Final alignment, anchoring, glazing, and clean handover.' },
];

export const ILLUSTRATIVE_GALLERY_ITEMS = [
  {
    id: 'ref-welding',
    title: 'Precision Handrail Welding Study',
    category: 'Stainless Steel' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.weldingProcess,
    caption: 'Illustrative workshop reference depicting TIG welding fit-up for curved stainless steel handrail sections.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-ss-finishes',
    title: 'SS 304 & SS 316 Surface Finish Comparison',
    category: 'Stainless Steel' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.materialSsFinishes,
    caption: 'Side-by-side illustrative reference showing mirror, satin matte, and brushed hairline stainless steel finishes.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-glass-finishes',
    title: 'Architectural Glass Panel Comparison',
    category: 'Glass Railings' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.materialGlassFinishes,
    caption: 'Side-by-side illustrative reference comparing clear toughened, tinted laminated, and frosted railing glass panels.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-aluminium-hardware',
    title: 'Aluminium Channels & Mounting Hardware',
    category: 'Glass Railings' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.materialAluminiumChannels,
    caption: 'Illustrative reference showcasing extruded aluminium base shoes, glass spigots, standoffs, and brackets.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-1',
    title: 'Brushed SS Atrium Handrail Study',
    category: 'Stainless Steel' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.ssHandrail,
    caption: 'Illustrative design reference demonstrating continuous brushed stainless steel handrails along a commercial stair flight.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-2',
    title: 'Commercial Glass Walkway Handrail Study',
    category: 'Glass Railings' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.glassHandrailWalkway,
    caption: 'Illustrative design reference showing toughened glass walkway panels with brushed steel clamps and top rail.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-3',
    title: 'Concrete & Granite SS Staircase Study',
    category: 'Staircase Railings' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.ssStaircaseConcrete,
    caption: 'Illustrative design reference showing fabricated stainless steel posts and horizontal bars on granite/concrete treads.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-4',
    title: 'Structural Truss & Beam Bay Study',
    category: 'Structural Fabrication' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.structuralSteel,
    caption: 'Illustrative workshop reference showing structural steel truss and I-beam fabrication layout.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-5',
    title: 'Rooftop Safety Balustrade Study',
    category: 'Industrial Fabrication' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.safetyBalustradeOutdoor,
    caption: 'Illustrative engineering reference featuring bolted perimeter safety railings with double mid-rails and toe-boards.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-6',
    title: 'Mezzanine Walkway Industrial Study',
    category: 'Industrial Fabrication' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.industrialFab,
    caption: 'Illustrative industrial reference showing steel mezzanine decking with welded safety railings.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-7',
    title: 'Frameless Glass Staircase Study',
    category: 'Staircase Railings' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.glassStaircase,
    caption: 'Illustrative design reference showing toughened glass stair balustrade panels with standoff fittings.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-8',
    title: 'Spigot-Mounted Balcony Glass Study',
    category: 'Balcony Railings' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.glassBalcony,
    caption: 'Illustrative design reference featuring laminated glass balcony panels supported on heavy-duty spigots.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-9',
    title: 'Conventional Hinged Stainless Steel Gate Study',
    category: 'Stainless Steel Gates' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.ssGateConventional,
    caption: 'Illustrative exterior reference showing double-leaf brushed stainless steel entrance gate on concrete pillars.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
  {
    id: 'ref-10',
    title: 'Sliding Stainless Steel Track Gate Study',
    category: 'Stainless Steel Gates' as PortfolioCategory,
    mediaType: 'image' as const,
    mediaUrl: GENERATED_MEDIA.ssGateSliding,
    caption: 'Illustrative exterior reference featuring moving sliding stainless steel gate on floor track with roller carriages.',
    locationLabel: 'Illustrative Reference',
    isCompanyProject: false,
  },
];

export const ENQUIRY_STATUSES = [
  'New',
  'Under Review',
  'Info Requested',
  'Site Visit Pending',
  'Quotation Prepared',
  'Closed',
] as const;

export const PROJECT_STATUSES = [
  'Enquiry Received',
  'Site Visit Pending',
  'Under Review',
  'Quotation Prepared',
  'Awaiting Customer Confirmation',
  'In Progress',
  'Installation',
  'Completed',
  'On Hold',
] as const;

export const CAD_STATUSES = [
  'Preliminary',
  'Generated',
  'Under Review',
  'Requires Correction',
  'Approved',
  'Rejected',
] as const;
