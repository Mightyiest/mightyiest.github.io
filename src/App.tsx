import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CURATED_PLATES,
  SUFFER_STACK_ID,
  VISUAL_ARCHIVE_PLATES,
  filterVisualArchivePlates,
  getStackById,
  type VisualArchiveTab,
} from './data/gallery';
import { SOFTWARE_PROJECTS, getSoftwareProjectById } from './data/softwareProjects';
import { MOTION_REELS, getReelById } from './data/reels';
import { LenisProvider, useLenis } from './hooks/useLenis';
import {
  FloatingPreviewProvider,
  useFloatingPreview,
} from './context/FloatingPreviewContext';
import { useHashPlate } from './hooks/useHashPlate';
import { parseWorkTabHash, useWorkTab, type WorkTabId } from './hooks/useWorkTab';
import { Preloader } from './components/Preloader';
import { DisintegrationFilterDefs } from './components/DisintegrationFilterDefs';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { WorkStudioSection } from './components/WorkStudioSection';
import { PracticeAndContact } from './components/PracticeAndContact';

const CustomCursor = lazy(() =>
  import('./components/CustomCursor').then((m) => ({ default: m.CustomCursor }))
);
const Lightbox = lazy(() =>
  import('./components/Lightbox').then((m) => ({ default: m.Lightbox }))
);
const SoftwareCaseModal = lazy(() =>
  import('./components/SoftwareCaseModal').then((m) => ({
    default: m.SoftwareCaseModal,
  }))
);
const VideoReelModal = lazy(() =>
  import('./components/VideoReelModal').then((m) => ({
    default: m.VideoReelModal,
  }))
);
const WallpaperDemoModal = lazy(() =>
  import('./components/WallpaperDemoModal').then((m) => ({
    default: m.WallpaperDemoModal,
  }))
);

const SECTION_LABELS: Record<string, string> = {
  sanctuary: 'I · SANCTUARY',
  work: 'II · WORK',
  practice: 'III · PRACTICE',
  inquire: 'IV · INQUIRE',
};

