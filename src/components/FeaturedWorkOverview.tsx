import React, { useEffect, useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Download, FileText, Layers } from 'lucide-react';
import type { ProjectStack, VisualArchiveTab } from '../data/gallery';
import type { SoftwareProject } from '../data/softwareProjects';
import { useFloatingPreview } from '../context/FloatingPreviewContext';
import type { WorkTabId } from '../hooks/useWorkTab';
import { buildPlateSrcSet, shouldBloomColor } from '../utils/plateMedia';
import { SufferTypeTester } from './SufferTypeTester';

interface FeaturedWorkOverviewProps {
  softwareProjects: SoftwareProject[];
  sufferStack: ProjectStack | null;
  visualStacks: ProjectStack[];
  visualPlateCount: number;
  onSelectTab: (tab: WorkTabId) => void;
  onOpenArchiveCategory: (category: VisualArchiveTab) => void;
  onOpenCase: (projectId: string) => void;
  onOpenPlate: (plateId: string, stackId?: string | null) => void;
}

const FLAGSHIP_SOFTWARE_IDS = [
  'lumina-dental-studio',
  'autocaption-studio',
  'taptap',
] as const;

const SIGNATURE_ARTWORK_IDS = [
  'fig-01-mightyiest-crest',
  'fig-02-ran-chaos-online',
  'fig-03-twinspeak-citadel',
] as const;

const FEATURED_ILLUSTRATION_IDS = [
  'stack-silksong',
  'stack-nier-2b',
  'stack-grayscale',
  'fig-35-illus-bomb-devil',
] as const;

const PillarHeader: React.FC<{
  index: string;
  label: string;
  ctaLabel: string;
  onCtaClick: () => void;
}> = ({ index, label, ctaLabel, onCtaClick }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
    <span className="text-[#D4D4D8]">
      <span className="text-[#7B7B82]">{index} · </span>
      {label}
    </span>
    <button
      type="button"
      onClick={onCtaClick}
      data-cursor="OPEN"
      className="group inline-flex items-center gap-1.5 text-[#A6A6AB] transition-colors hover:text-white focus:outline-none"
    >
      <span>{ctaLabel}</span>
      <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
    </button>
  </div>
);

