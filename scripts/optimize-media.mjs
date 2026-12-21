import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_MEDIA = path.join(ROOT, 'public', 'media');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'mediaManifest.json');

const PORTFOLIO_AI = path.join(ROOT, 'src', 'raw-assets', 'portfolio-ai');

const ASSETS = [
  // Alpha (preserveAlpha: true -> w480, w960, w1600, w2400)
  {
    slug: 'mightyiest-crest-render',
    input: path.join(PORTFOLIO_AI, '01-portrait', 'mightyiest-crest-render.png'),
    preserveAlpha: true,
  },
  {
    slug: 'mightyiest-forged',
    input: path.join(ROOT, 'asset', 'Mightyiest_2.png'),
    preserveAlpha: true,
  },
  {
    slug: 'ran-chaos-online',
    input: path.join(PORTFOLIO_AI, '01-portrait', 'ran-chaos-online.png'),
    preserveAlpha: true,
  },
  {
    slug: 'kolashots-noir-cutout',
    input: path.join(PORTFOLIO_AI, '03-kolashots', 'kolashots-edition-noir-cutout.png'),
    preserveAlpha: true,
  },

  // Portrait
  {
    slug: 'neil-portrait',
    input: path.join(PORTFOLIO_AI, '01-portrait', 'neil-germio-studio-portrait.png'),
  },

  // Software UI
  {
    slug: 'software-truehour',
    input: path.join(PORTFOLIO_AI, '02-software-ui', 'truehour-landing-ui.png'),
  },
  {
    slug: 'software-taptap',
    input: path.join(PORTFOLIO_AI, '02-software-ui', 'taptap-spatial-audio-ui.png'),
  },
  {
    slug: 'software-vs-theme',
    input: path.join(PORTFOLIO_AI, '02-software-ui', 'vs-theme-maker-obsidian-ui.png'),
  },
  {
    slug: 'software-daily-wisdom',
    input: path.join(PORTFOLIO_AI, '02-software-ui', 'daily-wisdom-wallpaper-engine.jpg'),
  },
  {
    slug: 'software-autocaption',
    input: path.join(PORTFOLIO_AI, '02-software-ui', 'autocaption-studio-stage.jpg'),
  },

  // 3D & Automotive
  {
    slug: 'twinspeak-citadel',
    input: path.join(PORTFOLIO_AI, '08-3d-environments', 'twinspeak-citadel-compositing.png'),
  },
  {
    slug: 'ferrari-599-hero',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'mightyiest-ferrari-599-front-hero.png'),
  },
  {
    slug: 'ferrari-599-profile',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'mightyiest-ferrari-599-side-profile.png'),
  },
  {
    slug: 'ferrari-599-wheel',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'mightyiest-ferrari-599-wheel-detail.png'),
  },
  {
    slug: 'ferrari-f40-night',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'ferrari-f40-alley-night-render.png'),
  },
  {
    slug: 'ferrari-f40-graded',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'ferrari-f40-alley-graded-render.png'),
  },
  {
    slug: 'ferrari-f40-wireframe',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'ferrari-f40-wireframe-pass.png'),
  },
  {
    slug: 'supra-gt500-neon',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'supra-gt500-neon-backstreet.png'),
  },
  {
    slug: 'supra-gt500-overpass',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'supra-gt500-neon-overpass-diorama.png'),
  },
  {
    slug: 'motion-bugatti',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'motion-study-bugatti-vertical.png'),
  },
  {
    slug: 'motion-supra',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'motion-study-toyota-supra-vertical.png'),
  },
  {
    slug: 'motion-gtr',
    input: path.join(PORTFOLIO_AI, '04-automotive-3d', 'motion-study-nissan-gtr-vertical.png'),
  },

  // Product Viz
  {
    slug: 'kolashots-intro',
    input: path.join(PORTFOLIO_AI, '03-kolashots', 'kolashots-intro-poster.png'),
  },
  {
    slug: 'kolashots-trio-bar',
    input: path.join(PORTFOLIO_AI, '03-kolashots', 'kolashots-trio-bar-01.png'),
  },
  {
    slug: 'kolashots-trio-crimson',
    input: path.join(PORTFOLIO_AI, '03-kolashots', 'kolashots-trio-crimson-dof-02.png'),
  },
  {
    slug: 'kolashots-trio-light',
    input: path.join(PORTFOLIO_AI, '03-kolashots', 'kolashots-trio-light-ice-03.png'),
  },

  // Revive Dental
  {
    slug: 'revive-aligners',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-crooked-teeth-aligners.png'),
  },
  {
    slug: 'revive-implant',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-implant-built-to-last.png'),
  },
  {
    slug: 'revive-periodontal',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-gum-issues-periodontal.png'),
  },
  {
    slug: 'revive-emergency',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-emergency-tooth-pain.png'),
  },
  {
    slug: 'revive-dr-glasper',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-dr-hazel-glasper.png'),
  },
  {
    slug: 'revive-tooth-decay',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-tooth-decay-inlays.png'),
  },
  {
    slug: 'revive-invisalign',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-invisalign-straighten.png'),
  },
  {
    slug: 'revive-reel-flawless',
    input: path.join(PORTFOLIO_AI, '05-revive-dental', 'revive-dental-flawless-cosmetics-aligner.png'),
  },
  {
    slug: 'revive-reel-aligner-3d',
    input: path.join(PORTFOLIO_AI, '_web-ready', 'revive-dental-reel-cover-aligner-3d-clean.png'),
  },
  {
    slug: 'revive-reel-dental-fear',
    input: path.join(PORTFOLIO_AI, '_web-ready', 'revive-dental-reel-cover-dental-fear-us-clean.png'),
  },

  // Graphic Design
  {
    slug: 'veridian-poster',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'veridian-group-editorial-poster.png'),
  },
  {
    slug: 'veridian-banner',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'veridian-group-modern-living-banner.png'),
  },
  {
    slug: 'veridian-essential-home',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'veridian-group-essential-home-spread.png'),
  },
  {
    slug: 'nike-power-motion',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'nike-power-in-motion-poster.png'),
  },
  {
    slug: 'nike-power-motion-landscape',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'nike-power-in-motion-landscape.png'),
  },
  {
    slug: 'nike-ronaldo-banner',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'nike-just-do-it-ronaldo-banner.png'),
  },
  {
    slug: 'airline-crk',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'airline-clark-crk-2026.png'),
  },
  {
    slug: 'airline-emirates',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'airline-emirates-a350.png'),
  },
  {
    slug: 'airline-cebu',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'airline-cebu-pacific-2026.png'),
  },
  {
    slug: 'airline-pal',
    input: path.join(PORTFOLIO_AI, '06-graphic-design', 'airline-philippine-airlines-apac-2025.png'),
  },

  // Grayscale & Illustrations
  {
    slug: 'grayscale-bust',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'grayscale-study-01-marble-bust.png'),
  },
  {
    slug: 'grayscale-winged',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'grayscale-study-02-winged-statue.png'),
  },
  {
    slug: 'grayscale-profile',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'grayscale-study-03-chiaroscuro-profile.png'),
  },
  {
    slug: 'illus-bomb-devil',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-chainsaw-man-bomb-devil.png'),
  },
  {
    slug: 'illus-nier-2b',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-nier-2b-front-ink.png'),
  },
  {
    slug: 'illus-nier-2b-back',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-nier-2b-back-silhouette.png'),
  },
  {
    slug: 'illus-silksong',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-silksong-nocturne.png'),
  },
  {
    slug: 'illus-silksong-standing',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-silksong-standing.png'),
  },
  {
    slug: 'illus-silksong-aerial',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-silksong-aerial.png'),
  },
  {
    slug: 'illus-silksong-inverted',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-silksong-inverted.png'),
  },
  {
    slug: 'illus-fubuki',
    input: path.join(PORTFOLIO_AI, '07-illustrations', 'character-emerald-cheongsam.png'),
  },

  // GenAI Posters
  {
    slug: 'genai-white-spots',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-white-spots.jpg'),
  },
  {
    slug: 'genai-bruxism',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-bruxism.jpg'),
  },
  {
    slug: 'genai-snap-on-veneers',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-snap-on-veneers.jpg'),
  },
  {
    slug: 'genai-turkey-teeth',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-turkey-teeth.jpg'),
  },
  {
    slug: 'genai-cracked-tooth',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-cracked-tooth.jpg'),
  },
  {
    slug: 'genai-pearl-keynote',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-pearl-keynote.jpg'),
  },
  {
    slug: 'genai-roseluxe-01',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-roseluxe-01.jpg'),
  },
  {
    slug: 'genai-roseluxe-02',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-roseluxe-02.jpg'),
  },
  {
    slug: 'genai-roseluxe-03',
    input: path.join(ROOT, 'src', 'raw-assets', 'genai-posters', 'genai-roseluxe-03.jpg'),
  },

  // Suffer Typeface Darkroom Specimens (highRes: true -> w480, w960, w1600, w2400)
  {
    slug: 'suffer-poster',
    input: path.join(ROOT, 'src', 'raw-assets', 'suffer-typeface', 'suffer_dark_05_poster.png'),
    highRes: true,
  },
  {
    slug: 'suffer-letters',
    input: path.join(ROOT, 'src', 'raw-assets', 'suffer-typeface', 'suffer_dark_01_letters.png'),
    highRes: true,
  },
  {
    slug: 'suffer-symbols',
    input: path.join(ROOT, 'src', 'raw-assets', 'suffer-typeface', 'suffer_dark_02_symbols.png'),
    highRes: true,
  },
  {
    slug: 'suffer-phrases',
    input: path.join(ROOT, 'src', 'raw-assets', 'suffer-typeface', 'suffer_dark_03_phrases.png'),
    highRes: true,
  },
  {
    slug: 'suffer-styles',
    input: path.join(ROOT, 'src', 'raw-assets', 'suffer-typeface', 'suffer_dark_04_styles.png'),
    highRes: true,
  },
];

