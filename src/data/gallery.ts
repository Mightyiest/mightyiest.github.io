import manifest from './mediaManifest.json';
import { resolvePublicAsset } from '../utils/publicAsset';
import type { WebPreviewPayload } from '../context/FloatingPreviewContext';

export type SeriesCategory =
  | '3D & COMPOSITING'
  | 'PRODUCT VIZ'
  | 'CLIENT WORK'
  | 'DESIGN'
  | 'TYPOGRAPHY'
  | 'GRAYSCALE'
  | 'INSIGNIA'
  | 'ILLUSTRATION';

export const SERIES_FILTERS: readonly ('ALL' | SeriesCategory)[] = [
  'ALL',
  '3D & COMPOSITING',
  'PRODUCT VIZ',
  'CLIENT WORK',
  'DESIGN',
  'TYPOGRAPHY',
  'GRAYSCALE',
  'INSIGNIA',
  'ILLUSTRATION',
] as const;

export type VisualArchiveTab =
  | 'ALL'
  | '3D & PRODUCT'
  | 'DESIGN & CLIENT'
  | 'ILLUSTRATION';

export const VISUAL_ARCHIVE_TABS: readonly VisualArchiveTab[] = [
  'ALL',
  '3D & PRODUCT',
  'DESIGN & CLIENT',
  'ILLUSTRATION',
] as const;

export const SUFFER_STACK_ID = 'stack-suffer-typeface';

export interface MediaAsset {
  width: number;
  height: number;
  aspectRatio: number;
  lqip: string;
  sources: {
    w480: string;
    w960: string;
    w1600: string;
    w2400?: string;
  };
}

export interface ProjectGroupMeta {
  id: string;
  title: string;
  subtitle: string;
  circa: string;
  featured?: boolean;
  specimenSpan?: ArtworkPlate['specimenSpan'];
}

export interface BlendDownload {
  url: string;
  fileName: string;
  sizeLabel: string;
}

export interface ArtworkPlate {
  id: string;
  slug: string;
  fig: string;
  frameCode: string;
  title: string;
  subtitle: string;
  series: SeriesCategory;
  medium: string;
  origin: string;
  circa: string;
  dimensions: string;
  statement: string;
  specimenSpan: 'col-5' | 'col-7' | 'col-6' | 'col-12';
  featured?: boolean;
  fitContain?: boolean;
  isTransparent?: boolean;
  reelId?: string;
  disableColorBloom?: boolean;
  blendDownload?: BlendDownload;
  pdfDownload?: BlendDownload;
  demoDownload?: BlendDownload;
  purchaseUrl?: string;
  purchaseLabel?: string;
  purchasePreview?: WebPreviewPayload;
  projectGroup?: ProjectGroupMeta;
  media: MediaAsset;
}

export interface ProjectStack {
  id: string;
  title: string;
  subtitle: string;
  circa: string;
  series: SeriesCategory;
  coverPlate: ArtworkPlate;
  plates: ArtworkPlate[];
  isStack: boolean;
  specimenSpan: ArtworkPlate['specimenSpan'];
  featured: boolean;
  hasReel: boolean;
}

const PROJECT_GROUPS = {
  ferrari599: {
    id: 'stack-ferrari-599',
    title: 'FERRARI 599',
    subtitle: 'Dark Studio Cycles Lookdev',
    circa: '2025',
    featured: true,
    specimenSpan: 'col-7',
  },
  ferrariF40: {
    id: 'stack-ferrari-f40',
    title: 'LIBERTY WALK F40',
    subtitle: 'Nocturne, Grade & Topology',
    circa: '2025',
    specimenSpan: 'col-5',
  },
  supraGt500: {
    id: 'stack-supra-gt500',
    title: 'SUPRA GT500',
    subtitle: 'Neon Backstreet & Overpass Diorama',
    circa: '2025',
    specimenSpan: 'col-6',
  },
  kolashots: {
    id: 'stack-kolashots',
    title: 'KOLASHOTS',
    subtitle: '3D Beverage Campaign & Product Viz',
    circa: '2025',
    featured: true,
    specimenSpan: 'col-12',
  },
  veridian: {
    id: 'stack-veridian',
    title: 'THE VERIDIAN GROUP',
    subtitle: 'Architectural Editorial & Brand System',
    circa: '2025',
    featured: true,
    specimenSpan: 'col-6',
  },
  nike: {
    id: 'stack-nike',
    title: 'NIKE',
    subtitle: 'Power in Motion & Just Do It Campaign',
    circa: '2025',
    specimenSpan: 'col-6',
  },
  airlines: {
    id: 'stack-airlines',
    title: 'AIRLINE CAMPAIGNS',
    subtitle: 'CRK · Emirates · Cebu Pacific · PAL',
    circa: '2025–2026',
    specimenSpan: 'col-6',
  },
  reviveDental: {
    id: 'stack-revive-dental',
    title: 'REVIVE DENTAL',
    subtitle: 'Revive Smile · Dr. Hazel Glasper, DDS',
    circa: '2025–2026',
    featured: true,
    specimenSpan: 'col-6',
  },
  sufferTypeface: {
    id: 'stack-suffer-typeface',
    title: 'SUFFER // TYPEFACE',
    subtitle: 'Custom Chancery Typeface · 8 Styles + Variable',
    circa: '2026',
    featured: true,
    specimenSpan: 'col-12',
  },
  grayscale: {
    id: 'stack-grayscale',
    title: 'GRAYSCALE STUDIES',
    subtitle: 'Classical Chiaroscuro Statuary',
    circa: '2026',
    featured: true,
    specimenSpan: 'col-6',
  },
  silksong: {
    id: 'stack-silksong',
    title: 'SILKSONG',
    subtitle: 'Hollow Knight: Silksong Character Series',
    circa: '2025',
    featured: true,
    specimenSpan: 'col-6',
  },
  nier2b: {
    id: 'stack-nier-2b',
    title: '2B // NIER:AUTOMATA',
    subtitle: 'Gothic Ink Front & Dorsal Studies',
    circa: '2025',
    specimenSpan: 'col-6',
  },
} as const satisfies Record<string, ProjectGroupMeta>;

const typedManifest = manifest as Record<string, MediaAsset>;
const resolvedMediaCache = new Map<string, MediaAsset>();

