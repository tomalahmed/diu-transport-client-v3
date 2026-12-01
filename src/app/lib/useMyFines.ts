import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiGet } from './api';
import { getSocket } from './socket';
import type { FineAddedEvent, FinePaidEvent, FineRecord, MyFinesResponse } from './types';

export function useMyFines(enabled: boolean) {
  const [fines, setFines] = useState<FineRecord[]>([]);
  const [unpaidTotal, setUnpaidTotal] = useState(0);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [bookingsSyncKey, setBookingsSyncKey] = useState(0);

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
        // Student UI only keeps unpaid fines; paid rows vanish after Mark Paid.
        setFines(data.fines.filter((fine) => fine.status === 'unpaid'));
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
      setBookingsSyncKey((current) => current + 1);
      toast.warning('No-show fine recorded', {
        description:
          typeof event?.amount === 'number'
            ? `${event.amount} tk unpaid — clear with admin before booking again.`
            : 'Clear unpaid fines with an admin before booking again.',
      });
    };

    const handleFinePaid = (event: FinePaidEvent) => {
      if (typeof event?.unpaidTotal === 'number') {
        setUnpaidTotal(event.unpaidTotal);
      }

      if (event?.fineId) {
        setFines((current) => current.filter((fine) => fine.id !== event.fineId));
      } else {
        setReloadKey((current) => current + 1);
      }

      setBookingsSyncKey((current) => current + 1);
      toast.success('Fine marked paid', {
        description:
          typeof event?.amount === 'number'
            ? `${event.amount} tk settled — unpaid status cleared.`
            : 'Your unpaid fine status was cleared by an admin.',
      });
    };

    socket.on('fineAdded', handleFineAdded);
    socket.on('finePaid', handleFinePaid);
    return () => {
      socket.off('fineAdded', handleFineAdded);
      socket.off('finePaid', handleFinePaid);
    };
  }, [enabled]);

  const unpaidCount = fines.filter((fine) => fine.status === 'unpaid').length;

  return {
    fines,
    unpaidTotal,
    unpaidCount,
    loading,
    error,
    reload,
    bookingsSyncKey,
  };
}