const WIDTHS = [
  { key: 'w480', width: 480, quality: 76 },
  { key: 'w960', width: 960, quality: 80 },
  { key: 'w1600', width: 1600, quality: 82 },
  { key: 'w2400', width: 2400, quality: 86, alphaOnly: true },
];

/**
 * Pure Node decoder for uncompressed (type 2/3) and RLE (type 10/11) TGA buffers.
 * Returns top-left ordered RGBA pixel buffer + dimensions.
 */
function decodeTgaToRaw(buf) {
  if (buf.length < 18) {
    throw new Error('Invalid TGA file: shorter than 18-byte header');
  }

  const idLen = buf[0];
  const colorMapType = buf[1];
  const imgType = buf[2];
  const colorMapLen = buf.readUInt16LE(5);
  const colorMapDepth = buf[7];
  const width = buf.readUInt16LE(12);
  const height = buf.readUInt16LE(14);
  const bpp = buf[16];
  const desc = buf[17];

  const originTop = !!(desc & 0x20);
  const originRight = !!(desc & 0x10);
  const bytesPerPixel = bpp >> 3;

  if (width === 0 || height === 0) {
    throw new Error(`Invalid TGA dimensions: ${width}x${height}`);
  }
  if (![2, 3, 10, 11].includes(imgType)) {
    throw new Error(`Unsupported TGA image type: ${imgType}`);
  }
  if (![1, 3, 4].includes(bytesPerPixel)) {
    throw new Error(`Unsupported TGA bit depth: ${bpp}`);
  }

  let offset = 18 + idLen;
  if (colorMapType === 1) {
    offset += colorMapLen * Math.ceil(colorMapDepth / 8);
  }

  const pixelCount = width * height;
  const unpacked = Buffer.allocUnsafe(pixelCount * bytesPerPixel);
  const isRle = imgType === 10 || imgType === 11;

  if (!isRle) {
    const needed = pixelCount * bytesPerPixel;
    if (offset + needed > buf.length) {
      throw new Error('Truncated uncompressed TGA payload');
    }
    buf.copy(unpacked, 0, offset, offset + needed);
  } else {
    let outIdx = 0;
    let inIdx = offset;
    while (outIdx < unpacked.length && inIdx < buf.length) {
      const packet = buf[inIdx++];
      const count = (packet & 0x7f) + 1;
      if (packet & 0x80) {
        for (let i = 0; i < count && outIdx < unpacked.length; i++) {
          for (let c = 0; c < bytesPerPixel; c++) {
            unpacked[outIdx++] = buf[inIdx + c];
          }
        }
        inIdx += bytesPerPixel;
      } else {
        for (let i = 0; i < count && outIdx < unpacked.length; i++) {
          for (let c = 0; c < bytesPerPixel; c++) {
            unpacked[outIdx++] = buf[inIdx++];
          }
        }
      }
    }
  }

  const rgba = Buffer.allocUnsafe(pixelCount * 4);
  const isGray = imgType === 3 || imgType === 11;

  for (let y = 0; y < height; y++) {
    const srcY = originTop ? y : height - 1 - y;
    for (let x = 0; x < width; x++) {
      const srcX = originRight ? width - 1 - x : x;
      const si = (srcY * width + srcX) * bytesPerPixel;
      const di = (y * width + x) * 4;

      if (isGray) {
        const g = unpacked[si];
        rgba[di] = g;
        rgba[di + 1] = g;
        rgba[di + 2] = g;
        rgba[di + 3] = 255;
      } else if (bytesPerPixel === 3) {
        rgba[di] = unpacked[si + 2];
        rgba[di + 1] = unpacked[si + 1];
        rgba[di + 2] = unpacked[si];
        rgba[di + 3] = 255;
      } else {
        rgba[di] = unpacked[si + 2];
        rgba[di + 1] = unpacked[si + 1];
        rgba[di + 2] = unpacked[si];
        rgba[di + 3] = unpacked[si + 3];
      }
    }
  }

  return { rgba, width, height };
}

