import React from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { PORTRAIT_MEDIA } from '../data/gallery';
import { type Collaborator } from '../data/collaborators';
import { useLenis } from '../hooks/useLenis';
import { resolvePublicAsset } from '../utils/publicAsset';
import { CollaboratorsBlock } from './CollaboratorsBlock';
import { InquiryForm, type InquiryPrefill } from './InquiryForm';
import { ScrollFocusBlock } from './ScrollFocusBlock';
import { WatercolorImage } from './WatercolorImage';

const RESUME_PDF_URL = resolvePublicAsset('/Neil-Albert-Germio-Resume-2026.pdf');
const GUMROAD_SUFFER_URL = 'https://mightyiest.gumroad.com/l/suffer-font';

const MANIFESTO_PRINCIPLES = [
  {
    index: '01 / ARCHITECTURE',
    headline: 'Systems outlast surface.',
    body: 'Whether directing an audio utility, an offline time ledger, or a multi-pass Cycles rig, reliability comes from clear structure beneath the surface.',
  },
  {
    index: '02 / REDUCTION',
    headline: 'Contrast is the first filter.',
    body: 'Obsidian hairlines and monochrome hierarchy force every typographic grid, timing curve, and shader edge to justify its presence.',
  },
  {
    index: '03 / WORKFLOW',
    headline: 'AI-assisted craft, human intent.',
    body: 'AI accelerates code, speech pipelines, and 3D lookdev—while every architectural boundary, UX edge case, and final cut stays hand-authored.',
  },
];

const CAPABILITIES = [
  {
    index: '01 · 3D & LOOKDEV',
    stack: 'Blender Cycles, Multi-Pass Compositing, Product & Automotive Viz, Alpha Keying',
  },
  {
    index: '02 · GENAI & MOTION',
    stack: 'Google Flow, Kling, Firefly, ElevenLabs, After Effects & Premiere Pro 2027',
  },
  {
    index: '03 · PRODUCT & CODE',
    stack: 'React, TypeScript, Tailwind, Rust/Tauri v2, Python/PyQt6, Supabase, MCP',
  },
  {
    index: '04 · TYPE & BRAND',
    stack: 'OpenType Design, Variable Fonts, WOFF2, Editorial Grids, Identity Systems',
  },
];

