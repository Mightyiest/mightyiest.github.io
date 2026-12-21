import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  groupPlatesIntoStacks,
  type ArtworkPlate,
  type ProjectStack,
  type VisualArchiveTab,
} from '../data/gallery';
import type { SoftwareProject } from '../data/softwareProjects';
import type { MotionReel } from '../data/reels';
import type { WorkTabId } from '../hooks/useWorkTab';
import { FeaturedWorkOverview } from './FeaturedWorkOverview';
import { SoftwareShowcase } from './SoftwareShowcase';
import { GalleryReelsStrip } from './GalleryReelsStrip';
import { ProjectStackCard } from './ProjectStackCard';
import { GallerySection } from './GallerySection';

interface WorkStudioSectionProps {
  activeTab: WorkTabId;
  onSelectTab: (tab: WorkTabId) => void;
  reducedMotion: boolean;
  softwareProjects: SoftwareProject[];
  motionReels: MotionReel[];
  sufferStack: ProjectStack | null;
  visualArchivePlates: ArtworkPlate[];
  filteredArchivePlates: ArtworkPlate[];
  archiveFilter: VisualArchiveTab;
  onArchiveFilterChange: (filter: VisualArchiveTab) => void;
  onOpenCase: (projectId: string) => void;
  onOpenReel: (reelId: string) => void;
  onOpenPlate: (plateId: string, stackId?: string | null) => void;
  onOpenInteractiveDemo: (demoId: 'daily-wisdom') => void;
}

interface StudioTabDef {
  id: WorkTabId;
  label: string;
  count?: string;
}

export const WorkStudioSection: React.FC<WorkStudioSectionProps> = ({
  activeTab,
  onSelectTab,
  reducedMotion,
  softwareProjects,
  motionReels,
  sufferStack,
  visualArchivePlates,
  filteredArchivePlates,
  archiveFilter,
  onArchiveFilterChange,
  onOpenCase,
  onOpenReel,
  onOpenPlate,
  onOpenInteractiveDemo,
}) => {
  const visualStacks = useMemo(
    () => groupPlatesIntoStacks(visualArchivePlates),
    [visualArchivePlates]
  );

  const tabs = useMemo<StudioTabDef[]>(
    () => [
      { id: 'featured', label: 'FEATURED' },
      {
        id: 'software',
        label: 'SOFTWARE',
        count: String(softwareProjects.length).padStart(2, '0'),
      },
      {
        id: 'motion',
        label: 'MOTION & AI',
        count: String(motionReels.length).padStart(2, '0'),
      },
      { id: 'typeface', label: 'TYPEFACE' },
      {
        id: 'archive',
        label: 'ARCHIVE',
        count: String(visualArchivePlates.length).padStart(2, '0'),
      },
    ],
    [softwareProjects.length, motionReels.length, visualArchivePlates.length]
  );

  return (
    <section
      id="work"
      aria-label="Selected Work Studio"
      className="relative w-full border-t border-white/10 bg-[#020202]"
    >
      {/* Compact Studio Header */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 pt-10 pb-6 md:flex-row md:items-end md:justify-between md:px-10 md:pt-12 md:pb-7">
        <div>
          <p className="font-mono text-[10px] tracking-[0.26em] text-[#7B7B82] uppercase">
            II · SELECTED WORK
          </p>
          <h2 className="mt-2 font-serif text-3xl font-light tracking-[-0.02em] text-white sm:text-4xl md:text-[42px]">
            Selected Work &amp; Foundry.
          </h2>
        </div>

        <p className="max-w-md font-serif text-sm italic text-[#8E8E93] md:text-right">
          Curated highlights across shipped software, generative motion, custom
          chancery typography, and the visual archive.
        </p>
      </div>

      {/* Sticky Monochrome Tab Bar */}
      <div className="sticky top-[57px] z-30 border-y border-white/10 bg-black/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center overflow-x-auto px-5 md:px-10">
          <div
            role="tablist"
            aria-label="Work studio pillars"
            className="flex min-w-max items-center gap-5 sm:gap-7 md:gap-9"
          >
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`work-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`work-panel-${tab.id}`}
                  onClick={() => onSelectTab(tab.id)}
                  data-cursor="OPEN"
                  className={`relative flex shrink-0 items-baseline gap-1.5 py-3.5 font-mono text-[10px] tracking-[0.22em] uppercase transition-colors focus:outline-none sm:text-[11px] ${
                    isSelected ? 'text-white' : 'text-[#8E8E93] hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count && (
                    <span
                      className={`text-[9px] tabular-nums ${
                        isSelected ? 'text-[#D4D4D8]' : 'text-[#626268]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                  {isSelected && (
                    <motion.span
                      layoutId="workStudioUnderline"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 460, damping: 38 }
                      }
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-white"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Studio Tab Panel */}
      <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-10 md:py-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            id={`work-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`work-tab-${activeTab}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{
              duration: reducedMotion ? 0 : 0.22,
              ease: [0.19, 1, 0.22, 1],
            }}
          >
            {activeTab === 'featured' && (
              <FeaturedWorkOverview
                softwareProjects={softwareProjects}
                sufferStack={sufferStack}
                visualStacks={visualStacks}
                visualPlateCount={visualArchivePlates.length}
                onSelectTab={onSelectTab}
                onOpenArchiveCategory={(category: VisualArchiveTab) => {
                  onArchiveFilterChange(category);
                  onSelectTab('archive');
                }}
                onOpenCase={onOpenCase}
                onOpenPlate={onOpenPlate}
              />
            )}

            {activeTab === 'software' && (
              <SoftwareShowcase
                embedded
                projects={softwareProjects}
                onOpenCase={onOpenCase}
                onOpenReel={onOpenReel}
                onOpenInteractiveDemo={onOpenInteractiveDemo}
              />
            )}

            {activeTab === 'motion' && (
              <GalleryReelsStrip
                embedded
                reels={motionReels}
                onOpenReel={onOpenReel}
              />
            )}

            {activeTab === 'typeface' && sufferStack && (
              <ProjectStackCard
                stack={sufferStack}
                variant="wide"
                priority
                reducedMotion={reducedMotion}
                onOpenPlate={(plateId, stackId) =>
                  onOpenPlate(plateId, stackId ?? sufferStack.id)
                }
              />
            )}

            {activeTab === 'archive' && (
              <GallerySection
                embedded
                plates={filteredArchivePlates}
                activeFilter={archiveFilter}
                onFilterChange={onArchiveFilterChange}
                onOpenPlate={(id, stackId) => onOpenPlate(id, stackId ?? null)}
                onOpenReel={onOpenReel}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