export function getMediaAsset(slug: string): MediaAsset {
  const cached = resolvedMediaCache.get(slug);
  if (cached) return cached;

  const asset = typedManifest[slug];
  if (!asset) {
    throw new Error(`Missing mediaManifest entry for slug: ${slug}`);
  }

  const resolved: MediaAsset = {
    ...asset,
    sources: {
      w480: resolvePublicAsset(asset.sources.w480),
      w960: resolvePublicAsset(asset.sources.w960),
      w1600: resolvePublicAsset(asset.sources.w1600),
      ...(asset.sources.w2400
        ? { w2400: resolvePublicAsset(asset.sources.w2400) }
        : {}),
    },
  };
  resolvedMediaCache.set(slug, resolved);
  return resolved;
}

export const PORTRAIT_MEDIA: MediaAsset = getMediaAsset('neil-portrait');

const SUFFER_PDF_DOWNLOAD: BlendDownload = {
  url: resolvePublicAsset('/Suffer-Specimens-Dark.pdf'),
  fileName: 'Suffer-Specimens-Dark.pdf',
  sizeLabel: '232 KB',
};

const SUFFER_DEMO_DOWNLOAD: BlendDownload = {
  url: resolvePublicAsset('/Suffer-Demo-v1.0.zip'),
  fileName: 'Suffer-Demo-v1.0.zip',
  sizeLabel: '1.5 MB',
};

const SUFFER_PURCHASE_URL = 'https://mightyiest.gumroad.com/l/suffer-font';
const SUFFER_PURCHASE_LABEL = 'BUY FULL FAMILY · $10+ ↗';

const SUFFER_GUMROAD_PREVIEW: WebPreviewPayload = {
  kind: 'web',
  id: 'suffer-gumroad',
  domainLabel: 'MIGHTIEST.GUMROAD.COM/L/SUFFER-FONT',
  footerHint: 'BUY ON GUMROAD ↗',
  slides: [
    {
      hash: '#hero',
      label: '#HERO',
      imageUrl: resolvePublicAsset('/media/previews/preview-suffer-gumroad-1.webp'),
      aspectRatio: 1.6,
      alt: 'Suffer Typeface on Gumroad — Hero and pay-what-you-want checkout',
    },
    {
      hash: '#tester',
      label: '#TESTER',
      imageUrl: resolvePublicAsset('/media/previews/preview-suffer-gumroad-2.webp'),
      aspectRatio: 1.6,
      alt: 'Suffer Typeface on Gumroad — Live browser type tester',
    },
    {
      hash: '#specimens',
      label: '#SPECIMENS',
      imageUrl: resolvePublicAsset('/media/previews/preview-suffer-gumroad-3.webp'),
      aspectRatio: 1.6,
      alt: 'Suffer Typeface on Gumroad — Specimen contact sheet',
    },
  ],
};

