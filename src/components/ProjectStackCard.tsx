import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Download, FileText, Layers, Play } from 'lucide-react';
import type { ProjectStack } from '../data/gallery';
import { useFloatingPreview } from '../context/FloatingPreviewContext';
import {
  buildPlateSrcSet,
  getPlateShortLabel,
  preloadHighRes,
  shouldBloomColor,
} from '../utils/plateMedia';
import { SufferTypeTester } from './SufferTypeTester';

interface ProjectStackCardProps {
  stack: ProjectStack;
  variant: 'sheet' | 'specimen' | 'wide';
  priority?: boolean;
  reducedMotion?: boolean;
  onOpenPlate: (plateId: string, stackId?: string) => void;
}

const FAN_TRANSFORMS_REST = [
  'translate-x-0 -translate-y-1.5 scale-[0.96] rotate-0 opacity-55',
  'translate-x-0 -translate-y-3 scale-[0.92] rotate-0 opacity-30',
  'translate-x-0 -translate-y-3 scale-[0.90] rotate-0 opacity-0',
] as const;

const FAN_TRANSFORMS_HOVER = [
  '-translate-x-4 sm:-translate-x-6 -translate-y-3 scale-[0.95] -rotate-[6deg] opacity-95',
  'translate-x-4 sm:translate-x-6 -translate-y-3 scale-[0.95] rotate-[6deg] opacity-95',
  'translate-x-0 -translate-y-6 scale-[0.93] rotate-[1.5deg] opacity-90',
] as const;

const WIDE_CARD_REST_ROTATION = [-5, -2.5, 0, 2.5, 5] as const;
const WIDE_CARD_REST_Y = [10, 4, 0, 4, 10] as const;

