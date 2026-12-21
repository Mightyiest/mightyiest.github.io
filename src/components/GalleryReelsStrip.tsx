import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Play } from 'lucide-react';
import { buildReelPreviewPayload, type MotionReel } from '../data/reels';
import { useFloatingPreview } from '../context/FloatingPreviewContext';
import { useLenis } from '../hooks/useLenis';
import { buildPlateSrcSet } from '../utils/plateMedia';
import { ScrollFocusBlock } from './ScrollFocusBlock';

interface GalleryReelsStripProps {
  reels: MotionReel[];
  onOpenReel?: (reelId: string) => void;
  embedded?: boolean;
}

type MotionFilter = 'ALL' | 'GENAI' | '3D AUTOMOTIVE' | 'CLIENT 3D';

const WORKFLOW_TOOL_TAGS = [
  'ANTIGRAVITY IDE',
  'GOOGLE FLOW',
  'NANO BANANA 2.1',
  'OMNI 1.2',
  'KLING',
  'ADOBE FIREFLY',
  'ELEVENLABS',
  'ADOBE AFTER EFFECTS 2027',
  'ADOBE PREMIERE PRO 2027',
] as const;

const ReelCell: React.FC<{
  reel: MotionReel;
  onOpenReel?: (reelId: string) => void;
  aspectClass?: string;
  className?: string;
  sizes?: string;
}> = ({
  reel,
  onOpenReel,
  aspectClass = 'aspect-video',
  className = '',
  sizes = '(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 320px',
}) => {
  const isSlot = reel.sourceType === 'slot' || !reel.poster;
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();
  const videoPreview = buildReelPreviewPayload(reel);

  return (
    <button
      type="button"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse' || !videoPreview) return;
        showPreview(videoPreview, e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !videoPreview) return;
        movePreview(e.clientX, e.clientY);
      }}
      onPointerLeave={() => {
        if (videoPreview) hidePreview(videoPreview.id);
      }}
      onClick={() => {
        clearPreview();
        onOpenReel?.(reel.id);
      }}
      data-cursor="PLAY"
      className={`group relative flex w-full flex-col justify-between bg-black p-3 text-left transition-colors hover:bg-[#080808] focus:outline-none ${className}`}
    >
      <div
        className={`relative ${aspectClass} w-full overflow-hidden border border-white/10 bg-black`}
      >
        {isSlot ? (
          <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-white/15 bg-[#050505] p-3 text-center">
            <span className="font-mono text-[9px] tracking-[0.24em] text-[#A6A6AB] uppercase">
              GENAI COMMERCIAL SLOT
            </span>
            <span className="mt-1 font-serif text-xs italic text-[#7B7B82]">
              AI-Directed Ad Cut Ready
            </span>
          </div>
        ) : (
          <img
            src={reel.poster!.sources.w480}
            srcSet={buildPlateSrcSet(reel.poster!.sources, true)}
            sizes={sizes}
            alt={`${reel.title} reel preview`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100"
          />
        )}

        <span className="absolute right-2 bottom-2 flex items-center gap-1 border border-white/30 bg-black/85 px-2 py-1 font-mono text-[9px] tracking-[0.2em] text-white uppercase transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
          <Play className="h-2.5 w-2.5 fill-current" />
          <span>{isSlot ? 'SLOT' : 'PLAY'}</span>
        </span>
      </div>

      <div className="mt-2.5">
        <p className="truncate font-serif text-xs tracking-[0.07em] text-white uppercase">
          {reel.title}
        </p>
        <p className="truncate font-serif text-[11px] italic text-[#8E8E93]">
          {reel.subtitle}
        </p>
      </div>
    </button>
  );
};

const SERIES_REAR_REST = [
  'translate-x-0 -translate-y-1.5 scale-[0.96] opacity-55',
  'translate-x-0 -translate-y-3 scale-[0.92] opacity-30',
] as const;

const SERIES_REAR_HOVER = [
  '-translate-x-3 sm:-translate-x-4 -translate-y-2.5 scale-[0.95] -rotate-[4deg] opacity-90',
  'translate-x-3 sm:translate-x-4 -translate-y-2.5 scale-[0.95] rotate-[4deg] opacity-90',
] as const;