export const FeaturedWorkOverview: React.FC<FeaturedWorkOverviewProps> = ({
  softwareProjects,
  sufferStack,
  visualStacks,
  visualPlateCount,
  onSelectTab,
  onOpenArchiveCategory,
  onOpenCase,
  onOpenPlate,
}) => {
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();

  const flagshipSoftware = useMemo(
    () =>
      FLAGSHIP_SOFTWARE_IDS.map((id) =>
        softwareProjects.find((p) => p.id === id)
      ).filter((p): p is SoftwareProject => Boolean(p)),
    [softwareProjects]
  );

  const signatureArtworks = useMemo(
    () =>
      SIGNATURE_ARTWORK_IDS.map((id) =>
        visualStacks.find((s) => s.id === id)
      ).filter((s): s is ProjectStack => Boolean(s)),
    [visualStacks]
  );

  const featuredIllustrations = useMemo(
    () =>
      FEATURED_ILLUSTRATION_IDS.map((id) =>
        visualStacks.find((s) => s.id === id)
      ).filter((s): s is ProjectStack => Boolean(s)),
    [visualStacks]
  );

  const illustrationPlateCount = useMemo(
    () =>
      visualStacks
        .filter((s) => s.series === 'GRAYSCALE' || s.series === 'ILLUSTRATION')
        .reduce((sum, s) => sum + s.plates.length, 0),
    [visualStacks]
  );

  const sufferCover = sufferStack?.coverPlate ?? null;
  const purchasePreview = sufferCover?.purchasePreview;

  // Preload floating hover preview frames for flagship software and Gumroad listing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768) return;
    const preloaded: HTMLImageElement[] = [];
    const payloads = [
      ...flagshipSoftware.flatMap((p) => [p.webPreview, p.githubPreview]),
      purchasePreview,
    ];
    for (const payload of payloads) {
      if (!payload) continue;
      for (const slide of payload.slides) {
        const img = new Image();
        img.decoding = 'async';
        img.src = slide.imageUrl;
        preloaded.push(img);
      }
    }
    return () => {
      preloaded.length = 0;
    };
  }, [flagshipSoftware, purchasePreview]);

  return (
    <div className="space-y-10 md:space-y-12">
      {/* A. Flagship Software */}
      <section aria-label="Flagship Software">
        <PillarHeader
          index="01"
          label="FLAGSHIP SOFTWARE"
          ctaLabel={`VIEW ALL ${String(softwareProjects.length).padStart(2, '0')}`}
          onCtaClick={() => onSelectTab('software')}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {flagshipSoftware.map((project) => {
            const previewPayload = project.webPreview ?? project.githubPreview;
            return (
              <article
                key={project.id}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse' || !previewPayload) return;
                  showPreview(previewPayload, e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (e.pointerType !== 'mouse' || !previewPayload) return;
                  movePreview(e.clientX, e.clientY);
                }}
                onPointerLeave={() => {
                  if (previewPayload) hidePreview(previewPayload.id);
                }}
                className="group flex h-full flex-col border border-white/12 bg-[#050505] transition-colors duration-500 hover:border-white/35"
              >
                <button
                  type="button"
                  onClick={() => {
                    clearPreview();
                    onOpenCase(project.id);
                  }}
                  data-cursor="README"
                  aria-label={`Open README for ${project.title}`}
                  className="flex h-full flex-col text-left focus:outline-none"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#040404]">
                    {project.media && (
                      <img
                        src={project.media.sources.w960 || project.media.sources.w480}
                        srcSet={buildPlateSrcSet(project.media.sources, true)}
                        sizes="(max-width: 768px) 94vw, 32vw"
                        alt={`${project.folio} — ${project.title}`}
                        loading="eager"
                        decoding="async"
                        className={`h-full w-full object-cover ${
                          project.id === 'autocaption-studio'
                            ? 'object-center'
                            : 'object-top'
                        } grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:contrast-100`}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                    />
                    <span className="absolute top-2.5 left-2.5 border border-white/20 bg-black/85 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-[#D4D4D8] uppercase">
                      {project.folio} · {project.status}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                    <div>
                      <h3 className="font-serif text-lg font-light tracking-[-0.01em] text-white uppercase">
                        {project.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 font-serif text-xs italic text-[#8E8E93]">
                        {project.subtitle}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[9px] tracking-[0.18em] text-[#7B7B82] uppercase">
                      <span className="truncate pr-2">
                        {project.stack.slice(0, 2).join(' · ')}
                      </span>
                      <span className="shrink-0 text-[#D4D4D8] transition-colors group-hover:text-white">
                        README ↗
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* B. Suffer Typeface */}
      {sufferStack && sufferCover && (
        <section aria-label="Type Foundry">
          <PillarHeader
            index="02"
            label="TYPE FOUNDRY"
            ctaLabel={`FULL ${String(sufferStack.plates.length)}-SHEET SPECIMENS`}
            onCtaClick={() => onSelectTab('typeface')}
          />
          <div className="border border-white/15 bg-[#040404] p-4 transition-colors duration-500 hover:border-white/30 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.22em] text-white uppercase">
                  SUFFER // CALLIGRAPHIC CHANCERY
                </p>
                <p className="mt-0.5 font-serif text-xs italic text-[#8E8E93]">
                  8 Static Styles + 2-Axis Variable Font · 30 Custom Symbols · Compact &amp; Double-long ff
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {sufferCover.pdfDownload && (
                  <a
                    href={sufferCover.pdfDownload.url}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="GET"
                    title={`Open ${sufferCover.pdfDownload.fileName} (${sufferCover.pdfDownload.sizeLabel})`}
                    className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                  >
                    <FileText className="h-3 w-3" />
                    <span>SPECIMENS PDF</span>
                  </a>
                )}
                {sufferCover.demoDownload && (
                  <a
                    href={sufferCover.demoDownload.url}
                    download={sufferCover.demoDownload.fileName}
                    data-cursor="GET"
                    title={`Download ${sufferCover.demoDownload.fileName} (${sufferCover.demoDownload.sizeLabel})`}
                    className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                  >
                    <Download className="h-3 w-3" />
                    <span>FREE DEMO (.ZIP)</span>
                  </a>
                )}
                {sufferCover.purchaseUrl && (
                  <a
                    href={sufferCover.purchaseUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="GET"
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse' || !purchasePreview) return;
                      showPreview(purchasePreview, e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (e.pointerType !== 'mouse' || !purchasePreview) return;
                      movePreview(e.clientX, e.clientY);
                    }}
                    onPointerLeave={() => {
                      if (purchasePreview) hidePreview(purchasePreview.id);
                    }}
                    onClick={() => clearPreview()}
                    className="inline-flex items-center gap-1.5 border border-white/30 bg-white px-3 py-1.5 font-mono text-[9px] tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                  >
                    <span>BUY ON GUMROAD</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <SufferTypeTester
              purchaseUrl={sufferCover.purchaseUrl}
              purchaseLabel={sufferCover.purchaseLabel}
              purchasePreview={purchasePreview}
            />
          </div>
        </section>
      )}

      {/* C. Insignia & 3D Artworks */}
      <section aria-label="Insignia and 3D Artworks">
        <PillarHeader
          index="03"
          label="INSIGNIA & 3D ARTWORKS"
          ctaLabel={`VIEW ALL ${String(visualPlateCount).padStart(2, '0')}`}
          onCtaClick={() => onOpenArchiveCategory('ALL')}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {signatureArtworks.map((stack) => {
            const cover = stack.coverPlate;
            return (
              <button
                key={stack.id}
                type="button"
                onClick={() => onOpenPlate(cover.id, stack.isStack ? stack.id : null)}
                data-cursor="VIEW"
                aria-label={`Inspect ${stack.title}`}
                className="group flex h-full flex-col border border-white/12 bg-[#050505] text-left transition-colors duration-500 hover:border-white/35 focus:outline-none"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-black">
                  <img
                    src={cover.media.sources.w960 || cover.media.sources.w480}
                    srcSet={buildPlateSrcSet(cover.media.sources, true)}
                    sizes="(max-width: 768px) 94vw, 32vw"
                    alt={stack.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-contain p-4 transition-[transform,filter] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] ${
                      shouldBloomColor(cover)
                        ? 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'
                        : ''
                    }`}
                  />
                  {cover.blendDownload && (
                    <span className="absolute top-2.5 right-2.5 border border-white/20 bg-black/85 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-[#D4D4D8] uppercase">
                      .BLEND
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                  <div>
                    <p className="truncate font-serif text-sm tracking-[0.06em] text-white uppercase">
                      {stack.title}
                    </p>
                    <p className="mt-0.5 truncate font-serif text-xs italic text-[#8E8E93]">
                      {stack.subtitle}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between font-mono text-[8px] tracking-[0.18em] text-[#626268] uppercase">
                    <span>{stack.series}</span>
                    <span className="tabular-nums">{stack.circa}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* D. Illustration & Studies */}
      <section aria-label="Illustration and Studies">
        <PillarHeader
          index="04"
          label="ILLUSTRATION & STUDIES"
          ctaLabel={`VIEW ALL ${String(illustrationPlateCount).padStart(2, '0')}`}
          onCtaClick={() => onOpenArchiveCategory('ILLUSTRATION')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-5">
          {featuredIllustrations.map((stack) => {
            const cover = stack.coverPlate;
            return (
              <button
                key={stack.id}
                type="button"
                onClick={() => onOpenPlate(cover.id, stack.isStack ? stack.id : null)}
                data-cursor="VIEW"
                aria-label={`Inspect ${stack.title}`}
                className="group flex h-full flex-col border border-white/12 bg-[#050505] text-left transition-colors duration-500 hover:border-white/35 focus:outline-none"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-white/10 bg-black">
                  <img
                    src={cover.media.sources.w960 || cover.media.sources.w480}
                    srcSet={buildPlateSrcSet(cover.media.sources, true)}
                    sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 24vw"
                    alt={stack.title}
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-contain p-2 transition-[transform,filter] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] ${
                      shouldBloomColor(cover)
                        ? 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'
                        : ''
                    }`}
                  />
                  {stack.isStack && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 border border-white/25 bg-black/85 px-2 py-0.5 font-mono text-[8px] tracking-[0.18em] text-white uppercase">
                      <Layers className="h-2.5 w-2.5 text-[#A6A6AB]" />
                      <span className="tabular-nums">
                        {String(stack.plates.length).padStart(2, '0')}
                      </span>
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <p className="truncate font-serif text-xs tracking-[0.07em] text-white uppercase">
                      {stack.title}
                    </p>
                    <p className="mt-0.5 truncate font-serif text-[11px] italic text-[#8E8E93]">
                      {stack.subtitle}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-[8px] tracking-[0.18em] text-[#626268] uppercase">
                    <span>{stack.series}</span>
                    <span className="tabular-nums">{stack.circa}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
