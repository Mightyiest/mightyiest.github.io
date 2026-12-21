import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CURATED_PLATES } from '../data/gallery';
import { subscribeGlobalScroll, useLenis } from '../hooks/useLenis';
import type { WorkTabId } from '../hooks/useWorkTab';
import {
  isHeroMorphSupported,
  renderHeroLiquidMorph,
} from '../utils/heroLiquidMorphEngine';
import { IMAGE_STEP_COUNT } from './DisintegrationFilterDefs';
import { GooeyMorphText } from './GooeyMorphText';

const HERO_MORPH_PHRASES = [
  'Study of Form, Code & Permanence',
  'Multimedia Art & AI-Built Systems',
  'When an Idea Is Worth Making, Build It',
] as const;

const HERO_SLIDES = [CURATED_PLATES[0], CURATED_PLATES[1]] as const;
const INITIAL_DELAY_MS = 1000;
const HOLD_DURATION_MS = 2000;
const MORPH_DURATION_MS = 1000;
const SMOKE_DIRECTION_RAD = (228 * Math.PI) / 180;

interface HeroProps {
  onOpenHeroPlate: (plateId: string) => void;
  onSelectWorkTab?: (tab: WorkTabId) => void;
  splashActive?: boolean;
  paused?: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenHeroPlate,
  onSelectWorkTab,
  splashActive = false,
  paused = false,
}) => {
  const { scrollTo, reducedMotion } = useLenis();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [morphPhase, setMorphPhase] = useState<'idle' | 'morphing' | 'handoff'>('idle');
  const canvasVisible = morphPhase !== 'idle';
  const [isHovered, setIsHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [fallbackBlurStep, setFallbackBlurStep] = useState(0);
  const [webglMorphSupported] = useState(() =>
    typeof window !== 'undefined' ? isHeroMorphSupported() : false
  );

  const activeSlide = HERO_SLIDES[activeSlideIndex] ?? HERO_SLIDES[0];

  const jumpToWorkTab = (tab: WorkTabId) => {
    if (onSelectWorkTab) {
      onSelectWorkTab(tab);
    } else {
      scrollTo('#work', -57);
    }
  };

  const sectionRef = useRef<HTMLElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const morphStageRef = useRef<HTMLDivElement>(null);
  const morphCanvasRef = useRef<HTMLCanvasElement>(null);
  const slideImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const activeSlideRef = useRef(0);
  const isMorphingRef = useRef(false);
  const hasPlayedFirstRef = useRef(false);
  const morphRafRef = useRef(0);
  const morphHandoffRafRef = useRef(0);
  const autoTimerRef = useRef<number | null>(null);
  const fallbackTimersRef = useRef<number[]>([]);
  const unmountedRef = useRef(false);

  activeSlideRef.current = activeSlideIndex;

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      if (morphRafRef.current) cancelAnimationFrame(morphRafRef.current);
      if (morphHandoffRafRef.current) cancelAnimationFrame(morphHandoffRafRef.current);
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
      for (const tid of fallbackTimersRef.current) window.clearTimeout(tid);
      fallbackTimersRef.current = [];
    };
  }, []);

  // Track document visibility so background tabs pause cleanly
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Match morph overlay canvas backing resolution to the crest stage box
  useEffect(() => {
    const stage = morphStageRef.current;
    const canvas = morphCanvasRef.current;
    if (!stage || !canvas || !webglMorphSupported) return;

    const syncSize = () => {
      if (isMorphingRef.current) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextW = Math.min(1280, Math.max(1, Math.round(rect.width * dpr)));
      const nextH = Math.min(720, Math.max(1, Math.round(rect.height * dpr)));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [webglMorphSupported]);

  // Execute a liquid-smoke transition from current crest to targetIdx
  const startMorphTo = useCallback(
    (targetIdx: number) => {
      const fromIdx = activeSlideRef.current;
      if (targetIdx === fromIdx || unmountedRef.current) return;

      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }

      if (reducedMotion) {
        setActiveSlideIndex(targetIdx);
        hasPlayedFirstRef.current = true;
        return;
      }

      if (isMorphingRef.current) return;

      const fromImg = slideImgRefs.current[fromIdx];
      const toImg = slideImgRefs.current[targetIdx];
      const canvas = morphCanvasRef.current;
      const stage = morphStageRef.current;

      const canUseWebGL =
        webglMorphSupported &&
        fromImg &&
        toImg &&
        canvas &&
        stage &&
        fromImg.complete &&
        toImg.complete &&
        fromImg.naturalWidth > 0 &&
        toImg.naturalWidth > 0;

      if (!canUseWebGL) {
        // Non-WebGL fallback: SVG smoke disintegration ramp + crossfade
        isMorphingRef.current = true;
        hasPlayedFirstRef.current = true;
        for (const tid of fallbackTimersRef.current) window.clearTimeout(tid);
        fallbackTimersRef.current = [];
        setFallbackBlurStep(4);
        const t1 = window.setTimeout(() => {
          if (unmountedRef.current) return;
          setFallbackBlurStep(9);
          setActiveSlideIndex(targetIdx);
        }, 380);
        const t2 = window.setTimeout(() => {
          if (unmountedRef.current) return;
          setFallbackBlurStep(4);
        }, 680);
        const t3 = window.setTimeout(() => {
          if (unmountedRef.current) return;
          setFallbackBlurStep(0);
          isMorphingRef.current = false;
        }, MORPH_DURATION_MS);
        fallbackTimersRef.current = [t1, t2, t3];
        return;
      }

      const stageRect = stage.getBoundingClientRect();
      const canvasAspect =
        stageRect.width > 0 && stageRect.height > 0
          ? stageRect.width / stageRect.height
          : 16 / 9;
      const aspectA = fromImg.naturalWidth / Math.max(1, fromImg.naturalHeight);
      const aspectB = toImg.naturalWidth / Math.max(1, toImg.naturalHeight);

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextW =
        stageRect.width > 0
          ? Math.min(1280, Math.max(1, Math.round(stageRect.width * dpr)))
          : 1280;
      const nextH =
        stageRect.height > 0
          ? Math.min(720, Math.max(1, Math.round(stageRect.height * dpr)))
          : 720;
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }

      const initialDrawn = renderHeroLiquidMorph(fromImg, toImg, canvas, {
        progress: 0,
        time: 0,
        directionRad: SMOKE_DIRECTION_RAD,
        canvasAspect,
        aspectA,
        aspectB,
      });

      if (!initialDrawn) {
        setActiveSlideIndex(targetIdx);
        hasPlayedFirstRef.current = true;
        return;
      }

      isMorphingRef.current = true;
      hasPlayedFirstRef.current = true;
      setMorphPhase('morphing');
      const startTime = performance.now();

      const tick = (now: number) => {
        if (unmountedRef.current) return;
        const elapsed = now - startTime;
        const rawT = Math.min(1, Math.max(0, elapsed / MORPH_DURATION_MS));
        const easedT = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

        renderHeroLiquidMorph(fromImg, toImg, canvas, {
          progress: easedT,
          time: elapsed / 1000,
          directionRad: SMOKE_DIRECTION_RAD,
          canvasAspect,
          aspectA,
          aspectB,
        });

        if (rawT < 1) {
          morphRafRef.current = requestAnimationFrame(tick);
        } else {
          morphRafRef.current = 0;
          setActiveSlideIndex(targetIdx);
          setMorphPhase('handoff');
          // Keep the exact final canvas frame on top while the new active <img> renders at opacity-100 underneath
          morphHandoffRafRef.current = requestAnimationFrame(() => {
            morphHandoffRafRef.current = requestAnimationFrame(() => {
              if (unmountedRef.current) return;
              setMorphPhase('idle');
              isMorphingRef.current = false;
            });
          });
        }
      };

      morphRafRef.current = requestAnimationFrame(tick);
    },
    [reducedMotion, webglMorphSupported]
  );

  // Auto-advance timer: 1s initial delay after splash -> ~2s sharp hold + ~1s morph (= 3s cycle)
  useEffect(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    const canAdvance =
      !splashActive &&
      !paused &&
      !reducedMotion &&
      inView &&
      !tabHidden &&
      !isHovered &&
      !canvasVisible &&
      fallbackBlurStep === 0;

    if (!canAdvance) return;

    const delayMs = hasPlayedFirstRef.current ? HOLD_DURATION_MS : INITIAL_DELAY_MS;
    autoTimerRef.current = window.setTimeout(() => {
      autoTimerRef.current = null;
      const nextIdx = (activeSlideRef.current + 1) % HERO_SLIDES.length;
      startMorphTo(nextIdx);
    }, delayMs);

    return () => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [
    splashActive,
    paused,
    reducedMotion,
    inView,
    tabHidden,
    isHovered,
    canvasVisible,
    fallbackBlurStep,
    activeSlideIndex,
    startMorphTo,
  ]);

  useEffect(() => {
    const sec = sectionRef.current;
    const emblem = emblemRef.current;
    if (!sec || !emblem) return;

    if (reducedMotion) {
      emblem.style.filter = 'none';
      emblem.style.transform = 'none';
      emblem.style.opacity = '1';
      return;
    }

    let rafId = 0;
    let isVisible = true;
    let lastFilter = '';
    let lastOpacity = '';
    let lastTransform = '';

    const update = () => {
      rafId = 0;
      if (!isVisible) return;

      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const scrollProgress = Math.max(0, Math.min(1, -rect.top / (vh * 0.85)));

      let nextFilter: string;
      let nextTransform: string;
      let nextOpacity: string;

      if (scrollProgress <= 0.02) {
        nextFilter = 'none';
        nextTransform = 'none';
        nextOpacity = '1';
      } else {
        const step = Math.min(
          IMAGE_STEP_COUNT,
          Math.max(1, Math.ceil(scrollProgress * IMAGE_STEP_COUNT))
        );
        nextFilter = `url(#disintegrate-${step})`;
        const ty = -scrollProgress * 24;
        const scale = 1 + scrollProgress * 0.04;
        const opacity = 1 - scrollProgress * 0.82;
        nextTransform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        nextOpacity = opacity.toFixed(3);
      }

      if (lastFilter !== nextFilter) {
        emblem.style.filter = nextFilter;
        lastFilter = nextFilter;
      }
      if (lastTransform !== nextTransform) {
        emblem.style.transform = nextTransform;
        lastTransform = nextTransform;
      }
      if (lastOpacity !== nextOpacity) {
        emblem.style.opacity = nextOpacity;
        lastOpacity = nextOpacity;
      }
    };

    const scheduleUpdate = () => {
      if (!isVisible || rafId) return;
      rafId = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          setInView(isVisible);
          if (isVisible) {
            scheduleUpdate();
          } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );

    observer.observe(sec);
    const unsubscribeScroll = subscribeGlobalScroll(scheduleUpdate);
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    scheduleUpdate();

    return () => {
      observer.disconnect();
      unsubscribeScroll();
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section
      id="sanctuary"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-black px-5 pt-20 pb-6 md:px-12 md:pt-20 md:pb-7"
    >
      {/* Top Specimen Header Rule */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.22em] text-[#7B7B82] uppercase sm:tracking-[0.26em]">
        <span>NEIL ALBERT GERMIO · MIGHTIEST</span>
        <span className="hidden sm:inline">
          MULTIMEDIA ARTIST · PRODUCT BUILDER · 2026
        </span>
      </div>

      {/* Centerpiece: Frameless 32-Bit Brushed Chrome Crest Liquid-Smoke Slideshow */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4">
        <div
          ref={emblemRef}
          onClick={() => onOpenHeroPlate(activeSlide.id)}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setIsHovered(true);
          }}
          onPointerLeave={() => setIsHovered(false)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenHeroPlate(activeSlide.id);
            }
          }}
          data-cursor="INSPECT"
          data-hero-slide={activeSlide.id}
          data-hero-morph={morphPhase !== 'idle' || fallbackBlurStep > 0 ? 'active' : 'rest'}
          aria-label={`Inspect ${activeSlide.title} in Lightbox`}
          className="group relative aspect-[16/9] w-[min(95vw,calc(62vh*16/9),1380px)] cursor-pointer select-none focus:outline-none"
          style={{ willChange: 'transform, opacity, filter' }}
        >
          <div
            ref={morphStageRef}
            className="relative h-full w-full drop-shadow-[0_14px_42px_rgba(255,255,255,0.08)] transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.015]"
          >
            {/* Pre-mounted source images (inactive kept at opacity-0 so WebGL textures stay decoded and zero-pop) */}
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlideIndex;
              return (
                <img
                  key={slide.id}
                  ref={(el) => {
                    slideImgRefs.current[idx] = el;
                  }}
                  src={slide.media.sources.w1600}
                  srcSet={`${slide.media.sources.w480} 480w, ${slide.media.sources.w960} 960w, ${slide.media.sources.w1600} 1600w${
                    slide.media.sources.w2400 ? `, ${slide.media.sources.w2400} 2400w` : ''
                  }`}
                  sizes="(max-width: 640px) 95vw, 90vw"
                  width={slide.media.width}
                  height={slide.media.height}
                  alt={
                    idx === 0
                      ? 'MIGHTIEST — Brushed Chrome Gothic Crest'
                      : `${slide.title} — ${slide.subtitle}`
                  }
                  fetchPriority={idx === 0 ? 'high' : 'low'}
                  loading="eager"
                  decoding="sync"
                  style={
                    fallbackBlurStep > 0 && isActive
                      ? { filter: `url(#disintegrate-${fallbackBlurStep})` }
                      : undefined
                  }
                  className={`absolute inset-0 h-full w-full object-contain ${
                    webglMorphSupported ? '' : 'transition-opacity duration-300 '
                  }${
                    isActive && morphPhase !== 'morphing'
                      ? 'opacity-100'
                      : 'pointer-events-none opacity-0'
                  }`}
                />
              );
            })}

            {/* Alpha-Masked Specular Sheen — illuminates only the active crest metal */}
            <div
              key={activeSlide.id}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-20 overflow-hidden transition-opacity duration-200 ${
                morphPhase === 'idle' && fallbackBlurStep === 0 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                maskImage: `url(${activeSlide.media.sources.w1600})`,
                WebkitMaskImage: `url(${activeSlide.media.sources.w1600})`,
                maskSize: 'contain',
                WebkitMaskSize: 'contain',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
              }}
            >
              <div
                className="masked-sheen-bar h-full w-[40%]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.48) 50%, rgba(255,255,255,0.08) 62%, transparent 100%)',
                }}
              />
            </div>

            {/* Premultiplied-alpha WebGL Liquid-Smoke Morph Overlay */}
            {webglMorphSupported && (
              <canvas
                ref={morphCanvasRef}
                aria-hidden="true"
                style={{ willChange: 'opacity' }}
                className={`pointer-events-none absolute inset-0 z-10 h-full w-full ${
                  canvasVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </div>

        {/* Minimal clickable 01 / 02 slide ticks */}
        <div
          className="mt-3 flex items-center gap-4"
          role="tablist"
          aria-label="Hero centerpiece artwork"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlideIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${slide.title}`}
                onClick={() => startMorphTo(idx)}
                data-cursor="VIEW"
                className="group/tick flex items-center gap-2 py-1 font-mono text-[9px] tracking-[0.22em] uppercase focus:outline-none"
              >
                <span
                  className={`tabular-nums transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#626268] group-hover/tick:text-[#A6A6AB]'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span
                  className={`block transition-all duration-300 ${
                    isActive
                      ? 'h-[2px] w-8 bg-white'
                      : 'h-[1px] w-5 bg-white/25 group-hover/tick:bg-white/60'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <GooeyMorphText
          phrases={HERO_MORPH_PHRASES}
          className="mt-3 text-center font-serif text-sm tracking-[0.14em] text-[#8E8E93] italic sm:tracking-[0.18em] md:text-base"
        />
      </div>

      {/* Bottom Archival Caption + Navigation CTAs */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-end">
        <div className="font-serif leading-snug text-[#EAEAE6]">
          <p
            key={activeSlide.id}
            className="text-sm tracking-[0.12em] text-white uppercase transition-opacity duration-500"
          >
            {activeSlide.title}
          </p>
          <p className="mt-0.5 text-xs italic text-[#8E8E93]">
            {activeSlide.subtitle} · 2026
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:w-auto sm:justify-end sm:gap-2.5">
          <button
            type="button"
            onClick={() => jumpToWorkTab('featured')}
            data-cursor="WORK"
            className="border border-white/35 bg-white px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white sm:px-4 sm:tracking-[0.22em]"
          >
            EXPLORE WORK
          </button>

          <button
            type="button"
            onClick={() => jumpToWorkTab('software')}
            data-cursor="WORK"
            className="border border-white/25 px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black sm:px-3.5 sm:tracking-[0.2em]"
          >
            SOFTWARE
          </button>

          <button
            type="button"
            onClick={() => jumpToWorkTab('typeface')}
            data-cursor="TYPE"
            className="border border-white/25 px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black sm:px-3.5 sm:tracking-[0.2em]"
          >
            TYPEFACE
          </button>

          <button
            type="button"
            onClick={() => jumpToWorkTab('motion')}
            data-cursor="PLAY"
            className="border border-white/25 px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black sm:px-3.5 sm:tracking-[0.2em]"
          >
            MOTION &amp; AI
          </button>

          <button
            type="button"
            onClick={() => jumpToWorkTab('featured')}
            aria-label="Scroll to Selected Work"
            className="group hidden items-center gap-3 pl-1 font-mono text-[10px] tracking-[0.24em] text-[#8E8E93] uppercase transition-colors hover:text-white lg:flex"
          >
            <span>SCROLL</span>
            <span className="relative block h-8 w-[1px] overflow-hidden bg-white/15">
              <span className="absolute top-0 left-0 h-3 w-full animate-bounce bg-white" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
