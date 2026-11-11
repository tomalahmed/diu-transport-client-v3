import { useCallback, useEffect, useState } from 'react';
import { apiGet } from './api';
import { getSocket } from './socket';
import type { FineAddedEvent, FineRecord, MyFinesResponse } from './types';

export function useMyFines(enabled: boolean) {
  const [fines, setFines] = useState<FineRecord[]>([]);
  const [unpaidTotal, setUnpaidTotal] = useState(0);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setFines([]);
      setUnpaidTotal(0);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    apiGet<MyFinesResponse>('/fines/me', true)
      .then((data) => {
        if (cancelled) return;
        setFines(data.fines);
        setUnpaidTotal(data.unpaidTotal);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load fines');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, reloadKey]);

  useEffect(() => {
    if (!enabled) return undefined;

    const socket = getSocket();
    const handleFineAdded = (event: FineAddedEvent) => {
      if (typeof event?.unpaidTotal === 'number') {
        setUnpaidTotal(event.unpaidTotal);
      }
      setReloadKey((current) => current + 1);
    };

    socket.on('fineAdded', handleFineAdded);
    return () => {
      socket.off('fineAdded', handleFineAdded);
    };
  }, [enabled]);

  const unpaidCount = fines.filter((fine) => fine.status === 'unpaid').length;

  return { fines, unpaidTotal, unpaidCount, loading, error, reload };
}