const ReviveGenAiSeriesCard: React.FC<{
  episodes: MotionReel[];
  onOpenReel?: (reelId: string) => void;
}> = ({ episodes, onOpenReel }) => {
  const { reducedMotion } = useLenis();
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();
  const [activeIdx, setActiveIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const safeIdx = Math.min(activeIdx, Math.max(0, episodes.length - 1));
  const activeEpisode = episodes[safeIdx] ?? episodes[0];
  if (!activeEpisode) return null;

  const hoverEpisode = (episode: MotionReel, e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const payload = buildReelPreviewPayload(episode);
    if (payload) showPreview(payload, e.clientX, e.clientY);
  };

  const openEpisode = (episodeId: string) => {
    clearPreview();
    onOpenReel?.(episodeId);
  };

  const rearEpisodes = [1, 2]
    .filter((offset) => episodes.length > offset)
    .map((offset) => ({
      episode: episodes[(safeIdx + offset) % episodes.length],
      offset: offset - 1,
    }));

  const formatTopic = (subtitle: string) =>
    subtitle.replace(/^Character-Locked GenAI Short\s*·\s*/i, '');

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group/series"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 bg-[#060606] px-4 py-2 font-mono text-[9px] tracking-[0.22em] uppercase">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[#B8B8BE]">
            REVIVE DENTAL // CHARACTER-LOCKED AI SHORTS
          </span>
          <span className="text-[#7B7B82]">
            STITCHED, ENHANCED &amp; DIRECTED · ADOBE AFTER EFFECTS &amp; PREMIERE PRO 2027
          </span>
        </div>
        <span className="text-[#7B7B82] tabular-nums">
          01 PROJECT · {String(episodes.length).padStart(2, '0')} EPISODES
        </span>
      </div>

      <div className="grid grid-cols-1 bg-black lg:grid-cols-12">
        {/* Left: Locked-Ratio Stacked Episode Deck */}
        <div className="flex items-center justify-center border-b border-white/12 p-5 sm:p-6 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="w-full max-w-[270px]">
            <div className="relative aspect-[3/4] w-full shrink-0">
              {rearEpisodes.map(({ episode, offset }) => {
                const fanClass =
                  hovered && !reducedMotion
                    ? SERIES_REAR_HOVER[offset] ?? SERIES_REAR_HOVER[1]
                    : SERIES_REAR_REST[offset] ?? SERIES_REAR_REST[1];
                return (
                  <button
                    key={episode.id}
                    type="button"
                    tabIndex={hovered ? 0 : -1}
                    onPointerEnter={(e) => hoverEpisode(episode, e)}
                    onPointerMove={(e) => {
                      if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                    }}
                    onPointerLeave={() => hidePreview()}
                    onClick={() => openEpisode(episode.id)}
                    data-cursor="PLAY"
                    aria-label={`Play ${episode.title}`}
                    className={`absolute inset-0 overflow-hidden border border-white/20 bg-[#070707] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-[transform,opacity,border-color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] focus:outline-none ${fanClass}`}
                    style={{ zIndex: 2 - offset }}
                  >
                    {episode.poster && (
                      <img
                        src={episode.poster.sources.w480}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover object-top grayscale contrast-[1.06]"
                      />
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onPointerEnter={(e) => hoverEpisode(activeEpisode, e)}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                }}
                onPointerLeave={() => hidePreview()}
                onClick={() => openEpisode(activeEpisode.id)}
                data-cursor="PLAY"
                aria-label={`Play Episode ${safeIdx + 1}: ${activeEpisode.title}`}
                className={`absolute inset-0 z-10 block h-full w-full overflow-hidden border bg-[#050505] text-left transition-colors duration-500 focus:outline-none ${
                  hovered ? 'border-white/55' : 'border-white/15'
                }`}
              >
                {activeEpisode.poster && (
                  <img
                    src={activeEpisode.poster.sources.w480}
                    srcSet={buildPlateSrcSet(activeEpisode.poster.sources, true)}
                    sizes="(max-width: 1024px) 270px, 270px"
                    alt={`${activeEpisode.title} preview`}
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                      hovered && !reducedMotion
                        ? 'scale-[1.03] grayscale-0 contrast-100'
                        : 'grayscale contrast-[1.06]'
                    }`}
                  />
                )}
              </button>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 border border-white/30 bg-black/88 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-white uppercase backdrop-blur-sm"
              >
                <Layers className="h-2.5 w-2.5 text-[#A6A6AB]" />
                <span className="tabular-nums">
                  EP {String(safeIdx + 1).padStart(2, '0')} /{' '}
                  {String(episodes.length).padStart(2, '0')}
                </span>
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 bottom-9 z-20 flex items-center gap-1 border border-white/30 bg-black/85 px-2 py-1 font-mono text-[9px] tracking-[0.2em] text-white uppercase transition-colors group-hover/series:border-white group-hover/series:bg-white group-hover/series:text-black"
              >
                <Play className="h-2.5 w-2.5 fill-current" />
                <span>PLAY</span>
              </span>

              {/* Scrub Ticks */}
              <div className="absolute right-0 bottom-0 left-0 z-20 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-2.5 pt-4 pb-1.5">
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${episodes.length}, minmax(0, 1fr))`,
                  }}
                >
                  {episodes.map((episode, idx) => {
                    const isSelected = idx === safeIdx;
                    return (
                      <button
                        key={episode.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onFocus={() => setActiveIdx(idx)}
                        onPointerEnter={(e) => {
                          setActiveIdx(idx);
                          hoverEpisode(episode, e);
                        }}
                        onPointerMove={(e) => {
                          if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                        }}
                        onPointerLeave={() => hidePreview()}
                        onClick={() => openEpisode(episode.id)}
                        data-cursor="PLAY"
                        aria-label={`Select Episode ${idx + 1}: ${episode.title}`}
                        className="group/tick py-2 focus:outline-none"
                      >
                        <span
                          className={`block w-full transition-colors duration-200 ${
                            isSelected
                              ? 'h-[3px] bg-white'
                              : 'h-[2px] bg-white/30 group-hover/tick:bg-white/75'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Unified 5-Episode Project Index */}
        <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
              <span>CHARACTER-LOCKED GENAI SERIES · 9:16 VERTICAL · 2026</span>
              <span className="text-[#A6A6AB]">REVIVE DENTAL (US)</span>
            </div>

            <h4 className="mt-2 font-serif text-lg tracking-[0.07em] text-white uppercase sm:text-xl">
              REVIVE DENTAL // AI SHORTS CAMPAIGN
            </h4>

            <p className="mt-1.5 line-clamp-2 min-h-[2.6rem] font-sans text-xs leading-relaxed text-[#A6A6AB]">
              {activeEpisode.description}
            </p>
          </div>

          <div className="mt-4 divide-y divide-white/10 border-y border-white/12">
            {episodes.map((episode, idx) => {
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={episode.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onFocus={() => setActiveIdx(idx)}
                  onPointerEnter={(e) => {
                    setActiveIdx(idx);
                    hoverEpisode(episode, e);
                  }}
                  onPointerMove={(e) => {
                    if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                  }}
                  onPointerLeave={() => hidePreview()}
                  onClick={() => openEpisode(episode.id)}
                  data-cursor="PLAY"
                  className={`group/ep flex w-full items-center justify-between gap-3 px-2.5 py-2.5 text-left transition-colors focus:outline-none ${
                    isSelected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-baseline gap-3">
                    <span
                      className={`shrink-0 font-mono text-[10px] tracking-[0.2em] tabular-nums ${
                        isSelected ? 'text-white' : 'text-[#626268]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`block truncate font-serif text-xs tracking-[0.07em] uppercase sm:text-[13px] ${
                          isSelected ? 'text-white' : 'text-[#D4D4D8]'
                        }`}
                      >
                        {episode.title}
                      </span>
                      <span className="block truncate font-serif text-[11px] italic text-[#8E8E93]">
                        {formatTopic(episode.subtitle)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 border px-2 py-1 font-mono text-[9px] tracking-[0.2em] uppercase transition-colors ${
                      isSelected
                        ? 'border-white bg-white text-black'
                        : 'border-white/20 bg-black text-[#A6A6AB] group-hover/ep:border-white/60 group-hover/ep:text-white'
                    }`}
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    <span className="hidden sm:inline">PLAY</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onPointerEnter={(e) => hoverEpisode(activeEpisode, e)}
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
              }}
              onPointerLeave={() => hidePreview()}
              onClick={() => openEpisode(activeEpisode.id)}
              data-cursor="PLAY"
              className="inline-flex items-center gap-2 border border-white/30 bg-white px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>PLAY EPISODE {String(safeIdx + 1).padStart(2, '0')}</span>
            </button>
            <span className="font-mono text-[9px] tracking-[0.18em] text-[#7B7B82] uppercase">
              ANTIGRAVITY ASSET REGISTRY · AFTER EFFECTS &amp; PREMIERE PRO 2027
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Motion & GenAI Reels showcase strip (or dedicated embedded MOTION & AI pillar). */
export const GalleryReelsStrip: React.FC<GalleryReelsStripProps> = ({
  reels,
  onOpenReel,
  embedded = false,
}) => {
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();
  const [motionFilter, setMotionFilter] = useState<MotionFilter>('ALL');
  const [specOpen, setSpecOpen] = useState(false);

  const archiveReels = reels.filter((r) => r.category !== 'SOFTWARE DEMO');
  if (archiveReels.length === 0) return null;

  const carMontageReels = archiveReels.filter((r) => r.category === 'AUTOMOTIVE 3D');
  const clientReels = archiveReels.filter((r) => r.category === 'CLIENT REELS');
  const genaiKeynote = archiveReels.filter((r) => r.category === 'GENAI LONG FORM');
  const genaiCommercials = archiveReels.filter((r) => r.category === 'GENAI COMMERCIAL');
  const genaiShorts = archiveReels.filter((r) => r.category === 'GENAI SHORTS');

  const leadKeynote = genaiKeynote[0];
  const genaiTotal = genaiKeynote.length + genaiCommercials.length + genaiShorts.length;
  const genaiProjectCount =
    (genaiKeynote.length > 0 ? 1 : 0) +
    (genaiCommercials.length > 0 ? 1 : 0) +
    (genaiShorts.length > 0 ? 1 : 0);

  const activeFilter: MotionFilter = embedded ? motionFilter : 'ALL';
  const showAutomotive =
    carMontageReels.length > 0 &&
    (activeFilter === 'ALL' || activeFilter === '3D AUTOMOTIVE');
  const showClient =
    clientReels.length > 0 &&
    (activeFilter === 'ALL' || activeFilter === 'CLIENT 3D');
  const showGenai =
    genaiTotal > 0 && (activeFilter === 'ALL' || activeFilter === 'GENAI');

  const visibleCount =
    (showAutomotive ? carMontageReels.length : 0) +
    (showClient ? clientReels.length : 0) +
    (showGenai ? genaiTotal : 0);

  const filterPills: ReadonlyArray<{ id: MotionFilter; label: string; count: number }> = [
    { id: 'ALL', label: 'ALL', count: archiveReels.length },
    { id: 'GENAI', label: 'GENAI', count: genaiTotal },
    { id: '3D AUTOMOTIVE', label: '3D AUTOMOTIVE', count: carMontageReels.length },
    { id: 'CLIENT 3D', label: 'CLIENT 3D', count: clientReels.length },
  ];

  const isSingleTopGroup = (showAutomotive ? 1 : 0) + (showClient ? 1 : 0) === 1;

  const pipelineSpecContent = (
    <>
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
        <span className="text-[#D4D4D8]">AI PRODUCTION WORKFLOW</span>
        <span className="text-[#7B7B82]">PIPELINE SPEC</span>
      </div>

      <h4 className="mt-4 font-serif text-base tracking-[0.07em] text-white uppercase">
        Character-Locked &amp; Registry-Driven Direction
      </h4>

      <p className="mt-3 font-serif text-xs leading-relaxed text-[#A6A6AB]">
        Scene-to-scene continuity is engineered inside{' '}
        <span className="text-white">Antigravity IDE</span> through a
        Git-tracked Markdown{' '}
        <span className="font-mono text-[11px] text-[#D4D4D8]">
          ASSET_REGISTRY.md
        </span>{' '}
        that locks character morphology, wardrobe, camera angles, and
        key lighting before a single frame is generated.
      </p>

      <p className="mt-2.5 font-serif text-xs leading-relaxed text-[#8E8E93]">
        Custom prompt-compiler and script-pacing helper skills drive
        multi-model generation across Google Flow, Nano Banana 2.1,
        Omni 1.2, Kling, and Adobe Firefly, before every cut is{' '}
        <span className="text-[#D4D4D8]">
          stitched, enhanced, and directed in Adobe After Effects &amp;
          Premiere Pro 2027
        </span>{' '}
        with synchronized voiceover and editorial pacing.
      </p>
    </>
  );

  const workflowToolsBlock = (
    <div className={embedded ? '' : 'mt-5 border-t border-white/10 pt-4'}>
      <span className="block font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
        ACTIVE STACK
      </span>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {WORKFLOW_TOOL_TAGS.map((tool) => (
          <span
            key={tool}
            className="border border-white/15 bg-[#060606] px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase"
          >
            {tool}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className={
        embedded
          ? 'w-full text-left'
          : 'mt-10 border-t border-white/10 pt-6 text-left'
      }
    >
      {embedded ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter motion and AI reels"
          >
            {filterPills.map((pill) => {
              const active = motionFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMotionFilter(pill.id)}
                  className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                    active
                      ? 'border-white bg-white text-black'
                      : 'border-white/15 bg-[#050505] text-[#8E8E93] hover:border-white/40 hover:text-white'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`tabular-nums ${
                      active ? 'text-black/70' : 'text-[#626268]'
                    }`}
                  >
                    {String(pill.count).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#7B7B82] uppercase tabular-nums">
            {String(visibleCount).padStart(2, '0')} PLAYABLE CUTS
          </span>
        </div>
      ) : (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
          <span>MOTION &amp; GENAI REELS</span>
          <span>{String(archiveReels.length).padStart(2, '0')} PLAYABLE CUTS</span>
        </div>
      )}

      {(showAutomotive || showClient) && (
        <div
          className={`grid grid-cols-1 gap-6 ${
            isSingleTopGroup ? 'lg:grid-cols-1' : 'lg:grid-cols-2'
          }`}
        >
          {showAutomotive && (
            <ScrollFocusBlock
              strength="liquid"
              className="border border-white/15 bg-[#040404]"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#070707] px-4 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
                <span className="text-[#D4D4D8]">CAR MONTAGE · 3D AUTOMOTIVE</span>
                <span className="text-[#7B7B82]">
                  {String(carMontageReels.length).padStart(2, '0')} CUTS
                </span>
              </div>
              <div
                className={`grid grid-cols-1 gap-px bg-white/12 sm:grid-cols-2 ${
                  isSingleTopGroup && carMontageReels.length === 4 ? 'lg:grid-cols-4' : ''
                }`}
              >
                {carMontageReels.map((reel) => (
                  <ReelCell key={reel.id} reel={reel} onOpenReel={onOpenReel} />
                ))}
              </div>
            </ScrollFocusBlock>
          )}

          {showClient && (
            <ScrollFocusBlock
              strength="liquid"
              className="border border-white/15 bg-[#040404]"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#070707] px-4 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
                <span className="text-[#D4D4D8]">CLIENT 3D REELS · REVIVE DENTAL</span>
                <span className="text-[#7B7B82]">
                  {String(clientReels.length).padStart(2, '0')} CUTS
                </span>
              </div>
              <div
                className={`grid grid-cols-1 gap-px bg-white/12 ${
                  isSingleTopGroup && clientReels.length === 3
                    ? 'sm:grid-cols-3'
                    : 'sm:grid-cols-2'
                }`}
              >
                {clientReels.map((reel, idx) => {
                  const isWideTail =
                    !isSingleTopGroup && clientReels.length === 3 && idx === 2;
                  return (
                    <ReelCell
                      key={reel.id}
                      reel={reel}
                      onOpenReel={onOpenReel}
                      className={isWideTail ? 'sm:col-span-2' : ''}
                      aspectClass={isWideTail ? 'aspect-video sm:aspect-[32/9]' : 'aspect-video'}
                      sizes={
                        isWideTail
                          ? '(max-width: 640px) 92vw, (max-width: 1024px) 90vw, 640px'
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </ScrollFocusBlock>
          )}
        </div>
      )}

      {showGenai && (
        <div
          className={`${
            showAutomotive || showClient ? 'mt-6 ' : ''
          }border border-white/15 bg-[#040404]`}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 bg-[#070707] px-4 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[#D4D4D8]">GENAI COMMERCIAL &amp; AI PRODUCTION</span>
              <span className="text-[9px] text-[#7B7B82]">
                STITCHED, ENHANCED &amp; DIRECTED · ADOBE AFTER EFFECTS &amp; PREMIERE PRO 2027
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[#7B7B82] tabular-nums">
                {String(genaiProjectCount).padStart(2, '0')} PROJECTS ·{' '}
                {String(genaiTotal).padStart(2, '0')} CUTS
              </span>
              {embedded && (
                <button
                  type="button"
                  onClick={() => setSpecOpen((prev) => !prev)}
                  aria-expanded={specOpen}
                  aria-controls="motion-pipeline-spec"
                  className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <span>{specOpen ? 'HIDE SPEC' : 'PIPELINE SPEC'}</span>
                  {specOpen ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              )}
            </div>
          </div>

          {embedded && specOpen && (
            <div
              id="motion-pipeline-spec"
              className="grid grid-cols-1 gap-6 border-b border-white/12 bg-[#030303] p-5 sm:p-6 lg:grid-cols-12 lg:items-start"
            >
              <div className="lg:col-span-7">{pipelineSpecContent}</div>
              <div className="border-t border-white/10 pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                {workflowToolsBlock}
              </div>
            </div>
          )}

          <ScrollFocusBlock
            strength="liquid"
            className="grid grid-cols-1 border-b border-white/12 lg:grid-cols-12"
          >
            {leadKeynote && (() => {
              const keynotePreview = buildReelPreviewPayload(leadKeynote);
              return (
              <div className="border-b border-white/12 lg:col-span-7 lg:border-r lg:border-b-0">
                <button
                  type="button"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse' || !keynotePreview) return;
                    showPreview(keynotePreview, e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse' || !keynotePreview) return;
                    movePreview(e.clientX, e.clientY);
                  }}
                  onPointerLeave={() => {
                    if (keynotePreview) hidePreview(keynotePreview.id);
                  }}
                  onClick={() => {
                    clearPreview();
                    onOpenReel?.(leadKeynote.id);
                  }}
                  data-cursor="PLAY"
                  className="group relative flex h-full w-full flex-col justify-between bg-black p-4 text-left transition-colors hover:bg-[#080808] focus:outline-none sm:p-5"
                >
                  <div className="relative aspect-video w-full overflow-hidden border border-white/10 bg-black">
                    {leadKeynote.poster && (
                      <img
                        src={leadKeynote.poster.sources.w960}
                        srcSet={buildPlateSrcSet(leadKeynote.poster.sources, true)}
                        sizes="(max-width: 1024px) 92vw, 56vw"
                        alt={`${leadKeynote.title} reel preview`}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:contrast-100"
                      />
                    )}
                    <span className="absolute top-3 left-3 border border-white/20 bg-black/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.22em] text-[#D4D4D8] uppercase">
                      {leadKeynote.code} · {leadKeynote.category}
                    </span>
                    <span className="absolute right-3 bottom-3 flex items-center gap-1.5 border border-white/30 bg-black/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.22em] text-white uppercase transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
                      <Play className="h-2.5 w-2.5 fill-current" />
                      <span>PLAY</span>
                    </span>
                  </div>

                  {!embedded && (
                    <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="font-serif text-sm tracking-[0.08em] text-white uppercase sm:text-base">
                          {leadKeynote.title}
                        </p>
                        <p className="mt-0.5 font-serif text-xs italic text-[#8E8E93]">
                          {leadKeynote.subtitle}
                        </p>
                      </div>
                      <span className="font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
                        16:9 KEYNOTE FILM
                      </span>
                    </div>
                  )}
                </button>
              </div>
              );
            })()}

            {embedded && leadKeynote ? (
              <div className="flex flex-col justify-between bg-black p-5 sm:p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
                    <span className="text-[#D4D4D8]">
                      {leadKeynote.code} · {leadKeynote.circa}
                    </span>
                    <span className="text-[#7B7B82]">16:9 KEYNOTE FILM</span>
                  </div>

                  <h4 className="mt-4 font-serif text-lg tracking-[0.07em] text-white uppercase sm:text-xl">
                    {leadKeynote.title}
                  </h4>
                  <p className="mt-1 font-serif text-xs italic text-[#8E8E93]">
                    {leadKeynote.subtitle}
                  </p>
                  <p className="mt-3 line-clamp-4 font-sans text-xs leading-relaxed text-[#A6A6AB]">
                    {leadKeynote.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onPointerEnter={(e) => {
                      const preview = buildReelPreviewPayload(leadKeynote);
                      if (e.pointerType !== 'mouse' || !preview) return;
                      showPreview(preview, e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (e.pointerType === 'mouse') movePreview(e.clientX, e.clientY);
                    }}
                    onPointerLeave={() => {
                      const preview = buildReelPreviewPayload(leadKeynote);
                      if (preview) hidePreview(preview.id);
                    }}
                    onClick={() => {
                      clearPreview();
                      onOpenReel?.(leadKeynote.id);
                    }}
                    data-cursor="PLAY"
                    className="inline-flex items-center gap-2 border border-white/30 bg-white px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>PLAY KEYNOTE</span>
                  </button>

                  <span className="font-mono text-[9px] tracking-[0.18em] text-[#7B7B82] uppercase">
                    {leadKeynote.tools.slice(0, 3).join(' · ')}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col justify-between bg-black p-5 sm:p-6 lg:col-span-5">
                <div>{pipelineSpecContent}</div>
                {workflowToolsBlock}
              </div>
            )}
          </ScrollFocusBlock>

          {genaiCommercials.length > 0 && (
            <ScrollFocusBlock
              strength="liquid"
              className="border-b border-white/12"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 bg-[#060606] px-4 py-2 font-mono text-[9px] tracking-[0.22em] uppercase">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-[#B8B8BE]">
                    ROSELUXE // GENAI COMMERCIAL DRAFTS
                  </span>
                  <span className="text-[#7B7B82]">
                    STITCHED, ENHANCED &amp; DIRECTED · ADOBE AFTER EFFECTS &amp; PREMIERE PRO 2027
                  </span>
                </div>
                <span className="text-[#7B7B82]">
                  {String(genaiCommercials.length).padStart(2, '0')} CUTS
                </span>
              </div>
              <div className="grid grid-cols-1 gap-px bg-white/12 sm:grid-cols-3">
                {genaiCommercials.map((reel) => (
                  <ReelCell
                    key={reel.id}
                    reel={reel}
                    onOpenReel={onOpenReel}
                    aspectClass="aspect-[3/4]"
                    sizes="(max-width: 640px) 92vw, 33vw"
                  />
                ))}
              </div>
            </ScrollFocusBlock>
          )}

          {genaiShorts.length > 0 && (
            <ScrollFocusBlock strength="liquid">
              <ReviveGenAiSeriesCard episodes={genaiShorts} onOpenReel={onOpenReel} />
            </ScrollFocusBlock>
          )}
        </div>
      )}
    </div>
  );
};
