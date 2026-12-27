import { useEffect, useState } from 'react';
import type { SnapshotData } from '@/types/snapshot';
import { FALLBACK_SNAPSHOT } from '@/data/snapshot';
import { loadSnapshot } from '@/lib/snapshot-loader';

export function useSnapshot(): SnapshotData {
  const [data, setData] = useState<SnapshotData>(FALLBACK_SNAPSHOT);

  useEffect(() => {
    let active = true;
    loadSnapshot().then((next) => {
      if (active) setData(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return data;
}
