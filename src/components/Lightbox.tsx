import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Contrast,
  Download,
  FileText,
  Info,
  Play,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ArtworkPlate } from '../data/gallery';
import { useScrollLock } from '../hooks/useScrollLock';
import { preloadHighRes } from '../utils/plateMedia';

interface LightboxProps {
  plates: ArtworkPlate[];
  activePlateId: string | null;
  scopeTitle?: string | null;
  totalArchiveCount?: number;
  onClearScope?: () => void;
  onSelectPlate: (id: string | null) => void;
  onOpenReel?: (reelId: string) => void;
}

type DarkroomMode = 'RAW' | 'INVERT' | 'SILVER';

export const Lightbox: React.FC<LightboxProps> = ({
  plates,
  activePlateId,
  scopeTitle,
  totalArchiveCount,
  onClearScope,
  onSelectPlate,
  onOpenReel,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showInfo, setShowInfo] = useState(true);
  const [darkroom, setDarkroom] = useState<DarkroomMode>('RAW');
  const [direction, setDirection] = useState(1);

  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panOrigin = useRef({ x: 0, y: 0 });
  const touchStart = useRef({ x: 0, y: 0 });

  const activeIndex = plates.findIndex((p) => p.id === activePlateId);
  const plate = activeIndex >= 0 ? plates[activeIndex] : null;

  useScrollLock(Boolean(plate));

  // Reset zoom, pan, and darkroom mode on change/close
  useEffect(() => {
    setZoomed(false);
    setPan({ x: 0, y: 0 });
    if (!activePlateId) {
      setDarkroom('RAW');
    }
  }, [activePlateId]);

  // Predictive neighbor preloading
  useEffect(() => {
    if (!plate || plates.length < 2) return;
    const prev = plates[(activeIndex - 1 + plates.length) % plates.length];
    const next = plates[(activeIndex + 1) % plates.length];
    preloadHighRes(prev);
    preloadHighRes(next);
  }, [plate, activeIndex, plates]);

  const goPrev = useCallback(() => {
    if (!plates.length || activeIndex < 0) return;
    setDirection(-1);
    const nextIdx = (activeIndex - 1 + plates.length) % plates.length;
    onSelectPlate(plates[nextIdx].id);
  }, [plates, activeIndex, onSelectPlate]);

  const goNext = useCallback(() => {
    if (!plates.length || activeIndex < 0) return;
    setDirection(1);
    const nextIdx = (activeIndex + 1) % plates.length;
    onSelectPlate(plates[nextIdx].id);
  }, [plates, activeIndex, onSelectPlate]);

  const cycleDarkroom = useCallback(() => {
    setDarkroom((prev) => (prev === 'RAW' ? 'INVERT' : prev === 'INVERT' ? 'SILVER' : 'RAW'));
  }, []);

  useEffect(() => {
    if (!plate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectPlate(null);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key.toLowerCase() === 'z') {
        setZoomed((z) => {
          if (z) setPan({ x: 0, y: 0 });
          return !z;
        });
      } else if (e.key.toLowerCase() === 'i') {
        setShowInfo((s) => !s);
      } else if (e.key.toLowerCase() === 'v') {
        cycleDarkroom();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [plate, onSelectPlate, goPrev, goNext, cycleDarkroom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    dragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    panOrigin.current = { ...pan };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current || !zoomed) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan({
      x: Math.max(-420, Math.min(420, panOrigin.current.x + dx)),
      y: Math.max(-320, Math.min(320, panOrigin.current.y + dy)),
    });
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (zoomed || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    } else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) {
      onSelectPlate(null);
    }
  };

  const darkroomFilter =
    darkroom === 'INVERT'
      ? 'invert(1) contrast(1.12)'
      : darkroom === 'SILVER'
      ? 'grayscale(1) contrast(1.42) brightness(1.1)'
      : undefined;

  return (
    <AnimatePresence>
      {plate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.35, ease: [0.19, 1, 0.22, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.28, ease: [0.19, 1, 0.22, 1] } }}
          className={`fixed inset-0 z-50 flex flex-col justify-between transition-colors duration-500 ${
            darkroom === 'INVERT' ? 'bg-[#080808]' : 'bg-black/97'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={`Inspection Lightbox: ${plate.title}`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Inspection Bar */}
          <div className="relative z-20 flex items-center justify-between border-b border-white/10 bg-black/80 px-4 py-3 backdrop-blur-md md:px-8">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-[#A6A6AB] uppercase">
              {scopeTitle ? (
                <>
                  <span className="border border-white/30 bg-white/10 px-2 py-0.5 text-white">
                    {scopeTitle}
                  </span>
                  <span className="hidden text-white/25 sm:inline">/</span>
                  <span className="hidden sm:inline">{plate.title}</span>
                </>
              ) : (
                <>
                  <span className="text-white">{plate.fig}</span>
                  <span className="text-white/25">/</span>
                  <span className="hidden sm:inline">{plate.title}</span>
                </>
              )}
              <span className="hidden text-white/25 sm:inline">·</span>
              <span className="tabular-nums text-[#7B7B82]">
                {String(activeIndex + 1).padStart(2, '0')} OF{' '}
                {String(plates.length).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {scopeTitle && onClearScope && (
                <button
                  type="button"
                  onClick={onClearScope}
                  title="Expand Lightbox to full archive"
                  className="flex items-center gap-1.5 border border-white/25 bg-black px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <span>
                    ALL ARCHIVE{totalArchiveCount ? ` (${totalArchiveCount})` : ''}
                  </span>
                </button>
              )}

              {plate.blendDownload && (
                <a
                  href={plate.blendDownload.url}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="GET"
                  title={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
                  aria-label={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
                  className="flex items-center gap-1.5 border border-white/35 bg-white px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                >
                  <Download className="h-3 w-3" />
                  <span className="hidden sm:inline">.BLEND</span>
                </a>
              )}

              {plate.pdfDownload && (
                <a
                  href={plate.pdfDownload.url}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="GET"
                  title={`Open ${plate.pdfDownload.fileName} (${plate.pdfDownload.sizeLabel})`}
                  aria-label={`Open ${plate.pdfDownload.fileName} (${plate.pdfDownload.sizeLabel})`}
                  className="flex items-center gap-1.5 border border-white/25 bg-black px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <FileText className="h-3 w-3" />
                  <span className="hidden sm:inline">SPECIMENS PDF</span>
                </a>
              )}

              {plate.demoDownload && (
                <a
                  href={plate.demoDownload.url}
                  download={plate.demoDownload.fileName}
                  data-cursor="GET"
                  title={`Download ${plate.demoDownload.fileName} (${plate.demoDownload.sizeLabel})`}
                  aria-label={`Download ${plate.demoDownload.fileName} (${plate.demoDownload.sizeLabel})`}
                  className="flex items-center gap-1.5 border border-white/35 bg-white px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                >
                  <Download className="h-3 w-3" />
                  <span className="hidden sm:inline">FREE DEMO</span>
                </a>
              )}

              {plate.reelId && onOpenReel && (
                <button
                  type="button"
                  onClick={() => onOpenReel(plate.reelId!)}
                  title="Watch linked motion reel"
                  className="flex items-center gap-1.5 border border-white/35 bg-white px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span className="hidden sm:inline">WATCH REEL</span>
                </button>
              )}

              <button
                type="button"
                onClick={cycleDarkroom}
                title="Cycle darkroom contrast/invert mode (V)"
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  darkroom !== 'RAW'
                    ? 'border-white bg-white text-black'
                    : 'border-white/20 text-[#A6A6AB] hover:border-white/50 hover:text-white'
                }`}
              >
                <Contrast className="h-3 w-3" />
                <span className="hidden sm:inline">{darkroom}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setZoomed((z) => {
                    if (z) setPan({ x: 0, y: 0 });
                    return !z;
                  });
                }}
                title="Toggle Zoom (Z)"
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  zoomed
                    ? 'border-white bg-white text-black'
                    : 'border-white/20 text-[#A6A6AB] hover:border-white/50 hover:text-white'
                }`}
              >
                {zoomed ? <ZoomOut className="h-3 w-3" /> : <ZoomIn className="h-3 w-3" />}
                <span className="hidden sm:inline">{zoomed ? '1.0×' : '2.2×'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowInfo((s) => !s)}
                title="Toggle README (I)"
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  showInfo
                    ? 'border-white/55 text-white'
                    : 'border-white/20 text-[#7B7B82] hover:text-white'
                }`}
              >
                <Info className="h-3 w-3" />
                <span className="hidden sm:inline">README</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectPlate(null)}
                aria-label="Close Lightbox"
                className="flex items-center gap-1.5 border border-white/25 px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:bg-white hover:text-black"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">CLOSE</span>
              </button>
            </div>
          </div>

          {/* Main Stage */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-4 md:px-14">
            {/* Prev / Next Arrows */}
            {plates.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous plate"
                  data-cursor="PREV"
                  className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center border border-white/15 bg-black/75 text-white/80 backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-black md:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next plate"
                  data-cursor="NEXT"
                  className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center border border-white/15 bg-black/75 text-white/80 backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-black md:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Plate Image Stage */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={plate.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24, scale: 0.97, filter: 'blur(9px)' }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  filter: 'blur(0px)',
                  transition: { duration: 0.44, ease: [0.19, 1, 0.22, 1] },
                }}
                exit={{
                  opacity: 0,
                  x: direction * -24,
                  scale: 0.97,
                  filter: 'blur(8px)',
                  transition: { duration: 0.24, ease: [0.19, 1, 0.22, 1] },
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onClick={() => {
                  if (!dragging.current) {
                    setZoomed((z) => {
                      if (z) setPan({ x: 0, y: 0 });
                      return !z;
                    });
                  }
                }}
                data-cursor={zoomed ? 'DRAG' : 'ZOOM'}
                className={`relative flex max-h-[68vh] w-full max-w-5xl items-center justify-center select-none ${
                  zoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
                }`}
              >
                <img
                  src={plate.media.sources.w2400 || plate.media.sources.w1600}
                  alt={`${plate.fig} — ${plate.title}`}
                  draggable={false}
                  style={{
                    filter: darkroomFilter,
                    transform: zoomed
                      ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(2.15)`
                      : 'translate3d(0, 0, 0) scale(1)',
                    transition: dragging.current
                      ? 'none'
                      : 'transform 0.45s cubic-bezier(0.19, 1, 0.22, 1)',
                  }}
                  className={`max-h-[66vh] w-auto max-w-full object-contain ${
                    plate.isTransparent
                      ? 'p-4 md:p-8'
                      : 'border border-white/10 bg-black'
                  }`}
                />
              </motion.div>
            </AnimatePresence>

            {/* Archival Dossier Overlay */}
            <AnimatePresence>
              {showInfo && (
                <motion.aside
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.35 } }}
                  exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
                  className="pointer-events-auto absolute bottom-3 left-4 z-20 max-w-xs border border-white/15 bg-black/88 p-4 backdrop-blur-md md:bottom-5 md:left-8 md:max-w-sm md:p-5"
                >
                  <div className="font-serif leading-snug">
                    <p className="text-xs italic text-[#A6A6AB]">{plate.fig}</p>
                    <p className="mt-0.5 text-base tracking-[0.08em] text-white uppercase">
                      {plate.title}
                    </p>
                    <p className="text-xs italic text-[#9A9AA0]">{plate.subtitle}</p>
                  </div>

                  <p className="mt-3 border-t border-white/10 pt-2.5 font-sans text-[14px] leading-[1.45] font-normal text-[#B4B4BA]">
                    {plate.statement}
                  </p>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-white/10 pt-2.5 font-mono text-[9px] tracking-[0.16em] uppercase">
                    <div>
                      <dt className="text-[#626268]">MEDIUM</dt>
                      <dd className="mt-0.5 text-[#D4D4D8]">{plate.medium}</dd>
                    </div>
                    <div>
                      <dt className="text-[#626268]">ORIGIN / YEAR</dt>
                      <dd className="mt-0.5 text-[#D4D4D8]">
                        {plate.origin} · {plate.circa}
                      </dd>
                    </div>
                  </dl>

                  {plate.blendDownload && (
                    <a
                      href={plate.blendDownload.url}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="GET"
                      className="mt-3 flex w-full items-center justify-center gap-2 border border-white/30 bg-white px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                    >
                      <Download className="h-3 w-3" />
                      <span>DOWNLOAD .BLEND ({plate.blendDownload.sizeLabel})</span>
                    </a>
                  )}

                  {(plate.pdfDownload || plate.demoDownload) && (
                    <div className="mt-3 flex flex-col gap-2">
                      {plate.pdfDownload && (
                        <a
                          href={plate.pdfDownload.url}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="GET"
                          className="flex w-full items-center justify-center gap-2 border border-white/25 bg-[#060606] px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                        >
                          <FileText className="h-3 w-3" />
                          <span>SPECIMENS PDF ({plate.pdfDownload.sizeLabel})</span>
                        </a>
                      )}
                      {plate.demoDownload && (
                        <a
                          href={plate.demoDownload.url}
                          download={plate.demoDownload.fileName}
                          data-cursor="GET"
                          className="flex w-full items-center justify-center gap-2 border border-white/30 bg-white px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                        >
                          <Download className="h-3 w-3" />
                          <span>FREE DEMO ({plate.demoDownload.sizeLabel})</span>
                        </a>
                      )}
                      {plate.purchaseUrl && (
                        <a
                          href={plate.purchaseUrl}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="GET"
                          className="flex w-full items-center justify-center gap-2 border border-white/25 bg-black px-3 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                        >
                          <span>
                            {plate.purchaseLabel?.replace(/\s*↗$/, '') || 'BUY FULL FAMILY · $10+'}
                          </span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}

                  {plate.reelId && onOpenReel && (
                    <button
                      type="button"
                      onClick={() => onOpenReel(plate.reelId!)}
                      className="mt-3 flex w-full items-center justify-center gap-2 border border-white/25 bg-[#060606] px-3 py-2 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                    >
                      <span>WATCH REEL ▶</span>
                    </button>
                  )}
                </motion.aside>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Filmstrip Scrubber */}
          <div className="relative z-20 border-t border-white/10 bg-black/85 px-4 py-2.5 backdrop-blur-md md:px-8">
            <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-2 overflow-x-auto py-1">
              {plates.map((item) => {
                const isCurrent = item.id === plate.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const targetIdx = plates.findIndex((p) => p.id === item.id);
                      setDirection(targetIdx >= activeIndex ? 1 : -1);
                      onSelectPlate(item.id);
                    }}
                    aria-label={`Jump to ${item.fig} ${item.title}`}
                    className={`relative h-11 w-11 shrink-0 overflow-hidden border transition-all duration-300 ${
                      isCurrent
                        ? 'scale-105 border-white opacity-100'
                        : 'border-white/15 opacity-45 hover:border-white/50 hover:opacity-85'
                    }`}
                  >
                    <img
                      src={item.media.sources.w480}
                      alt=""
                      className={`h-full w-full ${
                        item.isTransparent || item.fitContain
                          ? 'bg-black object-contain p-1'
                          : 'object-cover'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
