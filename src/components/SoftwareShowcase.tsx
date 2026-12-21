import React, { useEffect } from 'react';
import { ArrowUpRight, FileText, Play } from 'lucide-react';
import type { SoftwareProject } from '../data/softwareProjects';
import { buildReelPreviewPayload, getReelById } from '../data/reels';
import { useFloatingPreview } from '../context/FloatingPreviewContext';
import { AutoCaptionPreview } from './AutoCaptionPreview';
import { ScrollDisintegrationText } from './ScrollDisintegrationText';
import { ScrollFocusBlock } from './ScrollFocusBlock';

interface SoftwareShowcaseProps {
  projects: SoftwareProject[];
  onOpenCase: (projectId: string) => void;
  onOpenReel: (reelId: string) => void;
  onOpenInteractiveDemo: (demoId: 'daily-wisdom') => void;
  embedded?: boolean;
}

function getFolioGridClass(index: number, project: SoftwareProject): string {
  if (project.previewKind === 'upcoming-slot') {
    return 'lg:col-span-12';
  }
  if (index === 0) return 'lg:col-span-7';
  if (index === 1) return 'lg:col-span-5';
  return 'lg:col-span-6';
}

export const SoftwareShowcase: React.FC<SoftwareShowcaseProps> = ({
  projects,
  onOpenCase,
  onOpenReel,
  onOpenInteractiveDemo,
  embedded = false,
}) => {
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();

  // Preload webpage/GitHub preview plates on desktop fine-pointer devices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768) return;
    const preloaded: HTMLImageElement[] = [];
    for (const proj of projects) {
      for (const payload of [proj.webPreview, proj.githubPreview]) {
        if (!payload) continue;
        for (const slide of payload.slides) {
          const img = new Image();
          img.decoding = 'async';
          img.src = slide.imageUrl;
          preloaded.push(img);
        }
      }
    }
    return () => {
      preloaded.length = 0;
    };
  }, [projects]);

  const folioGrid = (
    <div
      className={`grid grid-cols-1 lg:grid-cols-12 ${
        embedded ? 'gap-5 md:gap-6' : 'gap-6 md:gap-7'
      }`}
    >
          {projects.map((project, index) => {
            const spanClass = getFolioGridClass(index, project);
            const isUpcoming = project.previewKind === 'upcoming-slot';
            const isLead = index === 0 || index === 1;

            if (isUpcoming) {
              return (
                <ScrollFocusBlock
                  key={project.id}
                  strength="liquid"
                  className={spanClass}
                >
                  <article className="group relative flex flex-col justify-between gap-5 border border-white/10 bg-[#050505] p-4 transition-colors duration-500 hover:border-white/25 sm:p-5 md:flex-row md:items-end">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] tracking-[0.22em] text-[#8E8E93] uppercase sm:text-[10px]">
                        <span className="text-[#D4D4D8]">{project.folio}</span>
                        <span className="text-white/25">·</span>
                        <span className="border border-white/20 px-2 py-0.5 text-white">
                          {project.status}
                        </span>
                        <span className="text-white/25">·</span>
                        <span className="tabular-nums text-[#7B7B82]">
                          {project.circa}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-2xl font-light tracking-[-0.01em] text-white sm:text-3xl">
                        {project.title}
                      </h3>
                      <p className="mt-0.5 font-serif text-sm italic text-[#8E8E93]">
                        {project.subtitle}
                      </p>
                      <p className="mt-2 line-clamp-2 max-w-3xl font-sans text-[14px] leading-[1.45] font-normal text-[#B0B0B6] sm:text-[15px]">
                        {project.summary}
                      </p>
                      <p className="mt-3 font-mono text-[10px] tracking-[0.16em] text-[#7B7B82] uppercase">
                        {project.stack.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenCase(project.id)}
                        data-cursor="README"
                        className="inline-flex items-center gap-2 border border-white/25 bg-black px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:bg-white hover:text-black"
                      >
                        <FileText className="h-3 w-3" />
                        <span>README</span>
                      </button>
                    </div>
                  </article>
                </ScrollFocusBlock>
              );
            }

            const primaryPreview = project.webPreview ?? project.githubPreview;

            return (
              <ScrollFocusBlock
                key={project.id}
                strength="liquid"
                className={spanClass}
              >
                <article
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse' || !primaryPreview) return;
                    showPreview(primaryPreview, e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse' || !primaryPreview) return;
                    movePreview(e.clientX, e.clientY);
                  }}
                  onPointerLeave={() => {
                    hidePreview();
                  }}
                  className="group relative flex h-full flex-col border border-white/10 bg-[#050505] transition-colors duration-500 hover:border-white/25"
                >
                {/* Top Archival Folio Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#070707] px-4 py-2 font-mono text-[9px] tracking-[0.22em] uppercase">
                  <span className="text-[#D4D4D8] tabular-nums">
                    {project.folio} · {project.circa}
                  </span>
                  <span className="border border-white/15 bg-black px-2 py-0.5 text-[#A6A6AB]">
                    {project.status}
                  </span>
                </div>

                {/* Specimen Frame */}
                <button
                  type="button"
                  onClick={() => onOpenCase(project.id)}
                  data-cursor="README"
                  aria-label={`Open README for ${project.title}`}
                  className="corner-brackets relative block w-full overflow-hidden border-b border-white/10 bg-[#040404] text-left focus:outline-none"
                >
                  {project.previewKind === 'autocaption-schematic' ? (
                    <AutoCaptionPreview
                      className={
                        isLead
                          ? 'min-h-[200px] sm:min-h-[220px] lg:h-[220px]'
                          : 'min-h-[190px] sm:min-h-[210px]'
                      }
                    />
                  ) : project.previewKind === 'image' && project.media ? (
                    <div
                      className={`relative w-full overflow-hidden bg-[#040404] ${
                        isLead
                          ? 'aspect-[16/10] lg:h-[220px] lg:aspect-auto'
                          : 'aspect-[16/10] lg:h-[220px] lg:aspect-auto'
                      }`}
                    >
                      <img
                        src={
                          project.media.sources.w960 ||
                          project.media.sources.w1600
                        }
                        srcSet={`${project.media.sources.w480} 480w, ${project.media.sources.w960} 960w, ${project.media.sources.w1600} 1600w`}
                        sizes={
                          index === 0
                            ? '(max-width: 1024px) 100vw, 58vw'
                            : index === 1
                            ? '(max-width: 1024px) 100vw, 42vw'
                            : '(max-width: 1024px) 100vw, 50vw'
                        }
                        width={project.media.width}
                        height={project.media.height}
                        alt={`${project.folio} — ${project.title} interface`}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover ${
                          project.id === 'daily-wisdom-wallpaper' ||
                          project.id === 'autocaption-studio'
                            ? 'object-center'
                            : 'object-top'
                        } grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.015] group-hover:grayscale-0 group-hover:contrast-100`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                      />
                    </div>
                  ) : null}
                </button>

                {/* Plate Content */}
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <h3 className="font-serif text-xl font-light tracking-[-0.01em] text-white sm:text-2xl">
                      {project.title}
                    </h3>
                    <p className="mt-0.5 font-serif text-sm italic text-[#8E8E93]">
                      {project.subtitle}
                    </p>

                    <p className="mt-2.5 line-clamp-2 font-sans text-[14px] leading-[1.45] font-normal text-[#B0B0B6] sm:text-[15px]">
                      {project.summary}
                    </p>

                    <p className="mt-3 font-mono text-[10px] tracking-[0.16em] text-[#7B7B82] uppercase">
                      {project.stack.slice(0, 4).join(' · ')}
                    </p>
                  </div>

                  {/* Action Row */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
                    <button
                      type="button"
                      onPointerEnter={(e) => {
                        e.stopPropagation();
                        hidePreview();
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === 'mouse' && primaryPreview) {
                          showPreview(primaryPreview, e.clientX, e.clientY);
                        }
                      }}
                      onClick={() => {
                        clearPreview();
                        onOpenCase(project.id);
                      }}
                      data-cursor="README"
                      className="inline-flex items-center gap-1.5 border border-white/30 bg-black px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-black"
                    >
                      <FileText className="h-3 w-3" />
                      <span>README</span>
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onPointerEnter={(e) => {
                          e.stopPropagation();
                          if (e.pointerType === 'mouse' && project.webPreview) {
                            showPreview(project.webPreview, e.clientX, e.clientY);
                          }
                        }}
                        onPointerMove={(e) => {
                          if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                        }}
                        data-cursor="LIVE"
                        className="inline-flex items-center gap-1.5 border border-white/15 bg-[#080808] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-[#D4D4D8] uppercase transition-colors hover:border-white/45 hover:text-white"
                      >
                        <span>{project.liveLabel ?? 'LIVE DEMO'}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        onPointerEnter={(e) => {
                          e.stopPropagation();
                          if (e.pointerType === 'mouse' && project.githubPreview) {
                            showPreview(project.githubPreview, e.clientX, e.clientY);
                          }
                        }}
                        onPointerMove={(e) => {
                          if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === 'mouse' && primaryPreview) {
                            showPreview(primaryPreview, e.clientX, e.clientY);
                          }
                        }}
                        data-cursor="VIEW"
                        className="inline-flex items-center gap-1.5 border border-white/15 bg-[#080808] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-[#A6A6AB] uppercase transition-colors hover:border-white/45 hover:text-white"
                      >
                        <span>GITHUB</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}

                    {project.demoReels
                      ? project.demoReels.map((demo) => {
                          const targetReel = getReelById(demo.reelId);
                          const videoPreview = targetReel
                            ? buildReelPreviewPayload(targetReel)
                            : null;
                          return (
                            <button
                              key={demo.reelId}
                              type="button"
                              onPointerEnter={(e) => {
                                e.stopPropagation();
                                if (e.pointerType === 'mouse' && videoPreview) {
                                  showPreview(videoPreview, e.clientX, e.clientY);
                                }
                              }}
                              onPointerMove={(e) => {
                                if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                              }}
                              onPointerLeave={(e) => {
                                if (e.pointerType === 'mouse' && primaryPreview) {
                                  showPreview(primaryPreview, e.clientX, e.clientY);
                                }
                              }}
                              onClick={() => {
                                clearPreview();
                                onOpenReel(demo.reelId);
                              }}
                              data-cursor="PLAY"
                              className="inline-flex items-center gap-1.5 border border-white/20 bg-[#080808] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                            >
                              <Play className="h-3 w-3 fill-current" />
                              <span>{demo.label}</span>
                            </button>
                          );
                        })
                      : project.reelId && (() => {
                          const targetReel = getReelById(project.reelId);
                          const videoPreview = targetReel
                            ? buildReelPreviewPayload(targetReel)
                            : null;
                          return (
                            <button
                              type="button"
                              onPointerEnter={(e) => {
                                e.stopPropagation();
                                if (e.pointerType === 'mouse' && videoPreview) {
                                  showPreview(videoPreview, e.clientX, e.clientY);
                                }
                              }}
                              onPointerMove={(e) => {
                                if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                              }}
                              onPointerLeave={(e) => {
                                if (e.pointerType === 'mouse' && primaryPreview) {
                                  showPreview(primaryPreview, e.clientX, e.clientY);
                                }
                              }}
                              onClick={() => {
                                clearPreview();
                                onOpenReel(project.reelId!);
                              }}
                              data-cursor="PLAY"
                              className="inline-flex items-center gap-1.5 border border-white/20 bg-[#080808] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                            >
                              <Play className="h-3 w-3 fill-current" />
                              <span>WATCH DEMO</span>
                            </button>
                          );
                        })()}

                    {project.interactiveDemoId && (
                      <button
                        type="button"
                        onPointerEnter={(e) => {
                          e.stopPropagation();
                          hidePreview();
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === 'mouse' && primaryPreview) {
                            showPreview(primaryPreview, e.clientX, e.clientY);
                          }
                        }}
                        onClick={() => {
                          clearPreview();
                          onOpenInteractiveDemo(project.interactiveDemoId!);
                        }}
                        data-cursor="TRY"
                        className="inline-flex items-center gap-1.5 border border-white/30 bg-[#080808] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>TRY INTERACTIVE</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
              </ScrollFocusBlock>
            );
          })}
    </div>
  );

  if (embedded) {
    return folioGrid;
  }

  return (
    <section
      id="engineering"
      className="relative w-full border-t border-white/10 bg-[#020202] px-5 py-16 md:px-10 md:py-22"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Centered Editorial Header with Scroll Disintegration */}
        <div className="mb-12 border-b border-white/10 pb-10 text-center md:mb-14">
          <p className="font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase">
            II · SHIPPED SOFTWARE &amp; SYSTEMS
          </p>

          <ScrollDisintegrationText
            as="h2"
            align="center"
            text="Engineered Interfaces & Tools."
            className="mt-4 font-serif text-4xl font-light tracking-[-0.02em] text-white sm:text-5xl md:text-6xl"
          />

          <ScrollFocusBlock
            as="p"
            strength="editorial"
            className="mx-auto mt-7 max-w-lg font-sans text-[17px] leading-[1.48] font-medium tracking-[0.01em] text-[#A6A6AB] md:text-[19px]"
          >
            Full-stack client web apps, native utilities, spatial audio companions,
            and offline media tools shaped from concept to release through creative
            direction and AI-assisted workflows.
          </ScrollFocusBlock>
        </div>

        {/* Asymmetric Archival Folio Grid */}
        {folioGrid}
      </div>
    </section>
  );
};