export const CURATED_PLATES: ArtworkPlate[] = [
  // — INSIGNIA (Row 1: 7 + 5 = 12) —
  {
    id: 'fig-01-mightyiest-crest',
    slug: 'mightyiest-crest-render',
    fig: 'Fig. I',
    frameCode: '01A',
    title: 'MIGHTIEST INSIGNIA',
    subtitle: 'Brushed Chrome Crest Master',
    series: 'INSIGNIA',
    medium: '3D Metallic Render / 32-Bit RGBA',
    origin: 'House Foundry',
    circa: '2026',
    dimensions: '3840 × 2160 PX',
    statement:
      'Primary brushed-chrome barbed emblem rendered with subtle surface abrasion and deep beveled contours for the monochrome monograph centerpiece.',
    specimenSpan: 'col-7',
    featured: true,
    isTransparent: true,
    disableColorBloom: true,
    blendDownload: {
      url: 'https://drive.google.com/uc?export=download&id=1N5TQ_K3PZGk416FeLPADH1GL66w2j8Kd',
      fileName: 'MIGHTIEST INSIGNIA.blend',
      sizeLabel: '10.4 MB',
    },
    media: getMediaAsset('mightyiest-crest-render'),
  },
  {
    id: 'fig-02-ran-chaos-online',
    slug: 'ran-chaos-online',
    fig: 'Fig. II',
    frameCode: '02A',
    title: 'RAN CHAOS ONLINE',
    subtitle: 'Metallic Crest & Sword Typography',
    series: 'INSIGNIA',
    medium: '3D Metallic Render / 32-Bit RGBA',
    origin: 'Client Commission',
    circa: '2026',
    dimensions: '4096 × 1600 PX',
    statement:
      'Custom brushed-chrome emblem and ornate sword-framed logotype crafted for Ran Chaos Online.',
    specimenSpan: 'col-5',
    featured: true,
    isTransparent: true,
    disableColorBloom: true,
    blendDownload: {
      url: 'https://drive.google.com/uc?export=download&id=1O3FA08A9YGFKe9I4BWzbA0-41j4ZKD1u',
      fileName: 'RAN CHAOS ONLINE.blend',
      sizeLabel: '2.0 MB',
    },
    media: getMediaAsset('ran-chaos-online'),
  },

  // — 3D & COMPOSITING (Centerpiece col-12 + 4 balanced pairs) —
  {
    id: 'fig-03-twinspeak-citadel',
    slug: 'twinspeak-citadel',
    fig: 'Fig. III',
    frameCode: '03A',
    title: 'TWINSPEAK CITADEL',
    subtitle: 'Gothic Twin Spires & Obsidian Sphere',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Multi-Pass Compositing',
    origin: 'MIGHTIEST Studio',
    circa: '2026',
    dimensions: '3600 × 1593 PX',
    statement:
      'Large-scale architectural environment pairing twin gothic spires with a suspended obsidian sphere across alpine terrain, finished through multi-pass atmospheric compositing.',
    specimenSpan: 'col-12',
    featured: true,
    isTransparent: true,
    media: getMediaAsset('twinspeak-citadel'),
  },
  {
    id: 'fig-04-ferrari-599-hero',
    slug: 'ferrari-599-hero',
    fig: 'Fig. IV',
    frameCode: '04A',
    title: 'FERRARI 599 // FRONT HERO',
    subtitle: 'Dark Studio Cycles Study',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Specular Rim Rig',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'Symmetrical front elevation lit by overhead softboxes and calibrated floor reflections to isolate coachwork curvature in deep studio darkness.',
    specimenSpan: 'col-7',
    featured: true,
    reelId: 'reel-ferrari-599',
    projectGroup: PROJECT_GROUPS.ferrari599,
    media: getMediaAsset('ferrari-599-hero'),
  },
  {
    id: 'fig-05-ferrari-599-profile',
    slug: 'ferrari-599-profile',
    fig: 'Fig. V',
    frameCode: '05A',
    title: 'FERRARI 599 // PROFILE',
    subtitle: 'Rim-Lit Silhouette Elevation',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Anisotropic Clearcoat',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'Continuous lateral roofline sweep traced by a razor-thin overhead light strip, keeping wheel wells and rocker panels submerged in shadow.',
    specimenSpan: 'col-5',
    featured: true,
    reelId: 'reel-ferrari-599',
    projectGroup: PROJECT_GROUPS.ferrari599,
    media: getMediaAsset('ferrari-599-profile'),
  },
  {
    id: 'fig-06-ferrari-599-wheel',
    slug: 'ferrari-599-wheel',
    fig: 'Fig. VI',
    frameCode: '06A',
    title: 'FERRARI 599 // CALIPER',
    subtitle: 'Forged Spoke & Brake Assembly',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Macro Lookdev',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'Close-range material study balancing carbon-ceramic rotor grain, brushed alloy spokes, and deep recessed wheel-arch falloff.',
    specimenSpan: 'col-6',
    reelId: 'reel-ferrari-599',
    projectGroup: PROJECT_GROUPS.ferrari599,
    media: getMediaAsset('ferrari-599-wheel'),
  },
  {
    id: 'fig-07-ferrari-f40-night',
    slug: 'ferrari-f40-night',
    fig: 'Fig. VII',
    frameCode: '07A',
    title: 'LIBERTY WALK F40 // NOCTURNE',
    subtitle: 'Wet Alleyway Cycles Render',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Wet Asphalt Shaders',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'Widebody Ferrari F40 staged in a narrow rain-slicked service alley with practical sodium-vapor bounce and puddle caustics.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.ferrariF40,
    media: getMediaAsset('ferrari-f40-night'),
  },
  {
    id: 'fig-08-ferrari-f40-graded',
    slug: 'ferrari-f40-graded',
    fig: 'Fig. VIII',
    frameCode: '08A',
    title: 'LIBERTY WALK F40 // DAYLIGHT GRADE',
    subtitle: 'Photometric Color Pass',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Lightroom Grade',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'Alternate daylight look-development pass calibrating environmental bounce, tire sidewall roughness, and widebody rivet shading.',
    specimenSpan: 'col-7',
    projectGroup: PROJECT_GROUPS.ferrariF40,
    media: getMediaAsset('ferrari-f40-graded'),
  },
  {
    id: 'fig-09-ferrari-f40-wireframe',
    slug: 'ferrari-f40-wireframe',
    fig: 'Fig. IX',
    frameCode: '09A',
    title: 'LIBERTY WALK F40 // TOPOLOGY',
    subtitle: 'Alleyway Wireframe Inspection',
    series: '3D & COMPOSITING',
    medium: 'Blender Viewport / Geometry Pass',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'Clean quad-dominant mesh breakdown exposing scene instancing, brick facade bevels, and widebody fender flare topology.',
    specimenSpan: 'col-5',
    projectGroup: PROJECT_GROUPS.ferrariF40,
    media: getMediaAsset('ferrari-f40-wireframe'),
  },
  {
    id: 'fig-10-supra-gt500-neon',
    slug: 'supra-gt500-neon',
    fig: 'Fig. X',
    frameCode: '10A',
    title: 'SUPRA GT500 // BACKSTREET',
    subtitle: 'Neon Urban Environment',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Volumetric Haze',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'GT500 aero package framed beneath layered Japanese street signage with volumetric mist and emissive shopfront reflections.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.supraGt500,
    media: getMediaAsset('supra-gt500-neon'),
  },
  {
    id: 'fig-11-supra-gt500-overpass',
    slug: 'supra-gt500-overpass',
    fig: 'Fig. XI',
    frameCode: '11A',
    title: 'SUPRA GT500 // OVERPASS DIORAMA',
    subtitle: 'Elevated Concrete Corridor',
    series: '3D & COMPOSITING',
    medium: 'Blender Cycles / Architectural Diorama',
    origin: 'MIGHTIEST Studio',
    circa: '2025',
    dimensions: '2560 × 1440 PX',
    statement:
      'High-angle diorama framing the GT500 chassis beneath an expressway viaduct with wet-concrete specular separation.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.supraGt500,
    media: getMediaAsset('supra-gt500-overpass'),
  },

  // — PRODUCT VIZ (KolaShots Campaign) —
  {
    id: 'fig-12-kolashots-intro',
    slug: 'kolashots-intro',
    fig: 'Fig. XII',
    frameCode: '12A',
    title: 'KOLASHOTS // INTRO POSTER',
    subtitle: 'Marble Bar Campaign Hero',
    series: 'PRODUCT VIZ',
    medium: 'Blender Cycles / Beverage Lookdev',
    origin: 'KolaShots Concept',
    circa: '2025',
    dimensions: '2160 × 3220 PX',
    statement:
      'Moody studio beverage campaign introducing the KolaShots line atop veined dark marble with micro-condensation and refracted ice.',
    specimenSpan: 'col-7',
    featured: true,
    projectGroup: PROJECT_GROUPS.kolashots,
    media: getMediaAsset('kolashots-intro'),
  },
  {
    id: 'fig-13-kolashots-noir-cutout',
    slug: 'kolashots-noir-cutout',
    fig: 'Fig. XIII',
    frameCode: '13A',
    title: 'KOLASHOTS // EDITION NOIR',
    subtitle: 'Matte Can & Rocks Cutout',
    series: 'PRODUCT VIZ',
    medium: 'Blender RGBA Alpha / Product Keying',
    origin: 'KolaShots Concept',
    circa: '2025',
    dimensions: '1080 × 1610 PX',
    statement:
      'Isolated alpha-channel product render pairing matte black anodized aluminum with twin cut-crystal tumblers and clear ice cubes.',
    specimenSpan: 'col-5',
    featured: true,
    isTransparent: true,
    projectGroup: PROJECT_GROUPS.kolashots,
    media: getMediaAsset('kolashots-noir-cutout'),
  },
  {
    id: 'fig-14-kolashots-trio-bar',
    slug: 'kolashots-trio-bar',
    fig: 'Fig. XIV',
    frameCode: '14A',
    title: 'KOLASHOTS // THE TRIO',
    subtitle: 'Crimson, Noir & Light Lineup',
    series: 'PRODUCT VIZ',
    medium: 'Blender Cycles / Multi-SKU Lighting',
    origin: 'KolaShots Concept',
    circa: '2025',
    dimensions: '2160 × 2792 PX',
    statement:
      'Full three-flavor bar staging calibrated so brushed silver, matte obsidian, and crimson lacquer read cleanly under one warm key light.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.kolashots,
    media: getMediaAsset('kolashots-trio-bar'),
  },
  {
    id: 'fig-15-kolashots-trio-crimson',
    slug: 'kolashots-trio-crimson',
    fig: 'Fig. XV',
    frameCode: '15A',
    title: 'KOLASHOTS // CRIMSON DOF',
    subtitle: 'Selective Focus Bar Study',
    series: 'PRODUCT VIZ',
    medium: 'Blender Cycles / Physical Anamorphic DOF',
    origin: 'KolaShots Concept',
    circa: '2025',
    dimensions: '2160 × 2792 PX',
    statement:
      'Shallow depth-of-field hero pull isolating the Crimson SKU while foreground glassware and background bottles dissolve into soft bokeh.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.kolashots,
    media: getMediaAsset('kolashots-trio-crimson'),
  },
  {
    id: 'fig-16-kolashots-trio-light',
    slug: 'kolashots-trio-light',
    fig: 'Fig. XVI',
    frameCode: '16A',
    title: 'KOLASHOTS // LIGHT ICE',
    subtitle: 'Brushed Aluminum & Chilled Rocks',
    series: 'PRODUCT VIZ',
    medium: 'Blender Cycles / Caustic Ice Shaders',
    origin: 'KolaShots Concept',
    circa: '2025',
    dimensions: '2160 × 2792 PX',
    statement:
      'Cool-toned counterpart emphasizing brushed metallic grain, droplet placement, and crystal-clear ice refraction.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.kolashots,
    media: getMediaAsset('kolashots-trio-light'),
  },

  // — DESIGN (Veridian 3, Nike 3, Airlines 4) —
  {
    id: 'fig-17-veridian-poster',
    slug: 'veridian-poster',
    fig: 'Fig. XVII',
    frameCode: '17A',
    title: 'VERIDIAN GROUP // NEO-MINIMAL',
    subtitle: 'Architectural Editorial Poster',
    series: 'DESIGN',
    medium: 'Illustrator / Editorial Grid System',
    origin: 'Brand Concept',
    circa: '2025',
    dimensions: '2304 × 3256 PX',
    statement:
      'Typographic print composition for The Veridian Group balancing Swiss column proportions with understated architectural photography.',
    specimenSpan: 'col-6',
    featured: true,
    projectGroup: PROJECT_GROUPS.veridian,
    media: getMediaAsset('veridian-poster'),
  },
  {
    id: 'fig-18-veridian-banner',
    slug: 'veridian-banner',
    fig: 'Fig. XVIII',
    frameCode: '18A',
    title: 'VERIDIAN GROUP // MODERN LIVING',
    subtitle: 'Widescreen Campaign Banner',
    series: 'DESIGN',
    medium: 'Illustrator / Campaign Key Visual',
    origin: 'Brand Concept',
    circa: '2025',
    dimensions: '2525 × 1704 PX',
    statement:
      'Horizontal display layout extending the Veridian identity system across widescreen architectural property headlines.',
    specimenSpan: 'col-7',
    projectGroup: PROJECT_GROUPS.veridian,
    media: getMediaAsset('veridian-banner'),
  },
  {
    id: 'fig-18b-veridian-essential-home',
    slug: 'veridian-essential-home',
    fig: 'Fig. XIX',
    frameCode: '18B',
    title: 'VERIDIAN GROUP // THE ESSENTIAL HOME',
    subtitle: 'Modern Minimalist Residence Spread',
    series: 'DESIGN',
    medium: 'Illustrator / Editorial Property Spread',
    origin: 'Brand Concept',
    circa: '2025',
    dimensions: '2525 × 1420 PX',
    statement:
      'Two-column architectural brochure spread pairing daylight residential photography with Swiss-proportioned specification copy.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.veridian,
    media: getMediaAsset('veridian-essential-home'),
  },
  {
    id: 'fig-19-nike-power-motion',
    slug: 'nike-power-motion',
    fig: 'Fig. XX',
    frameCode: '19A',
    title: 'NIKE // POWER IN MOTION',
    subtitle: 'Kinetic Athletic Poster',
    series: 'DESIGN',
    medium: 'Photoshop / Display Typography',
    origin: 'Editorial Study',
    circa: '2025',
    dimensions: '2304 × 3256 PX',
    statement:
      'High-energy sports poster combining directional motion blur, compressed display typography, and controlled darkroom contrast.',
    specimenSpan: 'col-5',
    projectGroup: PROJECT_GROUPS.nike,
    media: getMediaAsset('nike-power-motion'),
  },
  {
    id: 'fig-19b-nike-power-landscape',
    slug: 'nike-power-motion-landscape',
    fig: 'Fig. XXI',
    frameCode: '19B',
    title: 'NIKE // POWER IN MOTION 16:9',
    subtitle: 'Widescreen Footwear Key Visual',
    series: 'DESIGN',
    medium: 'Photoshop / Campaign Key Visual',
    origin: 'Editorial Study',
    circa: '2025',
    dimensions: '2525 × 1420 PX',
    statement:
      'Landscape footwear campaign card centering crisp studio runner isolation on vibrant atmospheric gradient illumination.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.nike,
    media: getMediaAsset('nike-power-motion-landscape'),
  },
  {
    id: 'fig-19c-nike-ronaldo-banner',
    slug: 'nike-ronaldo-banner',
    fig: 'Fig. XXII',
    frameCode: '19C',
    title: 'NIKE // JUST DO IT × VISA',
    subtitle: 'Cristiano Ronaldo Campaign Banner',
    series: 'DESIGN',
    medium: 'Photoshop / Partnership Key Visual',
    origin: 'Editorial Study',
    circa: '2025',
    dimensions: '2525 × 1704 PX',
    statement:
      'Bold monochrome display co-branding banner uniting Nike Swoosh typography with Cristiano Ronaldo and Visa co-marketing hierarchy.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.nike,
    media: getMediaAsset('nike-ronaldo-banner'),
  },
  {
    id: 'fig-20-airline-crk',
    slug: 'airline-crk',
    fig: 'Fig. XXIII',
    frameCode: '20A',
    title: 'CLARK INTERNATIONAL // CRK 2026',
    subtitle: 'Love the Philippines × LIPAD',
    series: 'DESIGN',
    medium: 'Illustrator / Aviation Campaign',
    origin: 'Aviation Series',
    circa: '2026',
    dimensions: '942 × 942 PX',
    statement:
      'Square-format destination campaign graphic pairing Clark International Airport terminal geometry with national tourism branding.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.airlines,
    media: getMediaAsset('airline-crk'),
  },
  {
    id: 'fig-21-airline-emirates',
    slug: 'airline-emirates',
    fig: 'Fig. XXIV',
    frameCode: '21A',
    title: 'EMIRATES // A350 FUTURE OF FLIGHT',
    subtitle: 'Fleet Launch Key Visual',
    series: 'DESIGN',
    medium: 'Photoshop / Composite Direction',
    origin: 'Aviation Series',
    circa: '2025',
    dimensions: '939 × 939 PX',
    statement:
      'Widebody A350 campaign visual built around atmospheric horizon grading, metallic livery highlights, and disciplined luxury framing.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.airlines,
    media: getMediaAsset('airline-emirates'),
  },
  {
    id: 'fig-22-airline-cebu',
    slug: 'airline-cebu',
    fig: 'Fig. XXV',
    frameCode: '22A',
    title: 'CEBU PACIFIC // #LETSFLYEVERYJUAN',
    subtitle: '2026 Route Campaign Graphic',
    series: 'DESIGN',
    medium: 'Illustrator / Social Campaign System',
    origin: 'Aviation Series',
    circa: '2026',
    dimensions: '944 × 944 PX',
    statement:
      'Clean route promotion layout pairing crisp fuselage isolation with modular typographic callouts.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.airlines,
    media: getMediaAsset('airline-cebu'),
  },
  {
    id: 'fig-23-airline-pal',
    slug: 'airline-pal',
    fig: 'Fig. XXVI',
    frameCode: '23A',
    title: 'PHILIPPINE AIRLINES // #1 APAC 2025',
    subtitle: 'Punctuality Recognition Poster',
    series: 'DESIGN',
    medium: 'Illustrator / Vertical Campaign Card',
    origin: 'Aviation Series',
    circa: '2025',
    dimensions: '584 × 942 PX',
    statement:
      'Vertical recognition poster commemorating Philippine Airlines ranking #1 Most Punctual Airline in Asia-Pacific for 2025.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.airlines,
    media: getMediaAsset('airline-pal'),
  },

  // — CLIENT WORK (Revive Dental US / Revive Smile — 10 samples) —
  {
    id: 'fig-24-revive-dr-glasper',
    slug: 'revive-dr-glasper',
    fig: 'Fig. XXVII',
    frameCode: '24A',
    title: 'REVIVE DENTAL // DR. HAZEL GLASPER',
    subtitle: 'Practice Introduction Key Visual',
    series: 'CLIENT WORK',
    medium: 'Editorial Layout / Client Retouching',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '835 × 1118 PX',
    statement:
      'Lead clinical branding poster introducing Dr. Hazel Glasper, DDS, structured for social feed clarity and patient trust.',
    specimenSpan: 'col-6',
    featured: true,
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-dr-glasper'),
  },
  {
    id: 'fig-25-revive-aligners',
    slug: 'revive-aligners',
    fig: 'Fig. XXVIII',
    frameCode: '25A',
    title: 'REVIVE DENTAL // CLEAR ALIGNERS',
    subtitle: '3D Orthodontic Visualization',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / Refractive Resin Shader',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '835 × 1118 PX',
    statement:
      'Custom 3D anatomical tooth arch and clear aligner shell rendered to explain bite correction cleanly without clinical stock clutter.',
    specimenSpan: 'col-6',
    featured: true,
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-aligners'),
  },
  {
    id: 'fig-26-revive-implant',
    slug: 'revive-implant',
    fig: 'Fig. XXIX',
    frameCode: '26A',
    title: 'REVIVE DENTAL // TITANIUM IMPLANT',
    subtitle: 'Cross-Section Medical 3D Plate',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / Subsurface & Metal Shaders',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '953 × 1276 PX',
    statement:
      'Anatomical cross-section illustrating titanium post integration, crown seating, and bone-level support for patient education.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-implant'),
  },
  {
    id: 'fig-27-revive-periodontal',
    slug: 'revive-periodontal',
    fig: 'Fig. XXX',
    frameCode: '27A',
    title: 'REVIVE DENTAL // PERIODONTAL CARE',
    subtitle: 'Salivary Diagnostics Campaign',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / Editorial Typography',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '835 × 1118 PX',
    statement:
      'Patient-facing visual translating gum inflammation diagnostics and salivary testing into accessible 3D visual hierarchy.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-periodontal'),
  },
  {
    id: 'fig-28-revive-emergency',
    slug: 'revive-emergency',
    fig: 'Fig. XXXI',
    frameCode: '28A',
    title: 'REVIVE DENTAL // EMERGENCY CARE',
    subtitle: '3D Symptom Carousel Plate',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / Carousel Design',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '954 × 1276 PX',
    statement:
      'High-readability urgent care slide pairing custom 3D molar shading with direct symptom triage messaging.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-emergency'),
  },
  {
    id: 'fig-28b-revive-tooth-decay',
    slug: 'revive-tooth-decay',
    fig: 'Fig. XXXII',
    frameCode: '28B',
    title: 'REVIVE DENTAL // TOOTH DECAY & PAIN',
    subtitle: 'Inlays, Onlays & Emergency Care',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / Patient Triage Graphics',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '835 × 1118 PX',
    statement:
      'Custom 3D molar decay cutaway explaining restorative inlays, onlays, and urgent emergency scheduling for Revive Smile.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-tooth-decay'),
  },
  {
    id: 'fig-28c-revive-invisalign',
    slug: 'revive-invisalign',
    fig: 'Fig. XXXIII',
    frameCode: '28C',
    title: 'REVIVE DENTAL // STRAIGHTEN INVISIBLY',
    subtitle: '3D Clear Aligner Arch Poster',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / Refractive Resin Render',
    origin: 'Revive Dental (US)',
    circa: '2025',
    dimensions: '953 × 1276 PX',
    statement:
      'Orthodontic arch showcase highlighting custom-fitted Invisalign clarity and QR patient consultation callout.',
    specimenSpan: 'col-6',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-invisalign'),
  },
  {
    id: 'fig-29-revive-reel-flawless',
    slug: 'revive-reel-flawless',
    fig: 'Fig. XXXIV',
    frameCode: '29A',
    title: 'REVIVE DENTAL // FLAWLESS COSMETICS',
    subtitle: 'Clear Aligner Motion Reel Frame',
    series: 'CLIENT WORK',
    medium: 'Blender Refraction / After Effects',
    origin: 'Revive Dental (US)',
    circa: '2026',
    dimensions: '1080 × 1920 PX',
    statement:
      '9:16 production frame from the Flawless Cosmetics campaign showcasing optical aligner transparency and specular tooth enamel.',
    specimenSpan: 'col-6',
    reelId: 'reel-revive-flawless',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-reel-flawless'),
  },
  {
    id: 'fig-30-revive-reel-aligner-3d',
    slug: 'revive-reel-aligner-3d',
    fig: 'Fig. XXXV',
    frameCode: '30A',
    title: 'REVIVE DENTAL // ALIGNER 3D REEL',
    subtitle: 'Floating Aligner Motion Cover',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / After Effects / CapCut',
    origin: 'Revive Dental (US)',
    circa: '2026',
    dimensions: '902 × 1602 PX',
    statement:
      'Key cover plate from the floating 3D aligner social campaign, retouched for clean archival presentation and linked to the live reel.',
    specimenSpan: 'col-6',
    reelId: 'reel-revive-aligner',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-reel-aligner-3d'),
  },
  {
    id: 'fig-31-revive-reel-dental-fear',
    slug: 'revive-reel-dental-fear',
    fig: 'Fig. XXXVI',
    frameCode: '31A',
    title: 'REVIVE DENTAL // US DENTAL FEAR',
    subtitle: '72% Patient Insight 3D Reel',
    series: 'CLIENT WORK',
    medium: 'Blender 3D / After Effects / CapCut',
    origin: 'Revive Dental (US)',
    circa: '2026',
    dimensions: '902 × 1602 PX',
    statement:
      'Data-driven 3D US map motion piece addressing patient dental anxiety statistics, linked directly to the playable vertical cut.',
    specimenSpan: 'col-6',
    reelId: 'reel-revive-fear',
    projectGroup: PROJECT_GROUPS.reviveDental,
    media: getMediaAsset('revive-reel-dental-fear'),
  },

  // — GRAYSCALE STUDIES (disableColorBloom: true — pure monochrome masters) —
  {
    id: 'fig-32-grayscale-bust',
    slug: 'grayscale-bust',
    fig: 'Fig. XXXVII',
    frameCode: '32A',
    title: 'GRAYSCALE STUDY I // MARBLE BUST',
    subtitle: 'Classical Chiaroscuro Lighting',
    series: 'GRAYSCALE',
    medium: 'High-Resolution Monochrome Study',
    origin: 'Personal Archive',
    circa: '2026',
    dimensions: '4000 × 4000 PX',
    statement:
      '4K monochrome study examining marble subsurface falloff, chiseled brow shadow, and stark silver-gelatin tonal separation.',
    specimenSpan: 'col-6',
    featured: true,
    disableColorBloom: true,
    projectGroup: PROJECT_GROUPS.grayscale,
    media: getMediaAsset('grayscale-bust'),
  },
  {
    id: 'fig-33-grayscale-winged',
    slug: 'grayscale-winged',
    fig: 'Fig. XXXVIII',
    frameCode: '33A',
    title: 'GRAYSCALE STUDY II // WINGED FORM',
    subtitle: 'Vertical Sculpture Chiaroscuro',
    series: 'GRAYSCALE',
    medium: 'High-Resolution Monochrome Study',
    origin: 'Personal Archive',
    circa: '2026',
    dimensions: '2296 × 4096 PX',
    statement:
      'Tall-format sculptural study tracing feathered wing geometry emerging from deep obsidian shadow under a single directional key.',
    specimenSpan: 'col-6',
    disableColorBloom: true,
    projectGroup: PROJECT_GROUPS.grayscale,
    media: getMediaAsset('grayscale-winged'),
  },
  {
    id: 'fig-34-grayscale-profile',
    slug: 'grayscale-profile',
    fig: 'Fig. XXXIX',
    frameCode: '34A',
    title: 'GRAYSCALE STUDY III // PROFILE',
    subtitle: 'High-Contrast Statuary Silhouette',
    series: 'GRAYSCALE',
    medium: 'High-Resolution Monochrome Study',
    origin: 'Personal Archive',
    circa: '2026',
    dimensions: '3766 × 4000 PX',
    statement:
      'Lateral statuary profile pushed toward pure black-and-white graphic edges while preserving fine stone grain along the highlight ridge.',
    specimenSpan: 'col-12',
    disableColorBloom: true,
    projectGroup: PROJECT_GROUPS.grayscale,
    media: getMediaAsset('grayscale-profile'),
  },

  // — ILLUSTRATION —
  {
    id: 'fig-35-illus-bomb-devil',
    slug: 'illus-bomb-devil',
    fig: 'Fig. XL',
    frameCode: '35A',
    title: 'BOMB DEVIL // CRIMSON STUDY',
    subtitle: 'Chainsaw Man Character Plate',
    series: 'ILLUSTRATION',
    medium: 'Digital Illustration / Atmospheric Grade',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '2944 × 3838 PX',
    statement:
      'Dramatic crimson-lit character illustration of Reze balancing sharp ink linework with diffused nocturnal atmospheric haze.',
    specimenSpan: 'col-6',
    fitContain: true,
    media: getMediaAsset('illus-bomb-devil'),
  },
  {
    id: 'fig-36-illus-nier-2b',
    slug: 'illus-nier-2b',
    fig: 'Fig. XLI',
    frameCode: '36A',
    title: '2B // GOTHIC INK STUDY',
    subtitle: 'NieR:Automata Front Plate',
    series: 'ILLUSTRATION',
    medium: 'Digital Ink / Monochrome Contrast',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '2221 × 2996 PX',
    statement:
      'High-contrast gothic ink rendering of YoRHa No. 2 Type B centered on stark fabric folds and stark negative space.',
    specimenSpan: 'col-6',
    fitContain: true,
    projectGroup: PROJECT_GROUPS.nier2b,
    media: getMediaAsset('illus-nier-2b'),
  },
  {
    id: 'fig-37-illus-silksong',
    slug: 'illus-silksong',
    fig: 'Fig. XLII',
    frameCode: '37A',
    title: 'SILKSONG // NOCTURNE SILHOUETTE',
    subtitle: 'Hollow Knight: Silksong Study I',
    series: 'ILLUSTRATION',
    medium: 'Digital Illustration / Nocturnal Palette',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '2270 × 2748 PX',
    statement:
      'Seated nocturnal character study isolating the crimson cloak and stark pale mask against deep midnight contrast.',
    specimenSpan: 'col-6',
    featured: true,
    fitContain: true,
    projectGroup: PROJECT_GROUPS.silksong,
    media: getMediaAsset('illus-silksong'),
  },
  {
    id: 'fig-38-illus-silksong-standing',
    slug: 'illus-silksong-standing',
    fig: 'Fig. XLIII',
    frameCode: '38A',
    title: 'SILKSONG // SENTINEL STANCE',
    subtitle: 'Hollow Knight: Silksong Study II',
    series: 'ILLUSTRATION',
    medium: 'Digital Illustration / Clean Studio Silhouette',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '1456 × 2716 PX',
    statement:
      'Full-length standing silhouette study balancing the crimson mantle against needle stance and negative white space.',
    specimenSpan: 'col-6',
    fitContain: true,
    projectGroup: PROJECT_GROUPS.silksong,
    media: getMediaAsset('illus-silksong-standing'),
  },
  {
    id: 'fig-39-illus-silksong-aerial',
    slug: 'illus-silksong-aerial',
    fig: 'Fig. XLIV',
    frameCode: '39A',
    title: 'SILKSONG // AERIAL LEAP',
    subtitle: 'Hollow Knight: Silksong Study III',
    series: 'ILLUSTRATION',
    medium: 'Digital Illustration / Kinetic Cloak Study',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '2060 × 2810 PX',
    statement:
      'Suspended mid-air gesture study emphasizing billowing crimson drapery, rapid foreshortening, and needle silhouette clarity.',
    specimenSpan: 'col-6',
    fitContain: true,
    projectGroup: PROJECT_GROUPS.silksong,
    media: getMediaAsset('illus-silksong-aerial'),
  },
  {
    id: 'fig-40-illus-silksong-inverted',
    slug: 'illus-silksong-inverted',
    fig: 'Fig. XLV',
    frameCode: '40A',
    title: 'SILKSONG // INVERTED BALANCE',
    subtitle: 'Hollow Knight: Silksong Study IV',
    series: 'ILLUSTRATION',
    medium: 'Digital Illustration / Inverted Needle Pose',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '2000 × 3306 PX',
    statement:
      'Inverted needle-point equilibrium study contrasting rigid vertical alignment against gravity-pulled scarlet folds.',
    specimenSpan: 'col-6',
    fitContain: true,
    projectGroup: PROJECT_GROUPS.silksong,
    media: getMediaAsset('illus-silksong-inverted'),
  },
  {
    id: 'fig-41-illus-nier-2b-back',
    slug: 'illus-nier-2b-back',
    fig: 'Fig. XLVI',
    frameCode: '41A',
    title: '2B // DORSAL INK SILHOUETTE',
    subtitle: 'NieR:Automata Rear Elevation',
    series: 'ILLUSTRATION',
    medium: 'Digital Ink / Graphic Negative Space',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '2955 × 3994 PX',
    statement:
      'Companion rear silhouette study separating matte velvet dress geometry from white feather cuffs in crisp pure ink contrast.',
    specimenSpan: 'col-6',
    fitContain: true,
    projectGroup: PROJECT_GROUPS.nier2b,
    media: getMediaAsset('illus-nier-2b-back'),
  },
  {
    id: 'fig-42-illus-fubuki',
    slug: 'illus-fubuki',
    fig: 'Fig. XLVII',
    frameCode: '42A',
    title: 'FUBUKI // HELLISH BLIZZARD',
    subtitle: 'One-Punch Man Character Study',
    series: 'ILLUSTRATION',
    medium: 'Digital Painting / Color Study',
    origin: 'Personal Archive',
    circa: '2025',
    dimensions: '1580 × 2130 PX',
    statement:
      'Stylized character study of Fubuki (One-Punch Man) pairing her emerald dress, white fur stole brushwork, and cool teal rim ambience.',
    specimenSpan: 'col-6',
    fitContain: true,
    media: getMediaAsset('illus-fubuki'),
  },

  // — TYPOGRAPHY (Suffer Custom Chancery Typeface — 5 darkroom specimen plates) —
  {
    id: 'fig-43-suffer-poster',
    slug: 'suffer-poster',
    fig: 'Fig. XLVIII',
    frameCode: '43A',
    title: 'SUFFER // SPECIMEN POSTER',
    subtitle: 'Chancery Display Type Specimen',
    series: 'TYPOGRAPHY',
    medium: 'Custom Typeface / Vector Specimen',
    origin: 'House Foundry',
    circa: '2026',
    dimensions: '2400 × 3200 PX',
    statement:
      'Custom chancery-inspired display typeface engineered across eight static styles plus a two-axis variable font, featuring compact and double-long ff ligatures and thirty bespoke symbols.',
    specimenSpan: 'col-12',
    featured: true,
    fitContain: true,
    disableColorBloom: true,
    pdfDownload: SUFFER_PDF_DOWNLOAD,
    demoDownload: SUFFER_DEMO_DOWNLOAD,
    purchaseUrl: SUFFER_PURCHASE_URL,
    purchaseLabel: SUFFER_PURCHASE_LABEL,
    purchasePreview: SUFFER_GUMROAD_PREVIEW,
    projectGroup: PROJECT_GROUPS.sufferTypeface,
    media: getMediaAsset('suffer-poster'),
  },
  {
    id: 'fig-44-suffer-letters',
    slug: 'suffer-letters',
    fig: 'Fig. XLIX',
    frameCode: '44A',
    title: 'SUFFER // LETTERS & LIGATURES',
    subtitle: 'Uppercase, Lowercase & ff Alternates',
    series: 'TYPOGRAPHY',
    medium: 'Custom Typeface / Glyph Sheet',
    origin: 'House Foundry',
    circa: '2026',
    dimensions: '2400 × 3200 PX',
    statement:
      'Complete A–Z and a–z character set alongside OpenType kerning, compact liga ff ligatures, and extended dlig/ss01 double-long ff alternates.',
    specimenSpan: 'col-12',
    fitContain: true,
    disableColorBloom: true,
    pdfDownload: SUFFER_PDF_DOWNLOAD,
    demoDownload: SUFFER_DEMO_DOWNLOAD,
    purchaseUrl: SUFFER_PURCHASE_URL,
    purchaseLabel: SUFFER_PURCHASE_LABEL,
    purchasePreview: SUFFER_GUMROAD_PREVIEW,
    projectGroup: PROJECT_GROUPS.sufferTypeface,
    media: getMediaAsset('suffer-letters'),
  },
  {
    id: 'fig-45-suffer-symbols',
    slug: 'suffer-symbols',
    fig: 'Fig. L',
    frameCode: '45A',
    title: 'SUFFER // 30 SYMBOLS',
    subtitle: 'Custom Punctuation & Ornamental Marks',
    series: 'TYPOGRAPHY',
    medium: 'Custom Typeface / Symbol Inventory',
    origin: 'House Foundry',
    circa: '2026',
    dimensions: '2400 × 3200 PX',
    statement:
      'Thirty matching calligraphic punctuation marks and editorial symbols drawn directly to the chancery stroke axis and contrast profile.',
    specimenSpan: 'col-12',
    fitContain: true,
    disableColorBloom: true,
    pdfDownload: SUFFER_PDF_DOWNLOAD,
    demoDownload: SUFFER_DEMO_DOWNLOAD,
    purchaseUrl: SUFFER_PURCHASE_URL,
    purchaseLabel: SUFFER_PURCHASE_LABEL,
    purchasePreview: SUFFER_GUMROAD_PREVIEW,
    projectGroup: PROJECT_GROUPS.sufferTypeface,
    media: getMediaAsset('suffer-symbols'),
  },
  {
    id: 'fig-46-suffer-phrases',
    slug: 'suffer-phrases',
    fig: 'Fig. LI',
    frameCode: '46A',
    title: 'SUFFER // PHRASES & VERSES',
    subtitle: '1 Corinthians 13:4–8 (NIV) Setting',
    series: 'TYPOGRAPHY',
    medium: 'Custom Typeface / Running Copy Proof',
    origin: 'House Foundry',
    circa: '2026',
    dimensions: '2400 × 3200 PX',
    statement:
      'Editorial cadence proof testing Suffer across long-form verses and display headlines, verifying word-spacing rhythm and double-long ligature balance.',
    specimenSpan: 'col-12',
    fitContain: true,
    disableColorBloom: true,
    pdfDownload: SUFFER_PDF_DOWNLOAD,
    demoDownload: SUFFER_DEMO_DOWNLOAD,
    purchaseUrl: SUFFER_PURCHASE_URL,
    purchaseLabel: SUFFER_PURCHASE_LABEL,
    purchasePreview: SUFFER_GUMROAD_PREVIEW,
    projectGroup: PROJECT_GROUPS.sufferTypeface,
    media: getMediaAsset('suffer-phrases'),
  },
  {
    id: 'fig-47-suffer-styles',
    slug: 'suffer-styles',
    fig: 'Fig. LII',
    frameCode: '47A',
    title: 'SUFFER // WEIGHTS & SLANTS',
    subtitle: '8 Static Masters + 2-Axis Variable Proof',
    series: 'TYPOGRAPHY',
    medium: 'Custom Typeface / Family Matrix',
    origin: 'House Foundry',
    circa: '2026',
    dimensions: '2400 × 3200 PX',
    statement:
      'Weight and slant progression chart spanning all eight static styles alongside continuous two-axis variable interpolation from Light through Black Italic.',
    specimenSpan: 'col-12',
    fitContain: true,
    disableColorBloom: true,
    pdfDownload: SUFFER_PDF_DOWNLOAD,
    demoDownload: SUFFER_DEMO_DOWNLOAD,
    purchaseUrl: SUFFER_PURCHASE_URL,
    purchaseLabel: SUFFER_PURCHASE_LABEL,
    purchasePreview: SUFFER_GUMROAD_PREVIEW,
    projectGroup: PROJECT_GROUPS.sufferTypeface,
    media: getMediaAsset('suffer-styles'),
  },
];

