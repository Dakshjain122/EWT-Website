import { useCallback, useState } from 'react';
import { safeGetStorage, safeParseJson, safeSetStorage } from '@/lib/utils';

export function useLocalStorageState<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => safeParseJson<T>(safeGetStorage(key), initialValue));

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = value instanceof Function ? value(prev) : value;
        safeSetStorage(key, JSON.stringify(next));
        return next;
      });
    },
    [key],
  );

  return [state, setValue];
}