async function loadAssetSource(inputPath) {
  if (inputPath.toLowerCase().endsWith('.tga')) {
    const rawFile = await fs.readFile(inputPath);
    const decoded = decodeTgaToRaw(rawFile);
    return {
      width: decoded.width,
      height: decoded.height,
      makeSharp: () =>
        sharp(decoded.rgba, {
          raw: { width: decoded.width, height: decoded.height, channels: 4 },
        }),
    };
  }

  const meta = await sharp(inputPath, { failOn: 'none' }).metadata();
  return {
    width: meta.width ?? 1200,
    height: meta.height ?? 1600,
    makeSharp: () => sharp(inputPath, { failOn: 'none' }),
  };
}

async function pruneLegacyMedia() {
  const activeSlugs = new Set(ASSETS.map((asset) => asset.slug));
  try {
    const entries = await fs.readdir(PUBLIC_MEDIA);
    for (const name of entries) {
      const baseSlug = name.replace(/-\d+\.webp$/, '');
      if (activeSlugs.has(baseSlug)) {
        continue;
      }
      if (
        name.startsWith('mightyiest-insignia-') ||
        name.startsWith('mightyiest-platinum-') ||
        name.startsWith('illus-emerald-cheongsam-') ||
        /^plate-0[2-9]-.*\.webp$/.test(name)
      ) {
        await fs.unlink(path.join(PUBLIC_MEDIA, name));
        console.log(`Pruned stale media file: ${name}`);
      }
    }
  } catch {
    // Directory may not exist yet
  }
}

