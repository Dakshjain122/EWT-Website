import { useEffect, useState } from 'react';
import type { SnapshotData } from '@/types/snapshot';
import { FALLBACK_SNAPSHOT } from '@/data/snapshot';
import { loadDraft, loadSnapshot, subscribeSnapshot } from '@/lib/snapshot-loader';

export function useSnapshot(): SnapshotData {
  const [data, setData] = useState<SnapshotData>(() => loadDraft() ?? FALLBACK_SNAPSHOT);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeSnapshot(() => {
      if (active) setData(loadDraft() ?? FALLBACK_SNAPSHOT);
    });
    loadSnapshot().then((next) => {
      if (active && !loadDraft()) setData(next);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return data;
}
