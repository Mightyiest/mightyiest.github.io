import { useCallback, useEffect, useState } from 'react';

export type WorkTabId = 'featured' | 'software' | 'motion' | 'typeface' | 'archive';

const PLATE_HASH_PREFIX = '#plate/';

export function parseWorkTabHash(hash?: string): WorkTabId | null {
  const raw = (hash ?? (typeof window !== 'undefined' ? window.location.hash : ''))
    .trim()
    .toLowerCase();

  if (!raw || raw.startsWith(PLATE_HASH_PREFIX)) return null;

  switch (raw) {
    case '#work':
    case '#work/featured':
      return 'featured';
    case '#work/software':
    case '#engineering':
      return 'software';
    case '#work/motion':
    case '#motion':
    case '#reels':
      return 'motion';
    case '#work/typeface':
    case '#typeface':
    case '#suffer':
      return 'typeface';
    case '#work/archive':
    case '#archive':
      return 'archive';
    default:
      return null;
  }
}

export function useWorkTab() {
  const [activeTab, setActiveTab] = useState<WorkTabId>(() => {
    if (typeof window === 'undefined') return 'featured';
    return parseWorkTabHash(window.location.hash) ?? 'featured';
  });

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseWorkTabHash(window.location.hash);
      if (parsed) {
        setActiveTab(parsed);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectWorkTab = useCallback((tab: WorkTabId, scrollToFn?: () => void) => {
    setActiveTab(tab);

    if (typeof window !== 'undefined' && !window.location.hash.startsWith(PLATE_HASH_PREFIX)) {
      const targetHash = `#work/${tab}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    }

    scrollToFn?.();
  }, []);

  return { activeTab, selectWorkTab };
}
