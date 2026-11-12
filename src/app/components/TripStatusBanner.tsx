import { useEffect, useState } from 'react';
import { Radio, X } from 'lucide-react';
import { getSocket } from '../lib/socket';
import type { TripStatus, TripStatusChangedEvent } from '../lib/types';

const MAX_NOTICES = 3;

function noticeKey(notice: TripStatusChangedEvent) {
  return `${notice.tripId}:${notice.status}`;
}

function statusClasses(status: TripStatus | string) {
  switch (status) {
    case 'boarding':
      return 'border-amber-300 bg-amber-50 text-amber-950';
    case 'running':
      return 'border-emerald-300 bg-emerald-50 text-emerald-950';
    case 'completed':
      return 'border-slate-300 bg-slate-50 text-slate-800';
    case 'cancelled':
      return 'border-red-300 bg-red-50 text-red-950';
    default:
      return 'border-blue-300 bg-blue-50 text-blue-950';
  }
}

export function TripStatusBanner({ className = '' }: { className?: string }) {
  const [notices, setNotices] = useState<TripStatusChangedEvent[]>([]);

  useEffect(() => {
    const socket = getSocket();

    const handleStatus = (event: TripStatusChangedEvent) => {
      if (!event?.tripId || !event.message) {
        return;
      }

      setNotices((current) => {
        const rest = current.filter((item) => noticeKey(item) !== noticeKey(event));
        return [event, ...rest].slice(0, MAX_NOTICES);
      });
    };

    socket.on('tripStatusChanged', handleStatus);

    return () => {
      socket.off('tripStatusChanged', handleStatus);
    };
  }, []);

  if (notices.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-2 ${className}`} role="status" aria-live="polite">
      {notices.map((notice) => (
        <div
          key={noticeKey(notice)}
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 ${statusClasses(notice.status)}`}
        >
          <div className="flex items-start gap-3">
            <Radio className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium capitalize">
                {notice.busId} · {notice.direction} · {notice.status}
              </p>
              <p className="mt-1 text-sm">{notice.message}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss trip update"
            className="rounded-md p-1 hover:bg-black/5"
            onClick={() =>
              setNotices((current) => current.filter((item) => noticeKey(item) !== noticeKey(notice)))
            }
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