export const VISUAL_ARCHIVE_PLATES: ArtworkPlate[] = CURATED_PLATES.filter(
  (p) => p.series !== 'TYPOGRAPHY'
);

export const SUFFER_PLATES: ArtworkPlate[] = CURATED_PLATES.filter(
  (p) => p.series === 'TYPOGRAPHY'
);

export function filterVisualArchivePlates(
  plates: ArtworkPlate[],
  tab: VisualArchiveTab
): ArtworkPlate[] {
  if (tab === 'ALL') return plates;
  if (tab === '3D & PRODUCT') {
    return plates.filter(
      (p) =>
        p.series === '3D & COMPOSITING' ||
        p.series === 'INSIGNIA' ||
        p.series === 'PRODUCT VIZ'
    );
  }
  if (tab === 'DESIGN & CLIENT') {
    return plates.filter(
      (p) => p.series === 'DESIGN' || p.series === 'CLIENT WORK'
    );
  }
  return plates.filter(
    (p) => p.series === 'GRAYSCALE' || p.series === 'ILLUSTRATION'
  );
}

/**
 * Group consecutive or shared-project plates into visual stack entries while preserving order.
 */
export function groupPlatesIntoStacks(plates: ArtworkPlate[]): ProjectStack[] {
  const stacks: ProjectStack[] = [];
  const stackMap = new Map<string, ProjectStack>();

  for (const plate of plates) {
    const group = plate.projectGroup;
    if (!group) {
      stacks.push({
        id: plate.id,
        title: plate.title,
        subtitle: plate.subtitle,
        circa: plate.circa,
        series: plate.series,
        coverPlate: plate,
        plates: [plate],
        isStack: false,
        specimenSpan: plate.specimenSpan,
        featured: Boolean(plate.featured),
        hasReel: Boolean(plate.reelId),
      });
      continue;
    }

    const existing = stackMap.get(group.id);
    if (existing) {
      existing.plates.push(plate);
      if (plate.featured) existing.featured = true;
      if (plate.reelId) existing.hasReel = true;
    } else {
      const stack: ProjectStack = {
        id: group.id,
        title: group.title,
        subtitle: group.subtitle,
        circa: group.circa,
        series: plate.series,
        coverPlate: plate,
        plates: [plate],
        isStack: true,
        specimenSpan: group.specimenSpan ?? plate.specimenSpan,
        featured: Boolean(group.featured ?? plate.featured),
        hasReel: Boolean(plate.reelId),
      };
      stackMap.set(group.id, stack);
      stacks.push(stack);
    }
  }

  for (const stack of stacks) {
    stack.isStack = stack.plates.length > 1;
  }

  return stacks;
}

/**
 * Look up a full project stack from the master archive by stack id.
 */
export function getStackById(stackId: string | null): ProjectStack | null {
  if (!stackId) return null;
  const match = groupPlatesIntoStacks(CURATED_PLATES).find((s) => s.id === stackId);
  return match ?? null;
}