export const PracticeAndContact: React.FC = () => {
  const { scrollTo } = useLenis();
  const [inquiryPrefill, setInquiryPrefill] = React.useState<InquiryPrefill | null>(null);
  const [portraitHovered, setPortraitHovered] = React.useState(false);

  const handleInquireCollaborator = (collaborator: Collaborator) => {
    setInquiryPrefill({
      projectType: 'COLLABORATION',
      briefStarter: collaborator.inquiryStarter,
      token: Date.now(),
    });
    scrollTo('#inquire', -12);
  };

  return (
    <>
      {/* III · Practice & Profile */}
      <section
        id="practice"
        className="w-full border-t border-white/10 bg-[#040404] px-5 py-8 md:px-10 md:py-10"
      >
        <div className="mx-auto max-w-[1440px]">
          {/* Compact Editorial Header */}
          <div className="mb-5 flex flex-col gap-1 border-b border-white/12 pb-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase">
                III · PRACTICE &amp; PROFILE
              </p>
              <h2 className="mt-1 font-serif text-3xl leading-[1.08] font-light tracking-[-0.02em] text-white sm:text-4xl">
                Multimedia Artist &amp; Product Builder.
              </h2>
            </div>
            <p className="font-mono text-[9px] tracking-[0.24em] text-[#626268] uppercase">
              MIGHTIEST // FOUNDER &amp; DIRECTOR
            </p>
          </div>

          {/* Side-by-side 12-col Portrait & Bio */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="flex justify-center lg:col-span-3 lg:justify-start xl:col-span-2">
              <ScrollFocusBlock strength="liquid" className="group w-full max-w-[168px]">
                <div
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setPortraitHovered(true);
                  }}
                  onPointerLeave={() => setPortraitHovered(false)}
                  className="corner-brackets border border-white/15 bg-black p-1.5 transition-colors duration-500 group-hover:border-white/40"
                >
                  <div
                    className="overflow-hidden bg-[#050505]"
                    style={{ aspectRatio: String(PORTRAIT_MEDIA.aspectRatio || 0.75) }}
                  >
                    <WatercolorImage
                      src={PORTRAIT_MEDIA.sources.w960}
                      srcSet={`${PORTRAIT_MEDIA.sources.w480} 480w, ${PORTRAIT_MEDIA.sources.w960} 960w, ${PORTRAIT_MEDIA.sources.w1600} 1600w`}
                      sizes="(max-width: 640px) 52vw, 180px"
                      width={PORTRAIT_MEDIA.width}
                      height={PORTRAIT_MEDIA.height}
                      alt="Neil Albert Germio — Studio Portrait"
                      loading="eager"
                      decoding="async"
                      hovered={portraitHovered}
                      bloomColorOnHover={true}
                      restAmount={0.78}
                      restFlow={0.72}
                      restDirectionDeg={228}
                      restDirectionStrength={0.74}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.02]"
                    />
                  </div>
                </div>
                <p className="mt-2 border-t border-white/10 pt-1.5 text-center font-mono text-[9px] tracking-[0.22em] text-[#8E8E93] uppercase">
                  NEIL ALBERT GERMIO
                </p>
              </ScrollFocusBlock>
            </div>

            <div className="text-center lg:col-span-9 lg:text-left xl:col-span-10">
              <ScrollFocusBlock
                as="p"
                strength="editorial"
                className="mx-auto max-w-3xl font-sans text-[15px] leading-[1.52] font-medium tracking-[0.005em] text-[#A6A6AB] sm:text-[16px] lg:mx-0 lg:text-[17px]"
              >
                Neil Albert Germio is a Multimedia Artist, AI-Assisted Product Builder, and founder
                of MIGHTIEST. Coming from 3D direction, graphic design, and motion editing rather
                than a traditional coding background, he uses AI-assisted workflows to turn concepts
                into working desktop utilities and web apps—when an idea is worth making, he designs
                it, directs it, and builds it.
              </ScrollFocusBlock>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <a
                  href={RESUME_PDF_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-white/25 bg-black px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
                >
                  <span>VIEW RESUME (PDF)</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <span className="font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
                  3D · GENAI · PRODUCT · TYPE
                </span>
              </div>
            </div>
          </div>

          {/* Compact 3-column Hairline Manifesto Bar */}
          <div className="mt-5 grid grid-cols-1 divide-y divide-white/12 border-y border-white/12 bg-black md:grid-cols-3 md:divide-x md:divide-y-0">
            {MANIFESTO_PRINCIPLES.map((beat) => (
              <article key={beat.index} className="p-4 text-left sm:p-5 md:py-4">
                <p className="font-mono text-[9px] tracking-[0.24em] text-[#7B7B82] uppercase">
                  {beat.index}
                </p>
                <h3 className="mt-1.5 font-serif text-xl leading-[1.15] font-light tracking-[-0.015em] text-white lg:text-[22px]">
                  {beat.headline}
                </h3>
                <p className="mt-1.5 font-sans text-[13px] leading-[1.45] font-normal text-[#A6A6AB]">
                  {beat.body}
                </p>
              </article>
            ))}
          </div>

          {/* 4-column Disciplines & Stack Capability Strip */}
          <div className="mt-4 border border-white/12 bg-black">
            <div className="flex items-center justify-between border-b border-white/12 px-4 py-2 font-mono text-[9px] tracking-[0.24em] text-[#7B7B82] uppercase">
              <span>DISCIPLINES &amp; STACK</span>
              <span>CORE CAPABILITIES</span>
            </div>
            <div className="grid grid-cols-1 gap-px bg-white/12 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITIES.map((cap) => (
                <div key={cap.index} className="bg-black px-4 py-3.5 text-left">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-white uppercase">
                    {cap.index}
                  </p>
                  <p className="mt-1.5 font-sans text-[13px] leading-[1.45] text-[#A6A6AB]">
                    {cap.stack}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <CollaboratorsBlock onInquireCollaborator={handleInquireCollaborator} />
        </div>
      </section>

      {/* IV · Inquiries & Links */}
      <footer
        id="inquire"
        className="w-full border-t border-white/10 bg-black px-5 py-12 md:px-10 md:py-16"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left Column: Heading, Note & Direct Links */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase">
                IV · INQUIRIES &amp; LINKS
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-[1.08] font-light tracking-[-0.02em] text-white sm:text-5xl">
                Build, Direct, or Collaborate.
              </h2>
              <ScrollFocusBlock
                as="p"
                strength="editorial"
                className="mt-4 max-w-md font-mono text-[10px] leading-[1.7] tracking-[0.22em] text-[#8E8E93] uppercase"
              >
                LEAVE YOUR BRIEF &amp; HANDLE — NEIL WILL REACH OUT DIRECTLY
              </ScrollFocusBlock>

              <div className="mt-7 flex flex-col items-start gap-2.5 border-t border-white/12 pt-5 font-mono text-[10px] tracking-[0.22em] uppercase">
                <a
                  href={RESUME_PDF_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-[#A6A6AB]"
                >
                  <span>RESUME (PDF)</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://github.com/Mightyiest"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-[#A6A6AB]"
                >
                  <span>GITHUB</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={GUMROAD_SUFFER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-[#A6A6AB]"
                >
                  <span>GUMROAD // SUFFER</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Right Column: Inquiry Form */}
            <div className="flex lg:col-span-7 lg:justify-end">
              <InquiryForm prefill={inquiryPrefill} />
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[10px] tracking-[0.24em] text-[#626268] uppercase sm:flex-row">
            <div className="flex items-center gap-3">
              <span className="text-white/50">†</span>
              <span>NEIL ALBERT GERMIO · MIGHTIEST © 2026</span>
            </div>

            <button
              type="button"
              onClick={() => scrollTo('#sanctuary')}
              data-cursor="APEX"
              className="flex items-center gap-2 text-[#A6A6AB] transition-colors hover:text-white"
            >
              <span>RETURN TO APEX</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