export const ProjectStackCard: React.FC<ProjectStackCardProps> = ({
  stack,
  variant,
  priority = false,
  reducedMotion = false,
  onOpenPlate,
}) => {
  const [hovered, setHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();
  const purchasePreview = stack.coverPlate.purchasePreview;

  useEffect(() => {
    if (variant !== 'wide' || !purchasePreview || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768) return;
    const preloaded: HTMLImageElement[] = [];
    for (const slide of purchasePreview.slides) {
      const img = new Image();
      img.decoding = 'async';
      img.src = slide.imageUrl;
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, [variant, purchasePreview]);

  const safeIndex = Math.min(activeIndex, Math.max(0, stack.plates.length - 1));
  const activePlate = stack.plates[safeIndex] ?? stack.coverPlate;

  const handleEnterStack = () => {
    setHovered(true);
    preloadHighRes(activePlate);
  };

  const handleLeaveStack = () => {
    setHovered(false);
    setActiveIndex(0);
  };

  // Featured Wide Showcase Deck (02 · 3D PRODUCT · KolaShots)
  if (variant === 'wide') {
    return (
      <div
        role="group"
        aria-label={`${stack.title} series (${stack.plates.length} samples)`}
        onMouseEnter={handleEnterStack}
        onMouseLeave={handleLeaveStack}
        className="group/wide relative border border-white/15 bg-[#040404] p-5 transition-colors duration-500 hover:border-white/35 sm:p-7 md:p-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Editorial Copy Rail */}
          <div className="lg:col-span-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase">
              <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-2 py-0.5 text-white">
                <Layers className="h-3 w-3" />
                <span>{String(stack.plates.length).padStart(2, '0')} SAMPLES</span>
              </span>
              <span>·</span>
              <span className="tabular-nums">
                {hovered
                  ? `${String(safeIndex + 1).padStart(2, '0')} / ${String(stack.plates.length).padStart(2, '0')}`
                  : stack.circa}
              </span>
            </div>

            <h3 className="mt-4 font-serif text-2xl tracking-[0.06em] text-white uppercase sm:text-3xl">
              {stack.title}
            </h3>

            <p className="mt-1 truncate font-serif text-sm italic text-[#A6A6AB]">
              {hovered ? activePlate.title : stack.subtitle}
            </p>

            <p className="mt-4 line-clamp-3 min-h-[4.5em] font-sans text-[15px] leading-[1.5] text-[#8E8E93]">
              {activePlate.statement}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenPlate(activePlate.id, stack.id)}
                data-cursor="VIEW"
                className="border border-white/30 bg-white px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
              >
                INSPECT SERIES ↗
              </button>
              {stack.coverPlate.pdfDownload && (
                <a
                  href={stack.coverPlate.pdfDownload.url}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="GET"
                  title={`Open ${stack.coverPlate.pdfDownload.fileName} (${stack.coverPlate.pdfDownload.sizeLabel})`}
                  aria-label={`Open ${stack.coverPlate.pdfDownload.fileName} (${stack.coverPlate.pdfDownload.sizeLabel})`}
                  className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <FileText className="h-3 w-3" />
                  <span>SPECIMENS PDF</span>
                </a>
              )}
              {stack.coverPlate.demoDownload && (
                <a
                  href={stack.coverPlate.demoDownload.url}
                  download={stack.coverPlate.demoDownload.fileName}
                  data-cursor="GET"
                  title={`Download ${stack.coverPlate.demoDownload.fileName} (${stack.coverPlate.demoDownload.sizeLabel})`}
                  aria-label={`Download ${stack.coverPlate.demoDownload.fileName} (${stack.coverPlate.demoDownload.sizeLabel})`}
                  className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <Download className="h-3 w-3" />
                  <span>FREE DEMO (.ZIP)</span>
                </a>
              )}
              {stack.coverPlate.purchaseUrl && (
                <a
                  href={stack.coverPlate.purchaseUrl}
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
                  className="inline-flex items-center gap-1.5 border border-white/30 bg-white px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                >
                  <span>BUY ON GUMROAD</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
              {stack.id !== 'stack-suffer-typeface' && (
                <span className="font-mono text-[9px] tracking-[0.2em] text-[#626268] uppercase">
                  HOVER DECK TO FAN SAMPLES
                </span>
              )}
            </div>
          </div>

          {/* Horizontal Interactive Fanned Spread */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 gap-3 sm:hidden">
              {stack.plates.map((plate, idx) => (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => onOpenPlate(plate.id, stack.id)}
                  onMouseEnter={() => {
                    setActiveIndex(idx);
                    preloadHighRes(plate);
                  }}
                  data-cursor="VIEW"
                  className="group/card border border-white/15 bg-black p-2 text-left transition-colors hover:border-white/50"
                >
                  <div
                    className={`relative aspect-[3/4] w-full overflow-hidden ${
                      plate.fitContain && !plate.isTransparent ? 'bg-black' : 'bg-[#060606]'
                    }`}
                  >
                    <img
                      src={plate.media.sources.w480}
                      alt={plate.title}
                      loading={priority && idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      className={`absolute inset-0 h-full w-full ${
                        plate.isTransparent || plate.fitContain
                          ? 'object-contain p-1.5'
                          : 'object-cover'
                      } ${
                        shouldBloomColor(plate)
                          ? 'grayscale contrast-[1.06] transition-[filter,transform] duration-500 group-hover/card:scale-105 group-hover/card:grayscale-0 group-hover/card:contrast-100'
                          : ''
                      }`}
                    />
                  </div>
                  <p className="mt-2 truncate font-mono text-[9px] tracking-[0.16em] text-[#D4D4D8] uppercase">
                    {getPlateShortLabel(plate)}
                  </p>
                </button>
              ))}
            </div>

            <div className="hidden min-h-[300px] items-center justify-center py-6 sm:flex md:min-h-[340px]">
              <div className="flex w-full items-center justify-center">
                {stack.plates.map((plate, idx) => {
                  const isFocused = hovered && safeIndex === idx;
                  const rot =
                    reducedMotion
                      ? 0
                      : isFocused
                      ? 0
                      : hovered
                      ? (idx - (stack.plates.length - 1) / 2) * 3.2
                      : WIDE_CARD_REST_ROTATION[idx % WIDE_CARD_REST_ROTATION.length];
                  const liftY =
                    reducedMotion
                      ? 0
                      : isFocused
                      ? -18
                      : hovered
                      ? Math.abs(idx - (stack.plates.length - 1) / 2) * 3
                      : WIDE_CARD_REST_Y[idx % WIDE_CARD_REST_Y.length];
                  const overlapMargin = idx === 0 ? 0 : hovered ? -18 : -44;

                  return (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => onOpenPlate(plate.id, stack.id)}
                      onMouseEnter={() => {
                        setActiveIndex(idx);
                        preloadHighRes(plate);
                      }}
                      onFocus={() => {
                        setHovered(true);
                        setActiveIndex(idx);
                        preloadHighRes(plate);
                      }}
                      data-cursor="VIEW"
                      aria-label={`Open ${plate.title}`}
                      style={{
                        marginLeft: `${overlapMargin}px`,
                        transform: `translate3d(0, ${liftY}px, 0) rotate(${rot}deg) scale(${
                          isFocused ? 1.07 : 1
                        })`,
                        zIndex: isFocused ? 30 : 10 + idx,
                      }}
                      className={`group/deck relative w-36 shrink-0 border bg-black p-1.5 text-left transition-[transform,margin,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] md:w-40 xl:w-44 ${
                        isFocused
                          ? 'border-white/75 shadow-[0_18px_40px_rgba(0,0,0,0.9)]'
                          : 'border-white/20 shadow-[0_10px_28px_rgba(0,0,0,0.85)]'
                      }`}
                    >
                      <div
                        className={`relative aspect-[3/4] w-full overflow-hidden ${
                          plate.fitContain && !plate.isTransparent ? 'bg-black' : 'bg-[#060606]'
                        }`}
                      >
                        <img
                          src={plate.media.sources.w480}
                          srcSet={buildPlateSrcSet(plate.media.sources)}
                          sizes="(max-width: 1280px) 160px, 190px"
                          alt={plate.title}
                          loading={priority && idx < 3 ? 'eager' : 'lazy'}
                          decoding="async"
                          className={`absolute inset-0 h-full w-full transition-[filter,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                            plate.isTransparent || plate.fitContain
                              ? 'object-contain p-1.5'
                              : 'object-cover'
                          } ${
                            shouldBloomColor(plate)
                              ? hovered || isFocused
                                ? 'grayscale-0 contrast-100'
                                : 'grayscale contrast-[1.06]'
                              : ''
                          }`}
                        />
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5 font-mono text-[8px] tracking-[0.16em] uppercase">
                        <span
                          className={`truncate transition-colors ${
                            isFocused ? 'text-white' : 'text-[#8E8E93]'
                          }`}
                        >
                          {getPlateShortLabel(plate)}
                        </span>
                        <span className="shrink-0 text-[#626268] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {stack.id === 'stack-suffer-typeface' && (
          <SufferTypeTester
            purchaseUrl={stack.coverPlate.purchaseUrl}
            purchaseLabel={stack.coverPlate.purchaseLabel}
            purchasePreview={stack.coverPlate.purchasePreview}
          />
        )}
      </div>
    );
  }

  // SPECIMEN Singleton Card
  if (variant === 'specimen' && !stack.isStack) {
    const plate = stack.coverPlate;
    const rawRatio = plate.media.aspectRatio || plate.media.width / plate.media.height || 1;
    const displayRatio = Math.max(rawRatio, plate.specimenSpan === 'col-12' ? 2.1 : 1.05);

    return (
      <div className="group block w-full text-left">
        <button
          type="button"
          onClick={() => onOpenPlate(plate.id)}
          onMouseEnter={() => preloadHighRes(plate)}
          onFocus={() => preloadHighRes(plate)}
          data-cursor="VIEW"
          aria-label={`Inspect ${plate.title}`}
          className="block w-full text-left focus:outline-none"
        >
          <div
            className="corner-brackets relative w-full overflow-hidden border border-white/10 bg-[#050505] transition-colors duration-500 group-hover:border-white/35"
            style={{ aspectRatio: String(displayRatio) }}
          >
            <img
              src={plate.media.sources.w960 || plate.media.sources.w1600}
              srcSet={buildPlateSrcSet(plate.media.sources, true)}
              sizes={
                plate.specimenSpan === 'col-12'
                  ? '(max-width: 1024px) 94vw, 1360px'
                  : '(max-width: 768px) 94vw, (max-width: 1280px) 48vw, 680px'
              }
              alt={plate.title}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 h-full w-full transition-[transform,filter] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] ${
                plate.isTransparent || plate.fitContain
                  ? 'object-contain p-4 sm:p-8'
                  : 'object-cover object-top'
              } ${
                shouldBloomColor(plate)
                  ? 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'
                  : ''
              }`}
            />
          </div>
        </button>

        <div className="mt-3.5 flex items-start justify-between gap-4 border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={() => onOpenPlate(plate.id)}
            onMouseEnter={() => preloadHighRes(plate)}
            onFocus={() => preloadHighRes(plate)}
            data-cursor="VIEW"
            className="min-w-0 text-left font-serif leading-snug focus:outline-none"
          >
            <p className="text-sm tracking-[0.09em] text-white uppercase">{plate.title}</p>
            <p className="mt-0.5 text-xs italic text-[#7B7B82]">{plate.subtitle}</p>
          </button>
          <div className="shrink-0 text-right font-mono text-[10px] tracking-[0.2em] text-[#626268] uppercase">
            <p>{plate.series}</p>
            {plate.reelId && <p className="mt-1 text-[#A6A6AB]">REEL ▶</p>}
            {plate.blendDownload && (
              <a
                href={plate.blendDownload.url}
                target="_blank"
                rel="noreferrer"
                data-cursor="GET"
                title={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
                aria-label={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
                className="mt-1.5 inline-flex items-center gap-1.5 border border-white/25 bg-black px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                <Download className="h-2.5 w-2.5" />
                <span>.BLEND · {plate.blendDownload.sizeLabel}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  // SHEET Singleton Card
  if (variant === 'sheet' && !stack.isStack) {
    const plate = stack.coverPlate;
    return (
      <div className="group relative flex h-full w-full flex-col justify-between bg-black p-3 pt-4 text-left transition-colors hover:bg-[#080808] sm:p-4 sm:pt-5">
        <button
          type="button"
          onClick={() => onOpenPlate(plate.id)}
          onMouseEnter={() => preloadHighRes(plate)}
          onFocus={() => preloadHighRes(plate)}
          data-cursor="VIEW"
          aria-label={`Inspect ${plate.title}`}
          className="block w-full text-left focus:outline-none"
        >
          <div className="relative aspect-square w-full overflow-hidden border border-white/10 bg-[#040404] transition-colors duration-500 group-hover:border-white/35">
            <img
              src={plate.media.sources.w480}
              srcSet={buildPlateSrcSet(plate.media.sources)}
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 320px"
              alt={plate.title}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 h-full w-full transition-[transform,filter] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-105 ${
                plate.isTransparent || plate.fitContain
                  ? 'object-contain p-3'
                  : 'object-cover object-top'
              } ${
                shouldBloomColor(plate)
                  ? 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'
                  : ''
              }`}
            />
          </div>
        </button>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenPlate(plate.id)}
            onMouseEnter={() => preloadHighRes(plate)}
            onFocus={() => preloadHighRes(plate)}
            data-cursor="VIEW"
            className="min-w-0 truncate text-left font-serif text-xs tracking-[0.08em] text-[#E5E5E5] uppercase focus:outline-none"
          >
            {plate.title}
          </button>
          {plate.blendDownload ? (
            <a
              href={plate.blendDownload.url}
              target="_blank"
              rel="noreferrer"
              data-cursor="GET"
              title={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
              aria-label={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
              className="inline-flex shrink-0 items-center gap-1 border border-white/25 bg-black px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
            >
              <Download className="h-2.5 w-2.5" />
              <span>.BLEND</span>
            </a>
          ) : (
            <span className="shrink-0 font-mono text-[9px] text-[#626268]">{plate.circa}</span>
          )}
        </div>
      </div>
    );
  }

  // Multi-sample Interactive Splayed Card Stack (SHEET & SPECIMEN)
  const rearCount = Math.min(3, stack.plates.length - 1);
  const rearPlates = Array.from({ length: rearCount }, (_, offset) => {
    const idx = (safeIndex + offset + 1) % stack.plates.length;
    return { plate: stack.plates[idx], idx, offset };
  });

  const isSheet = variant === 'sheet';
  const coverRatio =
    stack.coverPlate.media.aspectRatio ||
    stack.coverPlate.media.width / stack.coverPlate.media.height ||
    1;
  const specimenRatio = Math.max(coverRatio, 1.05);

  return (
    <div
      role="group"
      aria-label={`${stack.title} (${stack.plates.length} samples)`}
      onMouseEnter={handleEnterStack}
      onMouseLeave={handleLeaveStack}
      className={`group/stack relative flex h-full w-full flex-col justify-between transition-colors ${
        isSheet ? 'bg-black p-3 pt-4 hover:bg-[#080808] sm:p-4 sm:pt-5' : ''
      }`}
    >
      {/* Interactive Splayed Card Stage */}
      <div
        className={`relative w-full shrink-0 ${isSheet ? 'aspect-square' : ''}`}
        style={isSheet ? undefined : { aspectRatio: String(specimenRatio) }}
      >
        {/* Backing Preview Cards (stacked edges at rest, splayed fan on hover) */}
        {rearPlates.map(({ plate: rearPlate, idx, offset }) => {
          const restClass = FAN_TRANSFORMS_REST[offset] ?? FAN_TRANSFORMS_REST[2];
          const hoverClass = FAN_TRANSFORMS_HOVER[offset] ?? FAN_TRANSFORMS_HOVER[2];
          const fanClass =
            hovered && !reducedMotion ? hoverClass : restClass;

          return (
            <button
              key={rearPlate.id}
              type="button"
              tabIndex={hovered ? 0 : -1}
              onClick={() => onOpenPlate(rearPlate.id, stack.id)}
              onMouseEnter={() => preloadHighRes(rearPlate)}
              data-cursor="VIEW"
              aria-label={`Open sample ${idx + 1}: ${rearPlate.title}`}
              className={`absolute inset-0 overflow-hidden border border-white/20 bg-[#070707] shadow-[0_12px_30px_rgba(0,0,0,0.85)] transition-[transform,opacity,border-color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:z-20 hover:border-white/75 focus:outline-none ${fanClass}`}
              style={{ zIndex: 3 - offset }}
            >
              <img
                src={rearPlate.media.sources.w480}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full ${
                  rearPlate.isTransparent || rearPlate.fitContain
                    ? 'object-contain p-3'
                    : 'object-cover object-top'
                } ${
                  shouldBloomColor(rearPlate) && hovered
                    ? 'grayscale-0 contrast-100'
                    : 'grayscale contrast-[1.06]'
                }`}
              />
            </button>
          );
        })}

        {/* Active Front Cover Plate */}
        <button
          type="button"
          onClick={() => onOpenPlate(activePlate.id, stack.id)}
          onFocus={() => {
            setHovered(true);
            preloadHighRes(activePlate);
          }}
          data-cursor="VIEW"
          aria-label={`Inspect ${stack.title}: ${activePlate.title} (${safeIndex + 1} of ${stack.plates.length})`}
          className={`absolute inset-0 z-10 block h-full w-full overflow-hidden border bg-[#050505] text-left transition-[border-color,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] focus:outline-none ${
            !isSheet ? 'corner-brackets' : ''
          } ${hovered ? 'border-white/55' : 'border-white/15'}`}
        >
          <img
            src={
              isSheet
                ? activePlate.media.sources.w480
                : activePlate.media.sources.w960 || activePlate.media.sources.w1600
            }
            srcSet={buildPlateSrcSet(activePlate.media.sources, !isSheet)}
            sizes={
              isSheet
                ? '(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 320px'
                : '(max-width: 768px) 94vw, (max-width: 1280px) 48vw, 680px'
            }
            alt={activePlate.title}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 h-full w-full transition-[transform,filter] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
              hovered && !reducedMotion ? 'scale-[1.03]' : 'scale-100'
            } ${
              activePlate.isTransparent || activePlate.fitContain
                ? 'object-contain p-3 sm:p-5'
                : 'object-cover object-top'
            } ${
              shouldBloomColor(activePlate)
                ? hovered
                  ? 'grayscale-0 contrast-100'
                  : 'grayscale contrast-[1.06]'
                : ''
            }`}
          />
        </button>

        {/* Top-Right Stack Count Badge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 z-20 flex items-center gap-1 border border-white/30 bg-black/88 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-white uppercase backdrop-blur-sm"
        >
          <Layers className="h-2.5 w-2.5 text-[#A6A6AB]" />
          <span className="tabular-nums">
            {hovered
              ? `${String(safeIndex + 1).padStart(2, '0')} / ${String(stack.plates.length).padStart(2, '0')}`
              : `${String(stack.plates.length).padStart(2, '0')} SAMPLES`}
          </span>
        </div>

        {/* Linked Reel Indicator (when not overlapped by count badge) */}
        {activePlate.reelId && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 z-20 flex items-center gap-1 border border-white/25 bg-black/85 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.18em] text-[#D4D4D8] uppercase"
          >
            <Play className="h-2 w-2 fill-current" />
            <span>REEL</span>
          </div>
        )}

        {/* Active Sample Readout + Hover Scrub Ticks */}
        <div
          className={`absolute right-0 bottom-0 left-0 z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-2 pt-5 pb-2 transition-opacity duration-300 ${
            hovered ? 'opacity-100' : 'pointer-events-none opacity-0 group-focus-within/stack:opacity-100'
          }`}
        >
          <p className="mb-1.5 truncate font-mono text-[8px] tracking-[0.18em] text-[#D4D4D8] uppercase">
            {getPlateShortLabel(activePlate)}
          </p>

          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${stack.plates.length}, minmax(0, 1fr))`,
            }}
          >
            {stack.plates.map((samplePlate, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={samplePlate.id}
                  type="button"
                  onClick={() => onOpenPlate(samplePlate.id, stack.id)}
                  onMouseEnter={() => {
                    setActiveIndex(idx);
                    preloadHighRes(samplePlate);
                  }}
                  onFocus={() => {
                    setHovered(true);
                    setActiveIndex(idx);
                    preloadHighRes(samplePlate);
                  }}
                  data-cursor="VIEW"
                  aria-label={`Preview ${samplePlate.title}`}
                  className="group/tick py-2.5 focus:outline-none"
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

      {/* Caption Row */}
      {isSheet ? (
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-serif text-xs tracking-[0.08em] text-[#E5E5E5] uppercase">
              {stack.title}
            </p>
            <div className="flex min-w-0 items-baseline gap-1.5">
              <p className="truncate font-serif text-[11px] italic text-[#7B7B82]">
                {hovered ? getPlateShortLabel(activePlate) : stack.subtitle}
              </p>
              <span className="shrink-0 font-mono text-[8px] tracking-[0.14em] text-[#A6A6AB] uppercase sm:hidden">
                · TAP TO BROWSE
              </span>
            </div>
          </div>
          <span className="shrink-0 font-mono text-[9px] text-[#626268] tabular-nums">
            {stack.circa}
          </span>
        </div>
      ) : (
        <div className="mt-3.5 flex items-start justify-between gap-4 border-t border-white/10 pt-2.5">
          <div className="min-w-0 font-serif leading-snug">
            <p className="truncate text-sm tracking-[0.09em] text-white uppercase">{stack.title}</p>
            <p className="mt-0.5 truncate text-xs italic text-[#7B7B82]">
              {hovered ? activePlate.title : stack.subtitle}
            </p>
          </div>
          <div className="shrink-0 text-right font-mono text-[10px] tracking-[0.2em] text-[#626268] uppercase">
            <p>{stack.series}</p>
            <p className="mt-1 text-[#A6A6AB]">
              {stack.plates.length} SAMPLES
              <span className="sm:hidden"> · TAP TO BROWSE</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
