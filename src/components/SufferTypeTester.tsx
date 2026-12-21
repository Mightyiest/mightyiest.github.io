import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  useFloatingPreview,
  type WebPreviewPayload,
} from '../context/FloatingPreviewContext';

interface SufferTypeTesterProps {
  purchaseUrl?: string;
  purchaseLabel?: string;
  purchasePreview?: WebPreviewPayload;
}

type LigatureMode = 'compact' | 'long';

const DEFAULT_SAMPLE = 'Love suffers long, love never fails.';

export const SufferTypeTester: React.FC<SufferTypeTesterProps> = ({
  purchaseUrl,
  purchaseLabel,
  purchasePreview,
}) => {
  const [text, setText] = useState(DEFAULT_SAMPLE);
  const [ligatureMode, setLigatureMode] = useState<LigatureMode>('compact');
  const [fontSize, setFontSize] = useState(44);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { showPreview, movePreview, hidePreview, clearPreview } = useFloatingPreview();

  const syncHeight = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    syncHeight();
  }, [text, fontSize, ligatureMode]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;

    const handleResize = () => syncHeight();
    window.addEventListener('resize', handleResize);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(syncHeight);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!purchasePreview || typeof window === 'undefined') return;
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
  }, [purchasePreview]);

  const featureSettings =
    ligatureMode === 'long'
      ? '"kern" 1, "dlig" 1, "ss01" 1'
      : '"kern" 1, "liga" 1, "dlig" 0, "ss01" 0';

  return (
    <div className="mt-6 border-t border-white/10 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
            LIVE SPECIMEN · DEMO ITALIC
          </span>

          <div
            className="flex items-center border border-white/15 bg-black"
            role="group"
            aria-label="ff ligature style"
          >
            <button
              type="button"
              aria-pressed={ligatureMode === 'compact'}
              data-feature="liga"
              onClick={() => setLigatureMode('compact')}
              className={`px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] transition-colors ${
                ligatureMode === 'compact'
                  ? 'bg-white text-black'
                  : 'text-[#8E8E93] hover:text-white'
              }`}
            >
              <span className="uppercase">Compact</span> <span className="normal-case">ff</span>
            </button>
            <button
              type="button"
              aria-pressed={ligatureMode === 'long'}
              data-feature="ss01"
              onClick={() => setLigatureMode('long')}
              className={`border-l border-white/15 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] transition-colors ${
                ligatureMode === 'long'
                  ? 'bg-white text-black'
                  : 'text-[#8E8E93] hover:text-white'
              }`}
            >
              <span className="uppercase">Double-long</span> <span className="normal-case">ff</span>
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 font-mono text-[9px] tracking-[0.2em] text-[#8E8E93] uppercase">
          <span>SIZE</span>
          <input
            type="range"
            min={28}
            max={72}
            step={1}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            aria-label="Type specimen font size"
            className="darkroom-slider w-24 sm:w-32"
          />
          <span className="w-10 text-right text-[#D4D4D8] tabular-nums">{fontSize}PX</span>
        </label>
      </div>

      <div className="mt-4 border border-white/12 bg-black transition-colors focus-within:border-white/40">
        <textarea
          ref={inputRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          aria-label="Editable Suffer Demo italic type specimen"
          placeholder="Type specimen text..."
          style={{
            fontFamily: "'Suffer Demo', serif",
            fontStyle: 'italic',
            fontWeight: 400,
            fontSize: `${fontSize}px`,
            lineHeight: 1.42,
            padding: '0.32em 0.45em 0.36em 0.45em',
            boxSizing: 'border-box',
            fontFeatureSettings: featureSettings,
            fontVariantLigatures:
              ligatureMode === 'long'
                ? 'common-ligatures discretionary-ligatures'
                : 'common-ligatures',
          }}
          className="block w-full resize-none overflow-hidden bg-black text-[#F5F5F5] placeholder:text-[#4B4B50] focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[9px] tracking-[0.2em] text-[#626268] uppercase">
          A–Z · <span className="normal-case">a–z</span> · 30 SYMBOLS · NO DIGITS · DEMO ITALIC
        </p>

        {purchaseUrl ? (
          <a
            href={purchaseUrl}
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
            className="border border-white/30 bg-white px-3 py-1.5 font-mono text-[9px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
          >
            {purchaseLabel || 'BUY FULL FAMILY · $10+ ↗'}
          </a>
        ) : (
          <a
            href="#inquire"
            data-cursor="VIEW"
            className="border border-white/20 bg-black px-3 py-1.5 font-mono text-[9px] tracking-[0.2em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:text-white"
          >
            FULL 8-STYLE + VARIABLE · INQUIRE ↗
          </a>
        )}
      </div>
    </div>
  );
};