const PortfolioShell: React.FC = () => {
  const { reducedMotion, scrollTo } = useLenis();
  const { clearPreview } = useFloatingPreview();
  const { activePlateId, setActivePlateId } = useHashPlate();
  const { activeTab, selectWorkTab } = useWorkTab();
  const didInitialDeepLinkScroll = useRef(false);

  const [splashKey, setSplashKey] = useState(0);
  const [showSplash, setShowSplash] = useState(() => {
    if (reducedMotion || Boolean(activePlateId)) return false;
    try {
      return sessionStorage.getItem('mightyiest_intro_seen') !== '1';
    } catch {
      return true;
    }
  });
  const [activeSection, setActiveSection] = useState<string>('I · SANCTUARY');
  const [archiveFilter, setArchiveFilter] = useState<VisualArchiveTab>('ALL');

  const [activeStackId, setActiveStackId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [activeInteractiveDemo, setActiveInteractiveDemo] = useState<
    'daily-wisdom' | null
  >(null);

  const [lightboxMounted, setLightboxMounted] = useState(() => Boolean(activePlateId));
  const [caseMounted, setCaseMounted] = useState(false);
  const [reelMounted, setReelMounted] = useState(false);
  const [demoMounted, setDemoMounted] = useState(false);

  const [desktopCursorEligible, setDesktopCursorEligible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      window.innerWidth >= 768
    );
  });

  useEffect(() => {
    const fineMq = window.matchMedia('(pointer: fine)');
    const check = () => {
      setDesktopCursorEligible(
        fineMq.matches && !reducedMotion && window.innerWidth >= 768
      );
    };
    check();
    fineMq.addEventListener('change', check);
    window.addEventListener('resize', check);
    return () => {
      fineMq.removeEventListener('change', check);
      window.removeEventListener('resize', check);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (activePlateId) {
      setLightboxMounted(true);
    }
  }, [activePlateId]);

  useEffect(() => {
    if (
      activePlateId ||
      activeProjectId ||
      activeReelId ||
      activeInteractiveDemo
    ) {
      clearPreview();
    }
  }, [
    activePlateId,
    activeProjectId,
    activeReelId,
    activeInteractiveDemo,
    clearPreview,
  ]);

  useEffect(() => {
    if (reducedMotion) {
      setShowSplash(false);
    }
  }, [reducedMotion]);

  // Track active section in viewport for header Roman numeral readout
  useEffect(() => {
    const ids = Object.keys(SECTION_LABELS);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const label = SECTION_LABELS[entry.target.id];
            if (label) setActiveSection(label);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initial hash deep-link scroll for #work/* and legacy aliases
  useEffect(() => {
    if (didInitialDeepLinkScroll.current) return;
    didInitialDeepLinkScroll.current = true;
    const initialTab = parseWorkTabHash(window.location.hash);
    if (!initialTab) return;
    const timer = window.setTimeout(() => {
      scrollTo('#work', -57);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [scrollTo]);

  const filteredArchivePlates = useMemo(
    () => filterVisualArchivePlates(VISUAL_ARCHIVE_PLATES, archiveFilter),
    [archiveFilter]
  );

  const nonSoftwareReels = useMemo(
    () => MOTION_REELS.filter((r) => r.category !== 'SOFTWARE DEMO'),
    []
  );

  const sufferStack = useMemo(() => getStackById(SUFFER_STACK_ID), []);

  const handleSelectWorkTab = useCallback(
    (tab: WorkTabId, forceScroll = false) => {
      selectWorkTab(tab, () => {
        const el = document.getElementById('work');
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (forceScroll || rect.top < -40 || rect.top > window.innerHeight * 0.45) {
          scrollTo(el, -57);
        }
      });
    },
    [selectWorkTab, scrollTo]
  );

  const replayIntro = () => {
    if (reducedMotion) return;
    setSplashKey((k) => k + 1);
    setShowSplash(true);
  };

  const activeProject = useMemo(
    () => getSoftwareProjectById(activeProjectId),
    [activeProjectId]
  );
  const activeReel = useMemo(() => getReelById(activeReelId), [activeReelId]);
  const activeReelSeries = useMemo(
    () =>
      activeReel
        ? MOTION_REELS.filter((r) => r.category === activeReel.category)
        : [],
    [activeReel]
  );
  const activeStack = useMemo(() => getStackById(activeStackId), [activeStackId]);

  const lightboxPlates = useMemo(() => {
    if (activeStack) return activeStack.plates;
    if (activePlateId) {
      const inFiltered = filteredArchivePlates.some((p) => p.id === activePlateId);
      if (!inFiltered) return CURATED_PLATES;
    }
    return filteredArchivePlates.length ? filteredArchivePlates : CURATED_PLATES;
  }, [activeStack, activePlateId, filteredArchivePlates]);

  const handleOpenPlate = (plateId: string | null, stackId?: string | null) => {
    if (plateId) {
      setLightboxMounted(true);
      setActiveProjectId(null);
      setActiveReelId(null);
      setActiveInteractiveDemo(null);
      if (stackId !== undefined) {
        setActiveStackId(stackId);
      }
    } else {
      setActiveStackId(null);
    }
    setActivePlateId(plateId);
  };

  const handleOpenCase = (projectId: string) => {
    setCaseMounted(true);
    setActivePlateId(null);
    setActiveReelId(null);
    setActiveInteractiveDemo(null);
    setActiveProjectId(projectId);
  };

  const handleOpenReel = (reelId: string) => {
    setReelMounted(true);
    setActivePlateId(null);
    setActiveProjectId(null);
    setActiveInteractiveDemo(null);
    setActiveReelId(reelId);
  };

  const handleOpenInteractiveDemo = (demoId: 'daily-wisdom') => {
    setDemoMounted(true);
    setActivePlateId(null);
    setActiveProjectId(null);
    setActiveReelId(null);
    setActiveInteractiveDemo(demoId);
  };

  return (
    <div className="relative min-h-screen bg-black text-[#F5F5F5]">
      {/* Darkroom film grain overlay */}
      <div className="film-grain-overlay" aria-hidden="true" />

      {!reducedMotion && <DisintegrationFilterDefs />}

      {desktopCursorEligible && (
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
      )}

      {showSplash && (
        <Preloader
          key={splashKey}
          reducedMotion={reducedMotion}
          onComplete={() => {
            try {
              sessionStorage.setItem('mightyiest_intro_seen', '1');
            } catch {
              // Ignore storage access or quota errors
            }
            setShowSplash(false);
          }}
        />
      )}

      <Navbar
        activeSection={activeSection}
        onOpenPlate={(id) => handleOpenPlate(id)}
        onSelectWorkTab={(tab) => handleSelectWorkTab(tab, true)}
        onReplayIntro={replayIntro}
      />

      <main>
        <Hero
          splashActive={showSplash}
          paused={Boolean(
            activePlateId ||
              activeProjectId ||
              activeReelId ||
              activeInteractiveDemo
          )}
          onOpenHeroPlate={(id) => handleOpenPlate(id)}
          onSelectWorkTab={(tab) => handleSelectWorkTab(tab, true)}
        />
        <WorkStudioSection
          activeTab={activeTab}
          onSelectTab={(tab) => handleSelectWorkTab(tab, false)}
          reducedMotion={reducedMotion}
          softwareProjects={SOFTWARE_PROJECTS}
          motionReels={nonSoftwareReels}
          sufferStack={sufferStack}
          visualArchivePlates={VISUAL_ARCHIVE_PLATES}
          filteredArchivePlates={filteredArchivePlates}
          archiveFilter={archiveFilter}
          onArchiveFilterChange={setArchiveFilter}
          onOpenCase={handleOpenCase}
          onOpenReel={handleOpenReel}
          onOpenPlate={handleOpenPlate}
          onOpenInteractiveDemo={handleOpenInteractiveDemo}
        />
        <PracticeAndContact />
      </main>

      {lightboxMounted && (
        <Suspense fallback={null}>
          <Lightbox
            plates={lightboxPlates}
            activePlateId={activePlateId}
            scopeTitle={activeStack?.title ?? null}
            totalArchiveCount={CURATED_PLATES.length}
            onClearScope={() => setActiveStackId(null)}
            onSelectPlate={(id) => handleOpenPlate(id)}
            onOpenReel={handleOpenReel}
          />
        </Suspense>
      )}

      {caseMounted && (
        <Suspense fallback={null}>
          <SoftwareCaseModal
            project={activeProject}
            onClose={() => setActiveProjectId(null)}
            onOpenReel={handleOpenReel}
            onOpenInteractiveDemo={handleOpenInteractiveDemo}
          />
        </Suspense>
      )}

      {reelMounted && (
        <Suspense fallback={null}>
          <VideoReelModal
            reel={activeReel}
            seriesReels={activeReelSeries.length > 1 ? activeReelSeries : undefined}
            onSelectReel={handleOpenReel}
            onClose={() => setActiveReelId(null)}
          />
        </Suspense>
      )}

      {demoMounted && (
        <Suspense fallback={null}>
          <WallpaperDemoModal
            open={activeInteractiveDemo === 'daily-wisdom'}
            onClose={() => setActiveInteractiveDemo(null)}
            steamUrl="https://steamcommunity.com/sharedfiles/filedetails/?id=3644872633"
          />
        </Suspense>
      )}
    </div>
  );
};

export function App() {
  return (
    <LenisProvider>
      <FloatingPreviewProvider>
        <PortfolioShell />
      </FloatingPreviewProvider>
    </LenisProvider>
  );
}

export default App;
