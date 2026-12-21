import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Columns2, Grid2X2, LayoutList } from 'lucide-react';
import {
  VISUAL_ARCHIVE_TABS,
  groupPlatesIntoStacks,
  type ArtworkPlate,
  type ProjectStack,
  type SeriesCategory,
  type VisualArchiveTab,
} from '../data/gallery';
import type { MotionReel } from '../data/reels';
import { useLenis } from '../hooks/useLenis';
import { shouldBloomColor } from '../utils/plateMedia';
import { GalleryIndexView } from './GalleryIndexView';
import { GalleryReelsStrip } from './GalleryReelsStrip';
import { ProjectStackCard } from './ProjectStackCard';
import { ScrollDisintegrationText } from './ScrollDisintegrationText';
import { ScrollFocusBlock } from './ScrollFocusBlock';

export type GalleryViewMode = 'SPECIMEN' | 'SHEET' | 'INDEX';

interface GallerySectionProps {
  plates: ArtworkPlate[];
  reels?: MotionReel[];
  activeFilter: VisualArchiveTab;
  onFilterChange: (filter: VisualArchiveTab) => void;
  onOpenPlate: (plateId: string, stackId?: string) => void;
  onOpenReel?: (reelId: string) => void;
  embedded?: boolean;
}

const SPAN_CLASS_MAP: Record<ArtworkPlate['specimenSpan'], string> = {
  'col-5': 'lg:col-span-5',
  'col-7': 'lg:col-span-7',
  'col-6': 'lg:col-span-6',
  'col-12': 'lg:col-span-12',
};

const ALL_DISCIPLINE_GROUPS: ReadonlyArray<{
  id: string;
  label: string;
  categories: readonly SeriesCategory[];
}> = [
  {
    id: '3d-product',
    label: '01 · 3D & PRODUCT',
    categories: ['3D & COMPOSITING', 'INSIGNIA', 'PRODUCT VIZ'],
  },
  {
    id: 'design-client',
    label: '02 · DESIGN & CLIENT',
    categories: ['DESIGN', 'CLIENT WORK'],
  },
  {
    id: 'illustration',
    label: '03 · ILLUSTRATION',
    categories: ['GRAYSCALE', 'ILLUSTRATION'],
  },
];

const WIDE_STACK_IDS = new Set(['stack-kolashots', 'stack-suffer-typeface']);