async function main() {
  await fs.mkdir(PUBLIC_MEDIA, { recursive: true });
  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });
  await pruneLegacyMedia();

  const manifest = {};

  for (const asset of ASSETS) {
    try {
      await fs.access(asset.input);
    } catch {
      throw new Error(`Missing source asset: ${asset.input}`);
    }

    const loaded = await loadAssetSource(asset.input);
    const { width, height, makeSharp } = loaded;

    const lqipBuf = await makeSharp()
      .resize({ width: 24, withoutEnlargement: true })
      .webp({ quality: 45, alphaQuality: 70 })
      .toBuffer();

    const lqip = `data:image/webp;base64,${lqipBuf.toString('base64')}`;
    const sources = {};

    for (const variant of WIDTHS) {
      if (variant.alphaOnly && !asset.preserveAlpha && !asset.highRes) continue;
      const fileName = `${asset.slug}-${variant.width}.webp`;
      const outPath = path.join(PUBLIC_MEDIA, fileName);

      const pipeline = makeSharp().resize({
        width: variant.width,
        height: variant.width,
        fit: 'inside',
        withoutEnlargement: true,
      });

      await pipeline
        .webp({
          quality: variant.quality,
          alphaQuality: asset.preserveAlpha ? 96 : 80,
          effort: 6,
          smartSubsample: true,
        })
        .toFile(outPath);

      sources[variant.key] = `/media/${fileName}`;
    }

    manifest[asset.slug] = {
      width,
      height,
      aspectRatio: Number((width / height).toFixed(4)),
      lqip,
      sources,
    };

    console.log(`Optimized ${asset.slug} (${width}x${height})`);
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Manifest written to ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