function groupStacksByDiscipline(sourceStacks: ProjectStack[], embedded: boolean) {
  const groups = embedded
    ? ALL_DISCIPLINE_GROUPS
    : [
        ...ALL_DISCIPLINE_GROUPS,
        {
          id: 'typography',
          label: '04 · TYPOGRAPHY',
          categories: ['TYPOGRAPHY'] as readonly SeriesCategory[],
        },
      ];
  return groups
    .map((group) => ({
      ...group,
      stacks: group.categories.flatMap((cat) =>
        sourceStacks.filter((stack) => stack.series === cat)
      ),
    }))
    .filter((group) => group.stacks.length > 0);
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  plates,
  reels = [],
  activeFilter,
  onFilterChange,
  onOpenPlate,
  onOpenReel,
  embedded = false,
}) => {
  const [viewMode, setViewMode] = useState<GalleryViewMode>('SHEET');
  const [showAllPlates, setShowAllPlates] = useState(false);
  const [expandedStacks, setExpandedStacks] = useState<Record<string, boolean>>({});
  const [hoveredPlate, setHoveredPlate] = useState<ArtworkPlate | null>(null);
  const specimenCardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const floatingPreviewRef = useRef<HTMLDivElement>(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const { velocityRef, reducedMotion, subscribeScroll } = useLenis();

  useEffect(() => {
    setShowAllPlates(false);
  }, [activeFilter]);

  const allStacks = useMemo(() => groupPlatesIntoStacks(plates), [plates]);

  const isHighlightsCollapsed =
    viewMode === 'SPECIMEN' && activeFilter === 'ALL' && !showAllPlates;

  const visibleStacks = useMemo(
    () => (isHighlightsCollapsed ? allStacks.filter((s) => s.featured) : allStacks),
    [allStacks, isHighlightsCollapsed]
  );

  const hiddenStackCount = Math.max(0, allStacks.length - visibleStacks.length);

  const isGroupedAllView = activeFilter === 'ALL';
  const groupedSpecimenSections = useMemo(
    () => (isGroupedAllView ? groupStacksByDiscipline(visibleStacks, embedded) : []),
    [isGroupedAllView, visibleStacks, embedded]
  );
  const groupedFullSections = useMemo(
    () => (isGroupedAllView ? groupStacksByDiscipline(allStacks, embedded) : []),
    [isGroupedAllView, allStacks, embedded]
  );

  const toggleStackExpanded = useCallback((stackId: string) => {
    setExpandedStacks((prev) => ({ ...prev, [stackId]: !prev[stackId] }));
  }, []);

  const handleHoverPlate = useCallback(
    (plate: ArtworkPlate | null, clientX?: number, clientY?: number) => {
      if (clientX !== undefined && clientY !== undefined) {
        lastPointerRef.current = { x: clientX, y: clientY };
      }
      setHoveredPlate(plate);
    },
    []
  );

  const renderGroupHeader = useCallback(
    (label: string, groupStacks: ProjectStack[]) => {
      const totalWorks = groupStacks.reduce((sum, s) => sum + s.plates.length, 0);
      return (
        <div className="mb-4 flex items-baseline justify-between border-b border-white/15 pb-2.5 font-mono text-[10px] tracking-[0.24em] uppercase">
          <span className="text-white">{label}</span>
          <span className="text-[#7B7B82] tabular-nums">
            {totalWorks > groupStacks.length
              ? `${String(groupStacks.length).padStart(2, '0')} SERIES · ${String(totalWorks).padStart(2, '0')} WORKS`
              : `${String(totalWorks).padStart(2, '0')} WORKS`}
          </span>
        </div>
      );
    },
    []
  );

  const renderSpecimenGrid = (groupStacks: ProjectStack[], startIndex = 0) => {
    const normalStacks = groupStacks.filter((s) => !WIDE_STACK_IDS.has(s.id));
    const wideStacks = groupStacks.filter((s) => WIDE_STACK_IDS.has(s.id));

    return (
      <div>
        {normalStacks.length > 0 && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-y-12">
            {normalStacks.map((stack, idx) => {
              const refIdx = startIndex + idx;
              return (
                <ScrollFocusBlock
                  key={stack.id}
                  strength="liquid"
                  className={`relative hover:z-30 focus-within:z-30 ${
                    stack.specimenSpan === 'col-12'
                      ? 'md:col-span-2 lg:col-span-12'
                      : SPAN_CLASS_MAP[stack.specimenSpan]
                  }`}
                >
                  <motion.div
                    layout
                    ref={(el) => {
                      specimenCardsRef.current[refIdx] = el;
                    }}
                  >
                    <ProjectStackCard
                      stack={stack}
                      variant="specimen"
                      priority={refIdx < 2}
                      reducedMotion={reducedMotion}
                      onOpenPlate={onOpenPlate}
                    />
                  </motion.div>
                </ScrollFocusBlock>
              );
            })}
          </div>
        )}

        {wideStacks.length > 0 && (
          <div className={normalStacks.length > 0 ? 'mt-10 space-y-10' : 'space-y-10'}>
            {wideStacks.map((stack, idx) => (
              <ScrollFocusBlock
                key={stack.id}
                strength="liquid"
                className="relative hover:z-30 focus-within:z-30"
              >
                <ProjectStackCard
                  stack={stack}
                  variant="wide"
                  priority={startIndex + normalStacks.length + idx < 2}
                  reducedMotion={reducedMotion}
                  onOpenPlate={onOpenPlate}
                />
              </ScrollFocusBlock>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderSheetGrid = (groupStacks: ProjectStack[], eagerOffset = 0) => {
    const normalStacks = groupStacks.filter((s) => !WIDE_STACK_IDS.has(s.id));
    const wideStacks = groupStacks.filter((s) => WIDE_STACK_IDS.has(s.id));

    return (
      <div>
        {normalStacks.length > 0 && (
          <div className="grid grid-cols-2 border-t border-l border-white/12 bg-black sm:grid-cols-3 lg:grid-cols-4">
            {normalStacks.map((stack, idx) => (
              <ScrollFocusBlock
                key={stack.id}
                strength="liquid"
                className="relative border-r border-b border-white/12 bg-black hover:z-30 focus-within:z-30"
              >
                <ProjectStackCard
                  stack={stack}
                  variant="sheet"
                  priority={eagerOffset + idx < 4}
                  reducedMotion={reducedMotion}
                  onOpenPlate={onOpenPlate}
                />
              </ScrollFocusBlock>
            ))}
          </div>
        )}

        {wideStacks.length > 0 && (
          <div className={normalStacks.length > 0 ? 'mt-6 space-y-6' : 'space-y-6'}>
            {wideStacks.map((stack, idx) => (
              <ScrollFocusBlock
                key={stack.id}
                strength="liquid"
                className="relative hover:z-30 focus-within:z-30"
              >
                <ProjectStackCard
                  stack={stack}
                  variant="wide"
                  priority={eagerOffset + normalStacks.length + idx < 4}
                  reducedMotion={reducedMotion}
                  onOpenPlate={onOpenPlate}
                />
              </ScrollFocusBlock>
            ))}
          </div>
        )}
      </div>
    );
  };

  // On-demand scroll-velocity skew inertia on Specimen inner cards (sleeps when settled)
  useEffect(() => {
    if (reducedMotion || viewMode !== 'SPECIMEN') {
      for (let i = 0; i < specimenCardsRef.current.length; i++) {
        const el = specimenCardsRef.current[i];
        if (!el) continue;
        el.style.transform = '';
        el.style.willChange = 'auto';
      }
      return;
    }

    let rafId = 0;
    let currentSkew = 0;

    const tick = () => {
      const targetSkew = Math.max(-1.6, Math.min(1.6, velocityRef.current * 0.045));
      currentSkew += (targetSkew - currentSkew) * 0.12;

      if (Math.abs(currentSkew) < 0.008 && Math.abs(velocityRef.current) < 0.05) {
        currentSkew = 0;
        for (let i = 0; i < visibleStacks.length; i++) {
          const el = specimenCardsRef.current[i];
          if (!el) continue;
          el.style.transform = 'translate3d(0,0,0) skewY(0deg)';
          el.style.willChange = 'auto';
        }
        rafId = 0;
        return;
      }

      for (let i = 0; i < visibleStacks.length; i++) {
        const el = specimenCardsRef.current[i];
        if (!el) continue;
        const dir = i % 2 === 0 ? 1 : -0.7;
        el.style.willChange = 'transform';
        el.style.transform = `translate3d(0,0,0) skewY(${(currentSkew * dir).toFixed(3)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const unsubscribe = subscribeScroll(wake);

    if (Math.abs(velocityRef.current) >= 0.05) {
      wake();
    }

    return () => {
      unsubscribe();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      for (let i = 0; i < specimenCardsRef.current.length; i++) {
        const el = specimenCardsRef.current[i];
        if (!el) continue;
        el.style.transform = '';
        el.style.willChange = 'auto';
      }
    };
  }, [reducedMotion, velocityRef, subscribeScroll, viewMode, visibleStacks.length]);

  const handleIndexMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    if (floatingPreviewRef.current) {
      floatingPreviewRef.current.style.transform = `translate3d(${e.clientX + 26}px, ${
        e.clientY - 120
      }px, 0)`;
    }
  };

  const controlBarContent = (
    <div
      className={
        embedded
          ? 'flex flex-wrap items-center justify-between gap-3 pb-4'
          : 'mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-10'
      }
    >
      {/* Category Filters */}
      <LayoutGroup id="archive-filters">
        <div
          className="flex flex-wrap items-center gap-1 sm:gap-2"
          role="tablist"
          aria-label="Filter gallery by series"
        >
          {VISUAL_ARCHIVE_TABS.map((cat) => {
            const active = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(cat)}
                className={`relative px-2.5 py-1.5 font-mono text-[10px] tracking-[0.22em] transition-colors uppercase ${
                  active ? 'text-white' : 'text-[#7B7B82] hover:text-[#D4D4D8]'
                }`}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="filterUnderline"
                    transition={{ duration: 0.38, ease: [0.19, 1, 0.22, 1] }}
                    className="absolute right-2.5 bottom-0 left-2.5 h-[1px] bg-white"
                  />
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Right Controls: Plate Count + 3-Way View Switcher */}
      <div className="flex items-center gap-3 md:gap-4">
        <span className="hidden font-mono text-[10px] tracking-[0.22em] text-[#626268] tabular-nums md:inline">
          {isHighlightsCollapsed
            ? `${String(visibleStacks.length).padStart(2, '0')} / ${String(allStacks.length).padStart(2, '0')} SERIES`
            : `${String(plates.length).padStart(2, '0')} WORKS`}
        </span>

        <LayoutGroup id="view-modes">
          <div
            className="flex items-center border border-white/15 bg-[#050505]"
            role="group"
            aria-label="Gallery View Mode"
          >
            {(
              [
                { id: 'SHEET', label: 'SHEET', Icon: Grid2X2 },
                { id: 'SPECIMEN', label: 'SPECIMEN', Icon: Columns2 },
                { id: 'INDEX', label: 'INDEX', Icon: LayoutList },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  aria-pressed={active}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.2em] transition-colors ${
                    active ? 'text-black' : 'text-[#8E8E93] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="viewPill"
                      transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
                      className="absolute inset-0 bg-white"
                    />
                  )}
                  <Icon className="relative z-10 h-3 w-3" />
                  <span className="relative z-10 hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>
    </div>
  );

  const galleryBody = (
    <div
      className={
        embedded
          ? 'w-full'
          : 'mx-auto max-w-[1440px] px-5 pt-8 md:px-10 md:pt-10'
      }
    >
      <AnimatePresence mode="wait">
          {viewMode === 'SPECIMEN' && (
            <motion.div
              key={`specimen-${activeFilter}-${showAllPlates ? 'all' : 'curated'}`}
              initial={{
                opacity: 0,
                y: 16,
                scale: 0.985,
                filter: 'blur(10px) contrast(1.2)',
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                filter: 'blur(0px) contrast(1)',
                transition: { duration: 0.54, ease: [0.19, 1, 0.22, 1] },
              }}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.99,
                filter: 'blur(8px) contrast(1.16)',
                transition: { duration: 0.26, ease: [0.19, 1, 0.22, 1] },
              }}
            >
              {isGroupedAllView ? (
                <div className="space-y-12">
                  {(() => {
                    let runningOffset = 0;
                    return groupedSpecimenSections.map((group) => {
                      const groupStart = runningOffset;
                      runningOffset += group.stacks.length;
                      return (
                        <div key={group.id}>
                          {renderGroupHeader(group.label, group.stacks)}
                          {renderSpecimenGrid(group.stacks, groupStart)}
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : (
                renderSpecimenGrid(visibleStacks, 0)
              )}

              {/* Compact Highlights vs Full Archive Control Footer */}
              {activeFilter === 'ALL' && allStacks.length > visibleStacks.length && (
                <ScrollFocusBlock strength="subtle" className="mt-10">
                  <div className="flex flex-col items-start justify-between gap-4 border border-white/15 bg-[#040404] px-5 py-4 sm:flex-row sm:items-center">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase">
                      {visibleStacks.length} OF {allStacks.length} SERIES
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowAllPlates(true)}
                        data-cursor="OPEN"
                        className="border border-white/30 bg-white px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                      >
                        SHOW ALL (+{hiddenStackCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('SHEET')}
                        data-cursor="SHEET"
                        className="border border-white/20 bg-black px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:text-white"
                      >
                        CONTACT SHEET
                      </button>
                    </div>
                  </div>
                </ScrollFocusBlock>
              )}

              {activeFilter === 'ALL' && showAllPlates && (
                <ScrollFocusBlock strength="subtle" className="mt-10">
                  <div className="flex flex-col items-start justify-between gap-4 border border-white/15 bg-[#040404] px-5 py-4 sm:flex-row sm:items-center">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase">
                      ALL {allStacks.length} SERIES · {plates.length} WORKS
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAllPlates(false)}
                      data-cursor="TRIM"
                      className="border border-white/25 bg-black px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-black"
                    >
                      SHOW HIGHLIGHTS
                    </button>
                  </div>
                </ScrollFocusBlock>
              )}
            </motion.div>
          )}

          {viewMode === 'SHEET' && (
            <motion.div
              key={`sheet-${activeFilter}`}
              initial={{
                opacity: 0,
                y: 16,
                scale: 0.985,
                filter: 'blur(10px) contrast(1.2)',
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                filter: 'blur(0px) contrast(1)',
                transition: { duration: 0.54, ease: [0.19, 1, 0.22, 1] },
              }}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.99,
                filter: 'blur(8px) contrast(1.16)',
                transition: { duration: 0.26, ease: [0.19, 1, 0.22, 1] },
              }}
            >
              {isGroupedAllView ? (
                <div className="space-y-12">
                  {(() => {
                    let eagerOffset = 0;
                    return groupedFullSections.map((group) => {
                      const groupOffset = eagerOffset;
                      eagerOffset += group.stacks.length;
                      return (
                        <div key={group.id}>
                          {renderGroupHeader(group.label, group.stacks)}
                          {renderSheetGrid(group.stacks, groupOffset)}
                        </div>
                      );
                    });
                  })()}
                </div>
              ) : (
                renderSheetGrid(allStacks, 0)
              )}
            </motion.div>
          )}

          {viewMode === 'INDEX' && (
            <motion.div
              key={`index-${activeFilter}`}
              initial={{
                opacity: 0,
                y: 16,
                scale: 0.985,
                filter: 'blur(10px) contrast(1.2)',
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                filter: 'blur(0px) contrast(1)',
                transition: { duration: 0.54, ease: [0.19, 1, 0.22, 1] },
              }}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.99,
                filter: 'blur(8px) contrast(1.16)',
                transition: { duration: 0.26, ease: [0.19, 1, 0.22, 1] },
              }}
              onMouseMove={handleIndexMouseMove}
              onMouseLeave={() => setHoveredPlate(null)}
              className="relative border-t border-white/15"
            >
              <GalleryIndexView
                isGroupedAllView={isGroupedAllView}
                groupedSections={groupedFullSections}
                stacks={allStacks}
                expandedStacks={expandedStacks}
                onToggleStack={toggleStackExpanded}
                onOpenPlate={onOpenPlate}
                onHoverPlate={handleHoverPlate}
                renderGroupHeader={renderGroupHeader}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Floating Cursor-Following Plate Preview (sibling outside AnimatePresence so filter/transform never break fixed positioning) */}
        {viewMode === 'INDEX' && hoveredPlate && !reducedMotion && (
          <div
            ref={floatingPreviewRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-40 hidden w-56 border border-white/25 bg-black p-2 shadow-2xl lg:block"
            style={{
              transform: `translate3d(${lastPointerRef.current.x + 26}px, ${
                lastPointerRef.current.y - 120
              }px, 0)`,
              transition: 'transform 140ms cubic-bezier(0.19, 1, 0.22, 1)',
            }}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
              <img
                src={hoveredPlate.media.sources.w480}
                alt=""
                className={`absolute inset-0 h-full w-full transition-[filter] duration-500 ${
                  hoveredPlate.isTransparent || hoveredPlate.fitContain
                    ? 'object-contain p-3'
                    : 'object-cover'
                } ${shouldBloomColor(hoveredPlate) ? 'grayscale-0 contrast-100' : ''}`}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-[#A6A6AB] uppercase">
              <span>{hoveredPlate.title}</span>
              <span>{hoveredPlate.circa}</span>
            </div>
          </div>
        )}
    </div>
  );

  if (embedded) {
    return (
      <div className="w-full">
        <div className="mb-6 border-b border-white/10">{controlBarContent}</div>
        {galleryBody}
      </div>
    );
  }

  return (
    <section
      id="archive"
      className="relative w-full border-t border-white/10 bg-black pb-16 md:pb-24"
    >
      {/* Centered Section Header */}
      <div className="mx-auto max-w-[1440px] px-5 pt-16 pb-8 text-center md:px-10 md:pt-24">
        <p className="font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase">
          IV · VISUAL ARCHIVE &amp; REELS
        </p>

        <ScrollDisintegrationText
          as="h2"
          align="center"
          text="Selected Works & Specimen Plates."
          className="mt-4 font-serif text-4xl font-light tracking-[-0.02em] text-white sm:text-5xl md:text-6xl"
        />

        <GalleryReelsStrip reels={reels} onOpenReel={onOpenReel} />
      </div>

      {/* Sticky Monochrome Control Bar */}
      <div className="sticky top-[57px] z-30 border-y border-white/10 bg-black/85 backdrop-blur-md">
        {controlBarContent}
      </div>

      {/* Gallery Body */}
      {galleryBody}
    </section>
  );
};
